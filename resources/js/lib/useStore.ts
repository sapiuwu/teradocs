import { useEffect, useState } from 'react';
import {
    getActiveTenant,
    getActiveTenantId,
    getCheckHistory,
    getNotifications,
    getTenantSettings,
    scopedAdmins,
    scopedApiKeys,
    scopedAudit,
    scopedBranches,
    scopedDepartments,
    scopedDocuments,
    scopedDocumentTypes,
    scopedOrganizations,
    scopedRequests,
    scopedUsers,
    scopedWebhooks,
    subscribe,
} from './store';
import type {
    Admin,
    ApiKey,
    AuditEntry,
    Branch,
    CheckHistoryEntry,
    Department,
    DocumentRecord,
    DocumentRequest,
    DocumentType,
    Notification,
    Organization,
    PortalUser,
    Tenant,
    TenantSettings,
    Webhook,
} from '../types/teradocs';

function useScoped<T>(selector: () => T, fallback: T): T {
    const [value, setValue] = useState<T>(fallback);

    useEffect(() => {
        const sync = () => setValue(selector());
        sync();

        return subscribe(sync);
    }, []);

    return value;
}

export const useDocuments = () => useScoped<DocumentRecord[]>(scopedDocuments, []);
export const useOrganizations = () => useScoped<Organization[]>(scopedOrganizations, []);
export const useBranches = () => useScoped<Branch[]>(scopedBranches, []);
export const useDepartments = () => useScoped<Department[]>(scopedDepartments, []);
export const useDocumentTypes = () => useScoped<DocumentType[]>(scopedDocumentTypes, []);
export const useAdmins = () => useScoped<Admin[]>(scopedAdmins, []);
export const useUsers = () => useScoped<PortalUser[]>(scopedUsers, []);
export const useRequests = () => useScoped<DocumentRequest[]>(scopedRequests, []);
export const useApiKeys = () => useScoped<ApiKey[]>(scopedApiKeys, []);
export const useWebhooks = () => useScoped<Webhook[]>(scopedWebhooks, []);
export const useAudit = () => useScoped<AuditEntry[]>(scopedAudit, []);
export const useTenantSettings = () => useScoped<TenantSettings>(getTenantSettings, getTenantSettings());

export function useCheckHistory(userId: string | null | undefined): CheckHistoryEntry[] {
    const [value, setValue] = useState<CheckHistoryEntry[]>([]);

    useEffect(() => {
        const sync = () => setValue(getCheckHistory(userId));
        sync();

        return subscribe(sync);
    }, [userId]);

    return value;
}

export function useNotifications(userId: string | undefined): Notification[] {
    const [value, setValue] = useState<Notification[]>([]);

    useEffect(() => {
        const sync = () => setValue(getNotifications().filter((item) => item.userId === userId));
        sync();

        return subscribe(sync);
    }, [userId]);

    return value;
}

export function useActiveTenant(): Tenant {
    const [tenant, setTenant] = useState<Tenant>(getActiveTenant);

    useEffect(() => {
        const sync = () => setTenant(getActiveTenant());
        sync();

        return subscribe(sync);
    }, [getActiveTenantId()]);

    return tenant;
}
