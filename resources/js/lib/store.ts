import {
    seedAdmins,
    seedApiKeys,
    seedAudit,
    seedBranches,
    seedDepartments,
    seedDocumentTypes,
    seedDocuments,
    seedNotifications,
    seedOrganizations,
    seedRequests,
    seedSettings,
    seedTenants,
    seedUsers,
    seedWebhooks,
} from './seed';
import type {
    Admin,
    ApiKey,
    AuditAction,
    AuditEntry,
    Branch,
    CheckHistoryEntry,
    Department,
    DocumentRecord,
    DocumentRequest,
    DocumentStatus,
    DocumentType,
    HashAlgorithm,
    Notification,
    NotificationKind,
    Organization,
    PortalUser,
    RequestStatus,
    Tenant,
    TenantSettings,
    VerifyOutcome,
    Webhook,
} from '../types/teradocs';

const KEYS = {
    tenants: 'teradocs.tenants',
    organizations: 'teradocs.organizations',
    branches: 'teradocs.branches',
    departments: 'teradocs.departments',
    documentTypes: 'teradocs.documentTypes',
    admins: 'teradocs.admins',
    users: 'teradocs.users',
    documents: 'teradocs.documents',
    requests: 'teradocs.requests',
    notifications: 'teradocs.notifications',
    apiKeys: 'teradocs.apiKeys',
    webhooks: 'teradocs.webhooks',
    settings: 'teradocs.settings',
    audit: 'teradocs.audit',
    history: 'teradocs.history',
    tenant: 'teradocs.activeTenant',
};

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
    listeners.forEach((listener) => listener());
}

export function subscribe(listener: Listener): () => void {
    listeners.add(listener);

    return () => listeners.delete(listener);
}

let initialized = false;

function ensureSeed() {
    if (initialized || typeof window === 'undefined') return;
    initialized = true;

    if (!window.localStorage.getItem(KEYS.tenants)) {
        const store = (key: string, value: unknown) => window.localStorage.setItem(key, JSON.stringify(value));
        store(KEYS.tenants, seedTenants);
        store(KEYS.organizations, seedOrganizations);
        store(KEYS.branches, seedBranches);
        store(KEYS.departments, seedDepartments);
        store(KEYS.documentTypes, seedDocumentTypes);
        store(KEYS.admins, seedAdmins);
        store(KEYS.users, seedUsers);
        store(KEYS.documents, seedDocuments);
        store(KEYS.requests, seedRequests);
        store(KEYS.notifications, seedNotifications);
        store(KEYS.apiKeys, seedApiKeys);
        store(KEYS.webhooks, seedWebhooks);
        store(KEYS.settings, seedSettings);
        store(KEYS.audit, seedAudit);
        store(KEYS.tenant, seedTenants[0].id);
    }
}

function read<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback;
    ensureSeed();

    try {
        const raw = window.localStorage.getItem(key);

        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
        return fallback;
    }
}

function write<T>(key: string, value: T) {
    if (typeof window === 'undefined') return;

    window.localStorage.setItem(key, JSON.stringify(value));
    notify();
}

/* ------------------------------------------------------------------ */
/* Raw getters                                                         */
/* ------------------------------------------------------------------ */

export const getTenants = () => read<Tenant[]>(KEYS.tenants, seedTenants);
export const getOrganizations = () => read<Organization[]>(KEYS.organizations, seedOrganizations);
export const getBranches = () => read<Branch[]>(KEYS.branches, seedBranches);
export const getDepartments = () => read<Department[]>(KEYS.departments, seedDepartments);
export const getDocumentTypes = () => read<DocumentType[]>(KEYS.documentTypes, seedDocumentTypes);
export const getAdmins = () => read<Admin[]>(KEYS.admins, seedAdmins);
export const getUsers = () => read<PortalUser[]>(KEYS.users, seedUsers);
export const getDocuments = () => read<DocumentRecord[]>(KEYS.documents, seedDocuments);
export const getRequests = () => read<DocumentRequest[]>(KEYS.requests, seedRequests);
export const getNotifications = () => read<Notification[]>(KEYS.notifications, seedNotifications);
export const getApiKeys = () => read<ApiKey[]>(KEYS.apiKeys, seedApiKeys);
export const getWebhooks = () => read<Webhook[]>(KEYS.webhooks, seedWebhooks);
export const getAudit = () => read<AuditEntry[]>(KEYS.audit, seedAudit).slice().reverse();
export const getSettings = () => read<TenantSettings[]>(KEYS.settings, seedSettings);

