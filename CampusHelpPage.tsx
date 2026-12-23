import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Plus,
  ThumbsUp,
  MapPin,
  CheckCircle2,
  MessageCircle,
  AlertTriangle,
} from 'lucide-react';
import { api, formatRelativeDate } from '../lib/api';
import type { HelpRequest } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/PageHeader';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';

const HELP_CATEGORIES = [
  'All',
  'Academics',
  'Tech Support',
  'Labs & Equipment',
  'Lost & Found',
  'Hostels & Mess',
  'Events & Clubs',
  'Transport',
  'Other',
];

export const CampusHelpPage: React.FC = () => {
  const { user, notify } = useAuth();
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Tech Support',
    urgency: 'Normal',
    location: '',
  });
  const [offerDrafts, setOfferDrafts] = useState<Record<string, string>>({});

  const loadRequests = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category !== 'All') params.set('category', category);
    if (status !== 'All') params.set('status', status);
    try {
      const data = await api<{ helpRequests: HelpRequest[] }>(`/api/help-requests?${params.toString()}`);
      setRequests(data.helpRequests);
    } finally {
      setLoading(false);
    }
  }, [search, category, status]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/help-requests', { method: 'POST', body: JSON.stringify(form) });
      notify('Help request posted to the campus community!');
      setCreateOpen(false);
      setForm({ title: '', description: '', category: 'Tech Support', urgency: 'Normal', location: '' });
      loadRequests();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create request', 'error');
    }
  };

  const handleOffer = async (id: string) => {
    if (!user) {
      notify('Please sign in to offer help.', 'info');
      return;
    }
    const msg = (offerDrafts[id] || '').trim();
    if (!msg) return;
    try {
      await api(`/api/help-requests/${id}/offers`, { method: 'POST', body: JSON.stringify({ message: msg }) });
      setOfferDrafts((p) => ({ ...p, [id]: '' }));
      notify('Your offer to help has been posted!');
      loadRequests();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not post offer', 'error');
    }
  };

  const handleLikeOffer = async (hrId: string, offerId: string) => {
    if (!user) {
      notify('Please sign in to like responses.', 'info');
      return;
    }
    try {
      const res = await api<{ liked: boolean; likeCount: number }>(`/api/help-requests/${hrId}/offers/${offerId}/like`, { method: 'POST' });
      setRequests((prev) =>
        prev.map((h) =>
          h.id === hrId
            ? { ...h, offers: h.offers.map((o) => (o.id === offerId ? { ...o, liked: res.liked, likeCount: res.likeCount } : o)) }
            : h
        )
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to like response', 'error');
    }
  };

  const handleMarkOfferHelpful = async (hrId: string, offerId: string) => {
    try {
      await api(`/api/help-requests/${hrId}/offers/${offerId}/helpful`, { method: 'POST' });
      notify('Marked helpful! Helper awarded +15 Help Credits.');
      loadRequests();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Only the post author can mark helpful', 'error');
    }
  };

  const toggleStatus = async (h: HelpRequest) => {
    try {
      await api(`/api/help-requests/${h.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: h.status === 'open' ? 'resolved' : 'open' }),
      });
      notify(h.status === 'open' ? 'Marked as resolved! Thank you community.' : 'Request reopened.');
      loadRequests();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update status', 'error');
    }
  };

  const handleUpvote = async (id: string) => {
    if (!user) {
      notify('Please sign in to upvote requests.', 'info');
      return;
    }
    const res = await api<{ upvoted: boolean; upvoteCount: number }>(`/api/help-requests/${id}/upvote`, { method: 'POST' });
    setRequests((prev) => prev.map((h) => (h.id === id ? { ...h, upvoted: res.upvoted, upvoteCount: res.upvoteCount } : h)));
  };

  return (
    <div className="bg-slate-50/60 min-h-screen pb-16">
      <PageHeader
        eyebrow="Feature 05 · Community Support"
        title="Campus Help Desk"
        description="Get quick peer assistance for everyday campus problems — from Git/Wi-Fi setup and borrowed lab gear to shared lecture notes and lost & found."
        badge="Demo Requests"
        actions={
          <button
            type="button"
            onClick={() => {
              if (!user) {
                notify('Please sign in to post a campus help request.', 'info');
                return;
              }
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-sm font-semibold transition"
          >
            <Plus className="h-4 w-4" /> Post Help Request
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Filters */}
        <div className="ub-card p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search help requests (Wi-Fi, multimeter, notes, bottle)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700"
            >
              {HELP_CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="open">Needs Help</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>

        {/* Feed */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => <div key={i} className="ub-card h-44 animate-pulse bg-slate-100" />)}
          </div>
        ) : requests.length === 0 ? (
          <div className="ub-card p-12 text-center text-slate-500 text-sm">No campus help requests match your filters.</div>
        ) : (
          <div className="space-y-4">
            {requests.map((h) => {
              const canManage = user && (user.id === h.authorId || user.role === 'admin');
              return (
                <article key={h.id} className={`ub-card p-6 space-y-4 ${h.status === 'resolved' ? 'opacity-90 bg-slate-50/70' : ''}`}>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Avatar user={h.author} size="sm" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5 text-[11px] font-semibold">{h.category}</span>
                          {h.urgency === 'Urgent' && h.status === 'open' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 text-[10px] font-bold">
                              <AlertTriangle className="h-3 w-3" /> Urgent
                            </span>
                          )}
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            h.status === 'resolved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {h.status === 'resolved' ? <><CheckCircle2 className="h-3 w-3" /> Resolved</> : 'Open'}
                          </span>
                        </div>
                        <h3 className="mt-2 text-base font-bold text-slate-900">{h.title}</h3>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">{h.description}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span>Posted by <strong className="text-slate-700">{h.author?.name}</strong> · {formatRelativeDate(h.createdAt)}</span>
                          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {h.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleUpvote(h.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                          h.upvoted ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" /> {h.upvoteCount}
                      </button>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => toggleStatus(h)}
                          className="rounded-xl border border-slate-200 bg-white hover:bg-emerald-50 hover:text-emerald-700 px-3 py-1.5 text-xs font-semibold text-slate-700 transition"
                        >
                          {h.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Offers / replies */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                      <MessageCircle className="h-3.5 w-3.5" /> Peer Responses ({h.offers.length})
                    </p>
                    {h.offers.map((o) => (
                      <div key={o.id} className={`rounded-xl border px-3.5 py-2.5 flex items-start gap-2.5 ${o.isHelpful ? 'bg-emerald-50/70 border-emerald-200' : 'bg-slate-50 border-slate-100'}`}>
                        <Avatar user={o.author} size="xs" />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-900">{o.author?.name}</span>
                              <span className="text-[10px] text-slate-400">{formatRelativeDate(o.createdAt)}</span>
                              {o.isHelpful && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                                  <CheckCircle2 className="h-3 w-3" /> Helpful Solution
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleLikeOffer(h.id, o.id)}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border transition ${
                                  o.liked ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                                }`}
                              >
                                <ThumbsUp className="h-3 w-3" /> {o.likeCount ?? 0}
                              </button>
                              {canManage && !o.isHelpful && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkOfferHelpful(h.id, o.id)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition"
                                >
                                  Mark Helpful (+15)
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 mt-0.5">{o.message}</p>
                        </div>
                      </div>
                    ))}
                    {h.status === 'open' && (
                      <div className="flex gap-2 pt-1">
                        <input
                          value={offerDrafts[h.id] || ''}
                          onChange={(e) => setOfferDrafts((p) => ({ ...p, [h.id]: e.target.value }))}
                          placeholder={user ? 'Offer help, share a tip, or coordinate pickup...' : 'Sign in to offer help'}
                          disabled={!user}
                          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleOffer(h.id);
                            }
                          }}
                        />
                        <button
                          type="button"
                          disabled={!user}
                          onClick={() => handleOffer(h.id)}
                          className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 text-xs font-semibold"
                        >
                          Offer Help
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

      {/* Create Help Request Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Post a Campus Help Request"
        subtitle="Describe what you need and where peers can reach you."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Request Title</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Need charger for Dell Latitude in Library" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white">
                {HELP_CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Urgency</label>
              <select value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white">
                <option>Low</option>
                <option>Normal</option>
                <option>Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Campus Location</label>
            <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Hostel Block B / Central Library / Online" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Details</label>
            <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm resize-none" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold">Post Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
