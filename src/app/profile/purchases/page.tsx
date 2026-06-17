import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { formatPrice, formatFileSize } from '@/lib/format';
import { ProductImage } from '@/components/ui/ProductImage';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';

export const dynamic = 'force-dynamic';

export default async function PurchasesPage() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: 'desc' },
  });

  if (orders.length === 0) {
    return (
      <div>
        <h2 className="mb-4 text-xl font-bold text-white">📦 Мои покупки</h2>
        <EmptyState icon="📦" title="Нет покупок" subtitle="Приобретённые товары появятся здесь" actionHref="/catalog" actionLabel="В каталог →" />
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4 text-xl font-bold text-white">📦 Мои покупки</h2>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-2xl border border-ink-700/70 bg-ink-800/60 overflow-hidden">
            <div className="flex items-center justify-between border-b border-ink-700/50 px-4 py-3">
              <div className="flex items-center gap-3">
                <Badge color="green">Оплачен</Badge>
                <span className="text-xs text-slate-500">
                  {new Date(order.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <span className="font-bold text-neon">{formatPrice(order.total)}</span>
            </div>
            <div className="divide-y divide-ink-700/50">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4">
                  <Link href={`/product/${item.product.slug}`} className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    {item.product.previewImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.product.previewImage} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <ProductImage seed={item.product.id} className="h-full w-full" />
                    )}
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.product.slug}`} className="font-semibold text-white line-clamp-1 hover:text-neon-purple">
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-500">{item.product.fileExt.toUpperCase()} · {formatFileSize(item.product.fileSize)}</p>
                  </div>
                  <span className="text-sm text-slate-400 shrink-0">{formatPrice(item.price)}</span>
                  <a
                    href={`/api/downloads/${item.productId}`}
                    className="shrink-0 rounded-lg bg-gradient-neon px-3 py-2 text-xs font-semibold text-white shadow-neon transition-all hover:shadow-neon-lg"
                    download
                  >
                    ⬇ Скачать
                  </a>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