/* ------------------------------------------------------------------ */
/* Active tenant                                                       */
/* ------------------------------------------------------------------ */

export function getActiveTenantId(): string {
    return read<string>(KEYS.tenant, seedTenants[0].id);
}

export function setActiveTenantId(id: string) {
    write(KEYS.tenant, id);
}

export function getActiveTenant(): Tenant {
    const tenants = getTenants();

    return tenants.find((tenant) => tenant.id === getActiveTenantId()) ?? tenants[0];
}

export function getTenantBySlug(slug: string): Tenant | undefined {
    return getTenants().find((tenant) => tenant.slug === slug);
}

export function getTenantSettings(tenantId = getActiveTenantId()): TenantSettings {
    return (
        getSettings().find((settings) => settings.tenantId === tenantId) ?? {
            tenantId,
            hashAlgorithm: 'SHA-256',
            requireSignature: true,
            enforceTwoFactor: false,
            defaultRetentionYears: 5,
            allowPublicPortal: true,
            portalHeadline: '',
            allowUserSelfVerify: true,
            allowUserUpload: false,
        }
    );
}

export function updateTenantSettings(tenantId: string, patch: Partial<TenantSettings>): TenantSettings {
    const settings = getSettings();
    const existing = settings.find((item) => item.tenantId === tenantId);

    if (existing) {
        Object.assign(existing, patch);
        write(KEYS.settings, settings);

        return existing;
    }

    const record: TenantSettings = { ...getTenantSettings(tenantId), ...patch };
    settings.push(record);
    write(KEYS.settings, settings);

    return record;
}

/* ------------------------------------------------------------------ */
/* Scoped getters (active tenant)                                      */
/* ------------------------------------------------------------------ */

const byTenant = <T extends { tenantId: string }>(items: T[]) =>
    items.filter((item) => item.tenantId === getActiveTenantId());

export const scopedOrganizations = () => byTenant(getOrganizations());
export const scopedBranches = () => byTenant(getBranches());
export const scopedDepartments = () => byTenant(getDepartments());
export const scopedDocumentTypes = () => byTenant(getDocumentTypes());
export const scopedAdmins = () => byTenant(getAdmins());
export const scopedUsers = () => byTenant(getUsers());
export const scopedDocuments = () => byTenant(getDocuments());
export const scopedRequests = () => byTenant(getRequests());
export const scopedApiKeys = () => byTenant(getApiKeys());
export const scopedWebhooks = () => byTenant(getWebhooks());
export const scopedAudit = () => byTenant(getAudit());

/* ------------------------------------------------------------------ */
/* Audit                                                               */
/* ------------------------------------------------------------------ */

export function recordAudit(entry: {
    actor: string;
    actorEmail: string;
    action: AuditAction;
    entity: string;
    entityId: string;
    description: string;
    tenantId?: string;
}) {
    const audit = read<AuditEntry[]>(KEYS.audit, seedAudit);
    audit.push({
        id: crypto.randomUUID(),
        tenantId: entry.tenantId ?? getActiveTenantId(),
        ip: '127.0.0.1',
        at: new Date().toISOString(),
        ...entry,
    });
    write(KEYS.audit, audit);
}

/* ------------------------------------------------------------------ */
/* Authentication                                                      */
/* ------------------------------------------------------------------ */

export const DEMO_PASSWORD = 'teradocs';

export type AuthResult<T> =
    | { ok: true; account: T }
    | { ok: false; reason: 'not_registered' | 'inactive' | 'wrong_password' };

export function authenticateAdmin(email: string, password: string): AuthResult<Admin> {
    const account = getAdmins().find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase());

    if (!account) return { ok: false, reason: 'not_registered' };
    if (password !== DEMO_PASSWORD) return { ok: false, reason: 'wrong_password' };
    if (account.status !== 'active') return { ok: false, reason: 'inactive' };

    return { ok: true, account };
}

export function authenticateUser(email: string, password: string): AuthResult<PortalUser> {
    const account = getUsers().find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase());

    if (!account) return { ok: false, reason: 'not_registered' };
    if (password !== DEMO_PASSWORD) return { ok: false, reason: 'wrong_password' };
    if (account.status !== 'active') return { ok: false, reason: 'inactive' };

    return { ok: true, account };
}

