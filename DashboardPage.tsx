import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Repeat2,
  Users,
  Compass,
  GraduationCap,
  LifeBuoy,
  Bot,
  Coins,
  Bell,
  ArrowRight,
  Check,
  X,
  Calendar,
  Sparkles,
  UserCircle2,
  CheckCircle2,
  Activity,
  Loader2,
} from 'lucide-react';
import { api, daysUntil, formatRelativeDate } from '../lib/api';
import type { DashboardData, PlatformStats } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/Avatar';
import { DemoBadge } from '../components/DemoBanner';

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardPage: React.FC = () => {
  const { user, login, notify, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [guestStats, setGuestStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      if (user) {
        const res = await api<DashboardData>('/api/dashboard');
        setData(res);
      } else {
        setData(null);
        const s = await api<PlatformStats>('/api/stats').catch(() => null);
        setGuestStats(s);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, notify]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const respondSwap = async (swapId: string, status: 'active' | 'rejected') => {
    setBusyAction(swapId);
    try {
      await api(`/api/skillswaps/${swapId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(status === 'active' ? 'SkillSwap accepted! Open SkillSwap to chat.' : 'SkillSwap declined.');
      loadDashboard();
      refreshUser();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Action failed', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const respondInvite = async (invId: string, status: 'accepted' | 'declined') => {
    setBusyAction(invId);
    try {
      await api(`/api/teammates/invitations/${invId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(status === 'accepted' ? 'Joined the project team! +10 Help Credits earned.' : 'Invitation declined.');
      loadDashboard();
      refreshUser();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Action failed', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const markNotifRead = async (id: string, link: string) => {
    await api(`/api/notifications/${id}/read`, { method: 'POST' }).catch(() => {});
    if (link) navigate(link);
    else loadDashboard();
  };

  const quickDemoLogin = async () => {
    setBusyAction('demo');
    try {
      await login('student@unibridge.demo', 'demo1234');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Demo login failed', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          Loading your personalized UniBridge dashboard…
        </div>
      </div>
    );
  }

  if (!user || !data) {
    return (
      <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6 animate-fade-in">
        <div className="rounded-3xl ub-brand-gradient p-8 sm:p-10 text-white shadow-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-blue-100 mb-4">
            <Sparkles className="h-3.5 w-3.5" /> Personalized Student Hub
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {getGreeting()}! Welcome to UniBridge.
          </h1>
          <p className="mt-3 text-blue-100 max-w-2xl text-sm sm:text-base leading-relaxed">
            Sign in to unlock your personalized dashboard with AI teammate matches, mutual SkillSwap requests, Opportunity Radar rankings, Help Credits, and UniBuddy AI chat history.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busyAction === 'demo'}
              onClick={quickDemoLogin}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0E1733] font-bold text-sm hover:bg-blue-50 transition"
            >
              <UserCircle2 className="h-4 w-4 text-blue-600" />
              {busyAction === 'demo' ? 'Signing in…' : 'Launch Instant Student Demo'}
            </button>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/30 bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition"
            >
              Create Account <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Demo Students', val: guestStats?.studentsConnected ?? 8, to: '/skillswap', icon: Users },
            { label: 'SkillSwaps Active', val: guestStats?.skillsExchanged ?? 4, to: '/skillswap', icon: Repeat2 },
            { label: 'Opportunities', val: guestStats?.opportunitiesDiscovered ?? 12, to: '/opportunities', icon: Compass },
            { label: 'Senior Mentors', val: guestStats?.mentorsAvailable ?? 4, to: '/mentors', icon: GraduationCap },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <Link key={k.label} to={k.to} className="ub-card ub-card-hover p-5">
                <Icon className="h-5 w-5 text-blue-600 mb-3" />
                <p className="font-display text-2xl font-extrabold text-slate-900">{k.val}</p>
                <p className="text-xs text-slate-500 mt-0.5">{k.label}</p>
              </Link>
            );
          })}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Link to="/teammates" className="ub-card ub-card-hover p-6">
            <Users className="h-6 w-6 text-violet-600" />
            <h3 className="mt-3 font-bold text-slate-900">Try AI Team Matcher</h3>
            <p className="mt-1 text-xs text-slate-500">Enter a project idea and see real weighted match percentages.</p>
          </Link>
          <Link to="/unibuddy" className="ub-card ub-card-hover p-6">
            <Bot className="h-6 w-6 text-blue-600" />
            <h3 className="mt-3 font-bold text-slate-900">Chat with UniBuddy AI</h3>
            <p className="mt-1 text-xs text-slate-500">Ask who can teach a skill or which opportunities match you.</p>
          </Link>
          <Link to="/campus-help" className="ub-card ub-card-hover p-6">
            <LifeBuoy className="h-6 w-6 text-emerald-600" />
            <h3 className="mt-3 font-bold text-slate-900">Browse Help Desk</h3>
            <p className="mt-1 text-xs text-slate-500">See solved campus questions and peer help threads.</p>
          </Link>
        </div>
      </div>
    );
  }

  const { metrics, recommendedTeammates, recommendedOpportunities, pendingSwaps, pendingInvites, recentActivity, notifications } = data;
  const firstName = user.name.split(' ')[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Greeting Banner */}
      <div className="rounded-3xl ub-brand-gradient p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg shadow-blue-950/10">
        <div className="flex items-start sm:items-center gap-4">
          <Avatar user={user} size="lg" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {getGreeting()}, {firstName}!
              </h1>
              <DemoBadge label="Live Prototype" />
            </div>
            <p className="mt-1 text-sm text-blue-100">
              {user.branch} · {user.year} · {user.college}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(user.skillsTeach || []).slice(0, 3).map((s) => (
                <span key={s.name} className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white border border-white/15">
                  Teaches: {s.name}
                </span>
              ))}
              {(user.interests || []).slice(0, 2).map((i) => (
                <span key={i} className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-violet-500/30 text-violet-100">
                  {i}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/teammates"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0E1733] text-xs font-bold hover:bg-blue-50 transition"
          >
            <Users className="h-4 w-4 text-blue-600" /> AI Match Team
          </Link>
          <Link
            to="/skillswap"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold transition"
          >
            <Repeat2 className="h-4 w-4" /> Find Swap
          </Link>
          <Link
            to="/unibuddy"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition"
          >
            <Bot className="h-4 w-4" /> Ask UniBuddy
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Help Credits', value: metrics.helpCredits, sub: 'Non-monetary points', icon: Coins, tint: 'bg-amber-50 text-amber-600', to: '/profile' },
          { label: 'Active SkillSwaps', value: metrics.activeSwaps, sub: `${metrics.completedSwaps} completed`, icon: Repeat2, tint: 'bg-blue-50 text-blue-600', to: '/skillswap' },
          { label: 'Pending Requests', value: metrics.pendingRequests, sub: 'Swaps & team invites', icon: Bell, tint: 'bg-violet-50 text-violet-600', to: '/skillswap' },
          { label: 'Saved Opportunities', value: metrics.savedOpportunities, sub: `${metrics.unreadNotifications} unread alerts`, icon: Compass, tint: 'bg-emerald-50 text-emerald-600', to: '/opportunities' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} to={kpi.to} className="ub-card ub-card-hover p-5">
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold text-slate-500">{kpi.label}</span>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${kpi.tint}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#0E1733]">{kpi.value}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{kpi.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT (8 cols) */}
        <div className="xl:col-span-8 space-y-6">
          {/* Pending Requests (Swaps + Team Invites) */}
          {(pendingSwaps.length > 0 || pendingInvites.length > 0) && (
            <section className="ub-card p-6 border-blue-200/80 bg-blue-50/30">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-[#0E1733] flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  Action Needed: Pending Requests ({pendingSwaps.length + pendingInvites.length})
                </h2>
              </div>
              <div className="space-y-3">
                {pendingSwaps.map((s) => (
                  <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar user={s.fromUser} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {s.fromUser?.name} wants a SkillSwap
                        </p>
                        <p className="text-xs text-slate-600">
                          Offers <strong className="text-blue-700">{s.teachSkill}</strong> ↔ Wants <strong className="text-violet-700">{s.learnSkill}</strong>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyAction === s.id}
                        onClick={() => respondSwap(s.id, 'active')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        disabled={busyAction === s.id}
                        onClick={() => respondSwap(s.id, 'rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-semibold transition"
                      >
                        <X className="h-3.5 w-3.5" /> Decline
                      </button>
                    </div>
                  </div>
                ))}
                {pendingInvites.map((inv) => (
                  <div key={inv.id} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar user={inv.fromUser} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Team Invite: {inv.projectTitle}
                        </p>
                        <p className="text-xs text-slate-600">
                          From {inv.fromUser?.name} · {inv.matchScore}% profile match
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyAction === inv.id}
                        onClick={() => respondInvite(inv.id, 'accepted')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
                      >
                        <Check className="h-3.5 w-3.5" /> Join (+10)
                      </button>
                      <button
                        type="button"
                        disabled={busyAction === inv.id}
                        onClick={() => respondInvite(inv.id, 'declined')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-semibold transition"
                      >
                        <X className="h-3.5 w-3.5" /> Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recommended Teammates */}
          <section className="ub-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-[#0E1733]">Recommended Teammates</h2>
                <p className="text-xs text-slate-500">Computed from your learning goals, interests & complementary skills</p>
              </div>
              <Link to="/teammates" className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1">
                Open AI Matcher <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendedTeammates.map((m) => (
                <div key={m.user.id} className="rounded-xl border border-slate-200 p-4 hover:border-blue-300 transition flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Avatar user={m.user} size="sm" />
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold">
                      {m.matchScore}% Match
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{m.user.name}</h3>
                  <p className="text-[11px] text-slate-500">{m.user.branch} · {m.user.year}</p>
                  <p className="mt-2 text-xs text-slate-600 flex-1 line-clamp-2">
                    {m.reasons[0] || 'Complementary campus skill set.'}
                  </p>
                  <Link
                    to={`/profile/${m.user.id}`}
                    className="mt-3 text-center py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-semibold text-slate-700 transition"
                  >
                    View Passport
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Recommended Opportunities */}
          <section className="ub-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-[#0E1733]">Recommended Opportunities</h2>
                <p className="text-xs text-slate-500">Ranked against your skills and branch (Demo listings)</p>
              </div>
              <Link to="/opportunities" className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1">
                Explore Radar <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {recommendedOpportunities.map((o) => {
                const days = daysUntil(o.deadline);
                return (
                  <Link
                    key={o.id}
                    to="/opportunities"
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/20 transition"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                          {o.category}
                        </span>
                        {o.matchScore ? (
                          <span className="px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 text-[10px] font-bold">
                            {o.matchScore}% Fit
                          </span>
                        ) : null}
                        <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {days >= 0 ? `${days}d left` : 'Closed'}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-slate-900 truncate">{o.title}</h3>
                      <p className="text-xs text-slate-500 truncate">
                        {o.organizer} · {o.mode}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 hidden sm:block" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Profile Summary & Skills */}
          <section className="ub-card p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#0E1733]">My Skill Snapshot</h2>
              <Link to="/profile" className="text-xs font-semibold text-blue-600 hover:underline">
                Edit Passport
              </Link>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <p className="font-semibold text-slate-500 mb-1.5">Can Teach</p>
                <div className="flex flex-wrap gap-1.5">
                  {(user.skillsTeach || []).length ? (
                    user.skillsTeach.map((s) => (
                      <span key={s.name} className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-100">
                        {s.name}
                      </span>
                    ))
                  ) : (
                    <Link to="/profile" className="text-blue-600 hover:underline">Add skills you know →</Link>
                  )}
                </div>
              </div>
              <div>
                <p className="font-semibold text-slate-500 mb-1.5">Want to Learn</p>
                <div className="flex flex-wrap gap-1.5">
                  {(user.skillsLearn || []).length ? (
                    user.skillsLearn.map((s) => (
                      <span key={s.name} className="px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 font-semibold border border-violet-100">
                        {s.name}
                      </span>
                    ))
                  ) : (
                    <Link to="/profile" className="text-violet-600 hover:underline">Add learning goals →</Link>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Notifications */}
          <section className="ub-card p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#0E1733] flex items-center gap-2">
                <Bell className="h-4 w-4 text-blue-600" /> Recent Notifications
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">
                {metrics.unreadNotifications} unread
              </span>
            </div>
            <div className="space-y-2.5">
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center">You’re all caught up!</p>
              ) : (
                notifications.slice(0, 5).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markNotifRead(n.id, n.link)}
                    className={`w-full text-left p-3 rounded-xl border transition ${
                      n.read ? 'border-slate-100 bg-white hover:bg-slate-50' : 'border-blue-200 bg-blue-50/40 hover:bg-blue-50'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                      {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />}
                      {n.title}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{formatRelativeDate(n.createdAt)}</p>
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Community Activity */}
          <section className="ub-card p-6">
            <h2 className="text-sm font-bold text-[#0E1733] flex items-center gap-2 mb-3">
              <Activity className="h-4 w-4 text-emerald-600" /> Community Activity
            </h2>
            <div className="space-y-3">
              {recentActivity.map((act) => (
                <Link key={act.id} to={act.link} className="block group">
                  <p className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 transition flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-slate-300 group-hover:text-blue-500 shrink-0" />
                    <span className="truncate">{act.title}</span>
                  </p>
                  <p className="text-[11px] text-slate-500 pl-5 truncate">{act.description}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
