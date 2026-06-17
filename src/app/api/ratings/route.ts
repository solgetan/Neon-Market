import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

const schema = z.object({
  productId: z.string(),
  score: z.number().int().min(1).max(5),
});

// POST — поставить/обновить оценку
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

  const { productId, score } = parsed.data;
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  const rating = await prisma.rating.upsert({
    where: { userId_productId: { userId: session.user.id, productId } },
    update: { score },
    create: { userId: session.user.id, productId, score },
  });

  return NextResponse.json({ score: rating.score });
}

// DELETE — убрать оценку
export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const productId = searchParams.get('productId');
  if (!productId) {
    return NextResponse.json({ error: 'productId обязателен' }, { status: 400 });
  }

  try {
    await prisma.rating.delete({
      where: { userId_productId: { userId: session.user.id, productId } },
    });
  } catch {
    // уже нет — ок
  }
  return NextResponse.json({ ok: true });
}
