# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

**Impress Management System (IMS)** — multi-tenant impress fund management for **African organizations** (launch: East Africa). All product/API examples use `.agents/references/africa-context.md` as the shared reference.

---

## Workshop Context

This is an exercise for the Agentic Engineering Workshop. The task is to create a reusable Claude Code skill that automates part of your workflow (see `TASK.md`).

### Branch Rules

- **Base branch**: `exercise-3`
- You may create new branches from these
- **Never** commit or push to `main`

---

## Tech Stack

### Backend (`backend/`)

| Technology | Version     | Purpose                        |
| ---------- | ----------- | ------------------------------ |
| Node.js    | ES Modules  | Runtime with native ESM        |
| NestJS     | v10         | Framework                      |
| PostgreSQL | 15+         | Primary Database               |
| Prisma     | v7          | ORM with multiple schema files |
| TypeScript | Strict mode | Type safety                    |

### Frontend (`frontend/`)

| Technology     | Version     | Purpose                        |
| -------------- | ----------- | ------------------------------ |
| Next.js        | 15          | React framework                |
| React          | 19          | UI framework                   |
| Tailwind CSS   | v4          | Utility-first styling          |
| Radix UI       | 1.1.16      | Headless accessible components |
| TanStack Query | v5          | Server state management        |
| Lucide React   | -           | Icons                          |
| TypeScript     | Strict mode | Type safety                    |

---

## Commands

### Docker & Database

```bash
# Start PostgreSQL with Docker Compose
docker-compose up -d

# Stop database
docker-compose down

# Reset database (removes all data)
docker-compose down -v
docker-compose up -d
```

### Backend (from `backend/` directory)

```bash
pnpm install              # Install dependencies
pnpm dev                  # Start dev server (port 3001)
pnpm build                # Type check and build
pnpm start                # Start production server
pnpm run lint             # Run ESLint
pnpm test                 # Run tests
pnpm test:watch           # Run tests in watch mode
pnpm test:cov             # Run tests with coverage

# Prisma
pnpm prisma generate      # Generate Prisma client
pnpm prisma migrate dev   # Create and apply migration
pnpm prisma migrate deploy # Apply migrations in production
pnpm prisma studio        # Open Prisma Studio
```

### Frontend (from `frontend/` directory)

```bash
pnpm install              # Install dependencies
pnpm dev                  # Start dev server (port 3000)
pnpm build                # Build for production
pnpm start                # Start production server
pnpm run lint             # Run ESLint
```

---

## Architecture

### Project Structure

