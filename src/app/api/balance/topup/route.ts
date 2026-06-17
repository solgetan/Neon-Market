import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

// Сумма приходит в рублях, храним в копейках
const schema = z.object({
  amount: z.number().min(1).max(100000),
});

// POST — имитация пополнения баланса (без платёжной системы)
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Сумма от 1 до 100000 ₽' }, { status: 400 });
  }

  const kopecks = Math.round(parsed.data.amount * 100);

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: { balance: { increment: kopecks } },
    select: { balance: true },
  });

  return NextResponse.json({ balance: updated.balance });
}
