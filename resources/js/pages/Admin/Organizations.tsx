import { useMemo, useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Table, EmptyState, Toolbar, Modal } from '../../components/AdminUI';
import { Field, inputClass } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Brand';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useBranches, useDepartments, useOrganizations } from '../../lib/useStore';
import { upsertBranch, upsertDepartment, upsertOrganization } from '../../lib/store';
import { can } from '../../lib/roles';
import type { Branch, Department, Organization } from '../../types/teradocs';

const kindLabels: Record<Organization['kind'], string> = {
    government: 'Government',
    school: 'School',
    company: 'Company',
    unit: 'Unit',
};

export default function Organizations() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const organizations = useOrganizations();
    const departments = useDepartments();
    const branches = useBranches();

    const [editing, setEditing] = useState<Partial<Organization> | null>(null);
    const [editingDepartment, setEditingDepartment] = useState<Partial<Department> | null>(null);
    const [editingBranch, setEditingBranch] = useState<Partial<Branch> | null>(null);
    const [expanded, setExpanded] = useState<string | null>(null);

    const counts = useMemo(() => {
        const map: Record<string, number> = {};
        departments.forEach((dep) => {
            map[dep.organizationId] = (map[dep.organizationId] ?? 0) + 1;
        });

        return map;
    }, [departments]);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const manage = can(session.role, 'masterdata.manage');

    return (
        <AdminLayout
            session={session}
            active="organizations"
            title="Organizations"
            subtitle={`Master data for ${tenant.name}`}
            onLogout={logout}
            actions={
                manage ? (
                    <Button size="sm" onClick={() => setEditing({ kind: 'unit', parentId: null, status: 'active' })}>
                        New organization
                    </Button>
                ) : undefined
            }
        >
            <Toolbar>
                <p className="text-sm text-ink-500">
                    {organizations.length} organizations · {departments.length} departments
                </p>
            </Toolbar>

            {organizations.length === 0 ? (
                <EmptyState title="No organizations" description="Add your first organization to get started." />
            ) : (
                <Table head={['Code', 'Name', 'Type', 'Parent', 'Departments', 'Status', '']}>
                    {organizations.map((org) => {
                        const parent = organizations.find((item) => item.id === org.parentId);

                        return (
                            <tr key={org.id} className="transition hover:bg-ink-50/60">
                                <td className="px-4 py-3 font-mono text-xs text-ink-500">{org.code}</td>
                                <td className="px-4 py-3 font-medium text-ink-900">
                                    {org.parentId ? <span className="text-ink-300">└ </span> : null}
                                    {org.name}
                                </td>
                                <td className="px-4 py-3 text-ink-600">{kindLabels[org.kind]}</td>
                                <td className="px-4 py-3 text-ink-600">{parent?.name ?? '—'}</td>
                                <td className="px-4 py-3">
                                    <button
                                        type="button"
                                        onClick={() => setExpanded(expanded === org.id ? null : org.id)}
                                        className="rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-medium text-ink-600 hover:bg-ink-200"
                                    >
                                        {counts[org.id] ?? 0} dept
                                    </button>
                                </td>
                                <td className="px-4 py-3">
                                    <Badge tone={org.status === 'active' ? 'verify' : 'neutral'}>
                                        {org.status === 'active' ? 'Active' : 'Inactive'}
                                    </Badge>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {manage && (
                                        <Button variant="ghost" size="sm" onClick={() => setEditing(org)}>
                                            Edit
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </Table>
            )}

            {expanded && (
                <div className="mt-6 space-y-6">
                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="font-semibold text-ink-900">
                                Branches · {organizations.find((org) => org.id === expanded)?.name}
                            </h2>
                            {manage && (
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => setEditingBranch({ organizationId: expanded, status: 'active' })}
                                >
                                    Add branch
                                </Button>
                            )}
                        </div>
                        {branches.filter((branch) => branch.organizationId === expanded).length === 0 ? (
                            <p className="text-sm text-ink-500">No branches yet.</p>
                        ) : (
                            <Table head={['Code', 'Name', 'City', 'Status', '']}>
                                {branches
                                    .filter((branch) => branch.organizationId === expanded)
                                    .map((branch) => (
                                        <tr key={branch.id} className="transition hover:bg-ink-50/60">
                                            <td className="px-4 py-3 font-mono text-xs text-ink-500">{branch.code}</td>
                                            <td className="px-4 py-3 font-medium text-ink-900">{branch.name}</td>
                                            <td className="px-4 py-3 text-ink-600">{branch.city || '—'}</td>
                                            <td className="px-4 py-3">
                                                <Badge tone={branch.status === 'active' ? 'verify' : 'neutral'}>
                                                    {branch.status === 'active' ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {manage && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setEditingBranch(branch)}
                                                    >
                                                        Edit
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                            </Table>
                        )}
                    </div>

                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="font-semibold text-ink-900">
                                Departments · {organizations.find((org) => org.id === expanded)?.name}
                            </h2>
                            {manage && (
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => setEditingDepartment({ organizationId: expanded, status: 'active' })}
                                >
                                    Add department
                                </Button>
                            )}
                        </div>
                        <Table head={['Code', 'Name', 'Head', 'Status', '']}>
                            {departments
                                .filter((dep) => dep.organizationId === expanded)
                                .map((dep) => (
                                    <tr key={dep.id} className="transition hover:bg-ink-50/60">
                                        <td className="px-4 py-3 font-mono text-xs text-ink-500">{dep.code}</td>
                                        <td className="px-4 py-3 font-medium text-ink-900">{dep.name}</td>
                                        <td className="px-4 py-3 text-ink-600">{dep.head || '—'}</td>
                                        <td className="px-4 py-3">
                                            <Badge tone={dep.status === 'active' ? 'verify' : 'neutral'}>
                                                {dep.status === 'active' ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {manage && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setEditingDepartment(dep)}
                                                >
                                                    Edit
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                        </Table>
                    </div>
                </div>
            )}

            {editing && (
                <OrganizationModal
                    value={editing}
                    organizations={organizations}
                    onClose={() => setEditing(null)}
                    onSave={(input) => {
                        upsertOrganization(input);
                        setEditing(null);
                    }}
                />
            )}

            {editingDepartment && (
                <DepartmentModal
                    value={editingDepartment}
                    onClose={() => setEditingDepartment(null)}
                    onSave={(input) => {
                        upsertDepartment(input);
                        setEditingDepartment(null);
                    }}
                />
            )}

            {editingBranch && (
                <BranchModal
                    value={editingBranch}
                    onClose={() => setEditingBranch(null)}
                    onSave={(input) => {
                        upsertBranch(input);
                        setEditingBranch(null);
                    }}
                />
            )}
        </AdminLayout>
    );
}

function OrganizationModal({
    value,
    organizations,
    onClose,
    onSave,
}: {
    value: Partial<Organization>;
    organizations: Organization[];
    onClose: () => void;
    onSave: (input: Partial<Organization> & { name: string; code: string }) => void;
}) {
    const [form, setForm] = useState({
        code: value.code ?? '',
        name: value.name ?? '',
        kind: value.kind ?? 'unit',
        parentId: value.parentId ?? '',
        address: value.address ?? '',
        status: value.status ?? 'active',
    });
    const [error, setError] = useState('');

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!form.code.trim() || !form.name.trim()) {
            setError('Code and name are required.');

            return;
        }
        onSave({ ...value, ...form, parentId: form.parentId || null });
    };

    return (
        <Modal
            title={value.id ? 'Edit organization' : 'New organization'}
            onClose={onClose}
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="org-form">
                        Save
                    </Button>
                </>
            }
        >
            <form id="org-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Code">
                    <input
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                        className={inputClass}
                    />
                </Field>
                <Field label="Type">
                    <select
                        value={form.kind}
                        onChange={(e) => setForm({ ...form, kind: e.target.value as Organization['kind'] })}
                        className={inputClass}
                    >
                        {Object.entries(kindLabels).map(([key, label]) => (
                            <option key={key} value={key}>
                                {label}
                            </option>
                        ))}
                    </select>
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
                <Field label="Parent" hint="optional">
                    <select
                        value={form.parentId}
                        onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                        className={inputClass}
                    >
                        <option value="">— None —</option>
                        {organizations
                            .filter((org) => org.id !== value.id)
                            .map((org) => (
                                <option key={org.id} value={org.id}>
                                    {org.name}
                                </option>
                            ))}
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
                <div className="sm:col-span-2">
                    <Field label="Address" hint="optional">
                        <input
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                            className={inputClass}
                        />
                    </Field>
                </div>
                {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
            </form>
        </Modal>
    );
}

function DepartmentModal({
    value,
    onClose,
    onSave,
}: {
    value: Partial<Department>;
    onClose: () => void;
    onSave: (input: Partial<Department> & { name: string; code: string; organizationId: string }) => void;
}) {
    const [form, setForm] = useState({
        code: value.code ?? '',
        name: value.name ?? '',
        head: value.head ?? '',
        status: value.status ?? 'active',
    });
    const [error, setError] = useState('');

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!form.code.trim() || !form.name.trim()) {
            setError('Code and name are required.');

            return;
        }
        onSave({ ...value, ...form, organizationId: value.organizationId! });
    };

    return (
        <Modal
            title={value.id ? 'Edit department' : 'New department'}
            onClose={onClose}
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="dep-form">
                        Save
                    </Button>
                </>
            }
        >
            <form id="dep-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Code">
                    <input
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                        className={inputClass}
                    />
                </Field>
                <Field label="Head" hint="optional">
                    <input
                        value={form.head}
                        onChange={(e) => setForm({ ...form, head: e.target.value })}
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

function BranchModal({
    value,
    onClose,
    onSave,
}: {
    value: Partial<Branch>;
    onClose: () => void;
    onSave: (input: Partial<Branch> & { name: string; code: string; organizationId: string }) => void;
}) {
    const [form, setForm] = useState({
        code: value.code ?? '',
        name: value.name ?? '',
        city: value.city ?? '',
        status: value.status ?? 'active',
    });
    const [error, setError] = useState('');

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!form.code.trim() || !form.name.trim()) {
            setError('Code and name are required.');

            return;
        }
        onSave({ ...value, ...form, organizationId: value.organizationId! });
    };

    return (
        <Modal
            title={value.id ? 'Edit branch' : 'New branch'}
            onClose={onClose}
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="branch-form">
                        Save
                    </Button>
                </>
            }
        >
            <form id="branch-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Code">
                    <input
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                        className={inputClass}
                    />
                </Field>
                <Field label="City" hint="optional">
                    <input
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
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
