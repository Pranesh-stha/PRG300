-- ============================================================
--  LibraryOS — Database Schema (Neon / PostgreSQL)
--  Run this FIRST in the Neon SQL editor.
-- ============================================================

-- Clean slate (safe to re-run)
DROP TABLE IF EXISTS loans CASCADE;
DROP TABLE IF EXISTS books CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ----------------------------------------------------------------
--  USERS  (members + librarians/admins)
-- ----------------------------------------------------------------
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    member_code   VARCHAR(20),                       -- human-facing member ID (e.g. MEM-1001)
    full_name     VARCHAR(120)      NOT NULL,
    email         VARCHAR(160)      NOT NULL,         -- NOTE: intentionally NOT unique (see QA notes)
    password      VARCHAR(255)      NOT NULL,         -- NOTE: stored as plain text (see QA notes)
    role          VARCHAR(20)       NOT NULL DEFAULT 'member',  -- 'member' | 'admin'
    is_active     BOOLEAN           NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ       NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------
--  BOOKS
-- ----------------------------------------------------------------
CREATE TABLE books (
    id             SERIAL PRIMARY KEY,
    isbn           VARCHAR(20),                       -- NOTE: intentionally nullable + NOT unique
    title          VARCHAR(200)     NOT NULL,
    author         VARCHAR(160)     NOT NULL,
    category       VARCHAR(80),
    total_copies   INTEGER          NOT NULL DEFAULT 1,
    available_copies INTEGER        NOT NULL DEFAULT 1,
    cover_color    VARCHAR(20)      DEFAULT 'indigo',
    created_at     TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------
--  LOANS  (borrow / return transactions)
-- ----------------------------------------------------------------
CREATE TABLE loans (
    id           SERIAL PRIMARY KEY,
    book_id      INTEGER      NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id      INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    borrowed_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    due_at       TIMESTAMPTZ  NOT NULL,
    returned_at  TIMESTAMPTZ,
    fine         NUMERIC(8,2) NOT NULL DEFAULT 0,
    status       VARCHAR(20)  NOT NULL DEFAULT 'borrowed' -- 'borrowed' | 'returned'
);

CREATE INDEX idx_loans_user ON loans(user_id);
CREATE INDEX idx_loans_book ON loans(book_id);
CREATE INDEX idx_loans_status ON loans(status);
