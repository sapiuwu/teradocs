# Teradocs

Enterprise document authenticity platform. Government offices, schools, and
companies register the digital fingerprint (hash) of official documents; members
and third parties then verify any copy in seconds, backed by a full audit trail.

Teradocs never stores the document itself. Only its **hash**, computed in the
browser, is stored and matched.

## Table of Contents

- [Product Model: Two Portals](#product-model-two-portals)
- [Access Rules](#access-rules)
- [Core Concepts](#core-concepts)
- [Admin Portal](#admin-portal)
- [Member Portal](#member-portal)
- [Public Verification](#public-verification)
- [Document Lifecycle](#document-lifecycle)
- [Roles & Permissions (RBAC)](#roles--permissions-rbac)
- [Hash Algorithm](#hash-algorithm)
- [Data Model](#data-model)
- [Verification Result States](#verification-result-states)
- [Security & Compliance](#security--compliance)
- [Tech Stack](#tech-stack)
- [Running the Project](#running-the-project)
- [Demo Accounts](#demo-accounts)
- [Directory Structure](#directory-structure)
- [Roadmap (Backend)](#roadmap-backend)

## Product Model: Two Portals

Teradocs separates the people who **operate** the registry from the people who
**own** the documents.

| Portal             | Who                 | Purpose                                                          |
| ------------------ | ------------------- | ---------------------------------------------------------------- |
| **Admin** `/admin` | Staff of the office | Register, review, sign, publish, and revoke documents; manage master data, admins, roles, requests, integrations. |
| **Member** `/portal` | Employees, students, staff | Request documents, hold their own documents, verify copies, receive notifications. |

`/` is a marketing **landing page**. Verification is **not** available to the
anonymous public on the main site — you sign in, then verify.

## Access Rules

| Route            | Access                                                        |
| ---------------- | ------------------------------------------------------------- |
| `/`              | Anyone (landing page)                                          |
| `/verify/{slug}` | Anyone, only if the institution enables its public portal      |
| `/admin/**`      | Registered, active **admins** of a workspace (email + password + 2FA) |
| `/portal/**`     | Registered, active **members** (email + password)              |

- Signing in requires an email that exists in the correct directory (admins vs
  members), an `active` status, and the correct password.
- Unregistered emails and inactive accounts are rejected.
- The session is re-validated on every admin/portal page, so a revoked account
  loses access immediately.

## Core Concepts

| Concept        | Description                                                             |
| -------------- | ---------------------------------------------------------------------- |
| Tenant         | An institution, with fully isolated data and users.                     |
| Organization   | A structural unit (directorate, faculty, subsidiary), hierarchical.    |
| Branch         | A physical location under an organization.                             |
| Department     | A working unit inside an organization.                                  |
| Document Type  | A category (`SK`, `Ijazah`) with prefix, classification, retention.    |
| Document       | A registered record: number, fingerprint, lifecycle, holder.           |
| Admin          | Staff who operate the registry (role-based).                           |
| Member (User)  | A person who owns documents and can request/verify.                    |
| Request        | A member's request for a document, fulfilled by an admin.              |
| Fingerprint    | The hash of the file, computed in the browser.                         |
| API Key        | A scoped key for external systems (HRIS, ERP, academic).               |

## Admin Portal

| Module                  | What it does                                                                 |
| ----------------------- | ---------------------------------------------------------------------------- |
| **Dashboard**           | KPIs, 6-month chart, status distribution, recent activity.                   |
| **Documents**           | Registry with search/filter, detail drawer, and lifecycle actions.           |
| **Requests**            | Handle member requests: start, fulfil, or reject with a note.                |
| **Organizations & branches** | Master data: organizations, branches, and departments.                 |
| **Document types**      | Prefix, classification, retention, signature requirement.                    |
| **Admins & Roles**      | Register staff, assign roles, inspect the permission matrix.                 |
| **Portal users**        | Manage members (with member IDs such as NIP/NIM/employee #).                 |
| **API & webhooks**      | Create scoped API keys, register webhooks, view the REST API reference.      |
| **Analytics**           | Documents by organization/type/status + verification counts, CSV export.     |
| **Audit trail**         | Immutable, filterable log of every event, CSV export.                        |
| **Compliance**          | Retention schedule, missing signatures, expiring documents, CSV export.      |
| **Settings**            | Hash algorithm, retention, signature/2FA policy, public portal toggle.       |

## Member Portal

| Module                 | What it does                                                            |
| ---------------------- | ----------------------------------------------------------------------- |
| **Dashboard**          | Personal KPIs, recent documents, requests, notifications.               |
| **My documents**       | Vault of documents issued to the member, with fingerprints + verify code.|
| **Verify a document**  | Drop a received copy, hash it locally, match against the registry; history saved per account. |
| **My requests**        | Submit a request (type + purpose) and track its status.                 |
| **Document catalog**   | Browse published documents the member may see.                          |
| **Notifications**      | Updates about documents and requests, mark-read support.                |
| **Profile**            | Membership details and activity summary.                                |

Every member action that touches a document (issuance, publishing, revocation)
raises a notification, and every verification is stored in that member's history.

## Public Verification

`/verify/{slug}` — a branded, per-institution portal for anyone to verify a
document without logging in (when enabled). It hashes with that tenant's
algorithm and searches only that tenant's documents. Passing `?hash=` pre-fills
the expected fingerprint.

Members can share a **verification code** and **verification link** for any of
their documents from **My documents**.

## Document Lifecycle

```
draft ──▶ pending_review ──▶ pending_signature ──▶ published ──▶ revoked
  ▲             │                   │                                │
  └─────────────┘                   └────────────────────────────────┘
          (send back)                        (expired → revoked)
```

| Status              | Meaning                                          |
| ------------------- | ------------------------------------------------ |
| `draft`             | Created, not yet submitted.                      |
| `pending_review`    | Submitted for internal review.                   |
| `pending_signature` | Approved, awaiting a signature.                  |
| `published`         | Live — verifies as **valid**.                    |
| `revoked`           | Withdrawn — verifies as **revoked**.             |
| `expired`           | Past validity — verifies as **expired**.         |

## Roles & Permissions (RBAC)

| Role       | Summary                                                          |
| ---------- | ---------------------------------------------------------------- |
| `owner`    | Full control, including admins, roles, and settings.             |
| `admin`    | Documents, requests, master data, admins, users, integrations.   |
| `signer`   | Reviews and signs documents; can revoke.                         |
| `operator` | Registers documents and handles requests.                        |
| `auditor`  | Read-only: documents, analytics, audit.                          |
| `viewer`   | Can only view documents.                                         |

Permissions include `documents.*`, `requests.manage`, `masterdata.manage`,
`admins.manage`, `users.manage`, `roles.manage`, `apikeys.manage`,
`reports.view`, `audit.view`, and `settings.manage`.

## Hash Algorithm

Each tenant sets exactly one algorithm in Settings, applied consistently to all
registrations and verifications:

| Algorithm | Digest length |
| --------- | ------------- |
| SHA-256   | 64 hex chars  |
| SHA-384   | 96 hex chars  |
| SHA-512   | 128 hex chars |

Every fingerprint label in the UI reflects the actual algorithm — never a
hardcoded value.

## Data Model

```
Tenant 1───* Organization 1───* Branch
   │                │
   │                └───* Department
   │
   ├───* Admin  ─(role)──▶ Role ──* Permission
   ├───* PortalUser ──* DocumentRequest ──▶ Document
   ├───* DocumentType
   ├───* Document 1───* DocumentVersion
   │              ├───* DocumentSignature
   │              └───(holder)──▶ PortalUser
   ├───* Notification
   └───* ApiKey / Webhook
AuditEntry (per tenant)
```

## Verification Result States

| Result      | Condition                         | Recipient sees                     |
| ----------- | --------------------------------- | ---------------------------------- |
| `valid`     | Found and `published`             | Full provenance + signatures       |
| `revoked`   | Found and `revoked`               | Warning + revocation reason        |
| `expired`   | Found and past `valid_until`      | Expired notice                     |
| `not_found` | No matching fingerprint           | "Not in registry" warning          |

## Security & Compliance

- **Client-side hashing** — documents never leave the device.
- **Server as source of truth** — a client hash is untrusted until matched.
- **Separate admin & member directories** — no cross-access.
- **2FA** — admin sign-in requires password + second factor.
- **RBAC** — least-privilege roles enforced in UI and (in the backend roadmap) on the server.
- **Immutable audit** — append-only trail with actor, action, entity, IP, time.
- **Retention** — per document type; records persist even after revocation.
- **Integrations** — scoped API keys and signed webhooks.

## Tech Stack

- **Backend** — Laravel for Go.
- **Frontend** — Inertia v3 + React 19 + TypeScript + Tailwind CSS v4.
- **Hashing** — Web Crypto API (SHA-256/384/512).
- **Database** — PostgreSQL (production); the demo persists to browser storage.

## Running the Project

```bash
# Backend + frontend + queue
npm run dev

# Build frontend assets
npm run build

# Migrations & tests
laravel migrate
go test ./...
```

Open the Go server at `http://localhost:8000` (see `APP_URL`). Port `5173` is
the Vite asset server — open `8000`.

## Demo Accounts

Password for all accounts: **`teradocs`**. Admin sign-in also asks for any 6
digits as the 2FA code.

**Admins** (`/admin/login`)

| Email                              | Tenant                | Role     |
| ---------------------------------- | --------------------- | -------- |
| `rani.prasetyo@kemenkes.go.id`     | Kementerian Kesehatan | Owner    |
| `hadi.nugroho@kemenkes.go.id`      | Kementerian Kesehatan | Operator |
| `dewi.kartika@kemenkes.go.id`      | Kementerian Kesehatan | Signer   |
| `siti.halimah@ui.ac.id`            | Universitas Indonesia | Owner    |
| `dedi.kusuma@ui.ac.id`             | Universitas Indonesia | Admin    |
| `maya.anggraini@nusantara-energi.co.id` | PT Nusantara Energi | Owner |
| `rudi.wibowo@nusantara-energi.co.id`    | PT Nusantara Energi | Signer |

**Members** (`/portal/login`)

| Email                                        | Tenant                |
| -------------------------------------------- | --------------------- |
| `fajar.nugraha@student.ui.ac.id`             | Universitas Indonesia |
| `bella.anjani@student.ui.ac.id`              | Universitas Indonesia |
| `bagas.prakoso@kemenkes.go.id`               | Kementerian Kesehatan |
| `andi.pratama@nusantara-energi.co.id`        | PT Nusantara Energi   |

Reset the dataset from **Admin → Settings → Danger zone**.

## Directory Structure

```
handlers/           # landing, admin, portal, verify
routes/             # web.go, api.go
resources/js/
  pages/            # Landing, Admin/*, Portal/*
  layouts/          # AdminLayout, UserLayout, PublicLayout
  components/       # Brand, Button, Card, FileDrop, HashMono, VerifyLink, ...
  lib/              # store, seed, roles, session, hash, hooks
  types/            # shared domain types
tests/feature/      # HTTP feature tests for every page
```

## Roadmap (Backend)

The current build is a complete, working frontend persisted to browser storage
so the whole enterprise flow is explorable. Production means replacing
`resources/js/lib/store.ts` with real API calls plus:

1. Models & migrations for tenants, organizations, branches, departments,
   document types, admins, users, roles, documents, versions, signatures,
   requests, notifications, api keys, webhooks, and audit entries.
2. Resource handlers for each module under `handlers/`.
3. Session/2FA authentication and server-side RBAC policies.
4. Rate-limited API endpoints and webhook dispatch.

---

Teradocs: enterprise proof of authenticity — an institution registers a
fingerprint once, and everyone can prove a copy is genuine.
