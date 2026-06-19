import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';
import type { User } from '../types.js';

const router = Router();

/**
 * GET /api/members — list all members (admin screen).
 */
router.get('/', requireAuth, async (_req, res) => {
  try {
    const rows = await query<User>(
      `SELECT id, member_code, full_name, email, role, is_active, created_at
       FROM users ORDER BY created_at DESC`
    );
    return res.json(rows);
  } catch (err) {
    console.error('list members error', err);
    return res.status(500).json({ error: 'Could not load members.' });
  }
});

/**
 * POST /api/members — register a member from the admin panel.
 * Body: { member_code, full_name, email, password, role }
 */
router.post('/', requireAuth, async (req, res) => {
  try {
    const { member_code, full_name, email, password, role } = req.body ?? {};
    if (!full_name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }

    const rows = await query<User>(
      `INSERT INTO users (member_code, full_name, email, password, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, member_code, full_name, email, role, is_active, created_at`,
      [member_code ?? null, full_name, email, password ?? '', role === 'admin' ? 'admin' : 'member']
    );

    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('create member error', err);
    return res.status(500).json({ error: 'Could not create member.' });
  }
});

/**
 * DELETE /api/members/:id — remove a member.
 */
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const rows = await query<User>('DELETE FROM users WHERE id = $1 RETURNING id', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Member not found.' });
    return res.json({ deleted: rows[0].id });
  } catch (err) {
    console.error('delete member error', err);
    return res.status(500).json({ error: 'Could not delete member.' });
  }
});

export default router;
