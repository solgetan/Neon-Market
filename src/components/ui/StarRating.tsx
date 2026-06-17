'use client';

import { useState } from 'react';

interface StarRatingProps {
  value: number;
  count?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onRate?: (score: number) => void;
}

const sizes = { sm: 'text-sm', md: 'text-lg', lg: 'text-2xl' };

// Звезда (SVG) — залитая при rating >= позиции, половинчатая не нужна
function Star({ filled, onClick, interactive }: { filled: boolean; onClick?: () => void; interactive?: boolean }) {
  return (
    <button
      type="button"
      disabled={!interactive}
      onClick={onClick}
      className={`inline-block ${interactive ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'} ${filled ? 'text-amber-400' : 'text-slate-600'} ${sizes.md}`}
      aria-label={filled ? 'Звезда' : 'Пустая звезда'}
    >
      ★
    </button>
  );
}

export function StarRating({ value, count, size = 'sm', interactive, onRate }: StarRatingProps) {
  const [hover, setHover] = useState(0);
  const display = hover || value;
  const sizeClass = sizes[size];

  return (
    <div className="flex items-center gap-1.5">
      <div
        className={`${sizeClass} flex items-center`}
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} onMouseEnter={interactive ? () => setHover(star) : undefined}>
            <Star
              filled={display >= star}
              interactive={interactive}
              onClick={interactive ? () => onRate?.(star) : undefined}
            />
          </span>
        ))}
      </div>
      {typeof count === 'number' && (
        <span className="text-xs text-slate-500">
          {value > 0 ? value.toFixed(1) : '—'}
          {count > 0 && ` (${count})`}
        </span>
      )}
    </div>
  );
}
