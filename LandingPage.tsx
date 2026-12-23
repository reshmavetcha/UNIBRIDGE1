import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Repeat2,
  Users,
  Compass,
  GraduationCap,
  LifeBuoy,
  Award,
  Coins,
  Bot,
  CheckCircle2,
  Zap,
  Quote,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import type { PlatformStats } from '../lib/types';
import { DemoBadge } from '../components/DemoBanner';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Repeat2,
    title: 'SkillSwap',
    desc: 'Trade what you know for what you want to learn. Smart mutual matching, real-time chat, scheduling, and peer ratings.',
    to: '/skillswap',
    color: 'bg-blue-50 text-blue-600 border-blue-100',
  },
  {
    icon: Users,
    title: 'AI Team Matcher',
    desc: 'Describe your hackathon or project and get deterministic weighted match percentages backed by real student profiles.',
    to: '/teammates',
    color: 'bg-violet-50 text-violet-600 border-violet-100',
  },
  {
    icon: Compass,
    title: 'Opportunity Radar',
    desc: 'Hackathons, internships, scholarships, workshops, and contests ranked for your profile with deadline tracking.',
    to: '/opportunities',
    color: 'bg-sky-50 text-sky-600 border-sky-100',
  },
  {
    icon: GraduationCap,
    title: 'Senior Connect',
    desc: 'Filter senior mentors by branch, year, or skill. Book guidance sessions and read campus experience stories.',
    to: '/mentors',
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    icon: LifeBuoy,
    title: 'Campus Help Desk',
    desc: 'Ask campus questions, share solutions, upvote answers, and mark responses helpful to build community trust.',
    to: '/campus-help',
    color: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    icon: Award,
    title: 'Student Skill Passport',
    desc: 'A shareable digital identity showcasing your technical skills, soft skills, certifications, projects, and swap history.',
    to: '/profile',
    color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  },
  {
    icon: Coins,
    title: 'Help Credits',
    desc: 'Earn non-monetary campus credits every time you teach peers, mentor juniors, or solve Help Desk threads.',
    to: '/profile',
    color: 'bg-rose-50 text-rose-600 border-rose-100',
  },
  {
    icon: Bot,
    title: 'UniBuddy AI',
    desc: 'Your Gemini-powered campus copilot grounded in live UniBridge data for teammates, skills, and opportunities.',
    to: '/unibuddy',
    color: 'bg-slate-900 text-white border-slate-800',
  },
];

const STORIES = [
  {
    name: 'Aarav Sharma',
    initials: 'AS',
    color: '#2563EB',
    meta: '2nd Year · Computer Science',
    quote:
      'I traded Python fundamentals for Figma & UI/UX sessions through SkillSwap. Two weeks later, my hackathon prototype won Top 5 Finalist.',
    tag: 'SkillSwap + Hackathon',
  },
  {
    name: 'Priya Nair',
    initials: 'PN',
    color: '#7C3AED',
    meta: '3rd Year · Design & Architecture',
    quote:
      'Using AI Team Matcher, I found a backend builder and an ML specialist in minutes — with clear reasons why our skills complemented each other.',
    tag: 'AI Team Matcher',
  },
  {
    name: 'Rohan Verma',
    initials: 'RV',
    color: '#059669',
    meta: '4th Year · CS Senior Mentor',
    quote:
      'Senior Connect makes mentoring juniors effortless. I share internship prep notes once and track every guidance session in one clean place.',
    tag: 'Senior Connect',
  },
];

