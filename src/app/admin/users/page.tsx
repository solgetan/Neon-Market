'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';
import { formatPrice } from '@/lib/format';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  balance: number;
  createdAt: string;
  shop?: { id: string; name: string } | null;
  _count: { orders: number };
}

const roleColors: Record<string, 'purple' | 'pink' | 'cyan'> = {
  ADMIN: 'purple',
  MANAGER: 'pink',
  USER: 'cyan',
};

const roleLabels: Record<string, string> = {
  ADMIN: '👑 Админ',
  MANAGER: '🔧 Менеджер',
  USER: '👤 Пользователь',
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '', email: '', password: '', shopName: '', shopSlug: '', shopDescription: '',
  });
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  function load() {
    setLoading(true);
    fetch('/api/admin/users')
      .then((r) => r.json())
      .then((data) => setUsers(data.users ?? []))
      .catch(() => toast.error('Не удалось загрузить'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function createManager(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      toast.success('Менеджер и магазин созданы');
      setCreateOpen(false);
      setCreateForm({ name: '', email: '', password: '', shopName: '', shopSlug: '', shopDescription: '' });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setCreating(false);
    }
  }

  async function deleteUser(id: string, name: string) {
    if (!confirm(`Удалить пользователя "${name}"? Это действие необратимо.`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      if (!res.ok) { const data = await res.json(); throw new Error(data.error); }
      toast.success('Пользователь удалён');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">👥 Пользователи ({users.length})</h2>
        <Button onClick={() => setCreateOpen(true)}>+ Создать менеджера</Button>
      </div>

      {loading ? (
        <div className="grid h-48 place-items-center text-slate-500">Загрузка…</div>
      ) : users.length === 0 ? (
        <Card className="p-8 text-center text-slate-400">Нет пользователей</Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink-700/70">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-700/70 bg-ink-800/80">
                <th className="px-4 py-3 text-left text-slate-400 font-semibold">Имя</th>
                <th className="px-4 py-3 text-left text-slate-400 font-semibold">Email</th>
                <th className="px-4 py-3 text-left text-slate-400 font-semibold">Роль</th>
                <th className="px-4 py-3 text-right text-slate-400 font-semibold">Баланс</th>
                <th className="px-4 py-3 text-right text-slate-400 font-semibold">Заказов</th>
                <th className="px-4 py-3 text-left text-slate-400 font-semibold">Магазин</th>
                <th className="px-4 py-3 text-right text-slate-400 font-semibold">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-ink-800/40">
                  <td className="px-4 py-3 font-medium text-white">{u.name}</td>
                  <td className="px-4 py-3 text-slate-400">{u.email}</td>
                  <td className="px-4 py-3"><Badge color={roleColors[u.role] ?? 'slate'}>{roleLabels[u.role] ?? u.role}</Badge></td>
                  <td className="px-4 py-3 text-right font-semibold text-neon">{formatPrice(u.balance)}</td>
                  <td className="px-4 py-3 text-right text-slate-300">{u._count.orders}</td>
                  <td className="px-4 py-3 text-slate-300">{u.shop?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'ADMIN' && (
                      <button
                        onClick={() => deleteUser(u.id, u.name)}
                        disabled={deleting === u.id}
                        className="rounded-lg border border-ink-700 px-3 py-1.5 text-xs text-red-400 transition-colors hover:border-red-500/50 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        {deleting === u.id ? '...' : '🗑 Удалить'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Модалка создания менеджера */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Создать менеджера с магазином" size="lg">
        <form onSubmit={createManager} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Имя *" required value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} placeholder="Иван Иванов" />
            <Input label="Email *" type="email" required value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} placeholder="manager@example.com" />
          </div>
          <Input label="Пароль *" type="password" required value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} placeholder="минимум 6 символов" />
          <div className="my-2 h-px bg-ink-700/60" />
          <p className="text-sm font-semibold text-slate-300">Магазин</p>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Название магазина *" required value={createForm.shopName} onChange={(e) => setCreateForm({ ...createForm, shopName: e.target.value })} placeholder="My Shop" />
            <Input label="Slug магазина *" required value={createForm.shopSlug} onChange={(e) => setCreateForm({ ...createForm, shopSlug: e.target.value })} placeholder="my-shop" hint="URL-идентификатор, только латиница" />
          </div>
          <Input label="Описание магазина" value={createForm.shopDescription} onChange={(e) => setCreateForm({ ...createForm, shopDescription: e.target.value })} placeholder="Описание магазина..." />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setCreateOpen(false)}>Отмена</Button>
            <Button type="submit" loading={creating}>Создать</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
