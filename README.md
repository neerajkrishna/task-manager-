# Task Manager Dashboard

A full-stack task management dashboard with role-based access control (RBAC). Built with Next.js 14, PostgreSQL, Prisma, and NextAuth.js.

## Features

- **Role-based access control** — three roles with strict data isolation
- **Task management** — create, view, and edit tasks
- **Status tracking** — TODO, In Progress, Blocked, Done
- **Priority levels** — Low, Medium, High, Critical
- **Department isolation** — Operations and Finance teams see only their own tasks
- **Admin panel** — full cross-department visibility and user overview

## Roles

| Role | Can See | Can Edit |
|------|---------|----------|
| **Operations** | Operations tasks only | Operations tasks only |
| **Finance** | Finance tasks only | Finance tasks only |
| **Admin** | All tasks (all departments) | All tasks (all departments) |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend + Backend | Next.js 14 (App Router, TypeScript) |
| Database | PostgreSQL |
| ORM | Prisma 5 |
| Authentication | NextAuth.js v4 (JWT sessions) |
| Styling | Tailwind CSS |
| Validation | Zod |

## Prerequisites

Before you begin, make sure you have the following installed:

- [Node.js](https://nodejs.org/) v18 or higher
- [Docker](https://www.docker.com/) (for running PostgreSQL)
- npm v9 or higher

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd task-manager-
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start PostgreSQL with Docker

```bash
docker run --name task-dashboard-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=task_dashboard \
  -p 5432:5432 \
  -d postgres:16
```

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/task_dashboard"
NEXTAUTH_SECRET="your-secret-key-change-this-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

> **Note:** Generate a strong secret for production with `openssl rand -base64 32`.

### 5. Run database migrations

```bash
npx prisma migrate dev --name init
```

### 6. Seed the database

This creates sample users and tasks so you can explore the app immediately:

```bash
npx prisma db seed
```

### 7. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Test Accounts

After seeding, the following accounts are available:

| Email | Password | Role |
|-------|----------|------|
| `ops@example.com` | `password123` | Operations |
| `finance@example.com` | `password123` | Finance |
| `admin@example.com` | `password123` | Admin |

Try logging in with each account to see how the dashboard changes based on the role.

## Project Structure

```
task-manager-/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/   # NextAuth handler
│   │   └── tasks/                # Task CRUD API routes
│   ├── dashboard/
│   │   ├── page.tsx              # Summary with status counts
│   │   ├── tasks/
│   │   │   ├── page.tsx          # Task list with filters
│   │   │   └── new/page.tsx      # Add new task form
│   │   └── admin/page.tsx        # Admin-only cross-dept view
│   └── login/page.tsx            # Login page
├── components/
│   ├── layout/Navbar.tsx
│   └── tasks/
│       ├── TaskTable.tsx         # Filterable task list
│       ├── TaskEditModal.tsx     # Edit task modal
│       └── AddTaskForm.tsx       # New task form
├── lib/
│   ├── auth.ts                   # NextAuth configuration
│   ├── prisma.ts                 # Prisma client
│   └── rbac.ts                   # Role-based access control logic
├── prisma/
│   ├── schema.prisma             # Database schema
│   └── seed.ts                   # Sample data
└── middleware.ts                 # Route-level auth + RBAC guards
```

## How RBAC Works

Access control is enforced at **two independent layers**:

1. **API layer (server-side):** Every API route reads the user's role from the server-side JWT session and builds the database query accordingly. A Finance user cannot fetch Operations tasks even by manually crafting a request — the department filter is always derived from the session, never from query parameters.

2. **UI layer (UX only):** Edit buttons are hidden for unauthorized users, and department filters are only shown to Admin users. This layer improves the experience but does not provide security on its own.

## Pages Overview

| Page | Access | Description |
|------|--------|-------------|
| `/login` | Public | Email + password login |
| `/dashboard` | All roles | Task status summary cards |
| `/dashboard/tasks` | All roles | Full task list with status/priority filters |
| `/dashboard/tasks/new` | All roles | Create a new task |
| `/dashboard/admin` | Admin only | All tasks + all users across departments |

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
```

## Production Deployment

1. Set up a hosted PostgreSQL instance (e.g. Supabase, Railway, Neon).
2. Update `DATABASE_URL` in your environment variables.
3. Set `NEXTAUTH_SECRET` to a strong random value (`openssl rand -base64 32`).
4. Set `NEXTAUTH_URL` to your deployed domain.
5. Run `npx prisma migrate deploy` to apply migrations.
6. Run `npm run build && npm run start`.
