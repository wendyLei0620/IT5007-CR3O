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
 * 
 */
export async function startSlicing(filename: string): Promise<string> {
    if (!filename) throw new Error('filename required');

    const UPLOAD_DIR = process.env.UPLOAD_DIR || '/usr/src/app/uploads';
    const OUTPUT_DIR = process.env.OUTPUT_DIR || path.join(UPLOAD_DIR, 'gcode');
    const CURA_DEF = process.env.CURA_DEF || '/opt/CuraEngine/CuraEngine/definitions/creality_ender3v3se.def.json';
    const TIMEOUT_MS = Number(process.env.SLICE_TIMEOUT_MS || 1000 * 60 * 10);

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

    // 直接在容器内运行 CuraEngine
    await run('CuraEngine', curaArgs);


    // 验证输出
    try {
        await fs.access(gcodeHost);
    } catch {
        throw new Error(`gcode not produced at ${gcodeHost}`);
    }

    return gcodeHost;

    
}


