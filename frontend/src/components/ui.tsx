import type { ReactNode } from 'react';

const colorMap: Record<string, string> = {
  indigo: 'from-indigo-500/30 to-indigo-700/30 text-indigo-200',
  emerald: 'from-emerald-500/30 to-emerald-700/30 text-emerald-200',
  sky: 'from-sky-500/30 to-sky-700/30 text-sky-200',
  amber: 'from-amber-500/30 to-amber-700/30 text-amber-200',
  rose: 'from-rose-500/30 to-rose-700/30 text-rose-200',
  violet: 'from-violet-500/30 to-violet-700/30 text-violet-200',
  cyan: 'from-cyan-500/30 to-cyan-700/30 text-cyan-200',
  orange: 'from-orange-500/30 to-orange-700/30 text-orange-200',
};

export function BookCover({ color, title }: { color: string; title: string }) {
  const cls = colorMap[color] || colorMap.indigo;
  return (
    <div className={`grid h-full w-full place-items-center bg-gradient-to-br ${cls} p-3 text-center`}>
      <span className="line-clamp-4 text-xs font-bold leading-tight">{title}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Toast({ message, kind }: { message: string; kind: 'success' | 'error' }) {
  if (!message) return null;
  const cls =
    kind === 'success'
      ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
      : 'border-rose-400/30 bg-rose-500/15 text-rose-200';
  return <div className={`rounded-xl border px-4 py-2.5 text-sm ${cls}`}>{message}</div>;
}

export function StatusChip({ status }: { status: string }) {
  const map: Record<string, string> = {
    borrowed: 'bg-amber-500/15 text-amber-300',
    returned: 'bg-emerald-500/15 text-emerald-300',
    admin: 'bg-fuchsia-500/15 text-fuchsia-300',
    member: 'bg-sky-500/15 text-sky-300',
  };
  return <span className={`chip ${map[status] || 'bg-white/10 text-slate-300'}`}>{status}</span>;
}
