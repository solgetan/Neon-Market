import { HTMLAttributes, forwardRef } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className = '', hover, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`rounded-2xl border border-ink-700/70 bg-ink-800/60 backdrop-blur-sm shadow-card ${hover ? 'card-hover' : ''} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';
