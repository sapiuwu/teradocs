import { useMemo, useState } from 'react';
import { UserLayout } from '../../layouts/UserLayout';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/AdminUI';
import { ClassificationBadge, StatusBadge } from '../../components/StatusBadge';
import { ButtonLink } from '../../components/Button';
import { useUserGuard } from '../../lib/useAuthGuard';
import {
    useActiveTenant,
    useDocuments,
    useDocumentTypes,
    useNotifications,
    useOrganizations,
} from '../../lib/useStore';
import { shortHash } from '../../lib/hash';

export default function PortalCatalog() {
    const { session, loading, logout } = useUserGuard();
    const tenant = useActiveTenant();
    const documents = useDocuments();
    const documentTypes = useDocumentTypes();
    const organizations = useOrganizations();
    const notifications = useNotifications(session?.userId);
    const [query, setQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');

    const published = useMemo(() => {
        const term = query.trim().toLowerCase();

        return documents
            .filter((doc) => doc.status === 'published' && doc.classification !== 'secret')
            .filter((doc) => (typeFilter === 'all' ? true : doc.documentTypeId === typeFilter))
            .filter((doc) =>
                term ? doc.number.toLowerCase().includes(term) || doc.title.toLowerCase().includes(term) : true,
            );
    }, [documents, query, typeFilter]);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const unread = notifications.filter((item) => !item.read).length;

    return (
        <UserLayout
            session={session}
            active="catalog"
            title="Document catalog"
            subtitle={`Published documents you're allowed to see at ${tenant.name}`}
            onLogout={logout}
            notificationCount={unread}
        >
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search number or title…"
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-inset ring-ink-200 placeholder:text-ink-400 focus:ring-2 focus:ring-brand-500 focus:outline-none sm:max-w-sm"
                />
                <select
                    value={typeFilter}
                    onChange={(event) => setTypeFilter(event.target.value)}
                    className="rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-inset ring-ink-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                >
                    <option value="all">All types</option>
                    {documentTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                            {type.name}
                        </option>
                    ))}
                </select>
            </div>

            {published.length === 0 ? (
                <EmptyState title="No documents" description="No published documents match your search." />
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {published.map((doc) => (
                        <Card key={doc.id} className="flex flex-col">
                            <div className="flex items-start justify-between gap-2">
                                <span className="rounded-lg bg-ink-100 px-2 py-0.5 font-mono text-xs font-semibold text-ink-700">
                                    {doc.number}
                                </span>
                                <ClassificationBadge classification={doc.classification} />
                            </div>
                            <h3 className="mt-3 font-medium text-ink-900">{doc.title}</h3>
                            <p className="mt-1 text-xs text-ink-500">
                                {organizations.find((org) => org.id === doc.organizationId)?.name ?? '—'}
                            </p>
                            <div className="mt-3 flex items-center gap-2">
                                <StatusBadge status={doc.status} />
                                <code className="text-xs text-ink-400">{shortHash(doc.hash, 6)}</code>
                            </div>
                            <div className="mt-auto pt-4">
                                <ButtonLink href="/portal/verify" variant="secondary" size="sm">
                                    Verify a copy
                                </ButtonLink>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </UserLayout>
    );
}
