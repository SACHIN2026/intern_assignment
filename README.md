# Finance Data Processing and Access Control Backend

## Overview
This is a backend system built to manage and serve financial entries, role-based access control, user authentication, and dashboard analytics. Developed for the Finance Dashboard System assignment.

## Tech Stack
- **Language**: TypeScript
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite (via Prisma ORM)
- **Validation**: Zod
- **Auth**: JWT & bcrypt

## Approach & Architecture
- **Layered Routing Architecture**: Separate routing concerns for authentication, user management, records, and dashboard endpoints.
- **Middleware-based Access Control**: An `authenticate` middleware verifies JWTs and appends the user context. An `authorize([...roles])` middleware ensures the user possesses the necessary permissions.
- **Role Hierarchy**:
  - `VIEWER`: Can view dashboard summaries.
  - `ANALYST`: Inherits Viewer rights + can read raw financial records (`GET /api/records`).
  - `ADMIN`: Inherits Analyst rights + can CREATE/UPDATE/DELETE records and manage Users.
- **Error Handling**: A centralized express error handler traps Zod validation errors and runtime exceptions, preventing the application from crashing while returning structured responses. 

## Features Installed
- Full CRUD for financial records
- Record Pagination & Filtering (`?page=1&limit=10`, `?type=INCOME&category=Salary`)
- Authentication (Login/Register with password hatching via bcrypt)
- Dashboard KPIs (Aggregated query APIs for totals by category and global overview)

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
A `.env` file should be generated, but ensure you have:
```env
PORT=8000
JWT_SECRET=supersecretkey123
DATABASE_URL="file:./dev.db"
```

### 3. Initialize Database
Apply the schema to the SQLite DB:
```bash
npx prisma db push
npx prisma generate
```

### 4. Run the Dev Server
```bash
npm run dev
```

### API Endpoints Overview
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`
- **Users (Admin Only)**: `GET /api/users`, `PUT /api/users/:id/role`
- **Records**: `GET /api/records` (Analyst+), `POST /api/records` (Admin Only)
- **Dashboard**: `GET /api/dashboard/summary` (All Members)

## Tradeoffs / Future Considerations
- Decided to use SQLite for easy setup instead of a separate DB instance (like Postgres), given the assignment's context.
- Implemented Zod schemas for rapid type inference and strict parsing.
- "Soft delete" and more advanced pagination could be added in a broader production context.
