import { useEffect, useState } from 'react';
import api from '../api/client';
import { PageHeader, StatusChip, Toast } from '../components/ui';
import type { Member } from '../types';

const emptyForm = { member_code: '', full_name: '', email: '', password: '', role: 'member' };

export default function Members() {
  const [members, setMembers] = useState<Member[]>([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState<{ msg: string; kind: 'success' | 'error' }>({ msg: '', kind: 'success' });

  const load = () => api.get<Member[]>('/members').then((r) => setMembers(r.data)).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const notify = (msg: string, kind: 'success' | 'error' = 'success') => {
    setToast({ msg, kind });
    setTimeout(() => setToast({ msg: '', kind: 'success' }), 2600);
  };

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/members', form);
      notify('Member created.');
      setShowForm(false);
      setForm({ ...emptyForm });
      load();
    } catch (err: any) {
      notify(err?.response?.data?.error || 'Could not create member.', 'error');
    }
  };

  const remove = async (m: Member) => {
    if (!confirm(`Remove ${m.full_name}?`)) return;
    try {
      await api.delete(`/members/${m.id}`);
      notify('Member removed.');
      load();
    } catch (err: any) {
      notify(err?.response?.data?.error || 'Could not remove.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Members"
        subtitle="Manage library members and their access."
        action={<button className="btn-primary" onClick={() => { setForm({ ...emptyForm }); setShowForm(true); }}>+ New member</button>}
      />

      {toast.msg && <div className="mb-4"><Toast message={toast.msg} kind={toast.kind} /></div>}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-parchment-200 text-left text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Member ID</th>
              <th className="px-5 py-3 font-semibold">Name</th>
              <th className="px-5 py-3 font-semibold">Email</th>
              <th className="px-5 py-3 font-semibold">Role</th>
              <th className="px-5 py-3 font-semibold">Joined</th>
              <th className="px-5 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-parchment-200">
            {members.map((m) => (
              <tr key={m.id} className="hover:bg-parchment-100">
                <td className="px-5 py-3 font-mono text-xs text-ink-700">{m.member_code || '—'}</td>
                <td className="px-5 py-3 font-semibold text-ink-900">{m.full_name}</td>
                <td className="px-5 py-3 text-ink-700">{m.email}</td>
                <td className="px-5 py-3"><StatusChip status={m.role} /></td>
                <td className="px-5 py-3 text-ink-700">{new Date(m.created_at).toLocaleDateString()}</td>
                <td className="px-5 py-3 text-right">
                  <button className="btn-danger px-3 py-1.5 text-xs" onClick={() => remove(m)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-ink-900/40 p-4 backdrop-blur-sm">
          <form onSubmit={create} className="card w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-ink-900">New member</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="label">Member ID</label>
                <input className="input" value={form.member_code} onChange={(e) => set('member_code', e.target.value)} placeholder="MEM-1003" />
              </div>
              <div>
                <label className="label">Full name</label>
                <input className="input" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} required />
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Password</label>
                  <input className="input" value={form.password} onChange={(e) => set('password', e.target.value)} />
                </div>
                <div>
                  <label className="label">Role</label>
                  <select className="input" value={form.role} onChange={(e) => set('role', e.target.value)}>
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn-primary">Create member</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
