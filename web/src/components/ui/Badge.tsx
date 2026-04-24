import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface BadgeProps {
  variant?: 'jade' | 'amber' | 'red' | 'blue' | 'neutral';
  children: ReactNode;
  className?: string;
  dot?: boolean;
}

const variantStyles = {
  jade: 'bg-jade-50 text-jade-700 border-jade-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  red: 'bg-red-50 text-red-600 border-red-100',
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  neutral: 'bg-ink-100 text-ink-500 border-ink-200',
};

const dotColors = {
  jade: 'bg-jade-500',
  amber: 'bg-amber-400',
  red: 'bg-red-400',
  blue: 'bg-blue-400',
  neutral: 'bg-ink-400',
};

export function Badge({ variant = 'neutral', children, className, dot }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border',
        'text-[10px] font-medium font-mono-ui tracking-wide',
        variantStyles[variant],
        className
      )}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />}
      {children}
    </span>
  );
}

/* Type badge for media types */
interface TypeBadgeProps {
  type: 'VIDEO' | 'PDF' | 'AUDIO';
  className?: string;
}

const typeConfig = {
  VIDEO: { label: 'VIDEO', className: 'bg-blue-100 text-blue-600' },
  PDF: { label: 'PDF', className: 'bg-red-100 text-red-600' },
  AUDIO: { label: 'AUDIO', className: 'bg-amber-100 text-amber-600' },
};

export function TypeBadge({ type, className }: TypeBadgeProps) {
  const config = typeConfig[type];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono-ui',
        'text-[9px] font-medium tracking-wider',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}

/* Status badge for publish state */
interface StatusBadgeProps {
  status: 'published' | 'draft';
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'px-2.5 py-0.5 rounded-full text-[10px] font-medium border',
        status === 'published'
          ? 'bg-jade-50 text-jade-700 border-jade-100'
          : 'bg-ink-100 text-ink-500 border-ink-200',
        className
      )}
    >
      {status === 'published' ? 'Published' : 'Draft'}
    </span>
  );
}
