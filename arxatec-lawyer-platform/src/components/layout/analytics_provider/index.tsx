import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { analytics } from '@/services/analytics';
import { useUserStore } from '@/store';

export default function AnalyticsProvider() {
  const location = useLocation();
  const user = useUserStore((s) => s.user);
  const prevUserId = useRef<string | null>(null);

  useEffect(() => {
    analytics.pageView(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    if (user?.id && user.id !== prevUserId.current) {
      analytics.identify(user.id, {
        $name: user.name,
        $email: user.email,
      });
      prevUserId.current = user.id;
    }
    if (!user && prevUserId.current) {
      analytics.reset();
      prevUserId.current = null;
    }
  }, [user]);

  return <Outlet />;
}
