'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/profile', label: 'Обзор', icon: '🏠', exact: true },
  { href: '/profile/favorites', label: 'Избранное', icon: '❤️' },
  { href: '/profile/purchases', label: 'Мои покупки', icon: '📦' },
  { href: '/profile/balance', label: 'Баланс', icon: '💰' },
];

const managerLinks = [
  { href: '/manager/products', label: 'Мои товары', icon: '🛍' },
  { href: '/manager/statistics', label: 'Статистика', icon: '📊' },
];

const adminLinks = [
  { href: '/admin/users', label: 'Пользователи', icon: '👥' },
  { href: '/admin/categories', label: 'Категории', icon: '🏷' },
  { href: '/admin/shops', label: 'Магазины', icon: '🏪' },
];

export function ProfileNav({ role }: { role: string }) {
  const pathname = usePathname();

  function isActive(href: string, exact?: boolean) {
    return exact ? pathname === href : pathname.startsWith(href);
  }

  return (
    <aside className="space-y-2 lg:sticky lg:top-20 lg:self-start">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Личное</p>
      <nav className="space-y-1">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive(l.href, l.exact)
                ? 'bg-neon-purple/20 text-neon-purple'
                : 'text-slate-400 hover:bg-ink-800 hover:text-white'
            }`}
          >
            <span>{l.icon}</span>
            {l.label}
          </Link>
        ))}
      </nav>

      {role === 'MANAGER' && (
        <>
          <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Магазин</p>
          <nav className="space-y-1">
            {managerLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  pathname.startsWith(l.href)
                    ? 'bg-neon-purple/20 text-neon-purple'
                    : 'text-slate-400 hover:bg-ink-800 hover:text-white'
                }`}
              >
                <span>{l.icon}</span>
                {l.label}
              </Link>
            ))}
          </nav>
        </>
      )}

      {role === 'ADMIN' && (
        <>
          <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Админ-панель</p>
          <nav className="space-y-1">
            {adminLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  pathname.startsWith(l.href)
                    ? 'bg-neon-purple/20 text-neon-purple'
                    : 'text-slate-400 hover:bg-ink-800 hover:text-white'
                }`}
              >
                <span>{l.icon}</span>
                {l.label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </aside>
  );
}
