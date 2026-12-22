import { useMemo, useState } from 'react';
import { UserLayout } from '../../layouts/UserLayout';
import { Card, Field, inputClass } from '../../components/Card';
import { EmptyState, Modal } from '../../components/AdminUI';
import { Badge } from '../../components/Brand';
import { Button } from '../../components/Button';
import { useUserGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useDocumentTypes, useNotifications, useRequests } from '../../lib/useStore';
import { createRequest } from '../../lib/store';

const statusTone = {
    pending: 'warning',
    in_progress: 'brand',
    fulfilled: 'verify',
    rejected: 'danger',
} as const;

export default function PortalRequests() {
    const { session, loading, logout } = useUserGuard();
    const tenant = useActiveTenant();
    const requests = useRequests();
    const documentTypes = useDocumentTypes();
    const notifications = useNotifications(session?.userId);
    const [creating, setCreating] = useState(false);

    const mine = useMemo(
        () =>
            requests
                .filter((request) => request.requesterId === session?.userId)
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        [requests, session?.userId],
    );

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const unread = notifications.filter((item) => !item.read).length;

    return (
        <UserLayout
            session={session}
            active="requests"
            title="My requests"
            subtitle="Ask your institution to issue a document"
            onLogout={logout}
            notificationCount={unread}
            actions={
                <Button size="sm" variant="verify" onClick={() => setCreating(true)}>
                    New request
                </Button>
            }
        >
            {mine.length === 0 ? (
                <EmptyState
                    title="No requests yet"
                    description="Request a document and track its status here."
                    action={
                        <Button variant="verify" onClick={() => setCreating(true)}>
                            New request
                        </Button>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {mine.map((request) => (
                        <Card key={request.id}>
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-medium text-ink-900">
                                        {documentTypes.find((type) => type.id === request.documentTypeId)?.name ??
                                            'Document'}
                                    </p>
                                    <p className="mt-0.5 text-sm text-ink-500">{request.purpose}</p>
                                </div>
                                <Badge tone={statusTone[request.status]}>{request.status.replace('_', ' ')}</Badge>
                            </div>
                            {request.note && (
                                <p className="mt-3 rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-600 ring-1 ring-ink-100">
                                    {request.note}
                                </p>
                            )}
                            <p className="mt-3 text-xs text-ink-400">
                                Submitted {new Date(request.createdAt).toLocaleDateString()}
                                {request.assignedTo ? ` · handled by ${request.assignedTo}` : ''}
                            </p>
                        </Card>
                    ))}
                </div>
            )}

            {creating && (
                <NewRequestModal
                    tenant={tenant.name}
                    requesterId={session.userId}
                    requesterName={session.name}
                    organizationId={session.organizationId}
                    onClose={() => setCreating(false)}
                />
            )}
        </UserLayout>
    );
}

function NewRequestModal({
    tenant,
    requesterId,
    requesterName,
    organizationId,
    onClose,
}: {
    tenant: string;
    requesterId: string;
    requesterName: string;
    organizationId: string;
    onClose: () => void;
}) {
    const documentTypes = useDocumentTypes();
    const [documentTypeId, setDocumentTypeId] = useState(documentTypes[0]?.id ?? '');
    const [purpose, setPurpose] = useState('');
    const [error, setError] = useState('');

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!documentTypeId || !purpose.trim()) {
            setError('Choose a document type and describe the purpose.');

            return;
        }
        createRequest({ requesterId, requesterName, organizationId, documentTypeId, purpose });
        onClose();
    };

    void tenant;

    return (
        <Modal
            title="New document request"
            description="Your request will be handled by the institution's administrators."
            onClose={onClose}
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="request-form" variant="verify">
                        Submit request
                    </Button>
                </>
            }
        >
            <form id="request-form" onSubmit={submit} className="flex flex-col gap-4">
                <Field label="Document type">
                    <select
                        value={documentTypeId}
                        onChange={(e) => setDocumentTypeId(e.target.value)}
                        className={inputClass}
                    >
                        {documentTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                                {type.name}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="Purpose">
                    <textarea
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        rows={3}
                        placeholder="e.g. Applying for a work visa"
                        className="w-full resize-none rounded-xl bg-ink-50 px-3.5 py-2.5 text-sm ring-1 ring-inset ring-ink-200 focus:bg-white focus:ring-2 focus:ring-verify-500 focus:outline-none"
                    />
                </Field>
                {error && <p className="text-sm text-rose-600">{error}</p>}
            </form>
        </Modal>
    );
}
