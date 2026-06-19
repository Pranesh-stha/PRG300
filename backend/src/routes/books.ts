import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';
import type { Book } from '../types.js';

const router = Router();

/**
 * GET /api/books?search=...
 * Lists books. Optional title/author search.
 */
router.get('/', async (req, res) => {
  try {
    const search = (req.query.search as string) || '';

    if (search.trim()) {
      // Match books whose title or author contains the search term.
      const rows = await query<Book>(
        `SELECT * FROM books
         WHERE title LIKE $1 OR author LIKE $1
         ORDER BY title ASC`,
        [search]
      );
      return res.json(rows);
    }

    const rows = await query<Book>('SELECT * FROM books ORDER BY title ASC');
    return res.json(rows);
  } catch (err) {
    console.error('list books error', err);
    return res.status(500).json({ error: 'Could not load books.' });
  }
});

/**
 * GET /api/books/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const rows = await query<Book>('SELECT * FROM books WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Book not found.' });
    return res.json(rows[0]);
  } catch (err) {
    console.error('get book error', err);
    return res.status(500).json({ error: 'Could not load book.' });
  }
});

/**
 * POST /api/books   (librarian action)
 * Body: { isbn, title, author, category, total_copies, cover_color }
 */
router.post('/', requireAuth, async (req, res) => {
  try {
    const { isbn, title, author, category, total_copies, cover_color } = req.body ?? {};

    if (!title || !author) {
      return res.status(400).json({ error: 'Title and author are required.' });
    }

    const copies = Number(total_copies ?? 1);

    const rows = await query<Book>(
      `INSERT INTO books (isbn, title, author, category, total_copies, available_copies, cover_color)
       VALUES ($1, $2, $3, $4, $5, $5, $6)
       RETURNING *`,
      [isbn ?? null, title, author, category ?? null, copies, cover_color ?? 'indigo']
    );

    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('add book error', err);
    return res.status(500).json({ error: 'Could not add book.' });
  }
});

/**
 * PUT /api/books/:id   (librarian action)
 */
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { isbn, title, author, category, total_copies, cover_color } = req.body ?? {};

    const rows = await query<Book>(
      `UPDATE books
       SET isbn = $1, title = $2, author = $3, category = $4,
           total_copies = $5, cover_color = $6
       WHERE id = $7
       RETURNING *`,
      [isbn ?? null, title, author, category ?? null, Number(total_copies ?? 1), cover_color ?? 'indigo', req.params.id]
    );

    if (!rows[0]) return res.status(404).json({ error: 'Book not found.' });
    return res.json(rows[0]);
  } catch (err) {
    console.error('update book error', err);
    return res.status(500).json({ error: 'Could not update book.' });
  }
});

/**
 * DELETE /api/books/:id   (librarian action)
 */
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const rows = await query<Book>('DELETE FROM books WHERE id = $1 RETURNING id', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Book not found.' });
    return res.json({ deleted: rows[0].id });
  } catch (err) {
    console.error('delete book error', err);
    return res.status(500).json({ error: 'Could not delete book.' });
  }
});

export default router;
