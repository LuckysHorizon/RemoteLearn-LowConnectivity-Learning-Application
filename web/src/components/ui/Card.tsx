import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg';
}

const paddingMap = {
  sm: 'p-3.5',
  md: 'p-4.5',
  lg: 'p-5',
};

export function Card({ children, className, hover = false, padding = 'md' }: CardProps) {
  return (
    <div
      className={cn(
        'bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100',
        paddingMap[padding],
        hover && 'transition-shadow duration-200 hover:shadow-md cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
}

/* KPI Card — Dashboard stat card */
interface KPICardProps {
  label: string;
  value: string | number;
  delta?: string;
  className?: string;
}

export function KPICard({ label, value, delta, className }: KPICardProps) {
  return (
    <Card className={className} padding="md">
      <div className="label-mono text-ink-400 mb-2">{label}</div>
      <div className="font-display text-[26px] font-bold text-ink-900 tracking-tight leading-none">
        {value}
      </div>
      {delta && (
        <div className="inline-flex items-center gap-1 text-[10px] mt-1.5 text-jade-600 bg-jade-50 px-2 py-0.5 rounded-full border border-jade-100">
          {delta}
        </div>
      )}
    </Card>
  );
}
