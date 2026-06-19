import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();

/**
 * GET /api/admin/stats — headline numbers for the admin dashboard.
 */
router.get('/stats', requireAuth, async (_req, res) => {
  try {
    const [books] = await query<{ count: string }>('SELECT COUNT(*)::int AS count FROM books');
    const [members] = await query<{ count: string }>("SELECT COUNT(*)::int AS count FROM users WHERE role = 'member'");
    const [active] = await query<{ count: string }>("SELECT COUNT(*)::int AS count FROM loans WHERE status = 'borrowed'");
    const [fines] = await query<{ sum: string }>('SELECT COALESCE(SUM(fine),0)::numeric AS sum FROM loans');

    return res.json({
      books: Number(books.count),
      members: Number(members.count),
      activeLoans: Number(active.count),
      totalFines: Number(fines.sum),
    });
  } catch (err) {
    console.error('stats error', err);
    return res.status(500).json({ error: 'Could not load stats.' });
  }
});

/**
 * GET /api/admin/loans — every loan in the system (admin view).
 */
router.get('/loans', requireAuth, async (_req, res) => {
  try {
    const rows = await query(
      `SELECT l.*, b.title AS book_title, u.full_name AS member_name, u.member_code
       FROM loans l
       JOIN books b ON b.id = l.book_id
       JOIN users u ON u.id = l.user_id
       ORDER BY l.borrowed_at DESC`
    );
    return res.json(rows);
  } catch (err) {
    console.error('admin loans error', err);
    return res.status(500).json({ error: 'Could not load loans.' });
  }
});

export default router;
