'use client';

import { create } from 'zustand';
import { useEffect } from 'react';

type ToastType = 'success' | 'error' | 'info';
interface ToastItem { id: number; message: string; type: ToastType; }

interface ToastStore {
  toasts: ToastItem[];
  push: (message: string, type?: ToastType) => void;
  remove: (id: number) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (message, type = 'info') => {
    const id = Date.now() + Math.random();
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3500);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

// Хук-хелпер для использования в любом клиентском компоненте
export const toast = {
  success: (m: string) => useToastStore.getState().push(m, 'success'),
  error: (m: string) => useToastStore.getState().push(m, 'error'),
  info: (m: string) => useToastStore.getState().push(m, 'info'),
};

const styles: Record<ToastType, string> = {
  success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  error: 'border-red-500/40 bg-red-500/10 text-red-300',
  info: 'border-neon-purple/40 bg-neon-purple/10 text-neon-purple',
};

export function Toaster() {
  const { toasts, remove } = useToastStore();
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <ToastRow key={t.id} item={t} onClose={() => remove(t.id)} />
      ))}
    </div>
  );
}

function ToastRow({ item, onClose }: { item: ToastItem; onClose: () => void }) {
  useEffect(() => {
    const el = document.createElement('div');
    return () => el.remove();
  }, []);
  return (
    <div
      className={`modal-enter flex items-center gap-3 rounded-xl border px-4 py-3 backdrop-blur-md shadow-card ${styles[item.type]} min-w-[260px] max-w-sm`}
    >
      <span className="text-sm font-medium flex-1">{item.message}</span>
      <button onClick={onClose} className="text-current/70 hover:text-current">✕</button>
    </div>
  );
}
