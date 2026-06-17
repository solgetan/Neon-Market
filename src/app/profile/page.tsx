import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { formatPrice } from '@/lib/format';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const user = await requireUser();

  const [orderCount, favCount, cartCount] = await Promise.all([
    prisma.order.count({ where: { userId: user.id } }),
    prisma.favorite.count({ where: { userId: user.id } }),
    prisma.cartItem.count({ where: { userId: user.id } }),
  ]);

  const roleLabel = user.role === 'ADMIN' ? '👑 Администратор' : user.role === 'MANAGER' ? '🔧 Менеджер' : '👤 Пользователь';

  return (
    <div>
      <h2 className="mb-4 text-xl font-bold text-white">Обзор аккаунта</h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Баланс" value={formatPrice(user.balance)} icon="💰" color="purple" />
        <StatCard label="Покупок" value={String(orderCount)} icon="📦" link="/profile/purchases" color="cyan" />
        <StatCard label="Избранное" value={String(favCount)} icon="❤️" link="/profile/favorites" color="pink" />
        <StatCard label="В корзине" value={String(cartCount)} icon="🛒" link="/cart" color="green" />
      </div>

      <Card className="mt-6 p-5">
        <h3 className="font-bold text-white">Информация</h3>
        <div className="mt-3 space-y-2 text-sm">
          <Row label="Имя" value={user.name ?? ''} />
          <Row label="Email" value={user.email ?? ''} />
          <Row label="Роль" value={roleLabel} />
        </div>
      </Card>
    </div>
  );
}

function StatCard({ label, value, icon, link, color }: {
  label: string; value: string; icon: string; link?: string; color: string;
}) {
  const colors: Record<string, string> = {
    purple: 'text-neon-purple',
    cyan: 'text-neon-cyan',
    pink: 'text-neon-pink',
    green: 'text-emerald-400',
  };
  const content = (
    <div className="rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4 transition-all hover:border-ink-600">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{icon}</span>
        <span className="text-sm text-slate-400">{label}</span>
      </div>
      <p className={`mt-2 text-2xl font-black ${colors[color] ?? 'text-white'}`}>{value}</p>
    </div>
  );
  return link ? <Link href={link}>{content}</Link> : content;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-ink-900/50 px-3 py-2">
      <span className="text-slate-500 w-20 shrink-0">{label}</span>
      <span className="text-slate-200">{value}</span>
    </div>
  );
}
