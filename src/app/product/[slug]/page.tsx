import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { ProductImage } from '@/components/ui/ProductImage';
import { Badge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { formatPrice, formatFileSize } from '@/lib/format';
import { ProductActions } from '@/components/product/ProductActions';
import { ProductCard } from '@/components/product/ProductCard';
import { toCardData } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const session = await getSession();

  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      category: true,
      shop: true,
      ratings: { include: { user: { select: { name: true } } }, orderBy: { createdAt: 'desc' } },
    },
  });

  if (!product || !product.published) {
    notFound();
  }

  // Состояния пользователя относительно товара
  const userId = session?.user?.id;
  const [favorite, myRating, owned, cartItem, related] = await Promise.all([
    userId
      ? prisma.favorite.findUnique({ where: { userId_productId: { userId, productId: product.id } } })
      : Promise.resolve(null),
    userId
      ? prisma.rating.findUnique({ where: { userId_productId: { userId, productId: product.id } } })
      : Promise.resolve(null),
    userId
      ? prisma.orderItem.findFirst({ where: { productId: product.id, order: { userId } } })
      : Promise.resolve(null),
    userId
      ? prisma.cartItem.findUnique({ where: { userId_productId: { userId, productId: product.id } } })
      : Promise.resolve(null),
    prisma.product.findMany({
      where: { published: true, categoryId: product.categoryId, NOT: { id: product.id } },
      include: {
        category: { select: { name: true, slug: true } },
        shop: { select: { name: true, slug: true } },
        ratings: { select: { score: true } },
      },
      take: 4,
    }),
  ]);

  const scores = product.ratings.map((r) => r.score);
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-neon-purple">Главная</Link> /{' '}
        <Link href={`/catalog?category=${product.category.slug}`} className="hover:text-neon-purple">{product.category.name}</Link> /{' '}
        <span className="text-slate-300">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Превью */}
        <div className="overflow-hidden rounded-2xl border border-ink-700/70">
          {product.previewImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.previewImage} alt={product.title} className="aspect-[4/3] w-full object-cover" />
          ) : (
            <ProductImage seed={product.id} label={product.title} className="aspect-[4/3] w-full" />
          )}
        </div>

        {/* Инфо */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="purple">{product.category.icon} {product.category.name}</Badge>
            <Badge color="slate">{product.fileExt.toUpperCase()} · {formatFileSize(product.fileSize)}</Badge>
            {owned && <Badge color="green">✓ Куплено</Badge>}
          </div>

          <h1 className="mt-4 text-3xl font-black text-white">{product.title}</h1>

          <div className="mt-3 flex items-center gap-4">
            <StarRating value={avg} count={scores.length} size="md" />
            <span className="text-sm text-slate-500">
              {scores.length > 0 ? `${scores.length} оценок` : 'нет оценок'}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
            <span className="text-slate-500">Магазин:</span>
            <Link href={`/catalog?shop=${product.shop.slug}`} className="font-medium text-neon-purple hover:text-neon-pink">
              {product.shop.name}
            </Link>
          </div>

          <div className="my-6 h-px bg-ink-700/60" />

          <p className="whitespace-pre-line text-slate-300 leading-relaxed">{product.description}</p>

          <div className="my-6 h-px bg-ink-700/60" />

          {/* Цена + действия */}
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Цена</p>
              <p className="text-4xl font-black text-neon">{formatPrice(product.price)}</p>
            </div>
          </div>

          <ProductActions
            product={{
              id: product.id,
              title: product.title,
              price: product.price,
              slug: product.slug,
            }}
            initial={{ favorited: !!favorite, inCart: !!cartItem, owned: !!owned, myScore: myRating?.score ?? 0 }}
          />
        </div>
      </div>

      {/* Оценки и отзывы */}
      <section className="mt-12">
        <h2 className="text-2xl font-black text-white">Оценки покупателей</h2>
        {product.ratings.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-ink-700 py-10 text-center text-slate-400">
            Пока нет оценок. Будьте первым!
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {product.ratings.map((r) => (
              <div key={r.id} className="flex items-center gap-3 rounded-xl border border-ink-700/70 bg-ink-800/50 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-neon font-bold text-white">
                  {r.user.name?.[0]?.toUpperCase() ?? 'U'}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{r.user.name}</p>
                  <StarRating value={r.score} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Похожие */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-black text-white">Похожие товары</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={toCardData(p)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
