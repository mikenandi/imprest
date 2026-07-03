# IMS API Specification (v3.2)

> **Regional context:** All examples use East Africa defaults. See `.agents/references/africa-context.md` for canonical tenant, currencies, and payment methods.

## API Base URLs

```
Super Admin API:   /api/v1/super-admin
Tenant API:        /api/v1/tenant      # Requires auth + X-Tenant-ID
Public API:        /api/v1/public      # Pre-authentication only
```

## Resolved Design Decisions

| Topic | Decision |
| ----- | -------- |
| **MFA** | Not in scope. Authentication is email + password + JWT only. |
| **Tenant routing** | **Subdomain-first:** `wako.ims.wako.africa` resolves tenant server-side. **Fallback:** `app.ims.wako.africa/login` with `tenantCode` in body or organization dropdown via `GET /api/v1/public/tenants/search`. |
| **Post-auth tenant scope** | JWT payload includes `tenant_id`. All `/api/v1/tenant/*` calls require `X-Tenant-ID` matching JWT `tenant_id`. |
| **Approval levels** | **Two levels only.** L1 = requester's supervisor (always). L2 = finance approver when amount > `level2Amount` (tenant setting). No L3. |
| **Session** | 60-minute sliding JWT expiration. 2-minute inactivity warning before forced logout. |
| **Organization status** | `pending_activation`, `pending_approval`, `active`, `suspended`, `read_only` |
| **Response envelope** | `{ "status": "success" \| "error", "data": {}, "message": "", "errors": [] }` |
| **Status format** | All enum values use `snake_case` in API JSON. |
| **Regional defaults** | Africa-first. Default currency `TZS`, timezone `Africa/Dar_es_Salaam`, phone E.164 (`+255…`). Mobile money primary for disbursements. See `africa-context.md`. |

## Authentication Headers

```http
Authorization: Bearer <jwt_token>
X-Tenant-ID: <tenant_uuid>     # Required for /api/v1/tenant/*; must match JWT tenant_id
X-Tenant-Subdomain: <slug>     # Optional on login; used when Host is app.ims.wako.africa
```

## Request Status Enum (Impress Requests)

`draft` → `submitted_pending_l1` → `pending_l2` → `approved` | `rejected` | `returned_for_revision` | `cancelled` → `disbursed` | `partial_disbursed` → `retirement_pending` → `fully_retired` | `overdue`

---

## SUPER ADMIN API ENDPOINTS

### 1. Authentication

#### Login Super Admin

```http
POST /api/v1/super-admin/auth/login
```

**Request Body:**

```json
{
  "email": "admin@ims.wako.africa",
  "password": "SecurePass123"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "fullName": "Super Admin",
      "email": "admin@ims.wako.africa",
      "lastLoginAt": "2026-06-25T10:30:00Z"
    }
  }
}
```

**Error Responses:**

```json
// 401 Unauthorized
{
  "status": "error",
  "message": "Invalid email or password"
}

// 423 Locked
{
  "status": "error",
  "message": "Account locked for 15 minutes due to multiple failed attempts"
}
```

---

#### Logout Super Admin

```http
POST /api/v1/super-admin/auth/logout
```

**Response (200 OK):**

```json
{
  "status": "success",
  "message": "Logged out successfully"
}
```

---

#### Forgot Password (Super Admin)

```http
POST /api/v1/super-admin/auth/forgot-password
```

**Request Body:**

```json
{
  "email": "admin@ims.wako.africa"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "message": "Password reset link sent to your email"
}
```

---

### 2. Organization Management

#### Register New Organization

```http
POST /api/v1/super-admin/organizations
```

**Request Body:**

```json
{
  "organizationName": "Wako Logistics Ltd",
  "registrationNumber": "BRN-2024-008921",
  "industryType": "Logistics",
  "country": "Tanzania",
  "timezone": "Africa/Dar_es_Salaam",
  "contactEmail": "admin@wakologistics.co.tz",
  "contactPhone": "+255712345678",
  "physicalAddress": "Sam Nujoma Road, Mikocheni, Dar es Salaam",
  "logo": "base64_encoded_image", // Optional
  "taxCertificate": "base64_encoded_pdf" // Optional
}
```

**Response (201 Created):**

```json
{
  "status": "success",
  "data": {
    "tenantId": "550e8400-e29b-41d4-a716-446655440000",
    "tenantCode": "TEN-00001",
    "organizationName": "Wako Logistics Ltd",
    "status": "pending_activation",
    "createdAt": "2026-06-25T10:30:00Z"
  }
}
```

