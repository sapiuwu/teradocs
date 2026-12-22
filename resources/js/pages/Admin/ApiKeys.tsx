import { useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card } from '../../components/Card';
import { Table, EmptyState, Modal } from '../../components/AdminUI';
import { Field, inputClass } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Brand';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useApiKeys, useWebhooks } from '../../lib/useStore';
import { createApiKey, createWebhook, revokeApiKey } from '../../lib/store';
import { can } from '../../lib/roles';
import type { ApiKey } from '../../types/teradocs';

const scopeLabels: Record<ApiKey['scopes'][number], string> = {
    'documents.read': 'Read documents',
    'documents.write': 'Write documents',
    verify: 'Verify',
};

export default function ApiKeys() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const apiKeys = useApiKeys();
    const webhooks = useWebhooks();
    const [creating, setCreating] = useState(false);
    const [creatingHook, setCreatingHook] = useState(false);
    const [revealed, setRevealed] = useState<string | null>(null);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const manage = can(session.role, 'apikeys.manage');

    const revoke = (id: string) => {
        if (revokeApiKey(id, session.name)) return;
    };

    return (
        <AdminLayout
            session={session}
            active="api-keys"
            title="API & webhooks"
            subtitle={`Integrations for ${tenant.name}`}
            onLogout={logout}
        >
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h2 className="font-semibold text-ink-900">API keys</h2>
                    <p className="text-sm text-ink-500">
                        Let external systems (HRIS, ERP, SIAK) register and verify documents.
                    </p>
                </div>
                {manage && (
                    <Button size="sm" onClick={() => setCreating(true)}>
                        Create key
                    </Button>
                )}
            </div>

            {apiKeys.length === 0 ? (
                <EmptyState title="No API keys" description="Create a key to integrate Teradocs with your systems." />
            ) : (
                <Table head={['Name', 'Key', 'Scopes', 'Last used', 'Status', '']}>
                    {apiKeys.map((key) => (
                        <tr key={key.id} className="transition hover:bg-ink-50/60">
                            <td className="px-4 py-3 font-medium text-ink-900">{key.name}</td>
                            <td className="px-4 py-3">
                                <code className="rounded bg-ink-100 px-2 py-0.5 font-mono text-xs text-ink-700">
                                    {key.prefix}••••••••••
                                </code>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex flex-wrap gap-1">
                                    {key.scopes.map((scope) => (
                                        <span
                                            key={scope}
                                            className="rounded-md bg-brand-50 px-1.5 py-0.5 text-xs text-brand-700"
                                        >
                                            {scopeLabels[scope]}
                                        </span>
                                    ))}
                                </div>
                            </td>
                            <td className="px-4 py-3 text-ink-500">
                                {key.lastUsedAt ? formatDate(key.lastUsedAt) : 'Never'}
                            </td>
                            <td className="px-4 py-3">
                                <Badge tone={key.status === 'active' ? 'verify' : 'neutral'}>
                                    {key.status === 'active' ? 'Active' : 'Revoked'}
                                </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                                {manage && key.status === 'active' && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-rose-600 hover:bg-rose-50"
                                        onClick={() => revoke(key.id)}
                                    >
                                        Revoke
                                    </Button>
                                )}
                            </td>
                        </tr>
                    ))}
                </Table>
            )}

            <div className="mt-8 mb-4 flex items-center justify-between">
                <div>
                    <h2 className="font-semibold text-ink-900">Webhooks</h2>
                    <p className="text-sm text-ink-500">Receive real-time events when documents change.</p>
                </div>
                {manage && (
                    <Button size="sm" variant="secondary" onClick={() => setCreatingHook(true)}>
                        Add webhook
                    </Button>
                )}
            </div>

            {webhooks.length === 0 ? (
                <EmptyState title="No webhooks" description="Add a webhook to push document events to your systems." />
            ) : (
                <Card className="p-0">
                    <ul className="divide-y divide-ink-100">
                        {webhooks.map((hook) => (
                            <li key={hook.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                                <div className="min-w-0">
                                    <code className="block truncate font-mono text-sm text-ink-800">{hook.url}</code>
                                    <div className="mt-1 flex flex-wrap gap-1">
                                        {hook.events.map((event) => (
                                            <span
                                                key={event}
                                                className="rounded-md bg-ink-100 px-1.5 py-0.5 text-xs text-ink-600"
                                            >
                                                {event}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <Badge tone={hook.status === 'active' ? 'verify' : 'neutral'}>{hook.status}</Badge>
                            </li>
                        ))}
                    </ul>
                </Card>
            )}

            <Card className="mt-8">
                <h2 className="font-semibold text-ink-900">REST API</h2>
                <p className="mt-1 text-sm text-ink-500">
                    Authenticate with a bearer key and call the endpoints below.
                </p>
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="text-xs text-ink-500 uppercase">
                                <th className="py-2 pr-4">Method</th>
                                <th className="py-2 pr-4">Endpoint</th>
                                <th className="py-2">Description</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-ink-100">
                            <ApiRow
                                method="POST"
                                path="/api/v1/documents"
                                description="Register a document fingerprint"
                            />
                            <ApiRow
                                method="GET"
                                path="/api/v1/documents/{reference}"
                                description="Fetch a document by reference"
                            />
                            <ApiRow method="POST" path="/api/v1/verify" description="Verify a fingerprint" />
                            <ApiRow
                                method="POST"
                                path="/api/v1/documents/{id}/revoke"
                                description="Revoke a published document"
                            />
                        </tbody>
                    </table>
                </div>
            </Card>

            {creating && (
                <CreateKeyModal
                    actor={session.name}
                    onClose={() => setCreating(false)}
                    onCreated={(prefix) => {
                        setRevealed(prefix);
                        setCreating(false);
                    }}
                />
            )}

            {creatingHook && <CreateWebhookModal onClose={() => setCreatingHook(false)} />}

            {revealed && (
                <Modal
                    title="API key created"
                    description="Copy it now — you won't be able to see it again."
                    onClose={() => setRevealed(null)}
                    footer={
                        <Button size="sm" onClick={() => setRevealed(null)}>
                            Done
                        </Button>
                    }
                >
                    <code className="block break-all rounded-xl bg-ink-900 px-4 py-3 font-mono text-xs text-verify-200">
                        {revealed}.{crypto.randomUUID().replace(/-/g, '')}
                    </code>
                </Modal>
            )}
        </AdminLayout>
    );
}

function ApiRow({ method, path, description }: { method: string; path: string; description: string }) {
    return (
        <tr>
            <td className="py-2.5 pr-4">
                <span className="rounded bg-brand-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-brand-700">
                    {method}
                </span>
            </td>
            <td className="py-2.5 pr-4">
                <code className="font-mono text-xs text-ink-800">{path}</code>
            </td>
            <td className="py-2.5 text-ink-600">{description}</td>
        </tr>
    );
}

function CreateKeyModal({
    actor,
    onClose,
    onCreated,
}: {
    actor: string;
    onClose: () => void;
    onCreated: (prefix: string) => void;
}) {
    const [name, setName] = useState('');
    const [scopes, setScopes] = useState<ApiKey['scopes']>(['verify']);

    const toggle = (scope: ApiKey['scopes'][number]) =>
        setScopes((current) =>
            current.includes(scope) ? current.filter((item) => item !== scope) : [...current, scope],
        );

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!name.trim() || scopes.length === 0) return;
        const key = createApiKey({ name, scopes, createdBy: actor });
        onCreated(key.prefix);
    };

    return (
        <Modal
            title="Create API key"
            onClose={onClose}
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="key-form">
                        Create
                    </Button>
                </>
            }
        >
            <form id="key-form" onSubmit={submit} className="flex flex-col gap-4">
                <Field label="Name">
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="HRIS Integration"
                        className={inputClass}
                    />
                </Field>
                <div>
                    <p className="mb-2 text-sm font-medium text-ink-700">Scopes</p>
                    <div className="flex flex-col gap-2">
                        {(Object.keys(scopeLabels) as ApiKey['scopes'][number][]).map((scope) => (
                            <label
                                key={scope}
                                className="flex items-center gap-2.5 rounded-xl bg-ink-50 px-3.5 py-2.5 ring-1 ring-ink-200"
                            >
                                <input
                                    type="checkbox"
                                    checked={scopes.includes(scope)}
                                    onChange={() => toggle(scope)}
                                    className="size-4 rounded text-brand-600"
                                />
                                <span className="text-sm text-ink-700">{scopeLabels[scope]}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </form>
        </Modal>
    );
}

function CreateWebhookModal({ onClose }: { onClose: () => void }) {
    const [url, setUrl] = useState('');
    const events = ['document.published', 'document.revoked', 'request.created'];
    const [selected, setSelected] = useState<string[]>(['document.published']);

    const toggle = (event: string) =>
        setSelected((current) =>
            current.includes(event) ? current.filter((item) => item !== event) : [...current, event],
        );

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!url.trim() || selected.length === 0) return;
        createWebhook({ url, events: selected });
        onClose();
    };

    return (
        <Modal
            title="Add webhook"
            onClose={onClose}
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="hook-form">
                        Add
                    </Button>
                </>
            }
        >
            <form id="hook-form" onSubmit={submit} className="flex flex-col gap-4">
                <Field label="Endpoint URL">
                    <input
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://your-system.example/hooks"
                        className={inputClass}
                    />
                </Field>
                <div>
                    <p className="mb-2 text-sm font-medium text-ink-700">Events</p>
                    <div className="flex flex-col gap-2">
                        {events.map((event) => (
                            <label
                                key={event}
                                className="flex items-center gap-2.5 rounded-xl bg-ink-50 px-3.5 py-2.5 ring-1 ring-ink-200"
                            >
                                <input
                                    type="checkbox"
                                    checked={selected.includes(event)}
                                    onChange={() => toggle(event)}
                                    className="size-4 rounded text-brand-600"
                                />
                                <span className="font-mono text-sm text-ink-700">{event}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </form>
        </Modal>
    );
}

function formatDate(value: string): string {
    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
