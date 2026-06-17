'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function Header() {
  const { data: session } = useSession();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/catalog?q=${encodeURIComponent(search.trim())}`);
    } else {
      router.push('/catalog');
    }
  }

  const role = session?.user?.role;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/60 glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        {/* Логотип */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-neon text-lg font-black text-white shadow-neon">
            N
          </span>
          <span className="hidden text-xl font-black text-neon sm:inline">Neon Market</span>
        </Link>

        {/* Поиск */}
        <form onSubmit={onSearch} className="relative flex-1 max-w-xl">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск товаров..."
            className="w-full rounded-xl border border-ink-700 bg-ink-900/70 py-2 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-neon-purple/60 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
        </form>

        {/* Навигация */}
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link href="/catalog" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:text-white sm:inline-block">
            Каталог
          </Link>

          {session ? (
            <>
              {/* Корзина */}
              <Link href="/cart" className="relative grid h-10 w-10 place-items-center rounded-xl border border-ink-700 text-slate-300 transition-colors hover:border-neon-purple/50 hover:text-white" aria-label="Корзина">
                🛒
              </Link>

              {/* Меню профиля */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-xl border border-ink-700 px-2 py-1.5 transition-colors hover:border-neon-purple/50"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-neon text-sm font-bold text-white">
                    {session.user?.name?.[0]?.toUpperCase() ?? 'U'}
                  </span>
                  <span className="hidden text-sm font-medium text-slate-200 sm:inline">{session.user?.name}</span>
                  <span className="text-slate-500 text-xs">▾</span>
                </button>

                {menuOpen && (
                  <div className="modal-enter absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-ink-700 bg-ink-850 shadow-card">
                    <div className="border-b border-ink-700 px-4 py-3">
                      <p className="truncate text-sm font-semibold text-white">{session.user?.name}</p>
                      <p className="truncate text-xs text-slate-500">{session.user?.email}</p>
                      <p className="mt-1 text-xs text-neon-purple">
                        {role === 'ADMIN' ? '👑 Администратор' : role === 'MANAGER' ? '🔧 Менеджер' : '👤 Пользователь'}
                      </p>
                    </div>
                    <div className="py-1">
                      <MenuItem href="/profile" onClick={() => setMenuOpen(false)}>Личный кабинет</MenuItem>
                      <MenuItem href="/profile/favorites" onClick={() => setMenuOpen(false)}>❤ Избранное</MenuItem>
                      <MenuItem href="/profile/purchases" onClick={() => setMenuOpen(false)}>📦 Мои покупки</MenuItem>
                      <MenuItem href="/profile/balance" onClick={() => setMenuOpen(false)}>
                        💰 Баланс: {formatBalance(session.user?.balance ?? 0)}
                      </MenuItem>
                    </div>
                    {role === 'MANAGER' && (
                      <div className="border-t border-ink-700 py-1">
                        <MenuLabel>Магазин</MenuLabel>
                        <MenuItem href="/manager/products" onClick={() => setMenuOpen(false)}>Мои товары</MenuItem>
                        <MenuItem href="/manager/statistics" onClick={() => setMenuOpen(false)}>Статистика</MenuItem>
                      </div>
                    )}
                    {role === 'ADMIN' && (
                      <div className="border-t border-ink-700 py-1">
                        <MenuLabel>Администрирование</MenuLabel>
                        <MenuItem href="/admin/users" onClick={() => setMenuOpen(false)}>Пользователи</MenuItem>
                        <MenuItem href="/admin/categories" onClick={() => setMenuOpen(false)}>Категории</MenuItem>
                        <MenuItem href="/admin/shops" onClick={() => setMenuOpen(false)}>Магазины</MenuItem>
                      </div>
                    )}
                    <div className="border-t border-ink-700 py-1">
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="block w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-ink-800"
                      >
                        Выйти
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:text-white">
                Войти
              </Link>
              <Link href="/register" className="rounded-xl bg-gradient-neon px-4 py-2 text-sm font-semibold text-white shadow-neon transition-all hover:shadow-neon-lg hover:brightness-110">
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function MenuItem({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="block px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-ink-800 hover:text-white">
      {children}
    </Link>
  );
}

function MenuLabel({ children }: { children: React.ReactNode }) {
  return <p className="px-4 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{children}</p>;
}

function formatBalance(kopecks: number): string {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(kopecks / 100) + ' ₽';
}
