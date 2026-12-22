import { useCallback, useState } from 'react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Card } from '../components/Card';
import { FileDrop } from '../components/FileDrop';
import { HashMono, HashProgress } from '../components/HashMono';
import { Badge } from '../components/Brand';
import { Button, ButtonLink } from '../components/Button';
import { hashFile } from '../lib/hash';
import { getTenantBySlug, getTenantSettings, verifyHash } from '../lib/store';
import type { HashAlgorithm, Tenant, VerifyOutcome } from '../types/teradocs';

type Stage = 'idle' | 'hashing' | 'done';

interface Props {
    slug: string;
}

export default function Portal({ slug }: Props) {
    const tenant = getTenantBySlug(slug);

    if (!tenant) {
        return (
            <PublicLayout>
                <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-32 text-center">
                    <span className="grid size-14 place-items-center rounded-2xl bg-ink-100">
                        <svg viewBox="0 0 24 24" fill="none" className="size-7 text-ink-400" aria-hidden>
                            <path
                                d="M12 9v4m0 3h.01M4 4l16 16M10.6 4.2A1 1 0 0 1 12 4a8 8 0 0 1 7.5 10.5"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>
                    <h1 className="mt-4 text-xl font-semibold text-ink-900">Portal not found</h1>
                    <p className="mt-1 text-sm text-ink-500">No institution is registered at this address.</p>
                    <ButtonLink href="/" variant="secondary" size="sm" className="mt-5">
                        Go to the general verifier
                    </ButtonLink>
                </div>
            </PublicLayout>
        );
    }

    return <PortalVerify tenant={tenant} />;
}

function PortalVerify({ tenant }: { tenant: Tenant }) {
    const settings = getTenantSettings(tenant.id);
    const algorithm: HashAlgorithm = settings.hashAlgorithm;

    const [file, setFile] = useState<{ name: string; size: number } | null>(null);
    const [stage, setStage] = useState<Stage>('idle');
    const [outcome, setOutcome] = useState<VerifyOutcome | null>(null);

    const handleFile = useCallback(
        async (selected: File) => {
            setFile({ name: selected.name, size: selected.size });
            setStage('hashing');
            setOutcome(null);

            const hash = await hashFile(selected, algorithm);
            setOutcome(verifyHash({ hash, algorithm, scopeTenantId: tenant.id, fileName: selected.name }));
            setStage('done');
        },
        [algorithm, tenant.id],
    );

    const reset = () => {
        setFile(null);
        setOutcome(null);
        setStage('idle');
    };

    if (!settings.allowPublicPortal) {
        return (
            <PublicLayout algorithm={algorithm}>
                <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-32 text-center">
                    <span className="grid size-14 place-items-center rounded-2xl bg-ink-100">
                        <svg viewBox="0 0 24 24" fill="none" className="size-7 text-ink-400" aria-hidden>
                            <path
                                d="M12 9v4m0 3h.01M4 4l16 16M10.6 4.2A1 1 0 0 1 12 4a8 8 0 0 1 7.5 10.5"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>
                    <h1 className="mt-4 text-xl font-semibold text-ink-900">Portal unavailable</h1>
                    <p className="mt-1 text-sm text-ink-500">
                        {tenant.name} has disabled public verification. Contact the issuer directly.
                    </p>
                </div>
            </PublicLayout>
        );
    }

    return (
        <PublicLayout algorithm={algorithm}>
            <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
                <div className="relative mx-auto w-full max-w-3xl px-5 pt-14 pb-14 text-center">
                    <span className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-lg font-bold text-white shadow-lg shadow-brand-500/25">
                        {tenant.name.charAt(0)}
                    </span>
                    <Badge tone="brand" className="mb-4 animate-fade-up">
                        {tenant.type === 'education' ? 'Official academic portal' : 'Official verification portal'}
                    </Badge>
                    <h1 className="animate-fade-up text-3xl font-semibold tracking-tight text-balance text-ink-900 sm:text-4xl">
                        {settings.portalHeadline || `Verify a ${tenant.name} document`}
                    </h1>
                    <p className="mx-auto mt-4 max-w-xl text-base text-ink-600">
                        This portal verifies documents issued by <strong className="text-ink-800">{tenant.name}</strong>
                        . The fingerprint is computed in your browser using <strong>{algorithm}</strong> — the file
                        never leaves your device.
                    </p>
                </div>
            </div>

            <div className="mx-auto -mt-4 w-full max-w-2xl px-5 pb-24">
                <Card className="animate-fade-up">
                    {stage === 'idle' && (
                        <FileDrop onFile={handleFile} hint={`PDF only · verified with ${algorithm}`} />
                    )}

                    {stage === 'hashing' && (
                        <div className="flex flex-col gap-4">
                            {file && (
                                <FileDrop onFile={handleFile} fileName={file.name} fileSize={file.size} disabled />
                            )}
                            <HashProgress label={`Computing ${algorithm} fingerprint…`} />
                        </div>
                    )}

                    {stage === 'done' && outcome && (
                        <div className="animate-fade-in flex flex-col gap-5">
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-ink-900">{file?.name}</p>
                                    <p className="text-xs text-ink-500">Checked against {tenant.name}</p>
                                </div>
                                <Button variant="secondary" size="sm" onClick={reset}>
                                    Check another
                                </Button>
                            </div>

                            <Outcome outcome={outcome} algorithm={algorithm} />
                        </div>
                    )}
                </Card>
            </div>
        </PublicLayout>
    );
}