export function touchAdminLogin(admin: Admin) {
    const items = getAdmins();
    const stored = items.find((item) => item.id === admin.id);

    if (stored) {
        stored.lastLoginAt = new Date().toISOString();
        write(KEYS.admins, items);
    }
}

export function touchUserLogin(user: PortalUser) {
    const items = getUsers();
    const stored = items.find((item) => item.id === user.id);

    if (stored) {
        stored.lastLoginAt = new Date().toISOString();
        write(KEYS.users, items);
    }
}

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

export interface RegisterInput {
    hash: string;
    algorithm: HashAlgorithm;
    number: string;
    title: string;
    documentTypeId: string;
    organizationId: string;
    departmentId: string | null;
    branchId: string | null;
    issuedAt: string;
    validUntil: string | null;
    holderId: string | null;
    actor: string;
}

export function registerDocument(input: RegisterInput): DocumentRecord | { error: string } {
    const documents = getDocuments();

    if (documents.some((doc) => doc.hash === input.hash)) {
        return { error: 'This fingerprint is already registered.' };
    }

    const documentType = getDocumentTypes().find((item) => item.id === input.documentTypeId);
    const tenantId = getActiveTenantId();
    const reference = `DC-${new Date().getFullYear()}-${String(documents.length + 1).padStart(4, '0')}`;
    const timestamp = new Date().toISOString();

    const record: DocumentRecord = {
        id: crypto.randomUUID(),
        tenantId,
        reference,
        number: input.number.trim(),
        title: input.title.trim(),
        documentTypeId: input.documentTypeId,
        organizationId: input.organizationId,
        departmentId: input.departmentId,
        branchId: input.branchId,
        classification: documentType?.classification ?? 'internal',
        retentionYears: documentType?.retentionYears ?? 5,
        algorithm: input.algorithm,
        hash: input.hash,
        versions: [
            {
                id: crypto.randomUUID(),
                version: 1,
                hash: input.hash,
                note: 'Initial draft',
                createdBy: input.actor,
                createdAt: timestamp,
            },
        ],
        signatures: [],
        status: 'draft',
        issuedAt: input.issuedAt,
        validUntil: input.validUntil,
        createdBy: input.actor,
        holderId: input.holderId,
        registeredAt: timestamp,
        publishedAt: null,
        revokedAt: null,
        revokedBy: null,
        revokeReason: null,
    };

    documents.push(record);
    write(KEYS.documents, documents);
    recordAudit({
        actor: input.actor,
        actorEmail: '—',
        action: 'document.created',
        entity: 'document',
        entityId: record.id,
        description: `Created ${record.number} (${record.title})`,
    });

    if (record.holderId) {
        pushNotification(
            record.holderId,
            'document',
            'Draft document created',
            `${record.number} — ${record.title} has been registered to you.`,
        );
    }

    return record;
}

const transitions: Record<DocumentStatus, DocumentStatus[]> = {
    draft: ['pending_review'],
    pending_review: ['pending_signature', 'draft'],
    pending_signature: ['published', 'pending_review'],
    published: ['revoked', 'expired'],
    revoked: [],
    expired: ['revoked'],
};

export function transitionStatus(id: string, next: DocumentStatus, actor: string, note = ''): boolean {
    const documents = getDocuments();
    const record = documents.find((doc) => doc.id === id);

    if (!record || !transitions[record.status].includes(next)) return false;

    const timestamp = new Date().toISOString();
    record.status = next;

    if (next === 'published') record.publishedAt = timestamp;
    if (next === 'revoked') {
        record.revokedAt = timestamp;
        record.revokedBy = actor;
        record.revokeReason = note || null;
    }

    const actionMap: Partial<Record<DocumentStatus, AuditAction>> = {
        pending_review: 'document.submitted',
        pending_signature: 'document.submitted',
        published: 'document.published',
        revoked: 'document.revoked',
    };
    const action = actionMap[next];
    if (action) {
        recordAudit({
            actor,
            actorEmail: '—',
            action,
            entity: 'document',
            entityId: record.id,
            description: `${next.replace('_', ' ')} · ${record.number}`,
        });
    }

    write(KEYS.documents, documents);

    if (record.holderId && (next === 'published' || next === 'revoked')) {
        pushNotification(
            record.holderId,
            'document',
            next === 'published' ? 'Document published' : 'Document revoked',
            `${record.number} — ${record.title} is now ${next}.`,
        );
    }

    return true;
}