**Error Responses:**

```json
// 400 Bad Request
{
  "status": "error",
  "message": "Registration number already exists",
  "errors": [
    {
      "field": "registrationNumber",
      "message": "Organization with this registration number already exists"
    }
  ]
}

// 400 Bad Request
{
  "status": "error",
  "message": "Validation failed",
  "errors": [
    {
      "field": "organizationName",
      "message": "Organization name is required"
    },
    {
      "field": "contactEmail",
      "message": "Invalid email format"
    }
  ]
}
```

---

#### List All Organizations

```http
GET /api/v1/super-admin/organizations?page=1&limit=20&status=active&search=Wako Logistics
```

**Query Parameters:**
| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| page | integer | Page number | 1 |
| limit | integer | Items per page | 20 |
| status | string | Filter by status | All |
| search | string | Search by name/code | - |

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "organizations": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "tenantCode": "TEN-00001",
        "organizationName": "Wako Logistics Ltd",
        "industryType": "Technology",
        "country": "Tanzania",
        "contactEmail": "admin@wakologistics.co.tz",
        "contactPhone": "+255712345678",
        "subscriptionPlan": "Enterprise",
        "subscriptionEndDate": "2026-12-31",
        "status": "active",
        "totalUsers": 45,
        "totalRequests": 127,
        "storageUsed": "2.5 GB",
        "createdAt": "2026-01-15T08:00:00Z"
      }
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 20,
      "totalPages": 3
    }
  }
}
```

---

#### Get Organization Details

```http
GET /api/v1/super-admin/organizations/:tenantId
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "tenantCode": "TEN-00001",
    "organizationName": "Wako Logistics Ltd",
    "registrationNumber": "BRN-2024-008921",
    "industryType": "Logistics",
    "country": "Tanzania",
    "timezone": "Africa/Dar_es_Salaam",
    "contactEmail": "admin@wakologistics.co.tz",
    "contactPhone": "+255712345678",
    "physicalAddress": "Sam Nujoma Road, Mikocheni, Dar es Salaam",
    "logoUrl": "https://storage.ims.wako.africa/tenants/TEN-00001/logo.png",
    "taxCertificateUrl": "https://storage.ims.wako.africa/tenants/TEN-00001/tax.pdf",
    "subscriptionPlan": "Enterprise",
    "subscriptionStartDate": "2026-01-01",
    "subscriptionEndDate": "2026-12-31",
    "billingCycle": "Annual",
    "storageUsed": 2684354560,
    "storageLimit": 10737418240,
    "maxUsers": 100,
    "status": "active",
    "suspensionReason": null,
    "createdAt": "2026-01-15T08:00:00Z",
    "activatedAt": "2026-01-15T10:30:00Z",
    "stats": {
      "totalUsers": 45,
      "totalRequests": 127,
      "totalDisbursed": 875000.5,
      "pendingRetirements": 12,
      "overdueRetirements": 3
    }
  }
}
```

---

#### Activate Organization

```http
PUT /api/v1/super-admin/organizations/:tenantId/activate
```

**Request Body:**

```json
{
  "activationReason": "All documents verified and payment received"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "tenantId": "550e8400-e29b-41d4-a716-446655440000",
    "status": "active",
    "activatedAt": "2026-06-25T10:30:00Z"
  }
}
```

---

#### Suspend Organization

```http
PUT /api/v1/super-admin/organizations/:tenantId/suspend
```

**Request Body:**

```json
{
  "suspensionReason": "Payment overdue for 30 days"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "tenantId": "550e8400-e29b-41d4-a716-446655440000",
    "status": "suspended",
    "suspensionReason": "Payment overdue for 30 days",
    "suspendedAt": "2026-06-25T10:30:00Z"
  }
}
```

---

#### Reactivate Organization

```http
PUT /api/v1/super-admin/organizations/:tenantId/reactivate
```

**Request Body:**

```json
{
  "reactivationReason": "Payment received, reactivating account"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "tenantId": "550e8400-e29b-41d4-a716-446655440000",
    "status": "active",
    "reactivatedAt": "2026-06-25T10:30:00Z"
  }
}
```

---

### 3. Organization Admin Onboarding

#### Add Organization Admin

```http
POST /api/v1/super-admin/organizations/:tenantId/admins
```

**Request Body:**

```json
{
  "fullName": "John Mwangi",
  "email": "john.mwangi@wakologistics.co.tz",
  "phone": "+255712987654",
  "isPrimary": true
}
```

**Response (201 Created):**

```json
{
  "status": "success",
  "data": {
    "userId": "660e8400-e29b-41d4-a716-446655440000",
    "fullName": "John Mwangi",
    "email": "john.mwangi@wakologistics.co.tz",
    "temporaryPassword": "Temp@2026!abc",
    "isPrimary": true,
    "welcomeEmailSent": true,
    "passwordExpiresAt": "2026-06-28T10:30:00Z"
  }
}
```

**Error Responses:**

```json
// 400 Bad Request
{
  "status": "error",
  "message": "User with this email already exists in this organization",
  "errors": [
    {
      "field": "email",
      "message": "john.mwangi@wakologistics.co.tz is already registered"
    }
  ]
}

