import { useMemo, useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Table, EmptyState, Toolbar, Modal } from '../../components/AdminUI';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Brand';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useDocumentTypes, useOrganizations, useRequests } from '../../lib/useStore';
import { updateRequestStatus } from '../../lib/store';
import { can } from '../../lib/roles';
import type { DocumentRequest, RequestStatus } from '../../types/teradocs';

const statusTone: Record<RequestStatus, 'warning' | 'brand' | 'verify' | 'danger'> = {
    pending: 'warning',
    in_progress: 'brand',
    fulfilled: 'verify',
    rejected: 'danger',
};

export default function Requests() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const requests = useRequests();
    const organizations = useOrganizations();
    const documentTypes = useDocumentTypes();
    const [filter, setFilter] = useState<RequestStatus | 'all'>('all');
    const [selected, setSelected] = useState<DocumentRequest | null>(null);

    const visible = useMemo(
        () =>
            requests
                .slice()
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .filter((request) => (filter === 'all' ? true : request.status === filter)),
        [requests, filter],
    );

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const manage = can(session.role, 'requests.manage');

    return (
        <AdminLayout
            session={session}
            active="requests"
            title="Document requests"
            subtitle={`Requests from members of ${tenant.name}`}
            onLogout={logout}
        >
            <Toolbar>
                <p className="text-sm text-ink-500">{requests.length} requests</p>
                <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value as RequestStatus | 'all')}
                    className="rounded-xl bg-white px-3.5 py-2.5 text-sm capitalize ring-1 ring-inset ring-ink-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                >
                    {(['all', 'pending', 'in_progress', 'fulfilled', 'rejected'] as const).map((key) => (
                        <option key={key} value={key}>
                            {key === 'all' ? 'All statuses' : key.replace('_', ' ')}
                        </option>
                    ))}
                </select>
            </Toolbar>

            {visible.length === 0 ? (
                <EmptyState title="No requests" description="Requests submitted by portal users will appear here." />
            ) : (
                <Table head={['Requester', 'Document type', 'Purpose', 'Status', 'Assigned to', 'Created', '']}>
                    {visible.map((request) => (
                        <tr key={request.id} className="transition hover:bg-ink-50/60">
                            <td className="px-4 py-3">
                                <p className="font-medium text-ink-900">{request.requesterName}</p>
                                <p className="text-xs text-ink-500">
                                    {organizations.find((org) => org.id === request.organizationId)?.name ?? '—'}
                                </p>
                            </td>
                            <td className="px-4 py-3 text-ink-600">
                                {documentTypes.find((type) => type.id === request.documentTypeId)?.name ?? '—'}
                            </td>
                            <td className="max-w-xs px-4 py-3">
                                <p className="truncate text-ink-600">{request.purpose}</p>
                            </td>
                            <td className="px-4 py-3">
                                <Badge tone={statusTone[request.status]}>{request.status.replace('_', ' ')}</Badge>
                            </td>
                            <td className="px-4 py-3 text-ink-600">{request.assignedTo ?? '—'}</td>
                            <td className="px-4 py-3 text-ink-500">{formatDate(request.createdAt)}</td>
                            <td className="px-4 py-3 text-right">
                                <Button variant="secondary" size="sm" onClick={() => setSelected(request)}>
                                    Open
                                </Button>
                            </td>
                        </tr>
                    ))}
                </Table>
            )}

            {selected && (
                <RequestModal
                    request={selected}
                    actor={session.name}
                    canManage={manage}
                    documentTypeName={documentTypes.find((type) => type.id === selected.documentTypeId)?.name ?? '—'}
                    onClose={() => setSelected(null)}
                />
            )}
        </AdminLayout>
    );
}

function RequestModal({
    request,
    actor,
    canManage,
    documentTypeName,
    onClose,
}: {
    request: DocumentRequest;
    actor: string;
    canManage: boolean;
    documentTypeName: string;
    onClose: () => void;
}) {
    const [note, setNote] = useState(request.note);
    const [current, setCurrent] = useState(request);

    const act = (status: RequestStatus) => {
        updateRequestStatus(current.id, status, actor, note);
        setCurrent({ ...current, status, note, assignedTo: current.assignedTo ?? actor });
    };

    return (
        <Modal
            title={documentTypeName}
            description={`Requested by ${current.requesterName}`}
            onClose={onClose}
            footer={
                <div className="flex w-full flex-wrap items-center gap-2">
                    {canManage && (current.status === 'pending' || current.status === 'in_progress') && (
                        <>
                            <Button size="sm" onClick={() => act('in_progress')}>
                                Start working
                            </Button>
                            <Button size="sm" variant="verify" onClick={() => act('fulfilled')}>
                                Mark fulfilled
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="text-rose-600 hover:bg-rose-50"
                                onClick={() => act('rejected')}
                            >
                                Reject
                            </Button>
                        </>
                    )}
                    <Button variant="secondary" size="sm" className="ml-auto" onClick={onClose}>
                        Close
                    </Button>
                </div>
            }
        >
            <div className="flex items-center gap-2">
                <Badge tone={statusTone[current.status]}>{current.status.replace('_', ' ')}</Badge>
                <span className="text-xs text-ink-500">Created {formatDate(current.createdAt)}</span>
            </div>

            <div className="mt-4 rounded-xl bg-ink-50 px-3.5 py-3 ring-1 ring-ink-200">
                <p className="text-xs font-medium tracking-wide text-ink-500 uppercase">Purpose</p>
                <p className="mt-1 text-sm text-ink-800">{current.purpose}</p>
            </div>

            <div className="mt-4">
                <p className="mb-1.5 text-xs font-medium tracking-wide text-ink-500 uppercase">Internal note</p>
                <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    disabled={!canManage}
                    rows={3}
                    placeholder="Add a note visible to the requester…"
                    className="w-full resize-none rounded-xl bg-ink-50 px-3.5 py-2.5 text-sm ring-1 ring-inset ring-ink-200 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
            </div>
        </Modal>
    );
}

function formatDate(value: string): string {
    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
