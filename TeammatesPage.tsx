import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Users,
  Clock,
  CheckCircle2,
  Star,
  Send,
  Check,
  X,
  Trash2,
  Sparkles,
  Mail,
  UserPlus,
  Loader2,
  FolderKanban,
} from 'lucide-react';
import { api, formatRelativeDate } from '../lib/api';
import type { ProjectPost, TeamInvitation, TeamMatchResponse } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/PageHeader';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';

const PROJECT_TYPES = ['All', 'Hackathon', 'College Project', 'Startup', 'Research'];
const SKILL_SUGGESTIONS = ['Python', 'UI/UX Design', 'React', 'Machine Learning', 'Node.js', 'Figma', 'IoT', 'Data Science', 'Public Speaking'];

export const TeammatesPage: React.FC = () => {
  const { user, notify, refreshUser } = useAuth();
  const [tab, setTab] = useState<'matcher' | 'feed' | 'invites'>('matcher');
  const [projects, setProjects] = useState<ProjectPost[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // AI Team Matcher state
  const [matcherForm, setMatcherForm] = useState({
    projectTitle: 'Smart Campus AI Companion',
    projectDescription: 'Building a web and AI platform to help students track deadlines, swap skills, and automate sustainability challenges.',
    requiredSkillsText: 'Python, UI/UX Design, React',
    teamSize: 4,
    preferredExperience: 'Any',
  });
  const [matchResult, setMatchResult] = useState<TeamMatchResponse | null>(null);
  const [matchBusy, setMatchBusy] = useState(false);
  const [inviteBusy, setInviteBusy] = useState<string | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    category: 'Artificial Intelligence',
    type: 'Hackathon',
    requiredSkills: 'Python, React, UI/UX Design',
    rolesText: 'Developer:2, UI/UX Designer:1',
    teammatesRequired: 3,
    timeline: '4 Weeks',
  });

  // Join modal
  const [joinTarget, setJoinTarget] = useState<ProjectPost | null>(null);
  const [joinForm, setJoinForm] = useState({ role: 'Developer', message: '' });

  const loadProjects = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (typeFilter !== 'All') params.set('type', typeFilter);
    if (statusFilter !== 'All') params.set('status', statusFilter);
    try {
      const data = await api<{ projects: ProjectPost[] }>(`/api/projects?${params.toString()}`);
      setProjects(data.projects);
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, statusFilter]);

  const loadInvitations = useCallback(async () => {
    if (!user) {
      setInvitations([]);
      return;
    }
    try {
      const data = await api<{ invitations: TeamInvitation[] }>('/api/teammates/invitations');
      setInvitations(data.invitations);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    loadProjects();
    loadInvitations();
  }, [loadProjects, loadInvitations]);

  const runMatcher = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setMatchBusy(true);
    try {
      const requiredSkills = matcherForm.requiredSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api<TeamMatchResponse>('/api/teammates/match', {
        method: 'POST',
        body: JSON.stringify({
          projectTitle: matcherForm.projectTitle,
          projectDescription: matcherForm.projectDescription,
          requiredSkills,
          teamSize: Number(matcherForm.teamSize) || 3,
          preferredExperience: matcherForm.preferredExperience,
        }),
      });
      setMatchResult(res);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to run matcher', 'error');
    } finally {
      setMatchBusy(false);
    }
  };

  useEffect(() => {
    runMatcher();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleInviteTeammate = async (toUserId: string, name: string, score: number) => {
    if (!user) {
      notify('Please sign in to send teammate invitations.', 'info');
      return;
    }
    setInviteBusy(toUserId);
    try {
      await api('/api/teammates/invite', {
        method: 'POST',
        body: JSON.stringify({
          toUserId,
          projectTitle: matcherForm.projectTitle.trim() || 'Untitled Project',
          matchScore: score,
        }),
      });
      notify(`Invitation sent to ${name}!`);
      setMatchResult((prev) =>
        prev
          ? {
              ...prev,
              matches: prev.matches.map((m) =>
                m.user.id === toUserId ? { ...m, invited: true, invitationStatus: 'pending' } : m
              ),
            }
          : prev
      );
      loadInvitations();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not send invite', 'error');
    } finally {
      setInviteBusy(null);
    }
  };

  const handleRespondInvite = async (id: string, status: 'accepted' | 'declined') => {
    try {
      await api(`/api/teammates/invitations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(status === 'accepted' ? 'Joined the team! +10 Help Credits earned.' : 'Invitation declined.');
      loadInvitations();
      refreshUser();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Action failed', 'error');
    }
  };

  const toggleSkillChip = (skill: string) => {
    const current = matcherForm.requiredSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some((s) => s.toLowerCase() === skill.toLowerCase());
    const next = exists
      ? current.filter((s) => s.toLowerCase() !== skill.toLowerCase())
      : [...current, skill];
    setMatcherForm({ ...matcherForm, requiredSkillsText: next.join(', ') });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const requiredSkills = createForm.requiredSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const rolesNeeded = createForm.rolesText
      .split(',')
      .map((pair) => {
        const [role, cnt] = pair.split(':').map((x) => x.trim());
        return role ? { role, count: Number(cnt) || 1 } : null;
      })
      .filter(Boolean);

    try {
      await api('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: createForm.title,
          description: createForm.description,
          category: createForm.category,
          type: createForm.type,
          requiredSkills,
          rolesNeeded,
          teammatesRequired: Number(createForm.teammatesRequired) || 2,
          timeline: createForm.timeline,
        }),
      });
      notify('Project recruitment post published!');
      setCreateOpen(false);
      setCreateForm({
        title: '',
        description: '',
        category: 'Artificial Intelligence',
        type: 'Hackathon',
        requiredSkills: '',
        rolesText: '',
        teammatesRequired: 2,
        timeline: '4 Weeks',
      });
      loadProjects();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create post', 'error');
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinTarget) return;
    try {
      await api(`/api/projects/${joinTarget.id}/requests`, {
        method: 'POST',
        body: JSON.stringify(joinForm),
      });
      notify(`Join request sent for "${joinTarget.title}"!`);
      setJoinTarget(null);
      loadProjects();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not send request', 'error');
    }
  };

  const handleRequestAction = async (projectId: string, reqId: string, status: 'accepted' | 'rejected') => {
    try {
      await api(`/api/projects/${projectId}/requests/${reqId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(status === 'accepted' ? 'Teammate accepted into the project!' : 'Request declined.', status === 'accepted' ? 'success' : 'info');
      loadProjects();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update request', 'error');
    }
  };

  const toggleStatus = async (p: ProjectPost) => {
    try {
      await api(`/api/projects/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: p.status === 'open' ? 'completed' : 'open' }),
      });
      notify(`Project marked as ${p.status === 'open' ? 'completed' : 'open'}.`);
      loadProjects();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update status', 'error');
    }
  };

  const handleDelete = async (p: ProjectPost) => {
    try {
      await api(`/api/projects/${p.id}`, { method: 'DELETE' });
      notify('Project post removed.', 'info');
      loadProjects();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete project', 'error');
    }
  };

  return (
    <div className="bg-slate-50/60 min-h-screen pb-16">
      <PageHeader
        eyebrow="Feature 02 · Team Building"
        title="Find Your Teammate"
        description="Pitch project ideas, list the exact skills you need, and form balanced teams for hackathons, research, startups, and college builds."
        badge="Demo Projects"
        actions={
          <button
            type="button"
            onClick={() => {
              if (!user) {
                notify('Please sign in to post a project recruitment call.', 'info');
                return;
              }
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition"
          >
            <Plus className="h-4 w-4" /> Post Project Idea
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'matcher', label: 'AI Team Matcher', icon: Sparkles },
            { key: 'feed', label: `Project Feed (${projects.length})`, icon: FolderKanban },
            { key: 'invites', label: `Invitations (${invitations.length})`, icon: Mail },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key as 'matcher' | 'feed' | 'invites')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition border ${
                  tab === t.key
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/20'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-200 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: AI TEAM MATCHER */}
        {tab === 'matcher' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fade-in">
            <form onSubmit={runMatcher} className="xl:col-span-4 ub-card p-6 space-y-4 h-fit">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 text-[11px] font-bold">
                  <Sparkles className="h-3 w-3" /> Deterministic AI Scorer
                </span>
                <h2 className="mt-2.5 text-lg font-extrabold text-[#0E1733]">Describe Your Project</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Match percentages are calculated from real profiles — never random numbers.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Project Title</label>
                <input
                  required
                  value={matcherForm.projectTitle}
                  onChange={(e) => setMatcherForm({ ...matcherForm, projectTitle: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Project Description</label>
                <textarea
                  rows={3}
                  value={matcherForm.projectDescription}
                  onChange={(e) => setMatcherForm({ ...matcherForm, projectDescription: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Required Skills (comma-separated)</label>
                <input
                  value={matcherForm.requiredSkillsText}
                  onChange={(e) => setMatcherForm({ ...matcherForm, requiredSkillsText: e.target.value })}
                  placeholder="e.g. Python, UI/UX Design, React"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SKILL_SUGGESTIONS.map((sk) => {
                    const active = matcherForm.requiredSkillsText.toLowerCase().includes(sk.toLowerCase());
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleSkillChip(sk)}
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition ${
                          active ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        {sk}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Team Size</label>
                  <input
                    type="number"
                    min={2}
                    max={8}
                    value={matcherForm.teamSize}
                    onChange={(e) => setMatcherForm({ ...matcherForm, teamSize: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Level</label>
                  <select
                    value={matcherForm.preferredExperience}
                    onChange={(e) => setMatcherForm({ ...matcherForm, preferredExperience: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Any">Any Level</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={matchBusy}
                className="w-full py-2.5 rounded-xl ub-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                {matchBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {matchBusy ? 'Calculating Matches…' : 'Find Best Teammates'}
              </button>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Formula: Skills 50% · Interests 15% · Experience 15% · Availability 10% · Complementary 10%.
              </p>
            </form>

            <div className="xl:col-span-8 space-y-4">
              {matchResult && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <p className="text-sm font-bold text-[#0E1733]">
                    {matchResult.matches.length} Ranked Candidates for “{matcherForm.projectTitle}”
                  </p>
                  <span className="text-[11px] text-slate-500">Sorted by calculated fit score</span>
                </div>
              )}

              {!matchResult || matchBusy ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => <div key={i} className="ub-card h-56 animate-pulse bg-slate-100" />)}
                </div>
              ) : matchResult.matches.length === 0 ? (
                <div className="ub-card p-10 text-center text-sm text-slate-500">
                  No candidate profiles found yet. Try adjusting your criteria.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchResult.matches.map((m) => (
                    <article key={m.user.id} className="ub-card p-5 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar user={m.user} size="md" />
                          <div className="min-w-0">
                            <Link to={`/profile/${m.user.id}`} className="text-sm font-bold text-slate-900 hover:text-blue-600 truncate block">
                              {m.user.name}
                            </Link>
                            <p className="text-xs text-slate-500 truncate">{m.user.branch} · {m.user.year}</p>
                            <p className="text-[11px] text-slate-400">{m.user.experienceLevel || 'Intermediate'} Level</p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold text-white ${
                            m.matchScore >= 75 ? 'bg-blue-600' : m.matchScore >= 55 ? 'bg-violet-600' : 'bg-slate-600'
                          }`}>
                            {m.matchScore}% Match
                          </span>
                        </div>
                      </div>

                      {/* Score breakdown mini bars */}
                      <div className="grid grid-cols-5 gap-1.5 text-center bg-slate-50 rounded-xl p-2 border border-slate-100">
                        {[
                          ['Skill', m.breakdown.skills, 50],
                          ['Int', m.breakdown.interests, 15],
                          ['Exp', m.breakdown.experience, 15],
                          ['Avail', m.breakdown.availability, 10],
                          ['Comp', m.breakdown.complementary, 10],
                        ].map(([lbl, val, max]) => (
                          <div key={lbl as string}>
                            <div className="text-[10px] font-bold text-slate-700">{val}/{max}</div>
                            <div className="mt-0.5 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className="h-full bg-blue-600 rounded-full"
                                style={{ width: `${Math.min(100, Math.round(((val as number) / (max as number)) * 100))}%` }}
                              />
                            </div>
                            <div className="text-[9px] text-slate-400 mt-0.5">{lbl}</div>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1 flex-1">
                        <p className="text-[11px] font-bold text-slate-700">Why they match:</p>
                        <ul className="space-y-1">
                          {m.reasons.map((r, i) => (
                            <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                        <Link
                          to={`/profile/${m.user.id}`}
                          className="text-xs font-semibold text-slate-600 hover:text-blue-600"
                        >
                          View Passport →
                        </Link>
                        {m.invited ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 capitalize">
                            <Check className="h-3.5 w-3.5" /> Invited ({m.invitationStatus || 'pending'})
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={inviteBusy === m.user.id}
                            onClick={() => handleInviteTeammate(m.user.id, m.user.name, m.matchScore)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg ub-btn-primary text-xs font-semibold"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            {inviteBusy === m.user.id ? 'Sending…' : 'Invite Teammate'}
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: INVITATIONS */}
        {tab === 'invites' && (
          <div className="space-y-4 animate-fade-in">
            {!user ? (
              <div className="ub-card p-10 text-center space-y-3">
                <p className="text-sm text-slate-600">Sign in to view and manage your team invitations.</p>
                <Link to="/login" className="inline-flex px-4 py-2 rounded-xl ub-btn-primary text-sm font-semibold">Sign In</Link>
              </div>
            ) : invitations.length === 0 ? (
              <div className="ub-card p-10 text-center text-sm text-slate-500">
                No team invitations yet. Use the AI Team Matcher to invite teammates!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {invitations.map((inv) => {
                  const isRecipient = inv.toUserId === user.id;
                  return (
                    <div key={inv.id} className="ub-card p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <Avatar user={isRecipient ? inv.fromUser : inv.toUser} size="sm" />
                          <div>
                            <p className="text-sm font-bold text-slate-900">{inv.projectTitle}</p>
                            <p className="text-xs text-slate-500">
                              {isRecipient ? `From ${inv.fromUser?.name}` : `Sent to ${inv.toUser?.name}`} · {inv.matchScore}% match
                            </p>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                          inv.status === 'accepted' ? 'bg-emerald-50 text-emerald-700' : inv.status === 'declined' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {inv.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{inv.message}</p>
                      {isRecipient && inv.status === 'pending' && (
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleRespondInvite(inv.id, 'accepted')}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                          >
                            <Check className="h-3.5 w-3.5" /> Accept (+10 Credits)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespondInvite(inv.id, 'declined')}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-semibold"
                          >
                            <X className="h-3.5 w-3.5" /> Decline
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PROJECT FEED */}
        {tab === 'feed' && (
        <>
        {/* Filters */}
        <div className="ub-card p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or skills (e.g. Python, UI/UX, Waste Management)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700"
            >
              {PROJECT_TYPES.map((t) => <option key={t} value={t}>{t === 'All' ? 'All Project Types' : t}</option>)}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="open">Open Recruitment</option>
              <option value="completed">Team Completed</option>
            </select>
          </div>
        </div>

        {/* Project Cards */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[1, 2].map((i) => <div key={i} className="ub-card h-72 animate-pulse bg-slate-100" />)}
          </div>
        ) : projects.length === 0 ? (
          <div className="ub-card p-12 text-center text-slate-500">No project posts match your filters.</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {projects.map((p) => {
              const isOwner = user && (p.ownerId === user.id || user.role === 'admin');
              const isMember = user && p.currentMembers.includes(user.id);
              const myPending = user && p.requests.some((r) => r.userId === user.id && r.status === 'pending');

              return (
                <article key={p.id} className="ub-card p-6 flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5 text-[11px] font-semibold">
                        {p.type}
                      </span>
                      <span className="rounded-full bg-slate-100 text-slate-600 px-2.5 py-0.5 text-[11px] font-medium">
                        {p.category}
                      </span>
                      {p.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold">
                          <Star className="h-3 w-3" /> Featured
                        </span>
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        p.status === 'open' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {p.status === 'open' ? 'Open' : 'Completed'}
                    </span>
                  </div>

                  <h2 className="mt-3.5 text-lg font-bold text-slate-900">{p.title}</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{p.description}</p>

                  {/* Roles needed */}
                  {p.rolesNeeded?.length > 0 && (
                    <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Looking For ({p.teammatesRequired} total)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {p.rolesNeeded.map((r) => (
                          <span key={r.role} className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-800">
                            <Users className="h-3.5 w-3.5 text-indigo-600" />
                            {r.count} {r.role}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Required skills */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.requiredSkills.map((sk) => (
                      <span key={sk} className="rounded-md bg-violet-50 text-violet-700 px-2.5 py-1 text-[11px] font-semibold">
                        {sk}
                      </span>
                    ))}
                  </div>

                  {/* Owner & members footer */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar user={p.owner} size="sm" />
                      <div className="leading-tight">
                        <Link to={`/profile/${p.ownerId}`} className="text-xs font-bold text-slate-900 hover:text-indigo-700">
                          {p.owner?.name}
                        </Link>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                          <Clock className="h-3 w-3" /> {p.timeline} · {formatRelativeDate(p.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isOwner && p.status === 'open' && !isMember && !myPending && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!user) {
                              notify('Please sign in to request joining a team.', 'info');
                              return;
                            }
                            setJoinTarget(p);
                            setJoinForm({ role: p.rolesNeeded[0]?.role || 'Developer', message: '' });
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-semibold transition"
                        >
                          <Send className="h-3.5 w-3.5" /> Request to Join
                        </button>
                      )}
                      {myPending && (
                        <span className="rounded-xl bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 text-xs font-semibold">
                          Request Pending
                        </span>
                      )}
                      {isMember && !isOwner && (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 text-emerald-700 px-3 py-1.5 text-xs font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Team Member
                        </span>
                      )}
                      {isOwner && (
                        <>
                          <button
                            type="button"
                            onClick={() => toggleStatus(p)}
                            className="rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-1.5 text-xs font-semibold"
                          >
                            Mark {p.status === 'open' ? 'Completed' : 'Open'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete post"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Team members avatars */}
                  {p.members.length > 0 && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <div className="flex -space-x-2">
                        {p.members.map((m) => <Avatar key={m.id} user={m} size="xs" />)}
                      </div>
                      <span>{p.members.length} team member{p.members.length > 1 ? 's' : ''}</span>
                    </div>
                  )}

                  {/* Owner Incoming Requests */}
                  {isOwner && p.requests.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                      <p className="text-xs font-bold text-slate-700">Join Requests ({p.requests.length})</p>
                      {p.requests.map((r) => (
                        <div key={r.id} className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <Avatar user={r.user} size="xs" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900">
                                {r.user?.name} <span className="text-indigo-600 font-semibold">· {r.role}</span>
                              </p>
                              <p className="text-[11px] text-slate-600">{r.message}</p>
                            </div>
                          </div>
                          {r.status === 'pending' ? (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleRequestAction(p.id, r.id, 'accepted')}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                              >
                                <Check className="h-3 w-3" /> Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRequestAction(p.id, r.id, 'rejected')}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-slate-600 px-2.5 py-1 text-[11px] font-semibold"
                              >
                                <X className="h-3 w-3" /> Decline
                              </button>
                            </div>
                          ) : (
                            <span className={`text-[11px] font-semibold capitalize ${r.status === 'accepted' ? 'text-emerald-700' : 'text-rose-600'}`}>
                              {r.status}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
        </>
        )}
      </div>

      {/* Create Project Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Post a Team Recruitment Call"
        subtitle="Describe your idea clearly so the right teammates can raise their hand."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Project Title</label>
            <input
              required
              value={createForm.title}
              onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
              placeholder="e.g. AI-Based Waste Management System"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              required
              rows={3}
              value={createForm.description}
              onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
              placeholder="What problem does it solve and what are you building first?"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Project Type</label>
              <select
                value={createForm.type}
                onChange={(e) => setCreateForm({ ...createForm, type: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
              >
                {PROJECT_TYPES.filter((t) => t !== 'All').map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <input
                value={createForm.category}
                onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })}
                placeholder="e.g. Artificial Intelligence"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Required Skills (comma-separated)</label>
            <input
              value={createForm.requiredSkills}
              onChange={(e) => setCreateForm({ ...createForm, requiredSkills: e.target.value })}
              placeholder="Python, Machine Learning, Web Development, UI/UX Design"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Roles Needed (Role:Count)</label>
              <input
                value={createForm.rolesText}
                onChange={(e) => setCreateForm({ ...createForm, rolesText: e.target.value })}
                placeholder="Developer:2, UI/UX Designer:1"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Timeline</label>
              <input
                value={createForm.timeline}
                onChange={(e) => setCreateForm({ ...createForm, timeline: e.target.value })}
                placeholder="e.g. 4 Weeks · Hackathon Sprint"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">
              Publish Project
            </button>
          </div>
        </form>
      </Modal>

      {/* Request to Join Modal */}
      <Modal
        open={Boolean(joinTarget)}
        onClose={() => setJoinTarget(null)}
        title={`Join "${joinTarget?.title || ''}"`}
        subtitle="Share which role you'd like to contribute to."
      >
        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Role</label>
            <input
              required
              value={joinForm.role}
              onChange={(e) => setJoinForm({ ...joinForm, role: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Why you&apos;d like to join</label>
            <textarea
              required
              rows={3}
              value={joinForm.message}
              onChange={(e) => setJoinForm({ ...joinForm, message: e.target.value })}
              placeholder="Briefly mention relevant skills or availability..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setJoinTarget(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">
              Send Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
