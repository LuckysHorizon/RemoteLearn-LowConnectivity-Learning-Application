import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { Search } from 'lucide-react';

interface TopBarProps {
  title?: string;
  subtitle?: string;
  greeting?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function TopBar({ title, subtitle, greeting, className, children }: TopBarProps) {
  const { user } = useAuthStore();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const displayTitle = greeting && user
    ? `${getGreeting()}, ${user.firstName}`
    : title;

  const displaySubtitle = greeting && user
    ? `${user.grade || user.role} · ${user.preferredLanguage === 'hi' ? 'Hindi' : 'English'} medium`
    : subtitle;

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'VP';

  return (
    <div className={cn('flex items-center gap-4 mb-7', className)}>
      {/* Title */}
      <div>
        <h2 className="font-display text-[22px] font-semibold text-ink-900 tracking-tight leading-tight">
          {displayTitle}
        </h2>
        {displaySubtitle && (
          <p className="text-xs text-ink-400 mt-0.5">{displaySubtitle}</p>
        )}
      </div>

      {/* Right Actions */}
      <div className="ml-auto flex items-center gap-2.5">
        {children}

        {/* Search */}
        <div className="flex items-center gap-2 bg-ink-0 border border-ink-200 rounded-full px-3.5 py-[7px]">
          <Search size={13} className="text-ink-300" />
          <span className="text-xs text-ink-300">Search topics...</span>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 bg-ink-0 border border-ink-200 rounded-full px-3 py-[7px] font-mono-ui text-[10px] text-ink-500 tracking-wider cursor-pointer">
          HI / EN
        </div>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-jade-600 flex items-center justify-center text-[11px] font-semibold text-white">
          {initials}
        </div>
      </div>
    </div>
  );
}
