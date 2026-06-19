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
    { label: 'Books in catalog', value: books.length, accent: 'text-pine-700' },
    { label: 'Currently borrowed', value: active.length, accent: 'text-brass-600' },
    { label: 'Total loans', value: loans.length, accent: 'text-indigo-700' },
    { label: 'Outstanding fines', value: `$${totalFine.toFixed(2)}`, accent: 'text-brick-500' },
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
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">{s.label}</p>
            <p className={`mt-2 text-3xl font-extrabold ${s.accent}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink-900">Newest arrivals</h2>
            <Link to="/books" className="text-sm font-semibold text-pine-700 hover:text-pine-800">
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
                  <p className="truncate text-sm font-semibold text-ink-900">{b.title}</p>
                  <p className="truncate text-xs text-ink-500">{b.author}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-lg font-bold text-ink-900">Your active loans</h2>
          <div className="card divide-y divide-parchment-200">
            {active.length === 0 && <p className="p-5 text-sm text-ink-500">No active loans. Go borrow something!</p>}
            {active.map((l) => (
              <div key={l.id} className="flex items-center gap-3 p-4">
                <div className="h-12 w-9 overflow-hidden rounded-md">
                  <BookCover color={l.cover_color || 'indigo'} title={l.title || ''} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900">{l.title}</p>
                  <p className="text-xs text-ink-500">Due {new Date(l.due_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
