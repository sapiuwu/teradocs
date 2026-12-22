import type { RoleKey } from '../types/teradocs';

export interface AdminSession {
    kind: 'admin';
    userId: string;
    name: string;
    email: string;
    role: RoleKey;
    title: string;
    tenantId: string;
    twoFactorEnabled: boolean;
    signedInAt: string;
}

export interface UserSession {
    kind: 'user';
    userId: string;
    name: string;
    email: string;
    organizationId: string;
    position: string;
    tenantId: string;
    signedInAt: string;
}

export type Session = AdminSession | UserSession;

const KEY = 'teradocs.session';

export function getSession(): Session | null {
    if (typeof window === 'undefined') return null;

    try {
        const raw = window.localStorage.getItem(KEY);

        return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
        return null;
    }
}

export function setSession(session: Session) {
    window.localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession() {
    window.localStorage.removeItem(KEY);
}
