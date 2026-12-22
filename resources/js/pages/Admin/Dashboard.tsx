import { useMemo } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card } from '../../components/Card';
import { StatCard, EmptyState } from '../../components/AdminUI';
import { StatusBadge } from '../../components/StatusBadge';
import { Badge } from '../../components/Brand';
import { ButtonLink } from '../../components/Button';
import { useAdminGuard } from '../../lib/useAuthGuard';
import {
    useActiveTenant,
    useAdmins,
    useAudit,
    useDepartments,
    useDocuments,
    useRequests,
    useUsers,
} from '../../lib/useStore';
import type { DocumentStatus } from '../../types/teradocs';

const statusOrder: DocumentStatus[] = [
    'draft',
    'pending_review',
    'pending_signature',
    'published',
    'revoked',
    'expired',
];

export default function Dashboard() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const documents = useDocuments();
    const users = useUsers();
    const admins = useAdmins();
    const requests = useRequests();
    const departments = useDepartments();
    const audit = useAudit();

    const stats = useMemo(() => {
        const published = documents.filter((doc) => doc.status === 'published').length;
        const pending = documents.filter(
            (doc) => doc.status === 'pending_review' || doc.status === 'pending_signature',
        ).length;
        const revoked = documents.filter((doc) => doc.status === 'revoked').length;

        return { total: documents.length, published, pending, revoked };
    }, [documents]);

    const distribution = useMemo(
        () => statusOrder.map((status) => ({ status, count: documents.filter((doc) => doc.status === status).length })),
        [documents],
    );

    const monthly = useMemo(() => {
        const buckets = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const counts: number[] = Array.from({ length: 6 }, () => 0);
        const now = new Date();

        documents.forEach((doc) => {
            const created = new Date(doc.registeredAt);
            const diff = (now.getFullYear() - created.getFullYear()) * 12 + (now.getMonth() - created.getMonth());

            if (diff >= 0 && diff < 6) counts[5 - diff] += 1;
        });

        return buckets.map((month, index) => ({ month, count: counts[index] }));
    }, [documents]);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const maxMonthly = Math.max(1, ...monthly.map((item) => item.count));
    const maxDistribution = Math.max(1, ...distribution.map((item) => item.count));

    return (
        <AdminLayout
            session={session}
            active="dashboard"
            title="Dashboard"
            subtitle={`${tenant.name} · ${tenant.plan} plan`}
            onLogout={logout}
            actions={
                <div className="flex items-center gap-2">
                    <ButtonLink href={`/verify/${tenant.slug}`} variant="secondary" size="sm">
                        Public portal
                    </ButtonLink>
                    <ButtonLink href="/admin/documents" size="sm">
                        New document
                    </ButtonLink>
                </div>
            }
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total documents" value={stats.total} hint={`${departments.length} departments`} />
                <StatCard label="Published" value={stats.published} tone="verify" delta={`${users.length} members`} />
                <StatCard
                    label="Open requests"
                    value={requests.filter((r) => r.status === 'pending' || r.status === 'in_progress').length}
                    tone="brand"
                    hint={`${admins.length} admins`}
                />
                <StatCard label="Revoked" value={stats.revoked} tone="warning" hint="Historical, auditable" />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="font-semibold text-ink-900">Documents registered</h2>
                            <p className="text-sm text-ink-500">Last 6 months</p>
                        </div>
                        <Badge tone="brand">+{monthly[5].count} this month</Badge>
                    </div>

                    <div className="flex h-48 items-end gap-3">
                        {monthly.map((item) => (
                            <div key={item.month} className="flex flex-1 flex-col items-center gap-2">
                                <div className="flex w-full flex-1 items-end">
                                    <div
                                        className="w-full rounded-lg bg-gradient-to-t from-brand-500 to-brand-400 transition-all"
                                        style={{
                                            height: `${(item.count / maxMonthly) * 100}%`,
                                            minHeight: item.count ? '8px' : '2px',
                                        }}
                                        title={`${item.count} documents`}
                                    />
                                </div>
                                <span className="text-xs text-ink-500">{item.month}</span>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card>
                    <h2 className="mb-5 font-semibold text-ink-900">Status distribution</h2>
                    <ul className="space-y-3">
                        {distribution.map((item) => (
                            <li key={item.status}>
                                <div className="mb-1 flex items-center justify-between text-sm">
                                    <StatusBadge status={item.status} />
                                    <span className="font-medium tabular-nums text-ink-700">{item.count}</span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
                                    <div
                                        className="h-full rounded-full bg-brand-500"
                                        style={{ width: `${(item.count / maxDistribution) * 100}%` }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-semibold text-ink-900">Recent documents</h2>
                        <ButtonLink href="/admin/documents" variant="ghost" size="sm">
                            View all
                        </ButtonLink>
                    </div>
                    {documents.length === 0 ? (
                        <EmptyState title="No documents yet" description="Register a document to see it here." />
                    ) : (
                        <ul className="divide-y divide-ink-100">
                            {documents.slice(0, 5).map((doc) => (
                                <li key={doc.id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-ink-900">{doc.number}</p>
                                        <p className="truncate text-xs text-ink-500">{doc.title}</p>
                                    </div>
                                    <StatusBadge status={doc.status} />
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <Card>
                    <h2 className="mb-4 font-semibold text-ink-900">Recent activity</h2>
                    {audit.length === 0 ? (
                        <p className="text-sm text-ink-500">No activity yet.</p>
                    ) : (
                        <ul className="space-y-4">
                            {audit.slice(0, 5).map((entry) => (
                                <li key={entry.id} className="flex gap-3">
                                    <span className="mt-1 size-2 shrink-0 rounded-full bg-brand-400" />
                                    <div className="min-w-0">
                                        <p className="text-sm text-ink-700">{entry.description}</p>
                                        <p className="text-xs text-ink-400">
                                            {entry.actor} · {relative(entry.at)}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>
        </AdminLayout>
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
