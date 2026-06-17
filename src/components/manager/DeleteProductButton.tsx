'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

export function DeleteProductButton({ productId, productTitle }: { productId: string; productTitle: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function confirmDelete() {
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Ошибка удаления');
      toast.success(`Товар «${productTitle}» удалён`);
      setOpen(false);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg border border-ink-700 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:border-red-500/50 hover:bg-red-500/10"
      >
        🗑 Удал.
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Удаление товара">
        <p className="text-slate-300">
          Вы уверены, что хотите удалить <strong className="text-white">{productTitle}</strong>?
          Это действие необратимо.
        </p>
        <div className="mt-4 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)}>Отмена</Button>
          <Button variant="danger" onClick={confirmDelete} loading={loading}>Удалить</Button>
        </div>
      </Modal>
    </>
  );
}
