'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';

interface Category {
  id: string;
  name: string;
}

export default function NewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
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
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => setCategories(data.categories ?? []))
      .catch(() => {});
  }, []);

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

    setUploading(true);
    setUploadStatus('Загрузка файлов...');
    try {
      let previewImage: string | null = null;
      let fileUrl = '/uploads/products/sample.zip';
      let fileName = 'download';
      let fileSize = 0;
      let fileExt = 'zip';

      if (previewFile) {
        const preview = await uploadFile(previewFile, 'preview');
        previewImage = preview.url;
        setUploadStatus('Превью загружено...');
      }

      if (productFile) {
        const uploaded = await uploadFile(productFile, 'product');
        fileUrl = uploaded.url;
        fileName = uploaded.fileName.replace(/\.[^.]+$/, '') || 'download';
        fileSize = uploaded.fileSize;
        fileExt = uploaded.fileExt;
        setUploadStatus('Файл загружен...');
      }

      setUploadStatus('Сохранение товара...');
      const priceKopecks = Math.round(Number(form.price) * 100);
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          price: priceKopecks,
          categoryId: form.categoryId,
          previewImage,
          fileUrl,
          fileName,
          fileSize,
          fileExt,
          published: form.published,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка создания');

      toast.success('Товар создан!');
      router.push('/manager/products');
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setLoading(false);
      setUploading(false);
      setUploadStatus('');
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <Link href="/manager/products" className="text-sm text-slate-400 hover:text-neon-purple">← Назад</Link>
        <h2 className="text-xl font-bold text-white">Новый товар</h2>
      </div>

      <Card className="max-w-2xl p-6">
        <form onSubmit={onSubmit} className="space-y-5">
          <Input
            label="Название *"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Название товара"
          />

          <Textarea
            label="Описание"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Подробное описание товара..."
            rows={5}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Цена (₽) *"
              type="number"
              min="0"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="990"
            />
            <Select
              label="Категория *"
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              <option value="">Выберите категорию</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Превью (картинка)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPreviewFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-ink-700 bg-ink-900/70 px-4 py-2 text-sm text-slate-100 file:mr-4 file:rounded-lg file:border-0 file:bg-neon-purple/20 file:px-3 file:py-1 file:text-sm file:font-medium file:text-neon-purple hover:file:bg-neon-purple/30"
            />
            {previewFile && <p className="text-xs text-slate-500">{previewFile.name} ({(previewFile.size / 1024).toFixed(1)} КБ)</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">Файл товара *</label>
            <input
              type="file"
              required
              onChange={(e) => setProductFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-ink-700 bg-ink-900/70 px-4 py-2 text-sm text-slate-100 file:mr-4 file:rounded-lg file:border-0 file:bg-neon-purple/20 file:px-3 file:py-1 file:text-sm file:font-medium file:text-neon-purple hover:file:bg-neon-purple/30"
            />
            {productFile && <p className="text-xs text-slate-500">{productFile.name} ({(productFile.size / 1024 / 1024).toFixed(1)} МБ)</p>}
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="h-4 w-4 rounded border-ink-700 bg-ink-900 text-neon-purple focus:ring-neon-purple/30"
            />
            <span className="text-sm text-slate-300">Опубликовать сразу</span>
          </label>

          {uploadStatus && (
            <p className="text-sm text-neon-cyan">{uploadStatus}</p>
          )}

          <div className="flex gap-3">
            <Button variant="ghost" type="button" onClick={() => router.back()}>Отмена</Button>
            <Button type="submit" loading={loading || uploading} disabled={uploading}>Создать товар</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