export function signDocument(id: string, signer: { name: string; role: string; certificate: string }): boolean {
    const documents = getDocuments();
    const record = documents.find((doc) => doc.id === id);

    if (!record) return false;

    record.signatures.push({
        signedBy: signer.name,
        role: signer.role,
        signedAt: new Date().toISOString(),
        certificate: signer.certificate,
    });
    write(KEYS.documents, documents);
    recordAudit({
        actor: signer.name,
        actorEmail: '—',
        action: 'document.signed',
        entity: 'document',
        entityId: record.id,
        description: `Signed ${record.number}`,
    });

    return true;
}

/* ------------------------------------------------------------------ */
/* Verification                                                        */
/* ------------------------------------------------------------------ */

export interface VerifyInput {
    hash: string;
    algorithm: HashAlgorithm;
    scopeTenantId?: string;
    fileName?: string;
    userId?: string | null;
}

export function verifyHash(input: VerifyInput): VerifyOutcome {
    const { hash, algorithm, scopeTenantId } = input;
    const candidates = scopeTenantId ? getDocuments().filter((doc) => doc.tenantId === scopeTenantId) : getDocuments();
    const document = candidates.find((doc) => doc.hash === hash && doc.algorithm === algorithm);

    const audit = read<AuditEntry[]>(KEYS.audit, seedAudit);
    audit.push({
        id: crypto.randomUUID(),
        tenantId: document?.tenantId ?? scopeTenantId ?? 'public',
        actor: input.userId ? 'Portal user' : 'Public',
        actorEmail: '—',
        action: 'document.verified',
        entity: 'document',
        entityId: document?.id ?? '-',
        description: document
            ? `Verification (${algorithm}): ${document.status === 'published' ? 'match' : document.status}`
            : `Verification (${algorithm}): no match`,
        ip: '127.0.0.1',
        at: new Date().toISOString(),
    });
    write(KEYS.audit, audit);

    const result = document
        ? document.status === 'published'
            ? 'valid'
            : document.status === 'revoked'
              ? 'revoked'
              : document.status === 'expired'
                ? 'expired'
                : 'not_found'
        : 'not_found';

    const outcome: VerifyOutcome = {
        result,
        hash,
        algorithm,
        document,
        organization: document ? getOrganizations().find((org) => org.id === document.organizationId) : undefined,
        documentType: document ? getDocumentTypes().find((type) => type.id === document.documentTypeId) : undefined,
    };
    recordCheckHistory(input, outcome);

    return outcome;
}

export const ALL_ALGORITHMS: HashAlgorithm[] = ['SHA-256', 'SHA-384', 'SHA-512'];

export function matchAlgorithm(hashes: Record<HashAlgorithm, string>, scopeTenantId?: string): HashAlgorithm | null {
    const candidates = scopeTenantId ? getDocuments().filter((doc) => doc.tenantId === scopeTenantId) : getDocuments();

    for (const algorithm of ALL_ALGORITHMS) {
        if (candidates.some((doc) => doc.hash === hashes[algorithm] && doc.algorithm === algorithm)) {
            return algorithm;
        }
    }

    return null;
}

/* ------------------------------------------------------------------ */
/* Check history                                                       */
/* ------------------------------------------------------------------ */

export function getCheckHistory(userId?: string | null): CheckHistoryEntry[] {
    const history = read<CheckHistoryEntry[]>(KEYS.history, []);

    if (userId === undefined) return history;

    return history.filter((entry) => entry.userId === userId);
}

export function clearCheckHistory(userId?: string | null) {
    if (userId === undefined) {
        write(KEYS.history, []);

        return;
    }

    write(
        KEYS.history,
        read<CheckHistoryEntry[]>(KEYS.history, []).filter((entry) => entry.userId !== userId),
    );
}

function recordCheckHistory(input: VerifyInput, outcome: VerifyOutcome) {
    const history = read<CheckHistoryEntry[]>(KEYS.history, []);
    history.unshift({
        id: crypto.randomUUID(),
        userId: input.userId ?? null,
        fileName: input.fileName ?? 'document.pdf',
        hash: input.hash,
        algorithm: input.algorithm,
        result: outcome.result,
        reference: outcome.document?.reference ?? null,
        checkedAt: new Date().toISOString(),
    });
    write(KEYS.history, history.slice(0, 100));
}

/* ------------------------------------------------------------------ */
/* Requests                                                            */
/* ------------------------------------------------------------------ */

