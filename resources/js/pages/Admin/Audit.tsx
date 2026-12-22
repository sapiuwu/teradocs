import { useMemo, useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { EmptyState, Toolbar } from '../../components/AdminUI';
import { Badge } from '../../components/Brand';
import { Button } from '../../components/Button';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useAudit } from '../../lib/useStore';
import type { AuditAction } from '../../types/teradocs';

const actionTone: Record<AuditAction, 'brand' | 'verify' | 'warning' | 'danger' | 'neutral'> = {
    'auth.login': 'neutral',
    'auth.logout': 'neutral',
    'auth.2fa': 'verify',
    'document.created': 'brand',
    'document.updated': 'brand',
    'document.submitted': 'brand',
    'document.signed': 'verify',
    'document.published': 'verify',
    'document.revoked': 'warning',
    'document.verified': 'neutral',
    'request.created': 'brand',
    'request.fulfilled': 'verify',
    'request.rejected': 'danger',
    'masterdata.created': 'brand',
    'masterdata.updated': 'brand',
    'admin.invited': 'brand',
    'user.invited': 'brand',
    'role.assigned': 'warning',
    'apikey.created': 'brand',
    'apikey.revoked': 'warning',
    'settings.updated': 'neutral',
};

const groups: { label: string; match: (action: AuditAction) => boolean }[] = [
    { label: 'All events', match: () => true },
    { label: 'Documents', match: (action) => action.startsWith('document.') || action.startsWith('request.') },
    { label: 'Authentication', match: (action) => action.startsWith('auth.') },
    {
        label: 'Administration',
        match: (action) =>
            action.startsWith('admin.') ||
            action.startsWith('user.') ||
            action.startsWith('role.') ||
            action.startsWith('settings.') ||
            action.startsWith('apikey.') ||
            action.startsWith('masterdata.'),
    },
];

export default function Audit() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const audit = useAudit();
    const [group, setGroup] = useState(0);
    const [query, setQuery] = useState('');

    const visible = useMemo(() => {
        const matcher = groups[group].match;
        const term = query.trim().toLowerCase();

        return audit
            .filter((entry) => matcher(entry.action))
            .filter((entry) =>
                term
                    ? entry.description.toLowerCase().includes(term) || entry.actor.toLowerCase().includes(term)
                    : true,
            );
    }, [audit, group, query]);

    const exportCsv = () => {
        const header = ['Time', 'Actor', 'Action', 'Entity', 'Description', 'IP'];
        const rows = visible.map((entry) => [
            entry.at,
            entry.actor,
            entry.action,
            entry.entityId,
            entry.description,
            entry.ip,
        ]);
        const csv = [header, ...rows]
            .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
            .join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `audit-${tenant.slug}-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    return (
        <AdminLayout
            session={session}
            active="audit"
            title="Audit trail"
            subtitle={`Immutable record of everything that happened in ${tenant.name}`}
            onLogout={logout}
            actions={
                <Button size="sm" variant="secondary" onClick={exportCsv}>
                    Export CSV
                </Button>
            }
        >
            <Toolbar>
                <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by actor or description…"
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-inset ring-ink-200 placeholder:text-ink-400 focus:ring-2 focus:ring-brand-500 focus:outline-none sm:max-w-sm"
                />
                <div className="flex gap-1 rounded-xl bg-ink-200/70 p-1">
                    {groups.map((item, index) => (
                        <button
                            key={item.label}
                            type="button"
                            onClick={() => setGroup(index)}
                            className={`rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${
                                group === index ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-800'
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </Toolbar>

            {visible.length === 0 ? (
                <EmptyState title="No audit events" description="Events will appear here as users work." />
            ) : (
                <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink-200/70">
                    <ol className="divide-y divide-ink-100">
                        {visible.map((entry) => (
                            <li key={entry.id} className="flex items-start gap-4 px-4 py-3.5">
                                <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-ink-100 text-xs font-semibold text-ink-600">
                                    {entry.actor === 'Public' ? 'P' : entry.actor.charAt(0).toUpperCase()}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge tone={actionTone[entry.action]}>
                                            {entry.action.replace(/[._]/g, ' ')}
                                        </Badge>
                                        <span className="text-sm text-ink-700">{entry.description}</span>
                                    </div>
                                    <p className="mt-0.5 text-xs text-ink-500">
                                        {entry.actor} · {entry.actorEmail} · {entry.ip}
                                    </p>
                                </div>
                                <time className="shrink-0 text-xs text-ink-400">{formatDateTime(entry.at)}</time>
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </AdminLayout>
    );
}

function formatDateTime(value: string): string {
    return new Date(value).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
