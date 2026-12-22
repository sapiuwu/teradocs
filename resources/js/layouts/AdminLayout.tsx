import { useState, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { Logo } from '../components/Brand';
import { useActiveTenant } from '../lib/useStore';
import { getTenants, setActiveTenantId } from '../lib/store';
import { ROLES } from '../lib/roles';
import type { AdminSession } from '../lib/session';

interface NavItem {
    key: string;
    label: string;
    href: string;
    icon: string;
}

const icons = {
    overview: 'M3 12h4l3 8 4-16 3 8h4',
    documents: 'M7 3h7l5 5v13a0 0 0 0 1 0 0H7a0 0 0 0 1 0 0Z M14 3v5h5',
    org: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6',
    users: 'M16 19v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M9.5 3.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7 M21 19v-2a4 4 0 0 0-3-3.9 M17 4.1a4 4 0 0 1 0 7.8',
    reports: 'M4 4v16h16M8 16V9m4 7V6m4 10v-4',
    requests: 'M9 12h6m-6 4h6M9 8h6M5 4h14v16H5z',
    api: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
    shield: 'M12 3l8 4v5c0 5-3.4 8.6-8 9.6C7.4 20.6 4 17 4 12V7Z',
    audit: 'M9 12l2 2 4-4M12 3l8 4v5c0 5-3.4 8.6-8 9.6C7.4 20.6 4 17 4 12V7Z',
    settings:
        'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 6.8 19a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3 13.8H2.9a2 2 0 1 1 0-4H3A1.6 1.6 0 0 0 4.4 8.3a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 9.6 3.6V3.5a2 2 0 1 1 4 0v.1A1.6 1.6 0 0 0 16.2 5a1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.1a2 2 0 1 1 0 4H21a1.6 1.6 0 0 0-1.6 1Z',
};

function group(items: NavItem[], active: string) {
    return items.map((item) => {
        const isActive = active === item.key;

        return (
            <Link
                key={item.key}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                        ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/30'
                        : 'text-ink-300 hover:bg-white/5 hover:text-white'
                }`}
            >
                <svg viewBox="0 0 24 24" fill="none" className="size-4.5 shrink-0" aria-hidden>
                    <path
                        d={item.icon}
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
                {item.label}
            </Link>
        );
    });
}

export function AdminLayout({
    children,
    session,
    active,
    title,
    subtitle,
    actions,
    onLogout,
}: {
    children: ReactNode;
    session: AdminSession;
    active: string;
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    onLogout: () => void;
}) {
    const tenant = useActiveTenant();
    const [switcherOpen, setSwitcherOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const tenants = getTenants();

    const navGroups: { label: string; items: NavItem[] }[] = [
        {
            label: 'Workspace',
            items: [
                { key: 'dashboard', label: 'Dashboard', href: '/admin', icon: icons.overview },
                { key: 'documents', label: 'Documents', href: '/admin/documents', icon: icons.documents },
                { key: 'requests', label: 'Requests', href: '/admin/requests', icon: icons.requests },
            ],
        },
        {
            label: 'Master data',
            items: [
                {
                    key: 'organizations',
                    label: 'Organizations & branches',
                    href: '/admin/organizations',
                    icon: icons.org,
                },
                {
                    key: 'document-types',
                    label: 'Document types',
                    href: '/admin/document-types',
                    icon: icons.documents,
                },
            ],
        },
        {
            label: 'Administration',
            items: [
                { key: 'admins', label: 'Admins & Roles', href: '/admin/admins', icon: icons.users },
                { key: 'users', label: 'Portal users', href: '/admin/users', icon: icons.users },
                { key: 'api-keys', label: 'API & webhooks', href: '/admin/api-keys', icon: icons.api },
            ],
        },
        {
            label: 'Insights & compliance',
            items: [
                { key: 'analytics', label: 'Analytics', href: '/admin/analytics', icon: icons.reports },
                { key: 'audit', label: 'Audit trail', href: '/admin/audit', icon: icons.audit },
                { key: 'compliance', label: 'Compliance', href: '/admin/compliance', icon: icons.shield },
                { key: 'settings', label: 'Settings', href: '/admin/settings', icon: icons.settings },
            ],
        },
    ];

    const sidebar = (
        <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-5 pt-5 pb-4">
                <Link href="/admin" className="[&_span:last-child]:text-white">
                    <Logo />
                </Link>
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-1.5 text-ink-400 hover:bg-white/10 hover:text-white lg:hidden"
                >
                    <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden>
                        <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                </button>
            </div>

            <div className="px-4 pb-4">
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setSwitcherOpen((open) => !open)}
                        className="flex w-full items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5 text-left ring-1 ring-white/10 transition hover:bg-white/10"
                    >
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-white">
                            {tenant.name.charAt(0)}
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-white">{tenant.name}</span>
                            <span className="block truncate text-xs text-ink-400 capitalize">{tenant.plan} plan</span>
                        </span>
                        <svg viewBox="0 0 24 24" fill="none" className="size-4 shrink-0 text-ink-400" aria-hidden>
                            <path
                                d="m8 10 4 4 4-4"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>

                    {switcherOpen && (
                        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl bg-ink-800 p-1 shadow-2xl ring-1 ring-white/10">
                            <p className="px-2.5 py-1.5 text-xs font-medium text-ink-400">Switch tenant</p>
                            {tenants.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        setActiveTenantId(item.id);
                                        setSwitcherOpen(false);
                                    }}
                                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition hover:bg-white/10 ${
                                        item.id === tenant.id ? 'text-white' : 'text-ink-300'
                                    }`}
                                >
                                    <span className="grid size-6 place-items-center rounded-md bg-white/10 text-[10px] font-bold">
                                        {item.name.charAt(0)}
                                    </span>
                                    <span className="min-w-0 flex-1 truncate">{item.name}</span>
                                    {item.id === tenant.id && <span className="size-1.5 rounded-full bg-verify-500" />}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <nav className="flex-1 space-y-5 overflow-y-auto px-4 pb-4">
                {navGroups.map((groupDef) => (
                    <div key={groupDef.label}>
                        <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-ink-500 uppercase">
                            {groupDef.label}
                        </p>
                        <div className="space-y-1">{group(groupDef.items, active)}</div>
                    </div>
                ))}
            </nav>

            <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                        {session.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-white">{session.name}</span>
                        <span className="block truncate text-xs text-ink-400">{ROLES[session.role].name}</span>
                    </span>
                    <button
                        type="button"
                        onClick={onLogout}
                        className="rounded-lg p-2 text-ink-400 transition hover:bg-white/10 hover:text-rose-400"
                        title="Log out"
                    >
                        <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden>
                            <path
                                d="M9 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h3M16 17l5-5-5-5M21 12H9"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-ink-100">
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-ink-900 lg:block">{sidebar}</aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-ink-950/50" onClick={() => setMobileOpen(false)} />
                    <aside className="absolute inset-y-0 left-0 w-72 bg-ink-900">{sidebar}</aside>
                </div>
            )}

            <div className="lg:pl-72">
                <header className="sticky top-0 z-30 border-b border-ink-200 bg-white/85 backdrop-blur-md">
                    <div className="flex items-center gap-4 px-5 py-3.5">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-lg p-2 text-ink-500 hover:bg-ink-100 lg:hidden"
                        >
                            <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden>
                                <path
                                    d="M4 6h16M4 12h16M4 18h16"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </button>
                        <div className="min-w-0 flex-1">
                            <h1 className="truncate text-lg font-semibold text-ink-900">{title}</h1>
                            {subtitle && <p className="truncate text-xs text-ink-500">{subtitle}</p>}
                        </div>
                        {actions}
                    </div>
                </header>

                <main className="mx-auto w-full max-w-7xl px-5 py-6">{children}</main>
            </div>
        </div>
    );
}
