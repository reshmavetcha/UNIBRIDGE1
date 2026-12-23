import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail, Globe } from 'lucide-react';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <Logo light />
            <p className="mt-4 text-sm text-slate-400 max-w-sm leading-relaxed">
              Your Campus. Your Connections. Your Growth. A unified AI-powered student ecosystem helping college peers exchange skills, form winning teams, and discover real opportunities.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub" className="h-9 w-9 rounded-lg bg-slate-800/80 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition">
                <Github className="h-4 w-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="h-9 w-9 rounded-lg bg-slate-800/80 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition">
                <Linkedin className="h-4 w-4" />
              </a>
              <a href="mailto:hello@unibridge.demo" aria-label="Contact Email" className="h-9 w-9 rounded-lg bg-slate-800/80 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition">
                <Mail className="h-4 w-4" />
              </a>
              <a href="/" aria-label="Website" className="h-9 w-9 rounded-lg bg-slate-800/80 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition">
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white tracking-wide mb-4">Features</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/dashboard" className="hover:text-white transition">Student Dashboard</Link></li>
              <li><Link to="/skillswap" className="hover:text-white transition">SkillSwap</Link></li>
              <li><Link to="/teammates" className="hover:text-white transition">AI Team Matcher</Link></li>
              <li><Link to="/opportunities" className="hover:text-white transition">Opportunity Radar</Link></li>
              <li><Link to="/mentors" className="hover:text-white transition">Senior Connect</Link></li>
              <li><Link to="/campus-help" className="hover:text-white transition">Campus Help Desk</Link></li>
              <li><Link to="/unibuddy" className="hover:text-white transition">UniBuddy AI</Link></li>
              <li><Link to="/profile" className="hover:text-white transition">Skill Passport</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white tracking-wide mb-4">About UniBridge</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-white transition">Our Mission</Link></li>
              <li><Link to="/explore" className="hover:text-white transition">Explore Ecosystem</Link></li>
              <li><Link to="/register" className="hover:text-white transition">Create Student Profile</Link></li>
              <li><a href="mailto:hello@unibridge.demo" className="hover:text-white transition">Contact Team</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white tracking-wide mb-4">Policies</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/about#privacy" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link to="/about#terms" className="hover:text-white transition">Terms and Conditions</Link></li>
              <li><Link to="/about#demo-notice" className="hover:text-white transition">Demo Data Notice</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} UniBridge. Built as a hackathon prototype for collaborative campus communities.</p>
          <p className="text-amber-300/80">All profiles, statistics, and listings shown are illustrative demo data.</p>
        </div>
      </div>
    </footer>
  );
};
