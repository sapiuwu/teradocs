import { useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Table, EmptyState, Toolbar, Modal } from '../../components/AdminUI';
import { Field, inputClass } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Brand';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useDepartments, useUsers, useOrganizations } from '../../lib/useStore';
import { upsertUser } from '../../lib/store';
import { can } from '../../lib/roles';
import type { Department as DepartmentType, Organization, PortalUser } from '../../types/teradocs';

export default function PortalUsers() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const users = useUsers();
    const organizations = useOrganizations();
    const departments = useDepartments();
    const [editing, setEditing] = useState<Partial<PortalUser> | null>(null);
    const [query, setQuery] = useState('');

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const manage = can(session.role, 'users.manage');
    const term = query.trim().toLowerCase();
    const visible = users.filter((user) =>
        term
            ? user.name.toLowerCase().includes(term) ||
              user.email.toLowerCase().includes(term) ||
              user.externalId.toLowerCase().includes(term)
            : true,
    );

    return (
        <AdminLayout
            session={session}
            active="users"
            title="Portal users"
            subtitle={`Members of ${tenant.name} who own and verify documents`}
            onLogout={logout}
            actions={
                manage ? (
                    <Button size="sm" onClick={() => setEditing({})}>
                        Add user
                    </Button>
                ) : undefined
            }
        >
            <Toolbar>
                <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search name, email, or ID…"
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-inset ring-ink-200 placeholder:text-ink-400 focus:ring-2 focus:ring-brand-500 focus:outline-none sm:max-w-sm"
                />
                <p className="text-sm text-ink-500">{users.length} members</p>
            </Toolbar>

            {visible.length === 0 ? (
                <EmptyState title="No portal users" description="Add members so they can access their documents." />
            ) : (
                <Table head={['Name', 'Member ID', 'Organization', 'Department', 'Status', 'Last login', '']}>
                    {visible.map((user) => (
                        <tr key={user.id} className="transition hover:bg-ink-50/60">
                            <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <span className="grid size-8 place-items-center rounded-full bg-verify-100 text-xs font-semibold text-verify-700">
                                        {user.name.charAt(0).toUpperCase()}
                                    </span>
                                    <div>
                                        <p className="font-medium text-ink-900">{user.name}</p>
                                        <p className="text-xs text-ink-500">{user.email}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-ink-600">{user.externalId || '—'}</td>
                            <td className="px-4 py-3 text-ink-600">
                                {organizations.find((org) => org.id === user.organizationId)?.name ?? '—'}
                            </td>
                            <td className="px-4 py-3 text-ink-600">
                                {departments.find((dep) => dep.id === user.departmentId)?.name ?? '—'}
                            </td>
                            <td className="px-4 py-3">
                                <Badge
                                    tone={
                                        user.status === 'active'
                                            ? 'verify'
                                            : user.status === 'invited'
                                              ? 'warning'
                                              : 'neutral'
                                    }
                                >
                                    {user.status}
                                </Badge>
                            </td>
                            <td className="px-4 py-3 text-ink-500">
                                {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : '—'}
                            </td>
                            <td className="px-4 py-3 text-right">
                                {manage && (
                                    <Button variant="ghost" size="sm" onClick={() => setEditing(user)}>
                                        Edit
                                    </Button>
                                )}
                            </td>
                        </tr>
                    ))}
                </Table>
            )}

            {editing && (
                <UserModal
                    value={editing}
                    organizations={organizations}
                    departments={departments}
                    onClose={() => setEditing(null)}
                    onSave={(input) => {
                        upsertUser(input);
                        setEditing(null);
                    }}
                />
            )}
        </AdminLayout>
    );
}

function UserModal({
    value,
    organizations,
    departments,
    onClose,
    onSave,
}: {
    value: Partial<PortalUser>;
    organizations: Organization[];
    departments: DepartmentType[];
    onClose: () => void;
    onSave: (input: Partial<PortalUser> & { name: string; email: string }) => void;
}) {
    const [form, setForm] = useState({
        name: value.name ?? '',
        email: value.email ?? '',
        externalId: value.externalId ?? '',
        position: value.position ?? '',
        organizationId: value.organizationId ?? organizations[0]?.id ?? '',
        departmentId: value.departmentId ?? '',
    });
    const [error, setError] = useState('');

    const scopedDepartments = departments.filter((dep) => dep.organizationId === form.organizationId);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!form.name.trim() || !form.email.trim()) {
            setError('Name and email are required.');

            return;
        }
        onSave({ ...value, ...form, departmentId: form.departmentId || null });
    };

    return (
        <Modal
            title={value.id ? 'Edit user' : 'Add user'}
            onClose={onClose}
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="user-form">
                        Save
                    </Button>
                </>
            }
        >
            <form id="user-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                <Field label="Member ID" hint="NIP / NIM / employee #">
                    <input
                        value={form.externalId}
                        onChange={(e) => setForm({ ...form, externalId: e.target.value })}
                        className={inputClass}
                    />
                </Field>
                <Field label="Position" hint="optional">
                    <input
                        value={form.position}
                        onChange={(e) => setForm({ ...form, position: e.target.value })}
                        className={inputClass}
                    />
                </Field>
                <Field label="Organization">
                    <select
                        value={form.organizationId}
                        onChange={(e) => setForm({ ...form, organizationId: e.target.value, departmentId: '' })}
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
                {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
            </form>
        </Modal>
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
