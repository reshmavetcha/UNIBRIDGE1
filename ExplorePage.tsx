import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Repeat2,
  Users,
  Compass,
  GraduationCap,
  LifeBuoy,
  Award,
  ArrowRight,
  Calendar,
  MapPin,
} from 'lucide-react';
import { api, daysUntil } from '../lib/api';
import type { Opportunity, PlatformStats, ProjectPost, User } from '../lib/types';
import { PageHeader } from '../components/PageHeader';
import { Avatar } from '../components/Avatar';
import { DemoNoticeBanner } from '../components/DemoBanner';
import { useAuth } from '../context/AuthContext';

export const ExplorePage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [projects, setProjects] = useState<ProjectPost[]>([]);
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [mentors, setMentors] = useState<User[]>([]);

  useEffect(() => {
    Promise.all([
      api<PlatformStats>('/api/stats').catch(() => null),
      api<{ projects: ProjectPost[] }>('/api/projects?status=open').catch(() => ({ projects: [] })),
      api<{ opportunities: Opportunity[] }>('/api/opportunities?featured=true').catch(() => ({ opportunities: [] })),
      api<{ mentors: User[] }>('/api/mentors').catch(() => ({ mentors: [] })),
    ]).then(([st, pr, op, mn]) => {
      setStats(st);
      setProjects(pr.projects.slice(0, 3));
      setOpps(op.opportunities.slice(0, 3));
      setMentors(mn.mentors.slice(0, 3));
    });
  }, []);

  const quickLinks = [
    { to: '/skillswap', label: 'SkillSwap', desc: 'Exchange skills 1:1', icon: Repeat2, color: 'bg-indigo-50 text-indigo-600' },
    { to: '/teammates', label: 'Find Teammate', desc: `${stats?.openTeams ?? 0} open teams`, icon: Users, color: 'bg-violet-50 text-violet-600' },
    { to: '/opportunities', label: 'Opportunities', desc: `${stats?.opportunitiesDiscovered ?? 0} demo listings`, icon: Compass, color: 'bg-sky-50 text-sky-600' },
    { to: '/mentors', label: 'Senior Connect', desc: `${stats?.mentorsAvailable ?? 0} mentors`, icon: GraduationCap, color: 'bg-emerald-50 text-emerald-600' },
    { to: '/campus-help', label: 'Campus Help', desc: 'Solve daily issues', icon: LifeBuoy, color: 'bg-amber-50 text-amber-600' },
    { to: '/profile', label: 'My Record', desc: 'Skills & badges', icon: Award, color: 'bg-rose-50 text-rose-600' },
  ];

  return (
    <div className="bg-slate-50/60 min-h-screen pb-16">
      <PageHeader
        eyebrow="Campus Ecosystem Hub"
        title={user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Explore UniBridge'}
        description="Jump straight into skill exchanges, open hackathon teams, opportunity deadlines, mentor conversations, and peer campus help."
        badge="Illustrative Demo Data"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        <DemoNoticeBanner text="You are viewing UniBridge with illustrative demo data. Sign in via Student Demo or Admin Demo (or create your own account) to test requests, team creation, bookmarks, and mentoring end-to-end." />

        {/* Quick module launcher */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className="ub-card ub-card-hover p-4 flex flex-col gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Open teams */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Open Project Teams</h2>
            <Link to="/teammates" className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1">
              View all teams <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {projects.map((p) => (
              <Link key={p.id} to="/teammates" className="ub-card ub-card-hover p-5 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5 text-[11px] font-semibold">
                    {p.type}
                  </span>
                  <span className="text-xs text-emerald-600 font-semibold">Open</span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">{p.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 flex-1">{p.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.requiredSkills.slice(0, 3).map((sk) => (
                    <span key={sk} className="rounded-md bg-slate-100 text-slate-700 px-2 py-0.5 text-[11px] font-medium">
                      {sk}
                    </span>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-2">
                    <Avatar user={p.owner} size="xs" /> {p.owner?.name}
                  </span>
                  <span>{p.teammatesRequired} needed</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured opportunities & mentors */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Featured Opportunities (Demo)</h2>
              <Link to="/opportunities" className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1">
                Opportunity Radar <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {opps.map((o) => {
                const left = daysUntil(o.deadline);
                return (
                  <Link key={o.id} to="/opportunities" className="ub-card ub-card-hover p-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sky-50 text-sky-700 px-2.5 py-0.5 text-[11px] font-semibold">
                          {o.category}
                        </span>
                        <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-medium">
                          Demo Listing
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-slate-900">{o.title}</h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {o.deadline}</span>
                        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {o.mode}</span>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${left <= 7 ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
                      {left > 0 ? `${left}d left` : 'Closed'}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Senior Mentors</h2>
              <Link to="/mentors" className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1">
                Browse all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {mentors.map((m) => (
                <Link key={m.id} to="/mentors" className="ub-card ub-card-hover p-4 flex items-center gap-3.5">
                  <Avatar user={m} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 truncate">{m.name}</p>
                    <p className="text-xs text-slate-500 truncate">{m.branch} · {m.year}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {m.mentorAreas.slice(0, 2).map((a) => (
                        <span key={a} className="rounded bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[10px] font-semibold">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
