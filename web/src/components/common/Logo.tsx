import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
  showSubtitle?: boolean;
  subtitle?: string;
  className?: string;
}

const sizeConfig = {
  sm: { mark: 'w-7 h-7', text: 'text-sm', markIcon: 14 },
  md: { mark: 'w-[30px] h-[30px]', text: 'text-[15px]', markIcon: 16 },
  lg: { mark: 'w-[38px] h-[38px]', text: 'text-lg', markIcon: 20 },
};

export function Logo({ size = 'md', variant = 'light', showSubtitle = true, subtitle = 'Learn Offline', className }: LogoProps) {
  const config = sizeConfig[size];
  const isLight = variant === 'light';

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      {/* Mark */}
      <div className={cn(
        'rounded-lg bg-jade-500 flex items-center justify-center',
        config.mark
      )}>
        <svg viewBox="0 0 24 24" width={config.markIcon} height={config.markIcon} fill="#fff">
          <path d="M12 2L3 7v10l9 5 9-5V7L12 2zm0 2.2L19 8v8l-7 3.9L5 16V8l7-3.8z" />
        </svg>
      </div>
      {/* Text */}
      <div>
        <div className={cn(
          'font-display font-semibold tracking-tight leading-tight',
          config.text,
          isLight ? 'text-white' : 'text-ink-900'
        )}>
          Vidya<span className="text-jade-400">path</span>
        </div>
        {showSubtitle && (
          <div className={cn(
            'font-body text-[9px] tracking-widest uppercase mt-0.5',
            isLight ? 'text-white/30' : 'text-ink-400'
          )}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
