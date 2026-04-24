import { Sidebar } from './Sidebar';
import { Outlet } from 'react-router-dom';

export function AppLayout() {
  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Main Content */}
      <main className="flex-1 bg-ink-50 overflow-x-hidden">
        <div className="p-7 md:p-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50">
        <MobileBottomNav />
      </div>
    </div>
  );
}

/* ── Mobile Bottom Navigation ──────────────────────────────── */
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, CheckSquare, Download, Bot,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/store/i18nStore';

function MobileBottomNav() {
  const location = useLocation();
  const t = useTranslation();

  const mobileNavItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: t.nav_dashboard },
    { to: '/courses', icon: BookOpen, label: t.nav_courses },
    { to: '/quizzes', icon: CheckSquare, label: t.nav_quizzes },
    { to: '/downloads', icon: Download, label: t.nav_downloads },
    { to: '/ai-tutor', icon: Bot, label: t.nav_ai_tutor },
  ];

  return (
    <nav className="bg-ink-900 border-t border-white/[0.08] px-2 pb-[env(safe-area-inset-bottom)] h-16 flex items-center justify-around">
      {mobileNavItems.map((item) => {
        const isActive = location.pathname === item.to;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={cn(
              'flex flex-col items-center gap-1 py-1.5 px-3 min-w-[56px]',
              isActive ? 'text-jade-400' : 'text-white/40'
            )}
          >
            <item.icon size={18} />
            <span className="text-[10px] font-medium">{item.label}</span>
            {isActive && (
              <span className="absolute bottom-1 w-6 h-0.5 bg-jade-400 rounded-full" />
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
