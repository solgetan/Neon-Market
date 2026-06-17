import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { slugify } from '@/lib/format';

// GET — все товары (для админа) или товары магазина менеджера (для менеджера)
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const q = searchParams.get('q');
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const pageSize = 20;

  const where: Record<string, unknown> = {};

  // Фильтр по магазину для менеджера
  if (session.user.role === 'MANAGER') {
    const shop = await prisma.shop.findFirst({ where: { managerId: session.user.id } });
    if (!shop) return NextResponse.json({ products: [], total: 0 });
    where.shopId = shop.id;
  }

  if (category) {
    where.category = { slug: category };
  }
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
    ];
  }

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: {
        category: { select: { name: true, slug: true } },
        shop: { select: { name: true } },
        ratings: { select: { score: true } },
        _count: { select: { downloads: true, orderItems: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return NextResponse.json({ products, total, page, pageSize });
}
