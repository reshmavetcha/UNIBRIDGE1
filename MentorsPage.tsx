import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Star,
  Calendar,
  MessageSquare,
  ThumbsUp,
  Send,
  Check,
  X,
  Plus,
  GraduationCap,
  Heart,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { api, formatRelativeDate } from '../lib/api';
import type { ExperiencePost, Mentorship, QAQuestion, User } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/PageHeader';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';

export const MentorsPage: React.FC = () => {
  const { user, notify, refreshUser } = useAuth();
  const [tab, setTab] = useState<'mentors' | 'experiences' | 'qa' | 'requests'>('mentors');
  const [mentors, setMentors] = useState<User[]>([]);
  const [mentorships, setMentorships] = useState<Mentorship[]>([]);
  const [questions, setQuestions] = useState<QAQuestion[]>([]);
  const [experiences, setExperiences] = useState<ExperiencePost[]>([]);
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [skillFilter, setSkillFilter] = useState('');

  // Share Experience modal
  const [expOpen, setExpOpen] = useState(false);
  const [expForm, setExpForm] = useState({ title: '', category: 'Internship Prep', summary: '', content: '', tagsText: 'Internships, Resume' });

  // Request mentor modal
  const [mentorTarget, setMentorTarget] = useState<User | null>(null);
  const [reqForm, setReqForm] = useState({ topic: '', message: '', preferredTime: '' });

  // Ask question modal
  const [askOpen, setAskOpen] = useState(false);
  const [askForm, setAskForm] = useState({ title: '', body: '', tag: 'Hackathons' });

  // Answer drafts keyed by question ID
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (branch !== 'All') params.set('branch', branch);
    if (yearFilter !== 'All') params.set('year', yearFilter);
    if (skillFilter.trim()) params.set('skill', skillFilter.trim());

    const [mRes, qRes, eRes] = await Promise.all([
      api<{ mentors: User[] }>(`/api/mentors?${params.toString()}`),
      api<{ questions: QAQuestion[] }>('/api/qa'),
      api<{ experiences: ExperiencePost[] }>('/api/experiences').catch(() => ({ experiences: [] })),
    ]);
    setMentors(mRes.mentors);
    setQuestions(qRes.questions);
    setExperiences(eRes.experiences);

    if (user) {
      const msRes = await api<{ mentorships: Mentorship[] }>('/api/mentorships').catch(() => ({ mentorships: [] }));
      setMentorships(msRes.mentorships);
    } else {
      setMentorships([]);
    }
  }, [search, branch, yearFilter, skillFilter, user]);

  const handlePostExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/experiences', {
        method: 'POST',
        body: JSON.stringify({
          title: expForm.title,
          category: expForm.category,
          summary: expForm.summary,
          content: expForm.content,
          tags: expForm.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        }),
      });
      notify('Experience story published! +10 Help Credits earned.');
      setExpOpen(false);
      setExpForm({ title: '', category: 'Internship Prep', summary: '', content: '', tagsText: '' });
      loadAll();
      refreshUser();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to post story', 'error');
    }
  };

  const handleLikeExperience = async (id: string) => {
    if (!user) {
      notify('Please sign in to like stories.', 'info');
      return;
    }
    try {
      const res = await api<{ liked: boolean; likeCount: number }>(`/api/experiences/${id}/like`, { method: 'POST' });
      setExperiences((prev) => prev.map((e) => (e.id === id ? { ...e, liked: res.liked, likeCount: res.likeCount } : e)));
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Action failed', 'error');
    }
  };

  const handleLikeAnswer = async (qId: string, ansId: string) => {
    if (!user) {
      notify('Please sign in to like answers.', 'info');
      return;
    }
    try {
      const res = await api<{ liked: boolean; likeCount: number }>(`/api/qa/${qId}/answers/${ansId}/like`, { method: 'POST' });
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === qId
            ? { ...q, answers: q.answers.map((a) => (a.id === ansId ? { ...a, liked: res.liked, likeCount: res.likeCount } : a)) }
            : q
        )
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Action failed', 'error');
    }
  };

  const handleMarkAnswerHelpful = async (qId: string, ansId: string) => {
    try {
      await api(`/api/qa/${qId}/answers/${ansId}/helpful`, { method: 'POST' });
      notify('Marked answer helpful! Author awarded +15 Help Credits.');
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Only the author can mark helpful', 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleRequestMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorTarget) return;
    try {
      await api('/api/mentorships', {
        method: 'POST',
        body: JSON.stringify({ mentorId: mentorTarget.id, ...reqForm }),
      });
      notify(`Mentorship request sent to ${mentorTarget.name}!`);
      setMentorTarget(null);
      setReqForm({ topic: '', message: '', preferredTime: '' });
      setTab('requests');
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to send request', 'error');
    }
  };

  const updateMentorship = async (id: string, status: Mentorship['status']) => {
    try {
      await api(`/api/mentorships/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      notify(`Mentorship marked ${status}.`);
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update mentorship', 'error');
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/qa', { method: 'POST', body: JSON.stringify(askForm) });
      notify('Question posted to Campus Q&A!');
      setAskOpen(false);
      setAskForm({ title: '', body: '', tag: 'Hackathons' });
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not post question', 'error');
    }
  };

  const handleAnswer = async (qId: string) => {
    if (!user) {
      notify('Please sign in to post an answer.', 'info');
      return;
    }
    const text = (answerDrafts[qId] || '').trim();
    if (!text) return;
    try {
      await api(`/api/qa/${qId}/answers`, { method: 'POST', body: JSON.stringify({ body: text }) });
      setAnswerDrafts((prev) => ({ ...prev, [qId]: '' }));
      notify('Answer shared!');
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to submit answer', 'error');
    }
  };

  const handleUpvote = async (qId: string) => {
    if (!user) {
      notify('Please sign in to upvote questions.', 'info');
      return;
    }
    const res = await api<{ upvoted: boolean; upvoteCount: number }>(`/api/qa/${qId}/upvote`, { method: 'POST' });
    setQuestions((prev) =>
      prev.map((q) => (q.id === qId ? { ...q, upvoted: res.upvoted, upvoteCount: res.upvoteCount } : q))
    );
  };

  const branches = ['All', 'Computer Science', 'Information Technology', 'Electronics & Communication', 'Mechanical Engineering'];

  return (
    <div className="bg-slate-50/60 min-h-screen pb-16">
      <PageHeader
        eyebrow="Feature 04 · Mentorship"
        title="Senior-to-Junior Connect"
        description="Bridge the hesitation gap between juniors and seniors. Explore mentor profiles, book guidance chats, or ask questions openly in Campus Q&A."
        badge="Demo Mentors"
        actions={
          <button
            type="button"
            onClick={() => {
              if (!user) {
                notify('Please sign in to ask a question.', 'info');
                return;
              }
              setAskOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-sm font-semibold transition"
          >
            <Plus className="h-4 w-4" /> Ask a Question
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-2xl p-1.5 w-fit">
          {[
            { key: 'mentors', label: `Mentors (${mentors.length})`, icon: GraduationCap },
            { key: 'experiences', label: `Senior Stories (${experiences.length})`, icon: BookOpen },
            { key: 'qa', label: `Campus Q&A (${questions.length})`, icon: MessageSquare },
            { key: 'requests', label: `My Sessions (${mentorships.length})`, icon: Calendar },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key as 'mentors' | 'experiences' | 'qa' | 'requests')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  tab === t.key ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* MENTORS DIRECTORY */}
        {tab === 'mentors' && (
          <div className="space-y-5 animate-fade-in">
            <div className="ub-card p-4 flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search mentors by name, skill, or guidance area (placements, UI/UX, research)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700"
              >
                {branches.map((b) => <option key={b} value={b}>{b === 'All' ? 'All Branches' : b}</option>)}
              </select>
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700"
              >
                <option value="All">All Years</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
              <input
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="Filter skill..."
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm w-36 outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {mentors.map((m) => (
                <div key={m.id} className="ub-card ub-card-hover p-6 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <Avatar user={m} size="lg" />
                      <div>
                        <Link to={`/profile/${m.id}`} className="text-base font-bold text-slate-900 hover:text-indigo-700">
                          {m.name}
                        </Link>
                        <p className="text-xs font-medium text-slate-500">{m.branch} · {m.year}</p>
                        <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                          {m.mentorRating && (
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {m.mentorRating.toFixed(1)}
                            </span>
                          )}
                          <span>{m.mentorSessionsCompleted} demo sessions</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">{m.bio}</p>

                  <div className="mt-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Areas of Guidance</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.mentorAreas.map((a) => (
                        <span key={a} className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Key Skills</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.skillsTeach.map((s) => (
                        <span key={s.name} className="rounded-md bg-slate-100 text-slate-700 px-2 py-0.5 text-[11px] font-medium">
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-indigo-500" /> {m.mentorAvailability || 'Flexible'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) {
                          notify('Please sign in to request guidance from a mentor.', 'info');
                          return;
                        }
                        setMentorTarget(m);
                        setReqForm({ topic: m.mentorAreas[0] || '', message: '', preferredTime: m.mentorAvailability || '' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-semibold transition"
                    >
                      <Send className="h-3.5 w-3.5" /> Request Mentorship
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SENIOR EXPERIENCE SHARING */}
        {tab === 'experiences' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0E1733]">Senior Experience Sharing</h2>
                <p className="text-xs text-slate-500">Honest lessons on internships, hackathons, placements, and research (+10 Help Credits per post).</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    notify('Please sign in to share an experience post.', 'info');
                    return;
                  }
                  setExpOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl ub-btn-primary px-4 py-2 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" /> Share Experience
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {experiences.length === 0 ? (
                <div className="md:col-span-2 ub-card p-10 text-center text-sm text-slate-500">
                  No senior stories yet. Be the first to share campus advice!
                </div>
              ) : (
                experiences.map((exp) => (
                  <article key={exp.id} className="ub-card p-6 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar user={exp.author} size="sm" />
                        <div>
                          <p className="text-xs font-bold text-slate-900">{exp.author?.name}</p>
                          <p className="text-[11px] text-slate-500">{exp.author?.branch} · {exp.author?.year}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-violet-50 text-violet-700 px-2.5 py-0.5 text-[10px] font-bold">
                        {exp.category}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0E1733]">{exp.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed flex-1 whitespace-pre-line">{exp.content}</p>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {exp.tags.map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium">
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleLikeExperience(exp.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold transition ${
                          exp.liked ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${exp.liked ? 'fill-rose-500' : ''}`} /> {exp.likeCount}
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        {/* CAMPUS Q&A */}
        {tab === 'qa' && (
          <div className="space-y-4 animate-fade-in">
            {questions.map((q) => (
              <div key={q.id} className="ub-card p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Avatar user={q.author} size="sm" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{q.author?.name}</span>
                        <span className="text-[11px] text-slate-400">{q.author?.year} · {formatRelativeDate(q.createdAt)}</span>
                        <span className="rounded-full bg-indigo-50 text-indigo-700 px-2 py-0.5 text-[10px] font-semibold">{q.tag}</span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-900">{q.title}</h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">{q.body}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleUpvote(q.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                      q.upvoted
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" /> {q.upvoteCount}
                  </button>
                </div>

                {/* Answers */}
                <div className="pl-4 sm:pl-12 space-y-3 border-l-2 border-indigo-100 ml-3 sm:ml-4">
                  {q.answers.map((a) => (
                    <div key={a.id} className={`rounded-xl p-3.5 border ${a.isHelpful ? 'bg-emerald-50/70 border-emerald-200' : 'bg-slate-50 border-slate-100'}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Avatar user={a.author} size="xs" />
                          <span className="text-xs font-bold text-slate-900">{a.author?.name}</span>
                          <span className="text-[11px] text-emerald-700 font-semibold">{a.author?.year}</span>
                          <span className="text-[11px] text-slate-400">{formatRelativeDate(a.createdAt)}</span>
                          {a.isHelpful && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                              <CheckCircle2 className="h-3 w-3" /> Helpful Answer
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleLikeAnswer(q.id, a.id)}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border transition ${
                              a.liked ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            <ThumbsUp className="h-3 w-3" /> {a.likeCount ?? 0}
                          </button>
                          {user && (user.id === q.authorId || user.role === 'admin') && !a.isHelpful && (
                            <button
                              type="button"
                              onClick={() => handleMarkAnswerHelpful(q.id, a.id)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition"
                            >
                              Mark Helpful (+15)
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-slate-700 leading-relaxed">{a.body}</p>
                    </div>
                  ))}

                  <div className="flex gap-2">
                    <input
                      value={answerDrafts[q.id] || ''}
                      onChange={(e) => setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder={user ? 'Share helpful advice from your experience...' : 'Sign in to post an answer'}
                      disabled={!user}
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAnswer(q.id);
                        }
                      }}
                    />
                    <button
                      type="button"
                      disabled={!user}
                      onClick={() => handleAnswer(q.id)}
                      className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 text-xs font-semibold"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MY MENTORSHIPS */}
        {tab === 'requests' && (
          <div className="animate-fade-in">
            {!user ? (
              <div className="ub-card p-10 text-center">
                <p className="text-sm text-slate-600">Sign in to view and manage your mentorship requests.</p>
                <Link to="/login" className="mt-4 inline-flex rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-semibold">Sign In</Link>
              </div>
            ) : mentorships.length === 0 ? (
              <div className="ub-card p-10 text-center text-sm text-slate-500">
                No mentorship requests yet. Reach out to a senior mentor to get started!
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {mentorships.map((m) => {
                  const isMentor = user.id === m.mentorId;
                  return (
                    <div key={m.id} className="ub-card p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex -space-x-2">
                            <Avatar user={m.mentor} size="sm" />
                            <Avatar user={m.mentee} size="sm" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{m.topic}</p>
                            <p className="text-xs text-slate-500">
                              Mentor: {m.mentor?.name} · Mentee: {m.mentee?.name}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                          {m.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{m.message}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" /> Preferred slot: {m.scheduledAt || m.preferredTime}
                      </p>
                      {m.status === 'pending' && isMentor && (
                        <div className="flex gap-2 pt-1">
                          <button type="button" onClick={() => updateMentorship(m.id, 'active')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold">
                            <Check className="h-3.5 w-3.5" /> Accept
                          </button>
                          <button type="button" onClick={() => updateMentorship(m.id, 'rejected')} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 text-slate-600 px-3 py-1.5 text-xs font-semibold">
                            <X className="h-3.5 w-3.5" /> Decline
                          </button>
                        </div>
                      )}
                      {m.status === 'active' && (
                        <button type="button" onClick={() => updateMentorship(m.id, 'completed')} className="inline-flex items-center gap-1 rounded-lg bg-slate-900 text-white px-3 py-1.5 text-xs font-semibold">
                          <Check className="h-3.5 w-3.5" /> Mark Session Completed
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Request Mentorship Modal */}
      <Modal
        open={Boolean(mentorTarget)}
        onClose={() => setMentorTarget(null)}
        title={`Connect with ${mentorTarget?.name || ''}`}
        subtitle={`${mentorTarget?.branch || ''} · ${mentorTarget?.year || ''}`}
      >
        <form onSubmit={handleRequestMentor} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Guidance Topic</label>
            <input required value={reqForm.topic} onChange={(e) => setReqForm({ ...reqForm, topic: e.target.value })} placeholder="e.g. Resume review, Internship roadmap..." className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Time Slot</label>
            <input value={reqForm.preferredTime} onChange={(e) => setReqForm({ ...reqForm, preferredTime: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Your Message</label>
            <textarea required rows={3} value={reqForm.message} onChange={(e) => setReqForm({ ...reqForm, message: e.target.value })} placeholder="Briefly explain what you're stuck on or hoping to learn..." className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm resize-none" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMentorTarget(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold">Send Request</button>
          </div>
        </form>
      </Modal>

      {/* Ask Question Modal */}
      <Modal
        open={askOpen}
        onClose={() => setAskOpen(false)}
        title="Ask Campus Q&A"
        subtitle="Juniors and seniors alike can share honest guidance."
      >
        <form onSubmit={handleAsk} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Question Title</label>
            <input required value={askForm.title} onChange={(e) => setAskForm({ ...askForm, title: e.target.value })} placeholder="e.g. Which clubs are best for learning embedded systems?" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Topic Tag</label>
            <select value={askForm.tag} onChange={(e) => setAskForm({ ...askForm, tag: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white">
              <option>Hackathons</option>
              <option>Academics & Career</option>
              <option>Clubs & Campus Life</option>
              <option>Projects & Research</option>
              <option>Internships</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Details</label>
            <textarea required rows={3} value={askForm.body} onChange={(e) => setAskForm({ ...askForm, body: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm resize-none" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAskOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold">Post Question</button>
          </div>
        </form>
      </Modal>
      {/* Share Senior Experience Modal */}
      <Modal
        open={expOpen}
        onClose={() => setExpOpen(false)}
        title="Share a Campus Experience"
        subtitle="Help juniors avoid mistakes and earn +10 Help Credits."
      >
        <form onSubmit={handlePostExperience} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
            <input
              required
              value={expForm.title}
              onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
              placeholder="e.g. How I cracked my first summer internship"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={expForm.category}
                onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option>Internship Prep</option>
                <option>Hackathon Playbook</option>
                <option>Research & Labs</option>
                <option>Campus Advice</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tags</label>
              <input
                value={expForm.tagsText}
                onChange={(e) => setExpForm({ ...expForm, tagsText: e.target.value })}
                placeholder="DSA, Resume"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Your Story & Takeaways</label>
            <textarea
              rows={5}
              required
              value={expForm.content}
              onChange={(e) => setExpForm({ ...expForm, content: e.target.value })}
              placeholder="Share practical steps, resources, or lessons juniors can apply right away..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500 resize-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setExpOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl ub-btn-primary text-sm font-semibold">
              Publish Story (+10)
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
