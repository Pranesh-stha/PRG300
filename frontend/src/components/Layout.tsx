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

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
    isActive
      ? 'bg-pine-600 text-parchment-50 shadow-sm'
      : 'text-ink-700 hover:bg-parchment-200/70 hover:text-ink-900'
  }`;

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
      <aside className="hidden lg:flex flex-col border-r border-parchment-200 bg-parchment-100/70 px-5 py-6">
        <div className="flex items-center gap-3 px-1">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-pine-600/12 text-lg ring-1 ring-pine-600/20">📚</div>
          <div>
            <p className="font-display text-base font-bold tracking-tight text-ink-900">LibraryOS</p>
            <p className="text-[11px] text-ink-500">Reading Room</p>
          </div>
        </div>

        <nav className="mt-8 space-y-1">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              <span className="w-5 text-center opacity-80">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <>
              <p className="px-3 pb-1 pt-5 text-[10px] font-semibold uppercase tracking-widest text-ink-500">
                Administration
              </p>
              {adminNav.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                  <span className="w-5 text-center opacity-80">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className="mt-auto rounded-xl border border-parchment-200 bg-parchment-50 p-3 text-xs text-ink-500">
          <p className="font-semibold text-ink-700">Need a copy?</p>
          Browse the catalog and borrow in one click.
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-parchment-200 bg-parchment-100/80 px-5 py-3 backdrop-blur">
          <div className="lg:hidden flex items-center gap-2">
            <span className="text-lg">📚</span>
            <span className="font-display font-bold text-ink-900">LibraryOS</span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-ink-900 leading-tight">{user?.full_name}</p>
              <p className="text-[11px] capitalize text-ink-500">{user?.role}</p>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-pine-600 to-brass-500 text-sm font-bold text-parchment-50">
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