type PreviewTab = 'dashboard' | 'matcher' | 'skillswap' | 'unibuddy';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [previewTab, setPreviewTab] = useState<PreviewTab>('dashboard');

  useEffect(() => {
    api<PlatformStats>('/api/stats').then(setStats).catch(() => {});
  }, []);

  return (
    <div className="bg-white overflow-x-clip">
      {/* HERO */}
      <section className="relative ub-hero-grid border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-20 lg:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200/80 px-3.5 py-1 text-xs font-semibold text-blue-700 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Your Campus. Your Connections. Your Growth.
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-extrabold tracking-tight text-[#0E1733] leading-[1.08]">
              Your Campus Is Full of Opportunities.{' '}
              <span className="ub-gradient-text">Discover Them.</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              UniBridge is the AI-powered student connection ecosystem where peers swap skills, assemble winning hackathon teams, connect with senior mentors, and turn campus talent into real growth.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm ub-btn-primary"
              >
                {user ? 'Open My Dashboard' : 'Get Started Free'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm bg-white border border-slate-300 text-slate-800 hover:border-blue-300 hover:bg-blue-50/40 transition"
              >
                Explore Platform
              </Link>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Weighted AI Team Matching
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Gemini-Backed UniBuddy AI
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Built-In Demo Accounts
              </span>
            </div>
          </div>

          {/* INTERACTIVE STUDENT DASHBOARD PREVIEW */}
          <div className="mt-14 max-w-5xl mx-auto">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-blue-950/10 overflow-hidden">
              {/* Mock browser chrome */}
              <div className="bg-[#0E1733] px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                  <span className="ml-3 hidden sm:inline text-xs font-mono text-slate-300">
                    app.unibridge.campus / {previewTab}
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg">
                  {(
                    [
                      ['dashboard', 'Dashboard'],
                      ['matcher', 'AI Matcher'],
                      ['skillswap', 'SkillSwap'],
                      ['unibuddy', 'UniBuddy AI'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPreviewTab(key)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                        previewTab === key
                          ? 'bg-blue-600 text-white shadow'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview body */}
              <div className="grid grid-cols-1 md:grid-cols-12 min-h-[330px] bg-slate-50/70">
                {/* Mini Sidebar */}
                <div className="hidden md:flex md:col-span-3 flex-col bg-white border-r border-slate-200/80 p-4 gap-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2 pb-1">
                    Workspace
                  </p>
                  {[
                    { key: 'dashboard', label: 'Dashboard', icon: TrendingUp },
                    { key: 'skillswap', label: 'SkillSwap', icon: Repeat2 },
                    { key: 'matcher', label: 'Find Teammates', icon: Users },
                    { key: 'unibuddy', label: 'UniBuddy AI', icon: Bot },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = previewTab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setPreviewTab(item.key as PreviewTab)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition ${
                          active
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.label}
                      </button>
                    );
                  })}
                  <div className="mt-auto rounded-xl bg-[#0E1733] text-white p-3">
                    <p className="text-[10px] text-blue-200">Help Credits (Demo)</p>
                    <p className="font-display font-bold text-lg">140 pts</p>
                  </div>
                </div>

                {/* Preview Canvas */}
                <div className="md:col-span-9 p-5 sm:p-6 animate-fade-in" key={previewTab}>
                  {previewTab === 'dashboard' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-extrabold text-[#0E1733]">Good evening, Aarav</h3>
                          <p className="text-xs text-slate-500">2nd Year · Computer Science · Interactive preview (Demo profile)</p>
                        </div>
                        <DemoBadge label="Interactive Preview" />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                          { label: 'Help Credits', value: '140', tint: 'text-amber-700 bg-amber-50 border-amber-200' },
                          { label: 'Active Swaps', value: '2', tint: 'text-blue-700 bg-blue-50 border-blue-200' },
                          { label: 'Open Projects', value: String(stats?.openTeams ?? 5), tint: 'text-violet-700 bg-violet-50 border-violet-200' },
                          { label: 'Mentors Live', value: String(stats?.mentorsAvailable ?? 4), tint: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
                        ].map((k) => (
                          <div key={k.label} className={`rounded-xl border p-3 ${k.tint}`}>
                            <p className="text-[11px] font-medium opacity-80">{k.label}</p>
                            <p className="font-display font-extrabold text-xl mt-0.5">{k.value}</p>
                          </div>
                        ))}
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div className="bg-white rounded-xl border border-slate-200 p-4">
                          <p className="text-xs font-bold text-slate-900 mb-2">Top SkillSwap Match</p>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-semibold text-slate-800">Priya Nair</p>
                              <p className="text-xs text-slate-500">Teaches UI/UX · Wants Python</p>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                              Mutual
                            </span>
                          </div>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200 p-4">
                          <p className="text-xs font-bold text-slate-900 mb-2">Recommended Opportunity</p>
                          <p className="text-sm font-semibold text-slate-800">Smart Campus AI Hackathon</p>
                          <p className="text-xs text-slate-500 mt-0.5">Matches Python + React + AI interests</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {previewTab === 'matcher' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-extrabold text-[#0E1733]">AI Team Matcher</h3>
                          <p className="text-xs text-slate-500">Project: AI-Based Waste Management System · Needs UI/UX, ML, Backend</p>
                        </div>
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
                          Weighted Scoring
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {[
                          { name: 'Priya Nair', role: 'UI/UX Design & Figma', score: '92%', reason: 'Strong skill match + complementary design expertise' },
                          { name: 'Ananya Iyer', role: 'Machine Learning & Python', score: '88%', reason: 'Prior CV project experience & weekend availability' },
                          { name: 'Kabir Mehta', role: 'IoT & Embedded Sensors', score: '81%', reason: 'Adds hardware skills you do not currently hold' },
                        ].map((c) => (
                          <div key={c.name} className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-bold text-slate-900">{c.name}</p>
                              <p className="text-xs text-slate-500">{c.role} · {c.reason}</p>
                            </div>
                            <span className="shrink-0 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-extrabold">
                              {c.score}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {previewTab === 'skillswap' && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-extrabold text-[#0E1733]">SkillSwap Exchange</h3>
                        <p className="text-xs text-slate-500">Python ↔ UI/UX Design · Active session with built-in chat</p>
                      </div>
                      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
                        <div className="bg-slate-100 rounded-xl px-3.5 py-2 text-xs text-slate-700 max-w-[80%]">
                          Hey Aarav! Ready to review Figma auto-layout before your Python decorators session?
                        </div>
                        <div className="bg-blue-600 text-white rounded-xl px-3.5 py-2 text-xs max-w-[80%] ml-auto">
                          Absolutely! I prepared 3 mini automation exercises for us.
                        </div>
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                          <span>Status: Active · Earn +25 Help Credits on completion</span>
                          <span className="text-amber-600 font-semibold">★ 5.0 peer feedback enabled</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {previewTab === 'unibuddy' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-extrabold text-[#0E1733]">UniBuddy AI Assistant</h3>
                          <p className="text-xs text-slate-500">Grounded directly in UniBridge’s live student & opportunity database</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-violet-100 text-violet-800">
                          Gemini API Ready
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        <div className="bg-blue-600 text-white rounded-xl px-4 py-2.5 text-xs max-w-[75%] ml-auto">
                          Who can teach me UI/UX Design and which hackathon matches my skills?
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-2">
                          <p className="font-semibold text-slate-900">I scanned the live directory for your profile:</p>
                          <p>• <strong>Priya Nair</strong> (3rd Year Design) teaches UI/UX Design & Figma and wants to learn Python — a mutual match!</p>
                          <p>• <strong>Opportunity Radar</strong> highlights upcoming AI & full-stack hackathons matched to your skills.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE STATS (clearly labelled demo data) */}
      <section className="py-12 border-b border-slate-100 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Ecosystem Snapshot (Seeded Demonstration Data)
            </p>
            <DemoBadge label="Demo Database Counts" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Demo Student Profiles', value: stats?.studentsConnected ?? 8 },
              { label: 'Active & Completed Swaps', value: stats?.skillsExchanged ?? 4 },
              { label: 'Projects & Teams', value: stats?.teamsFormed ?? 6 },
              { label: 'Opportunities Listed', value: stats?.opportunitiesDiscovered ?? 12 },
            ].map((s) => (
              <div key={s.label} className="ub-card p-5 text-center">
                <p className="font-display font-extrabold text-3xl text-[#0E1733]">{s.value}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURE SHOWCASE */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Everything In One Campus OS
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0E1733]">
              Built for real student collaboration — not static boards.
            </h2>
            <p className="mt-3 text-slate-600">
              Every module shares a single profile, notification engine, Help Credits ledger, and AI recommendation layer.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <Link
                  key={f.title}
                  to={f.to}
                  className="ub-card ub-card-hover p-6 flex flex-col group"
                >
                  <div className={`h-11 w-11 rounded-xl border flex items-center justify-center ${f.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display font-bold text-base text-[#0E1733] group-hover:text-blue-600 transition">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">{f.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                    Open module <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 bg-slate-50 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-600">
              How UniBridge Works
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0E1733]">
              From solo learner to connected builder in 3 steps
            </h2>
          </div>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: ShieldCheck,
                title: 'Build your Skill Passport',
                desc: 'Add skills you can teach, skills you want to learn, interests, availability, certifications, and projects.',
              },
              {
                step: '02',
                icon: Zap,
                title: 'Match with peers & teams',
                desc: 'Our deterministic engine pairs mutual SkillSwap partners and ranks teammates with transparent score breakdowns.',
              },
              {
                step: '03',
                icon: TrendingUp,
                title: 'Learn, ship & earn credits',
                desc: 'Chat inside exchanges, attend senior mentorship sessions, help juniors, and grow your campus reputation.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="ub-card p-7 relative">
                  <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                    Step {item.step}
                  </span>
                  <div className="mt-4 h-11 w-11 rounded-xl bg-[#0E1733] text-white flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#0E1733]">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* STUDENT STORIES (explicitly demo profiles) */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Student Stories
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0E1733]">
                What campus connection unlocks
              </h2>
            </div>
            <DemoBadge label="Illustrative Demo Profiles" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STORIES.map((st) => (
              <div key={st.name} className="ub-card p-6 flex flex-col">
                <Quote className="h-6 w-6 text-blue-200 mb-3" />
                <p className="text-sm text-slate-700 leading-relaxed flex-1">“{st.quote}”</p>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 rounded-full text-white font-display font-bold text-xs flex items-center justify-center shrink-0"
                      style={{ backgroundColor: st.color }}
                    >
                      {st.initials}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{st.name}</p>
                      <p className="text-[11px] text-slate-500">{st.meta}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    Demo
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto rounded-3xl ub-brand-gradient p-10 sm:p-14 text-center text-white relative overflow-hidden">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to bridge your skills with campus opportunities?
            </h2>
            <p className="mt-4 text-blue-100 text-sm sm:text-base leading-relaxed">
              Sign in with our instant Student Demo account or create your own profile to explore SkillSwap, AI Team Matcher, Opportunity Radar, and UniBuddy AI.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[#0E1733] font-bold text-sm hover:bg-blue-50 transition"
              >
                Create Free Profile <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-white/30 bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition"
              >
                Try Demo Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
