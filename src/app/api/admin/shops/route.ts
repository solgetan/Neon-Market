import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

// GET — список всех магазинов
export async function GET() {
  const session = await getSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const shops = await prisma.shop.findMany({
    include: {
      manager: { select: { id: true, name: true, email: true } },
      _count: { select: { products: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ shops });
}

const createSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(80),
  description: z.string().max(500).default(''),
  managerId: z.string(),
});

// POST — создать магазин (ADMIN)
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные данные' }, { status: 400 });
  }

  const { name, slug, description, managerId } = parsed.data;

  const existingShop = await prisma.shop.findUnique({ where: { slug } });
  if (existingShop) {
    return NextResponse.json({ error: 'Магазин с таким slug уже существует' }, { status: 409 });
  }

  const manager = await prisma.user.findUnique({ where: { id: managerId } });
  if (!manager) {
    return NextResponse.json({ error: 'Менеджер не найден' }, { status: 404 });
  }
  if (manager.role !== 'MANAGER') {
    // Если пользователь ещё не менеджер — повышаем
    await prisma.user.update({ where: { id: managerId }, data: { role: 'MANAGER' } });
  }

  const existingManagerShop = await prisma.shop.findFirst({ where: { managerId } });
  if (existingManagerShop) {
    return NextResponse.json({ error: 'У этого менеджера уже есть магазин' }, { status: 400 });
  }

  const shop = await prisma.shop.create({
    data: { name, slug, description, managerId },
  });

  return NextResponse.json({ shop }, { status: 201 });
}
