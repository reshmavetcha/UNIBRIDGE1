import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Repeat2,
  Search,
  Sparkles,
  BookOpen,
  Lightbulb,
  Calendar,
  Check,
  X,
  Plus,
  Trash2,
  Clock,
  MapPin,
  ArrowRight,
  Send,
  MessageSquare,
  Star,
} from 'lucide-react';
import { api, formatRelativeDate } from '../lib/api';
import type { SkillMatch, SkillSwap, User } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/PageHeader';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';

const SKILL_CATEGORIES = [
  'All',
  'Programming',
  'Web Development',
  'Artificial Intelligence',
  'Design',
  'Communication',
  'Mathematics',
  'Electronics',
  'Mechanical Skills',
  'Content Creation',
  'Other Skills',
];

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

type TabKey = 'match' | 'teach' | 'learn' | 'exchanges';

export const SkillSwapPage: React.FC = () => {
  const { user, setUserDirect, notify } = useAuth();
  const [tab, setTab] = useState<TabKey>('match');
  const [matches, setMatches] = useState<SkillMatch[]>([]);
  const [swaps, setSwaps] = useState<SkillSwap[]>([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Add skill forms
  const [newTeach, setNewTeach] = useState({ name: '', category: 'Programming', level: 'Intermediate', description: '' });
  const [newLearn, setNewLearn] = useState({ name: '', category: 'Design', level: 'Beginner', goal: '' });

  // Send swap request modal
  const [swapTarget, setSwapTarget] = useState<User | null>(null);
  const [swapForm, setSwapForm] = useState({ teachSkill: '', learnSkill: '', category: 'Programming', message: '' });

  // Schedule session modal
  const [sessionTarget, setSessionTarget] = useState<SkillSwap | null>(null);
  const [sessionForm, setSessionForm] = useState({
    date: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    time: '18:00',
    mode: 'Online (Google Meet)',
    locationOrLink: '',
    notes: '',
  });

  // Exchange chat modal
  const [chatTargetId, setChatTargetId] = useState<string | null>(null);
  const [chatDraft, setChatDraft] = useState('');
  const [chatBusy, setChatBusy] = useState(false);

  // Ratings & feedback modal
  const [reviewTarget, setReviewTarget] = useState<SkillSwap | null>(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewBusy, setReviewBusy] = useState(false);

  const chatTarget = useMemo(
    () => swaps.find((s) => s.id === chatTargetId) || null,
    [swaps, chatTargetId]
  );

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatTarget || !chatDraft.trim() || chatBusy) return;
    setChatBusy(true);
    try {
      await api(`/api/skillswaps/${chatTarget.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: chatDraft.trim() }),
      });
      setChatDraft('');
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to send message', 'error');
    } finally {
      setChatBusy(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget || reviewBusy) return;
    setReviewBusy(true);
    try {
      await api(`/api/skillswaps/${reviewTarget.id}/review`, {
        method: 'POST',
        body: JSON.stringify(reviewForm),
      });
      notify('Thank you! Your feedback has been saved to their Skill Passport.');
      setReviewTarget(null);
      setReviewForm({ rating: 5, comment: '' });
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not submit review', 'error');
    } finally {
      setReviewBusy(false);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, sRes] = await Promise.all([
        api<{ matches: SkillMatch[] }>('/api/skillswaps/matches'),
        api<{ skillSwaps: SkillSwap[] }>(`/api/skillswaps?scope=${user ? 'mine' : 'all'}`),
      ]);
      setMatches(mRes.matches);
      setSwaps(sRes.skillSwaps);
    } catch {
      // ignore initial errors
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredMatches = useMemo(() => {
    const q = search.toLowerCase().trim();
    return matches.filter((m) => {
      const u = m.user;
      if (category !== 'All') {
        const hasCat =
          u.skillsTeach.some((s) => s.category === category) ||
          u.skillsLearn.some((s) => s.category === category);
        if (!hasCat) return false;
      }
      if (q) {
        const hay = [
          u.name,
          u.branch,
          ...u.skillsTeach.map((s) => s.name),
          ...u.skillsLearn.map((s) => s.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [matches, category, search]);

  const openSwapModal = (target: User) => {
    if (!user) {
      notify('Please sign in first to send a SkillSwap request.', 'info');
      return;
    }
    const defaultTeach = user.skillsTeach[0]?.name || 'Python';
    const defaultLearn = target.skillsTeach[0]?.name || '';
    const defaultCat = target.skillsTeach[0]?.category || 'Other Skills';
    setSwapTarget(target);
    setSwapForm({
      teachSkill: defaultTeach,
      learnSkill: defaultLearn,
      category: defaultCat,
      message: `Hi ${target.name.split(' ')[0]}! I'd love to learn ${defaultLearn} from you and can share ${defaultTeach} in exchange.`,
    });
  };

  const handleSendSwap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!swapTarget) return;
    try {
      await api('/api/skillswaps', {
        method: 'POST',
        body: JSON.stringify({ toUserId: swapTarget.id, ...swapForm }),
      });
      notify(`SkillSwap request sent to ${swapTarget.name}!`);
      setSwapTarget(null);
      loadData();
      setTab('exchanges');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to send request', 'error');
    }
  };

  const handleUpdateSwapStatus = async (swapId: string, status: SkillSwap['status']) => {
    try {
      await api(`/api/skillswaps/${swapId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(
        status === 'active'
          ? 'Exchange accepted! Schedule your first session.'
          : status === 'completed'
          ? 'Exchange marked as completed!'
          : 'Request declined.'
      );
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update exchange', 'error');
    }
  };

  const handleSaveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTarget) return;
    try {
      await api(`/api/skillswaps/${sessionTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'active', session: sessionForm }),
      });
      notify('Learning session scheduled!');
      setSessionTarget(null);
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to schedule session', 'error');
    }
  };

  const addTeachSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTeach.name.trim()) return;
    const updated = [...user.skillsTeach, { ...newTeach, name: newTeach.name.trim() }];
    try {
      const res = await api<{ user: User }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ skillsTeach: updated }),
      });
      setUserDirect(res.user);
      setNewTeach({ name: '', category: 'Programming', level: 'Intermediate', description: '' });
      notify('Added to skills you can teach!');
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save skill', 'error');
    }
  };

  const removeTeachSkill = async (idx: number) => {
    if (!user) return;
    const updated = user.skillsTeach.filter((_, i) => i !== idx);
    const res = await api<{ user: User }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify({ skillsTeach: updated }),
    });
    setUserDirect(res.user);
    notify('Skill removed.', 'info');
    loadData();
  };

  const addLearnSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newLearn.name.trim()) return;
    const updated = [...user.skillsLearn, { ...newLearn, name: newLearn.name.trim() }];
    try {
      const res = await api<{ user: User }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ skillsLearn: updated }),
      });
      setUserDirect(res.user);
      setNewLearn({ name: '', category: 'Design', level: 'Beginner', goal: '' });
      notify('Added to your learning wishlist!');
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save skill', 'error');
    }
  };

  const removeLearnSkill = async (idx: number) => {
    if (!user) return;
    const updated = user.skillsLearn.filter((_, i) => i !== idx);
    const res = await api<{ user: User }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify({ skillsLearn: updated }),
    });
    setUserDirect(res.user);
    notify('Skill removed.', 'info');
    loadData();
  };

  const activeSwaps = swaps.filter((s) => s.status === 'active');
  const pendingSwaps = swaps.filter((s) => s.status === 'pending');
  const completedSwaps = swaps.filter((s) => s.status === 'completed');

  return (
    <div className="bg-slate-50/60 min-h-screen pb-16">
      <PageHeader
        eyebrow="Feature 01 · Peer Learning"
        title="SkillSwap Dashboard"
        description="Exchange knowledge without spending money. List what you can teach, what you want to learn, and match with peers across campus."
        badge="Demo Profiles"
        actions={
          !user ? (
            <Link to="/login" className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-sm font-semibold transition">
              Sign in to swap <ArrowRight className="h-4 w-4" />
            </Link>
          ) : undefined
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-1.5 w-fit">
          {[
            { key: 'match', label: 'Find a Match', icon: Sparkles },
            { key: 'teach', label: 'Teach', icon: Lightbulb },
            { key: 'learn', label: 'Learn', icon: BookOpen },
            { key: 'exchanges', label: `My Exchanges (${swaps.length})`, icon: Repeat2 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key as TabKey)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  tab === t.key
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB: FIND A MATCH */}
        {tab === 'match' && (
          <div className="space-y-5 animate-fade-in">
            <div className="ub-card p-4 flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search students, skills (Python, UI/UX, CAD, ML)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500"
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
                ))}
              </select>
            </div>

            {!user && (
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-900">
                Showing smart matches previewed for demo student <strong>Aarav Sharma</strong>.{' '}
                <Link to="/login" className="font-semibold underline">Sign in</Link> to match using your own skills and send requests.
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((i) => <div key={i} className="ub-card h-64 animate-pulse bg-slate-100" />)}
              </div>
            ) : filteredMatches.length === 0 ? (
              <div className="ub-card p-12 text-center text-slate-500">
                No students match your current filters. Try another skill or category.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredMatches.map(({ user: stu, matchType, score, theyTeachMe, iTeachThem }) => (
                  <div key={stu.id} className="ub-card ub-card-hover p-5 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar user={stu} size="md" />
                        <div className="min-w-0">
                          <Link to={`/profile/${stu.id}`} className="text-sm font-bold text-slate-900 hover:text-indigo-700 truncate block">
                            {stu.name}
                          </Link>
                          <p className="text-xs text-slate-500 truncate">{stu.branch} · {stu.year}</p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          matchType === 'mutual'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : matchType === 'can_teach_you'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {matchType === 'mutual' ? `${score}% Mutual` : matchType === 'can_teach_you' ? 'Can Teach You' : matchType === 'wants_your_skill' ? 'Wants Your Skill' : 'Peer'}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-600 line-clamp-2">{stu.bio}</p>

                    {(theyTeachMe.length > 0 || iTeachThem.length > 0) && (
                      <div className="mt-3 rounded-xl bg-slate-50 border border-slate-100 p-2.5 text-[11px] space-y-1">
                        {theyTeachMe.length > 0 && (
                          <div className="text-emerald-700 font-medium">
                            ← Teaches you: <strong>{theyTeachMe.map((s) => s.name).join(', ')}</strong>
                          </div>
                        )}
                        {iTeachThem.length > 0 && (
                          <div className="text-indigo-700 font-medium">
                            → Wants from you: <strong>{iTeachThem.map((s) => s.name).join(', ')}</strong>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-4 space-y-2 flex-1">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Can Teach</p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {stu.skillsTeach.map((s) => (
                            <span key={s.name} className="rounded-md bg-indigo-50 text-indigo-700 px-2 py-0.5 text-[11px] font-medium">
                              {s.name}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Wants to Learn</p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {stu.skillsLearn.map((s) => (
                            <span key={s.name} className="rounded-md bg-violet-50 text-violet-700 px-2 py-0.5 text-[11px] font-medium">
                              {s.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openSwapModal(stu)}
                      className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2.5 transition"
                    >
                      <Send className="h-3.5 w-3.5" /> Request SkillSwap
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: TEACH */}
        {tab === 'teach' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Skills I Can Teach</h2>
              {!user ? (
                <div className="ub-card p-8 text-center">
                  <p className="text-sm text-slate-600">Sign in to list the skills you can share with fellow students.</p>
                  <Link to="/login" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-semibold">
                    Sign In
                  </Link>
                </div>
              ) : user.skillsTeach.length === 0 ? (
                <div className="ub-card p-8 text-center text-sm text-slate-500">
                  You haven&apos;t added any teaching skills yet. Add your first one on the right!
                </div>
              ) : (
                <div className="space-y-3">
                  {user.skillsTeach.map((s, idx) => (
                    <div key={`${s.name}-${idx}`} className="ub-card p-5 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">{s.name}</h3>
                          <span className="rounded-full bg-indigo-50 text-indigo-700 px-2 py-0.5 text-[11px] font-semibold">{s.category}</span>
                          <span className="rounded-full bg-slate-100 text-slate-600 px-2 py-0.5 text-[11px] font-medium">{s.level}</span>
                        </div>
                        {s.description && <p className="mt-1.5 text-xs text-slate-600">{s.description}</p>}
                      </div>
                      <button type="button" onClick={() => removeTeachSkill(idx)} className="text-slate-400 hover:text-rose-600 p-1">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <form onSubmit={addTeachSkill} className="ub-card p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Plus className="h-4 w-4 text-indigo-600" /> Add a Skill You Can Teach
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Skill Name</label>
                  <input
                    required
                    disabled={!user}
                    value={newTeach.name}
                    onChange={(e) => setNewTeach({ ...newTeach, name: e.target.value })}
                    placeholder="e.g. Python, Figma, Arduino..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                    <select
                      disabled={!user}
                      value={newTeach.category}
                      onChange={(e) => setNewTeach({ ...newTeach, category: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                    >
                      {SKILL_CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Level</label>
                    <select
                      disabled={!user}
                      value={newTeach.level}
                      onChange={(e) => setNewTeach({ ...newTeach, level: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                    >
                      {LEVELS.map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">What you can help with</label>
                  <textarea
                    rows={2}
                    disabled={!user}
                    value={newTeach.description}
                    onChange={(e) => setNewTeach({ ...newTeach, description: e.target.value })}
                    placeholder="Topics, mini-projects, or hands-on walkthroughs..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!user}
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm py-2.5 transition"
                >
                  Save Teaching Skill
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: LEARN */}
        {tab === 'learn' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Skills I Want to Learn</h2>
              {!user ? (
                <div className="ub-card p-8 text-center">
                  <p className="text-sm text-slate-600">Sign in to build your learning wishlist and unlock mutual SkillSwap matches.</p>
                  <Link to="/login" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-semibold">
                    Sign In
                  </Link>
                </div>
              ) : user.skillsLearn.length === 0 ? (
                <div className="ub-card p-8 text-center text-sm text-slate-500">
                  Add skills you want to learn so UniBridge can surface the best peer matches.
                </div>
              ) : (
                <div className="space-y-3">
                  {user.skillsLearn.map((s, idx) => (
                    <div key={`${s.name}-${idx}`} className="ub-card p-5 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">{s.name}</h3>
                          <span className="rounded-full bg-violet-50 text-violet-700 px-2 py-0.5 text-[11px] font-semibold">{s.category}</span>
                          <span className="rounded-full bg-slate-100 text-slate-600 px-2 py-0.5 text-[11px] font-medium">Goal: {s.level}</span>
                        </div>
                        {s.goal && <p className="mt-1.5 text-xs text-slate-600">{s.goal}</p>}
                      </div>
                      <button type="button" onClick={() => removeLearnSkill(idx)} className="text-slate-400 hover:text-rose-600 p-1">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <form onSubmit={addLearnSkill} className="ub-card p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Plus className="h-4 w-4 text-violet-600" /> Add a Skill You Want to Learn
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Skill Name</label>
                  <input
                    required
                    disabled={!user}
                    value={newLearn.name}
                    onChange={(e) => setNewLearn({ ...newLearn, name: e.target.value })}
                    placeholder="e.g. UI/UX Design, Public Speaking..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                    <select
                      disabled={!user}
                      value={newLearn.category}
                      onChange={(e) => setNewLearn({ ...newLearn, category: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                    >
                      {SKILL_CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Current Level</label>
                    <select
                      disabled={!user}
                      value={newLearn.level}
                      onChange={(e) => setNewLearn({ ...newLearn, level: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                    >
                      {LEVELS.map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Goal</label>
                  <textarea
                    rows={2}
                    disabled={!user}
                    value={newLearn.goal}
                    onChange={(e) => setNewLearn({ ...newLearn, goal: e.target.value })}
                    placeholder="What would you like to build or understand?"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!user}
                  className="w-full rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold text-sm py-2.5 transition"
                >
                  Add to Wishlist
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: MY EXCHANGES */}
        {tab === 'exchanges' && (
          <div className="space-y-8 animate-fade-in">
            {[{ title: 'Pending Requests', list: pendingSwaps }, { title: 'Active Exchanges', list: activeSwaps }, { title: 'Completed Exchanges', list: completedSwaps }].map((group) => (
              <div key={group.title}>
                <h2 className="text-base font-bold text-slate-900 mb-3">
                  {group.title} <span className="text-slate-400 font-medium">({group.list.length})</span>
                </h2>
                {group.list.length === 0 ? (
                  <div className="ub-card p-6 text-sm text-slate-500">No {group.title.toLowerCase()} yet.</div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {group.list.map((sw) => {
                      const isRecipient = user && sw.toUserId === user.id;
                      return (
                        <div key={sw.id} className="ub-card p-5 space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="flex -space-x-2">
                                <Avatar user={sw.fromUser} size="sm" />
                                <Avatar user={sw.toUser} size="sm" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900">
                                  {sw.fromUser?.name} ↔ {sw.toUser?.name}
                                </p>
                                <p className="text-xs text-indigo-600 font-semibold">
                                  {sw.teachSkill} ↔ {sw.learnSkill}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                sw.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : sw.status === 'completed'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {sw.status}
                            </span>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed">{sw.message}</p>

                          {sw.session && (
                            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs text-slate-700 space-y-1">
                              <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                                Scheduled Session: {sw.session.date} · {sw.session.time}
                              </div>
                              <div className="flex flex-wrap gap-3 text-slate-500">
                                <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {sw.session.mode}</span>
                                {sw.session.locationOrLink && (
                                  <span className="inline-flex items-center gap-1 truncate"><MapPin className="h-3 w-3" /> {sw.session.locationOrLink}</span>
                                )}
                              </div>
                              {sw.session.notes && <p className="text-slate-600 italic pt-0.5">&ldquo;{sw.session.notes}&rdquo;</p>}
                            </div>
                          )}

                          {sw.reviews && sw.reviews.length > 0 && (
                            <div className="space-y-2 pt-1">
                              {sw.reviews.map((rev) => (
                                <div key={rev.id} className="rounded-xl bg-amber-50/70 border border-amber-200/80 px-3.5 py-2.5 text-xs">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-slate-900">{rev.author?.name || 'Peer'}</span>
                                    <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                                      {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                                    </span>
                                  </div>
                                  {rev.comment && <p className="mt-1 text-slate-700">{rev.comment}</p>}
                                </div>
                              ))}
                            </div>
                          )}

                          {user && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setChatTargetId(sw.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 px-3.5 py-1.5 text-xs font-semibold transition"
                              >
                                <MessageSquare className="h-3.5 w-3.5" />
                                Chat {(sw.messages?.length || 0) > 0 ? `(${sw.messages?.length})` : ''}
                              </button>
                              {sw.status === 'pending' && isRecipient && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateSwapStatus(sw.id, 'active')}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-semibold"
                                  >
                                    <Check className="h-3.5 w-3.5" /> Accept
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateSwapStatus(sw.id, 'rejected')}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-slate-600 px-3.5 py-1.5 text-xs font-semibold"
                                  >
                                    <X className="h-3.5 w-3.5" /> Decline
                                  </button>
                                </>
                              )}
                              {sw.status === 'active' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSessionTarget(sw);
                                      setSessionForm(
                                        sw.session
                                          ? { ...sw.session, notes: sw.session.notes || '' }
                                          : {
                                              date: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
                                              time: '18:00',
                                              mode: 'Online (Google Meet)',
                                              locationOrLink: '',
                                              notes: '',
                                            }
                                      );
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3.5 py-1.5 text-xs font-semibold"
                                  >
                                    <Calendar className="h-3.5 w-3.5" /> {sw.session ? 'Reschedule' : 'Schedule'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateSwapStatus(sw.id, 'completed')}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 text-xs font-semibold"
                                  >
                                    <Check className="h-3.5 w-3.5" /> Complete (+25)
                                  </button>
                                </>
                              )}
                              {sw.status === 'completed' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const existing = (sw.reviews || []).find((r) => r.authorId === user.id);
                                    setReviewForm({ rating: existing?.rating || 5, comment: existing?.comment || '' });
                                    setReviewTarget(sw);
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-3.5 py-1.5 text-xs font-semibold"
                                >
                                  <Star className="h-3.5 w-3.5" />
                                  {(sw.reviews || []).some((r) => r.authorId === user.id) ? 'Edit Feedback' : 'Rate & Feedback'}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Send Swap Request */}
      <Modal
        open={Boolean(swapTarget)}
        onClose={() => setSwapTarget(null)}
        title={`Request SkillSwap with ${swapTarget?.name || ''}`}
        subtitle="Propose what you can teach and what you'd like to learn."
      >
        <form onSubmit={handleSendSwap} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">I can teach</label>
              <input
                required
                value={swapForm.teachSkill}
                onChange={(e) => setSwapForm({ ...swapForm, teachSkill: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">I want to learn</label>
              <input
                required
                value={swapForm.learnSkill}
                onChange={(e) => setSwapForm({ ...swapForm, learnSkill: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select
              value={swapForm.category}
              onChange={(e) => setSwapForm({ ...swapForm, category: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
            >
              {SKILL_CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Personal Message</label>
            <textarea
              rows={3}
              required
              value={swapForm.message}
              onChange={(e) => setSwapForm({ ...swapForm, message: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSwapTarget(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">
              Send Request
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Schedule Learning Session */}
      <Modal
        open={Boolean(sessionTarget)}
        onClose={() => setSessionTarget(null)}
        title="Schedule Learning Session"
        subtitle={sessionTarget ? `${sessionTarget.teachSkill} ↔ ${sessionTarget.learnSkill}` : ''}
      >
        <form onSubmit={handleSaveSession} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={sessionForm.date}
                onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
              <input
                type="time"
                required
                value={sessionForm.time}
                onChange={(e) => setSessionForm({ ...sessionForm, time: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Session Mode</label>
            <select
              value={sessionForm.mode}
              onChange={(e) => setSessionForm({ ...sessionForm, mode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
            >
              <option>Online (Google Meet)</option>
              <option>Central Library Study Pod</option>
              <option>Campus Cafe / Common Area</option>
              <option>MakerSpace Lab</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Meeting Link or Room</label>
            <input
              value={sessionForm.locationOrLink}
              onChange={(e) => setSessionForm({ ...sessionForm, locationOrLink: e.target.value })}
              placeholder="e.g. Library 2nd Floor or meet.google.com/..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Prep Notes</label>
            <textarea
              rows={2}
              value={sessionForm.notes}
              onChange={(e) => setSessionForm({ ...sessionForm, notes: e.target.value })}
              placeholder="Anything to install or bring beforehand..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSessionTarget(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">
              Save Session
            </button>
          </div>
        </form>
      </Modal>
      {/* Modal: Exchange Chat */}
      <Modal
        open={Boolean(chatTarget)}
        onClose={() => setChatTargetId(null)}
        title={chatTarget ? `Chat · ${chatTarget.fromUser?.name} ↔ ${chatTarget.toUser?.name}` : 'Exchange Chat'}
        subtitle={chatTarget ? `${chatTarget.teachSkill} ↔ ${chatTarget.learnSkill}` : ''}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1 bg-slate-50/80 rounded-xl p-3 border border-slate-100">
            {(!chatTarget?.messages || chatTarget.messages.length === 0) ? (
              <p className="text-center text-xs text-slate-500 py-8">
                No messages yet. Say hello and coordinate your learning plan!
              </p>
            ) : (
              chatTarget.messages.map((msg) => {
                const mine = user && msg.senderId === user.id;
                return (
                  <div key={msg.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                        mine ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                      }`}
                    >
                      {!mine && <p className="text-[10px] font-bold text-slate-500 mb-0.5">{msg.sender?.name}</p>}
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-0.5 px-1">{formatRelativeDate(msg.createdAt)}</span>
                  </div>
                );
              })
            )}
          </div>
          <form onSubmit={handleSendChat} className="flex gap-2">
            <input
              value={chatDraft}
              onChange={(e) => setChatDraft(e.target.value)}
              placeholder="Write a message to your swap partner…"
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              disabled={chatBusy || !chatDraft.trim()}
              className="px-4 py-2.5 rounded-xl ub-btn-primary text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> Send
            </button>
          </form>
        </div>
      </Modal>

      {/* Modal: Ratings & Feedback */}
      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Rate Your SkillSwap Experience"
        subtitle={reviewTarget ? `${reviewTarget.teachSkill} ↔ ${reviewTarget.learnSkill}` : ''}
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Rating</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                  className={`p-1.5 rounded-lg transition ${
                    star <= reviewForm.rating ? 'text-amber-500 bg-amber-50' : 'text-slate-300 hover:text-amber-400'
                  }`}
                >
                  <Star className={`h-6 w-6 ${star <= reviewForm.rating ? 'fill-amber-400' : ''}`} />
                </button>
              ))}
              <span className="ml-2 text-xs font-bold text-slate-600">{reviewForm.rating} / 5</span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Feedback Comment</label>
            <textarea
              rows={3}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="What went well? How helpful was the exchange?"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 resize-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewTarget(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
              Cancel
            </button>
            <button type="submit" disabled={reviewBusy} className="px-4 py-2 rounded-xl ub-btn-primary text-sm font-semibold">
              {reviewBusy ? 'Saving…' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
