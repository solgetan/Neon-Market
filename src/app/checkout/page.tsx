'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { ProductImage } from '@/components/ui/ProductImage';
import { EmptyState } from '@/components/ui/EmptyState';
import { toast } from '@/components/ui/Toast';
import { formatPrice, formatFileSize } from '@/lib/format';

interface Item {
  id: string;
  product: {
    id: string;
    title: string;
    slug: string;
    price: number;
    previewImage: string | null;
    fileExt: string;
    fileSize: number;
    shop: { name: string };
  };
}

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [cartRes, me] = await Promise.all([
          fetch('/api/cart'),
          fetch('/api/me'),
        ]);
        const cart = await cartRes.json();
        const user = await me.json();
        setItems(cart.items ?? []);
        setBalance(user.balance ?? 0);
      } catch {
        toast.error('Не удалось загрузить корзину');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const total = items.reduce((s, i) => s + i.product.price, 0);
  const enough = balance >= total;

  async function pay() {
    setSubmitting(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIds: items.map((i) => i.product.id) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Покупка успешна! Приобретено товаров: ${data.count}`);
      router.push('/profile/purchases');
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="grid h-64 place-items-center text-slate-500">Загрузка…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-3xl font-black text-white">💳 Оформление покупки</h1>

      {items.length === 0 ? (
        <EmptyState
          icon="🛒"
          title="Корзина пуста"
          subtitle="Добавьте товары перед оформлением"
          actionHref="/catalog"
          actionLabel="В каталог →"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                  {item.product.previewImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.product.previewImage} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <ProductImage seed={item.product.id} className="h-full w-full" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white line-clamp-1">{item.product.title}</p>
                  <p className="text-xs text-slate-500">{item.product.shop.name}</p>
                  <p className="text-xs text-slate-500">{item.product.fileExt.toUpperCase()} · {formatFileSize(item.product.fileSize)}</p>
                </div>
                <p className="font-bold text-neon">{formatPrice(item.product.price)}</p>
              </div>
            ))}
          </div>

          <div className="lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-2xl border border-ink-700/70 bg-ink-800/60 p-5">
              <h2 className="text-lg font-bold text-white">Оплата</h2>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Товаров</span><span className="text-white">{items.length}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Сумма</span><span className="text-white font-semibold">{formatPrice(total)}</span></div>
                <div className="my-2 h-px bg-ink-700/60" />
                <div className="flex justify-between"><span className="text-slate-400">Баланс</span><span className={enough ? 'text-emerald-400' : 'text-red-400'}>{formatPrice(balance)}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">После оплаты</span><span className={enough ? 'text-emerald-400' : 'text-red-400'}>{formatPrice(balance - total)}</span></div>
              </div>
              {!enough && (
                <p className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  Недостаточно средств.{' '}
                  <Link href="/profile/balance" className="underline">Пополнить →</Link>
                </p>
              )}
              <Button fullWidth size="lg" className="mt-4" onClick={pay} loading={submitting} disabled={!enough}>
                Оплатить {formatPrice(total)}
              </Button>
              <Link href="/cart" className="mt-2 block text-center text-sm text-slate-400 hover:text-neon-purple">
                ← Назад в корзину
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
