'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';
import { DeleteButton } from '@/components/admin/DeleteButton';

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', icon: '' });
  const [creating, setCreating] = useState(false);

  function load() {
    setLoading(true);
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => setCategories(data.categories ?? []))
      .catch(() => toast.error('Не удалось загрузить'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function createCategory(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      toast.success('Категория создана');
      setCreateOpen(false);
      setForm({ name: '', slug: '', icon: '' });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setCreating(false);
    }
  }

  async function deleteCategory(id: string, name: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      if (!res.ok) { const data = await res.json(); throw new Error(data.error); }
      toast.success(`Категория «${name}» удалена`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setDeletingId(null);
    }
  }

  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">🏷 Категории ({categories.length})</h2>
        <Button onClick={() => setCreateOpen(true)}>+ Добавить категорию</Button>
      </div>

      {loading ? (
        <div className="grid h-48 place-items-center text-slate-500">Загрузка…</div>
      ) : categories.length === 0 ? (
        <Card className="p-8 text-center text-slate-400">Нет категорий</Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4">
              <span className="text-3xl">{c.icon ?? '📦'}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white">{c.name}</p>
                <p className="text-xs text-slate-500">/{c.slug}</p>
              </div>
              <DeleteButton
                itemId={c.id}
                itemName={c.name}
                deletingId={deletingId}
                onSetDeleting={setDeletingId}
                onDelete={deleteCategory}
              />
            </div>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Новая категория" size="sm">
        <form onSubmit={createCategory} className="space-y-4">
          <Input label="Название *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Графика" />
          <Input label="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="graphics" hint="Автогенерируется из названия, если пусто" />
          <Input label="Иконка (эмодзи)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="🎨" maxLength={10} />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setCreateOpen(false)}>Отмена</Button>
            <Button type="submit" loading={creating}>Создать</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
