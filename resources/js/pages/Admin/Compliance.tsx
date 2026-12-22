import { useMemo } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card } from '../../components/Card';
import { StatCard, Table } from '../../components/AdminUI';
import { StatusBadge, ClassificationBadge } from '../../components/StatusBadge';
import { Badge } from '../../components/Brand';
import { Button } from '../../components/Button';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useDocuments, useDocumentTypes, useTenantSettings } from '../../lib/useStore';

export default function Compliance() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const settings = useTenantSettings();
    const documents = useDocuments();
    const documentTypes = useDocumentTypes();

    const rows = useMemo(() => {
        return documents
            .map((doc) => {
                const retentionEnd = new Date(doc.issuedAt);
                retentionEnd.setFullYear(retentionEnd.getFullYear() + doc.retentionYears);
                const daysLeft = Math.round((retentionEnd.getTime() - Date.now()) / 86400000);
                const signed = doc.signatures.length > 0;
                const requiresSignature =
                    documentTypes.find((type) => type.id === doc.documentTypeId)?.requiresSignature ?? false;

                return { doc, retentionEnd, daysLeft, signed, requiresSignature };
            })
            .sort((a, b) => a.daysLeft - b.daysLeft);
    }, [documents, documentTypes]);

    const unsignedRequired = rows.filter((row) => row.requiresSignature && !row.signed);
    const expiringSoon = rows.filter((row) => row.daysLeft >= 0 && row.daysLeft < 180);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const exportCsv = () => {
        const header = ['Reference', 'Number', 'Type', 'Status', 'Retention ends', 'Days left', 'Signed'];
        const lines = rows.map((row) => [
            row.doc.reference,
            row.doc.number,
            documentTypes.find((type) => type.id === row.doc.documentTypeId)?.name ?? '',
            row.doc.status,
            row.retentionEnd.toISOString().slice(0, 10),
            row.daysLeft,
            row.signed ? 'yes' : 'no',
        ]);
        const csv = [header, ...lines]
            .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
            .join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `compliance-${tenant.slug}-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <AdminLayout
            session={session}
            active="compliance"
            title="Compliance"
            subtitle={`Retention and signature policy for ${tenant.name}`}
            onLogout={logout}
            actions={
                <Button size="sm" variant="secondary" onClick={exportCsv}>
                    Export CSV
                </Button>
            }
        >
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <StatCard label="Documents tracked" value={rows.length} />
                <StatCard
                    label="Missing signatures"
                    value={unsignedRequired.length}
                    tone="danger"
                    hint="Required but unsigned"
                />
                <StatCard label="Expiring < 180 days" value={expiringSoon.length} tone="warning" />
                <StatCard label="Retention default" value={`${settings.defaultRetentionYears}y`} />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card>
                    <h2 className="font-semibold text-ink-900">Signature policy</h2>
                    <p className="mt-1 text-sm text-ink-500">
                        {settings.requireSignature
                            ? 'Digital signatures are required before publishing.'
                            : 'Digital signatures are optional for this tenant.'}
                    </p>
                </Card>
                <Card>
                    <h2 className="font-semibold text-ink-900">Hash algorithm</h2>
                    <p className="mt-1 text-sm text-ink-500">
                        Fingerprints are computed with {settings.hashAlgorithm}.
                    </p>
                </Card>
                <Card>
                    <h2 className="font-semibold text-ink-900">Retention</h2>
                    <p className="mt-1 text-sm text-ink-500">
                        Records persist for their full retention period, even after revocation.
                    </p>
                </Card>
            </div>

            <div className="mt-6">
                <h2 className="mb-3 font-semibold text-ink-900">Retention schedule</h2>
                <Table
                    head={['Reference', 'Number', 'Classification', 'Status', 'Retention ends', 'Days left', 'Signed']}
                >
                    {rows.map((row) => (
                        <tr key={row.doc.id} className="transition hover:bg-ink-50/60">
                            <td className="px-4 py-3 font-mono text-xs text-ink-500">{row.doc.reference}</td>
                            <td className="px-4 py-3 font-medium text-ink-900 whitespace-nowrap">{row.doc.number}</td>
                            <td className="px-4 py-3">
                                <ClassificationBadge classification={row.doc.classification} />
                            </td>
                            <td className="px-4 py-3">
                                <StatusBadge status={row.doc.status} />
                            </td>
                            <td className="px-4 py-3 text-ink-600">{row.retentionEnd.toISOString().slice(0, 10)}</td>
                            <td className="px-4 py-3">
                                <span
                                    className={`font-medium tabular-nums ${row.daysLeft < 180 ? 'text-amber-600' : 'text-ink-600'}`}
                                >
                                    {row.daysLeft}
                                </span>
                            </td>
                            <td className="px-4 py-3">
                                {row.signed ? (
                                    <Badge tone="verify">Signed</Badge>
                                ) : row.requiresSignature ? (
                                    <Badge tone="danger">Missing</Badge>
                                ) : (
                                    <Badge tone="neutral">N/A</Badge>
                                )}
                            </td>
                        </tr>
                    ))}
                </Table>
            </div>
        </AdminLayout>
    );
}
