'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { toast } from '@/components/ui/Toast';

interface Shop {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
  manager: { id: string; name: string; email: string };
  _count: { products: number };
}

interface ManagerOption {
  id: string;
  name: string;
  email: string;
}

export default function AdminShopsPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [managers, setManagers] = useState<ManagerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', description: '', managerId: '' });
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function load() {
    setLoading(true);
    Promise.all([
      fetch('/api/admin/shops').then((r) => r.json()),
      fetch('/api/admin/users?role=MANAGER').then((r) => r.json()),
    ])
      .then(([shopsData, usersData]) => {
        setShops(shopsData.shops ?? []);
        setManagers(
          (usersData.users ?? []).filter(
            (u: ManagerOption) => !(shopsData.shops ?? []).some((s: Shop) => s.manager.id === u.id)
          )
        );
      })
      .catch(() => toast.error('Не удалось загрузить'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function createShop(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/admin/shops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      toast.success('Магазин создан');
      setCreateOpen(false);
      setForm({ name: '', slug: '', description: '', managerId: '' });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setCreating(false);
    }
  }

  async function deleteShop(id: string, name: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/shops/${id}`, { method: 'DELETE' });
      if (!res.ok) { const data = await res.json(); throw new Error(data.error); }
      toast.success(`Магазин «${name}» удалён`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">🏪 Магазины ({shops.length})</h2>
        <Button onClick={() => setCreateOpen(true)} disabled={managers.length === 0}>
          + Добавить магазин
        </Button>
      </div>

      {loading ? (
        <div className="grid h-48 place-items-center text-slate-500">Загрузка…</div>
      ) : shops.length === 0 ? (
        <Card className="p-8 text-center text-slate-400">Нет магазинов</Card>
      ) : (
        <div className="space-y-3">
          {shops.map((s) => (
            <div key={s.id} className="flex items-center gap-4 rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-neon text-xl font-black text-white">
                {s.name[0]?.toUpperCase()}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white">{s.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>/{s.slug}</span>
                  <span>·</span>
                  <span>Менеджер: {s.manager.name} ({s.manager.email})</span>
                  <span>·</span>
                  <span>Товаров: {s._count.products}</span>
                </div>
                {s.description && <p className="mt-1 text-xs text-slate-400 line-clamp-1">{s.description}</p>}
              </div>
              <DeleteButton
                itemId={s.id}
                itemName={s.name}
                deletingId={deletingId}
                onSetDeleting={setDeletingId}
                onDelete={deleteShop}
              />
            </div>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Новый магазин" size="md">
        <form onSubmit={createShop} className="space-y-4">
          <Input
            label="Название *"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Название магазина"
          />
          <Input
            label="Slug *"
            required
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="my-shop"
          />
          <Input
            label="Описание"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Описание магазина..."
          />
          <Select
            label="Менеджер *"
            required
            value={form.managerId}
            onChange={(e) => setForm({ ...form, managerId: e.target.value })}
          >
            <option value="">Выберите менеджера</option>
            {managers.map((m) => (
              <option key={m.id} value={m.id}>{m.name} ({m.email})</option>
            ))}
          </Select>
          {managers.length === 0 && (
            <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
              Нет свободных менеджеров. Сначала создайте менеджера во вкладке «Пользователи».
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setCreateOpen(false)}>Отмена</Button>
            <Button type="submit" loading={creating}>Создать</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
