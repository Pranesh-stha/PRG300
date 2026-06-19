import { type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/books', label: 'Catalog', icon: '▤' },
  { to: '/loans', label: 'My Loans', icon: '⇄' },
];

const adminNav = [
  { to: '/admin', label: 'Admin', icon: '★', end: true },
  { to: '/admin/members', label: 'Members', icon: '⛁' },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.full_name || '?')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col border-r border-white/10 bg-ink-900/60 px-5 py-6">
        <div className="flex items-center gap-3 px-1">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/20 text-indigo-300 text-lg">📚</div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">LibraryOS</p>
            <p className="text-[11px] text-slate-400">Management Suite</p>
          </div>
        </div>

        <nav className="mt-8 space-y-1">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-indigo-500/15 text-white shadow-glow' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span className="w-5 text-center opacity-80">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <>
              <p className="px-3 pb-1 pt-5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Administration
              </p>
              {adminNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive ? 'bg-indigo-500/15 text-white shadow-glow' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <span className="w-5 text-center opacity-80">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-400">
          <p className="font-semibold text-slate-200">Need a copy?</p>
          Browse the catalog and borrow in one click.
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-ink-900/70 px-5 py-3 backdrop-blur">
          <div className="lg:hidden flex items-center gap-2">
            <span className="text-lg">📚</span>
            <span className="font-bold text-white">LibraryOS</span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-white leading-tight">{user?.full_name}</p>
              <p className="text-[11px] capitalize text-slate-400">{user?.role}</p>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold text-white">
              {initials}
            </div>
            <button onClick={handleLogout} className="btn-ghost px-3 py-2">
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 px-5 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
