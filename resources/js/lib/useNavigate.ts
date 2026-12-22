import { router } from '@inertiajs/react';

export function useNavigate() {
    return (href: string) => router.visit(href);
}
