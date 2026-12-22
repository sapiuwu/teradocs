import { useState } from 'react';
import { shortHash } from '../lib/hash';

export function HashMono({ hash, full = false }: { hash: string; full?: boolean }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(hash);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        } catch {
            /* clipboard unavailable */
        }
    };

    return (
        <div className="flex items-center gap-2 rounded-xl bg-ink-900 px-3.5 py-2.5">
            <code className="min-w-0 flex-1 truncate font-mono text-xs text-verify-200">
                {full ? hash : shortHash(hash, 14)}
            </code>
            <button
                type="button"
                onClick={copy}
                className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-ink-300 transition hover:bg-white/10 hover:text-white"
            >
                {copied ? 'Copied' : 'Copy'}
            </button>
        </div>
    );
}

export function HashProgress({ label }: { label: string }) {
    return (
        <div className="flex items-center gap-3 rounded-xl bg-ink-50 px-4 py-3 ring-1 ring-ink-200">
            <span className="relative flex size-5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-400 opacity-60" />
                <span className="relative inline-flex size-5 rounded-full bg-brand-500" />
            </span>
            <span className="text-sm text-ink-600">{label}</span>
        </div>
    );
}
