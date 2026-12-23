import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Repeat2,
  Users,
  Compass,
  GraduationCap,
  LifeBuoy,
  UserCircle2,
  Bot,
  Bell,
  Coins,
  Menu,
  X,
  LogOut,
  CheckCheck,
  Sparkles,
  Home,
} from 'lucide-react';
import { Logo } from './Logo';
import { Avatar } from './Avatar';
import { useAuth } from '../context/AuthContext';
import { api, formatRelativeDate } from '../lib/api';
import type { NotificationItem } from '../lib/types';

export const SIDEBAR_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/skillswap', label: 'SkillSwap', icon: Repeat2 },
  { to: '/teammates', label: 'Find Teammates', icon: Users },
  { to: '/opportunities', label: 'Opportunity Radar', icon: Compass },
  { to: '/mentors', label: 'Senior Connect', icon: GraduationCap },
  { to: '/campus-help', label: 'Campus Help Desk', icon: LifeBuoy },
  { to: '/profile', label: 'My Profile', icon: UserCircle2 },
  { to: '/unibuddy', label: 'UniBuddy AI', icon: Bot, accent: true },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const data = await api<{ notifications: NotificationItem[]; unreadCount: number }>('/api/notifications');
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // ignore transient error
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications, location.pathname]);

  useEffect(() => {
    setDrawerOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  const markAllRead = async () => {
    try {
      await api('/api/notifications/read-all', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const openNotification = async (n: NotificationItem) => {
    if (!n.read) {
      api(`/api/notifications/${n.id}/read`, { method: 'POST' }).catch(() => {});
      setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    setNotifOpen(false);
    if (n.link) navigate(n.link);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const activeItem =
    SIDEBAR_ITEMS.find((i) => location.pathname === i.to || (i.to !== '/dashboard' && location.pathname.startsWith(i.to + '/'))) ||
    SIDEBAR_ITEMS[0];

  const renderNav = () => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        Student Workspace
      </div>
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? item.accent
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-600/25'
                    : 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                  : item.accent
                  ? 'text-violet-700 bg-violet-50/70 hover:bg-violet-100/80 border border-violet-100'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive
                      ? 'text-white'
                      : item.accent
                      ? 'text-violet-600'
                      : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {item.accent && !isActive && (
                  <span className="ml-auto inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-violet-200/70 text-violet-800">
                    AI
                  </span>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50/80 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/90 z-30">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
          <Link to="/" className="hover:opacity-90 transition">
            <Logo size="sm" />
          </Link>
        </div>

        {renderNav()}

        {/* Bottom sidebar card */}
        <div className="p-3 border-t border-slate-100 space-y-2 shrink-0">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-[#0E1733] to-blue-900 text-white hover:opacity-95 transition"
                title="Non-monetary campus contribution credits"
              >
                <span className="flex items-center gap-2 text-xs font-medium text-blue-100">
                  <Coins className="h-4 w-4 text-amber-300" />
                  Help Credits
                </span>
                <span className="font-display font-bold text-sm text-white">
                  {user.helpCredits ?? 0}
                </span>
              </Link>
              <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-100">
                <Avatar user={user} size="xs" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user.branch}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-2 p-1">
              <Link
                to="/login"
                className="block text-center w-full py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="block text-center w-full py-2 rounded-xl ub-btn-primary text-xs font-semibold"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl animate-fade-in">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
              <Link to="/" onClick={() => setDrawerOpen(false)}>
                <Logo size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav()}
            <div className="p-4 border-t border-slate-100">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 text-rose-600 text-sm font-semibold"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="text-center py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
                    Sign In
                  </Link>
                  <Link to="/register" className="text-center py-2.5 rounded-xl ub-btn-primary text-sm font-semibold">
                    Join Free
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-slate-900 truncate">{activeItem.label}</span>
                {user?.role === 'admin' && (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
                    Admin
                  </span>
                )}
              </div>
              <p className="hidden sm:block text-[11px] text-slate-500 truncate">
                Your Campus. Your Connections. Your Growth.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              to="/"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              title="Back to landing page"
            >
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>

            {user && (
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold hover:bg-amber-100 transition"
                title="Non-monetary Help Credits"
              >
                <Coins className="h-3.5 w-3.5 text-amber-600" />
                <span>{user.helpCredits ?? 0}</span>
                <span className="hidden sm:inline">Credits</span>
              </Link>
            )}

            <Link
              to="/unibuddy"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-200 text-violet-700 text-xs font-semibold hover:bg-violet-100 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask UniBuddy
            </Link>

            {/* Notifications */}
            {user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-white" />
                  )}
                </button>
                {notifOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl z-20 overflow-hidden animate-fade-in">
                      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-slate-900">Notifications</p>
                          <p className="text-[11px] text-slate-500">
                            {unreadCount > 0 ? `${unreadCount} unread updates` : 'You are all caught up'}
                          </p>
                        </div>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllRead}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                          >
                            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-sm text-slate-500">
                            No notifications yet. Connect with peers to get updates!
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => openNotification(n)}
                              className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition flex items-start gap-3 ${
                                n.read ? 'bg-white' : 'bg-blue-50/40'
                              }`}
                            >
                              <span
                                className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                                  n.read ? 'bg-slate-300' : 'bg-blue-600'
                                }`}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                                <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                                <p className="text-[10px] text-slate-400 mt-1">{formatRelativeDate(n.createdAt)}</p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {user ? (
              <Link to="/profile" className="hidden sm:flex items-center gap-2 pl-1 pr-1 py-1 rounded-full hover:bg-slate-100 transition">
                <Avatar user={user} size="xs" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
};
