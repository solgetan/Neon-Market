import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/session';
import { formatPrice, formatFileSize } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProductImage } from '@/components/ui/ProductImage';
import { EmptyState } from '@/components/ui/EmptyState';
import { DeleteProductButton } from '@/components/manager/DeleteProductButton';
import type { Role } from '@prisma/client';

export const dynamic = 'force-dynamic';

export default async function ManagerProductsPage() {
  const user = await requireRole(['MANAGER', 'ADMIN'] as Role[]);

  const shop = user.role === 'MANAGER'
    ? await prisma.shop.findFirst({ where: { managerId: user.id } })
    : null;

  const products = await prisma.product.findMany({
    where: shop ? { shopId: shop.id } : {},
    include: {
      category: { select: { name: true } },
      ratings: { select: { score: true } },
      _count: { select: { orderItems: true, downloads: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Мои товары ({products.length})</h2>
        <Link href="/manager/products/new">
          <Button>+ Добавить товар</Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState icon="🛍️" title="Нет товаров" subtitle="Создайте первый товар для вашего магазина" actionHref="/manager/products/new" actionLabel="+ Добавить товар" />
      ) : (
        <div className="space-y-3">
          {products.map((p) => {
            const scores = p.ratings.map((r) => r.score);
            const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
            return (
              <div key={p.id} className="flex gap-4 rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                  {p.previewImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.previewImage} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <ProductImage seed={p.id} className="h-full w-full" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Link href={`/product/${p.slug}`} className="font-semibold text-white hover:text-neon-purple line-clamp-1">
                      {p.title}
                    </Link>
                    {!p.published && <Badge color="amber">Черновик</Badge>}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>{p.category.name}</span>
                    <span>·</span>
                    <span>{formatPrice(p.price)}</span>
                    <span>·</span>
                    <span>{p.fileExt.toUpperCase()} · {formatFileSize(p.fileSize)}</span>
                    <span>·</span>
                    <span>★ {avg.toFixed(1)} ({scores.length})</span>
                    <span>·</span>
                    <span>Продаж: {p._count.orderItems}</span>
                    <span>·</span>
                    <span>Скач.: {p._count.downloads}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link href={`/manager/products/${p.id}/edit`} className="rounded-lg border border-ink-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-neon-purple/50 hover:text-white">
                    ✏️ Ред.
                  </Link>
                  <DeleteProductButton productId={p.id} productTitle={p.title} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
