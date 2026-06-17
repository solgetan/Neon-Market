import { requireRole } from '@/lib/session';
import { ProfileNav } from '@/components/profile/ProfileNav';
import { redirect } from 'next/navigation';
import type { Role } from '@prisma/client';

export const dynamic = 'force-dynamic';

export default async function ManagerLayout({ children }: { children: React.ReactNode }) {
  let user;
  try {
    user = await requireRole(['MANAGER', 'ADMIN'] as Role[]);
  } catch {
    redirect('/');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-neon text-2xl font-black text-white shadow-neon">
          🔧
        </span>
        <div>
          <h1 className="text-2xl font-black text-white">Кабинет менеджера</h1>
          <p className="text-sm text-slate-400">Управление товарами вашего магазина</p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <ProfileNav role={user.role} />
        <div>{children}</div>
      </div>
    </div>
  );
}
