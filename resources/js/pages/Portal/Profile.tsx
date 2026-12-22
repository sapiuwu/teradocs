import { UserLayout } from '../../layouts/UserLayout';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Brand';
import { useUserGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useDocuments, useNotifications, useOrganizations, useRequests } from '../../lib/useStore';

export default function PortalProfile() {
    const { session, loading, logout } = useUserGuard();
    const tenant = useActiveTenant();
    const organizations = useOrganizations();
    const documents = useDocuments();
    const requests = useRequests();
    const notifications = useNotifications(session?.userId);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const unread = notifications.filter((item) => !item.read).length;
    const myDocs = documents.filter((doc) => doc.holderId === session.userId);
    const myRequests = requests.filter((request) => request.requesterId === session.userId);

    return (
        <UserLayout
            session={session}
            active="profile"
            title="Profile"
            subtitle="Your membership and activity"
            onLogout={logout}
            notificationCount={unread}
        >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card>
                    <div className="flex items-center gap-4">
                        <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-verify-500 to-verify-700 text-xl font-bold text-white">
                            {session.name.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-ink-900">{session.name}</p>
                            <p className="truncate text-sm text-ink-500">{session.position || 'Member'}</p>
                        </div>
                    </div>
                    <dl className="mt-6 space-y-3 text-sm">
                        <Row label="Email" value={session.email} />
                        <Row label="Institution" value={tenant.name} />
                        <Row
                            label="Organization"
                            value={organizations.find((org) => org.id === session.organizationId)?.name ?? '—'}
                        />
                        <Row label="Status" value="Active" badge />
                    </dl>
                </Card>

                <div className="space-y-6 lg:col-span-2">
                    <div className="grid grid-cols-2 gap-4">
                        <Card>
                            <p className="text-sm text-ink-500">Documents held</p>
                            <p className="mt-1 text-3xl font-semibold text-ink-900">{myDocs.length}</p>
                        </Card>
                        <Card>
                            <p className="text-sm text-ink-500">Requests made</p>
                            <p className="mt-1 text-3xl font-semibold text-ink-900">{myRequests.length}</p>
                        </Card>
                    </div>

                    <Card>
                        <h2 className="font-semibold text-ink-900">Recent documents</h2>
                        {myDocs.length === 0 ? (
                            <p className="mt-2 text-sm text-ink-500">No documents yet.</p>
                        ) : (
                            <ul className="mt-4 divide-y divide-ink-100">
                                {myDocs.slice(0, 5).map((doc) => (
                                    <li key={doc.id} className="flex items-center justify-between gap-3 py-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-ink-900">{doc.number}</p>
                                            <p className="truncate text-xs text-ink-500">{doc.title}</p>
                                        </div>
                                        <Badge tone={doc.status === 'published' ? 'verify' : 'neutral'}>
                                            {doc.status}
                                        </Badge>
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

function Row({ label, value, badge }: { label: string; value: string; badge?: boolean }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-500">{label}</dt>
            <dd className="min-w-0 truncate font-medium text-ink-900">
                {badge ? <Badge tone="verify">{value}</Badge> : value}
            </dd>
        </div>
    );
}