function Outcome({ outcome, algorithm }: { outcome: VerifyOutcome; algorithm: HashAlgorithm }) {
    if (outcome.result === 'valid' && outcome.document) {
        return (
            <div className="animate-pop rounded-2xl bg-verify-50 p-5 ring-1 ring-verify-200">
                <p className="font-semibold text-verify-800">Authentic {outcome.documentType?.name ?? 'document'}</p>
                <p className="mt-1 text-sm text-verify-700/90">
                    Issued by {outcome.organization?.name ?? '—'}. This copy matches the official registration.
                </p>
                <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    <Meta label="Number" value={outcome.document.number} />
                    <Meta label="Title" value={outcome.document.title} />
                    <Meta label="Issued at" value={fmt(outcome.document.issuedAt)} />
                    <Meta
                        label="Signed"
                        value={
                            outcome.document.signatures.length > 0
                                ? outcome.document.signatures.map((signature) => signature.signedBy).join(', ')
                                : 'Not signed'
                        }
                    />
                </dl>
                <div className="mt-4">
                    <p className="mb-1.5 flex items-center justify-between text-xs font-medium tracking-wide text-verify-700/80 uppercase">
                        <span>Fingerprint</span>
                        <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-verify-800">
                            {algorithm}
                        </span>
                    </p>
                    <HashMono hash={outcome.hash} />
                </div>
            </div>
        );
    }

    if (outcome.result === 'revoked') {
        return (
            <div className="animate-pop rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
                <p className="font-semibold text-amber-800">This document was revoked</p>
                <p className="mt-1 text-sm text-amber-700/90">{tenant_revokeText(outcome)}</p>
                <div className="mt-4">
                    <HashMono hash={outcome.hash} />
                </div>
            </div>
        );
    }

    return (
        <div className="animate-pop rounded-2xl bg-rose-50 p-5 ring-1 ring-rose-200">
            <p className="font-semibold text-rose-800">No matching document</p>
            <p className="mt-1 text-sm text-rose-700/90">
                This file does not match any document registered by the institution. It may have been altered.
            </p>
            <div className="mt-4">
                <HashMono hash={outcome.hash} />
            </div>
        </div>
    );
}

function tenant_revokeText(outcome: VerifyOutcome): string {
    return outcome.document?.revokeReason
        ? outcome.document.revokeReason
        : 'The issuer has declared it no longer valid.';
}

function Meta({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-xs tracking-wide text-verify-700/70 uppercase">{label}</dt>
            <dd className="mt-0.5 font-medium text-ink-900">{value}</dd>
        </div>
    );
}

function fmt(value: string): string {
    if (!value) return '—';

    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}