```
impress-management-system/
├── docker-compose.yml           # PostgreSQL container
├── backend/                     # NestJS Backend (port 3001)
│   ├── src/
│   │   ├── app.module.ts        # Root module
│   │   ├── main.ts              # Application entry
│   │   ├── auth/                # Auth module (authentication, guards, strategies)
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── auth-token.service.ts
│   │   │   ├── decorators/      # @GetUser(), @Admin(), @SuperAdmin()
│   │   │   ├── dto/             # signin.dto, signup.dto, etc.
│   │   │   ├── guard/           # JwtGuard, AdminGuard, SuperAdminGuard
│   │   │   └── stratergy/       # JwtStrategy
│   │   ├── common/              # Shared utilities (global)
│   │   │   ├── constants/       # App config, roles, response messages
│   │   │   ├── core/            # Core modules (Prisma, Mailer, BullMQ, SMS)
│   │   │   │   ├── prisma/      # PrismaModule, PrismaService
│   │   │   │   ├── mailer/      # Email service with templates
│   │   │   │   ├── bullmq/      # Queue service
│   │   │   │   └── sms/         # SMS service
│   │   │   ├── exception-handlers/ # Global exception filters
│   │   │   ├── interceptor/     # Response logging, Prisma context
│   │   │   ├── middleware/      # Request logging, Prisma context
│   │   │   ├── search-query-dto/ # Reusable search DTO
│   │   │   ├── types/           # API response types, interfaces
│   │   │   └── utils/           # Pagination, error handling, response formatters
│   │   └── modules/             # Feature modules (created per domain)
│   │       ├── users/           # Users module
│   │       ├── tenant/          # Tenant management
│   │       ├── departments/     # Department management
│   │       ├── cost-centers/    # Cost center management
│   │       ├── requests/        # Impress requests
│   │       ├── approvals/       # Approval workflows
│   │       ├── budgets/         # Budget management
│   │       ├── disbursements/   # Disbursements
│   │       ├── retirements/     # Retirements
│   │       ├── notifications/   # Notifications
│   │       ├── reports/         # Reports & analytics
│   │       └── audit/           # Audit logs
│   ├── prisma/
│   │   ├── schema/              # Multiple schema files
│   │   │   ├── schema.prisma    # Base schema (imports all others)
│   │   │   ├── users.prisma     # User models
│   │   │   ├── tenant.prisma    # Tenant models
│   │   │   ├── organization.prisma # Departments, cost centers
│   │   │   ├── requests.prisma  # Impress requests
│   │   │   ├── approvals.prisma # Approval workflows
│   │   │   ├── budgets.prisma   # Budgets
│   │   │   ├── disbursements.prisma # Disbursements
│   │   │   ├── retirements.prisma # Retirements
│   │   │   ├── notifications.prisma # Notifications
│   │   │   └── auditlogs.prisma # Audit logs
│   │   ├── migrations/          # Database migrations
│   │   └── seeder/              # Seed scripts
│   ├── prisma.config.ts         # Prisma configuration
│   ├── nest-cli.json
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                    # Next.js Frontend (port 3000)
│   ├── app/                     # Next.js App Router
│   │   ├── (auth)/              # Auth routes (login, register, etc.)
│   │   ├── (dashboard)/         # Dashboard routes
│   │   ├── (admin)/             # Admin routes
│   │   ├── api/                 # API routes (backend proxy)
│   │   ├── layout.tsx           # Root layout
│   │   ├── page.tsx             # Home page
│   │   └── globals.css          # Global styles
│   ├── components/              # React components
│   ├── lib/                     # Utilities, API client, hooks
│   ├── public/                  # Static assets
│   ├── package.json
│   └── tsconfig.json
│
├── .env.example
└── README.md
```

### Data Flow

1. **Prisma Schema** (`backend/prisma/schema/`) - Define database models
2. **Module** (`backend/src/modules/`) - Feature-based module with controller + service
3. **DTO** (`dto/`) - Define request/response shapes with validation
4. **Service** - Business logic and database operations (Prisma calls)
5. **Controller** - Handle requests, call services, return responses
6. **Frontend API Client** (`frontend/lib/api/`) - Fetch wrappers with typed responses
7. **UI** (`frontend/app/`) - React components with React Query

### Module Structure Pattern

```
modules/{feature}/
├── {feature}.module.ts
├── {feature}.controller.ts
├── {feature}.service.ts
├── dto/
│   ├── create-{feature}.dto.ts
│   ├── update-{feature}.dto.ts
│   └── search-{feature}.dto.ts
└── {feature}.types.ts (optional)
```

---

## Code Style & Patterns

### TypeScript

- **Strict mode enabled** - No `any`, no implicit `null`
- **Use `type` imports** - `import type { User } from '@prisma/client'`
- **Interfaces for objects** - `interface CreateUserDto { ... }`
- **Union types for enums** - Use Prisma enums when available

### Backend Patterns (NestJS)

**Service Pattern:**

```typescript
@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto, postedById: string) {
    this.logger.log("Creating new product");

    try {
      // 1. Validate existence of related entities
      const category = await this.prisma.productCategory.findUnique({
        where: { id: createProductDto.categoryId },
      });

      if (!category) {
        throw new NotFoundException(
          `Category with ID ${createProductDto.categoryId} not found`,
        );
      }

      // 2. Create with Prisma
      const product = await this.prisma.product.create({
        data: {
          name: createProductDto.name,
          categoryId: createProductDto.categoryId,
          // ... rest of data
        },
        include: {
          category: true,
          vendor: true,
        },
      });

      // 3. Return formatted response
      return createdResponse({
        data: product,
        message: "Product created successfully",
      });
    } catch (error) {
      this.logger.error(`Create product failed → ${(error as Error).message}`);
      handleAppError(error, "Failed to create product");
    }
  }
}
```

**Search Pattern:**

