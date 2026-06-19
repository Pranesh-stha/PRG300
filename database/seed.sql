-- ============================================================
--  LibraryOS — Seed Data
--  Run this SECOND (after schema.sql).
-- ============================================================

-- ---- Users ----------------------------------------------------
-- Admin login:   admin@library.io / Admin123
-- Member login:  alice@library.io / Alice123
INSERT INTO users (member_code, full_name, email, password, role) VALUES
    ('MEM-1000', 'System Admin', 'admin@library.io', 'Admin123', 'admin'),
    ('MEM-1001', 'Alice Carter', 'alice@library.io', 'Alice123', 'member'),
    ('MEM-1002', 'Bob Mensah',   'bob@library.io',   'Bob12345', 'member');

-- ---- Books ----------------------------------------------------
INSERT INTO books (isbn, title, author, category, total_copies, available_copies, cover_color) VALUES
    ('978-0439708180', 'Harry Potter and the Sorcerer''s Stone', 'J.K. Rowling',      'Fantasy',     3, 3, 'indigo'),
    ('978-0547928227', 'The Hobbit',                              'J.R.R. Tolkien',    'Fantasy',     2, 2, 'emerald'),
    ('978-0132350884', 'Clean Code',                              'Robert C. Martin',  'Technology',  4, 4, 'sky'),
    ('978-0596007126', 'Head First Design Patterns',             'Eric Freeman',      'Technology',  2, 2, 'amber'),
    ('978-0061120084', 'To Kill a Mockingbird',                  'Harper Lee',        'Classic',     3, 3, 'rose'),
    ('978-0451524935', '1984',                                   'George Orwell',     'Classic',     2, 2, 'violet'),
    ('978-1491903995', 'You Don''t Know JS',                     'Kyle Simpson',      'Technology',  5, 5, 'cyan'),
    ('978-0307277671', 'The Road',                               'Cormac McCarthy',   'Fiction',     1, 1, 'orange');
