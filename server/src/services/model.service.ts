import fetch from 'node-fetch';
import redis from '../lib/redis.js'

const SKETCHFAB_USER_ID = process.env.SKETCHFAB_USER_ID;
const SKETCHFAB_TOKEN = process.env.SKETCHFAB_TOKEN;

export interface SketchfabModel {
    uid: string;
    name: string;
    thumbnailUrl: string;
    viewerUrl: string;
    embedUrl: string;
}

async function sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
}

const CACHE_TTL_SECONDS = 60 * 2;

async function fetchWithRetry(url: string, opts: any = {}){
    const MAX_ATTEMPTS = 5;
    let attempt = 0;

    while (attempt < MAX_ATTEMPTS) {
        attempt++;
        let resp;
        try {
            resp = await fetch(url, opts);
        } catch (error) {
            const backoff = Math.min(300 * 2 ** attempt, 5000) + Math.random() * 200;
            await sleep(backoff);
            continue;
        }

        if (resp.ok) return resp;

        // Retry on 429 (Too Many Requests) or 5xx errors
        if (resp.status === 429 || resp.status >= 500) {
            const retryAfter = resp.headers.get('Retry-After');
            let wait = retryAfter ? Number(retryAfter) * 1000 : Math.min(300 * 2 ** attempt, 5000);
            wait += Math.floor(Math.random() * 300);
            await sleep(wait);
            continue;
        }
        
        // other 4xx -> return response for caller to handle
        return resp;
    }

    throw new Error('Max retry attempts reached');
}

/**
 * Fetch public, published models from Sketchfab API using the /v3/models endpoint.
 * @param opts.count Number of models per page (max: 24, default: 24)
 * @param opts.cursor Pagination cursor (optional, for next/previous pages)
 * @return Array of SketchfabModel
 */
export const getSketchfabModels = async (opts?: { count?: number; cursor?: string; refresh?: boolean; }): Promise<SketchfabModel[]> => {

    // 1. parameters adjustment
    // Sketchfab V3 API for simple lists uses 'count' (max 24) and 'cursor' for pagination,
    const reqCount = opts?.count ? Math.min(opts.count, 24) : 24;

    // If cursor provided, just forward the requests to Sketchfab API
    if (opts?.cursor) {
        const urlWithCursor = `https://api.sketchfab.com/v3/models?count=${reqCount}&cursor=${encodeURIComponent(opts.cursor)}`;
        let response;
        try {
            response = await fetchWithRetry(urlWithCursor, {
                headers: { 'Accept': 'application/json' }
            })
        } catch (error) {
            console.error('Network / retry error when calling Sketchfab API with cursor:', error);
            throw new Error('Network error when fetching Sketchfab models with cursor.');
        }

        if (!response.ok) {
            const errorBody = await response.text().catch(() => '');
            console.error(`Sketchfab API error with cursor: ${response.status} ${response.statusText}`, errorBody);
            throw new Error(`Sketchfab API error: ${response.status} ${response.statusText}`);
        }

        const raw = await response.text().catch(() => '');
        if (!raw) return [];

        let data: any;
        try { data = JSON.parse(raw); } catch (error) {
            console.error('Failed to parse Sketchfab JSON (cursor): ', error, 'raw: ', raw.slice(0,1000));
            return [];
        }
        if (!Array.isArray(data.results)) return [];

        return data.results.map((model: any) => {
            const uid = model.uid || model.id || '';
            const thumbnail = Array.isArray(model.thumbnails?.images) && model.thumbnails.images.length > 0
                ? model.thumbnails.images[0].url
                : (model.thumbnail || '');
            return {
                uid,
                name: model.name || 'Untitled',
                thumbnailUrl: thumbnail,
                viewerUrl: `https://sketchfab.com/models/${uid}`,
                embedUrl: `https://sketchfab.com/models/${uid}/embed`,
            } as SketchfabModel;
        });
    }
    
    // No cursor: fetch a full page (max 24) and sample randomly to present different batches on refresh.
    const cacheKey = `skf:models:count24`;
    let fullResults: any[] | undefined;

    if (!opts?.refresh) {
        try {
            const cached = await redis.get(cacheKey);
            if (cached) {
                fullResults = JSON.parse(cached);
            }
        } catch (err) {
            console.warn('Redis get failed, falling back to fetch:', err);
        }
    }

    if (!fullResults) {
        const modelsUrl = `https://api.sketchfab.com/v3/models?count=24`;
        let response;

        try {
            response = await fetchWithRetry(modelsUrl, { headers: { 'Accept': 'application/json' } });
        } catch (err) {
            console.error('Network / retry error when calling Sketchfab API:', err);
            throw new Error('Network error when fetching Sketchfab models.');
        }

        if (!response.ok) {
            const errorBody = await response.text().catch(() => '');
            console.error(`Sketchfab API error: ${response.status} ${response.statusText}`, errorBody);
            throw new Error(`Sketchfab API error: ${response.status} ${response.statusText}`);
        }

        const raw = await response.text().catch(() => '');
        if (!raw) {
            console.warn('Sketchfab returned empty body for', modelsUrl);
            fullResults = [];
        } else {
            try {
                const data = JSON.parse(raw);
                fullResults = Array.isArray(data.results) ? data.results : [];
            } catch (error) {
                console.error('Failed to parse Sketchfab JSON:', error, 'raw:', raw.slice(0,1000));
                fullResults = [];
            }
        }

        try {
            await redis.setex(cacheKey, CACHE_TTL_SECONDS, JSON.stringify(fullResults));
        } catch (error) {
            console.warn('Redis set failed:', error);
        }
    }

    // If requested count >= available, map all
    if (!Array.isArray(fullResults)) fullResults = [];

    // If fewer than requested available, just return mapped results
    const available = fullResults.length;
    if (available === 0) return [];

    // Random sample finalItems of length reqCount (without replacement)
    const finalItemsRaw: any[] = [];
    const indices = Array.from({ length: available }, (_, i) => i);
    // Fisher-Yates shuffle on indices
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    for (let k = 0; k < Math.min(reqCount, available); k++) {
        finalItemsRaw.push(fullResults[indices[k]]);
    }

    return finalItemsRaw.map((model: any) => {
        const uid = model.uid || model.id || '';
        const thumbnail = Array.isArray(model.thumbnails?.images) && model.thumbnails.images.length > 0
            ? model.thumbnails.images[0].url
            : (model.thumbnail || '');
        return {
            uid,
            name: model.name || 'Untitled',
            thumbnailUrl: thumbnail,
            viewerUrl: `https://sketchfab.com/models/${uid}`,
            embedUrl: `https://sketchfab.com/models/${uid}/embed`,
        } as SketchfabModel;
    });
};