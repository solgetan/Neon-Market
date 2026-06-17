import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

const schema = z.object({
  productIds: z.array(z.string()).min(1),
});

// POST — оформить покупку выбранных товаров (или всей корзины)
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }
  const userId = session.user.id;

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные данные' }, { status: 400 });
  }

  const ids = [...new Set(parsed.data.productIds)];

  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: userId }, select: { balance: true } });
      if (!user) throw new Error('Пользователь не найден');

      const products = await tx.product.findMany({
        where: { id: { in: ids }, published: true },
        select: { id: true, title: true, price: true },
      });

      if (products.length === 0) throw new Error('Товары не найдены');

      // Какие из товаров уже куплены — исключаем из заказа
      const alreadyOwned = await tx.orderItem.findMany({
        where: { productId: { in: ids }, order: { userId } },
        select: { productId: true },
        distinct: ['productId'],
      });
      const ownedSet = new Set(alreadyOwned.map((o) => o.productId));
      const toBuy = products.filter((p) => !ownedSet.has(p.id));

      if (toBuy.length === 0) {
        throw new Error('Все товары уже приобретены');
      }

      const buyTotal = toBuy.reduce((s, p) => s + p.price, 0);
      if (user.balance < buyTotal) {
        throw new Error('Недостаточно средств на балансе');
      }

      // Списываем баланс
      await tx.user.update({
        where: { id: userId },
        data: { balance: { decrement: buyTotal } },
      });

      // Создаём заказ со снимком цен
      const order = await tx.order.create({
        data: {
          userId,
          total: buyTotal,
          items: {
            create: toBuy.map((p) => ({
              productId: p.id,
              price: p.price,
              title: p.title,
            })),
          },
        },
      });

      // Убираем купленное из корзины
      await tx.cartItem.deleteMany({
        where: { userId, productId: { in: toBuy.map((p) => p.id) } },
      });

      return { order, buyTotal, count: toBuy.length };
    });

    return NextResponse.json({
      ok: true,
      orderId: result.order.id,
      total: result.buyTotal,
      count: result.count,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Ошибка оформления' },
      { status: 400 }
    );
  }
}
