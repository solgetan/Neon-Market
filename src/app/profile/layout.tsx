import { requireUser } from '@/lib/session';
import { ProfileNav } from '@/components/profile/ProfileNav';
import { formatPrice } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-neon text-2xl font-black text-white shadow-neon">
          {user.name?.[0]?.toUpperCase() ?? 'U'}
        </span>
        <div>
          <h1 className="text-2xl font-black text-white">{user.name ?? 'Без имени'}</h1>
          <p className="text-sm text-slate-400">{user.email ?? ''}</p>
        </div>
        <div className="ml-auto rounded-xl border border-ink-700 bg-ink-800/60 px-4 py-2 text-right">
          <p className="text-xs text-slate-500">Баланс</p>
          <p className="text-lg font-bold text-neon">{formatPrice(user.balance)}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <ProfileNav role={user.role} />
        <div>{children}</div>
      </div>
    </div>
  );
}
