# Cleanfirst CRM

A full-stack CRM built for Cleanfirst Restoration — water, fire, mold, and storm damage restoration company.

## Features

- **Dashboard** — Active job counts, revenue MTD, job pipeline by status, recent activity feed
- **Jobs** — Full job lifecycle tracking: New → Dispatched → Assessment → Mitigation → Monitoring → Restoration → Complete
- **Contacts** — Leads, customers, insurers, and referral sources
- **Insurance Claims** — Claim number, adjuster contact, coverage and deductible tracking
- **Schedule** — Active jobs organized by assigned technician
- **Reports** — Revenue, job counts, type breakdown, top customers
- **Activity Log** — Calls, notes, visits, emails, and status changes on every job and contact

## Tech Stack

- **Next.js 14** (App Router, Server Components, Server Actions)
- **Prisma** + **SQLite** — zero-config local database
- **Tailwind CSS** — utility-first styling
- **TypeScript** — fully typed

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and configure (default SQLite requires no changes)
cp .env.example .env

# 3. Create database schema
npm run db:push

# 4. Seed with sample data
npm run db:seed

# 5. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Job Status Pipeline

| Status | Description |
|---|---|
| New | Just received, not yet assigned |
| Dispatched | Crew en route |
| Assessment | On-site evaluation in progress |
| Mitigation | Active water extraction / fire cleanup |
| Monitoring | Drying/monitoring equipment running |
| Restoration | Rebuild / finish work phase |
| Complete | Job finished, invoice sent |
| Cancelled | Cancelled |

## Job Types

Water Damage · Fire & Smoke · Mold Remediation · Biohazard/Trauma · Storm Damage · General Cleaning
