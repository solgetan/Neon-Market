'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProductImage } from '@/components/ui/ProductImage';
import { StarRating } from '@/components/ui/StarRating';
import { Badge } from '@/components/ui/Badge';
import { formatPrice, formatFileSize } from '@/lib/format';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import { toast } from '@/components/ui/Toast';

export interface ProductCardData {
  id: string;
  title: string;
  slug: string;
  price: number;
  previewImage: string | null;
  fileExt: string;
  fileSize: number;
  category?: { name: string } | null;
  shop?: { name: string } | null;
  avgRating?: number;
  ratingCount?: number;
  favorited?: boolean;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [fav, setFav] = useState(!!product.favorited);
  const [favLoading, setFavLoading] = useState(false);

  async function toggleFav(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!session) {
      router.push('/login?callbackUrl=/catalog');
      return;
    }
    setFavLoading(true);
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      setFav(data.favorited);
      toast.success(data.favorited ? 'Добавлено в избранное' : 'Убрано из избранного');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setFavLoading(false);
    }
  }

  return (
    <Link href={`/product/${product.slug}`} className="group block h-full">
      <div className="card-hover flex h-full flex-col overflow-hidden rounded-2xl border border-ink-700/70 bg-ink-800/60">
        <div className="relative aspect-[4/3] overflow-hidden">
          {product.previewImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.previewImage} alt={product.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <ProductImage seed={product.id} label={product.title} className="h-full w-full" />
          )}
          <button
            onClick={toggleFav}
            disabled={favLoading}
            aria-label="В избранное"
            className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full backdrop-blur-md transition-all ${
              fav ? 'bg-neon-pink/90 text-white shadow-neon-pink' : 'bg-black/40 text-white/80 hover:bg-black/60'
            }`}
          >
            {fav ? '♥' : '♡'}
          </button>
          <div className="absolute left-3 top-3">
            <Badge color="slate" className="bg-black/50 backdrop-blur-md">{product.fileExt.toUpperCase()}</Badge>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 font-semibold text-white group-hover:text-neon-purple transition-colors">
            {product.title}
          </h3>
          {product.shop && (
            <p className="mt-1 truncate text-xs text-slate-500">{product.shop.name}</p>
          )}
          <div className="mt-2">
            <StarRating value={product.avgRating ?? 0} count={product.ratingCount ?? 0} />
          </div>
          <div className="mt-auto flex items-end justify-between pt-3">
            <div>
              <p className="text-lg font-bold text-neon">{formatPrice(product.price)}</p>
              <p className="text-xs text-slate-500">{formatFileSize(product.fileSize)}</p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
