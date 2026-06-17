import Link from 'next/link';

export function EmptyState({
  icon,
  title,
  subtitle,
  actionHref,
  actionLabel,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-ink-700 py-20 text-center">
      <p className="text-6xl">{icon}</p>
      <p className="mt-4 text-xl font-bold text-white">{title}</p>
      {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-5 rounded-xl bg-gradient-neon px-6 py-2.5 text-sm font-semibold text-white shadow-neon transition-all hover:shadow-neon-lg"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
