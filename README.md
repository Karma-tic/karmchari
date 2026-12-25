# Karmchari

[![CI](https://github.com/Karma-tic/karmchari/actions/workflows/ci.yml/badge.svg)](https://github.com/Karma-tic/karmchari/actions/workflows/ci.yml)

Karmchari brings project tasks, expense receipts and approvals into one workspace. An employee can attach a bill to an expense, a manager can approve or reject it, and an administrator can control team access.

![Karmchari manager dashboard showing task priorities, pending expenses and recent approvals](docs/previews/overview.png)

*Manager dashboard rendered locally with fictional projects, people and expenses.*

## Follow an expense through the code

```mermaid
flowchart LR
    U["Employee (React + Vite)"] -->|Submit expense + receipt| API["Express API + Zod"]
    API -->|JWT HttpOnly + RBAC| DB[("MySQL / MS SQL (Sequelize)")]
    M["Manager"] -->|Approve / Reject| API
    A["Admin"] -->|Manage Users & Roles| API
```

1. The [React interface](client/src/App.jsx) collects the expense details and optional receipt.
2. The [expense routes](server/src/routes/expenseRoutes.js) connect submissions and review requests to the backend.
3. The [expense controller](server/src/controllers/expenseController.js) handles the decision and the [expense model](server/src/models/expense.js) defines the stored record.

## Stack

- Frontend: React.js, HTML, CSS, Vite
- Backend: Node.js, Express, MVC structure
- Database: Sequelize ORM with MySQL or Microsoft SQL Server support
- Security: HttpOnly JWT sessions, bcrypt password hashing, role-based access control, Zod validation, Helmet, rate limiting, ORM-backed SQL injection protection

## Roles

- Admin: create users, manage users, promote/demote managers and employees, view all data
- Manager: manage projects, assign tasks, approve/reject expenses, view reports
- Employee: update assigned tasks, add expenses, upload bills

## Setup

1. Install Node.js 20+.
2. Install dependencies:

```bash
npm install
```

3. Copy the backend environment file:

```bash
cp server/.env.example server/.env
```

4. Configure one database in `server/.env`.

For MySQL:

```env
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=karmchari
DB_USER=root
DB_PASSWORD=your_password
```

For Microsoft SQL Server 2017:

```env
DB_DIALECT=mssql
DB_HOST=localhost
DB_PORT=1433
DB_NAME=karmchari
DB_USER=sa
DB_PASSWORD=your_password
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
```

5. Create the database named `karmchari` in your SQL server.
6. Seed the default admin:

```bash
npm run seed
```

Default credentials are controlled by env:

```env
ADMIN_EMAIL=admin@karmchari.local
ADMIN_PHONE=9999999999
ADMIN_PASSWORD=Admin@12345
```

7. Run the app:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:4000/api

## Windows Office Laptop with SQL Server 2017

1. Install Node.js 20 LTS and Git.
2. Clone the repository:

```bash
git clone https://github.com/Karma-tic/karmchari.git
cd karmchari
```

3. Install dependencies:

```bash
npm install
```

4. In SQL Server Management Studio, create a database named `karmchari`.
5. Copy `server/.env.example` to `server/.env`.
6. Edit `server/.env` for SQL Server 2017:

```env
DB_DIALECT=mssql
DB_HOST=localhost
DB_PORT=1433
DB_NAME=karmchari
DB_USER=your_sql_login
DB_PASSWORD=your_sql_password
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
```

If your office laptop uses Windows Authentication only, ask IT for a SQL login or enable mixed-mode authentication for local development. This app connects through the SQL Server TCP driver, so TCP/IP must be enabled in SQL Server Configuration Manager.

7. Seed the admin user:

```bash
npm run seed
```

8. Start the app:

```bash
npm run dev
```

9. Open http://localhost:5173 and log in with the admin credentials from `server/.env`.

## Production Notes

- Set a strong `JWT_SECRET`.
- Serve behind HTTPS.
- Restrict CORS to your production frontend URL.
- Store uploads in durable storage if deploying beyond a single machine.
- Do not expose database credentials in Git.
