import { Link } from '@inertiajs/react';
import { Logo, Badge } from '../components/Brand';
import { ButtonLink } from '../components/Button';

const features = [
    {
        title: 'Tamper-proof registry',
        body: 'Only the SHA-256 fingerprint is stored — never the document itself. A single changed byte is caught instantly.',
        icon: 'M12 3l8 4v5c0 5-3.4 8.6-8 9.6C7.4 20.6 4 17 4 12V7Z',
    },
    {
        title: 'Role-based workflow',
        body: 'Operators register, signatories sign, admins publish. Everyone sees only what their role allows.',
        icon: 'M16 19v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M9.5 3.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7 M21 19v-2a4 4 0 0 0-3-3.9',
    },
    {
        title: 'Member portal',
        body: 'Employees and students request documents, hold them in a personal vault, and verify copies with their account.',
        icon: 'M4 6h16M4 12h16M4 18h16',
    },
    {
        title: 'Complete audit trail',
        body: 'Every registration, signature, publish, revoke, and verification is logged with who, what, and when.',
        icon: 'M9 12l2 2 4-4M12 3l8 4v5c0 5-3.4 8.6-8 9.6C7.4 20.6 4 17 4 12V7Z',
    },
    {
        title: 'Integrations & API',
        body: 'Connect your HRIS, ERP, or academic system with scoped API keys and real-time webhooks.',
        icon: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
    },
    {
        title: 'Multi-branch & multi-tenant',
        body: 'Run many organizations, branches, and departments under one compliance-ready platform.',
        icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6',
    },
];

export default function Landing() {
    return (
        <div className="flex min-h-screen flex-col bg-ink-50">
            <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/80 backdrop-blur-md">
                <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5">
                    <Logo />
                    <nav className="flex items-center gap-1 text-sm">
                        <Link
                            href="/admin/login"
                            className="rounded-lg px-3 py-1.5 font-medium text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
                        >
                            Admin sign in
                        </Link>
                        <ButtonLink href="/portal/login" size="sm">
                            Member sign in
                        </ButtonLink>
                    </nav>
                </div>
            </header>

            <main className="flex-1">
                <section className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
                    <div className="relative mx-auto w-full max-w-4xl px-5 pt-20 pb-24 text-center">
                        <Badge tone="brand" className="mb-6 animate-fade-up">
                            <span className="size-1.5 rounded-full bg-brand-500" />
                            Enterprise document authenticity
                        </Badge>
                        <h1 className="animate-fade-up text-4xl font-semibold tracking-tight text-balance text-ink-900 sm:text-6xl">
                            Prove any letter is <span className="text-brand-600">genuine</span> — without storing it.
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-lg text-ink-600">
                            Teradocs lets institutions register the fingerprint of every official document. Members and
                            third parties then verify any copy in seconds, with a complete audit trail behind it.
                        </p>
                        <div className="mt-9 flex animate-fade-up flex-wrap items-center justify-center gap-3">
                            <ButtonLink href="/admin/login" size="lg">
                                Admin sign in
                            </ButtonLink>
                            <ButtonLink href="/portal/login" variant="secondary" size="lg">
                                Member sign in
                            </ButtonLink>
                        </div>
                        <p className="mt-4 text-xs text-ink-500">
                            Verifying a document is available to registered members. No public drop-and-check.
                        </p>
                    </div>
                </section>

                <section className="bg-white py-20">
                    <div className="mx-auto w-full max-w-6xl px-5">
                        <div className="mx-auto max-w-2xl text-center">
                            <h2 className="text-3xl font-semibold tracking-tight text-ink-900">
                                Built for offices and companies that issue at scale
                            </h2>
                            <p className="mt-3 text-ink-600">
                                Everything you need to run document authenticity as a service across your organization.
                            </p>
                        </div>

                        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {features.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="rounded-2xl bg-ink-50 p-6 ring-1 ring-ink-200/70 transition hover:bg-white hover:shadow-lg"
                                >
                                    <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/25">
                                        <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden>
                                            <path
                                                d={feature.icon}
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </span>
                                    <h3 className="mt-4 font-semibold text-ink-900">{feature.title}</h3>
                                    <p className="mt-1.5 text-sm text-ink-600">{feature.body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="py-20">
                    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-5 lg:grid-cols-2">
                        <div className="rounded-3xl bg-ink-900 p-8 text-white">
                            <Badge tone="brand" className="mb-5">
                                For administrators
                            </Badge>
                            <h3 className="text-2xl font-semibold">The control center</h3>
                            <p className="mt-3 text-ink-300">
                                Register documents, manage master data, run the approval workflow, invite your team, and
                                watch the audit trail — all from one dashboard.
                            </p>
                            <ul className="mt-6 space-y-2.5 text-sm text-ink-200">
                                {[
                                    'Document registration & lifecycle',
                                    'Admins, roles & permissions',
                                    'Master data: organizations, branches, types',
                                    'Analytics, compliance & API integrations',
                                ].map((item) => (
                                    <li key={item} className="flex items-center gap-2.5">
                                        <CheckDot />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <ButtonLink href="/admin/login" variant="secondary" className="mt-8">
                                Open admin dashboard
                            </ButtonLink>
                        </div>

                        <div className="rounded-3xl bg-gradient-to-br from-verify-600 to-verify-700 p-8 text-white">
                            <Badge tone="verify" className="mb-5">
                                For members
                            </Badge>
                            <h3 className="text-2xl font-semibold">Your personal document vault</h3>
                            <p className="mt-3 text-verify-50/90">
                                Employees and students request documents, receive them securely, and verify any copy
                                they are handed — with a full history tied to their account.
                            </p>
                            <ul className="mt-6 space-y-2.5 text-sm text-verify-50/95">
                                {[
                                    'Request documents & track status',
                                    'My documents vault',
                                    'Verify a received copy',
                                    'Notifications & history',
                                ].map((item) => (
                                    <li key={item} className="flex items-center gap-2.5">
                                        <CheckDot />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <ButtonLink
                                href="/portal/login"
                                className="mt-8 bg-white text-verify-700 hover:bg-verify-50"
                            >
                                Open member portal
                            </ButtonLink>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-ink-200/70 bg-white">
                <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-sm text-ink-500 sm:flex-row">
                    <p>Teradocs — proof of authenticity without storing the document.</p>
                    <p className="flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-verify-500" />
                        Fingerprints computed in your browser
                    </p>
                </div>
            </footer>
        </div>
    );
}

function CheckDot() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="size-4 shrink-0" aria-hidden>
            <path
                d="m5 13 4 4L19 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
