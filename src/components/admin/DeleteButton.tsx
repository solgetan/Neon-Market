'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

export function DeleteButton({
  itemId,
  itemName,
  deletingId,
  onSetDeleting,
  onDelete,
}: {
  itemId: string;
  itemName: string;
  deletingId: string | null;
  onSetDeleting: (id: string | null) => void;
  onDelete: (id: string, name: string) => void;
}) {
  const [open, setOpen] = useState(false);

  function confirm() {
    setOpen(false);
    onDelete(itemId, itemName);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg border border-ink-700 px-3 py-1.5 text-xs text-red-400 transition-colors hover:border-red-500/50 hover:bg-red-500/10"
      >
        🗑
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Удаление">
        <p className="text-slate-300">
          Удалить <strong className="text-white">«{itemName}»</strong>? Это действие необратимо.
        </p>
        <div className="mt-4 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)}>Отмена</Button>
          <Button variant="danger" onClick={confirm} loading={deletingId === itemId}>Удалить</Button>
        </div>
      </Modal>
    </>
  );
}
