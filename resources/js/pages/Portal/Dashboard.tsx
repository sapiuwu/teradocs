import { useMemo } from 'react';
import { UserLayout } from '../../layouts/UserLayout';
import { Card } from '../../components/Card';
import { StatCard, EmptyState } from '../../components/AdminUI';
import { StatusBadge, ClassificationBadge } from '../../components/StatusBadge';
import { Badge } from '../../components/Brand';
import { ButtonLink } from '../../components/Button';
import { useUserGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useDocuments, useNotifications, useRequests } from '../../lib/useStore';

export default function PortalDashboard() {
    const { session, loading, logout } = useUserGuard();
    const tenant = useActiveTenant();
    const documents = useDocuments();
    const requests = useRequests();
    const notifications = useNotifications(session?.userId);

    const mine = useMemo(
        () => documents.filter((doc) => doc.holderId === session?.userId),
        [documents, session?.userId],
    );
    const myRequests = useMemo(
        () => requests.filter((request) => request.requesterId === session?.userId),
        [requests, session?.userId],
    );
    const unread = notifications.filter((item) => !item.read).length;
    const published = mine.filter((doc) => doc.status === 'published');

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    return (
        <UserLayout
            session={session}
            active="dashboard"
            title="My dashboard"
            subtitle={`${tenant.name} · member portal`}
            onLogout={logout}
            notificationCount={unread}
            actions={
                <div className="flex items-center gap-2">
                    <ButtonLink href="/portal/verify" size="sm" variant="verify">
                        Verify a document
                    </ButtonLink>
                    <ButtonLink href="/portal/requests" size="sm" variant="secondary">
                        New request
                    </ButtonLink>
                </div>
            }
        >
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <StatCard label="My documents" value={mine.length} />
                <StatCard label="Published" value={published.length} tone="verify" />
                <StatCard
                    label="Open requests"
                    value={
                        myRequests.filter((request) => request.status === 'pending' || request.status === 'in_progress')
                            .length
                    }
                    tone="brand"
                />
                <StatCard label="Notifications" value={unread} tone="warning" hint="Unread" />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-semibold text-ink-900">My documents</h2>
                        <ButtonLink href="/portal/documents" variant="ghost" size="sm">
                            View all
                        </ButtonLink>
                    </div>
                    {mine.length === 0 ? (
                        <EmptyState
                            title="No documents yet"
                            description="Documents issued to you will appear here."
                            action={
                                <ButtonLink href="/portal/requests" size="sm">
                                    Request a document
                                </ButtonLink>
                            }
                        />
                    ) : (
                        <ul className="divide-y divide-ink-100">
                            {mine.slice(0, 5).map((doc) => (
                                <li key={doc.id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-ink-900">{doc.number}</p>
                                        <p className="truncate text-xs text-ink-500">{doc.title}</p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <ClassificationBadge classification={doc.classification} />
                                        <StatusBadge status={doc.status} />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <Card>
                    <h2 className="mb-4 font-semibold text-ink-900">Recent notifications</h2>
                    {notifications.length === 0 ? (
                        <p className="text-sm text-ink-500">No notifications yet.</p>
                    ) : (
                        <ul className="space-y-4">
                            {notifications.slice(0, 5).map((item) => (
                                <li key={item.id} className="flex gap-3">
                                    <span
                                        className={`mt-1 size-2 shrink-0 rounded-full ${item.read ? 'bg-ink-300' : 'bg-verify-500'}`}
                                    />
                                    <div className="min-w-0">
                                        <p className="text-sm text-ink-800">{item.title}</p>
                                        <p className="text-xs text-ink-500">{item.body}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            <div className="mt-6">
                <Card>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-semibold text-ink-900">My requests</h2>
                        <ButtonLink href="/portal/requests" variant="ghost" size="sm">
                            Manage
                        </ButtonLink>
                    </div>
                    {myRequests.length === 0 ? (
                        <EmptyState
                            title="No requests"
                            description="Request documents you need from your institution."
                        />
                    ) : (
                        <ul className="divide-y divide-ink-100">
                            {myRequests.map((request) => (
                                <li key={request.id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-ink-900">{request.purpose}</p>
                                        <p className="truncate text-xs text-ink-500">
                                            Submitted {new Date(request.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <Badge
                                        tone={
                                            request.status === 'fulfilled'
                                                ? 'verify'
                                                : request.status === 'rejected'
                                                  ? 'danger'
                                                  : request.status === 'in_progress'
                                                    ? 'brand'
                                                    : 'warning'
                                        }
                                    >
                                        {request.status.replace('_', ' ')}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>
        </UserLayout>
    );
}
