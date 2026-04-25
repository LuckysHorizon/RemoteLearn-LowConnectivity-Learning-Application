import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { UpdateBanner } from '@/components/common/UpdateBanner';
import { OfflineIndicator } from '@/components/common/OfflineIndicator';
import { usePushNotifications } from '@/hooks/usePushNotifications';
// Initialize accessibility store on app load (applies persisted CSS classes)
import '@/store/accessibilityStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000,    // Data stays fresh for 10 minutes
      gcTime: 30 * 60 * 1000,       // Keep unused data in cache for 30 minutes
      refetchOnWindowFocus: false,   // Don't re-fetch when switching tabs
      refetchOnMount: false,         // Don't re-fetch on every component mount
      retry: 1,
    },
  },
});

function OnlineStatusListener() {
  const setOnline = useAppStore((s) => s.setOnline);
  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [setOnline]);
  return null;
}

function AuthInitializer() {
  const { accessToken, login, logout, setLoading } = useAuthStore();

  useEffect(() => {
    const verifyToken = async () => {
      if (!accessToken) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        if (data.success && data.data) {
          login(data.data, accessToken);
        } else {
          logout();
        }
      } catch {
        // Token invalid or expired — try refresh
        try {
          const { data: refreshData } = await api.post('/auth/refresh', {}, { withCredentials: true });
          if (refreshData.success && refreshData.data?.accessToken) {
            const newToken = refreshData.data.accessToken;
            const { data: meData } = await api.get('/auth/me', {
              headers: { Authorization: `Bearer ${newToken}` },
            });
            if (meData.success && meData.data) {
              login(meData.data, newToken);
            } else {
              logout();
            }
          } else {
            logout();
          }
        } catch {
          logout();
        }
      }
    };

    verifyToken();
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}

// Registers push subscription after login
function PushNotificationRegistrar() {
  usePushNotifications();
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <OfflineIndicator />
      <OnlineStatusListener />
      <AuthInitializer />
      <PushNotificationRegistrar />
      <React.Suspense fallback={<div className="min-h-screen bg-ink-900 flex items-center justify-center"><div className="w-8 h-8 border-2 border-jade-500 border-t-transparent rounded-full animate-spin"></div></div>}>
        <RouterProvider router={router} />
      </React.Suspense>
      <UpdateBanner />
    </QueryClientProvider>
  );
}

