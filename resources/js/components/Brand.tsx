import type { ReactNode } from 'react';

export function Logo({ className = '' }: { className?: string }) {
    return (
        <span className={`inline-flex items-center gap-2.5 ${className}`}>
            <span className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-500/25">
                <SealIcon className="size-5 text-white" />
                <span className="absolute inset-0 rounded-xl ring-1 ring-white/20" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
                Tera<span className="text-brand-600">docs</span>
            </span>
        </span>
    );
}

function SealIcon({ className = '' }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
            <path
                d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.4 7.5 10 4.3-1.6 7.5-5.4 7.5-10v-6L12 2.5Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
            />
            <path
                d="m8.5 12 2.4 2.4L15.5 9.8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function Badge({
    children,
    tone = 'neutral',
    className = '',
}: {
    children: ReactNode;
    tone?: 'neutral' | 'brand' | 'verify' | 'danger' | 'warning';
    className?: string;
}) {
    const tones: Record<string, string> = {
        neutral: 'bg-ink-100 text-ink-600 ring-ink-200',
        brand: 'bg-brand-50 text-brand-700 ring-brand-200',
        verify: 'bg-verify-50 text-verify-700 ring-verify-200',
        danger: 'bg-rose-50 text-rose-700 ring-rose-200',
        warning: 'bg-amber-50 text-amber-700 ring-amber-200',
    };

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
        >
            {children}
        </span>
    );
}
