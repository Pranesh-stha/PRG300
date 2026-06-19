import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, StatusChip } from '../components/ui';
import type { AdminStats, Loan } from '../types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loans, setLoans] = useState<Loan[]>([]);

  useEffect(() => {
    api.get<AdminStats>('/admin/stats').then((r) => setStats(r.data)).catch(() => {});
    api.get<Loan[]>('/admin/loans').then((r) => setLoans(r.data)).catch(() => {});
  }, []);

  const cards = [
    { label: 'Total books', value: stats?.books ?? '—', accent: 'text-indigo-300' },
    { label: 'Members', value: stats?.members ?? '—', accent: 'text-sky-300' },
    { label: 'Active loans', value: stats?.activeLoans ?? '—', accent: 'text-amber-300' },
    { label: 'Fines collected', value: stats ? `$${stats.totalFines.toFixed(2)}` : '—', accent: 'text-emerald-300' },
  ];

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Operational overview of the library." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{c.label}</p>
            <p className={`mt-2 text-3xl font-extrabold ${c.accent}`}>{c.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-3 mt-8 text-lg font-bold text-white">All loan activity</h2>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-white/10 text-left text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-5 py-3 font-semibold">Member</th>
              <th className="px-5 py-3 font-semibold">Book</th>
              <th className="px-5 py-3 font-semibold">Borrowed</th>
              <th className="px-5 py-3 font-semibold">Due</th>
              <th className="px-5 py-3 font-semibold">Fine</th>
              <th className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loans.map((l) => (
              <tr key={l.id} className="hover:bg-white/5">
                <td className="px-5 py-3">
                  <p className="font-semibold text-white">{l.member_name}</p>
                  <p className="text-xs text-slate-400">{l.member_code}</p>
                </td>
                <td className="px-5 py-3 text-slate-300">{l.book_title}</td>
                <td className="px-5 py-3 text-slate-300">{new Date(l.borrowed_at).toLocaleDateString()}</td>
                <td className="px-5 py-3 text-slate-300">{new Date(l.due_at).toLocaleDateString()}</td>
                <td className="px-5 py-3 text-rose-300">${Number(l.fine).toFixed(2)}</td>
                <td className="px-5 py-3"><StatusChip status={l.status} /></td>
              </tr>
            ))}
            {loans.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-slate-400">No loan activity yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
