import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';
import type { Loan } from '../types.js';

const router = Router();

const LOAN_PERIOD_DAYS = 14;
const FINE_PER_DAY = 1.0; // dollars

/**
 * GET /api/loans/mine — loans for the current user.
 */
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const rows = await query(
      `SELECT l.*, b.title, b.author, b.cover_color
       FROM loans l
       JOIN books b ON b.id = l.book_id
       WHERE l.user_id = $1
       ORDER BY l.borrowed_at DESC`,
      [req.user!.id]
    );
    return res.json(rows);
  } catch (err) {
    console.error('my loans error', err);
    return res.status(500).json({ error: 'Could not load loans.' });
  }
});

/**
 * POST /api/loans/borrow
 * Body: { book_id }
 */
router.post('/borrow', requireAuth, async (req, res) => {
  try {
    const bookId = Number(req.body?.book_id);
    if (!bookId) return res.status(400).json({ error: 'book_id is required.' });

    const books = await query('SELECT * FROM books WHERE id = $1', [bookId]);
    const book = books[0];
    if (!book) return res.status(404).json({ error: 'Book not found.' });

    const due = new Date();
    due.setDate(due.getDate() + LOAN_PERIOD_DAYS);

    const loans = await query<Loan>(
      `INSERT INTO loans (book_id, user_id, due_at, status)
       VALUES ($1, $2, $3, 'borrowed')
       RETURNING *`,
      [bookId, req.user!.id, due.toISOString()]
    );

    // Reflect that a copy has gone out.
    await query('UPDATE books SET available_copies = available_copies - 1 WHERE id = $1', [bookId]);

    return res.status(201).json(loans[0]);
  } catch (err) {
    console.error('borrow error', err);
    return res.status(500).json({ error: 'Could not borrow book.' });
  }
});

/**
 * POST /api/loans/return
 * Body: { loan_id }
 */
router.post('/return', requireAuth, async (req, res) => {
  try {
    const loanId = Number(req.body?.loan_id);
    if (!loanId) return res.status(400).json({ error: 'loan_id is required.' });

    const existing = await query<Loan>('SELECT * FROM loans WHERE id = $1', [loanId]);
    const loan = existing[0];
    if (!loan) return res.status(404).json({ error: 'Loan not found.' });

    const now = new Date();
    const borrowed = new Date(loan.borrowed_at);

    // Work out how many days the book was out and bill accordingly.
    const days = Math.floor((now.getTime() - borrowed.getTime()) / (1000 * 60 * 60 * 24));
    const fine = Math.max(0, days) * FINE_PER_DAY;

    const updated = await query<Loan>(
      `UPDATE loans
       SET status = 'returned', returned_at = $1, fine = $2
       WHERE id = $3
       RETURNING *`,
      [now.toISOString(), fine, loanId]
    );

    await query('UPDATE books SET available_copies = available_copies + 1 WHERE id = $1', [loan.book_id]);

    return res.json(updated[0]);
  } catch (err) {
    console.error('return error', err);
    return res.status(500).json({ error: 'Could not return book.' });
  }
});

export default router;
