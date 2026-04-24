import { cn } from '@/lib/utils';
import { type ButtonHTMLAttributes, forwardRef } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'jade' | 'destructive' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-ink-900 text-white hover:bg-jade-700 border border-transparent',
  secondary: 'bg-ink-0 text-ink-700 border border-ink-200 hover:bg-ink-50',
  jade: 'bg-jade-500 text-white hover:bg-jade-600 border border-transparent',
  destructive: 'bg-red-600 text-white hover:bg-red-500 border border-transparent',
  ghost: 'bg-transparent text-ink-600 hover:bg-ink-50 border border-transparent',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-4 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', fullWidth, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-medium font-body',
          'rounded-[var(--radius-md)] transition-all duration-150 cursor-pointer',
          'disabled:bg-ink-100 disabled:text-ink-400 disabled:cursor-not-allowed',
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
