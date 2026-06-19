import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { authenticate } from './auth.js';
import authRoutes from './routes/auth.js';
import bookRoutes from './routes/books.js';
import memberRoutes from './routes/members.js';
import borrowRoutes from './routes/borrow.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const ORIGINS = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({ origin: ORIGINS, credentials: true }));
app.use(express.json());

// Decode the session token (if any) onto req.user for every request.
app.use(authenticate);

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'LibraryOS API' }));

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/loans', borrowRoutes);
app.use('/api/admin', adminRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));

app.listen(PORT, () => {
  console.log(`\n  LibraryOS API listening on http://localhost:${PORT}`);
  console.log(`  Allowed origins: ${ORIGINS.join(', ')}\n`);
});
