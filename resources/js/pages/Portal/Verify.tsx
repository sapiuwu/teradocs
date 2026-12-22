import { useCallback, useState } from 'react';
import { UserLayout } from '../../layouts/UserLayout';
import { Card } from '../../components/Card';
import { FileDrop } from '../../components/FileDrop';
import { HashMono, HashProgress } from '../../components/HashMono';
import { Badge } from '../../components/Brand';
import { Button } from '../../components/Button';
import { hashFile } from '../../lib/hash';
import { clearCheckHistory, getTenantSettings, verifyHash } from '../../lib/store';
import { useActiveTenant, useCheckHistory, useNotifications } from '../../lib/useStore';
import { useUserGuard } from '../../lib/useAuthGuard';
import type { HashAlgorithm, VerifyOutcome } from '../../types/teradocs';

type Stage = 'idle' | 'hashing' | 'done';

export default function PortalVerify() {
    const { session, loading, logout } = useUserGuard();
    const tenant = useActiveTenant();
    const notifications = useNotifications(session?.userId);
    const history = useCheckHistory(session?.userId);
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
            setOutcome(
                verifyHash({
                    hash,
                    algorithm,
                    scopeTenantId: tenant.id,
                    fileName: selected.name,
                    userId: session?.userId ?? null,
                }),
            );
            setStage('done');
        },
        [algorithm, tenant.id, session?.userId],
    );

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const unread = notifications.filter((item) => !item.read).length;
    const reset = () => {
        setFile(null);
        setOutcome(null);
        setStage('idle');
    };

    return (
        <UserLayout
            session={session}
            active="verify"
            title="Verify a document"
            subtitle={`Check a received copy against ${tenant.name}`}
            onLogout={logout}
            notificationCount={unread}
        >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <Card>
                        <div className="mb-4 flex items-center gap-2 text-sm text-ink-600">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 ring-1 ring-brand-100">
                                {algorithm}
                            </span>
                            The file is hashed in your browser — it never leaves your device.
                        </div>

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
                                        <p className="text-xs text-ink-500">
                                            Checked against {tenant.name} · {outcome.algorithm}
                                        </p>
                                    </div>
                                    <Button variant="secondary" size="sm" onClick={reset}>
                                        Check another
                                    </Button>
                                </div>

                                <ResultPanel outcome={outcome} />
                            </div>
                        )}
                    </Card>
                </div>

                <div>
                    <Card>
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-semibold text-ink-900">My check history</h2>
                            {history.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => clearCheckHistory(session.userId)}
                                    className="text-xs text-ink-500 hover:text-rose-600"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                        {history.length === 0 ? (
                            <p className="text-sm text-ink-500">Your verifications will be saved here.</p>
                        ) : (
                            <ul className="space-y-3">
                                {history.slice(0, 10).map((entry) => (
                                    <li key={entry.id} className="flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm text-ink-800">{entry.fileName}</p>
                                            <p className="truncate text-xs text-ink-500">
                                                {entry.reference ?? 'Not in registry'}
                                            </p>
                                        </div>
                                        <ResultChip result={entry.result} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>
                </div>
            </div>
        </UserLayout>
    );
}

function ResultChip({ result }: { result: VerifyOutcome['result'] }) {
    const map = {
        valid: { label: 'Valid', tone: 'verify' as const },
        revoked: { label: 'Revoked', tone: 'warning' as const },
        expired: { label: 'Expired', tone: 'danger' as const },
        not_found: { label: 'Not found', tone: 'danger' as const },
    };
    const meta = map[result];

    return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

function ResultPanel({ outcome }: { outcome: VerifyOutcome }) {
    if (outcome.result === 'valid' && outcome.document) {
        const doc = outcome.document;

        return (
            <div className="animate-pop rounded-2xl bg-verify-50 p-5 ring-1 ring-verify-200">
                <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-verify-500 text-white shadow-lg shadow-verify-500/30">
                        <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden>
                            <path
                                d="m5 13 4 4L19 7"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-verify-800">Document is authentic</p>
                        <p className="text-sm text-verify-700/90">
                            The fingerprint matches a published, valid document.
                        </p>
                    </div>
                </div>

                <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    <Meta label="Number" value={doc.number} />
                    <Meta label="Title" value={doc.title} />
                    <Meta label="Issuer" value={outcome.organization?.name ?? '—'} />
                    <Meta
                        label="Signed"
                        value={doc.signatures.length ? doc.signatures.map((s) => s.signedBy).join(', ') : 'Not signed'}
                    />
                </dl>

                <div className="mt-5">
                    <HashMono hash={outcome.hash} />
                </div>
            </div>
        );
    }

    if (outcome.result === 'revoked') {
        return (
            <div className="animate-pop rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
                <p className="font-semibold text-amber-800">This document was revoked</p>
                <p className="mt-1 text-sm text-amber-700/90">
                    {outcome.document?.revokeReason ?? 'The issuer declared it no longer valid.'}
                </p>
                <div className="mt-5">
                    <HashMono hash={outcome.hash} />
                </div>
            </div>
        );
    }

    return (
        <div className="animate-pop rounded-2xl bg-rose-50 p-5 ring-1 ring-rose-200">
            <p className="font-semibold text-rose-800">
                {outcome.result === 'expired' ? 'Document expired' : 'No match found'}
            </p>
            <p className="mt-1 text-sm text-rose-700/90">
                {outcome.result === 'expired'
                    ? 'The fingerprint matches but the document is past its validity period.'
                    : 'This fingerprint is not in the registry. The file may have been altered.'}
            </p>
            <div className="mt-5">
                <HashMono hash={outcome.hash} />
            </div>
        </div>
    );
}

function Meta({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-xs tracking-wide text-verify-700/70 uppercase">{label}</dt>
            <dd className="mt-0.5 font-medium text-ink-900">{value}</dd>
        </div>
    );
}
