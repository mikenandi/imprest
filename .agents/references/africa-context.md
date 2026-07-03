# IMS — Africa Regional Context

Single source of truth for examples, defaults, and localization across all agent specs.  
When updating PRD, API, or Gherkin files, **use values from this document**.

Referenced by: `AGENTS.md`, `.agents/PRD/imprest.prd.md`, `.agents/references/backend.md`, `.agents/references/gherkin.md`

---

## Primary market

IMS is built for **African organizations** — NGOs, corporates, government agencies, and SMEs managing **impress (petty cash / float) funds** across East, West, and Southern Africa.

**Launch focus:** East Africa (Tanzania, Kenya, Uganda). Design for multi-country from day one.

---

## Canonical example tenant

Use this org consistently in all specs and seed data:

| Field | Value |
| ----- | ----- |
| Organization | **Wako Logistics Ltd** |
| Tenant code | `TEN-00001` |
| Subdomain | `wako` |
| Country | Tanzania |
| Timezone | `Africa/Dar_es_Salaam` |
| Currency | `TZS` |
| Contact email | `admin@wakologistics.co.tz` |
| Contact phone | `+255712345678` |
| Address | Sam Nujoma Road, Mikocheni, Dar es Salaam |
| Registration no. | `BRN-2024-008921` (Business Reg. No.) |

**Second example tenant (Kenya):**

| Field | Value |
| ----- | ----- |
| Organization | **Nairobi Tech Solutions Ltd** |
| Tenant code | `TEN-00002` |
| Subdomain | `nairobitech` |
| Country | Kenya |
| Timezone | `Africa/Nairobi` |
| Currency | `KES` |
| Contact phone | `+254712345678` |

---

## Domains & URLs

| Purpose | Example |
| ------- | ------- |
| Super Admin | `admin.ims.wako.africa` |
| Shared tenant login | `app.ims.wako.africa/login` |
| Tenant subdomain | `wako.ims.wako.africa` |
| File storage CDN | `storage.ims.wako.africa` |
| Super Admin email | `admin@ims.wako.africa` |

---

## Supported currencies

Tenant selects one default currency at onboarding. System stores amounts as **decimal** with currency code (ISO 4217).

| Code | Country / region | Notes |
| ---- | ---------------- | ----- |
| `TZS` | Tanzania | **Default** for examples |
| `KES` | Kenya | |
| `UGX` | Uganda | No decimals in UI display |
| `NGN` | Nigeria | |
| `GHS` | Ghana | |
| `ZAR` | South Africa | |
| `RWF` | Rwanda | |
| `USD` | Multi-country NGOs | Optional for donor reporting |

**Display:** Use locale-aware formatting (`1,500,000 TZS`, `KES 250,000`). Never hardcode `$` in UI copy.

---

## Default tenant settings (Africa)

```json
{
  "currency": "TZS",
  "level2Amount": 1000000,
  "retirementPeriodDays": 14,
  "dateFormat": "DD/MM/YYYY",
  "timezone": "Africa/Dar_es_Salaam",
  "budgetHardStopPercent": 5
}
```

**Threshold guidance:** `level2Amount` of **TZS 1,000,000** (~USD 400) is a sensible East Africa default; each tenant configures their own.

---

## Payment methods (disbursement)

List **mobile money first** — primary disbursement channel in Africa.

| API value | Label | Countries |
| --------- | ----- | --------- |
| `mpesa` | M-Pesa | Kenya, Tanzania (M-Pesa TZ) |
| `airtel_money` | Airtel Money | TZ, KE, UG, NG, etc. |
| `tigo_pesa` | Tigo Pesa / Mixx by Yas | Tanzania |
| `mtn_momo` | MTN MoMo | Uganda, Ghana, Nigeria, etc. |
| `bank_transfer` | Bank transfer | All |
| `cash` | Cash | All |
| `cheque` | Cheque | All |

Disbursement records should store: `paymentMethod`, `referenceNumber` (M-Pesa code / bank ref), `provider` (optional), `phoneNumber` (for mobile money).

---

## Phone numbers

- Store in **E.164**: `+255712345678` (no spaces in API)
- Display in UI with spacing: `+255 712 345 678`
- Validate country code against tenant's `country` when possible
- **OTP / SMS:** Primary password recovery channel where email is unreliable; support SMS OTP alongside email

---

## People & naming (examples)

Use East African names in docs and tests:

| Role | Example name | Email |
| ---- | ------------ | ----- |
| Super Admin | Admin User | `admin@ims.wako.africa` |
| Org Admin | John Mwangi | `john.mwangi@wakologistics.co.tz` |
| Finance Officer | Sarah Komba | `sarah.komba@wakologistics.co.tz` |
| Employee / requester | Amina Hassan | `amina.hassan@wakologistics.co.tz` |
| Supervisor | Michael Chen → **Michael Otieno** | `michael.otieno@wakologistics.co.tz` |

---

## Amount examples (replace USD in specs)

| Old (USD) | Africa equivalent |
| --------- | ----------------- |
| $500 | TZS 1,250,000 |
| $1,000 | TZS 2,500,000 |
| $5,000 | TZS 12,500,000 |
| $10,000 | TZS 25,000,000 |

Use **TZS** in Tanzania examples and **KES** in Kenya examples.

---

## Compliance & documents

| Document | Notes |
| -------- | ----- |
| Tax certificate | TRA Tax Clearance (TZ), KRA PIN cert (KE), URA (UG) |
| Company registration | Business Registration Number, not US "REG-XXXXX" format only |
| Receipts | PDF/JPG photos of paper receipts common; mobile money SMS screenshots acceptable where configured |

---

## Notifications

- **Email** — secondary for many field staff
- **SMS** — OTP, approval alerts, retirement reminders (Africa-first)
- **In-app** — primary for office-based finance teams
- **WhatsApp** — future integration (Epic 8+); not in MVP

---

## Fiscal year

Default **calendar year (Jan–Dec)** unless tenant sets **July–June** (common for NGOs and government). Budget module must support tenant-configurable fiscal year start month.

---

## Spec file cross-reference

| File | Purpose |
| ---- | ------- |
| `.agents/PRD/imprest.prd.md` | Product requirements (v3.1+) |
| `.agents/references/backend.md` | REST API contracts (v3.1+) |
| `.agents/references/gherkin.md` | BDD acceptance scenarios |
| `.agents/references/africa-context.md` | **This file** — regional defaults |
| `AGENTS.md` | AI agent coding guide |
