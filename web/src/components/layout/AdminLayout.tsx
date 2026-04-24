import { cn } from '@/lib/utils';
import { Logo } from '@/components/common/Logo';
import { NavLink, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Upload, CheckSquare, Palette,
  Users, BarChart2, Bell, Settings, LogOut,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const adminNavGroups = [
  {
    label: 'Content',
    items: [
      { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Overview' },
      { to: '/admin/content', icon: BookOpen, label: 'Courses' },
      { to: '/admin/subjects', icon: Palette, label: 'Subjects' },
      { to: '/admin/upload', icon: Upload, label: 'Upload Content' },
      { to: '/admin/quizzes', icon: CheckSquare, label: 'Quizzes' },
    ],
  },
  {
    label: 'Platform',
    items: [
      { to: '/admin/users', icon: Users, label: 'Users' },
      { to: '/admin/analytics', icon: BarChart2, label: 'Analytics' },
      { to: '/admin/notifications', icon: Bell, label: 'Push Updates' },
      { to: '/admin/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <aside className="w-[var(--admin-sidebar-width)] bg-ink-800 flex flex-col h-screen sticky top-0 overflow-y-auto">
      {/* Brand */}
      <div className="px-4 pt-6 pb-4 border-b border-white/[0.07]">
        <Logo variant="light" size="sm" subtitle="Admin Console" />
      </div>

      {/* Admin Badge */}
      <div className="px-4 pt-3 pb-2">
        <span className="inline-block bg-jade-500/15 border border-jade-500/20 rounded px-2 py-0.5 font-mono-ui text-[9px] text-jade-400 tracking-widest uppercase">
          Administrator
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-1">
        {adminNavGroups.map((group) => (
          <div key={group.label}>
            <span className="label-mono text-white/20 px-2.5 pt-3 pb-1 block text-[9px]">
              {group.label}
            </span>
            {group.items.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'flex items-center gap-2 px-2.5 py-2 rounded-[var(--radius-md)] cursor-pointer',
                    'text-xs transition-all duration-150',
                    isActive
                      ? 'bg-jade-500/12 text-jade-400'
                      : 'text-white/40 hover:bg-white/[0.04] hover:text-white/75'
                  )}
                >
                  <item.icon size={13} className={cn('flex-shrink-0', isActive ? 'opacity-100' : 'opacity-70')} />
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[var(--radius-md)] text-xs text-white/40 hover:bg-white/[0.04] hover:text-red-400 transition-all cursor-pointer"
        >
          <LogOut size={13} className="opacity-70" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

export function AdminLayout() {
  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 bg-ink-50 overflow-x-hidden">
        <div className="p-7 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
