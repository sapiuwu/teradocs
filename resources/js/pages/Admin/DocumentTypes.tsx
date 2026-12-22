import { useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Table, EmptyState, Toolbar, Modal } from '../../components/AdminUI';
import { ClassificationBadge } from '../../components/StatusBadge';
import { Field, inputClass } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Brand';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useDocumentTypes } from '../../lib/useStore';
import { upsertDocumentType } from '../../lib/store';
import { can } from '../../lib/roles';
import type { DocumentType } from '../../types/teradocs';

export default function DocumentTypes() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const documentTypes = useDocumentTypes();
    const [editing, setEditing] = useState<Partial<DocumentType> | null>(null);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const manage = can(session.role, 'masterdata.manage');

    return (
        <AdminLayout
            session={session}
            active="document-types"
            title="Document types"
            subtitle={`Classification and retention rules for ${tenant.name}`}
            onLogout={logout}
            actions={
                manage ? (
                    <Button
                        size="sm"
                        onClick={() =>
                            setEditing({
                                requiresSignature: true,
                                classification: 'internal',
                                retentionYears: 5,
                                status: 'active',
                            })
                        }
                    >
                        New document type
                    </Button>
                ) : undefined
            }
        >
            <Toolbar>
                <p className="text-sm text-ink-500">{documentTypes.length} document types configured</p>
            </Toolbar>

            {documentTypes.length === 0 ? (
                <EmptyState
                    title="No document types"
                    description="Define the types of documents your institution issues."
                />
            ) : (
                <Table head={['Prefix', 'Name', 'Classification', 'Retention', 'Signature', 'Status', '']}>
                    {documentTypes.map((type) => (
                        <tr key={type.id} className="transition hover:bg-ink-50/60">
                            <td className="px-4 py-3">
                                <span className="rounded-lg bg-ink-100 px-2 py-0.5 font-mono text-xs font-semibold text-ink-700">
                                    {type.prefix}
                                </span>
                            </td>
                            <td className="px-4 py-3 font-medium text-ink-900">{type.name}</td>
                            <td className="px-4 py-3">
                                <ClassificationBadge classification={type.classification} />
                            </td>
                            <td className="px-4 py-3 text-ink-600">{type.retentionYears} years</td>
                            <td className="px-4 py-3">
                                <Badge tone={type.requiresSignature ? 'brand' : 'neutral'}>
                                    {type.requiresSignature ? 'Required' : 'Optional'}
                                </Badge>
                            </td>
                            <td className="px-4 py-3">
                                <Badge tone={type.status === 'active' ? 'verify' : 'neutral'}>
                                    {type.status === 'active' ? 'Active' : 'Inactive'}
                                </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                                {manage && (
                                    <Button variant="ghost" size="sm" onClick={() => setEditing(type)}>
                                        Edit
                                    </Button>
                                )}
                            </td>
                        </tr>
                    ))}
                </Table>
            )}

            {editing && (
                <TypeModal
                    value={editing}
                    onClose={() => setEditing(null)}
                    onSave={(input) => {
                        upsertDocumentType(input);
                        setEditing(null);
                    }}
                />
            )}
        </AdminLayout>
    );
}

function TypeModal({
    value,
    onClose,
    onSave,
}: {
    value: Partial<DocumentType>;
    onClose: () => void;
    onSave: (input: Partial<DocumentType> & { name: string; code: string }) => void;
}) {
    const [form, setForm] = useState({
        code: value.code ?? '',
        name: value.name ?? '',
        prefix: value.prefix ?? '',
        classification: value.classification ?? 'internal',
        retentionYears: value.retentionYears ?? 5,
        requiresSignature: value.requiresSignature ?? true,
        status: value.status ?? 'active',
    });
    const [error, setError] = useState('');

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!form.code.trim() || !form.name.trim()) {
            setError('Code and name are required.');

            return;
        }
        onSave({ ...value, ...form });
    };

    return (
        <Modal
            title={value.id ? 'Edit document type' : 'New document type'}
            onClose={onClose}
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="type-form">
                        Save
                    </Button>
                </>
            }
        >
            <form id="type-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Code">
                    <input
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                        className={inputClass}
                    />
                </Field>
                <Field label="Number prefix">
                    <input
                        value={form.prefix}
                        onChange={(e) => setForm({ ...form, prefix: e.target.value })}
                        className={inputClass}
                    />
                </Field>
                <div className="sm:col-span-2">
                    <Field label="Name">
                        <input
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className={inputClass}
                        />
                    </Field>
                </div>
                <Field label="Classification">
                    <select
                        value={form.classification}
                        onChange={(e) =>
                            setForm({ ...form, classification: e.target.value as DocumentType['classification'] })
                        }
                        className={inputClass}
                    >
                        <option value="public">Public</option>
                        <option value="internal">Internal</option>
                        <option value="confidential">Confidential</option>
                        <option value="secret">Secret</option>
                    </select>
                </Field>
                <Field label="Retention (years)">
                    <input
                        type="number"
                        min={1}
                        value={form.retentionYears}
                        onChange={(e) => setForm({ ...form, retentionYears: Number(e.target.value) })}
                        className={inputClass}
                    />
                </Field>
                <Field label="Signature">
                    <select
                        value={form.requiresSignature ? 'yes' : 'no'}
                        onChange={(e) => setForm({ ...form, requiresSignature: e.target.value === 'yes' })}
                        className={inputClass}
                    >
                        <option value="yes">Required</option>
                        <option value="no">Optional</option>
                    </select>
                </Field>
                <Field label="Status">
                    <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}
                        className={inputClass}
                    >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </Field>
                {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
            </form>
        </Modal>
    );
}
