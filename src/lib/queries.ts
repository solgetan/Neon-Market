import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// Общий select для карточек товаров с агрегатами рейтинга
export const productWithStats = Prisma.validator<Prisma.ProductDefaultArgs>()({
  include: {
    category: { select: { name: true, slug: true } },
    shop: { select: { name: true, slug: true } },
    ratings: { select: { score: true } },
  },
});

export type ProductWithStats = Prisma.ProductGetPayload<typeof productWithStats>;

// Превратить товар с массивом оценок в данные для карточки
export function toCardData(
  p: ProductWithStats,
  opts?: { favoritedIds?: Set<string>; ownedIds?: Set<string> }
) {
  const scores = p.ratings.map((r) => r.score);
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    price: p.price,
    previewImage: p.previewImage,
    fileExt: p.fileExt,
    fileSize: p.fileSize,
    category: p.category,
    shop: p.shop,
    avgRating: avg,
    ratingCount: scores.length,
    favorited: opts?.favoritedIds?.has(p.id) ?? false,
    owned: opts?.ownedIds?.has(p.id) ?? false,
  };
}

// Параметры фильтрации каталога
export interface CatalogFilters {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'new' | 'price_asc' | 'price_desc' | 'rating';
  page?: number;
  pageSize?: number;
}

export async function fetchCatalog(filters: CatalogFilters) {
  const { q, category, minPrice, maxPrice, sort = 'new', page = 1, pageSize = 12 } = filters;

  const where: Prisma.ProductWhereInput = { published: true };
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
    ];
  }
  if (category) {
    where.category = { slug: category };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === 'price_asc' ? { price: 'asc' } :
    sort === 'price_desc' ? { price: 'desc' } :
    sort === 'rating' ? { ratings: { _count: 'desc' } } :
    { createdAt: 'desc' };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: {
        category: { select: { name: true, slug: true } },
        shop: { select: { name: true, slug: true } },
        ratings: { select: { score: true } },
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { products, total, page, pageSize, totalPages: Math.ceil(total / pageSize) || 1 };
}
