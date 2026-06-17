import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { fetchCatalog, toCardData } from '@/lib/queries';
import { ProductCard } from '@/components/product/ProductCard';
import { getSession } from '@/lib/session';
import { CatalogFiltersClient } from '@/components/product/CatalogFilters';

export const dynamic = 'force-dynamic';

interface SearchParams {
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: string;
  page?: string;
}

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await getSession();

  const minPrice = searchParams.min ? Math.round(Number(searchParams.min) * 100) : undefined;
  const maxPrice = searchParams.max ? Math.round(Number(searchParams.max) * 100) : undefined;
  const sort = (['new', 'price_asc', 'price_desc', 'rating'].includes(searchParams.sort ?? '')
    ? searchParams.sort
    : 'new') as 'new' | 'price_asc' | 'price_desc' | 'rating';
  const page = Math.max(1, Number(searchParams.page) || 1);

  const [result, categories, favIds, ownedIds] = await Promise.all([
    fetchCatalog({
      q: searchParams.q,
      category: searchParams.category,
      minPrice,
      maxPrice,
      sort,
      page,
      pageSize: 12,
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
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

  const opts = {
    favoritedIds: new Set(favIds.map((f) => f.productId)),
    ownedIds: new Set(ownedIds.map((o) => o.productId)),
  };

  const activeCategory = categories.find((c) => c.slug === searchParams.category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <nav className="text-sm text-slate-500">
          <Link href="/" className="hover:text-neon-purple">Главная</Link> / <span className="text-slate-300">Каталог</span>
          {activeCategory && <> / <span className="text-neon-purple">{activeCategory.name}</span></>}
        </nav>
        <h1 className="mt-2 text-3xl font-black text-white">
          {activeCategory ? activeCategory.icon + ' ' + activeCategory.name : 'Все товары'}
        </h1>
        <p className="mt-1 text-sm text-slate-400">Найдено товаров: {result.total}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        {/* Фильтры */}
        <CatalogFiltersClient categories={categories} current={searchParams} />

        {/* Список */}
        <div>
          {result.products.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-ink-700 py-24 text-center">
              <p className="text-5xl">🔍</p>
              <p className="mt-4 text-lg font-semibold text-white">Ничего не найдено</p>
              <p className="mt-1 text-sm text-slate-400">Попробуйте изменить параметры поиска</p>
              <Link href="/catalog" className="mt-4 rounded-xl bg-gradient-neon px-5 py-2.5 text-sm font-semibold text-white shadow-neon">
                Сбросить фильтры
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {result.products.map((p) => (
                  <ProductCard key={p.id} product={toCardData(p, opts)} />
                ))}
              </div>

              {/* Пагинация */}
              {result.totalPages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  {Array.from({ length: result.totalPages }).map((_, i) => {
                    const n = i + 1;
                    const params = new URLSearchParams(
                      Object.entries(searchParams).filter(([, v]) => v).reduce((a, [k, v]) => ({ ...a, [k]: v }), {})
                    );
                    params.set('page', String(n));
                    const active = n === page;
                    return (
                      <Link
                        key={n}
                        href={`/catalog?${params.toString()}`}
                        className={`grid h-10 w-10 place-items-center rounded-xl border text-sm font-semibold transition-all ${
                          active
                            ? 'border-neon-purple bg-gradient-neon text-white shadow-neon'
                            : 'border-ink-700 text-slate-300 hover:border-neon-purple/50 hover:text-white'
                        }`}
                      >
                        {n}
                      </Link>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
