import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { ProductCard } from '@/components/product/ProductCard';
import { toCardData } from '@/lib/queries';
import { EmptyState } from '@/components/ui/EmptyState';

export const dynamic = 'force-dynamic';

export default async function FavoritesPage() {
  const user = await requireUser();

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: {
      product: {
        include: {
          category: { select: { name: true, slug: true } },
          shop: { select: { name: true, slug: true } },
          ratings: { select: { score: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const items = favorites
    .filter((f) => f.product?.published)
    .map((f) => toCardData(f.product, { favoritedIds: new Set([f.productId]) }));

  return (
    <div>
      <h2 className="mb-4 text-xl font-bold text-white">❤️ Избранное</h2>
      {items.length === 0 ? (
        <EmptyState icon="❤️" title="Нет избранных товаров" subtitle="Добавляйте понравившиеся товары из каталога" actionHref="/catalog" actionLabel="В каталог →" />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
