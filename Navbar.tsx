import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Repeat2,
  Users,
  Compass,
  GraduationCap,
  LifeBuoy,
  Sparkles,
} from 'lucide-react';
import { Logo } from './Logo';
import { Avatar } from './Avatar';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/skillswap', label: 'SkillSwap' },
    { to: '/teammates', label: 'AI Team Matcher' },
    { to: '/opportunities', label: 'Opportunities' },
    { to: '/about', label: 'About' },
  ];

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'text-indigo-700 bg-indigo-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50 transition"
              >
                <Avatar user={user} size="xs" />
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold text-slate-900">{user.name.split(' ')[0]}</div>
                  <div className="text-[10px] text-slate-500 capitalize">{user.role}</div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white shadow-xl py-2 z-20 animate-fade-in">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link onClick={() => setMenuOpen(false)} to="/dashboard" className="flex items-center gap-2.5 px-4 py-2 text-sm text-blue-700 font-medium hover:bg-blue-50">
                        <Sparkles className="h-4 w-4 text-blue-500" /> Student Dashboard
                      </Link>
                      <Link onClick={() => setMenuOpen(false)} to="/profile" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                        <UserIcon className="h-4 w-4 text-slate-400" /> My Skill Passport
                      </Link>
                      <Link onClick={() => setMenuOpen(false)} to="/skillswap" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                        <Repeat2 className="h-4 w-4 text-slate-400" /> SkillSwap Dashboard
                      </Link>
                      <Link onClick={() => setMenuOpen(false)} to="/teammates" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                        <Users className="h-4 w-4 text-slate-400" /> Find Your Teammate
                      </Link>
                      <Link onClick={() => setMenuOpen(false)} to="/opportunities" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                        <Compass className="h-4 w-4 text-slate-400" /> Opportunity Radar
                      </Link>
                      <Link onClick={() => setMenuOpen(false)} to="/mentors" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                        <GraduationCap className="h-4 w-4 text-slate-400" /> Senior-to-Junior Connect
                      </Link>
                      <Link onClick={() => setMenuOpen(false)} to="/campus-help" className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                        <LifeBuoy className="h-4 w-4 text-slate-400" /> Campus Help Desk
                      </Link>
                    </div>
                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-indigo-700 hover:bg-indigo-50 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold ub-btn-primary"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1 animate-fade-in">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 mt-2 border-t border-slate-100 space-y-1">
            <Link to="/teammates" onClick={() => setMobileOpen(false)} className="block px-3.5 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg">Find Your Teammate</Link>
            <Link to="/mentors" onClick={() => setMobileOpen(false)} className="block px-3.5 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg">Senior-to-Junior Connect</Link>
            <Link to="/campus-help" onClick={() => setMobileOpen(false)} className="block px-3.5 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg">Campus Help Desk</Link>
          </div>
          <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 text-sm font-semibold text-slate-800"
                >
                  <Avatar user={user} size="xs" /> {user.name}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 bg-rose-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-4 py-2.5 rounded-xl bg-indigo-600 text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
