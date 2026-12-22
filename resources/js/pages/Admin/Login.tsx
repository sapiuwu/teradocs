import { useState } from 'react';
import { useNavigate } from '../../lib/useNavigate';
import { Logo } from '../../components/Brand';
import { Button } from '../../components/Button';
import { inputClass } from '../../components/Card';
import { setSession } from '../../lib/session';
import { authenticateAdmin, touchAdminLogin } from '../../lib/store';
import type { Admin } from '../../types/teradocs';

type Step = 'credentials' | 'twofactor';

export default function Login() {
    const navigate = useNavigate();
    const [step, setStep] = useState<Step>('credentials');
    const [email, setEmail] = useState('rani.prasetyo@kemenkes.go.id');
    const [password, setPassword] = useState('teradocs');
    const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
    const [pending, setPending] = useState<Admin | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const submitCredentials = (event: React.FormEvent) => {
        event.preventDefault();
        setError(null);

        if (!email.trim() || !password.trim()) {
            setError('Enter your email and password.');

            return;
        }

        setBusy(true);
        setTimeout(() => {
            const result = authenticateAdmin(email, password);
            setBusy(false);

            if (!result.ok) {
                setError(
                    result.reason === 'not_registered'
                        ? 'This email is not registered as an administrator.'
                        : result.reason === 'inactive'
                          ? 'This account is not active. Contact your administrator.'
                          : 'Incorrect password.',
                );

                return;
            }

            setPending(result.account);
            setStep('twofactor');
        }, 450);
    };

    const submitTwoFactor = (event: React.FormEvent) => {
        event.preventDefault();
        setError(null);

        if (!pending) return;

        const value = code.join('');
        if (value.length !== 6) {
            setError('Enter the 6-digit code from your authenticator app.');

            return;
        }

        setBusy(true);
        setTimeout(() => {
            touchAdminLogin(pending);
            setSession({
                kind: 'admin',
                userId: pending.id,
                name: pending.name,
                email: pending.email,
                role: pending.role,
                title: pending.title,
                tenantId: pending.tenantId,
                twoFactorEnabled: true,
                signedInAt: new Date().toISOString(),
            });
            navigate('/admin');
        }, 450);
    };

    const updateCode = (index: number, value: string) => {
        const digit = value.replace(/\D/g, '').slice(-1);
        const next = [...code];
        next[index] = digit;
        setCode(next);

        if (digit && index < 5) {
            const el = document.getElementById(`code-${index + 1}`) as HTMLInputElement | null;
            el?.focus();
        }
    };

    const onCodeKey = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Backspace' && !code[index] && index > 0) {
            const el = document.getElementById(`code-${index - 1}`) as HTMLInputElement | null;
            el?.focus();
        }
    };

    return (
        <div className="grid min-h-screen lg:grid-cols-2">
            <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-900 p-10 text-white lg:flex">
                <div className="absolute inset-0 bg-grid opacity-[0.06]" />
                <div className="relative">
                    <Logo className="[&_span:last-child]:text-white" />
                </div>
                <div className="relative max-w-md">
                    <p className="font-serif text-3xl leading-snug text-balance">
                        &ldquo;Register a fingerprint once, and every recipient can prove their copy is the real
                        one.&rdquo;
                    </p>
                    <p className="mt-4 text-sm text-ink-400">
                        Documents are never uploaded. Only their fingerprint is stored.
                    </p>
                </div>
                <div className="relative flex items-center gap-2 text-xs text-ink-400">
                    <span className="size-1.5 rounded-full bg-verify-500" />
                    Protected by password + 2FA
                </div>
            </div>

            <div className="flex items-center justify-center px-5 py-16">
                <div className="w-full max-w-sm animate-fade-up">
                    <div className="mb-8 lg:hidden">
                        <Logo />
                    </div>

                    {step === 'credentials' ? (
                        <>
                            <h1 className="text-2xl font-semibold tracking-tight text-ink-900">Admin sign in</h1>
                            <p className="mt-1.5 text-sm text-ink-500">
                                Only users registered in a workspace can sign in.
                            </p>

                            <form onSubmit={submitCredentials} className="mt-8 flex flex-col gap-4">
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

                                <Button type="submit" size="lg" disabled={busy} className="mt-2">
                                    {busy ? 'Checking…' : 'Continue'}
                                </Button>
                            </form>

                            <div className="mt-6 rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs text-brand-700 ring-1 ring-brand-100">
                                <p className="font-medium">Registered demo accounts (password: teradocs)</p>
                                <ul className="mt-1.5 space-y-0.5">
                                    <li>rani.prasetyo@kemenkes.go.id — Owner</li>
                                    <li>hadi.nugroho@kemenkes.go.id — Operator</li>
                                    <li>siti.halimah@ui.ac.id — Owner (UI)</li>
                                    <li>maya.anggraini@nusantara-energi.co.id — Owner (PT)</li>
                                </ul>
                                <p className="mt-1.5 text-brand-600/80">Any other email is rejected.</p>
                            </div>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={() => {
                                    setStep('credentials');
                                    setCode(['', '', '', '', '', '']);
                                    setError(null);
                                }}
                                className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-500 transition hover:text-ink-800"
                            >
                                <svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden>
                                    <path
                                        d="m15 18-6-6 6-6"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                                Back
                            </button>
                            <h1 className="text-2xl font-semibold tracking-tight text-ink-900">Two-factor code</h1>
                            <p className="mt-1.5 text-sm text-ink-500">
                                Signed in as <span className="font-medium text-ink-700">{pending?.email}</span>. Enter
                                the 6-digit code from your authenticator app.
                            </p>

                            <form onSubmit={submitTwoFactor} className="mt-8 flex flex-col gap-4">
                                <div className="flex gap-2">
                                    {code.map((digit, index) => (
                                        <input
                                            key={index}
                                            id={`code-${index}`}
                                            inputMode="numeric"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(event) => updateCode(index, event.target.value)}
                                            onKeyDown={(event) => onCodeKey(index, event)}
                                            className="h-14 w-full rounded-xl bg-ink-50 text-center text-lg font-semibold text-ink-900 ring-1 ring-inset ring-ink-200 transition focus:bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                                        />
                                    ))}
                                </div>

                                {error && <p className="text-sm text-rose-600">{error}</p>}

                                <Button type="submit" size="lg" disabled={busy} className="mt-2">
                                    {busy ? 'Verifying…' : 'Verify & sign in'}
                                </Button>
                            </form>

                            <p className="mt-6 rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs text-brand-700 ring-1 ring-brand-100">
                                Demo: enter any 6 digits.
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
