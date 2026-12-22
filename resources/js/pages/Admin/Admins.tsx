import { useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card } from '../../components/Card';
import { Table, EmptyState, Toolbar, Modal } from '../../components/AdminUI';
import { Field, inputClass } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Brand';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useBranches, useDepartments, useAdmins, useOrganizations } from '../../lib/useStore';
import { upsertAdmin } from '../../lib/store';
import { can, PERMISSIONS, ROLES } from '../../lib/roles';
import type { Admin, Branch, Department as DepartmentType, Organization, RoleKey } from '../../types/teradocs';

const roleTone: Record<RoleKey, 'brand' | 'verify' | 'warning' | 'neutral' | 'danger'> = {
    owner: 'brand',
    admin: 'brand',
    signer: 'verify',
    operator: 'neutral',
    auditor: 'warning',
    viewer: 'neutral',
};

export default function Admins() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const admins = useAdmins();
    const organizations = useOrganizations();
    const departments = useDepartments();
    const branches = useBranches();
    const [editing, setEditing] = useState<Partial<Admin> | null>(null);
    const [tab, setTab] = useState<'admins' | 'roles'>('admins');

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const manage = can(session.role, 'admins.manage');
    const roleKeys = Object.keys(ROLES) as RoleKey[];

    return (
        <AdminLayout
            session={session}
            active="admins"
            title="Admins & Roles"
            subtitle={`Staff access control for ${tenant.name}`}
            onLogout={logout}
            actions={
                manage && tab === 'admins' ? (
                    <Button size="sm" onClick={() => setEditing({ role: 'operator' })}>
                        Invite admin
                    </Button>
                ) : undefined
            }
        >
            <div className="mb-5 flex gap-1 rounded-xl bg-ink-200/70 p-1">
                {(['admins', 'roles'] as const).map((key) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setTab(key)}
                        className={`rounded-lg px-3.5 py-1.5 text-sm font-medium capitalize transition ${
                            tab === key ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-800'
                        }`}
                    >
                        {key}
                    </button>
                ))}
            </div>

            {tab === 'admins' ? (
                <Toolbar>
                    <p className="text-sm text-ink-500">
                        {admins.length} administrators · {admins.filter((admin) => admin.status === 'active').length}{' '}
                        active
                    </p>
                </Toolbar>
            ) : null}

            {tab === 'admins' &&
                (admins.length === 0 ? (
                    <EmptyState title="No administrators" description="Invite staff to help manage the registry." />
                ) : (
                    <Table head={['Name', 'Role', 'Organization', 'Branch', 'Status', 'Last login', '']}>
                        {admins.map((admin) => (
                            <tr key={admin.id} className="transition hover:bg-ink-50/60">
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <span className="grid size-8 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                                            {admin.name.charAt(0).toUpperCase()}
                                        </span>
                                        <div>
                                            <p className="font-medium text-ink-900">{admin.name}</p>
                                            <p className="text-xs text-ink-500">{admin.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <Badge tone={roleTone[admin.role]}>{ROLES[admin.role].name}</Badge>
                                </td>
                                <td className="px-4 py-3 text-ink-600">
                                    {organizations.find((org) => org.id === admin.organizationId)?.name ?? '—'}
                                </td>
                                <td className="px-4 py-3 text-ink-600">
                                    {branches.find((branch) => branch.id === admin.branchId)?.name ?? '—'}
                                </td>
                                <td className="px-4 py-3">
                                    <Badge
                                        tone={
                                            admin.status === 'active'
                                                ? 'verify'
                                                : admin.status === 'invited'
                                                  ? 'warning'
                                                  : 'neutral'
                                        }
                                    >
                                        {admin.status}
                                    </Badge>
                                </td>
                                <td className="px-4 py-3 text-ink-500">
                                    {admin.lastLoginAt ? formatDateTime(admin.lastLoginAt) : '—'}
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {manage && (
                                        <Button variant="ghost" size="sm" onClick={() => setEditing(admin)}>
                                            Edit
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </Table>
                ))}

            {tab === 'roles' && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {roleKeys.map((key) => (
                        <Card key={key}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-semibold text-ink-900">{ROLES[key].name}</h3>
                                    <p className="text-sm text-ink-500">{ROLES[key].description}</p>
                                </div>
                                <Badge tone={roleTone[key]}>{admins.filter((a) => a.role === key).length} users</Badge>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-1.5">
                                {ROLES[key].permissions.map((permission) => (
                                    <span
                                        key={permission}
                                        className="rounded-md bg-ink-100 px-2 py-0.5 text-xs text-ink-600"
                                    >
                                        {PERMISSIONS.find((item) => item.key === permission)?.label ?? permission}
                                    </span>
                                ))}
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {editing && (
                <AdminModal
                    value={editing}
                    organizations={organizations}
                    departments={departments}
                    branches={branches}
                    onClose={() => setEditing(null)}
                    onSave={(input) => {
                        upsertAdmin(input);
                        setEditing(null);
                    }}
                />
            )}
        </AdminLayout>
    );
}

function AdminModal({
    value,
    organizations,
    departments,
    branches,
    onClose,
    onSave,
}: {
    value: Partial<Admin>;
    organizations: Organization[];
    departments: DepartmentType[];
    branches: Branch[];
    onClose: () => void;
    onSave: (input: Partial<Admin> & { name: string; email: string }) => void;
}) {
    const [form, setForm] = useState({
        name: value.name ?? '',
        email: value.email ?? '',
        title: value.title ?? '',
        role: value.role ?? ('operator' as RoleKey),
        organizationId: value.organizationId ?? organizations[0]?.id ?? '',
        departmentId: value.departmentId ?? '',
        branchId: value.branchId ?? '',
    });
    const [error, setError] = useState('');

    const scopedDepartments = departments.filter((dep) => dep.organizationId === form.organizationId);
    const scopedBranches = branches.filter((branch) => branch.organizationId === form.organizationId);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!form.name.trim() || !form.email.trim()) {
            setError('Name and email are required.');

            return;
        }
        onSave({ ...value, ...form, departmentId: form.departmentId || null, branchId: form.branchId || null });
    };

    return (
        <Modal
            title={value.id ? 'Edit administrator' : 'Invite administrator'}
            onClose={onClose}
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="admin-form">
                        Save
                    </Button>
                </>
            }
        >
            <form id="admin-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <Field label="Full name">
                        <input
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className={inputClass}
                        />
                    </Field>
                </div>
                <Field label="Email">
                    <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className={inputClass}
                    />
                </Field>
                <Field label="Job title" hint="optional">
                    <input
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        className={inputClass}
                    />
                </Field>
                <Field label="Role">
                    <select
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value as RoleKey })}
                        className={inputClass}
                    >
                        {(Object.keys(ROLES) as RoleKey[]).map((key) => (
                            <option key={key} value={key}>
                                {ROLES[key].name}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="Organization">
                    <select
                        value={form.organizationId}
                        onChange={(e) =>
                            setForm({ ...form, organizationId: e.target.value, departmentId: '', branchId: '' })
                        }
                        className={inputClass}
                    >
                        {organizations.map((org) => (
                            <option key={org.id} value={org.id}>
                                {org.name}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="Department" hint="optional">
                    <select
                        value={form.departmentId}
                        onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                        className={inputClass}
                    >
                        <option value="">—</option>
                        {scopedDepartments.map((dep) => (
                            <option key={dep.id} value={dep.id}>
                                {dep.name}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="Branch" hint="optional">
                    <select
                        value={form.branchId}
                        onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                        className={inputClass}
                    >
                        <option value="">—</option>
                        {scopedBranches.map((branch) => (
                            <option key={branch.id} value={branch.id}>
                                {branch.name}
                            </option>
                        ))}
                    </select>
                </Field>
                {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
            </form>
        </Modal>
    );
}

function formatDateTime(value: string): string {
    if (!value) return '—';

    return new Date(value).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
