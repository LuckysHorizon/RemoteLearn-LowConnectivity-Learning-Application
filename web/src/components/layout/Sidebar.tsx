import { cn } from '@/lib/utils';
import { Logo } from '@/components/common/Logo';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/store/i18nStore';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, BarChart2, CheckSquare,
  Download, Settings, Bot,
} from 'lucide-react';

export function Sidebar() {
  const { isOnline, syncStatus } = useAppStore();
  const { user } = useAuthStore();
  const t = useTranslation();
  const location = useLocation();

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'VP';

  const navGroups = [
    {
      label: 'Learning',
      items: [
        { to: '/dashboard', icon: LayoutDashboard, label: t.nav_dashboard },
        { to: '/courses', icon: BookOpen, label: t.nav_courses },
        { to: '/progress', icon: BarChart2, label: t.nav_progress },
        { to: '/quizzes', icon: CheckSquare, label: t.nav_quizzes },
      ],
    },
    {
      label: 'Tools',
      items: [
        { to: '/downloads', icon: Download, label: t.nav_downloads },
        { to: '/ai-tutor', icon: Bot, label: t.nav_ai_tutor },
        { to: '/settings', icon: Settings, label: t.nav_settings },
      ],
    },
  ];

  return (
    <aside className="w-[var(--sidebar-width)] bg-ink-900 flex flex-col h-screen sticky top-0 overflow-y-auto scrollbar-thin">
      {/* Brand */}
      <div className="px-4 pt-7 pb-5 border-b border-white/[0.06]">
        <Logo variant="light" size="md" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2">
        {navGroups.map((group) => (
          <div key={group.label}>
            <span className="label-mono text-white/20 px-2 pt-3.5 pb-1.5 block text-[9px]">
              {group.label}
            </span>
            {group.items.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <NavLink
                  key={item.to + item.label}
                  to={item.to}
                  className={cn(
                    'flex items-center gap-2.5 px-2.5 py-2 rounded-[var(--radius-md)] cursor-pointer',
                    'text-[12.5px] transition-all duration-150',
                    isActive
                      ? 'bg-jade-500/15 text-jade-400'
                      : 'text-white/45 hover:bg-white/5 hover:text-white/80'
                  )}
                >
                  <item.icon size={14} className={cn('flex-shrink-0', isActive ? 'opacity-100' : 'opacity-70')} />
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Offline Status Widget */}
      <div className="px-3 pb-3">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-[var(--radius-md)] p-3.5">
          <div className="flex items-center gap-2 mb-1.5">
            <span className={cn(
              'w-[7px] h-[7px] rounded-full flex-shrink-0',
              isOnline ? 'bg-jade-400' : 'bg-amber-400'
            )} />
            <span className="text-xs text-white/70 font-medium">
              {isOnline ? 'Online' : 'Offline Ready'}
            </span>
          </div>
          <div className="text-[11px] text-white/30 leading-relaxed">
            {syncStatus === 'synced' && 'All data synced'}
            {syncStatus === 'syncing' && 'Syncing data...'}
            {syncStatus === 'pending' && 'Sync pending'}
            {syncStatus === 'failed' && 'Sync failed'}
          </div>
          {/* Storage bar */}
          <div className="h-[2px] bg-white/[0.08] rounded-full mt-2.5 overflow-hidden">
            <div className="w-[78%] h-full bg-jade-500 rounded-full" />
          </div>
        </div>
      </div>

      {/* User Profile */}
      <div className="px-3 pb-5 pt-2.5 border-t border-white/5">
        <div className="flex items-center gap-2.5 px-2.5">
          <div className="w-[30px] h-[30px] rounded-full bg-jade-700 flex items-center justify-center text-[11px] font-semibold text-jade-200 flex-shrink-0">
            {initials}
          </div>
          <div>
            <div className="text-xs text-white/75 font-medium">
              {user ? `${user.firstName} ${user.lastName}` : 'Guest'}
            </div>
            <div className="font-mono-ui text-[9px] text-white/30 tracking-wider">
              {user?.grade || user?.role || ''}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
