import type { ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { Logo } from '../components/Brand';
import type { HashAlgorithm } from '../types/teradocs';

export function PublicLayout({ children, algorithm }: { children: ReactNode; algorithm?: HashAlgorithm }) {
    return (
        <div className="flex min-h-screen flex-col bg-ink-50">
            <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/80 backdrop-blur-md">
                <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5">
                    <Link href="/">
                        <Logo />
                    </Link>
                    <nav className="flex items-center gap-1 text-sm">
                        <Link
                            href="/"
                            className="rounded-lg px-3 py-1.5 font-medium text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
                        >
                            Home
                        </Link>
                        <Link
                            href="/portal/login"
                            className="rounded-lg px-3 py-1.5 font-medium text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
                        >
                            Member sign in
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t border-ink-200/70 bg-white">
                <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-sm text-ink-500 sm:flex-row">
                    <p>Teradocs — proof of authenticity without storing the document.</p>
                    <p className="flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-verify-500" />
                        {algorithm ? `${algorithm} · computed in your browser` : 'Fingerprint computed in your browser'}
                    </p>
                </div>
            </footer>
        </div>
    );
}
