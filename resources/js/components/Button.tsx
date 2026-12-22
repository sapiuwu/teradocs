import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from '@inertiajs/react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'verify';
type Size = 'sm' | 'md' | 'lg';

const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]';

const variants: Record<Variant, string> = {
    primary:
        'bg-gradient-to-b from-brand-500 to-brand-600 text-white shadow-lg shadow-brand-500/25 hover:from-brand-500 hover:to-brand-700',
    verify: 'bg-gradient-to-b from-verify-500 to-verify-600 text-white shadow-lg shadow-verify-500/25 hover:to-verify-700',
    secondary: 'bg-white text-ink-700 ring-1 ring-inset ring-ink-200 shadow-sm hover:bg-ink-50',
    ghost: 'text-ink-600 hover:bg-ink-100 hover:text-ink-900',
    danger: 'bg-rose-600 text-white shadow-lg shadow-rose-500/25 hover:bg-rose-700',
};

const sizes: Record<Size, string> = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-base',
};

interface CommonProps {
    variant?: Variant;
    size?: Size;
    children: ReactNode;
    className?: string;
}

export function Button({
    variant = 'primary',
    size = 'md',
    className = '',
    children,
    ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
            {children}
        </button>
    );
}

export function ButtonLink({
    variant = 'primary',
    size = 'md',
    className = '',
    children,
    href,
}: CommonProps & { href: string }) {
    return (
        <Link href={href} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>
            {children}
        </Link>
    );
}
