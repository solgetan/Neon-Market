import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-700/60 bg-ink-950/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-neon text-lg font-black text-white">N</span>
            <span className="text-xl font-black text-neon">Neon Market</span>
          </div>
          <p className="mt-3 max-w-md text-sm text-slate-400">
            Маркетплейс цифровых товаров: графика, 3D-модели, электронные книги и многое другое.
            Покупайте мгновенно и скачивайте сразу после оплаты.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-300">Каталог</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/catalog" className="hover:text-neon-purple">Все товары</Link></li>
            <li><Link href="/catalog?category=graphics" className="hover:text-neon-purple">Графика</Link></li>
            <li><Link href="/catalog?category=3d-printing" className="hover:text-neon-purple">3D печать</Link></li>
            <li><Link href="/catalog?category=ebooks" className="hover:text-neon-purple">Электронные книги</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-300">Аккаунт</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/login" className="hover:text-neon-purple">Войти</Link></li>
            <li><Link href="/register" className="hover:text-neon-purple">Регистрация</Link></li>
            <li><Link href="/cart" className="hover:text-neon-purple">Корзина</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-700/60 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Neon Market. Учебный проект.
      </div>
    </footer>
  );
}
