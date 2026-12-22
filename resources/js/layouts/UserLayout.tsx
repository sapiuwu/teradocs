import { useState, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { Logo } from '../components/Brand';
import { useActiveTenant } from '../lib/useStore';
import type { UserSession } from '../lib/session';

interface NavItem {
    key: string;
    label: string;
    href: string;
    icon: string;
}

const icons = {
    overview: 'M3 12h4l3 8 4-16 3 8h4',
    documents: 'M7 3h7l5 5v13a0 0 0 0 1 0 0H7a0 0 0 0 1 0 0Z M14 3v5h5',
    verify: 'M9 12l2 2 4-4M12 3l8 4v5c0 5-3.4 8.6-8 9.6C7.4 20.6 4 17 4 12V7Z',
    requests: 'M9 12h6m-6 4h6M9 8h6M5 4h14v16H5z',
    catalog: 'M4 6h16M4 12h16M4 18h16',
    bell: 'M15 17h5l-1.4-2.1A2 2 0 0 1 18 13.9V10a6 6 0 0 0-12 0v3.9a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 0 1-6 0',
    profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0',
};

const navItems: NavItem[] = [
    { key: 'dashboard', label: 'Dashboard', href: '/portal', icon: icons.overview },
    { key: 'my-documents', label: 'My documents', href: '/portal/documents', icon: icons.documents },
    { key: 'verify', label: 'Verify a document', href: '/portal/verify', icon: icons.verify },
    { key: 'requests', label: 'My requests', href: '/portal/requests', icon: icons.requests },
    { key: 'catalog', label: 'Document catalog', href: '/portal/catalog', icon: icons.catalog },
    { key: 'notifications', label: 'Notifications', href: '/portal/notifications', icon: icons.bell },
    { key: 'profile', label: 'Profile', href: '/portal/profile', icon: icons.profile },
];

export function UserLayout({
    children,
    session,
    active,
    title,
    subtitle,
    actions,
    onLogout,
    notificationCount = 0,
}: {
    children: ReactNode;
    session: UserSession;
    active: string;
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    onLogout: () => void;
    notificationCount?: number;
}) {
    const tenant = useActiveTenant();
    const [mobileOpen, setMobileOpen] = useState(false);

    const sidebar = (
        <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-5 pt-5 pb-4">
                <Link href="/portal" className="[&_span:last-child]:text-white">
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
                <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-verify-500 to-verify-700 text-xs font-bold text-white">
                        {tenant.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-white">{tenant.name}</span>
                        <span className="block truncate text-xs text-ink-400">Member portal</span>
                    </span>
                </div>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-4 pb-4">
                {navItems.map((item) => {
                    const isActive = active === item.key;

                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                isActive
                                    ? 'bg-verify-600 text-white shadow-sm shadow-verify-600/30'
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
                            <span className="flex-1">{item.label}</span>
                            {item.key === 'notifications' && notificationCount > 0 && (
                                <span className="rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
                                    {notificationCount}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-verify-100 text-sm font-semibold text-verify-700">
                        {session.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-white">{session.name}</span>
                        <span className="block truncate text-xs text-ink-400">{session.position || 'Member'}</span>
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

                <main className="mx-auto w-full max-w-6xl px-5 py-6">{children}</main>
            </div>
        </div>
    );
}
