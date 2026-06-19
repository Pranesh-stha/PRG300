# 📚 LibraryOS — Library Management System

A full-stack Library Management System built for a **Software Quality Assurance** course.
It looks and behaves like a professional production app, but it contains a set of
**intentionally planted defects and vulnerabilities** so the QA lifecycle (test planning,
test cases, defect reporting, fixing, retesting) can be demonstrated end-to-end.

> ⚠️ **This app is deliberately insecure for teaching purposes** (same idea as OWASP Juice
> Shop / DVWA). Do **not** deploy it publicly or use real credentials. The planted defects
> are catalogued in [`QA-DEFECTS.md`](./QA-DEFECTS.md) — keep that file for your own
> reference; it's your "answer key".

## Tech stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18 · Vite · TypeScript · Tailwind CSS · React Router · Axios |
| Backend  | Node · Express · TypeScript |
| Database | Neon serverless PostgreSQL (`@neondatabase/serverless`) |

```
PRG300/
├── database/        # SQL you run in Neon
│   ├── schema.sql
│   └── seed.sql
├── backend/         # Express + TypeScript API
├── frontend/        # React + Vite + Tailwind app
├── README.md        # (this file) setup guide
└── QA-DEFECTS.md    # catalogue of every planted bug (your answer key)
```

---

## 1. Set up the database (Neon)

1. Create a free project at <https://neon.tech>.
2. Open the **SQL Editor** in your Neon project.
3. Paste and run [`database/schema.sql`](./database/schema.sql) (creates the tables).
4. Paste and run [`database/seed.sql`](./database/seed.sql) (adds demo data).
5. Copy your **connection string** from *Connection Details* (use the **Pooled** one).
   It looks like:
   ```
   postgresql://user:pass@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require
   ```

---

## 2. Run the backend

```bash
cd backend
cp .env.example .env        # Windows PowerShell: copy .env.example .env
```

Edit `.env` and paste your Neon string into `DATABASE_URL`. Then:

```bash
npm install
npm run dev
```

The API starts on **http://localhost:4000**. Quick check: open
<http://localhost:4000/api/health> → `{ "ok": true }`.

---

## 3. Run the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env        # Windows PowerShell: copy .env.example .env
npm install
npm run dev
```

The app opens on **http://localhost:5173**.

---

## 4. Demo accounts

| Role   | Email              | Password   |
|--------|--------------------|------------|
| Admin  | `admin@library.io` | `Admin123` |
| Member | `alice@library.io` | `Alice123` |
| Member | `bob@library.io`   | `Bob12345` |

---

## 5. Features

- **Auth** — register / login, session persisted in the browser.
- **Catalog** — searchable book grid, borrow in one click.
- **My Loans** — borrowing history, return books, see fines.
- **Admin** — dashboard with stats, full loan activity, member management.

---

## 6. QA / Testing

The planted defects span functional, validation, security, UI and database categories so you
can show comprehensive coverage. Each one is documented in **[`QA-DEFECTS.md`](./QA-DEFECTS.md)**
with: defect ID, severity, exact file/line, steps to reproduce, expected vs actual, root cause,
and the suggested fix — so you can demonstrate **finding → reporting → fixing → retesting**.

Suggested QA artifacts to build from this app:
- Test Plan & Test Strategy
- Test Cases (TC-001 … TC-0xx) mapped to modules
- Risk register (likelihood × impact)
- Defect reports (with screenshots) tracked Open → Fixed → Closed
- Before/after retest evidence

---

## Production scripts

```bash
# backend
npm run build && npm start

# frontend
npm run build && npm run preview
```
