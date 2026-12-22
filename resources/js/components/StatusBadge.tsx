import { Badge } from './Brand';
import type { DocumentRecord, DocumentStatus } from '../types/teradocs';

const statusMeta: Record<
    DocumentStatus,
    { label: string; tone: 'neutral' | 'brand' | 'verify' | 'danger' | 'warning' }
> = {
    draft: { label: 'Draft', tone: 'neutral' },
    pending_review: { label: 'In review', tone: 'brand' },
    pending_signature: { label: 'Awaiting signature', tone: 'brand' },
    published: { label: 'Published', tone: 'verify' },
    revoked: { label: 'Revoked', tone: 'warning' },
    expired: { label: 'Expired', tone: 'danger' },
};

export function StatusBadge({ status }: { status: DocumentStatus }) {
    const meta = statusMeta[status];

    return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

const classificationMeta: Record<
    DocumentRecord['classification'],
    { label: string; tone: 'neutral' | 'brand' | 'warning' | 'danger' }
> = {
    public: { label: 'Public', tone: 'verify' as never },
    internal: { label: 'Internal', tone: 'neutral' },
    confidential: { label: 'Confidential', tone: 'warning' },
    secret: { label: 'Secret', tone: 'danger' },
};

export function ClassificationBadge({ classification }: { classification: DocumentRecord['classification'] }) {
    const meta = classificationMeta[classification];

    const tones: Record<string, string> = {
        public: 'bg-verify-50 text-verify-700 ring-verify-200',
        internal: 'bg-ink-100 text-ink-600 ring-ink-200',
        confidential: 'bg-amber-50 text-amber-700 ring-amber-200',
        secret: 'bg-rose-50 text-rose-700 ring-rose-200',
    };

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[classification]}`}
        >
            {meta.label}
        </span>
    );
}
