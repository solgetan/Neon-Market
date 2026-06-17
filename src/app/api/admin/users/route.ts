import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

// GET — список пользователей (только ADMIN)
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const role = searchParams.get('role');
  const q = searchParams.get('q');
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const pageSize = 20;

  const where: Record<string, unknown> = {};
  if (role && ['USER', 'MANAGER', 'ADMIN'].includes(role)) {
    where.role = role;
  }
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
    ];
  }

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true, email: true, name: true, role: true, balance: true, createdAt: true,
        shop: { select: { id: true, name: true } },
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return NextResponse.json({ users, total, page, pageSize });
}

const createManagerSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  password: z.string().min(6),
  shopName: z.string().min(1).max(100),
  shopSlug: z.string().min(1).max(80),
  shopDescription: z.string().max(500).default(''),
});

// POST — создать менеджера с магазином (только ADMIN)
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = createManagerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные данные', details: parsed.error.flatten() }, { status: 400 });
  }

  const { name, email, password, shopName, shopSlug, shopDescription } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    return NextResponse.json({ error: 'Пользователь с таким email уже существует' }, { status: 409 });
  }

  const existingShop = await prisma.shop.findUnique({ where: { slug: shopSlug } });
  if (existingShop) {
    return NextResponse.json({ error: 'Магазин с таким slug уже существует' }, { status: 409 });
  }

  const hashed = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      password: hashed,
      role: 'MANAGER',
      shop: {
        create: {
          name: shopName,
          slug: shopSlug,
          description: shopDescription,
        },
      },
    },
    include: {
      shop: true,
    },
  });

  return NextResponse.json({ user }, { status: 201 });
}
