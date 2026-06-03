import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import { getSocket, disconnectSocket } from './services/socket';

const Landing        = lazy(() => import('./pages/Landing'));
const Login          = lazy(() => import('./pages/Login'));
const Register       = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword  = lazy(() => import('./pages/ResetPassword'));
const Feed           = lazy(() => import('./pages/Feed'));
const Profile        = lazy(() => import('./pages/Profile'));
const Settings       = lazy(() => import('./pages/Settings'));
const Messages       = lazy(() => import('./pages/Messages'));
const Notifications  = lazy(() => import('./pages/Notifications'));
const Search         = lazy(() => import('./pages/Search'));
const NotFound       = lazy(() => import('./pages/NotFound'));

export default function App() {
  const { isAuthenticated, accessToken } = useAuth();
  const theme = useSelector((s: RootState) => s.ui.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    if (accessToken) getSocket();
    else disconnectSocket();
  }, [accessToken]);

  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <Routes>
        <Route path="/welcome"          element={<Landing />} />
        <Route path="/login"            element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
        <Route path="/register"         element={isAuthenticated ? <Navigate to="/" /> : <Register />} />
        <Route path="/forgot-password"  element={<ForgotPassword />} />
        <Route path="/reset-password"   element={<ResetPassword />} />

        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route path="/"                element={<Feed />} />
          <Route path="/profile/:id"     element={<Profile />} />
          <Route path="/settings"        element={<Settings />} />
          <Route path="/messages"        element={<Messages />} />
          <Route path="/notifications"   element={<Notifications />} />
          <Route path="/search"          element={<Search />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
