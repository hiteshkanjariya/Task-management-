# TaskFlow - Intelligent Task Management System

TaskFlow is a next-generation, high-performance Task Management System built using **Next.js 15 (App Router)**, **TypeScript**, **MongoDB + Mongoose**, **Auth.js (NextAuth)**, and **Tailwind CSS**.

A premium, feature‑rich web app offering admin & employee dashboards, role‑based access, dynamic light/dark theming, and a complete REST API for task and user management.

It supports role-based access control with custom dashboards and operations for both **Admins** and **Employees**.

---

## 🚀 Key Features

### 🔑 Authentication & Security
- **Secure Sessions**: Driven by Auth.js using a Credentials provider and JWT session strategy.
- **Protected Paths**: Managed using custom Next.js Route Middleware to lock pages based on role parameters.
- **Safe Passwords**: Hashed with salt rounds using `bcryptjs` on employee registration.

### 👑 Admin Workspace Console
- **Unified Metrics**: Stats compiled dynamically (Total employees, tasks, pending, active, and completed count).
- **Employee Management**: CRUD operations to register new team members, edit details, view details, and track all assigned tasks.
- **Task Scheduling**: Create, update, re-assign, and delete tasks. Set due dates, priorities (Low, Medium, High), and track completion progress.

### 💼 Employee Workspace Console
- **Workload Summary**: Review tasks assigned to them.
- **Progress Trackers**: Modify status indicators (Pending, In Progress, Completed) and adjust completion slider values (0% - 100%).
- **Account Profiles**: Update credentials (name, email, avatar URL) and change passwords.

---

## 🛠️ Tech Stack & Architecture

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: MongoDB & Mongoose ORM
- **Authentication**: Auth.js (NextAuth v4)
- **Forms**: React Hook Form & Zod Schema Validation
- **State Management**: Axios & TanStack React Query

---

## 📂 Directory Map

```text
src/
├── app/
│   ├── admin/             # Admin layout & feature views (Dashboard, Tasks, Employees)
│   ├── employee/          # Employee layout & feature views (Dashboard, Profile)
│   ├── api/               # Next.js Route handlers (Auth, Tasks, Users, Stats, Seed)
│   ├── login/             # Credentials authentication view
│   ├── globals.css        # Tailwind v4 globals & variables setup
│   ├── layout.tsx         # HTML shell & font providers
│   └── page.tsx           # Session-based client redirect gateway
├── components/
│   ├── layout/            # Common navigation Sidebar & Header
│   ├── ui/                # Reusable inputs, buttons, skeletons, modals, badges, toast
│   └── providers.tsx      # QueryClientProvider & SessionProvider wrappers
├── lib/
│   ├── auth.ts            # NextAuth credentials validation configurations
│   └── db.ts              # Mongoose DB helper with connection pool cache
├── models/
│   ├── User.ts            # Mongoose Schema & User Model definition
│   └── Task.ts            # Mongoose Schema & Task Model definition
├── types/
│   ├── index.ts           # Shared TypeScript interfaces
│   └── next-auth.d.ts     # Typings override for NextAuth sessions/tokens
└── validations/
    ├── auth.ts            # Zod validation schemas for registration & login
    ├── task.ts            # Zod validation schemas for creating & editing tasks
    └── user.ts            # Zod validation schemas for employees & profiles
```

---

## ⚡ API Endpoint Reference

### 🔐 Authentication
- `POST /api/auth/register` : Add new user (Bypassed if 0 users in DB to allow initial Admin creation).
- `POST /api/auth/login` : Direct REST credentials check.
- `POST /api/auth/logout` : REST callback termination.
- NextAuth handles standard login/logout natively through `/api/auth/[...nextauth]`.

### 👥 Users
- `GET /api/users` : Retrieve all users (Admin only).
- `POST /api/users` : Create new user (Admin only).
- `GET /api/users/:id` : Get single profile.
- `PUT /api/users/:id` : Update details (Admin: any, Employee: own details only).
- `DELETE /api/users/:id` : Delete employee (Admin only).

### 📝 Tasks
- `GET /api/tasks` : View tasks (Admin: all, Employee: assigned only). Supports search, filtering, and pagination.
- `POST /api/tasks` : Create task (Admin only).
- `GET /api/tasks/:id` : Task details.
- `PUT /api/tasks/:id` : Edit task (Admin: all fields, Employee: status and progress percentage only).
- `DELETE /api/tasks/:id` : Delete task (Admin only).

### 📊 System Utilities
- `GET /api/dashboard/stats` : Compile metrics cards (Admin only).
- `POST /api/seed` : Clear database and seed demo values for immediate review.

---

## ⚙️ Local Development Setup

### 1. Requirements
Ensure you have **Node.js 18.x** or higher installed.

### 2. Install Packages
Clone the workspace repository, navigate to the folder, and run:
```bash
npm install
```

### 3. Setup Environment Variables
Create a file named `.env.local` in the root directory and configure it as shown:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/taskflow?retryWrites=true&w=majority
NEXTAUTH_SECRET=generate-a-secure-secret-token
NEXTAUTH_URL=http://localhost:3000
```

### 4. Seed and Launch Development Server
1. Startup the Next.js development server:
   ```bash
   npm run dev
   ```
2. Navigate to `http://localhost:3000`.
3. Click the **"Seed Sample Database"** button on the login screen to automatically clear and populate the database.
4. Log in using the seeded test accounts:

#### Seed Credentials
- **Admin**: `admin@example.com` | Password: `password123`
- **Employee 1**: `john@example.com` | Password: `password123`
- **Employee 2**: `jane@example.com` | Password: `password123`
- **Employee 3**: `robert@example.com` | Password: `password123`

---

## 🛠️ Verification Build
To test compilation validity and generate target deployment pages:
```bash
npm run build
```
This is fully verified and compiles with zero TypeScript errors.
