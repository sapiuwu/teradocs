import { useState } from 'react';

export function buildVerifyUrl(slug: string, hash: string): string {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';

    return `${origin}/verify/${slug}?hash=${hash}`;
}

export function VerifyLink({ slug, hash }: { slug: string; hash: string }) {
    const [copied, setCopied] = useState<'link' | 'code' | null>(null);
    const url = buildVerifyUrl(slug, hash);
    const code = hash.slice(0, 16).toUpperCase();

    const copy = async (value: string, kind: 'link' | 'code') => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(kind);
            setTimeout(() => setCopied(null), 1800);
        } catch {
            /* clipboard unavailable */
        }
    };

    return (
        <div className="rounded-xl bg-ink-50 p-3.5 ring-1 ring-ink-200">
            <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-xs font-medium tracking-wide text-ink-500 uppercase">Verification code</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-ink-900">{code}</p>
                </div>
                <button
                    type="button"
                    onClick={() => copy(code, 'code')}
                    className="rounded-lg px-2 py-1 text-xs font-medium text-brand-600 transition hover:bg-brand-50"
                >
                    {copied === 'code' ? 'Copied' : 'Copy'}
                </button>
            </div>
            <div className="mt-3 border-t border-ink-200 pt-3">
                <p className="text-xs font-medium tracking-wide text-ink-500 uppercase">Verification link</p>
                <p className="mt-1 truncate font-mono text-xs text-ink-700">{url}</p>
                <button
                    type="button"
                    onClick={() => copy(url, 'link')}
                    className="mt-2 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-ink-700 ring-1 ring-ink-200 transition hover:bg-ink-100"
                >
                    {copied === 'link' ? 'Copied link' : 'Copy link'}
                </button>
            </div>
            <p className="mt-2 text-xs text-ink-500">
                Share this code or link — the recipient can verify the document on the institution portal.
            </p>
        </div>
    );
}