```typescript
async search(searchQueryDto: SearchQueryDto) {
  this.logger.log(`Searching with query: ${JSON.stringify(searchQueryDto)}`);

  try {
    const where: Prisma.ProductWhereInput = { deletedAt: null };

    // Build search conditions
    if (searchQueryDto.search) {
      where.OR = [
        { name: { contains: searchQueryDto.search, mode: 'insensitive' } },
        { description: { contains: searchQueryDto.search, mode: 'insensitive' } },
      ];
    }

    if (searchQueryDto.from || searchQueryDto.to) {
      where.createdAt = {};
      if (searchQueryDto.from) where.createdAt.gte = new Date(searchQueryDto.from);
      if (searchQueryDto.to) where.createdAt.lte = new Date(searchQueryDto.to);
    }

    const total = await this.prisma.product.count({ where });
    const { take, meta, skip } = getPaginationParamsUtil({
      total,
      page: searchQueryDto.page,
      perPage: searchQueryDto.perPage,
    });

    const products = await this.prisma.product.findMany({
      where,
      include: { /* relations */ },
      take,
      skip,
      orderBy: { createdAt: searchQueryDto.orderBy },
    });

    return successResponse({ data: products, meta });
  } catch (error) {
    handleAppError(error, 'Failed to search products');
  }
}
```

**Response Utilities:**

```typescript
// Use these from common/utils/response.ts
return createdResponse({ data, message });
return successResponse({ data, message, meta });
```

**Error Handling:**

```typescript
// Use common exception handlers
import { handleAppError } from "src/common/utils/handle-app-errors.utils";

try {
  // ... code
} catch (error) {
  handleAppError(error, "User-friendly error message");
}
```

### Frontend Patterns (Next.js)

- **App Router**: Use Next.js 15 App Router with server components
- **Client Components**: Use `'use client'` directive for interactive components
- **API Calls**: Create typed API client functions in `lib/api/`
- **Forms**: Use React Hook Form with Zod validation
- **Styling**: Tailwind CSS with `cn()` utility for class composition

---

## Prisma Configuration

### Multiple Schema Files

All schema files are in `backend/prisma/schema/`. The main `schema.prisma` imports all others:

```prisma
// prisma/schema/schema.prisma
generator client {
  provider = "prisma-client-js"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### Example Schema File

```prisma
// prisma/schema/tenant.prisma
model User {
    id        String    @id @default(uuid())
    createdAt DateTime  @default(now()) @map("created_at")
    updatedAt DateTime  @updatedAt @map("updated_at")
    deletedAt DateTime? @map("deleted_at")

    fullName        String            @map("full_name")
    dateOfBirth     DateTime?         @map("date_of_birth")
    gender          GenderEnum?
    countryCode     String            @default("255") @map("country_code")
    phone           String            @unique
    email           String?           @unique
    status          AccountStatusEnum @default(active)
    emailVerifiedAt DateTime?         @map("email_verified_at")
    passwordHash    String?           @map("password_hash")

    regionId String? @map("region_id")
    region   Region? @relation(fields: [regionId], references: [id], onDelete: SetNull)

    districtId String?   @map("district_id")
    district   District? @relation(fields: [districtId], references: [id], onDelete: SetNull)

    roleId String @map("role_id")
    role   Role   @relation(fields: [roleId], references: [id], onDelete: Cascade)

    orders             Order[]
    loans              Loan[]
    transactions       Transaction[]
    notificationTokens NotificationToken[]
    otpLogins          OtpLogin[]
    loginActivities    LoginActivity[]
    products           Product[]
    notifications      Notification[]

    @@index([email], name: "idx_user_email")
    @@index([phone], name: "idx_user_phone")
    @@map("users")
}

model Role {
    id        String   @id @default(uuid())
    createdAt DateTime @default(now()) @map("created_at")
    updatedAt DateTime @updatedAt @map("updated_at")

    name        String  @unique
    description String?
    isSystem    Boolean @default(false) @map("is_system")
    priority    Int     @default(0)

    users User[]

    @@index([priority])
    @@map("roles")
}

model LoginActivity {
    id        String   @id @default(uuid())
    createdAt DateTime @default(now()) @map("created_at")

    userId    String? @map("user_id")
    ipAddress String  @map("ip_address")
    userAgent String  @map("user_agent")

    // message String

    status LoginStatusEnum

    user User? @relation(fields: [userId], references: [id])

    @@map("login_activities")
}

