import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/product/ProductCard';
import { toCardData } from '@/lib/queries';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSession();

  // Параллельно: категории, хиты (по числу оценок), новинки
  const [categories, topProducts, newProducts, userFavIds, userOwnedIds] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.product.findMany({
      where: { published: true },
      include: {
        category: { select: { name: true, slug: true } },
        shop: { select: { name: true, slug: true } },
        ratings: { select: { score: true } },
      },
      orderBy: { ratings: { _count: 'desc' } },
      take: 8,
    }),
    prisma.product.findMany({
      where: { published: true },
      include: {
        category: { select: { name: true, slug: true } },
        shop: { select: { name: true, slug: true } },
        ratings: { select: { score: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
    session?.user?.id
      ? prisma.favorite.findMany({ where: { userId: session.user.id }, select: { productId: true } })
      : Promise.resolve([]),
    session?.user?.id
      ? prisma.orderItem.findMany({
          where: { order: { userId: session.user.id } },
          select: { productId: true },
          distinct: ['productId'],
        })
      : Promise.resolve([]),
  ]);

  const favIds = new Set(userFavIds.map((f) => f.productId));
  const ownedIds = new Set(userOwnedIds.map((o) => o.productId));
  const opts = { favoritedIds: favIds, ownedIds };

  return (
    <div>
      {/* ── HERO ── */}
      <section className="relative overflow-hidden grid-bg">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink-950" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-neon-purple/40 bg-neon-purple/10 px-4 py-1.5 text-sm text-neon-purple">
            ✨ Цифровые товары с мгновенной загрузкой
          </div>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-black leading-tight text-white sm:text-6xl">
            Маркетплейс цифровых товаров в стиле{' '}
            <span className="text-neon">неон</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Графика, 3D-модели, электронные книги, шаблоны и многое другое.
            Покупайте за секунды и скачивайте сразу после оплаты.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/catalog" className="rounded-xl bg-gradient-neon px-7 py-3.5 font-semibold text-white shadow-neon transition-all hover:shadow-neon-lg hover:brightness-110">
              Открыть каталог →
            </Link>
            {!session && (
              <Link href="/register" className="rounded-xl border border-ink-700 px-7 py-3.5 font-semibold text-slate-200 transition-colors hover:border-neon-purple/50 hover:text-white">
                Создать аккаунт
              </Link>
            )}
          </div>

          {/* Статистика */}
          <div className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4">
            <Stat value={`${categories.length}`} label="категорий" />
            <Stat value="тысячи" label="товаров" />
            <Stat value="24/7" label="мгновенная загрузка" />
          </div>
        </div>
      </section>

      {/* ── КАТЕГОРИИ ── */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <SectionHeader title="Категории" subtitle="Выберите направление" />
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/catalog?category=${c.slug}`}
              className="group flex items-center gap-3 rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4 transition-all hover:-translate-y-0.5 hover:border-neon-purple/50 hover:shadow-neon"
            >
              <span className="text-3xl">{c.icon ?? '📦'}</span>
              <div>
                <p className="font-semibold text-white group-hover:text-neon-purple">{c.name}</p>
                <p className="text-xs text-slate-500">Перейти →</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── ХИТЫ ── */}
      {topProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <SectionHeader title="🔥 Популярные товары" subtitle="Самые оцениваемые" link="/catalog?sort=rating" />
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {topProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={toCardData(p, opts)} />
            ))}
          </div>
        </section>
      )}

      {/* ── НОВИНКИ ── */}
      {newProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <SectionHeader title="🆕 Новинки" subtitle="Свежее поступление" link="/catalog?sort=new" />
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newProducts.map((p) => (
              <ProductCard key={p.id} product={toCardData(p, opts)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-ink-700/60 bg-ink-800/40 px-4 py-3">
      <p className="text-2xl font-black text-neon">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  );
}

function SectionHeader({ title, subtitle, link }: { title: string; subtitle?: string; link?: string }) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-2xl font-black text-white sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      </div>
      {link && (
        <Link href={link} className="text-sm font-medium text-neon-purple hover:text-neon-pink">
          Смотреть все →
        </Link>
      )}
    </div>
  );
}
