'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

interface Current {
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: string;
}

const sortOptions = [
  { value: 'new', label: 'Сначала новые' },
  { value: 'price_asc', label: 'Сначала дешёвые' },
  { value: 'price_desc', label: 'Сначала дорогие' },
  { value: 'rating', label: 'По популярности' },
];

export function CatalogFiltersClient({ categories, current }: { categories: Category[]; current: Current }) {
  const router = useRouter();
  const params = useSearchParams();
  const [min, setMin] = useState(current.min ?? '');
  const [max, setMax] = useState(current.max ?? '');

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    router.push(`/catalog?${next.toString()}`);
  }

  function applyPrice(e: React.FormEvent) {
    e.preventDefault();
    const next = new URLSearchParams(params.toString());
    if (min) next.set('min', min); else next.delete('min');
    if (max) next.set('max', max); else next.delete('max');
    next.delete('page');
    router.push(`/catalog?${next.toString()}`);
  }

  return (
    <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
      {/* Категории */}
      <div className="rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-300">Категории</h3>
        <div className="space-y-1">
          <button
            onClick={() => update('category', '')}
            className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
              !current.category ? 'bg-neon-purple/20 text-neon-purple' : 'text-slate-300 hover:bg-ink-700/50'
            }`}
          >
            Все категории
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => update('category', c.slug)}
              className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                current.category === c.slug ? 'bg-neon-purple/20 text-neon-purple' : 'text-slate-300 hover:bg-ink-700/50'
              }`}
            >
              {c.icon} {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Цена */}
      <div className="rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-300">Цена, ₽</h3>
        <form onSubmit={applyPrice} className="space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              placeholder="от"
              className="w-full rounded-lg border border-ink-700 bg-ink-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-neon-purple/60 focus:outline-none"
            />
            <input
              type="number"
              min="0"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              placeholder="до"
              className="w-full rounded-lg border border-ink-700 bg-ink-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-neon-purple/60 focus:outline-none"
            />
          </div>
          <button type="submit" className="w-full rounded-lg border border-ink-700 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-neon-purple/50 hover:text-white">
            Применить
          </button>
        </form>
      </div>

      {/* Сортировка */}
      <div className="rounded-2xl border border-ink-700/70 bg-ink-800/60 p-4">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-300">Сортировка</h3>
        <select
          value={current.sort ?? 'new'}
          onChange={(e) => update('sort', e.target.value)}
          className="w-full rounded-lg border border-ink-700 bg-ink-900/70 px-3 py-2 text-sm text-slate-100 focus:border-neon-purple/60 focus:outline-none"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
    </aside>
  );
}
