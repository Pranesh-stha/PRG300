# 🐞 QA Defect Catalogue — LibraryOS (Answer Key)

This is the list of **intentionally planted defects**. Keep it for yourself — it maps each
defect to its exact location, reproduction steps, root cause and fix, so you can demonstrate
the full QA lifecycle (find → report → fix → retest).

**17 defects** planted across functional, validation, security, UI and database categories.

| ID | Severity | Module | Title |
|----|----------|--------|-------|
| BUG-001 | Critical | Borrow | Same book can be borrowed unlimited times (no availability check) |
| BUG-022 | Critical | Login | SQL injection in login |
| BUG-024 | Critical | Database | Passwords stored in plain text |
| BUG-023 | Critical | Admin | Direct admin access + forgeable session token |
| BUG-004 | High | Fine | Fine counted from borrow date, not due date |
| BUG-005 | High | Borrow | Borrow limit ignored |
| BUG-006 | High | Register | Password confirmation ignored |
| BUG-007 | High | Register | Duplicate email registration allowed |
| BUG-009 | High | Register | Empty password accepted |
| BUG-012 | High | Books | Duplicate ISBN allowed |
| BUG-013 | High | Books | Negative book quantity accepted |
| BUG-014 | High | Books | Currently-borrowed book can be deleted |
| BUG-008 | Medium | Login | Password comparison is case-insensitive |
| BUG-010 | Medium | Session | Logout does not clear session (back/refresh re-logs-in) |
| BUG-011 | Medium | Books | Book can be added without an ISBN |
| BUG-016 | Medium | Search | Search is case-sensitive |
| BUG-017 | Medium | Search | Partial search returns no results |

---

## CRITICAL

### BUG-022 — SQL Injection in login
- **File:** `backend/src/routes/auth.ts` → `POST /login`
- **Cause:** Login query is built by string concatenation:
  `"... WHERE email = '" + email + "' LIMIT 1"`.
- **Reproduce:** On the login screen enter email `' OR '1'='1' --` (any password). You are
  logged in as the first user in the table (the admin).
- **Expected:** Login denied / treated as invalid email.
- **Actual:** Authentication bypassed.
- **Fix:** Use a parameterised query:
  `query("SELECT ... FROM users WHERE email = $1 LIMIT 1", [email])`.

### BUG-024 — Passwords stored in plain text
- **File:** `database/schema.sql` (`password VARCHAR`), `backend/src/routes/auth.ts`.
- **Cause:** Passwords inserted and compared as raw strings; never hashed.
- **Reproduce:** `SELECT email, password FROM users;` in Neon → passwords readable.
- **Expected:** Passwords stored as a salted hash.
- **Fix:** Hash with `bcrypt` on register; compare with `bcrypt.compare` on login.

### BUG-001 — Same book can be borrowed unlimited times
- **File:** `backend/src/routes/borrow.ts` → `POST /borrow`.
- **Cause:** No check that `available_copies > 0` before creating the loan; the counter is
  decremented unconditionally and is allowed to go negative.
- **Reproduce:** Borrow the same single-copy book (e.g. *The Road*) several times, or borrow
  it as Alice then as Bob. Both succeed; `available_copies` drops below 0.
- **Expected:** Borrow blocked once `available_copies` reaches 0.
- **Fix:** Inside a transaction, `UPDATE books SET available_copies = available_copies - 1
  WHERE id = $1 AND available_copies > 0 RETURNING *`; if no row updated, reject.

### BUG-023 — Direct admin access + forgeable token
- **Files:** `frontend/src/App.tsx` (`Protected` guard), `backend/src/routes/admin.ts`,
  `backend/src/routes/members.ts`, `backend/src/auth.ts` (`makeToken`).
- **Cause:** (a) Admin routes are only wrapped in the generic `Protected` (logged-in) guard,
  never a role check. (b) Admin/member API endpoints use `requireAuth` but never verify
  `role === 'admin'`. (c) The session "token" is just base64 JSON — unsigned, so it can be
  forged/edited.
- **Reproduce:** Log in as `alice@library.io` (member), then manually navigate to
  `/admin` or `/admin/members` → admin screens load and admin APIs return data. Or decode
  the `lib_token` in localStorage, change `"role":"member"` to `"admin"`, re-encode, and
  reload.
- **Expected:** Members get 403 / redirected; tokens are tamper-proof.
- **Fix:** Add a `requireAdmin` middleware (`req.user.role === 'admin'`) on every admin/member
  route, gate the admin routes in `App.tsx` on role, and sign the token (JWT with a secret).

---

## HIGH

### BUG-004 — Fine counted from borrow date, not due date
- **File:** `backend/src/routes/borrow.ts` → `POST /return`.
- **Cause:** `days = (now - borrowed_at)` instead of `(now - due_at)`.
- **Reproduce:** Borrow a book and return it the same/next day → a fine is charged even though
  it isn't overdue.
- **Expected:** Fine = 0 until past `due_at`; then `(now - due_at)` days × rate.
- **Fix:** `const overdue = Math.max(0, floor((now - due_at)/DAY)); fine = overdue * RATE;`

### BUG-005 — Borrow limit ignored
- **File:** `backend/src/routes/borrow.ts` → `POST /borrow`.
- **Cause:** No cap on the number of active loans per user.
- **Reproduce:** Borrow 6+ books as one member — all succeed.
- **Expected:** Reject once the member has the max (e.g. 5) active loans.
- **Fix:** Count `loans WHERE user_id=$1 AND status='borrowed'`; reject if `>= MAX`.

