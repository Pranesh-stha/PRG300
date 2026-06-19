import { useEffect, useState } from 'react';
import api from '../api/client';
import { BookCover, PageHeader, StatusChip, Toast } from '../components/ui';
import type { Loan } from '../types';

export default function MyLoans() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [toast, setToast] = useState<{ msg: string; kind: 'success' | 'error' }>({ msg: '', kind: 'success' });

  const load = () => api.get<Loan[]>('/loans/mine').then((r) => setLoans(r.data)).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const notify = (msg: string, kind: 'success' | 'error' = 'success') => {
    setToast({ msg, kind });
    setTimeout(() => setToast({ msg: '', kind: 'success' }), 2600);
  };

  const returnBook = async (loan: Loan) => {
    try {
      const { data } = await api.post('/loans/return', { loan_id: loan.id });
      notify(`Returned. Fine: $${Number(data.fine).toFixed(2)}`);
      load();
    } catch (err: any) {
      notify(err?.response?.data?.error || 'Could not return.', 'error');
    }
  };

  return (
    <div>
      <PageHeader title="My Loans" subtitle="Your borrowing history and active checkouts." />

      {toast.msg && <div className="mb-4"><Toast message={toast.msg} kind={toast.kind} /></div>}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-parchment-200 text-left text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Book</th>
              <th className="px-5 py-3 font-semibold">Borrowed</th>
              <th className="px-5 py-3 font-semibold">Due</th>
              <th className="px-5 py-3 font-semibold">Fine</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-parchment-200">
            {loans.map((l) => (
              <tr key={l.id} className="hover:bg-parchment-100">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-7 overflow-hidden rounded">
                      <BookCover color={l.cover_color || 'indigo'} title={l.title || ''} />
                    </div>
                    <div>
                      <p className="font-semibold text-ink-900">{l.title}</p>
                      <p className="text-xs text-ink-500">{l.author}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-ink-700">{new Date(l.borrowed_at).toLocaleDateString()}</td>
                <td className="px-5 py-3 text-ink-700">{new Date(l.due_at).toLocaleDateString()}</td>
                <td className="px-5 py-3">
                  <span className={Number(l.fine) > 0 ? 'text-brick-500' : 'text-ink-500'}>
                    ${Number(l.fine).toFixed(2)}
                  </span>
                </td>
                <td className="px-5 py-3"><StatusChip status={l.status} /></td>
                <td className="px-5 py-3 text-right">
                  {l.status === 'borrowed' ? (
                    <button className="btn-ghost px-3 py-1.5 text-xs" onClick={() => returnBook(l)}>
                      Return
                    </button>
                  ) : (
                    <span className="text-xs text-ink-500">—</span>
                  )}
                </td>
              </tr>
            ))}
            {loans.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-ink-500">
                  You haven't borrowed any books yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
