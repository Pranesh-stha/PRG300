import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { BookCover, PageHeader, Toast } from '../components/ui';
import type { Book } from '../types';

const SWATCHES: Record<string, string> = {
  indigo: '#6366f1',
  emerald: '#10b981',
  sky: '#0ea5e9',
  amber: '#f59e0b',
  rose: '#f43f5e',
  violet: '#8b5cf6',
  cyan: '#06b6d4',
  orange: '#f97316',
};

const emptyForm = {
  id: 0,
  isbn: '',
  title: '',
  author: '',
  category: '',
  total_copies: 1,
  cover_color: 'indigo',
};

export default function Books() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<{ msg: string; kind: 'success' | 'error' }>({ msg: '', kind: 'success' });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });

  const load = (q = '') => {
    api.get<Book[]>('/books', { params: q ? { search: q } : {} }).then((r) => setBooks(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (msg: string, kind: 'success' | 'error' = 'success') => {
    setToast({ msg, kind });
    setTimeout(() => setToast({ msg: '', kind: 'success' }), 2600);
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    load(search);
  };

  const borrow = async (book: Book) => {
    try {
      await api.post('/loans/borrow', { book_id: book.id });
      notify(`Borrowed "${book.title}".`);
      load(search);
    } catch (err: any) {
      notify(err?.response?.data?.error || 'Could not borrow.', 'error');
    }
  };

  const remove = async (book: Book) => {
    if (!confirm(`Delete "${book.title}"?`)) return;
    try {
      await api.delete(`/books/${book.id}`);
      notify('Book deleted.');
      load(search);
    } catch (err: any) {
      notify(err?.response?.data?.error || 'Could not delete.', 'error');
    }
  };

  const openEdit = (book: Book) => {
    setForm({
      id: book.id,
      isbn: book.isbn || '',
      title: book.title,
      author: book.author,
      category: book.category || '',
      total_copies: book.total_copies,
      cover_color: book.cover_color,
    });
    setShowForm(true);
  };

  const saveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (form.id) {
        await api.put(`/books/${form.id}`, form);
        notify('Book updated.');
      } else {
        await api.post('/books', form);
        notify('Book added.');
      }
      setShowForm(false);
      setForm({ ...emptyForm });
      load(search);
    } catch (err: any) {
      notify(err?.response?.data?.error || 'Could not save.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Catalog"
        subtitle="Search the collection and borrow available titles."
        action={
          isAdmin && (
            <button className="btn-primary" onClick={() => { setForm({ ...emptyForm }); setShowForm(true); }}>
              + Add book
            </button>
          )
        }
      />

      <form onSubmit={onSearch} className="mb-5 flex gap-2">
        <input
          className="input"
          placeholder="Search by title or author…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn-ghost">Search</button>
        {search && (
          <button type="button" className="btn-ghost" onClick={() => { setSearch(''); load(); }}>
            Clear
          </button>
        )}
      </form>

      {toast.msg && <div className="mb-4"><Toast message={toast.msg} kind={toast.kind} /></div>}

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {books.map((b) => (
          <div key={b.id} className="card flex flex-col overflow-hidden">
            <div className="aspect-[3/4] w-full">
              <BookCover color={b.cover_color} title={b.title} />
            </div>
            <div className="flex flex-1 flex-col p-4">
              <p className="text-sm font-bold leading-tight text-ink-900">{b.title}</p>
              <p className="mt-0.5 text-xs text-ink-500">{b.author}</p>
              <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-500">
                {b.category && <span className="chip bg-parchment-200 text-ink-700">{b.category}</span>}
                <span className={b.available_copies > 0 ? 'text-pine-700' : 'text-brick-500'}>
                  {b.available_copies} available
                </span>
              </div>

              <div className="mt-3 flex gap-2">
                <button className="btn-primary flex-1 py-2 text-xs" onClick={() => borrow(b)}>
                  Borrow
                </button>
                {isAdmin && (
                  <>
                    <button className="btn-ghost px-2 py-2 text-xs" onClick={() => openEdit(b)} title="Edit">✎</button>
                    <button className="btn-danger px-2 py-2 text-xs" onClick={() => remove(b)} title="Delete">🗑</button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        {books.length === 0 && (
          <p className="col-span-full rounded-xl border border-parchment-200 bg-parchment-100 p-6 text-center text-sm text-ink-500">
            No books match your search.
          </p>
        )}
      </div>

      {/* Add / edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-ink-900/40 p-4 backdrop-blur-sm">
          <form onSubmit={saveBook} className="card w-full max-w-lg p-6">
            <h2 className="text-lg font-bold text-ink-900">{form.id ? 'Edit book' : 'Add a new book'}</h2>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Title</label>
                <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <label className="label">Author</label>
                <input className="input" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
              </div>
              <div>
                <label className="label">ISBN</label>
                <input className="input" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} placeholder="978-…" />
              </div>
              <div>
                <label className="label">Category</label>
                <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <div>
                <label className="label">Total copies</label>
                <input
                  className="input"
                  type="number"
                  value={form.total_copies}
                  onChange={(e) => setForm({ ...form, total_copies: Number(e.target.value) })}
                />
              </div>
              <div className="col-span-2">
                <label className="label">Cover color</label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(SWATCHES).map(([c, hex]) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setForm({ ...form, cover_color: c })}
                      className={`h-8 w-8 rounded-lg ${form.cover_color === c ? 'ring-2 ring-ink-900' : 'ring-1 ring-parchment-300'}`}
                      style={{ background: hex }}
                      title={c}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn-primary">{form.id ? 'Save changes' : 'Add book'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
