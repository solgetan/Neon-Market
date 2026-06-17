import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

// GET — краткая информация о текущем пользователе (для клиентских компонентов)
export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }
  return NextResponse.json({
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
    balance: session.user.balance,
  });
}