export function createRequest(input: {
    requesterId: string;
    requesterName: string;
    organizationId: string;
    documentTypeId: string;
    purpose: string;
}): DocumentRequest {
    const requests = getRequests();
    const timestamp = new Date().toISOString();
    const record: DocumentRequest = {
        id: crypto.randomUUID(),
        tenantId: getActiveTenantId(),
        status: 'pending',
        assignedTo: null,
        note: '',
        createdAt: timestamp,
        updatedAt: timestamp,
        fulfilledDocumentId: null,
        ...input,
    };
    requests.push(record);
    write(KEYS.requests, requests);
    recordAudit({
        actor: input.requesterName,
        actorEmail: '—',
        action: 'request.created',
        entity: 'request',
        entityId: record.id,
        description: `Requested ${input.purpose}`,
    });

    return record;
}

export function updateRequestStatus(id: string, status: RequestStatus, actor: string, note = ''): boolean {
    const requests = getRequests();
    const record = requests.find((item) => item.id === id);

    if (!record) return false;

    record.status = status;
    record.updatedAt = new Date().toISOString();
    record.assignedTo = record.assignedTo ?? actor;
    if (note) record.note = note;

    write(KEYS.requests, requests);
    recordAudit({
        actor,
        actorEmail: '—',
        action:
            status === 'fulfilled'
                ? 'request.fulfilled'
                : status === 'rejected'
                  ? 'request.rejected'
                  : 'request.created',
        entity: 'request',
        entityId: record.id,
        description: `Marked request as ${status}`,
    });
    pushNotification(
        record.requesterId,
        'request',
        `Request ${status}`,
        `Your request has been marked ${status}.`,
        record.tenantId,
    );

    return true;
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export function pushNotification(
    userId: string,
    kind: NotificationKind,
    title: string,
    body: string,
    tenantId = getActiveTenantId(),
) {
    const items = read<Notification[]>(KEYS.notifications, seedNotifications);
    items.push({
        id: crypto.randomUUID(),
        tenantId,
        userId,
        kind,
        title,
        body,
        read: false,
        createdAt: new Date().toISOString(),
    });
    write(KEYS.notifications, items);
}

export function markNotificationRead(id: string) {
    const items = read<Notification[]>(KEYS.notifications, seedNotifications);
    const record = items.find((item) => item.id === id);

    if (record) {
        record.read = true;
        write(KEYS.notifications, items);
    }
}

export function markAllNotificationsRead(userId: string) {
    const items = read<Notification[]>(KEYS.notifications, seedNotifications);
    items.forEach((item) => {
        if (item.userId === userId) item.read = true;
    });
    write(KEYS.notifications, items);
}

/* ------------------------------------------------------------------ */
/* Master data mutations                                               */
/* ------------------------------------------------------------------ */

function upsert<T extends { id: string; tenantId: string }>(
    key: string,
    seed: T[],
    input: Partial<T> & { id?: string },
    create: (input: Partial<T>) => T,
): T {
    const items = read<T[]>(key, seed);
    const existing = input.id ? items.find((item) => item.id === input.id) : undefined;

    if (existing) {
        Object.assign(existing, input);
        write(key, items);

        return existing;
    }

    const record = create(input);
    items.push(record);
    write(key, items);

    return record;
}

export function upsertOrganization(input: Partial<Organization> & { name: string; code: string }): Organization {
    return upsert<Organization>(KEYS.organizations, seedOrganizations, input, (value) => ({
        id: crypto.randomUUID(),
        tenantId: getActiveTenantId(),
        code: value.code ?? '',
        name: value.name!,
        kind: value.kind ?? 'unit',
        parentId: value.parentId ?? null,
        address: value.address ?? '',
        status: value.status ?? 'active',
        createdAt: new Date().toISOString(),
    }));
}

export function upsertBranch(input: Partial<Branch> & { name: string; code: string; organizationId: string }): Branch {
    return upsert<Branch>(KEYS.branches, seedBranches, input, (value) => ({
        id: crypto.randomUUID(),
        tenantId: getActiveTenantId(),
        organizationId: value.organizationId ?? '',
        code: value.code ?? '',
        name: value.name!,
        city: value.city ?? '',
        status: value.status ?? 'active',
        createdAt: new Date().toISOString(),
    }));
}

export function upsertDepartment(
    input: Partial<Department> & { name: string; code: string; organizationId: string },
): Department {
    return upsert<Department>(KEYS.departments, seedDepartments, input, (value) => ({
        id: crypto.randomUUID(),
        tenantId: getActiveTenantId(),
        organizationId: value.organizationId ?? '',
        code: value.code ?? '',
        name: value.name!,
        head: value.head ?? '',
        status: value.status ?? 'active',
        createdAt: new Date().toISOString(),
    }));
}

export function upsertDocumentType(input: Partial<DocumentType> & { name: string; code: string }): DocumentType {
    return upsert<DocumentType>(KEYS.documentTypes, seedDocumentTypes, input, (value) => ({
        id: crypto.randomUUID(),
        tenantId: getActiveTenantId(),
        code: value.code ?? '',
        name: value.name!,
        prefix: value.prefix ?? value.code ?? '',
        retentionYears: value.retentionYears ?? 5,
        requiresSignature: value.requiresSignature ?? true,
        classification: value.classification ?? 'internal',
        status: value.status ?? 'active',
        createdAt: new Date().toISOString(),
    }));
}

/* ------------------------------------------------------------------ */
/* Admins & users                                                      */
/* ------------------------------------------------------------------ */

export function upsertAdmin(input: Partial<Admin> & { name: string; email: string }): Admin {
    return upsert<Admin>(KEYS.admins, seedAdmins, input, (value) => ({
        id: crypto.randomUUID(),
        tenantId: getActiveTenantId(),
        name: value.name!,
        email: value.email!,
        title: value.title ?? '',
        role: value.role ?? 'viewer',
        organizationId: value.organizationId ?? scopedOrganizations()[0]?.id ?? '',
        departmentId: value.departmentId ?? null,
        branchId: value.branchId ?? null,
        status: 'invited',
        twoFactorEnabled: false,
        lastLoginAt: null,
        createdAt: new Date().toISOString(),
    }));
}

export function upsertUser(input: Partial<PortalUser> & { name: string; email: string }): PortalUser {
    return upsert<PortalUser>(KEYS.users, seedUsers, input, (value) => ({
        id: crypto.randomUUID(),
        tenantId: getActiveTenantId(),
        name: value.name!,
        email: value.email!,
        externalId: value.externalId ?? '',
        organizationId: value.organizationId ?? scopedOrganizations()[0]?.id ?? '',
        departmentId: value.departmentId ?? null,
        position: value.position ?? '',
        status: 'invited',
        lastLoginAt: null,
        createdAt: new Date().toISOString(),
    }));
}

/* ------------------------------------------------------------------ */
/* API keys & webhooks                                                 */
/* ------------------------------------------------------------------ */

export function createApiKey(input: { name: string; scopes: ApiKey['scopes']; createdBy: string }): ApiKey {
    const items = getApiKeys();
    const record: ApiKey = {
        id: crypto.randomUUID(),
        tenantId: getActiveTenantId(),
        name: input.name,
        prefix: `tds_live_${Math.random().toString(16).slice(2, 6)}`,
        scopes: input.scopes,
        createdBy: input.createdBy,
        lastUsedAt: null,
        status: 'active',
        createdAt: new Date().toISOString(),
    };
    items.push(record);
    write(KEYS.apiKeys, items);
    recordAudit({
        actor: input.createdBy,
        actorEmail: '—',
        action: 'apikey.created',
        entity: 'apikey',
        entityId: record.id,
        description: `Created API key ${record.name}`,
    });

    return record;
}

export function revokeApiKey(id: string, actor: string): boolean {
    const items = getApiKeys();
    const record = items.find((item) => item.id === id);

    if (!record) return false;

    record.status = 'revoked';
    write(KEYS.apiKeys, items);
    recordAudit({
        actor,
        actorEmail: '—',
        action: 'apikey.revoked',
        entity: 'apikey',
        entityId: record.id,
        description: `Revoked API key ${record.name}`,
    });

    return true;
}

export function createWebhook(input: { url: string; events: string[] }): Webhook {
    const items = getWebhooks();
    const record: Webhook = {
        id: crypto.randomUUID(),
        tenantId: getActiveTenantId(),
        url: input.url,
        events: input.events,
        status: 'active',
        createdAt: new Date().toISOString(),
    };
    items.push(record);
    write(KEYS.webhooks, items);

    return record;
}

/* ------------------------------------------------------------------ */
/* Reset                                                               */
/* ------------------------------------------------------------------ */

export function resetDemoData() {
    Object.values(KEYS).forEach((key) => window.localStorage.removeItem(key));
    initialized = false;
    ensureSeed();
    notify();
}
