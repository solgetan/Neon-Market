'use client';

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      toast.error('Неверный email или пароль');
      return;
    }
    toast.success('Вход выполнен');
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md p-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-black text-white">Вход в Neon Market</h1>
        <p className="mt-1 text-sm text-slate-400">Рады видеть вас снова!</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <Input
          label="Пароль"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        <Button type="submit" fullWidth size="lg" loading={loading}>
          Войти
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Нет аккаунт а?{' '}
        <Link href="/register" className="font-medium text-neon-purple hover:text-neon-pink">
          Зарегистрироваться
        </Link>
      </p>

      {/* Демо-аккаунты */}
      <div className="mt-6 rounded-xl border border-ink-700 bg-ink-900/50 p-4 text-xs text-slate-400">
        <p className="mb-2 font-semibold text-slate-300">Демо-аккаунты:</p>
        <p>👑 admin@market.local / admin123</p>
        <p>🔧 manager@market.local / manager123</p>
        <p>👤 user@market.local / user123</p>
      </div>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] place-items-center px-4 py-12">
      <Suspense fallback={<div className="text-slate-500">Загрузка…</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
