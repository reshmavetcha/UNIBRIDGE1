import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  Calendar,
  MapPin,
  ExternalLink,
  Star,
  Plus,
  Trash2,
  Edit3,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { api, daysUntil } from '../lib/api';
import type { Opportunity } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/PageHeader';
import { DemoNoticeBanner } from '../components/DemoBanner';
import { Modal } from '../components/Modal';

const CATEGORIES = [
  'All',
  'Hackathons',
  'Internships',
  'Workshops',
  'Technical Events',
  'Coding Competitions',
  'Scholarships',
  'Online Courses',
  'Research Opportunities',
  'College Events',
];

const emptyForm = {
  title: '',
  description: '',
  category: 'Hackathons',
  organizer: '',
  deadline: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  eligibility: 'Open to all students.',
  mode: 'Online',
  location: 'Remote',
  link: 'https://example.com',
  tagsText: '',
  isFeatured: false,
};

export const OpportunitiesPage: React.FC = () => {
  const { user, notify, refreshUser } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'all' | 'featured' | 'saved'>('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [mode, setMode] = useState('All');
  const [sort, setSort] = useState<'recommended' | 'soonest' | 'recent'>('recommended');

  // Admin modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category !== 'All') params.set('category', category);
    if (mode !== 'All') params.set('mode', mode);
    if (view === 'featured') params.set('featured', 'true');
    if (view === 'saved') params.set('bookmarkedOnly', 'true');
    params.set('sort', sort);
    try {
      const data = await api<{ opportunities: Opportunity[] }>(`/api/opportunities?${params.toString()}`);
      setOpportunities(data.opportunities);
    } finally {
      setLoading(false);
    }
  }, [search, category, mode, view, sort]);

  useEffect(() => {
    loadOpportunities();
  }, [loadOpportunities]);

  const markApplied = async (opp: Opportunity) => {
    if (!user) {
      notify('Please sign in to track applications.', 'info');
      return;
    }
    try {
      await api(`/api/opportunities/${opp.id}/apply`, { method: 'POST' });
      setOpportunities((prev) => prev.map((o) => (o.id === opp.id ? { ...o, applied: true } : o)));
      notify(`Marked "${opp.title}" as applied!`);
      refreshUser();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to track application', 'error');
    }
  };

  const toggleBookmark = async (opp: Opportunity) => {
    if (!user) {
      notify('Please sign in to bookmark opportunities.', 'info');
      return;
    }
    try {
      const res = await api<{ bookmarked: boolean }>(`/api/opportunities/${opp.id}/bookmark`, { method: 'POST' });
      notify(res.bookmarked ? 'Saved to your Opportunity Radar!' : 'Removed from saved.', 'info');
      setOpportunities((prev) =>
        view === 'saved' && !res.bookmarked
          ? prev.filter((o) => o.id !== opp.id)
          : prev.map((o) => (o.id === opp.id ? { ...o, bookmarked: res.bookmarked } : o))
      );
      refreshUser();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to bookmark', 'error');
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setEditorOpen(true);
  };

  const openEdit = (o: Opportunity) => {
    setEditingId(o.id);
    setForm({
      title: o.title,
      description: o.description,
      category: o.category,
      organizer: o.organizer,
      deadline: o.deadline,
      eligibility: o.eligibility,
      mode: o.mode,
      location: o.location,
      link: o.link,
      tagsText: (o.tags || []).join(', '),
      isFeatured: o.isFeatured,
    });
    setEditorOpen(true);
  };

  const handleSaveOpp = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      organizer: form.organizer,
      deadline: form.deadline,
      eligibility: form.eligibility,
      mode: form.mode,
      location: form.location,
      link: form.link,
      isFeatured: form.isFeatured,
      tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
    };
    try {
      if (editingId) {
        await api(`/api/opportunities/${editingId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        notify('Demo opportunity updated!');
      } else {
        await api('/api/opportunities', { method: 'POST', body: JSON.stringify(payload) });
        notify('New demo opportunity added to Radar!');
      }
      setEditorOpen(false);
      loadOpportunities();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Admin action failed', 'error');
    }
  };

  const handleDeleteOpp = async (id: string) => {
    try {
      await api(`/api/opportunities/${id}`, { method: 'DELETE' });
      notify('Opportunity deleted.', 'info');
      loadOpportunities();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete', 'error');
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="bg-slate-50/60 min-h-screen pb-16">
      <PageHeader
        eyebrow="Feature 03 · Centralized Discovery"
        title="Opportunity Radar"
        description="Track hackathons, internships, workshops, competitions, scholarships, research openings, and campus events in one place with deadline indicators."
        badge="Illustrative Demo Listings"
        actions={
          isAdmin ? (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-indigo-700 text-white px-4 py-2.5 text-sm font-semibold transition"
            >
              <Plus className="h-4 w-4" /> Add Listing (Admin)
            </button>
          ) : undefined
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        <DemoNoticeBanner text="All Opportunity Radar entries below are illustrative demo listings created for this hackathon prototype — they are not verified external opportunities. Sign in with the Admin Demo account to add, edit, or remove listings." />

        {/* View tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-2xl p-1.5">
            {[
              { key: 'all', label: 'All Opportunities' },
              { key: 'featured', label: 'Featured' },
              { key: 'saved', label: `Saved (${user?.bookmarkedOpportunityIds?.length ?? 0})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setView(t.key as 'all' | 'featured' | 'saved')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  view === t.key ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {isAdmin && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-800">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Management Mode Active
            </span>
          )}
        </div>

        {/* Search & filters */}
        <div className="ub-card p-4 flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hackathons, internships, organizers, tags..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
            </select>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700"
            >
              <option value="All">Any Mode</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Hybrid">Hybrid</option>
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as 'recommended' | 'soonest' | 'recent')}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700"
            >
              <option value="recommended">Recommended For Me</option>
              <option value="soonest">Deadline Soonest</option>
              <option value="recent">Recently Added</option>
            </select>
          </div>
        </div>

        {/* Listings grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => <div key={i} className="ub-card h-72 animate-pulse bg-slate-100" />)}
          </div>
        ) : opportunities.length === 0 ? (
          <div className="ub-card p-12 text-center text-slate-500 text-sm">
            {view === 'saved'
              ? user
                ? 'You have not bookmarked any opportunities yet.'
                : 'Sign in to view your saved opportunities.'
              : 'No demo opportunities match your filters.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {opportunities.map((o) => {
              const left = daysUntil(o.deadline);
              const urgent = left > 0 && left <= 7;
              return (
                <article key={o.id} className="ub-card ub-card-hover p-5 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-sky-50 text-sky-700 px-2.5 py-0.5 text-[11px] font-semibold">
                        {o.category}
                      </span>
                      {o.matchScore && o.matchScore >= 40 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200 px-2 py-0.5 text-[10px] font-bold">
                          <Sparkles className="h-2.5 w-2.5" /> {o.matchScore}% Fit
                        </span>
                      ) : null}
                      {o.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 text-indigo-700 px-2 py-0.5 text-[11px] font-semibold">
                          <Star className="h-3 w-3" /> Featured
                        </span>
                      )}
                      <span className="rounded-full ub-badge-demo px-2 py-0.5 text-[10px] font-semibold">
                        Demo · Unverified
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(o)}
                      className={`p-1.5 rounded-lg transition ${
                        o.bookmarked
                          ? 'text-indigo-600 bg-indigo-50'
                          : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-50'
                      }`}
                      aria-label="Bookmark opportunity"
                    >
                      {o.bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900 leading-snug">{o.title}</h3>
                  <p className="mt-1 text-xs font-semibold text-slate-500">{o.organizer}</p>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3 flex-1">{o.description}</p>

                  <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Calendar className="h-3.5 w-3.5 text-indigo-600" /> Deadline: {o.deadline}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-bold text-[10px] ${
                          left <= 0
                            ? 'bg-slate-200 text-slate-600'
                            : urgent
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {left <= 0 ? 'Closed' : `${left}d left`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" /> {o.mode}
                    </div>
                    <p className="text-[11px] text-slate-500 pt-0.5">
                      <strong>Eligibility:</strong> {o.eligibility}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <a
                        href={o.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl ub-btn-primary px-3.5 py-2 text-xs font-semibold"
                      >
                        Visit Link <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      {o.applied ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 text-xs font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Applied
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => markApplied(o)}
                          className="rounded-xl border border-slate-200 bg-white hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 px-3 py-2 text-xs font-semibold text-slate-700 transition"
                        >
                          Mark Applied
                        </button>
                      )}
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(o)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-700"
                          title="Edit listing"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOpp(o.id)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete listing"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Admin Create/Edit Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? 'Edit Demo Opportunity' : 'Add Demo Opportunity'}
        subtitle="Admin entries are always labelled as demo/unverified listings."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveOpp} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white">
                {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Deadline</label>
              <input type="date" required value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Organizer (Demo)</label>
              <input value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mode / Location</label>
              <input value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} placeholder="Online / Hybrid / Offline" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea rows={2} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm resize-none" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Eligibility</label>
              <input value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Registration Link</label>
              <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="rounded border-slate-300 text-indigo-600" />
            Mark as Featured opportunity
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditorOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">
              {editingId ? 'Save Changes' : 'Add Opportunity'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
