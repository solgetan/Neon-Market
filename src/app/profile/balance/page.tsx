'use client';

import { useState, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';
import { formatPrice } from '@/lib/format';

const presets = [500, 1000, 2000, 5000];

export default function BalancePage() {
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/me').then((r) => r.json()).then((u) => setBalance(u.balance ?? 0));
  }, []);

  async function topup(rubles: number) {
    setLoading(true);
    try {
      const res = await fetch('/api/balance/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: rubles }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setBalance(data.balance);
      setAmount('');
      toast.success(`Баланс пополнен на ${formatPrice(rubles * 100)}`);
      // Обновляем сессию NextAuth для обновления баланса в хедере
      signOut({ redirect: false }).then(() => {
        // После «беззвучного» логаута используем fetch signIn для обновления
        fetch('/api/auth/session').then(r => r.json()).then(() => {});
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const val = parseInt(amount);
    if (!val || val < 1 || val > 100000) {
      toast.error('Введите сумму от 1 до 100 000 ₽');
      return;
    }
    topup(val);
  }

  return (
    <div>
      <h2 className="mb-4 text-xl font-bold text-white">💰 Баланс</h2>

      <Card className="mb-6 p-6">
        <p className="text-sm text-slate-400">Текущий баланс</p>
        <p className="text-4xl font-black text-neon">{formatPrice(balance)}</p>
        <p className="mt-1 text-xs text-slate-500">
          Демо-режим: баланс пополняется мгновенно без реальной оплаты
        </p>
      </Card>

      <Card className="p-6">
        <h3 className="font-bold text-white">Пополнить баланс</h3>

        {/* Пресеты */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {presets.map((p) => (
            <button
              key={p}
              onClick={() => topup(p)}
              disabled={loading}
              className="rounded-xl border border-ink-700 bg-ink-900/50 px-4 py-3 text-center transition-all hover:border-neon-purple/50 hover:shadow-neon disabled:opacity-50"
            >
              <p className="text-lg font-bold text-white">{formatPrice(p * 100)}</p>
              <p className="text-xs text-slate-500">+{formatPrice(p * 100)}</p>
            </button>
          ))}
        </div>

        <div className="my-4 h-px bg-ink-700/60" />

        {/* Произвольная сумма */}
        <form onSubmit={onSubmit} className="flex gap-3">
          <input
            type="number"
            min="1"
            max="100000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Сумма в рублях"
            className="flex-1 rounded-xl border border-ink-700 bg-ink-900/70 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-neon-purple/60 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
          <Button type="submit" loading={loading}>Пополнить</Button>
        </form>
      </Card>
    </div>
  );
}
