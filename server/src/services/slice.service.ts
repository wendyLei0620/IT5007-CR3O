import { Queue } from 'bullmq';
import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs/promises';
import { URL } from 'url';

const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
function parseRedis(urlStr: string) {
    try {
        const u = new URL(urlStr);
        return { 
            host: u.hostname,
            port: Number(u.port || 6379),
            username: u.username || undefined,
            password: u.password || undefined,
        };
    } catch {
        return { host: 'redis', port: 6379 };
    };
}

const redisConn = parseRedis(REDIS_URL);
const sliceQueue = new Queue('slice-jobs', { connection: redisConn });

export async function enqueueSlicing(filename: string) {
    if (!filename) throw new Error('filename required');
    const job = await sliceQueue.add('slice', { filename }, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 1000,
        removeOnFail: 1000,
    });
    return job;
}

/**
 * slice model using CuraEngine, return gcode path and price
 */
export async function startSlicing(filename: string): Promise<{ gcodePath: string; price: number }> {
    if (!filename) throw new Error('filename required');

    const UPLOAD_DIR = process.env.UPLOAD_DIR || '/usr/src/app/uploads';
    const OUTPUT_DIR = process.env.OUTPUT_DIR || path.join(UPLOAD_DIR, 'gcode');
    const CURA_DEF = process.env.CURA_DEF || '/opt/CuraEngine/CuraEngine/definitions/creality_ender3v3se.def.json';
    const TIMEOUT_MS = Number(process.env.SLICE_TIMEOUT_MS || 1000 * 60 * 10);

    // const DEFAULT_HOTEND_TEMP = process.env.DEFAULT_HOTEND_TEMP || '215';
    // const DEFAULT_BED_TEMP = process.env.DEFAULT_BED_TEMP || '60';
    // const DEFAULT_MATERIAL_DIAMETER = process.env.DEFAULT_MATERIAL_DIAMETER || '1.75';
    // const DEFAULT_MATERIAL_DENSITY = process.env.DEFAULT_MATERIAL_DENSITY || '1.24';


    const safe = path.basename(filename);

    if (!/\.stl$/i.test(safe)) throw new Error('only .stl files supported');

    const stlHost = path.join(UPLOAD_DIR, safe);
    const gcodeName = safe.replace(/\.stl$/i, '.gcode');
    const gcodeHost = path.join(OUTPUT_DIR, gcodeName);

    try {
        await fs.access(stlHost);
    } catch {
        throw new Error(`stl not found: ${stlHost}`);
    }

    // 确保输出目录存在
    await fs.mkdir(path.dirname(gcodeHost), { recursive: true });

    // CuraEngine 参数（使用容器内路径）
    // CuraEngine 参数（使用容器内路径）
    const inArg = path.posix.join(UPLOAD_DIR.replace(/\\/g, '/'), safe);
    const outArg = path.posix.join(UPLOAD_DIR.replace(/\\/g, '/'), 'gcode', gcodeName);
    const curaArgs = [
        'slice', '-v', '-p',
        '-d', '/opt/CuraEngine/CuraEngine/definitions',
        '-j', CURA_DEF,
        // '-s', `material_bed_temperature_layer_0=${DEFAULT_BED_TEMP}`,
        // '-s', `material_print_temperature_layer_0=${DEFAULT_HOTEND_TEMP}`,
        // '-s', `material_diameter=${DEFAULT_MATERIAL_DIAMETER}`,
        // '-s', `material_density=${DEFAULT_MATERIAL_DENSITY}`,
        '-s', 'machine_extruder_count=1',
        '-s', 'extruder_nr=0',
        '-l', inArg,
        '-o', outArg
    ];

    // spawn 调用 CuraEngine
    const run = (cmd: string, args: string[]) => new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
        const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
        let out = '', err = '';
        const kill = setTimeout(() => {
            child.kill('SIGKILL');
            reject(new Error(`timeout after ${TIMEOUT_MS}ms`));
        }, TIMEOUT_MS);
        child.stdout?.on('data', (b) => out += b.toString());
        child.stderr?.on('data', (b) => err += b.toString());
        child.on('error', (e) => { clearTimeout(kill); reject(e); });
        child.on('close', (code) => {
            clearTimeout(kill);
            if (code === 0) resolve({ stdout: out, stderr: err });
            else reject(new Error(`exit ${code}: ${err}`));
        });
    });

    // 直接在容器内运行 CuraEngine（使用绝对路径），并获取 CuraEngine 输出中记录的 header
    const curaBin = process.env.CURA_BIN || '/usr/local/bin/CuraEngine';
    const runResult = await run(curaBin, curaArgs);
    console.log('CuraEngine stdout (tail):', runResult.stdout.slice(-2000));
    console.error('CuraEngine stderr (tail):', runResult.stderr.slice(-2000));

    // 从 CuraEngine 输出解析 "Gcode header after slicing:" 段落（优先使用它覆盖文件头）
    let headerFromLog: string | null = null;
    const headerMatch = runResult.stdout.match(/Gcode header after slicing:\s*([\s\S]*?)(?:\r?\n\r?\n|$)/i);
    if (headerMatch && headerMatch[1]) {
        headerFromLog = headerMatch[1].trim();
    }

    // 验证输出文件存在
    try {
        await fs.access(gcodeHost);
    } catch {
        throw new Error(`gcode not produced at ${gcodeHost}`);
    }

    // 如果日志中有 header，与文件当前 header 比对；不一致则用日志中的“真实”header 覆盖文件头
    if (headerFromLog) {
        try {
            const gtxt = await fs.readFile(gcodeHost, 'utf8');
            const lines = gtxt.split(/\r?\n/);
            // 找到 header 的结束位置：第一个既非注释也非空行
            let hdrEnd = 0;
            while (hdrEnd < lines.length && (lines[hdrEnd].trim() === '' || lines[hdrEnd].startsWith(';') || lines[hdrEnd].startsWith('#'))) {
                hdrEnd++;
            }
            const existingHeader = lines.slice(0, hdrEnd).join('\n').trim();
            const normalizedLogHeader = headerFromLog.replace(/\r\n/g, '\n').trim();
            if (existingHeader !== normalizedLogHeader) {
                console.warn('gcode header mismatch — writing header from CuraEngine log to gcode file');
                const rest = lines.slice(hdrEnd).join('\n');
                const newContent = normalizedLogHeader + (rest ? '\n' + rest : '') + '\n';
                await fs.writeFile(gcodeHost, newContent, 'utf8');
            } else {
                console.log('gcode header matches CuraEngine log');
            }
        } catch (e) {
            console.error('failed to read/replace gcode header:', e);
        }
    }

    let price = 0;
    try {
        const head = (await fs.readFile(gcodeHost, 'utf8')).split(/\r?\n/).slice(0, 40).join('\n');
        const m = head.match(/^[;#]\s*Filament used:\s*([0-9.+-eE]+)\s*([a-zA-Z%]*)/m);
        if (m) {
            const rawNum = parseFloat(m[1]);
            const unit = (m[2] || 'm').toLowerCase();
            // 把数值统一成米
            let meters = rawNum;
            if (unit === 'mm') meters = rawNum / 1000;
            else if (unit === 'cm') meters = rawNum / 100;
            else if (unit === 'km') meters = rawNum * 1000;
            // 默认单位 m
            price = +(meters * 0.26).toFixed(2);
            console.log('Filament used parsed:', rawNum, unit, '=> meters:', meters, 'price:', price);
        } else {
            console.warn('Filament used not found in gcode header; price set to 0');
        }
    } catch (e) {
        console.warn('failed to read gcode for filament info', e);
    }

    return { gcodePath: gcodeHost, price };
    
}


