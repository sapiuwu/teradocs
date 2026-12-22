import type { HashAlgorithm } from '../types/teradocs';

/**
 * Computes the fingerprint of a file entirely in the browser using the
 * tenant's configured algorithm. The file bytes never leave the device; only
 * the resulting hash is transmitted.
 */
export async function hashFile(file: File, algorithm: HashAlgorithm = 'SHA-256'): Promise<string> {
    const buffer = await file.arrayBuffer();
    const digest = await crypto.subtle.digest(algorithm, buffer);

    return toHex(digest);
}

export async function hashText(value: string, algorithm: HashAlgorithm = 'SHA-256'): Promise<string> {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest(algorithm, data);

    return toHex(digest);
}

function toHex(buffer: ArrayBuffer): string {
    return Array.from(new Uint8Array(buffer))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
}

/** Character length of the hex digest for each supported algorithm. */
export function hashLength(algorithm: HashAlgorithm): number {
    return { 'SHA-256': 64, 'SHA-384': 96, 'SHA-512': 128 }[algorithm];
}

export function shortHash(hash: string, size = 10): string {
    if (hash.length <= size * 2 + 1) return hash;

    return `${hash.slice(0, size)}…${hash.slice(-size)}`;
}

export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB'];
    const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / 1024 ** exponent;

    return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}
