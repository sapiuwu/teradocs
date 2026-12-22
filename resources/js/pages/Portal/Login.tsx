import { useState } from 'react';
import { useNavigate } from '../../lib/useNavigate';
import { Logo } from '../../components/Brand';
import { Button, ButtonLink } from '../../components/Button';
import { inputClass } from '../../components/Card';
import { setSession } from '../../lib/session';
import { authenticateUser, touchUserLogin } from '../../lib/store';

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('fajar.nugraha@student.ui.ac.id');
    const [password, setPassword] = useState('teradocs');
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        setError(null);

        if (!email.trim() || !password.trim()) {
            setError('Enter your email and password.');

            return;
        }

        setBusy(true);
        setTimeout(() => {
            const result = authenticateUser(email, password);
            setBusy(false);

            if (!result.ok) {
                setError(
                    result.reason === 'not_registered'
                        ? 'This email is not registered as a member.'
                        : result.reason === 'inactive'
                          ? 'This account is not active. Contact your administrator.'
                          : 'Incorrect password.',
                );

                return;
            }

            touchUserLogin(result.account);
            setSession({
                kind: 'user',
                userId: result.account.id,
                name: result.account.name,
                email: result.account.email,
                organizationId: result.account.organizationId,
                position: result.account.position,
                tenantId: result.account.tenantId,
                signedInAt: new Date().toISOString(),
            });
            navigate('/portal');
        }, 450);
    };

    return (
        <div className="grid min-h-screen lg:grid-cols-2">
            <div className="relative hidden flex-col justify-between overflow-hidden bg-verify-700 p-10 text-white lg:flex">
                <div className="absolute inset-0 bg-grid opacity-[0.08]" />

                <div className="relative flex items-center justify-between">
                    <Logo className="[&_span:last-child]:text-white" />
                    <ButtonLink
                        href="/"
                        variant="ghost"
                        size="sm"
                        className="text-white/80 hover:bg-white/10 hover:text-white"
                    >
                        Home
                    </ButtonLink>
                </div>

                <div className="relative max-w-md">
                    <p className="font-serif text-3xl leading-snug text-balance">
                        &ldquo;Your documents, verifiable and always yours — request, receive, and prove them in
                        seconds.&rdquo;
                    </p>
                    <p className="mt-4 text-sm text-verify-100/80">
                        A personal vault for every official document issued to you.
                    </p>
                </div>
                <div className="relative flex items-center gap-2 text-xs text-verify-100/80">
                    <span className="size-1.5 rounded-full bg-white" />
                    Member portal
                </div>
            </div>

            <div className="flex items-center justify-center px-5 py-16">
                <div className="w-full max-w-sm animate-fade-up">
                    <div className="mb-8 lg:hidden">
                        <Logo />
                    </div>

                    <h1 className="text-2xl font-semibold tracking-tight text-ink-900">Member sign in</h1>
                    <p className="mt-1.5 text-sm text-ink-500">
                        Access your documents, requests, and verification history.
                    </p>

                    <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
                        <label className="block">
                            <span className="mb-1.5 block text-sm font-medium text-ink-700">Email</span>
                            <input
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                className={inputClass}
                                autoComplete="username"
                            />
                        </label>
                        <label className="block">
                            <span className="mb-1.5 block text-sm font-medium text-ink-700">Password</span>
                            <input
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                className={inputClass}
                                autoComplete="current-password"
                            />
                        </label>

                        {error && <p className="text-sm text-rose-600">{error}</p>}

                        <Button type="submit" variant="verify" size="lg" disabled={busy} className="mt-2">
                            {busy ? 'Signing in…' : 'Sign in'}
                        </Button>
                    </form>

                    <div className="mt-6 rounded-xl bg-verify-50 px-3.5 py-2.5 text-xs text-verify-700 ring-1 ring-verify-200">
                        <p className="font-medium">Registered demo members (password: teradocs)</p>
                        <ul className="mt-1.5 space-y-0.5">
                            <li>fajar.nugraha@student.ui.ac.id — UI</li>
                            <li>bagas.prakoso@kemenkes.go.id — Kemenkes</li>
                            <li>andi.pratama@nusantara-energi.co.id — Nusantara Energi</li>
                        </ul>
                    </div>

                    <p className="mt-6 text-center text-sm text-ink-500">
                        Are you an administrator?{' '}
                        <ButtonLink href="/admin/login" variant="ghost" size="sm" className="px-1">
                            Admin sign in
                        </ButtonLink>
                    </p>
                </div>
            </div>
        </div>
    );
}
