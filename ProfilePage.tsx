import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  FolderGit2,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  GraduationCap,
  Repeat2,
  Users,
  LifeBuoy,
  Share2,
  Coins,
  BadgeCheck,
  Star,
  Clock,
} from 'lucide-react';
import { api, formatRelativeDate } from '../lib/api';
import type { CreditEntry, PublicUser, User } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';
import { DemoBadge } from '../components/DemoBanner';

interface ProfileMetrics {
  completedSwaps: number;
  activeTeams: number;
  helpResolved: number;
  helpfulCount?: number;
  mentorshipsCount: number;
  experiencesCount?: number;
  helpCredits?: number;
  avgRating?: number | null;
  reviewsCount?: number;
}

interface SwapHistoryItem {
  id: string;
  teachSkill: string;
  learnSkill: string;
  status: string;
  updatedAt: string;
  partner: PublicUser | null;
  reviews: { id: string; rating: number; comment: string; author: PublicUser | null; createdAt: string }[];
}

export const ProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: authUser, setUserDirect, notify } = useAuth();
  const targetId = id || authUser?.id;

  const [profile, setProfile] = useState<User | null>(null);
  const [metrics, setMetrics] = useState<ProfileMetrics>({ completedSwaps: 0, activeTeams: 0, helpResolved: 0, mentorshipsCount: 0, helpCredits: 0 });
  const [swapHistory, setSwapHistory] = useState<SwapHistoryItem[]>([]);
  const [creditHistory, setCreditHistory] = useState<CreditEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    college: '',
    branch: '',
    year: '',
    bio: '',
    experienceLevel: 'Intermediate',
    availability: '',
    softSkillsText: '',
    interestsText: '',
    mentorEnabled: false,
    mentorAreasText: '',
    mentorAvailability: '',
  });

  const [certOpen, setCertOpen] = useState(false);
  const [certForm, setCertForm] = useState({ title: '', issuer: '', date: new Date().toISOString().slice(0, 7), credentialUrl: '' });

  const [achOpen, setAchOpen] = useState(false);
  const [achForm, setAchForm] = useState({ title: '', issuer: '', date: new Date().toISOString().slice(0, 7), type: 'Hackathon' });

  const [projOpen, setProjOpen] = useState(false);
  const [projForm, setProjForm] = useState({ title: '', description: '', tagsText: '', link: '' });

  const isOwn = Boolean(authUser && profile && authUser.id === profile.id);

  const loadProfile = useCallback(async () => {
    if (!targetId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await api<{
        user: User;
        metrics: ProfileMetrics;
        swapHistory?: SwapHistoryItem[];
        creditHistory?: CreditEntry[];
      }>(`/api/users/${targetId}`);
      setProfile(res.user);
      setMetrics(res.metrics);
      setSwapHistory(res.swapHistory || []);
      setCreditHistory(res.creditHistory || []);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [targetId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const openEdit = () => {
    if (!profile) return;
    setEditForm({
      name: profile.name,
      college: profile.college,
      branch: profile.branch,
      year: profile.year,
      bio: profile.bio,
      experienceLevel: profile.experienceLevel || 'Intermediate',
      availability: profile.availability || '',
      softSkillsText: (profile.softSkills || []).join(', '),
      interestsText: (profile.interests || []).join(', '),
      mentorEnabled: Boolean(profile.mentorEnabled),
      mentorAreasText: (profile.mentorAreas || []).join(', '),
      mentorAvailability: profile.mentorAvailability || '',
    });
    setEditOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api<{ user: User }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: editForm.name,
          college: editForm.college,
          branch: editForm.branch,
          year: editForm.year,
          bio: editForm.bio,
          experienceLevel: editForm.experienceLevel,
          availability: editForm.availability,
          softSkills: editForm.softSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
          interests: editForm.interestsText.split(',').map((s) => s.trim()).filter(Boolean),
          mentorEnabled: editForm.mentorEnabled,
          mentorAreas: editForm.mentorAreasText.split(',').map((s) => s.trim()).filter(Boolean),
          mentorAvailability: editForm.mentorAvailability,
        }),
      });
      setProfile(res.user);
      setUserDirect(res.user);
      setEditOpen(false);
      notify('Profile updated!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update profile', 'error');
    }
  };

  const handleAddAch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api<{ user: User }>('/api/users/me/achievements', {
        method: 'POST',
        body: JSON.stringify(achForm),
      });
      setProfile(res.user);
      setUserDirect(res.user);
      setAchOpen(false);
      setAchForm({ title: '', issuer: '', date: new Date().toISOString().slice(0, 7), type: 'Hackathon' });
      notify('Achievement added to your record!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add achievement', 'error');
    }
  };

  const handleDeleteAch = async (achId: string) => {
    const res = await api<{ user: User }>(`/api/users/me/achievements/${achId}`, { method: 'DELETE' });
    setProfile(res.user);
    setUserDirect(res.user);
    notify('Achievement removed.', 'info');
  };

  const handleAddProj = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api<{ user: User }>('/api/users/me/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: projForm.title,
          description: projForm.description,
          tags: projForm.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
          link: projForm.link,
        }),
      });
      setProfile(res.user);
      setUserDirect(res.user);
      setProjOpen(false);
      setProjForm({ title: '', description: '', tagsText: '', link: '' });
      notify('Project added to portfolio!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add project', 'error');
    }
  };

  const handleDeleteProj = async (projId: string) => {
    const res = await api<{ user: User }>(`/api/users/me/projects/${projId}`, { method: 'DELETE' });
    setProfile(res.user);
    setUserDirect(res.user);
    notify('Project removed.', 'info');
  };

  const handleAddCert = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api<{ user: User }>('/api/users/me/certifications', {
        method: 'POST',
        body: JSON.stringify(certForm),
      });
      setProfile(res.user);
      setUserDirect(res.user);
      setCertOpen(false);
      setCertForm({ title: '', issuer: '', date: new Date().toISOString().slice(0, 7), credentialUrl: '' });
      notify('Certification added to your Skill Passport!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add certification', 'error');
    }
  };

  const handleDeleteCert = async (certId: string) => {
    const res = await api<{ user: User }>(`/api/users/me/certifications/${certId}`, { method: 'DELETE' });
    setProfile(res.user);
    setUserDirect(res.user);
    notify('Certification removed.', 'info');
  };

  const handleSharePassport = async () => {
    if (!profile) return;
    const shareUrl = `${window.location.origin}/profile/${profile.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('Skill Passport link copied to clipboard!');
    } catch {
      notify(`Share URL: ${shareUrl}`, 'info');
    }
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto p-10"><div className="ub-card h-64 animate-pulse bg-slate-100" /></div>;
  }

  if (!targetId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="ub-card p-10">
          <h1 className="text-xl font-bold text-slate-900">Your Digital Student Record</h1>
          <p className="mt-2 text-sm text-slate-600">Sign in or create an account to build your portfolio of skills, projects, and campus achievements.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/login" className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700">Login</Link>
            <Link to="/register" className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white">Get Started</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <div className="max-w-xl mx-auto p-16 text-center text-slate-500">Student profile not found.</div>;
  }

  return (
    <div className="bg-slate-50/60 min-h-screen pb-20">
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="flex items-start gap-5">
              <Avatar user={profile} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{profile.name}</h1>
                  {profile.mentorEnabled && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 px-2.5 py-0.5 text-xs font-semibold">
                      <GraduationCap className="h-3.5 w-3.5" /> Senior Mentor
                    </span>
                  )}
                  <DemoBadge label="Demo Record" />
                </div>
                <p className="mt-1 text-sm font-medium text-blue-600">
                  {profile.branch} · {profile.year} · {profile.experienceLevel || 'Intermediate'}
                </p>
                <p className="text-xs text-slate-500">{profile.college}</p>
                {profile.availability && (
                  <p className="mt-1 text-xs text-slate-500 inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-blue-500" /> {profile.availability}
                  </p>
                )}
                <p className="mt-3 text-sm text-slate-600 max-w-2xl leading-relaxed">{profile.bio}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSharePassport}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700 transition"
              >
                <Share2 className="h-4 w-4" /> Share Passport
              </button>
              {isOwn && (
                <button
                  type="button"
                  onClick={openEdit}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  <Edit3 className="h-4 w-4" /> Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Metrics strip */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Help Credits', value: metrics.helpCredits ?? profile.helpCredits ?? 0, icon: Coins },
              { label: 'Swaps Completed', value: metrics.completedSwaps, icon: Repeat2 },
              { label: 'Project Teams', value: metrics.activeTeams, icon: Users },
              { label: 'Mentorships', value: metrics.mentorshipsCount, icon: GraduationCap },
              { label: 'Helpful Replies', value: metrics.helpResolved, icon: LifeBuoy },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="rounded-xl bg-slate-50 border border-slate-100 p-4 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-indigo-600">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-slate-900 font-display">{m.value}</div>
                    <div className="text-[11px] text-slate-500 leading-tight">{m.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Skills Exchange Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="ub-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Skills I Can Teach</h2>
              {isOwn && <Link to="/skillswap" className="text-xs font-semibold text-indigo-600 hover:underline">Manage →</Link>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.skillsTeach.length === 0 ? (
                <p className="text-xs text-slate-400">No teaching skills listed yet.</p>
              ) : (
                profile.skillsTeach.map((s) => (
                  <span key={s.name} className="rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-800 px-3 py-1.5 text-xs font-semibold">
                    {s.name} <span className="text-indigo-400 font-normal">· {s.level}</span>
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="ub-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Skills I Want to Learn</h2>
              {isOwn && <Link to="/skillswap" className="text-xs font-semibold text-violet-600 hover:underline">Manage →</Link>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.skillsLearn.length === 0 ? (
                <p className="text-xs text-slate-400">No learning goals listed yet.</p>
              ) : (
                profile.skillsLearn.map((s) => (
                  <span key={s.name} className="rounded-xl bg-violet-50 border border-violet-100 text-violet-800 px-3 py-1.5 text-xs font-semibold">
                    {s.name} <span className="text-violet-400 font-normal">· {s.level}</span>
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Soft Skills & Interests */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="ub-card p-6">
            <h2 className="text-base font-bold text-slate-900">Soft Skills</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(profile.softSkills || []).length === 0 ? (
                <p className="text-xs text-slate-400">Add soft skills in Edit Profile.</p>
              ) : (
                (profile.softSkills || []).map((s) => (
                  <span key={s} className="rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800 px-3 py-1 text-xs font-semibold">
                    {s}
                  </span>
                ))
              )}
            </div>
          </div>
          <div className="ub-card p-6">
            <h2 className="text-base font-bold text-slate-900">Interests & Domains</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(profile.interests || []).length === 0 ? (
                <p className="text-xs text-slate-400">Add interests to improve AI matching.</p>
              ) : (
                (profile.interests || []).map((s) => (
                  <span key={s} className="rounded-xl bg-sky-50 border border-sky-100 text-sky-800 px-3 py-1 text-xs font-semibold">
                    {s}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Portfolio Projects */}
        <section className="ub-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-indigo-600" /> Projects Showcase
            </h2>
            {isOwn && (
              <button
                type="button"
                onClick={() => setProjOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Project
              </button>
            )}
          </div>
          {profile.portfolioProjects.length === 0 ? (
            <p className="text-sm text-slate-400">No showcased projects yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profile.portfolioProjects.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                    {isOwn && (
                      <button type="button" onClick={() => handleDeleteProj(p.id)} className="text-slate-400 hover:text-rose-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed flex-1">{p.description}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {p.tags.map((t) => (
                        <span key={t} className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600">{t}</span>
                      ))}
                    </div>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline">
                        View <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Achievements */}
        <section className="ub-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-500" /> Achievements & Experience
            </h2>
            {isOwn && (
              <button
                type="button"
                onClick={() => setAchOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 px-3 py-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Achievement
              </button>
            )}
          </div>
          {profile.achievements.length === 0 ? (
            <p className="text-sm text-slate-400">No achievements added yet.</p>
          ) : (
            <div className="space-y-2.5">
              {profile.achievements.map((a) => (
                <div key={a.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{a.title}</span>
                      <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{a.type}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{a.issuer} · {a.date}</p>
                  </div>
                  {isOwn && (
                    <button type="button" onClick={() => handleDeleteAch(a.id)} className="text-slate-400 hover:text-rose-600 p-1">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Certifications */}
        <section className="ub-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-blue-600" /> Certifications
            </h2>
            {isOwn && (
              <button
                type="button"
                onClick={() => setCertOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Certification
              </button>
            )}
          </div>
          {(profile.certifications || []).length === 0 ? (
            <p className="text-sm text-slate-400">No certifications listed yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(profile.certifications || []).map((c) => (
                <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{c.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{c.issuer} · {c.date}</p>
                    {c.credentialUrl && (
                      <a href={c.credentialUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline">
                        Verify Credential <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  {isOwn && (
                    <button type="button" onClick={() => handleDeleteCert(c.id)} className="text-slate-400 hover:text-rose-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Skill Exchange History & Reviews */}
        <section className="ub-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Repeat2 className="h-4 w-4 text-violet-600" /> Skill Exchange History
            </h2>
            {metrics.avgRating && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" /> {metrics.avgRating} avg ({metrics.reviewsCount} reviews)
              </span>
            )}
          </div>
          {swapHistory.length === 0 ? (
            <p className="text-sm text-slate-400">No peer skill exchanges recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {swapHistory.map((sw) => (
                <div key={sw.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Avatar user={sw.partner} size="xs" />
                      <p className="text-xs font-bold text-slate-900">
                        {sw.teachSkill} ↔ {sw.learnSkill} <span className="font-normal text-slate-500">with {sw.partner?.name}</span>
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold uppercase text-slate-600">
                      {sw.status}
                    </span>
                  </div>
                  {sw.reviews.map((r) => (
                    <p key={r.id} className="text-xs text-slate-600 pl-9">
                      <span className="text-amber-500 font-bold">{'★'.repeat(r.rating)}</span> “{r.comment}” — {r.author?.name}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Help Credits Ledger */}
        <section className="ub-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Coins className="h-4 w-4 text-amber-500" /> Help Credits & Contribution History
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Non-monetary campus reputation credits earned by teaching, mentoring, and helping peers.
              </p>
            </div>
            <span className="px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 font-display font-extrabold text-lg text-amber-800">
              {metrics.helpCredits ?? profile.helpCredits ?? 0} Credits
            </span>
          </div>
          {creditHistory.length === 0 ? (
            <p className="text-sm text-slate-400">Complete a SkillSwap, answer a question, or mentor a junior to earn credits!</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {creditHistory.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">{c.reason}</p>
                    <p className="text-[11px] text-slate-400">{c.category} · {formatRelativeDate(c.createdAt)}</p>
                  </div>
                  <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs">
                    +{c.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Edit Profile Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Student Profile" maxWidth="max-w-xl">
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input required value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">College</label>
              <input value={editForm.college} onChange={(e) => setEditForm({ ...editForm, college: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Branch</label>
              <input value={editForm.branch} onChange={(e) => setEditForm({ ...editForm, branch: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Year</label>
              <input value={editForm.year} onChange={(e) => setEditForm({ ...editForm, year: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Bio</label>
            <textarea rows={3} value={editForm.bio} onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm resize-none" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Experience Level</label>
              <select value={editForm.experienceLevel} onChange={(e) => setEditForm({ ...editForm, experienceLevel: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white">
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Availability</label>
              <input value={editForm.availability} onChange={(e) => setEditForm({ ...editForm, availability: e.target.value })} placeholder="Weekdays 6–9 PM & Weekends" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Soft Skills (comma-separated)</label>
              <input value={editForm.softSkillsText} onChange={(e) => setEditForm({ ...editForm, softSkillsText: e.target.value })} placeholder="Leadership, Problem Solving" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Interests (comma-separated)</label>
              <input value={editForm.interestsText} onChange={(e) => setEditForm({ ...editForm, interestsText: e.target.value })} placeholder="AI & ML, Hackathons" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
          </div>
          <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-3">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <input
                type="checkbox"
                checked={editForm.mentorEnabled}
                onChange={(e) => setEditForm({ ...editForm, mentorEnabled: e.target.checked })}
                className="rounded border-emerald-300 text-emerald-600"
              />
              List me as a Mentor in Senior-to-Junior Connect
            </label>
            {editForm.mentorEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={editForm.mentorAreasText}
                  onChange={(e) => setEditForm({ ...editForm, mentorAreasText: e.target.value })}
                  placeholder="Guidance areas (comma-separated)"
                  className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  value={editForm.mentorAvailability}
                  onChange={(e) => setEditForm({ ...editForm, mentorAvailability: e.target.value })}
                  placeholder="e.g. Sat · 11 AM – 1 PM"
                  className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs"
                />
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold">Save Profile</button>
          </div>
        </form>
      </Modal>

      {/* Add Achievement Modal */}
      <Modal open={achOpen} onClose={() => setAchOpen(false)} title="Add Achievement">
        <form onSubmit={handleAddAch} className="space-y-4">
          <input required value={achForm.title} onChange={(e) => setAchForm({ ...achForm, title: e.target.value })} placeholder="Achievement title" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input value={achForm.issuer} onChange={(e) => setAchForm({ ...achForm, issuer: e.target.value })} placeholder="Issuer / Club" className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            <input type="month" value={achForm.date} onChange={(e) => setAchForm({ ...achForm, date: e.target.value })} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          </div>
          <select value={achForm.type} onChange={(e) => setAchForm({ ...achForm, type: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white">
            <option>Hackathon</option>
            <option>Research</option>
            <option>Leadership</option>
            <option>Competition</option>
            <option>Certification</option>
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAchOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold">Save</button>
          </div>
        </form>
      </Modal>

      {/* Add Portfolio Project Modal */}
      <Modal open={projOpen} onClose={() => setProjOpen(false)} title="Add Project to Portfolio">
        <form onSubmit={handleAddProj} className="space-y-4">
          <input required value={projForm.title} onChange={(e) => setProjForm({ ...projForm, title: e.target.value })} placeholder="Project title" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          <textarea rows={3} required value={projForm.description} onChange={(e) => setProjForm({ ...projForm, description: e.target.value })} placeholder="What did you build and what was your role?" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm resize-none" />
          <input value={projForm.tagsText} onChange={(e) => setProjForm({ ...projForm, tagsText: e.target.value })} placeholder="Tags (comma-separated, e.g. React, Python)" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          <input value={projForm.link} onChange={(e) => setProjForm({ ...projForm, link: e.target.value })} placeholder="GitHub / Live demo URL (optional)" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setProjOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold">Add Project</button>
          </div>
        </form>
      </Modal>
      {/* Add Certification Modal */}
      <Modal open={certOpen} onClose={() => setCertOpen(false)} title="Add Certification">
        <form onSubmit={handleAddCert} className="space-y-4">
          <input required value={certForm.title} onChange={(e) => setCertForm({ ...certForm, title: e.target.value })} placeholder="Certification title" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input value={certForm.issuer} onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })} placeholder="Issuer (e.g. Google Cloud)" className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            <input type="month" value={certForm.date} onChange={(e) => setCertForm({ ...certForm, date: e.target.value })} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          </div>
          <input value={certForm.credentialUrl} onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })} placeholder="Credential verification URL (optional)" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCertOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl ub-btn-primary text-sm font-semibold">Save Certification</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
