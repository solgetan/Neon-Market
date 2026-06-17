import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import type { Role } from '@prisma/client';

// Получить текущую сессию на сервере
export async function getSession() {
  return getServerSession(authOptions);
}

// Получить текущего пользователя; если не залогинен — redirect на /login
export async function requireUser() {
  const session = await getSession();
  if (!session?.user) {
    redirect('/login?callbackUrl=' + encodeURIComponent('/profile'));
  }
  return session.user;
}

// Требовать конкретную роль (или одну из списка). Если роль не та — redirect на /
export async function requireRole(roles: Role | Role[]) {
  const user = await requireUser();
  const allowed = Array.isArray(roles) ? roles : [roles];
  if (!allowed.includes(user.role as Role)) {
    redirect('/');
  }
  return user as { id: string; role: Role; name?: string | null; email?: string | null; balance: number };
}
