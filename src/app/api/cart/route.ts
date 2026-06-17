import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

const schema = z.object({ productId: z.string() });

// GET — содержимое корзины
export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const items = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        include: {
          category: { select: { name: true, slug: true } },
          shop: { select: { name: true, slug: true } },
          ratings: { select: { score: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const total = items.reduce((sum, i) => sum + (i.product?.price ?? 0), 0);
  return NextResponse.json({ items, total });
}

// POST — переключить товар в корзине
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные данные' }, { status: 400 });
  }

  const productId = parsed.data.productId;
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId: session.user.id, productId } },
  });

  if (existing) {
    await prisma.cartItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ inCart: false });
  }

  await prisma.cartItem.create({ data: { userId: session.user.id, productId } });
  return NextResponse.json({ inCart: true });
}
