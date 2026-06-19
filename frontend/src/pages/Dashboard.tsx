import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { BookCover, PageHeader } from '../components/ui';
import type { Book, Loan } from '../types';

export default function Dashboard() {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);

  useEffect(() => {
    api.get<Book[]>('/books').then((r) => setBooks(r.data)).catch(() => {});
    api.get<Loan[]>('/loans/mine').then((r) => setLoans(r.data)).catch(() => {});
  }, []);

  const active = loans.filter((l) => l.status === 'borrowed');
  const totalFine = loans.reduce((s, l) => s + Number(l.fine || 0), 0);

  const stats = [
    { label: 'Books in catalog', value: books.length, accent: 'text-indigo-300' },
    { label: 'Currently borrowed', value: active.length, accent: 'text-amber-300' },
    { label: 'Total loans', value: loans.length, accent: 'text-sky-300' },
    { label: 'Outstanding fines', value: `$${totalFine.toFixed(2)}`, accent: 'text-rose-300' },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.full_name.split(' ')[0]} 👋`}
        subtitle="Here's what's happening in your library today."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{s.label}</p>
            <p className={`mt-2 text-3xl font-extrabold ${s.accent}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Newest arrivals</h2>
            <Link to="/books" className="text-sm font-semibold text-indigo-300 hover:text-indigo-200">
              Browse catalog →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {books.slice(0, 8).map((b) => (
              <div key={b.id} className="card overflow-hidden">
                <div className="aspect-[3/4] w-full">
                  <BookCover color={b.cover_color} title={b.title} />
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-semibold text-white">{b.title}</p>
                  <p className="truncate text-xs text-slate-400">{b.author}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-lg font-bold text-white">Your active loans</h2>
          <div className="card divide-y divide-white/5">
            {active.length === 0 && <p className="p-5 text-sm text-slate-400">No active loans. Go borrow something!</p>}
            {active.map((l) => (
              <div key={l.id} className="flex items-center gap-3 p-4">
                <div className="h-12 w-9 overflow-hidden rounded-md">
                  <BookCover color={l.cover_color || 'indigo'} title={l.title || ''} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{l.title}</p>
                  <p className="text-xs text-slate-400">Due {new Date(l.due_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
