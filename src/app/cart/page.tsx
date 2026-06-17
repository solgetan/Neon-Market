import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { formatPrice, formatFileSize } from '@/lib/format';
import { ProductImage } from '@/components/ui/ProductImage';
import { CartActions } from '@/components/product/CartActions';
import { EmptyState } from '@/components/ui/EmptyState';

export const dynamic = 'force-dynamic';

export default async function CartPage() {
  const user = await requireUser();

  const items = await prisma.cartItem.findMany({
    where: { userId: user.id },
    include: {
      product: {
        include: { shop: { select: { name: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const total = items.reduce((s, i) => s + (i.product?.price ?? 0), 0);
  const enough = user.balance >= total;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-3xl font-black text-white">🛒 Корзина</h1>

      {items.length === 0 ? (
        <EmptyState
          icon="🛒"
          title="Корзина пуста"
          subtitle="Добавьте товары из каталога"
          actionHref="/catalog"
          actionLabel="В каталог →"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Список */}
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4">
                <Link href={`/product/${item.product.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                  {item.product.previewImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.product.previewImage} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <ProductImage seed={item.product.id} className="h-full w-full" />
                  )}
                </Link>
                <div className="flex flex-1 flex-col">
                  <Link href={`/product/${item.product.slug}`} className="font-semibold text-white hover:text-neon-purple line-clamp-1">
                    {item.product.title}
                  </Link>
                  <p className="text-xs text-slate-500">{item.product.shop.name}</p>
                  <p className="text-xs text-slate-500">{item.product.fileExt.toUpperCase()} · {formatFileSize(item.product.fileSize)}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <p className="text-lg font-bold text-neon">{formatPrice(item.product.price)}</p>
                    <CartActions productId={item.product.id} initialInCart />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Итого */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-2xl border border-ink-700/70 bg-ink-800/60 p-5">
              <h2 className="text-lg font-bold text-white">Итого</h2>
              <div className="mt-3 space-y-2 text-sm">
                <Row label={`Товаров: ${items.length}`} value={formatPrice(total)} />
                <div className="my-2 h-px bg-ink-700/60" />
                <Row label="Ваш баланс" value={formatPrice(user.balance)} valueClass={enough ? 'text-emerald-400' : 'text-red-400'} />
              </div>
              {!enough && (
                <p className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  Недостаточно средств.{' '}
                  <Link href="/profile/balance" className="underline">Пополнить →</Link>
                </p>
              )}
              <form action="/checkout" className="mt-4">
                <button
                  type="submit"
                  disabled={!enough}
                  className="w-full rounded-xl bg-gradient-neon px-5 py-3 font-semibold text-white shadow-neon transition-all hover:shadow-neon-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Оформить покупку
                </button>
              </form>
              <Link href="/catalog" className="mt-2 block text-center text-sm text-slate-400 hover:text-neon-purple">
                ← Продолжить покупки
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, valueClass = 'text-white' }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-400">{label}</span>
      <span className={`font-semibold ${valueClass}`}>{value}</span>
    </div>
  );
}
