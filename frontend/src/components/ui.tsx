import type { ReactNode } from 'react';

// Each book is rendered like a cloth-bound hardback spine on a shelf.
const colorMap: Record<string, string> = {
  indigo: 'from-indigo-700 to-indigo-900',
  emerald: 'from-emerald-700 to-emerald-900',
  sky: 'from-sky-700 to-sky-900',
  amber: 'from-amber-600 to-amber-800',
  rose: 'from-rose-700 to-rose-900',
  violet: 'from-violet-700 to-violet-900',
  cyan: 'from-cyan-700 to-cyan-900',
  orange: 'from-orange-600 to-orange-800',
};

export function BookCover({ color, title }: { color: string; title: string }) {
  const cls = colorMap[color] || colorMap.indigo;
  return (
    <div className={`relative grid h-full w-full place-items-center bg-gradient-to-br ${cls} p-3 text-center`}>
      {/* spine binding line + gilt frame */}
      <span className="pointer-events-none absolute inset-y-0 left-1 w-px bg-white/20" />
      <span className="pointer-events-none absolute inset-2 rounded-sm border border-amber-100/25" />
      <span className="font-display text-xs font-bold leading-tight text-amber-50 line-clamp-4 drop-shadow-sm">
        {title}
      </span>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-parchment-200 pb-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Toast({ message, kind }: { message: string; kind: 'success' | 'error' }) {
  if (!message) return null;
  const cls =
    kind === 'success'
      ? 'border-pine-600/30 bg-pine-600/10 text-pine-800'
      : 'border-brick-500/30 bg-brick-500/10 text-brick-600';
  return <div className={`rounded-xl border px-4 py-2.5 text-sm ${cls}`}>{message}</div>;
}

export function StatusChip({ status }: { status: string }) {
  const map: Record<string, string> = {
    borrowed: 'bg-brass-500/15 text-brass-600',
    returned: 'bg-pine-600/15 text-pine-700',
    admin: 'bg-brick-500/15 text-brick-600',
    member: 'bg-ink-700/10 text-ink-700',
  };
  return <span className={`chip ${map[status] || 'bg-parchment-200 text-ink-700'}`}>{status}</span>;
}
