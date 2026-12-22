import type { Permission, Role, RoleKey } from '../types/teradocs';

export const PERMISSIONS: { key: Permission; group: string; label: string }[] = [
    { key: 'documents.read', group: 'Documents', label: 'View documents' },
    { key: 'documents.create', group: 'Documents', label: 'Create & edit drafts' },
    { key: 'documents.submit', group: 'Documents', label: 'Submit for review' },
    { key: 'documents.sign', group: 'Documents', label: 'Sign documents' },
    { key: 'documents.publish', group: 'Documents', label: 'Publish documents' },
    { key: 'documents.revoke', group: 'Documents', label: 'Revoke documents' },
    { key: 'requests.manage', group: 'Documents', label: 'Handle user requests' },
    { key: 'masterdata.manage', group: 'Master data', label: 'Manage master data' },
    { key: 'admins.manage', group: 'Administration', label: 'Manage administrators' },
    { key: 'users.manage', group: 'Administration', label: 'Manage portal users' },
    { key: 'roles.manage', group: 'Administration', label: 'Manage roles' },
    { key: 'apikeys.manage', group: 'Integrations', label: 'Manage API keys & webhooks' },
    { key: 'reports.view', group: 'Insights', label: 'View reports & analytics' },
    { key: 'audit.view', group: 'Insights', label: 'View audit trail' },
    { key: 'settings.manage', group: 'Administration', label: 'Manage settings' },
];

export const ROLES: Record<RoleKey, Role> = {
    owner: {
        key: 'owner',
        name: 'Owner',
        description: 'Full control of the tenant, including administrators, roles, and settings.',
        permissions: PERMISSIONS.map((permission) => permission.key),
    },
    admin: {
        key: 'admin',
        name: 'Administrator',
        description: 'Manages documents, requests, master data, admins, users, and settings.',
        permissions: [
            'documents.read',
            'documents.create',
            'documents.submit',
            'documents.sign',
            'documents.publish',
            'documents.revoke',
            'requests.manage',
            'masterdata.manage',
            'admins.manage',
            'users.manage',
            'apikeys.manage',
            'reports.view',
            'audit.view',
            'settings.manage',
        ],
    },
    signer: {
        key: 'signer',
        name: 'Signatory',
        description: 'Reviews and signs documents before they are published.',
        permissions: ['documents.read', 'documents.sign', 'documents.revoke', 'reports.view'],
    },
    operator: {
        key: 'operator',
        name: 'Operator',
        description: 'Registers documents and handles user requests but cannot publish.',
        permissions: ['documents.read', 'documents.create', 'documents.submit', 'requests.manage'],
    },
    auditor: {
        key: 'auditor',
        name: 'Auditor',
        description: 'Read-only access to documents, requests, reports, and the audit trail.',
        permissions: ['documents.read', 'reports.view', 'audit.view'],
    },
    viewer: {
        key: 'viewer',
        name: 'Viewer',
        description: 'Can only view published documents.',
        permissions: ['documents.read'],
    },
};

export function can(role: RoleKey, permission: Permission): boolean {
    return ROLES[role]?.permissions.includes(permission) ?? false;
}
