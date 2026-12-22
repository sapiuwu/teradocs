import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { clearSession, getSession, type AdminSession, type Session, type UserSession } from './session';
import { getActiveTenantId, getAdmins, getUsers, setActiveTenantId } from './store';

function loginPath(kind: 'admin' | 'user'): string {
    return kind === 'admin' ? '/admin/login' : '/portal/login';
}

export function useAdminGuard(): { session: AdminSession | null; loading: boolean; logout: () => void } {
    const [session, setSessionState] = useState<AdminSession | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const current = getSession();

        if (!current || current.kind !== 'admin') {
            router.visit(loginPath('admin'));

            return;
        }

        const account = getAdmins().find(
            (candidate) => candidate.id === current.userId && candidate.status === 'active',
        );

        if (!account) {
            clearSession();
            router.visit(loginPath('admin'));

            return;
        }

        if (getActiveTenantId() !== current.tenantId) {
            setActiveTenantId(current.tenantId);
        }

        setSessionState(current);
        setLoading(false);
    }, []);

    const logout = () => {
        clearSession();
        router.visit(loginPath('admin'));
    };

    return { session, loading, logout };
}

export function useUserGuard(): { session: UserSession | null; loading: boolean; logout: () => void } {
    const [session, setSessionState] = useState<UserSession | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const current = getSession();

        if (!current || current.kind !== 'user') {
            router.visit(loginPath('user'));

            return;
        }

        const account = getUsers().find(
            (candidate) => candidate.id === current.userId && candidate.status === 'active',
        );

        if (!account) {
            clearSession();
            router.visit(loginPath('user'));

            return;
        }

        if (getActiveTenantId() !== current.tenantId) {
            setActiveTenantId(current.tenantId);
        }

        setSessionState(current);
        setLoading(false);
    }, []);

    const logout = () => {
        clearSession();
        router.visit(loginPath('user'));
    };

    return { session, loading, logout };
}

export type { Session };
