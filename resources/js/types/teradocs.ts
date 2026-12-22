export interface SharedProps {
    name: string;
    status?: string | null;
}

/* ------------------------------------------------------------------ */
/* Tenancy & identity                                                  */
/* ------------------------------------------------------------------ */

export interface Tenant {
    id: string;
    name: string;
    slug: string;
    type: 'government' | 'education' | 'enterprise';
    domain: string;
    plan: 'standard' | 'professional' | 'enterprise';
    status: 'active' | 'suspended';
    createdAt: string;
}

export type HashAlgorithm = 'SHA-256' | 'SHA-384' | 'SHA-512';

export interface TenantSettings {
    tenantId: string;
    hashAlgorithm: HashAlgorithm;
    requireSignature: boolean;
    enforceTwoFactor: boolean;
    defaultRetentionYears: number;
    allowPublicPortal: boolean;
    portalHeadline: string;
    allowUserSelfVerify: boolean;
    allowUserUpload: boolean;
}

/* ------------------------------------------------------------------ */
/* Admin RBAC (staff who operate the registry)                          */
/* ------------------------------------------------------------------ */

export type RoleKey = 'owner' | 'admin' | 'signer' | 'operator' | 'auditor' | 'viewer';

export interface Role {
    key: RoleKey;
    name: string;
    description: string;
    permissions: Permission[];
}

export type Permission =
    | 'documents.read'
    | 'documents.create'
    | 'documents.submit'
    | 'documents.sign'
    | 'documents.publish'
    | 'documents.revoke'
    | 'requests.manage'
    | 'masterdata.manage'
    | 'admins.manage'
    | 'users.manage'
    | 'roles.manage'
    | 'apikeys.manage'
    | 'reports.view'
    | 'audit.view'
    | 'settings.manage';

/** Dashboard operator — a staff member of the institution. */
export interface Admin {
    id: string;
    tenantId: string;
    name: string;
    email: string;
    title: string;
    role: RoleKey;
    organizationId: string;
    departmentId: string | null;
    branchId: string | null;
    status: 'active' | 'invited' | 'suspended';
    twoFactorEnabled: boolean;
    lastLoginAt: string | null;
    createdAt: string;
}

/**
 * End user — a member of an organization (employee, staff, student) who owns
 * documents and can request, verify, and hold documents issued to them.
 */
export interface PortalUser {
    id: string;
    tenantId: string;
    name: string;
    email: string;
    externalId: string;
    organizationId: string;
    departmentId: string | null;
    position: string;
    status: 'active' | 'invited' | 'suspended';
    lastLoginAt: string | null;
    createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Master data                                                         */
/* ------------------------------------------------------------------ */

export interface Organization {
    id: string;
    tenantId: string;
    code: string;
    name: string;
    kind: 'government' | 'school' | 'company' | 'unit';
    parentId: string | null;
    address: string;
    status: 'active' | 'inactive';
    createdAt: string;
}

export interface Branch {
    id: string;
    tenantId: string;
    organizationId: string;
    code: string;
    name: string;
    city: string;
    status: 'active' | 'inactive';
    createdAt: string;
}

export interface Department {
    id: string;
    tenantId: string;
    organizationId: string;
    code: string;
    name: string;
    head: string;
    status: 'active' | 'inactive';
    createdAt: string;
}

export interface DocumentType {
    id: string;
    tenantId: string;
    code: string;
    name: string;
    prefix: string;
    retentionYears: number;
    requiresSignature: boolean;
    classification: 'public' | 'internal' | 'confidential' | 'secret';
    status: 'active' | 'inactive';
    createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

export type DocumentStatus = 'draft' | 'pending_review' | 'pending_signature' | 'published' | 'revoked' | 'expired';

export type VerifyResult = 'valid' | 'revoked' | 'expired' | 'not_found';

export interface DocumentVersion {
    id: string;
    version: number;
    hash: string;
    note: string;
    createdBy: string;
    createdAt: string;
}

export interface DocumentSignature {
    signedBy: string;
    role: string;
    signedAt: string;
    certificate: string;
}

export interface DocumentRecord {
    id: string;
    tenantId: string;
    reference: string;
    number: string;
    title: string;
    documentTypeId: string;
    organizationId: string;
    departmentId: string | null;
    branchId: string | null;
    classification: DocumentType['classification'];
    retentionYears: number;
    algorithm: HashAlgorithm;
    hash: string;
    versions: DocumentVersion[];
    signatures: DocumentSignature[];
    status: DocumentStatus;
    issuedAt: string;
    validUntil: string | null;
    createdBy: string;
    /** Portal user this document belongs to, when issued to a member. */
    holderId: string | null;
    registeredAt: string;
    publishedAt: string | null;
    revokedAt: string | null;
    revokedBy: string | null;
    revokeReason: string | null;
}

export interface VerifyOutcome {
    result: VerifyResult;
    hash: string;
    algorithm: HashAlgorithm;
    document?: DocumentRecord;
    organization?: Organization;
    documentType?: DocumentType;
}

export interface CheckHistoryEntry {
    id: string;
    userId: string | null;
    fileName: string;
    hash: string;
    algorithm: HashAlgorithm;
    result: VerifyResult;
    reference: string | null;
    checkedAt: string;
}

/* ------------------------------------------------------------------ */
/* Requests & notifications (user-facing workflow)                     */
/* ------------------------------------------------------------------ */

export type RequestStatus = 'pending' | 'in_progress' | 'fulfilled' | 'rejected';

export interface DocumentRequest {
    id: string;
    tenantId: string;
    requesterId: string;
    requesterName: string;
    organizationId: string;
    documentTypeId: string;
    purpose: string;
    status: RequestStatus;
    assignedTo: string | null;
    note: string;
    createdAt: string;
    updatedAt: string;
    fulfilledDocumentId: string | null;
}

export type NotificationKind = 'document' | 'request' | 'system' | 'verification';

export interface Notification {
    id: string;
    tenantId: string;
    userId: string;
    kind: NotificationKind;
    title: string;
    body: string;
    read: boolean;
    createdAt: string;
}

/* ------------------------------------------------------------------ */
/* API keys & integrations                                             */
/* ------------------------------------------------------------------ */

export interface ApiKey {
    id: string;
    tenantId: string;
    name: string;
    prefix: string;
    scopes: ('documents.read' | 'documents.write' | 'verify')[];
    createdBy: string;
    lastUsedAt: string | null;
    status: 'active' | 'revoked';
    createdAt: string;
}

export interface Webhook {
    id: string;
    tenantId: string;
    url: string;
    events: string[];
    status: 'active' | 'paused';
    createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Auditing                                                            */
/* ------------------------------------------------------------------ */

export type AuditAction =
    | 'auth.login'
    | 'auth.logout'
    | 'auth.2fa'
    | 'document.created'
    | 'document.updated'
    | 'document.submitted'
    | 'document.signed'
    | 'document.published'
    | 'document.revoked'
    | 'document.verified'
    | 'request.created'
    | 'request.fulfilled'
    | 'request.rejected'
    | 'masterdata.created'
    | 'masterdata.updated'
    | 'admin.invited'
    | 'user.invited'
    | 'role.assigned'
    | 'apikey.created'
    | 'apikey.revoked'
    | 'settings.updated';

export interface AuditEntry {
    id: string;
    tenantId: string;
    actor: string;
    actorEmail: string;
    action: AuditAction;
    entity: string;
    entityId: string;
    description: string;
    ip: string;
    at: string;
}
