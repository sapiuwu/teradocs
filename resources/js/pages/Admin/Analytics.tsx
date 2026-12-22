import { useMemo, useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card } from '../../components/Card';
import { StatCard } from '../../components/AdminUI';
import { StatusBadge } from '../../components/StatusBadge';
import { Button } from '../../components/Button';
import { useAdminGuard } from '../../lib/useAuthGuard';
import {
    useActiveTenant,
    useAudit,
    useDocuments,
    useDocumentTypes,
    useOrganizations,
    useRequests,
} from '../../lib/useStore';
import type { DocumentStatus } from '../../types/teradocs';

type Grouping = 'organization' | 'type' | 'status';

interface ReportRow {
    label: string;
    total: number;
    published: number;
    status?: DocumentStatus;
}

export default function Analytics() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const documents = useDocuments();
    const organizations = useOrganizations();
    const documentTypes = useDocumentTypes();
    const requests = useRequests();
    const audit = useAudit();
    const [grouping, setGrouping] = useState<Grouping>('organization');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');

    const verifications = useMemo(() => audit.filter((entry) => entry.action === 'document.verified'), [audit]);

    const filtered = useMemo(() => {
        return documents.filter((doc) => {
            if (from && doc.registeredAt < from) return false;
            if (to && doc.registeredAt > `${to}T23:59:59`) return false;

            return true;
        });
    }, [documents, from, to]);

    const rows = useMemo<ReportRow[]>(() => {
        if (grouping === 'organization') {
            return organizations.map((org) => ({
                label: org.name,
                total: filtered.filter((doc) => doc.organizationId === org.id).length,
                published: filtered.filter((doc) => doc.organizationId === org.id && doc.status === 'published').length,
            }));
        }
        if (grouping === 'type') {
            return documentTypes.map((type) => ({
                label: type.name,
                total: filtered.filter((doc) => doc.documentTypeId === type.id).length,
                published: filtered.filter((doc) => doc.documentTypeId === type.id && doc.status === 'published')
                    .length,
            }));
        }

        return (['draft', 'pending_review', 'pending_signature', 'published', 'revoked', 'expired'] as const).map(
            (status) => ({
                label: status.replace('_', ' '),
                total: filtered.filter((doc) => doc.status === status).length,
                published: status === 'published' ? filtered.filter((doc) => doc.status === 'published').length : 0,
                status,
            }),
        );
    }, [grouping, filtered, organizations, documentTypes]);

    const exportCsv = () => {
        const header = ['Group', 'Total', 'Published'];
        const lines = rows.map((row) => [row.label, row.total, row.published]);
        const csv = [header, ...lines]
            .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
            .join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `report-${grouping}-${tenant.slug}-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const maximum = Math.max(1, ...rows.map((row) => row.total));

    return (
        <AdminLayout
            session={session}
            active="analytics"
            title="Analytics"
            subtitle={`Operational insights for ${tenant.name}`}
            onLogout={logout}
            actions={
                <Button size="sm" variant="secondary" onClick={exportCsv}>
                    Export CSV
                </Button>
            }
        >
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <StatCard label="Documents" value={filtered.length} />
                <StatCard
                    label="Published"
                    value={filtered.filter((doc) => doc.status === 'published').length}
                    tone="verify"
                />
                <StatCard label="Verifications" value={verifications.length} tone="brand" />
                <StatCard
                    label="Open requests"
                    value={
                        requests.filter((request) => request.status === 'pending' || request.status === 'in_progress')
                            .length
                    }
                    tone="warning"
                />
            </div>

            <Card className="mt-6">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex flex-wrap gap-3">
                        <label className="text-sm">
                            <span className="mb-1 block font-medium text-ink-600">From</span>
                            <input
                                type="date"
                                value={from}
                                onChange={(event) => setFrom(event.target.value)}
                                className="rounded-xl bg-ink-50 px-3 py-2 text-sm ring-1 ring-inset ring-ink-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                            />
                        </label>
                        <label className="text-sm">
                            <span className="mb-1 block font-medium text-ink-600">To</span>
                            <input
                                type="date"
                                value={to}
                                onChange={(event) => setTo(event.target.value)}
                                className="rounded-xl bg-ink-50 px-3 py-2 text-sm ring-1 ring-inset ring-ink-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                            />
                        </label>
                    </div>
                    <div className="flex gap-1 rounded-xl bg-ink-100 p-1">
                        {(['organization', 'type', 'status'] as Grouping[]).map((key) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setGrouping(key)}
                                className={`rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition ${
                                    grouping === key
                                        ? 'bg-white text-ink-900 shadow-sm'
                                        : 'text-ink-500 hover:text-ink-800'
                                }`}
                            >
                                {key}
                            </button>
                        ))}
                    </div>
                </div>

                <ul className="space-y-4">
                    {rows.map((row) => (
                        <li key={row.label}>
                            <div className="mb-1.5 flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2 font-medium text-ink-800 capitalize">
                                    {'status' in row && row.status ? <StatusBadge status={row.status} /> : row.label}
                                </span>
                                <span className="text-ink-500">
                                    <span className="font-semibold text-ink-900">{row.total}</span> total ·{' '}
                                    {row.published} published
                                </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600"
                                    style={{ width: `${(row.total / maximum) * 100}%` }}
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            </Card>
        </AdminLayout>
    );
}
