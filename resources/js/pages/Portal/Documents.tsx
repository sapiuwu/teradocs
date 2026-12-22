import { useMemo, useState } from 'react';
import { UserLayout } from '../../layouts/UserLayout';
import { Table, EmptyState, Modal } from '../../components/AdminUI';
import { StatusBadge, ClassificationBadge } from '../../components/StatusBadge';
import { Button, ButtonLink } from '../../components/Button';
import { HashMono } from '../../components/HashMono';
import { VerifyLink } from '../../components/VerifyLink';
import { useUserGuard } from '../../lib/useAuthGuard';
import {
    useActiveTenant,
    useDepartments,
    useDocuments,
    useDocumentTypes,
    useNotifications,
    useOrganizations,
} from '../../lib/useStore';
import { shortHash } from '../../lib/hash';
import type { DocumentRecord } from '../../types/teradocs';

export default function PortalDocuments() {
    const { session, loading, logout } = useUserGuard();
    const tenant = useActiveTenant();
    const documents = useDocuments();
    const organizations = useOrganizations();
    const departments = useDepartments();
    const documentTypes = useDocumentTypes();
    const notifications = useNotifications(session?.userId);
    const [selected, setSelected] = useState<DocumentRecord | null>(null);

    const mine = useMemo(
        () =>
            documents
                .filter((doc) => doc.holderId === session?.userId)
                .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt)),
        [documents, session?.userId],
    );

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const unread = notifications.filter((item) => !item.read).length;

    return (
        <UserLayout
            session={session}
            active="my-documents"
            title="My documents"
            subtitle="Documents issued to you, held in your personal vault"
            onLogout={logout}
            notificationCount={unread}
            actions={
                <ButtonLink href="/portal/verify" size="sm" variant="secondary">
                    Verify a copy
                </ButtonLink>
            }
        >
            {mine.length === 0 ? (
                <EmptyState
                    title="No documents yet"
                    description="When your institution issues a document to you, it will appear here."
                    action={
                        <ButtonLink href="/portal/requests" size="sm">
                            Request a document
                        </ButtonLink>
                    }
                />
            ) : (
                <Table head={['Reference', 'Number', 'Title', 'Type', 'Status', '']}>
                    {mine.map((doc) => (
                        <tr key={doc.id} className="transition hover:bg-ink-50/60">
                            <td className="px-4 py-3 font-mono text-xs text-ink-500">{doc.reference}</td>
                            <td className="px-4 py-3 font-medium text-ink-900 whitespace-nowrap">{doc.number}</td>
                            <td className="max-w-xs px-4 py-3">
                                <p className="truncate text-ink-700">{doc.title}</p>
                                <code className="text-xs text-ink-400">{shortHash(doc.hash, 8)}</code>
                            </td>
                            <td className="px-4 py-3 text-ink-600">
                                {documentTypes.find((type) => type.id === doc.documentTypeId)?.name ?? '—'}
                            </td>
                            <td className="px-4 py-3">
                                <StatusBadge status={doc.status} />
                            </td>
                            <td className="px-4 py-3 text-right">
                                <Button variant="secondary" size="sm" onClick={() => setSelected(doc)}>
                                    Open
                                </Button>
                            </td>
                        </tr>
                    ))}
                </Table>
            )}

            {selected && (
                <Modal title={selected.number} description={selected.title} onClose={() => setSelected(null)}>
                    <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={selected.status} />
                        <ClassificationBadge classification={selected.classification} />
                        <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-xs text-ink-600">
                            {selected.retentionYears}y retention
                        </span>
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                        <Row
                            label="Issuer"
                            value={organizations.find((org) => org.id === selected.organizationId)?.name ?? '—'}
                        />
                        <Row
                            label="Department"
                            value={departments.find((dep) => dep.id === selected.departmentId)?.name ?? '—'}
                        />
                        <Row label="Issued at" value={formatDate(selected.issuedAt)} />
                        <Row
                            label="Valid until"
                            value={selected.validUntil ? formatDate(selected.validUntil) : 'No expiry'}
                        />
                    </dl>

                    {selected.signatures.length > 0 && (
                        <div className="mt-4">
                            <p className="mb-2 text-xs font-medium tracking-wide text-ink-500 uppercase">Signatures</p>
                            <ul className="space-y-2">
                                {selected.signatures.map((signature, index) => (
                                    <li
                                        key={index}
                                        className="rounded-xl bg-verify-50 px-3.5 py-2.5 text-sm ring-1 ring-verify-200"
                                    >
                                        <p className="font-medium text-verify-800">{signature.signedBy}</p>
                                        <p className="text-xs text-verify-700/90">
                                            {signature.role} · {signature.certificate}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="mt-5">
                        <p className="mb-1.5 flex items-center justify-between text-xs font-medium tracking-wide text-ink-500 uppercase">
                            <span>Fingerprint</span>
                            <span className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-600">
                                {selected.algorithm}
                            </span>
                        </p>
                        <HashMono hash={selected.hash} full />
                        <div className="mt-3">
                            <VerifyLink slug={tenant.slug} hash={selected.hash} />
                        </div>
                    </div>
                </Modal>
            )}
        </UserLayout>
    );
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-xs text-ink-500">{label}</dt>
            <dd className="mt-0.5 font-medium text-ink-900">{value}</dd>
        </div>
    );
}

function formatDate(value: string): string {
    if (!value) return '—';

    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
