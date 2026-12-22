import { useEffect, useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card, Field, inputClass } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Brand';
import { useAdminGuard } from '../../lib/useAuthGuard';
import { useActiveTenant, useTenantSettings } from '../../lib/useStore';
import { recordAudit, resetDemoData, updateTenantSettings } from '../../lib/store';
import { can } from '../../lib/roles';
import type { HashAlgorithm } from '../../types/teradocs';

export default function Settings() {
    const { session, loading, logout } = useAdminGuard();
    const tenant = useActiveTenant();
    const settings = useTenantSettings();
    const [hashAlgorithm, setHashAlgorithm] = useState<HashAlgorithm>(settings.hashAlgorithm);
    const [requireSignature, setRequireSignature] = useState(settings.requireSignature);
    const [twoFactor, setTwoFactor] = useState(settings.enforceTwoFactor);
    const [retentionDefault, setRetentionDefault] = useState(settings.defaultRetentionYears);
    const [allowPortal, setAllowPortal] = useState(settings.allowPublicPortal);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setHashAlgorithm(settings.hashAlgorithm);
        setRequireSignature(settings.requireSignature);
        setTwoFactor(settings.enforceTwoFactor);
        setRetentionDefault(settings.defaultRetentionYears);
        setAllowPortal(settings.allowPublicPortal);
    }, [tenant.id, settings]);

    if (loading || !session) return <div className="min-h-screen bg-ink-100" />;

    const manage = can(session.role, 'settings.manage');

    const save = (event: React.FormEvent) => {
        event.preventDefault();
        updateTenantSettings(tenant.id, {
            hashAlgorithm,
            requireSignature,
            enforceTwoFactor: twoFactor,
            defaultRetentionYears: retentionDefault,
            allowPublicPortal: allowPortal,
        });
        recordAudit({
            actor: session.name,
            actorEmail: session.email,
            action: 'settings.updated',
            entity: 'settings',
            entityId: tenant.id,
            description: `Updated settings (hash ${hashAlgorithm})`,
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <AdminLayout
            session={session}
            active="settings"
            title="Settings"
            subtitle={`Configuration for ${tenant.name}`}
            onLogout={logout}
        >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <Card>
                        <h2 className="font-semibold text-ink-900">Verification</h2>
                        <p className="mt-0.5 text-sm text-ink-500">
                            The algorithm applies to every registration and verification in this tenant.
                        </p>
                        <form onSubmit={save} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field label="Hash algorithm">
                                <select
                                    value={hashAlgorithm}
                                    onChange={(e) => setHashAlgorithm(e.target.value as HashAlgorithm)}
                                    className={inputClass}
                                    disabled={!manage}
                                >
                                    <option value="SHA-256">SHA-256 · 64 hex chars</option>
                                    <option value="SHA-384">SHA-384 · 96 hex chars</option>
                                    <option value="SHA-512">SHA-512 · 128 hex chars</option>
                                </select>
                            </Field>
                            <Field label="Default retention (years)">
                                <input
                                    type="number"
                                    min={1}
                                    value={retentionDefault}
                                    onChange={(e) => setRetentionDefault(Number(e.target.value))}
                                    className={inputClass}
                                    disabled={!manage}
                                />
                            </Field>
                            <Toggle
                                label="Require digital signature"
                                description="Documents must be signed before publishing."
                                checked={requireSignature}
                                onChange={setRequireSignature}
                                disabled={!manage}
                            />
                            <Toggle
                                label="Enforce 2FA for all admins"
                                description="Two-factor authentication is mandatory."
                                checked={twoFactor}
                                onChange={setTwoFactor}
                                disabled={!manage}
                            />
                            <Toggle
                                label="Public verification portal"
                                description={`Let anyone verify documents at /verify/${tenant.slug}.`}
                                checked={allowPortal}
                                onChange={setAllowPortal}
                                disabled={!manage}
                            />
                            {manage && (
                                <div className="flex items-center gap-3 sm:col-span-2">
                                    <Button type="submit">Save changes</Button>
                                    {saved && <span className="text-sm text-verify-600">Saved.</span>}
                                </div>
                            )}
                        </form>
                    </Card>

                    <Card>
                        <h2 className="font-semibold text-ink-900">Danger zone</h2>
                        <p className="mt-0.5 text-sm text-ink-500">Reset the demo dataset on this browser.</p>
                        <div className="mt-4 flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3 ring-1 ring-rose-200">
                            <div>
                                <p className="text-sm font-medium text-rose-800">Reset demo data</p>
                                <p className="text-xs text-rose-700/80">Restores seed tenants, documents, and logs.</p>
                            </div>
                            <Button
                                variant="danger"
                                size="sm"
                                onClick={() => {
                                    if (confirm('Reset all demo data to its original seed?')) resetDemoData();
                                }}
                            >
                                Reset
                            </Button>
                        </div>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <h2 className="font-semibold text-ink-900">Tenant</h2>
                        <dl className="mt-4 space-y-3 text-sm">
                            <Info label="Name" value={tenant.name} />
                            <Info label="Slug" value={tenant.slug} />
                            <Info label="Domain" value={tenant.domain} />
                            <Info label="Type" value={tenant.type} />
                            <Info label="Plan" value={tenant.plan} badge />
                            <Info label="Status" value={tenant.status} badge />
                        </dl>
                        {settings.allowPublicPortal && (
                            <a
                                href={`/verify/${tenant.slug}`}
                                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
                            >
                                Open public portal
                                <svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden>
                                    <path
                                        d="M7 17 17 7M9 7h8v8"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </a>
                        )}
                    </Card>

                    <Card>
                        <h2 className="font-semibold text-ink-900">Retention policy</h2>
                        <p className="mt-1 text-sm text-ink-500">
                            Documents are retained per their type and remain verifiable for their full retention period,
                            even after revocation.
                        </p>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}

function Toggle({
    label,
    description,
    checked,
    onChange,
    disabled,
}: {
    label: string;
    description: string;
    checked: boolean;
    onChange: (value: boolean) => void;
    disabled?: boolean;
}) {
    return (
        <label className="flex items-start justify-between gap-4 rounded-xl bg-ink-50 px-4 py-3 ring-1 ring-ink-200">
            <span>
                <span className="block text-sm font-medium text-ink-800">{label}</span>
                <span className="block text-xs text-ink-500">{description}</span>
            </span>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-brand-600' : 'bg-ink-300'} disabled:opacity-50`}
            >
                <span
                    className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : ''}`}
                />
            </button>
        </label>
    );
}

function Info({ label, value, badge }: { label: string; value: string; badge?: boolean }) {
    return (
        <div className="flex items-center justify-between">
            <dt className="text-ink-500">{label}</dt>
            <dd className="font-medium text-ink-900 capitalize">
                {badge ? <Badge tone="brand">{value}</Badge> : value}
            </dd>
        </div>
    );
}
