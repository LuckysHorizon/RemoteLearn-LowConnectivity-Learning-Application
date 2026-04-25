import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY as string;

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushNotifications() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    // Only run for authenticated students (not admin)
    if (!isAuthenticated || !user || user.role !== 'STUDENT') return;
    // Only run if browser supports push
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    // Only run if we have a VAPID key configured
    if (!VAPID_PUBLIC_KEY) return;

    const registerPush = async () => {
      try {
        // Wait for the service worker to be ready
        const registration = await navigator.serviceWorker.ready;

        // Check if already subscribed
        const existingSub = await registration.pushManager.getSubscription();
        if (existingSub) {
          // Already subscribed — ensure backend has it (silent re-sync)
          await api.post('/push/subscribe', { subscription: existingSub.toJSON() }).catch(() => {});
          return;
        }

        // Request permission if not already granted
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') return;

        // Subscribe to push
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as unknown as ArrayBuffer,
        });

        // Send subscription to backend
        await api.post('/push/subscribe', { subscription: subscription.toJSON() });
      } catch (err) {
        // Silently fail — push is non-critical
        console.warn('[Vidyapath] Push registration failed:', err);
      }
    };

    registerPush();
  }, [isAuthenticated, user]);
}
