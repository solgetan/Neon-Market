import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

// DELETE — удалить магазин (ADMIN)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const shop = await prisma.shop.findUnique({
    where: { id: params.id },
    include: { _count: { select: { products: true } } },
  });

  if (!shop) {
    return NextResponse.json({ error: 'Магазин не найден' }, { status: 404 });
  }

  if (shop._count.products > 0) {
    return NextResponse.json({ error: `Нельзя удалить: в магазине ${shop._count.products} товаров` }, { status: 400 });
  }

  await prisma.shop.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
