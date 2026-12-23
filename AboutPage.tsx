import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Compass, ShieldCheck, Users, ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-slate-50/60 min-h-screen pb-20">
      <PageHeader
        eyebrow="About UniBridge"
        title="Built for collaboration, not competition."
        description="UniBridge is a student-first digital ecosystem uniting peer learning, team building, opportunity discovery, mentorship, and campus problem-solving in one calm platform."
        badge="Hackathon Prototype"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        <div className="ub-card p-7 sm:p-9">
          <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
          <p className="mt-3 text-slate-600 leading-relaxed">
            Every campus holds incredible knowledge — a sophomore who writes crisp Python, a junior fluent in Figma, a senior who has navigated research labs, and a freshman bringing fresh product energy. Yet most of that talent stays locked inside separate chat groups and friend circles.
          </p>
          <p className="mt-3 text-slate-600 leading-relaxed">
            UniBridge removes that friction so students can teach what they know, ask for help without hesitation, build meaningful projects together, and carry forward a clean digital record of everything they learned and contributed.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { icon: HeartHandshake, title: 'Peer First', desc: 'Knowledge flows mutually without forcing students to pay for every skill.' },
              { icon: Users, title: 'Cross-Branch Teams', desc: 'Pair engineers, designers, writers, and makers seamlessly for projects.' },
              { icon: Compass, title: 'Clear Discovery', desc: 'Replace scattered forwards with one searchable, deadline-aware radar.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl bg-slate-50 border border-slate-100 p-5">
                  <Icon className="h-5 w-5 text-indigo-600" />
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div id="demo-notice" className="ub-card p-7 sm:p-8 border-amber-200 bg-amber-50/40">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">Demo Data Notice</h2>
              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                This hackathon build of UniBridge uses clearly labelled illustrative demo accounts, projects, statistics, and Opportunity Radar listings. None of the demo opportunities represent verified external offerings, and statistics reflect only the prototype&apos;s local database records.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div id="privacy" className="ub-card p-6">
            <h3 className="text-base font-bold text-slate-900">Privacy Policy (Prototype)</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              In this local demonstration app, profile details, SkillSwaps, project posts, and bookmarks are persisted locally in the backend JSON database solely to showcase product functionality. Avoid entering sensitive personal credentials.
            </p>
          </div>
          <div id="terms" className="ub-card p-6">
            <h3 className="text-base font-bold text-slate-900">Terms & Conditions (Prototype)</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              UniBridge promotes respectful peer collaboration, academic integrity, and constructive mentorship. Any future institutional rollout would pair these workflows with verified university SSO and campus moderation guidelines.
            </p>
          </div>
        </div>

        <div className="text-center pt-4">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition"
          >
            Explore UniBridge Ecosystem <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
