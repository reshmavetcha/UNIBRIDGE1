import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Send,
  Sparkles,
  Trash2,
  ArrowUpRight,
  Database,
  Loader2,
  Compass,
  Users,
  GraduationCap,
} from 'lucide-react';
import { api } from '../lib/api';
import type { UniBuddyMessage } from '../lib/types';
import { useAuth } from '../context/AuthContext';

const SUGGESTED_PROMPTS = [
  'Who can teach me UI/UX Design or Machine Learning?',
  'Find teammates for an AI sustainability hackathon',
  'Which internships or workshops match my skills?',
  'What skills should I learn next based on open projects?',
  'Recommend a senior mentor for placement prep',
  'How do Help Credits work on UniBridge?',
];

function renderFormattedText(text: string) {
  return text.split('\n').map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={idx} className="h-2" />;
    const isBullet = trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ');
    const clean = isBullet ? trimmed.replace(/^[•\-*]\s*/, '') : line;
    const parts = clean.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
    const rendered = parts.map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={pIdx} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={pIdx} className="px-1.5 py-0.5 rounded bg-slate-100 text-blue-700 text-[12px] font-mono">
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return <em key={pIdx} className="italic">{part.slice(1, -1)}</em>;
      }
      return <React.Fragment key={pIdx}>{part}</React.Fragment>;
    });
    if (isBullet) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1">
          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
          <p className="leading-relaxed">{rendered}</p>
        </div>
      );
    }
    return <p key={idx} className="leading-relaxed">{rendered}</p>;
  });
}

export const UniBuddyPage: React.FC = () => {
  const { user, notify } = useAuth();
  const [status, setStatus] = useState<{ geminiConfigured: boolean; mode: string; model: string } | null>(null);
  const [messages, setMessages] = useState<UniBuddyMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const loadInitial = useCallback(async () => {
    try {
      const st = await api<{ geminiConfigured: boolean; mode: string; model: string }>('/api/unibuddy/status');
      setStatus(st);
    } catch {
      // ignore
    }
    if (user) {
      try {
        const res = await api<{ history: UniBuddyMessage[] }>('/api/unibuddy/history');
        if (res.history.length > 0) {
          setMessages(res.history);
          return;
        }
      } catch {
        // ignore
      }
    }
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Hey ${user?.name?.split(' ')[0] || 'there'}! I’m **UniBuddy**, your contextual AI assistant inside UniBridge.\n\nI’m connected directly to live campus profiles, open projects, opportunities, and mentors — so ask me anything like who can teach a skill, how to build a hackathon team, or what to learn next!`,
        recommendations: [],
        createdAt: new Date().toISOString(),
      },
    ]);
  }, [user]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;
    if (!textOverride) setInput('');

    const optimisticUser: UniBuddyMessage = {
      id: `local_${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setSending(true);
    try {
      const res = await api<{
        reply: string;
        mode: 'gemini' | 'local_db';
        model: string;
        recommendations: UniBuddyMessage['recommendations'];
      }>('/api/unibuddy/chat', {
        method: 'POST',
        body: JSON.stringify({ message: content }),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `bot_${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          mode: res.mode,
          model: res.model,
          recommendations: res.recommendations || [],
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to reach UniBuddy AI', 'error');
    } finally {
      setSending(false);
    }
  };

  const clearHistory = async () => {
    if (user) {
      await api('/api/unibuddy/history', { method: 'DELETE' }).catch(() => {});
    }
    setMessages([
      {
        id: `welcome_${Date.now()}`,
        role: 'assistant',
        content: `Chat cleared! Ask me about teammates, SkillSwap teachers, opportunities, mentors, or Help Credits.`,
        createdAt: new Date().toISOString(),
      },
    ]);
    notify('UniBuddy conversation cleared.', 'info');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto h-[calc(100vh-4rem)] flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/20">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0E1733] flex items-center gap-2">
              UniBuddy AI
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                status?.geminiConfigured
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}>
                <Database className="h-3 w-3" />
                {status?.geminiConfigured ? 'Gemini API Live' : 'DB-Grounded Engine'}
              </span>
            </h1>
            <p className="text-xs text-slate-500">
              {status?.geminiConfigured
                ? `Powered server-side by ${status.model} + live UniBridge DB context`
                : 'Live recommendations grounded in UniBridge DB (add GEMINI_API_KEY in backend/.env for full Gemini replies)'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={clearHistory}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold text-slate-600 transition"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear Chat
        </button>
      </div>

      {/* Chat Card */}
      <div className="flex-1 min-h-0 ub-card flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[90%] sm:max-w-[80%] space-y-2.5 ${m.role === 'user' ? 'items-end flex flex-col' : ''}`}>
                <div
                  className={`rounded-2xl px-4 py-3 text-sm ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-sm shadow-sm'
                      : 'bg-slate-50 border border-slate-200/80 text-slate-700 rounded-bl-sm space-y-1.5'
                  }`}
                >
                  {m.role === 'user' ? m.content : renderFormattedText(m.content)}
                </div>

                {/* Live DB Recommendation Cards */}
                {m.recommendations && m.recommendations.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 w-full">
                    {m.recommendations.map((rec, idx) => {
                      const Icon =
                        rec.type === 'opportunity'
                          ? Compass
                          : rec.type === 'mentor'
                          ? GraduationCap
                          : Users;
                      return (
                        <Link
                          key={`${m.id}_rec_${idx}`}
                          to={rec.link}
                          className="group bg-white rounded-xl border border-slate-200 hover:border-blue-300 p-3 transition flex items-start gap-2.5 shadow-sm"
                        >
                          <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600">
                                {rec.title}
                              </p>
                              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            </div>
                            <p className="text-[11px] text-slate-500 truncate">{rec.subtitle}</p>
                            <div className="mt-1.5 flex items-center justify-between gap-2">
                              <span className="text-[10px] text-slate-600 truncate">{rec.meta}</span>
                              <span className="shrink-0 px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[10px] font-bold">
                                {rec.badge}
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {m.role === 'assistant' && m.model && (
                  <p className="text-[10px] text-slate-400 pl-1">
                    {m.mode === 'gemini' ? `Generated via ${m.model} + live DB` : `Grounded via ${m.model}`}
                  </p>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 text-xs text-slate-500 inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                Searching live UniBridge records & crafting recommendations…
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Prompt Suggestions + Input */}
        <div className="border-t border-slate-200 bg-white p-3 sm:p-4 space-y-3 shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <Sparkles className="h-3.5 w-3.5 text-violet-500 shrink-0" />
            {SUGGESTED_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(p)}
                className="shrink-0 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-[11px] font-medium text-slate-700 transition border border-transparent hover:border-blue-200"
              >
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask UniBuddy for teammates, skill teachers, internships, or roadmap advice…"
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-4 py-3 rounded-xl ub-btn-primary text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
