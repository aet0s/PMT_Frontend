// client/src/App.jsx
import React, { Suspense, useEffect } from 'react';
import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
  Navigate,
  useLocation,
  useParams,
  useRouteError
} from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { NotificationSoundProvider } from './context/NotificationSoundContext';
import { PushNotificationProvider } from './context/PushNotificationContext';
import { SocketProvider } from './context/SocketProvider';
import { ToastProvider } from './components/ui/Toast';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { UnsavedChangesProvider } from './context/UnsavedChangesContext';
import PushNotificationBanner from './components/Notifications/PushNotificationBanner';
import Spinner from './components/ui/Spinner';
import { getTenantItem, setTenantItem, removeTenantItem } from './lib/storage';
import { getWorkspaces } from './api/workspaces';
import { getBoard } from './api/boards';
import { safeLazy } from './lib/safeLazy';

const LandingPage = safeLazy(() => import('./pages/LandingPage'), 'LandingPage');
const LoginPage = safeLazy(() => import('./pages/LoginPage'), 'LoginPage');
const RegisterPage = safeLazy(() => import('./pages/RegisterPage'), 'RegisterPage');
const ForgotPasswordPage = safeLazy(() => import('./pages/ForgotPasswordPage'), 'ForgotPasswordPage');
const ResetPasswordPage = safeLazy(() => import('./pages/ResetPasswordPage'), 'ResetPasswordPage');
const ChangePasswordPage = safeLazy(() => import('./pages/ChangePasswordPage'), 'ChangePasswordPage');
const InviteAcceptPage = safeLazy(() => import('./pages/InviteAcceptPage'), 'InviteAcceptPage');
const BoardPage = safeLazy(() => import('./pages/BoardPage'), 'BoardPage');
const AccountPage = safeLazy(() => import('./pages/AccountPage'), 'AccountPage');
const NotFoundPage = safeLazy(() => import('./pages/NotFoundPage'), 'NotFoundPage');
const AccessDeniedPage = safeLazy(() => import('./pages/AccessDeniedPage'), 'AccessDeniedPage');

// DEV-only: guarded so Vite tree-shakes this import entirely in production builds
const DevComponentsPage = import.meta.env.DEV
  ? safeLazy(() => import('./pages/DevComponentsPage'), 'DevComponentsPage')
  : null;

// Focus management and skip link support
function NavigationManager() {
  const location = useLocation();

  useEffect(() => {
    // Focus the first heading on navigation for screen readers
    const timer = setTimeout(() => {
      const heading = document.querySelector('h1[tabindex="-1"], h1');
      if (heading) {
        heading.focus();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-none"
    >
      Skip to content
    </a>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen w-screen bg-app flex flex-col items-center justify-center space-y-4">
      <Spinner size="xl" />
      <p className="text-sm font-semibold text-text-secondary">Loading Meridian...</p>
    </div>
  );
}

// Protected Route Guard with Neutral Loading Screen
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    const nextPath = encodeURIComponent(location.pathname + location.search + location.hash);
    return <Navigate to={`/login?next=${nextPath}`} replace />;
  }

  if (user.must_change_password && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }

  return children;
}

// Public auth route guard: redirects logged-in users to home
function PublicAuthRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (user) {
    if (user.must_change_password) {
      return <Navigate to="/change-password" replace />;
    }
    return <RootRedirect />;
  }

  return children;
}

// Root route: guests see the public landing page on the frontend domain; signed-in users redirect to workspace
function RootLandingRoute() {
  const { user, loading } = useAuth();
  const hostname = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
  const isApiHost = hostname === 'pmtmgmt.solarman.in';

  useEffect(() => {
    if (isApiHost && typeof window !== 'undefined') {
      window.location.replace(`https://meridian.solarman.in${window.location.pathname}${window.location.search}${window.location.hash}`);
    }
  }, [isApiHost]);

  if (isApiHost) {
    return <LoadingScreen />;
  }

  let hasSessionHint = false;
  try {
    hasSessionHint = typeof localStorage !== 'undefined' && localStorage.getItem('taskflow_has_session') === '1';
  } catch {
    hasSessionHint = false;
  }

  if (user) {
    return <RootRedirect />;
  }

  if (loading && hasSessionHint) {
    return <LoadingScreen />;
  }

  return <LandingPage />;
}

// Root redirect to last visited workspace or first available workspace
function RootRedirect() {
  const { user } = useAuth();
  const [targetUrl, setTargetUrl] = React.useState(null);

  useEffect(() => {
    async function determineHome() {
      if (!user) return;
      try {
        const res = await getWorkspaces();
        const activeWorkspaces = (res.workspaces || []).filter((w) => !w.is_archived);
        if (activeWorkspaces.length > 0) {
          const lastWsId = getTenantItem(user?.tenant_id, 'last_workspace_id', null);
          const matched = activeWorkspaces.find((w) => String(w.id) === String(lastWsId));
          const targetWs = matched || activeWorkspaces[0];
          setTenantItem(user?.tenant_id, 'last_workspace_id', targetWs.id);
          setTargetUrl(`/w/${targetWs.id}/home`);
        } else {
          removeTenantItem(user?.tenant_id, 'last_workspace_id');
          setTargetUrl('/w/none');
        }
      } catch {
        setTargetUrl('/w/none');
      }
    }
    determineHome();
  }, [user]);

  if (!targetUrl) {
    return <LoadingScreen />;
  }

  return <Navigate to={targetUrl} replace />;
}



// Redirect top-level /account and /profile to the active workspace profile route
function AccountRedirect() {
  const { user } = useAuth();
  const { tab } = useParams();
  const location = useLocation();
  const [targetUrl, setTargetUrl] = React.useState(null);

  useEffect(() => {
    async function determineProfileUrl() {
      if (!user) return;
      try {
        const res = await getWorkspaces();
        const activeWorkspaces = (res.workspaces || []).filter((w) => !w.is_archived);
        if (activeWorkspaces.length > 0) {
          const lastWsId = getTenantItem(user?.tenant_id, 'last_workspace_id', null);
          const matched = activeWorkspaces.find((w) => String(w.id) === String(lastWsId));
          const targetWs = matched || activeWorkspaces[0];
          setTenantItem(user?.tenant_id, 'last_workspace_id', targetWs.id);
          const isProfile = location.pathname.startsWith('/profile');
          const prefix = isProfile ? 'profile' : 'account';
          const tabSuffix = tab ? `/${tab}` : '';
          setTargetUrl(`/w/${targetWs.id}/${prefix}${tabSuffix}`);
        } else {
          setTargetUrl('/w/none');
        }
      } catch {
        setTargetUrl('/');
      }
    }
    determineProfileUrl();
  }, [user, tab, location.pathname]);

  if (!targetUrl) {
    return <LoadingScreen />;
  }

  return <Navigate to={targetUrl} replace />;
}

// Redirect top-level /b/:boardId to canonical workspace board route
function BoardRedirect() {
  const { boardId } = useParams();
  const location = useLocation();
  const [targetUrl, setTargetUrl] = React.useState(null);

  useEffect(() => {
    async function resolve() {
      try {
        const res = await getBoard(boardId);
        const wsId = res?.board?.workspace_id;
        if (wsId) {
          setTargetUrl(`/w/${wsId}/p/${boardId}/board${location.search}${location.hash}`);
          return;
        }
      } catch (err) {
        console.error('Failed to resolve board URL:', err);
      }
      setTargetUrl('/404');
    }
    resolve();
  }, [boardId, location.search, location.hash]);

  if (!targetUrl) {
    return <LoadingScreen />;
  }

  return <Navigate to={targetUrl} replace />;
}

// Root layout providing unsaved changes guard, navigation manager, and suspense outlet
function RootLayout() {
  return (
    <UnsavedChangesProvider>
      <NavigationManager />
      <PushNotificationBanner />
      <Suspense fallback={<LoadingScreen />}>
        <Outlet />
      </Suspense>
    </UnsavedChangesProvider>
  );
}

// Fallback UI for uncaught route errors
function RouteErrorFallback() {
  const error = useRouteError();
  console.error('Route error caught:', error);
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-app">
      <div className="flex flex-col items-center justify-center max-w-md w-full p-8 text-center bg-surface border border-border rounded-2xl shadow-xl space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-danger-tint text-danger-text flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-text-primary">Something went wrong</h2>
        <p className="text-sm text-text-secondary">
          {error?.statusText || error?.message || 'An unexpected application error occurred.'}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer"
        >
          Reload Application
        </button>
      </div>
    </div>
  );
}

