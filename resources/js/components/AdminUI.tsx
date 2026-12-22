import type { ReactNode } from 'react';

export function StatCard({
    label,
    value,
    delta,
    tone = 'neutral',
    hint,
}: {
    label: string;
    value: string | number;
    delta?: string;
    tone?: 'neutral' | 'verify' | 'warning' | 'danger' | 'brand';
    hint?: string;
}) {
    const tones: Record<string, string> = {
        neutral: 'text-ink-900',
        verify: 'text-verify-600',
        warning: 'text-amber-600',
        danger: 'text-rose-600',
        brand: 'text-brand-600',
    };

    return (
        <div className="rounded-2xl bg-white p-5 ring-1 ring-ink-200/70">
            <div className="flex items-center justify-between">
                <p className="text-sm text-ink-500">{label}</p>
                {delta && (
                    <span className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-600">
                        {delta}
                    </span>
                )}
            </div>
            <p className={`mt-2 text-3xl font-semibold tracking-tight tabular-nums ${tones[tone]}`}>{value}</p>
            {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
        </div>
    );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-300 bg-white/50 px-6 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-ink-200">
                <svg viewBox="0 0 24 24" fill="none" className="size-6 text-ink-400" aria-hidden>
                    <path
                        d="M14 3v5h5M7 3h7l5 5v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>
            <p className="mt-4 font-medium text-ink-800">{title}</p>
            <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function Toolbar({ children }: { children: ReactNode }) {
    return <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">{children}</div>;
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
    return (
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink-200/70">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-ink-100 bg-ink-50/60">
                            {head.map((column) => (
                                <th
                                    key={column}
                                    className="px-4 py-3 text-xs font-semibold tracking-wide text-ink-500 uppercase whitespace-nowrap"
                                >
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-100">{children}</tbody>
                </table>
            </div>
        </div>
    );
}

export function Modal({
    title,
    description,
    onClose,
    children,
    footer,
}: {
    title: string;
    description?: string;
    onClose: () => void;
    children: ReactNode;
    footer?: ReactNode;
}) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/40 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={onClose}
        >
            <div
                className="flex max-h-[92vh] w-full max-w-lg animate-pop flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4 border-b border-ink-100 px-6 py-4">
                    <div>
                        <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
                        {description && <p className="mt-0.5 text-sm text-ink-500">{description}</p>}
                    </div>
                    <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100">
                        <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden>
                            <path
                                d="M6 6l12 12M18 6 6 18"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </div>
                <div className="overflow-y-auto px-6 py-5">{children}</div>
                {footer && <div className="flex justify-end gap-2 border-t border-ink-100 px-6 py-4">{footer}</div>}
            </div>
        </div>
    );
}
