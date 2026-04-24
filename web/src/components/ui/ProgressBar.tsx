import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;        // 0-100
  size?: 'sm' | 'md';
  color?: 'jade' | 'blue' | 'amber' | 'red';
  className?: string;
  showLabel?: boolean;
}

const colorMap = {
  jade: 'bg-jade-500',
  blue: 'bg-blue-400',
  amber: 'bg-amber-400',
  red: 'bg-red-400',
};

export function ProgressBar({ value, size = 'sm', color = 'jade', className, showLabel }: ProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className={cn('w-full', className)}>
      <div className={cn(
        'w-full rounded-full overflow-hidden bg-ink-100',
        size === 'sm' ? 'h-[3px]' : 'h-1'
      )}>
        <div
          className={cn('h-full rounded-full transition-all duration-500', colorMap[color])}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-[10px] text-ink-400 mt-1 block">{clampedValue}% complete</span>
      )}
    </div>
  );
}
