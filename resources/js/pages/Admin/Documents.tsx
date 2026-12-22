import { useMemo, useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Table, EmptyState, Toolbar, Modal } from '../../components/AdminUI';
import { StatusBadge, ClassificationBadge } from '../../components/StatusBadge';
import { Button } from '../../components/Button';
import { HashMono } from '../../components/HashMono';
import { RegisterDocumentModal } from '../../components/RegisterDocumentModal';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useDepartments, useDocuments, useDocumentTypes, useOrganizations } from '../../lib/useStore';
import { signDocument, transitionStatus } from '../../lib/store';
import { can } from '../../lib/roles';
import { shortHash } from '../../lib/hash';
import type { DocumentRecord, DocumentStatus } from '../../types/teradocs';

const statusFilters: (DocumentStatus | 'all')[] = [
    'all',
    'draft',
    'pending_review',
    'pending_signature',
    'published',
    'revoked',
    'expired',
];

export default function Documents() {
    const { session, loading, logout } = useAdminGuard();
    const documents = useDocuments();
    const organizations = useOrganizations();
    const departments = useDepartments();
    const documentTypes = useDocumentTypes();

    const [query, setQuery] = useState('');
    const [status, setStatus] = useState<DocumentStatus | 'all'>('all');
    const [selected, setSelected] = useState<DocumentRecord | null>(null);
    const [registering, setRegistering] = useState(false);

    const lookup = useMemo(
        () => ({
            org: (id: string) => organizations.find((o) => o.id === id)?.name ?? '—',
            dep: (id: string | null) => departments.find((d) => d.id === id)?.name ?? '—',
            type: (id: string) => documentTypes.find((t) => t.id === id)?.name ?? '—',
        }),
        [organizations, departments, documentTypes],
    );

    const visible = useMemo(() => {
        const term = query.trim().toLowerCase();

        return documents
            .slice()
            .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
            .filter((doc) => (status === 'all' ? true : doc.status === status))
            .filter((doc) =>
                term
                    ? doc.number.toLowerCase().includes(term) ||
                      doc.title.toLowerCase().includes(term) ||
                      doc.reference.toLowerCase().includes(term) ||
                      doc.hash.includes(term)
                    : true,
            );
    }, [documents, query, status]);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const canCreate = can(session.role, 'documents.create');

    return (
        <AdminLayout
            session={session}
            active="documents"
            title="Documents"
            subtitle="Register, review, sign, publish, and revoke document fingerprints."
            onLogout={logout}
            actions={
                canCreate ? (
                    <Button size="sm" onClick={() => setRegistering(true)}>
                        Register document
                    </Button>
                ) : undefined
            }
        >
            <Toolbar>
                <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search number, title, reference, or hash…"
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-inset ring-ink-200 transition placeholder:text-ink-400 focus:ring-2 focus:ring-brand-500 focus:outline-none sm:max-w-sm"
                />
                <select
                    value={status}
                    onChange={(event) => setStatus(event.target.value as DocumentStatus | 'all')}
                    className="rounded-xl bg-white px-3.5 py-2.5 text-sm capitalize ring-1 ring-inset ring-ink-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                >
                    {statusFilters.map((key) => (
                        <option key={key} value={key}>
                            {key === 'all' ? 'All statuses' : key.replace('_', ' ')}
                        </option>
                    ))}
                </select>
            </Toolbar>

            {visible.length === 0 ? (
                <EmptyState
                    title="No documents found"
                    description="Adjust your filters or register a new document fingerprint."
                    action={
                        canCreate ? <Button onClick={() => setRegistering(true)}>Register document</Button> : undefined
                    }
                />
            ) : (
                <Table head={['Reference', 'Number', 'Title', 'Type', 'Organization', 'Status', '']}>
                    {visible.map((doc) => (
                        <tr key={doc.id} className="transition hover:bg-ink-50/60">
                            <td className="px-4 py-3 font-mono text-xs text-ink-500">{doc.reference}</td>
                            <td className="px-4 py-3 font-medium text-ink-900 whitespace-nowrap">{doc.number}</td>
                            <td className="max-w-xs px-4 py-3">
                                <p className="truncate text-ink-700">{doc.title}</p>
                                <code className="text-xs text-ink-400">{shortHash(doc.hash, 8)}</code>
                            </td>
                            <td className="px-4 py-3 text-ink-600">{lookup.type(doc.documentTypeId)}</td>
                            <td className="px-4 py-3 text-ink-600">{lookup.org(doc.organizationId)}</td>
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

            {registering && <RegisterDocumentModal actor={session.name} onClose={() => setRegistering(false)} />}
            {selected && (
                <DocumentDetail
                    doc={selected}
                    role={session.role}
                    userName={session.name}
                    onClose={() => setSelected(null)}
                    lookup={lookup}
                />
            )}
        </AdminLayout>
    );
}

function DocumentDetail({
    doc,
    role,
    userName,
    onClose,
    lookup,
}: {
    doc: DocumentRecord;
    role: import('../../types/teradocs').RoleKey;
    userName: string;
    onClose: () => void;
    lookup: { org: (id: string) => string; dep: (id: string | null) => string; type: (id: string) => string };
}) {
    const [current, setCurrent] = useState(doc);
    const [reason, setReason] = useState('');
    const [mode, setMode] = useState<'view' | 'revoke'>('view');
    const documents = useDocuments();

    const refresh = () => {
        const updated = documents.find((item) => item.id === doc.id);
        if (updated) setCurrent(updated);
    };

    const submit = () => {
        transitionStatus(current.id, 'pending_review', userName);
        refresh();
    };

    const sendToSignature = () => {
        transitionStatus(current.id, 'pending_signature', userName);
        refresh();
    };

    const publish = () => {
        transitionStatus(current.id, 'published', userName);
        refresh();
    };

    const sign = () => {
        signDocument(current.id, {
            name: userName,
            role: 'Signatory',
            certificate: `BSrE-CA/2026/${Math.floor(Math.random() * 9000 + 1000)}`,
        });
        refresh();
    };

    const revoke = () => {
        transitionStatus(current.id, 'revoked', userName, reason);
        refresh();
        onClose();
    };

    return (
        <Modal
            title={current.number}
            description={current.title}
            onClose={onClose}
            footer={
                <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex gap-2">
                        {current.status === 'draft' && can(role, 'documents.submit') && (
                            <Button size="sm" onClick={submit}>
                                Submit for review
                            </Button>
                        )}
                        {current.status === 'pending_review' && can(role, 'documents.submit') && (
                            <Button size="sm" onClick={sendToSignature}>
                                Send for signature
                            </Button>
                        )}
                        {current.status === 'pending_signature' && can(role, 'documents.sign') && (
                            <Button size="sm" variant="verify" onClick={sign}>
                                Sign
                            </Button>
                        )}
                        {current.status === 'pending_signature' && can(role, 'documents.publish') && (
                            <Button size="sm" onClick={publish}>
                                Publish
                            </Button>
                        )}
                        {current.status === 'published' && can(role, 'documents.revoke') && mode === 'view' && (
                            <Button
                                size="sm"
                                variant="ghost"
                                className="text-rose-600 hover:bg-rose-50"
                                onClick={() => setMode('revoke')}
                            >
                                Revoke
                            </Button>
                        )}
                    </div>
                    <Button variant="secondary" size="sm" onClick={onClose}>
                        Close
                    </Button>
                </div>
            }
        >
            <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={current.status} />
                <ClassificationBadge classification={current.classification} />
                <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-xs text-ink-600">
                    {current.retentionYears}y retention
                </span>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <Row label="Organization" value={lookup.org(current.organizationId)} />
                <Row label="Department" value={lookup.dep(current.departmentId)} />
                <Row label="Document type" value={lookup.type(current.documentTypeId)} />
                <Row label="Reference" value={current.reference} />
                <Row label="Issued at" value={formatDate(current.issuedAt)} />
                <Row label="Valid until" value={current.validUntil ? formatDate(current.validUntil) : 'No expiry'} />
                <Row label="Registered by" value={current.createdBy} />
                <Row label="Registered at" value={formatDateTime(current.registeredAt)} />
            </dl>

            <div className="mt-4">
                <p className="mb-1.5 flex items-center justify-between text-xs font-medium tracking-wide text-ink-500 uppercase">
                    <span>Fingerprint</span>
                    <span className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-600">
                        {current.algorithm}
                    </span>
                </p>
                <HashMono hash={current.hash} full />
            </div>

            {current.signatures.length > 0 && (
                <div className="mt-5">
                    <p className="mb-2 text-xs font-medium tracking-wide text-ink-500 uppercase">Signatures</p>
                    <ul className="space-y-2">
                        {current.signatures.map((signature, index) => (
                            <li
                                key={index}
                                className="rounded-xl bg-verify-50 px-3.5 py-2.5 text-sm ring-1 ring-verify-200"
                            >
                                <p className="font-medium text-verify-800">{signature.signedBy}</p>
                                <p className="text-xs text-verify-700/90">
                                    {signature.role} · {signature.certificate} · {formatDateTime(signature.signedAt)}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {current.revokedAt && (
                <div className="mt-5 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800 ring-1 ring-amber-200">
                    Revoked by {current.revokedBy} on {formatDateTime(current.revokedAt)}.
                    {current.revokeReason && <span> {current.revokeReason}</span>}
                </div>
            )}

            {mode === 'revoke' && (
                <div className="mt-5 flex flex-col gap-3 rounded-xl bg-rose-50 p-4 ring-1 ring-rose-200">
                    <p className="text-sm text-rose-800">
                        Revoke this document? Recipients will see it as no longer valid.
                    </p>
                    <input
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="Reason (optional)"
                        className="w-full rounded-xl border-0 bg-white px-3.5 py-2.5 text-sm ring-1 ring-inset ring-rose-200 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    />
                    <div className="flex gap-2">
                        <Button size="sm" variant="danger" onClick={revoke}>
                            Confirm revoke
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setMode('view')}>
                            Cancel
                        </Button>
                    </div>
                </div>
            )}
        </Modal>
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

function formatDateTime(value: string): string {
    if (!value) return '—';

    return new Date(value).toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
