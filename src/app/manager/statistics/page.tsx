'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { formatPrice } from '@/lib/format';

interface Overview {
  totalProducts: number;
  totalSales: number;
  totalRevenue: number;
  totalDownloads: number;
  avgRating: number;
}

interface ProductStat {
  id: string;
  title: string;
  slug: string;
  price: number;
  avgRating: number;
  ratingCount: number;
  sales: number;
  downloads: number;
  favorites: number;
  published: boolean;
}

export default function StatisticsPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [topProducts, setTopProducts] = useState<ProductStat[]>([]);
  const [shopName, setShopName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/manager/statistics')
      .then((r) => r.json())
      .then((data) => {
        setOverview(data.overview);
        setTopProducts(data.topProducts ?? []);
        setShopName(data.shopName ?? '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="grid h-64 place-items-center text-slate-500">Загрузка статистики…</div>;
  }
  if (!overview) {
    return <div className="text-center text-slate-400">Не удалось загрузить статистику</div>;
  }

  return (
    <div>
      <h2 className="mb-4 text-xl font-bold text-white">📊 Статистика {shopName}</h2>

      {/* Карточки общего обзора */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard icon="🛍️" label="Товаров" value={String(overview.totalProducts)} />
        <StatCard icon="💰" label="Выручка" value={formatPrice(overview.totalRevenue)} color="text-neon" />
        <StatCard icon="📦" label="Продаж" value={String(overview.totalSales)} />
        <StatCard icon="⬇️" label="Скачиваний" value={String(overview.totalDownloads)} />
        <StatCard icon="⭐" label="Ср. рейтинг" value={overview.avgRating.toFixed(1)} />
      </div>

      {/* Таблица товаров */}
      <h3 className="mb-3 text-lg font-bold text-white">Топ товаров по продажам</h3>
      <div className="overflow-x-auto rounded-2xl border border-ink-700/70">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-700/70 bg-ink-800/80">
              <th className="px-4 py-3 text-left text-slate-400 font-semibold">Товар</th>
              <th className="px-4 py-3 text-right text-slate-400 font-semibold">Цена</th>
              <th className="px-4 py-3 text-right text-slate-400 font-semibold">Рейтинг</th>
              <th className="px-4 py-3 text-right text-slate-400 font-semibold">Продажи</th>
              <th className="px-4 py-3 text-right text-slate-400 font-semibold">Скач.</th>
              <th className="px-4 py-3 text-right text-slate-400 font-semibold">❤</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-700/50">
            {topProducts.map((p) => (
              <tr key={p.id} className="hover:bg-ink-800/40">
                <td className="px-4 py-3">
                  <a href={`/product/${p.slug}`} className="font-medium text-white hover:text-neon-purple line-clamp-1">
                    {p.title}
                  </a>
                  {!p.published && <span className="ml-2 text-xs text-amber-400">[черновик]</span>}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-neon">{formatPrice(p.price)}</td>
                <td className="px-4 py-3 text-right">
                  <span className="text-amber-400">★</span> {p.avgRating.toFixed(1)} <span className="text-slate-500">({p.ratingCount})</span>
                </td>
                <td className="px-4 py-3 text-right font-semibold text-emerald-400">{p.sales}</td>
                <td className="px-4 py-3 text-right text-slate-300">{p.downloads}</td>
                <td className="px-4 py-3 text-right text-neon-pink">{p.favorites}</td>
              </tr>
            ))}
            {topProducts.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Нет данных</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string; color?: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <span>{icon}</span> {label}
      </div>
      <p className={`mt-1 text-2xl font-black ${color ?? 'text-white'}`}>{value}</p>
    </Card>
  );
}
