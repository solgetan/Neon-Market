import { DefaultSession, DefaultUser } from 'next-auth';
import { DefaultJWT } from 'next-auth/jwt';

// Расширяем типы NextAuth, чтобы в session/jwt была роль и id пользователя
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: 'USER' | 'MANAGER' | 'ADMIN';
      balance: number;
    } & DefaultSession['user'];
  }
  interface User extends DefaultUser {
    role: 'USER' | 'MANAGER' | 'ADMIN';
    balance: number;
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    id?: string;
    role?: 'USER' | 'MANAGER' | 'ADMIN';
    balance?: number;
  }
}