### BUG-006 — Password confirmation ignored
- **Files:** `frontend/src/pages/Register.tsx`, `backend/src/routes/auth.ts` → `POST /register`.
- **Cause:** The form sends `confirm_password` but neither client nor server compares it.
- **Reproduce:** Register with Password `abc123` / Confirm `xyz999` → account created.
- **Expected:** Validation error when the two fields differ.
- **Fix:** Compare `password === confirm_password` (ideally both client and server).

### BUG-007 — Duplicate email registration allowed
- **Files:** `database/schema.sql` (email not `UNIQUE`), `backend/src/routes/auth.ts`.
- **Cause:** No uniqueness constraint or pre-insert check on `email`.
- **Reproduce:** Register `alice@library.io` again → a second account is created.
- **Expected:** "Email already registered" error.
- **Fix:** Add `UNIQUE` on `users.email` and handle the conflict (or pre-check).

### BUG-009 — Empty password accepted
- **File:** `backend/src/routes/auth.ts` → `POST /register`.
- **Cause:** Only name and email are required; `password ?? ''` is stored as-is.
- **Reproduce:** Register leaving Password blank → account created with empty password.
- **Expected:** Password required, minimum length enforced.
- **Fix:** Validate `password` length (e.g. `>= 8`) before insert.

### BUG-012 — Duplicate ISBN allowed
- **Files:** `database/schema.sql` (isbn not `UNIQUE`), `backend/src/routes/books.ts` → `POST /`.
- **Cause:** No uniqueness check on `isbn`.
- **Reproduce:** Add two books with the same ISBN → both saved.
- **Expected:** "A book with this ISBN already exists."
- **Fix:** `UNIQUE` partial index on `isbn` (where not null) + conflict handling.

### BUG-013 — Negative book quantity accepted
- **File:** `backend/src/routes/books.ts` → `POST /` and `PUT /:id`.
- **Cause:** `total_copies` is cast with `Number()` but never validated `>= 0`.
- **Reproduce:** Add a book with **Total copies = -5** → saved.
- **Expected:** Validation error; quantity must be ≥ 0.
- **Fix:** Reject when `copies < 0` (and add a `CHECK (total_copies >= 0)` constraint).

### BUG-014 — Currently-borrowed book can be deleted
- **File:** `backend/src/routes/books.ts` → `DELETE /:id`.
- **Cause:** No check for active loans before deleting; `ON DELETE CASCADE` then wipes the
  loan/transaction history too.
- **Reproduce:** Borrow a book, then (as admin) delete it from the catalog → deletion succeeds
  and its loan history disappears.
- **Expected:** Deletion blocked while copies are on loan.
- **Fix:** Reject if `loans WHERE book_id=$1 AND status='borrowed'` exists (or soft-delete).

---

## MEDIUM

### BUG-008 — Password comparison is case-insensitive
- **File:** `backend/src/routes/auth.ts` → `POST /login`.
- **Cause:** Both stored and entered passwords are `.toLowerCase()`-d before comparison.
- **Reproduce:** Log in as `alice@library.io` with `alice123` (stored is `Alice123`) → succeeds.
- **Expected:** Password comparison is case-sensitive.
- **Fix:** Remove the `toLowerCase()` calls (and compare hashes — see BUG-024).

### BUG-010 — Logout does not clear the session
- **File:** `frontend/src/context/AuthContext.tsx` → `logout()`.
- **Cause:** `logout()` clears only in-memory React state; `lib_token` and `lib_user` remain in
  `localStorage`, and the provider re-hydrates from storage on load.
- **Reproduce:** Log in, click **Logout**, then refresh the page or press the browser **Back**
  button → you are silently logged back in.
- **Expected:** Logout fully ends the session.
- **Fix:** `localStorage.removeItem('lib_token'); localStorage.removeItem('lib_user');` in
  `logout()` (and invalidate server-side with real tokens).

### BUG-011 — Book can be added without an ISBN
- **Files:** `database/schema.sql` (isbn nullable), `backend/src/routes/books.ts` → `POST /`.
- **Cause:** Only `title`/`author` are required; ISBN is optional.
- **Reproduce:** Add a book leaving ISBN blank → saved with `isbn = null`.
- **Expected:** ISBN required and format-validated.
- **Fix:** Require `isbn`, validate the format, make the column `NOT NULL`.

### BUG-016 — Search is case-sensitive
- **File:** `backend/src/routes/books.ts` → `GET /` (`title LIKE $1 OR author LIKE $1`).
- **Cause:** Postgres `LIKE` is case-sensitive; no `ILIKE`/`lower()`.
- **Reproduce:** Search `harry potter` (lowercase) → no results, though the book exists.
- **Expected:** Case-insensitive matching.
- **Fix:** Use `ILIKE` (and see BUG-017 for wildcards).

### BUG-017 — Partial search returns no results
- **File:** `backend/src/routes/books.ts` → `GET /`.
- **Cause:** The `LIKE` pattern has no `%` wildcards, so it requires an exact full match.
- **Reproduce:** Search `Harry` → no results, even though *Harry Potter…* exists.
- **Expected:** Substring matches.
- **Fix:** Pass `` `%${search}%` `` as the parameter and use `ILIKE`.

---

## Suggested live-demo order for your presentation

1. **BUG-022** SQL injection login (`' OR '1'='1' --`) — dramatic, security.
2. **BUG-023** Member opens `/admin` directly — access control.
3. **BUG-001** Borrow the same single copy twice — functional.
4. **BUG-004** Return a book early and get charged a fine — logic.
5. **BUG-008 / BUG-016 / BUG-010** quick wins — validation, search, session.

For each: show the failing test case, file the defect report, apply the fix from this doc,
then re-run the test to show it passing (Open → Fixed → Closed).
