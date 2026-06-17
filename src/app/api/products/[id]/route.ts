import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { slugify } from '@/lib/format';

const createSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).default(''),
  price: z.number().int().min(0),
  categoryId: z.string(),
  fileUrl: z.string(),
  fileName: z.string().default('download'),
  fileSize: z.number().default(0),
  fileExt: z.string().default('zip'),
  previewImage: z.string().nullable().default(null),
  published: z.boolean().default(true),
});

const updateSchema = createSchema.partial();

// GET — один товар
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: {
      category: { select: { name: true, slug: true, id: true } },
      shop: { select: { name: true, id: true } },
    },
  });

  if (!product) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  return NextResponse.json({ product });
}

// PUT — обновить товар (только владелец-менеджер или админ)
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  // Проверяем владение (менеджер — только свои товары)
  if (session.user.role === 'MANAGER') {
    const shop = await prisma.shop.findFirst({ where: { managerId: session.user.id } });
    if (!shop || existing.shopId !== shop.id) {
      return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
    }
  }

  const body = await req.json().catch(() => ({}));
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные данные', details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const slug = data.title ? slugify(data.title) : undefined;

  const updated = await prisma.product.update({
    where: { id: params.id },
    data: { ...data, slug },
  });

  return NextResponse.json({ product: updated });
}

// DELETE — удалить товар
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  if (session.user.role === 'MANAGER') {
    const shop = await prisma.shop.findFirst({ where: { managerId: session.user.id } });
    if (!shop || existing.shopId !== shop.id) {
      return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
    }
  }

  await prisma.product.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

// POST — создать товар (только менеджер/админ)
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }
  if (session.user.role !== 'MANAGER' && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные данные', details: parsed.error.flatten() }, { status: 400 });
  }

  // Определяем магазин менеджера
  let shopId: string | undefined;
  if (session.user.role === 'MANAGER') {
    const shop = await prisma.shop.findFirst({ where: { managerId: session.user.id } });
    if (!shop) {
      return NextResponse.json({ error: 'У вас нет магазина' }, { status: 400 });
    }
    shopId = shop.id;
  } else {
    // Админ может указать shopId через body
    shopId = body.shopId;
    if (!shopId) {
      return NextResponse.json({ error: 'Укажите shopId для товара' }, { status: 400 });
    }
  }

  const slug = slugify(parsed.data.title);
  const product = await prisma.product.create({
    data: { ...parsed.data, slug, shopId },
  });

  return NextResponse.json({ product }, { status: 201 });
}
