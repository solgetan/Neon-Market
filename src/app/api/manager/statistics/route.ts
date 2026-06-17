import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

// GET — статистика по товарам магазина менеджера
export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }
  if (session.user.role !== 'MANAGER' && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  // Для админа: можно передать shopId через query, но по умолчанию — все магазины
  const shop = session.user.role === 'MANAGER'
    ? await prisma.shop.findFirst({ where: { managerId: session.user.id } })
    : null;

  if (session.user.role === 'MANAGER' && !shop) {
    return NextResponse.json({ error: 'Магазин не найден' }, { status: 404 });
  }

  const shopId = shop?.id;

  // Общие агрегаты
  const [totalProducts, totalSales, totalRevenue, totalDownloads, avgRating] = await Promise.all([
    prisma.product.count({ where: shopId ? { shopId } : {} }),
    prisma.orderItem.count({
      where: shopId ? { product: { shopId } } : {},
    }),
    prisma.orderItem.aggregate({
      _sum: { price: true },
      where: shopId ? { product: { shopId } } : {},
    }),
    prisma.download.count({
      where: shopId ? { product: { shopId } } : {},
    }),
    // Средний рейтинг всех товаров магазина
    prisma.rating.aggregate({
      _avg: { score: true },
      where: shopId ? { product: { shopId } } : {},
    }),
  ]);

  // Статистика по каждому товару
  const productStats = await prisma.product.findMany({
    where: shopId ? { shopId } : {},
    include: {
      ratings: { select: { score: true } },
      _count: { select: { orderItems: true, downloads: true, favorites: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const topProducts = productStats
    .map((p) => {
      const scores = p.ratings.map((r) => r.score);
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      const revenue = 0; // посчитаем ниже
      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        price: p.price,
        avgRating: avg,
        ratingCount: scores.length,
        sales: p._count.orderItems,
        downloads: p._count.downloads,
        favorites: p._count.favorites,
        published: p.published,
      };
    })
    .sort((a, b) => b.sales - a.sales);

  return NextResponse.json({
    overview: {
      totalProducts,
      totalSales,
      totalRevenue: totalRevenue._sum.price ?? 0,
      totalDownloads,
      avgRating: avgRating._avg.score ?? 0,
    },
    topProducts,
    shopName: shop?.name ?? 'Все магазины',
  });
}