// Data router for useBlocker support
const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        path: '/login',
        element: (
          <PublicAuthRoute>
            <LoginPage />
          </PublicAuthRoute>
        )
      },
      {
        path: '/register',
        element: (
          <PublicAuthRoute>
            <RegisterPage />
          </PublicAuthRoute>
        )
      },
      {
        path: '/forgot-password',
        element: (
          <PublicAuthRoute>
            <ForgotPasswordPage />
          </PublicAuthRoute>
        )
      },
      {
        path: '/reset-password',
        element: (
          <PublicAuthRoute>
            <ResetPasswordPage />
          </PublicAuthRoute>
        )
      },
      {
        path: '/change-password',
        element: <ChangePasswordPage />
      },
      {
        path: '/invite',
        element: <InviteAcceptPage />
      },
      {
        path: '/invite/:token',
        element: <InviteAcceptPage />
      },
      ...(import.meta.env.DEV && DevComponentsPage
        ? [
            {
              path: '/dev/components',
              element: <DevComponentsPage />
            }
          ]
        : []),
      {
        path: '/',
        element: <RootLandingRoute />
      },
      {
        path: '/account',
        element: (
          <ProtectedRoute>
            <AccountRedirect />
          </ProtectedRoute>
        )
      },
      {
        path: '/account/:tab',
        element: (
          <ProtectedRoute>
            <AccountRedirect />
          </ProtectedRoute>
        )
      },
      {
        path: '/profile',
        element: (
          <ProtectedRoute>
            <AccountRedirect />
          </ProtectedRoute>
        )
      },
      {
        path: '/profile/:tab',
        element: (
          <ProtectedRoute>
            <AccountRedirect />
          </ProtectedRoute>
        )
      },
      {
        path: '/w/:workspaceId/*',
        element: (
          <ProtectedRoute>
            <BoardPage />
          </ProtectedRoute>
        )
      },
      {
        path: '/b/:boardId',
        element: (
          <ProtectedRoute>
            <BoardRedirect />
          </ProtectedRoute>
        )
      },
      {
        path: '/403',
        element: <AccessDeniedPage />
      },
      {
        path: '/404',
        element: <NotFoundPage />
      },
      {
        path: '*',
        element: <NotFoundPage />
      }
    ]
  }
], {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true
  }
});

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <NotificationSoundProvider>
              <PushNotificationProvider>
                <SocketProvider>
                  <RouterProvider router={router} future={{ v7_startTransition: true }} />
                </SocketProvider>
              </PushNotificationProvider>
            </NotificationSoundProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
