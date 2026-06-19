import { Router } from 'express';
import { pool, query } from '../db.js';
import { makeToken } from '../auth.js';
import type { User } from '../types.js';

const router = Router();

/**
 * POST /api/auth/register
 * Body: { full_name, email, password, confirm_password }
 */
router.post('/register', async (req, res) => {
  try {
    const { full_name, email, password } = req.body ?? {};

    if (!full_name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }

    // Generate a friendly member code.
    const code = 'MEM-' + Math.floor(1000 + Math.random() * 9000);

    const rows = await query<User>(
      `INSERT INTO users (member_code, full_name, email, password, role)
       VALUES ($1, $2, $3, $4, 'member')
       RETURNING id, member_code, full_name, email, role`,
      [code, full_name, email, password ?? '']
    );

    const user = rows[0];
    const token = makeToken({
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    });

    return res.status(201).json({ token, user });
  } catch (err) {
    console.error('register error', err);
    return res.status(500).json({ error: 'Something went wrong.' });
  }
});

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    // Find the account matching these credentials.
    const sql =
      "SELECT id, member_code, full_name, email, password, role, is_active " +
      "FROM users WHERE email = '" + email + "' " +
      "AND LOWER(password) = LOWER('" + password + "') LIMIT 1";

    const result = await pool.query(sql);
    const user = result.rows[0] as User | undefined;

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = makeToken({
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    });

    return res.json({
      token,
      user: {
        id: user.id,
        member_code: user.member_code,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('login error', err);
    return res.status(500).json({ error: 'Something went wrong.' });
  }
});

export default router;
