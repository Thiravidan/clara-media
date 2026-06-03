import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import { logout as logoutAction } from '../store/authSlice';
import { toggleTheme } from '../store';
import { authApi } from '../api';
import Avatar from './Avatar';
import { useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useQuery } from '@tanstack/react-query';
import { userApi } from '../api';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s: RootState) => s.auth);
  const theme = useSelector((s: RootState) => s.ui.theme);
  const [q, setQ] = useState('');
  const dq = useDebounce(q, 300);

  const { data: results = [] } = useQuery({
    queryKey: ['search-users', dq],
    queryFn: () => userApi.search(dq),
    enabled: dq.length > 1,
  });

  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    dispatch(logoutAction());
    navigate('/login');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium ${
      isActive ? 'bg-brand-600 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-800'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
        <Link to="/" className="text-xl font-bold text-brand-600">Clara</Link>

        {user && (
          <div className="relative flex-1 max-w-md">
            <input className="input" placeholder="Search developers..."
              value={q} onChange={(e) => setQ(e.target.value)} />
            {dq && results.length > 0 && (
              <div className="absolute mt-1 w-full card p-1 max-h-80 overflow-auto">
                {results.map((u) => (
                  <Link key={u.id} to={`/profile/${u.id}`} onClick={() => setQ('')}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Avatar user={u} size={32} />
                    <div>
                      <div className="text-sm font-medium">{u.fullName}</div>
                      <div className="text-xs text-slate-500">@{u.username}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        <nav className="ml-auto flex items-center gap-1">
          {user ? (
            <>
              <NavLink to="/" className={linkClass}>Feed</NavLink>
              <NavLink to="/messages" className={linkClass}>Messages</NavLink>
              <NavLink to="/notifications" className={linkClass}>Alerts</NavLink>
              <NavLink to={`/profile/${user.id}`} className={linkClass}>Profile</NavLink>
              <button className="btn-ghost px-3 py-2 text-sm"
                onClick={() => dispatch(toggleTheme())}>
                {theme === 'dark' ? '☀' : '🌙'}
              </button>
              <button className="btn-ghost px-3 py-2 text-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn-ghost text-sm">Login</Link>
              <Link to="/register" className="btn-primary text-sm">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