model OtpLogin {
    id        String   @id @default(cuid())
    createdAt DateTime @default(now()) @map("created_at")

    userId String @unique
    user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

    otpHash      String?   @map("otp_hash")
    otpExpiresAt DateTime? @map("otp_expires_at")

    @@map("otp_logins")
}

enum AccountStatusEnum {
    active
    inactive
}

enum LoginStatusEnum {
    success
    failure
}

enum GenderEnum {
    male
    female
}

```

### Prisma Service

```typescript
// src/common/core/prisma/prisma.service.ts
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    super({
      log:
        process.env.NODE_ENV === "development"
          ? ["query", "info", "warn", "error"]
          : ["error"],
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

---

## Docker Configuration

### docker-compose.yml

```yaml
version: "3.8"

services:
  postgres:
    image: postgres:15-alpine
    container_name: impress-postgres
    environment:
      POSTGRES_USER: impress_user
      POSTGRES_PASSWORD: impress_password
      POSTGRES_DB: impress_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U impress_user"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped

volumes:
  postgres_data:
```

---

## Environment Variables

### Backend `.env`

```env
# Server
NODE_ENV=development
PORT=3001

# Database
DATABASE_URL=postgresql://impress_user:impress_password@localhost:5432/impress_db

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRY=3600

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# File Storage
STORAGE_PROVIDER=local
FILE_UPLOADS_DESTINATION=./uploads
SERVE_STATIC_ROOT=/uploads

# Super Admin
SUPER_ADMIN_EMAIL=admin@ims.wako.africa
SUPER_ADMIN_PASSWORD=SecurePass123!

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_APP_NAME=Impress Management System
```

---

## Testing Strategy

### Backend Tests

- **Location**: `backend/test/` or alongside modules (`*.spec.ts`)
- **Framework**: Jest with `@nestjs/testing`
- **Isolation**: Mock Prisma service or use test database
- **Pattern**: `describe` blocks by feature, `it` blocks for specific cases

### Validation Checks

Run these before committing:

```bash
# Backend
cd backend && pnpm build && pnpm lint && pnpm test

# Frontend
cd frontend && pnpm build && pnpm lint
```

**All checks must pass with zero errors.**

---

## On-Demand Context

Read these before implementing features. **Start with `africa-context.md`** — all specs share the same example tenant, currencies, and payment methods.

| Topic | File |
| ----- | ---- |
| **Africa regional defaults** | `.agents/references/africa-context.md` |
| Product requirements (PRD v3.2) | `.agents/PRD/imprest.prd.md` |
| REST API contracts (v3.2) | `.agents/references/backend.md` |
| BDD / Gherkin scenarios | `.agents/references/gherkin.md` |

### Africa-first implementation notes

- **Default currency:** `TZS` (tenant-configurable: KES, UGX, NGN, GHS, ZAR)
- **Default timezone:** `Africa/Dar_es_Salaam`
- **Phone numbers:** E.164 (`+255712345678`); validate per country
- **Disbursements:** Mobile money first (`mpesa`, `airtel_money`, `tigo_pesa`, `mtn_momo`)
- **OTP:** Support SMS alongside email for password reset
- **Example tenant:** Wako Logistics Ltd — `TEN-00001`, subdomain `wako`, `admin@wakologistics.co.tz`
- **Domains in examples:** `admin.ims.wako.africa`, `app.ims.wako.africa`, `wako.ims.wako.africa`

---

## Common Patterns

### Creating a New Feature Module

1. **Create module directory** in `backend/src/modules/{feature}/`
2. **Create Prisma schema** in `backend/prisma/schema/{feature}.prisma`
3. **Generate migration**: `pnpm prisma migrate dev --name add_{feature}`
4. **Create DTOs** in `dto/` folder
5. **Create Service** with CRUD operations
6. **Create Controller** with route handlers
7. **Register module** in `app.module.ts`
8. **Create frontend API client** in `frontend/lib/api/{feature}.ts`
9. **Create UI components** in `frontend/components/{feature}/`

### Error Response Format

```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "timestamp": "2026-06-26T10:30:00Z"
}
```

### Success Response Format

```json
{
  "status": "success",
  "data": {
    /* response data */
  },
  "message": "Operation successful",
  "meta": {
    /* pagination meta */
  }
}
```

---

**Last Updated:** 2026-06-26

**Maintained by:** The Impress Team
