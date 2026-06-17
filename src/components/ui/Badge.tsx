import { HTMLAttributes } from 'react';

type Color = 'purple' | 'pink' | 'cyan' | 'green' | 'amber' | 'slate';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: Color;
}

const colors: Record<Color, string> = {
  purple: 'bg-neon-purple/15 text-neon-purple border-neon-purple/30',
  pink: 'bg-neon-pink/15 text-neon-pink border-neon-pink/30',
  cyan: 'bg-neon-cyan/15 text-neon-cyan border-neon-cyan/30',
  green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  slate: 'bg-ink-700/50 text-slate-400 border-ink-700',
};

export function Badge({ color = 'slate', className = '', children, ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[color]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