// 404 Not Found
{
  "status": "error",
  "message": "Organization not found"
}
```

---

#### List Organization Admins

```http
GET /api/v1/super-admin/organizations/:tenantId/admins
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "admins": [
      {
        "userId": "660e8400-e29b-41d4-a716-446655440000",
        "fullName": "John Mwangi",
        "email": "john.mwangi@wakologistics.co.tz",
        "phone": "+255712987654",
        "isPrimary": true,
        "status": "active",
        "lastLoginAt": "2026-06-24T14:30:00Z",
        "createdAt": "2026-01-15T10:30:00Z"
      }
    ]
  }
}
```

---

#### Remove Organization Admin

```http
DELETE /api/v1/super-admin/organizations/:tenantId/admins/:userId
```

**Response (200 OK):**

```json
{
  "status": "success",
  "message": "Organization admin removed successfully",
  "data": {
    "userId": "660e8400-e29b-41d4-a716-446655440000",
    "removedAt": "2026-06-25T10:30:00Z"
  }
}
```

**Error Response:**

```json
// 400 Bad Request
{
  "status": "error",
  "message": "Cannot remove the last primary admin. Please assign another primary admin first."
}
```

---

### 4. Subscription Management

#### Update Subscription Plan

```http
PUT /api/v1/super-admin/organizations/:tenantId/subscription
```

**Request Body:**

```json
{
  "plan": "Enterprise",
  "startDate": "2026-07-01",
  "endDate": "2027-06-30",
  "billingCycle": "Annual",
  "changeReason": "Upgrading to Enterprise plan"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "tenantId": "550e8400-e29b-41d4-a716-446655440000",
    "subscriptionPlan": "Enterprise",
    "subscriptionStartDate": "2026-07-01",
    "subscriptionEndDate": "2027-06-30",
    "billingCycle": "Annual",
    "updatedAt": "2026-06-25T10:30:00Z"
  }
}
```

---

#### Get Subscription History

```http
GET /api/v1/super-admin/organizations/:tenantId/subscription/history
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "history": [
      {
        "id": "770e8400-e29b-41d4-a716-446655440000",
        "oldPlan": "Standard",
        "newPlan": "Enterprise",
        "oldEndDate": "2026-12-31",
        "newEndDate": "2027-06-30",
        "changeReason": "Upgrading to Enterprise plan",
        "changedBy": "Super Admin",
        "changedAt": "2026-06-25T10:30:00Z"
      },
      {
        "id": "880e8400-e29b-41d4-a716-446655440000",
        "oldPlan": "Basic",
        "newPlan": "Standard",
        "changeReason": "Initial setup",
        "changedBy": "Super Admin",
        "changedAt": "2026-01-15T10:30:00Z"
      }
    ]
  }
}
```

---

### 5. Super Admin Dashboard

#### Get Dashboard Metrics

```http
GET /api/v1/super-admin/dashboard
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "summary": {
      "totalOrganizations": 45,
      "activeOrganizations": 42,
      "suspendedOrganizations": 3,
      "totalUsers": 1250,
      "totalRequests": 8750,
      "totalDisbursed": 5420000.5,
      "totalStorageUsed": "120.5 GB"
    },
    "trends": {
      "newOrganizationsThisMonth": 5,
      "growthRate": 12.5,
      "activeUsersThisMonth": 890,
      "requestsThisMonth": 450
    },
    "topOrganizations": [
      {
        "organizationName": "Wako Logistics Ltd",
        "users": 45,
        "requests": 127,
        "disbursed": 875000.5
      }
    ],
    "subscriptionDistribution": {
      "Basic": 20,
      "Standard": 15,
      "Enterprise": 10
    },
    "storageWarnings": [
      {
        "organizationName": "Beta Industries",
        "storageUsed": "9.2 GB",
        "storageLimit": "10 GB",
        "usagePercentage": 92
      }
    ]
  }
}
```

---

### 6. Global Audit

#### Get Global Audit Logs

```http
GET /api/v1/super-admin/audit?tenantId=550e8400...&dateFrom=2026-01-01&dateTo=2026-06-25&actionType=ACTIVATE&page=1&limit=20
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| tenantId | UUID | Filter by specific tenant |
| dateFrom | date | Start date |
| dateTo | date | End date |
| actionType | string | Filter by action type |
| page | integer | Page number |
| limit | integer | Items per page |

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "logs": [
      {
        "id": "990e8400-e29b-41d4-a716-446655440000",
        "tenantId": "550e8400-e29b-41d4-a716-446655440000",
        "organizationName": "Wako Logistics Ltd",
        "actionType": "ACTIVATE",
        "actionDescription": "Organization activated by Super Admin",
        "performedBy": "Super Admin (admin@ims.wako.africa)",
        "ipAddress": "192.168.1.100",
        "metadata": {
          "activationReason": "All documents verified"
        },
        "createdAt": "2026-06-25T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 150,
      "page": 1,
      "limit": 20,
      "totalPages": 8
    }
  }
}
```

---

### 7. Storage Management

#### Get Storage Usage Details

```http
GET /api/v1/super-admin/organizations/:tenantId/storage
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "tenantId": "550e8400-e29b-41d4-a716-446655440000",
    "organizationName": "Wako Logistics Ltd",
    "storageUsed": 2684354560,
    "storageLimit": 10737418240,
    "usagePercentage": 25,
    "breakdown": {
      "attachments": 1500000000,
      "logos": 50000000,
      "reports": 25000000,
      "other": 1100000000
    },
    "files": {
      "totalFiles": 250,
      "largestFile": "audit_report_2025.pdf (25 MB)",
      "oldestFile": "invoice_2023.pdf (2 MB)"
    }
  }
}
```

---

## PUBLIC API ENDPOINTS (Pre-Authentication)

### Tenant Resolution

#### Lookup Tenant by Subdomain

```http
GET /api/v1/public/tenants/by-subdomain/:subdomain
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "tenantId": "550e8400-e29b-41d4-a716-446655440000",
    "tenantCode": "TEN-00001",
    "organizationName": "Wako Logistics Ltd",
    "logoUrl": "https://storage.ims.wako.africa/tenants/TEN-00001/logo.png",
    "subdomain": "wako"
  }
}
```

---

#### Search Tenants (Login Dropdown)

```http
GET /api/v1/public/tenants/search?q=wako&limit=10
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "tenants": [
      {
        "tenantId": "550e8400-e29b-41d4-a716-446655440000",
        "tenantCode": "TEN-00001",
        "organizationName": "Wako Logistics Ltd",
        "logoUrl": "https://storage.ims.wako.africa/tenants/TEN-00001/logo.png"
      }
    ]
  }
}
```

---

### Tenant Authentication

#### Login (Tenant User)

```http
POST /api/v1/public/auth/login
```

Resolve tenant by one of:

1. **Subdomain** — request to `wako.ims.wako.africa` (tenant inferred from Host), or
2. **`tenantCode`** in body when using shared login `app.ims.wako.africa`, or
3. **`X-Tenant-Subdomain`** header on shared login.

**Request Body:**

```json
{
  "email": "john.mwangi@wakologistics.co.tz",
  "password": "SecurePass123",
  "tenantCode": "TEN-00001"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 3600,
    "user": {
      "id": "660e8400-e29b-41d4-a716-446655440000",
      "fullName": "John Mwangi",
      "email": "john.mwangi@wakologistics.co.tz",
      "employeeId": "EMP-001",
      "role": "Organization Admin",
      "department": "Operations"
    },
    "tenant": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "tenantCode": "TEN-00001",
      "name": "Wako Logistics Ltd",
      "status": "active",
      "logoUrl": "https://storage.ims.wako.africa/tenants/TEN-00001/logo.png"
    }
  }
}
```

**Error (403 Forbidden) — subscription read-only:**

```json
{
  "status": "error",
  "message": "Your organization's subscription has expired. Read-only access only.",
  "data": {
    "tenantStatus": "read_only"
  }
}
```

---

#### Refresh Token

```http
POST /api/v1/public/auth/refresh
```

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

#### Logout (Tenant User)

```http
POST /api/v1/tenant/auth/logout
```

**Headers:** `Authorization`, `X-Tenant-ID`

---

#### Forgot Password

```http
POST /api/v1/public/auth/forgot-password
```

**Request Body:**

```json
{
  "email": "john.mwangi@wakologistics.co.tz",
  "tenantCode": "TEN-00001"
}
```

---

#### Verify OTP & Reset Password

```http
POST /api/v1/public/auth/reset-password
```

**Request Body:**

```json
{
  "email": "john.mwangi@wakologistics.co.tz",
  "tenantCode": "TEN-00001",
  "otp": "123456",
  "newPassword": "NewSecurePass123!"
}
```

---

## TENANT API ENDPOINTS (Authenticated)

### Tenant Settings

#### Get Tenant Settings

```http
GET /api/v1/tenant/settings
```

**Headers:**

```
Authorization: Bearer <token>
X-Tenant-ID: 550e8400-e29b-41d4-a716-446655440000
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "settings": {
      "level2Amount": 1000000,
      "retirementPeriodDays": 14,
      "currency": "TZS",
      "dateFormat": "DD/MM/YYYY",
      "timezone": "Africa/Dar_es_Salaam",
      "budgetHardStopPercent": 5
    },
    "customization": {
      "primaryColor": "#2563EB",
      "secondaryColor": "#7C3AED",
      "logoUrl": "https://storage.ims.wako.africa/tenants/TEN-00001/logo.png"
    }
  }
}
```

---

#### Update Tenant Settings

```http
PUT /api/v1/tenant/settings
```

**Headers:**

```
Authorization: Bearer <token>
X-Tenant-ID: 550e8400-e29b-41d4-a716-446655440000
```

**Request Body:**

```json
{
  "settings": {
    "level2Amount": 2000000,
    "retirementPeriodDays": 21,
    "currency": "TZS",
    "dateFormat": "DD/MM/YYYY",
    "budgetHardStopPercent": 5
  },
  "customization": {
    "primaryColor": "#2563EB",
    "secondaryColor": "#7C3AED"
  }
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "updated": true,
    "settings": {
      "level2Amount": 2000,
      "retirementPeriodDays": 21,
      "currency": "TZS",
      "dateFormat": "DD/MM/YYYY",
      "budgetHardStopPercent": 5
    }
  }
}
```

---

### Organization Self-Registration

```http
POST /api/v1/public/organizations/register
```

**Request Body:**

```json
{
  "organizationName": "Kampala Agri Co-op",
  "registrationNumber": "BRN-UG-2024-004512",
  "industryType": "Agriculture",
  "country": "Uganda",
  "timezone": "Africa/Kampala",
  "contactEmail": "info@kampalaagri.co.ug",
  "contactPhone": "+256712345678",
  "physicalAddress": "Plot 12, Nakawa Industrial Area, Kampala",
  "companySize": "50-100",
  "adminName": "Grace Nakato",
  "adminEmail": "grace.nakato@kampalaagri.co.ug",
  "adminPhone": "+256712987654"
}
```

**Response (201 Created):**

```json
{
  "status": "success",
  "message": "Registration request submitted. You will receive an email once approved.",
  "data": {
    "tenantId": "770e8400-e29b-41d4-a716-446655440000",
    "organizationName": "Kampala Agri Co-op",
    "status": "pending_approval",
    "estimatedProcessingTime": "2-3 business days"
  }
}
```

---

# PART 2: EPIC 1 — USER AUTHENTICATION & ACCESS CONTROL

All endpoints require `Authorization` + `X-Tenant-ID` unless noted.

### Roles

```http
GET    /api/v1/tenant/roles
POST   /api/v1/tenant/roles
GET    /api/v1/tenant/roles/:roleId
PUT    /api/v1/tenant/roles/:roleId
DELETE /api/v1/tenant/roles/:roleId
PUT    /api/v1/tenant/roles/:roleId/permissions
```

**Create Role — Request:**

```json
{
  "name": "Finance Officer",
  "description": "Handles disbursements and retirements"
}
```

**Permissions matrix — Request (`PUT /roles/:roleId/permissions`):**

```json
{
  "permissions": [
    { "module": "requests", "create": true, "read": true, "update": false, "delete": false, "approve": false },
    { "module": "disbursements", "create": true, "read": true, "update": true, "delete": false, "approve": true }
  ]
}
```

### Users

```http
GET    /api/v1/tenant/users?page=1&limit=20&status=active&departmentId=
POST   /api/v1/tenant/users
GET    /api/v1/tenant/users/:userId
PUT    /api/v1/tenant/users/:userId
PUT    /api/v1/tenant/users/:userId/status
PUT    /api/v1/tenant/users/:userId/supervisor
```

**Create User — Request:**

```json
{
  "employeeId": "EMP-002",
  "fullName": "Amina Hassan",
  "email": "amina.hassan@wakologistics.co.tz",
  "departmentId": "880e8400-e29b-41d4-a716-446655440000",
  "supervisorId": "660e8400-e29b-41d4-a716-446655440000",
  "roleId": "990e8400-e29b-41d4-a716-446655440000"
}
```

**Update Status — Request:**

```json
{
  "status": "inactive",
  "reason": "Employee on extended leave"
}
```

**Response includes:** `temporaryPassword` and `welcomeEmailSent` on create (same pattern as org admin onboarding).

---

# PART 3: EPIC 2 — ORGANIZATION STRUCTURE

### Departments

```http
GET    /api/v1/tenant/departments
POST   /api/v1/tenant/departments
GET    /api/v1/tenant/departments/:departmentId
PUT    /api/v1/tenant/departments/:departmentId
PUT    /api/v1/tenant/departments/:departmentId/status
```

**Create Department — Request:**

```json
{
  "name": "Human Resources",
  "code": "HR-01",
  "location": "Floor 3, West Wing",
  "headUserId": "660e8400-e29b-41d4-a716-446655440000"
}
```

**Status values:** `active`, `inactive`

### Cost Centers

```http
GET    /api/v1/tenant/cost-centers?search=&departmentId=&status=
POST   /api/v1/tenant/cost-centers
GET    /api/v1/tenant/cost-centers/:costCenterId
PUT    /api/v1/tenant/cost-centers/:costCenterId
PUT    /api/v1/tenant/cost-centers/:costCenterId/status
```

**Create Cost Center — Request:**

```json
{
  "code": "CC-001",
  "name": "Marketing Campaign 2026",
  "departmentId": "880e8400-e29b-41d4-a716-446655440000",
  "annualBudgetCeiling": 250000,
  "isDefaultForDepartment": false
}
```

**Status values:** `active`, `closed`

### Organization Hierarchy

```http
GET    /api/v1/tenant/organization/hierarchy
```

Returns tree of users with `supervisorId` links for org chart UI.

---

# PART 4: EPIC 3 — IMPRESS REQUEST CREATION

### Requests

```http
GET    /api/v1/tenant/requests?status=draft&page=1&limit=20
POST   /api/v1/tenant/requests
GET    /api/v1/tenant/requests/:requestId
PUT    /api/v1/tenant/requests/:requestId
POST   /api/v1/tenant/requests/:requestId/submit
POST   /api/v1/tenant/requests/:requestId/cancel
GET    /api/v1/tenant/requests/:requestId/history
```

**Create / Update Draft — Request:**

```json
{
  "purpose": "Field team transport and supplies",
  "estimatedAmount": 12500000,
  "costCenterId": "aa0e8400-e29b-41d4-a716-446655440000",
  "requiredDate": "2026-07-15"
}
```

**Submit — Request (optional CEO/admin override for budget hard stop):**

```json
{
  "budgetOverride": false,
  "overrideReason": null
}
```

**Submit — Response (success):**

```json
{
  "status": "success",
  "data": {
    "requestNumber": "REQ-2026-001",
    "status": "submitted_pending_l1",
    "currentApprovalLevel": 1
  }
}
```

**Submit — Error (hard stop):**

```json
{
  "status": "error",
  "message": "Budget exhausted. Request cannot be submitted.",
  "data": {
    "code": "budget_hard_stop",
    "remainingBudget": 0,
    "requestedAmount": 10000
  }
}
```

**Cancel — Request:**

```json
{
  "reason": "No longer needed"
}
```

### Request Documents

```http
POST   /api/v1/tenant/requests/:requestId/documents   # multipart/form-data
GET    /api/v1/tenant/requests/:requestId/documents
DELETE /api/v1/tenant/requests/:requestId/documents/:documentId
GET    /api/v1/tenant/requests/:requestId/documents/:documentId/preview
```

**Upload constraints:** PDF, JPG, PNG; max 10 MB per file; max 5 files per request. Files stored at `tenant_{tenant_id}/requests/{request_id}/`.

---

# PART 5: EPIC 4 — MULTI-LEVEL APPROVAL WORKFLOW

Two levels only: **L1** = supervisor; **L2** = when `estimatedAmount > level2Amount` (tenant setting).

### Pending Approvals

```http
GET    /api/v1/tenant/approvals/pending?level=1&page=1&limit=20
```

### Approval Actions

```http
POST   /api/v1/tenant/approvals/:requestId/approve
POST   /api/v1/tenant/approvals/:requestId/reject
POST   /api/v1/tenant/approvals/:requestId/return
POST   /api/v1/tenant/approvals/bulk
```

**Approve — Request:**

```json
{
  "comment": "Approved for Q3 team event"
}
```

**Reject / Return — Request:**

```json
{
  "reason": "Budget already exhausted for this quarter"
}
```

**Bulk Approve — Request:**

```json
{
  "requestIds": [
    "bb0e8400-e29b-41d4-a716-446655440000",
    "cc0e8400-e29b-41d4-a716-446655440000"
  ],
  "comment": "Routine approvals"
}
```

**Approve — Response (L1 → L2):**

```json
{
  "status": "success",
  "data": {
    "requestId": "bb0e8400-e29b-41d4-a716-446655440000",
    "status": "pending_l2",
    "approvedBy": "660e8400-e29b-41d4-a716-446655440000",
    "onBehalfOf": null
  }
}
```

### Workflow Rules (optional matrix beyond default L1/L2)

```http
GET    /api/v1/tenant/workflow/rules
POST   /api/v1/tenant/workflow/rules
PUT    /api/v1/tenant/workflow/rules/:ruleId
PUT    /api/v1/tenant/workflow/rules/:ruleId/status
```

**Rule — Request:**

```json
{
  "name": "IT high value",
  "departmentId": "880e8400-e29b-41d4-a716-446655440000",
  "minAmount": 0,
  "maxAmount": 50000,
  "level2ApproverUserId": "dd0e8400-e29b-41d4-a716-446655440000",
  "priority": 2,
  "isActive": true
}
```

Rules apply to **new** requests only; in-flight requests keep their original routing.

### Approval Delegation

```http
GET    /api/v1/tenant/approvals/delegations
POST   /api/v1/tenant/approvals/delegations
PUT    /api/v1/tenant/approvals/delegations/:delegationId/cancel
```

**Create Delegation — Request:**

```json
{
  "delegateUserId": "ee0e8400-e29b-41d4-a716-446655440000",
  "startDate": "2026-07-01",
  "endDate": "2026-07-14"
}
```

---

# PART 6: EPIC 5 — BUDGET MANAGEMENT

### Annual Budgets

```http
GET    /api/v1/tenant/budgets?fiscalYear=2026&costCenterId=
POST   /api/v1/tenant/budgets
GET    /api/v1/tenant/budgets/:budgetId
PUT    /api/v1/tenant/budgets/:budgetId
POST   /api/v1/tenant/budgets/:budgetId/submit-for-approval
POST   /api/v1/tenant/budgets/:budgetId/approve
```

**Create Budget — Request:**

```json
{
  "costCenterId": "aa0e8400-e29b-41d4-a716-446655440000",
  "fiscalYear": 2026,
  "totalAllocated": 500000,
  "quarterlySplit": {
    "q1": 125000,
    "q2": 125000,
    "q3": 125000,
    "q4": 125000
  }
}
```

**Budget status:** `draft`, `pending_approval`, `active`, `closed`

### Budget Reallocation

```http
POST   /api/v1/tenant/budgets/reallocations
POST   /api/v1/tenant/budgets/reallocations/:reallocationId/authorize
```

**Reallocation — Request:**

```json
{
  "sourceCostCenterId": "aa0e8400-e29b-41d4-a716-446655440000",
  "targetCostCenterId": "bb0e8400-e29b-41d4-a716-446655440000",
  "amount": 25000,
  "reason": "Q3 marketing push"
}
```

Requires **two** finance-user authorizations (`authorize` called twice by different users).

### Budget Utilization Dashboard

```http
GET    /api/v1/tenant/budgets/utilization?departmentId=&costCenterId=&fiscalYear=2026
```

**Response:**

```json
{
  "status": "success",
  "data": {
    "allocated": 500000,
    "spent": 180000,
    "encumbered": 45000,
    "remaining": 325000,
    "utilizationPercent": 45,
    "monthlyTrend": [
      { "month": "2026-01", "spent": 15000, "encumbered": 5000 }
    ]
  }
}
```

### Budget Check (used at request submit)

```http
POST   /api/v1/tenant/budgets/check
```

**Request:**

```json
{
  "costCenterId": "aa0e8400-e29b-41d4-a716-446655440000",
  "amount": 5000
}
```

---

# PART 7: EPIC 6 — DISBURSEMENT MANAGEMENT

```http
GET    /api/v1/tenant/disbursements?status=pending&employeeId=&from=&to=&search=
POST   /api/v1/tenant/disbursements
GET    /api/v1/tenant/disbursements/:disbursementId
GET    /api/v1/tenant/disbursements/export?format=csv
```

**Create Disbursement — Request:**

```json
{
  "requestId": "bb0e8400-e29b-41d4-a716-446655440000",
  "amount": 5000,
  "paymentMethod": "mpesa",
  "referenceNumber": "QGH7X2K9LP",
  "disbursedAt": "2026-06-25"
}
```

**Payment methods:** `mpesa`, `airtel_money`, `tigo_pesa`, `mtn_momo`, `bank_transfer`, `cash`, `cheque`

**Response:**

```json
{
  "status": "success",
  "data": {
    "disbursementId": "ff0e8400-e29b-41d4-a716-446655440000",
    "voucherId": "TEN-00001-IMS-DIS-2026-001",
    "amount": 5000,
    "requestStatus": "disbursed",
    "remainingPending": 0
  }
}
```

Partial disbursement: `requestStatus` = `partial_disbursed`, `remainingPending` > 0. Total disbursed cannot exceed approved amount.

---

# PART 8: EPIC 7 — IMPRESS RETIREMENT

```http
GET    /api/v1/tenant/retirements?status=retirement_pending&overdue=true
POST   /api/v1/tenant/retirements
GET    /api/v1/tenant/retirements/:retirementId
POST   /api/v1/tenant/retirements/:retirementId/submit
POST   /api/v1/tenant/retirements/:retirementId/review
POST   /api/v1/tenant/retirements/:retirementId/confirm-refund
```

**Create / Update Retirement — Request:**

```json
{
  "requestId": "bb0e8400-e29b-41d4-a716-446655440000",
  "lineItems": [
    {
      "date": "2026-06-20",
      "vendor": "Dar Express Services",
      "description": "Inter-city delivery for field team",
      "amount": 3200000
    }
  ],
  "employeeRefundConfirmed": false
}
```

System auto-calculates: `unspentBalance = totalDisbursed - sum(approved line items)`. If `unspentBalance > 0`, flags `refundDue: true`.

### Retirement Line Item Documents

```http
POST   /api/v1/tenant/retirements/:retirementId/line-items/:lineItemId/documents
```

### Finance Review

**Review — Request:**

```json
{
  "action": "approve",
  "lineItemReviews": [
    { "lineItemId": "gg0e8400-e29b-41d4-a716-446655440000", "status": "approved" },
    { "lineItemId": "hh0e8400-e29b-41d4-a716-446655440000", "status": "rejected", "reason": "Missing receipt" }
  ],
  "comment": "Approved except one line item"
}
```

**Actions:** `approve`, `request_clarification`, `reject`

**Confirm Refund — Request (finance closes refund loop):**

```json
{
  "refundDate": "2026-06-28",
  "refundAmount": 1800000,
  "notes": "Cash returned to cashier"
}
```

On full approval: request status → `fully_retired`.

### Overdue Retirements

Background job flags requests where `disbursedAt + retirementPeriodDays < today` and no retirement submitted → request status `overdue`. Weekly report via Epic 8 (deferred) or `GET /api/v1/tenant/retirements?overdue=true`.

---

## Gherkin Reference

Behavior scenarios (Given-When-Then) live in `.agents/references/gherkin.md`. Regional defaults and example tenant live in `.agents/references/africa-context.md`. API contracts in this file are the implementation source of truth.

