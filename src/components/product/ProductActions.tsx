'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/Button';
import { StarRating } from '@/components/ui/StarRating';
import { Modal } from '@/components/ui/Modal';
import { toast } from '@/components/ui/Toast';
import { formatPrice } from '@/lib/format';

interface Props {
  product: { id: string; title: string; price: number; slug: string };
  initial: { favorited: boolean; inCart: boolean; owned: boolean; myScore: number };
}

export function ProductActions({ product, initial }: Props) {
  const { data: session } = useSession();
  const router = useRouter();
  const [fav, setFav] = useState(initial.favorited);
  const [inCart, setInCart] = useState(initial.inCart);
  const [myScore, setMyScore] = useState(initial.myScore);
  const [loading, setLoading] = useState<string | null>(null);
  const [buyOpen, setBuyOpen] = useState(false);

  function needLogin(): boolean {
    if (!session) {
      toast.info('Войдите, чтобы продолжить');
      router.push(`/login?callbackUrl=/product/${product.slug}`);
      return true;
    }
    return false;
  }

  async function toggleFav() {
    if (needLogin()) return;
    setLoading('fav');
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFav(data.favorited);
      toast.success(data.favorited ? 'Добавлено в избранное' : 'Убрано из избранного');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setLoading(null);
    }
  }

  async function toggleCart() {
    if (needLogin()) return;
    setLoading('cart');
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setInCart(data.inCart);
      toast.success(data.inCart ? 'Добавлено в корзину' : 'Убрано из корзины');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setLoading(null);
    }
  }

  async function rate(score: number) {
    if (needLogin()) return;
    setLoading('rate');
    try {
      const res = await fetch('/api/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, score }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMyScore(data.score);
      toast.success('Спасибо за оценку!');
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setLoading(null);
    }
  }

  async function buyNow() {
    setBuyOpen(false);
    if (needLogin()) return;
    setLoading('buy');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIds: [product.id] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Покупка успешна! Товар доступен для скачивания.');
      router.push('/profile/purchases');
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setLoading(null);
    }
  }

  const balance = (session?.user?.balance ?? 0);
  const enough = balance >= product.price;

  return (
    <div className="mt-6 space-y-4">
      {/* Оценка товара */}
      <div className="flex items-center gap-3 rounded-xl border border-ink-700/70 bg-ink-800/50 p-3">
        <span className="text-sm text-slate-400">Ваша оценка:</span>
        <StarRating value={myScore} interactive onRate={rate} size="md" />
        {loading === 'rate' && <span className="text-xs text-slate-500">Сохранение…</span>}
      </div>

      {/* Кнопки */}
      {initial.owned ? (
        <a href={`/api/downloads/${product.id}`} download className="block">
          <Button size="lg" fullWidth className="bg-gradient-neon">
            ⬇ Скачать товар
          </Button>
        </a>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={toggleCart} variant={inCart ? 'secondary' : 'outline'} size="lg" loading={loading === 'cart'}>
              {inCart ? '✓ В корзине' : '🛒 В корзину'}
            </Button>
            <Button onClick={() => setBuyOpen(true)} size="lg" loading={loading === 'buy'}>
              Купить сразу
            </Button>
          </div>
          <Button onClick={toggleFav} variant="ghost" fullWidth loading={loading === 'fav'}>
            {fav ? '♥ В избранном' : '♡ В избранное'}
          </Button>
        </>
      )}

      {/* Модалка подтверждения покупки */}
      <Modal open={buyOpen} onClose={() => setBuyOpen(false)} title="Подтверждение покупки">
        <div className="space-y-4">
          <div className="rounded-xl border border-ink-700 bg-ink-800/50 p-4">
            <p className="font-semibold text-white">{product.title}</p>
            <p className="mt-1 text-2xl font-black text-neon">{formatPrice(product.price)}</p>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">Ваш баланс:</span>
            <span className={enough ? 'text-emerald-400' : 'text-red-400'}>{formatPrice(balance)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">После покупки:</span>
            <span className={enough ? 'text-emerald-400' : 'text-red-400'}>{formatPrice(balance - product.price)}</span>
          </div>
          {!enough && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              Недостаточно средств.{' '}
              <a href="/profile/balance" className="underline">Пополнить баланс →</a>
            </p>
          )}
          <div className="flex gap-3">
            <Button variant="ghost" fullWidth onClick={() => setBuyOpen(false)}>Отмена</Button>
            <Button fullWidth onClick={buyNow} disabled={!enough}>Оплатить</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
