import { UserLayout } from '../../layouts/UserLayout';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/AdminUI';
import { Badge } from '../../components/Brand';
import { Button } from '../../components/Button';
import { useUserGuard } from '../../lib/useAuthGuard';
import { useNotifications } from '../../lib/useStore';
import { markAllNotificationsRead, markNotificationRead } from '../../lib/store';

const kindTone = {
    document: 'verify',
    request: 'brand',
    system: 'neutral',
    verification: 'warning',
} as const;

export default function PortalNotifications() {
    const { session, loading, logout } = useUserGuard();
    const notifications = useNotifications(session?.userId);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const unread = notifications.filter((item) => !item.read).length;

    return (
        <UserLayout
            session={session}
            active="notifications"
            title="Notifications"
            subtitle={unread > 0 ? `${unread} unread` : 'You are all caught up'}
            onLogout={logout}
            notificationCount={unread}
            actions={
                unread > 0 ? (
                    <Button size="sm" variant="secondary" onClick={() => markAllNotificationsRead(session.userId)}>
                        Mark all read
                    </Button>
                ) : undefined
            }
        >
            {notifications.length === 0 ? (
                <EmptyState
                    title="No notifications"
                    description="Updates about your documents and requests appear here."
                />
            ) : (
                <Card className="p-0">
                    <ul className="divide-y divide-ink-100">
                        {notifications.map((item) => (
                            <li
                                key={item.id}
                                className={`flex items-start gap-4 px-4 py-4 ${item.read ? '' : 'bg-verify-50/40'}`}
                            >
                                <span
                                    className={`mt-1 size-2 shrink-0 rounded-full ${item.read ? 'bg-ink-300' : 'bg-verify-500'}`}
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge tone={kindTone[item.kind]}>{item.kind}</Badge>
                                        <span className="font-medium text-ink-900">{item.title}</span>
                                    </div>
                                    <p className="mt-1 text-sm text-ink-600">{item.body}</p>
                                    <p className="mt-1 text-xs text-ink-400">{relative(item.createdAt)}</p>
                                </div>
                                {!item.read && (
                                    <button
                                        type="button"
                                        onClick={() => markNotificationRead(item.id)}
                                        className="shrink-0 text-xs text-ink-500 hover:text-verify-600"
                                    >
                                        Mark read
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </Card>
            )}
        </UserLayout>
    );
}

function relative(value: string): string {
    const diff = Date.now() - new Date(value).getTime();
    const minutes = Math.round(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    return `${Math.round(hours / 24)}d ago`;
}
