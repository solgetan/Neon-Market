'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';

interface Category { id: string; name: string; }
interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  categoryId: string;
  previewImage: string | null;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  fileExt: string;
  published: boolean;
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    categoryId: '',
    published: true,
  });
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [productFile, setProductFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch('/api/categories'),
          fetch(`/api/products/${productId}`),
        ]);
        const catData = await catRes.json();
        const prodData = await prodRes.json();
        setCategories(catData.categories ?? []);
        const p = prodData.product;
        setProduct(p);
        setForm({
          title: p.title,
          description: p.description,
          price: String(p.price / 100),
          categoryId: p.categoryId,
          published: p.published,
        });
      } catch {
        toast.error('Не удалось загрузить товар');
      } finally {
        setPageLoading(false);
      }
    })();
  }, [productId]);

  async function uploadFile(file: File, type: 'preview' | 'product') {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('type', type);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    if (!res.ok) throw new Error('Ошибка загрузки');
    return res.json();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.categoryId || !form.price) {
      toast.error('Заполните обязательные поля');
      return;
    }
    setLoading(true);
    try {
      const data: Record<string, unknown> = {
        title: form.title,
        description: form.description,
        price: Math.round(Number(form.price) * 100),
        categoryId: form.categoryId,
        published: form.published,
      };

      if (previewFile) {
        const preview = await uploadFile(previewFile, 'preview');
        data.previewImage = preview.url;
      }

      if (productFile) {
        const uploaded = await uploadFile(productFile, 'product');
        data.fileUrl = uploaded.url;
        data.fileName = uploaded.fileName.replace(/\.[^.]+$/, '') || 'download';
        data.fileSize = uploaded.fileSize;
        data.fileExt = uploaded.fileExt;
      }

      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Ошибка сохранения');

      toast.success('Товар обновлён!');
      router.push('/manager/products');
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  }

  if (pageLoading) {
    return <div className="grid h-64 place-items-center text-slate-500">Загрузка…</div>;
  }
  if (!product) {
    return <div className="text-center text-slate-400">Товар не найден</div>;
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <Link href="/manager/products" className="text-sm text-slate-400 hover:text-neon-purple">← Назад</Link>
        <h2 className="text-xl font-bold text-white">Редактирование: {product.title}</h2>
      </div>

      <Card className="max-w-2xl p-6">
        <form onSubmit={onSubmit} className="space-y-5">
          <Input label="Название *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Textarea label="Описание" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={5} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Цена (₽) *" type="number" min="0" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <Select label="Категория *" required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">Выберите категорию</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Превью (заменить)</label>
            <input type="file" accept="image/*" onChange={(e) => setPreviewFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-ink-700 bg-ink-900/70 px-4 py-2 text-sm text-slate-100 file:mr-4 file:rounded-lg file:border-0 file:bg-neon-purple/20 file:px-3 file:py-1 file:text-sm file:font-medium file:text-neon-purple hover:file:bg-neon-purple/30" />
            {product.previewImage && !previewFile && <p className="text-xs text-slate-500">Текущее: {product.previewImage}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Файл товара (заменить)</label>
            <input type="file" onChange={(e) => setProductFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-ink-700 bg-ink-900/70 px-4 py-2 text-sm text-slate-100 file:mr-4 file:rounded-lg file:border-0 file:bg-neon-purple/20 file:px-3 file:py-1 file:text-sm file:font-medium file:text-neon-purple hover:file:bg-neon-purple/30" />
            <p className="text-xs text-slate-500">Текущий: {product.fileName}.{product.fileExt}</p>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="h-4 w-4 rounded border-ink-700 bg-ink-900 text-neon-purple focus:ring-neon-purple/30" />
            <span className="text-sm text-slate-300">Опубликован</span>
          </label>

          <div className="flex gap-3">
            <Button variant="ghost" type="button" onClick={() => router.back()}>Отмена</Button>
            <Button type="submit" loading={loading}>Сохранить</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
