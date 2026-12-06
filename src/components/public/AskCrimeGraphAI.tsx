'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  PhoneCall,
  AlertCircle,
  Loader2,
  ShieldCheck,
  User,
  ExternalLink,
} from 'lucide-react';
import { AssistantMessage, Language } from '@/types/publicSafety';
import { TRANSLATIONS } from '@/lib/i18n';

interface AskCrimeGraphAIProps {
  language: Language;
}

export const AskCrimeGraphAI: React.FC<AskCrimeGraphAIProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        language === 'hi'
          ? 'नमस्ते! मैं Ask CrimeGraph AI हूँ। आप नीचे दिए किसी भी सामान्य सवाल पर क्लिक कर सकते हैं या सरल हिंदी या अंग्रेज़ी में अपना सवाल पूछ सकते हैं।'
          : 'Hello! I am Ask CrimeGraph AI. Tap any common question below or ask me anything about online scams in plain English or Hindi.',
      timestamp: new Date().toISOString(),
      disclaimer: t.assistantPage.disclaimer,
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            ...prev[0],
            content:
              language === 'hi'
                ? 'नमस्ते! मैं Ask CrimeGraph AI हूँ। आप नीचे दिए किसी भी सामान्य सवाल पर क्लिक कर सकते हैं या सरल हिंदी या अंग्रेज़ी में अपना सवाल पूछ सकते हैं।'
                : 'Hello! I am Ask CrimeGraph AI. Tap any common question below or ask me anything about online scams in plain English or Hindi.',
            disclaimer: t.assistantPage.disclaimer,
          },
        ];
      }
      return prev;
    });
  }, [language, t.assistantPage.disclaimer]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const askQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || loading) return;

    const userMsg: AssistantMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: clean, language }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: data?.error || 'Could not answer right now. Please try again.',
            timestamp: new Date().toISOString(),
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: 'assistant',
            content: data.answer,
            steps: Array.isArray(data.steps) ? data.steps : [],
            officialLinks: Array.isArray(data.officialLinks) ? data.officialLinks : [],
            emergencyNote: data.emergencyNote,
            disclaimer: data.disclaimer,
            source: data.source,
            timestamp: data.timestamp || new Date().toISOString(),
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `net-${Date.now()}`,
          role: 'assistant',
          content: 'Connection issue while getting guidance. Please try again.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-up">
      {/* Emergency Banner */}
      <div className="rounded-2xl bg-red-50 border border-red-200 p-4 sm:p-5 flex items-start gap-3.5">
        <PhoneCall className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
        <div>
          <h2 className="text-sm sm:text-base font-bold text-red-900">
            {t.assistantPage.emergencyBannerTitle}
          </h2>
          <p className="text-xs sm:text-sm text-red-800 mt-1">
            {t.assistantPage.emergencyBannerBody}
          </p>
        </div>
      </div>

      {/* Main Chat Window */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 bg-[#0F294A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center">
              <Bot className="w-6 h-6 text-teal-300" />
            </div>
            <div>
              <h1 className="text-lg font-bold">{t.assistantPage.title}</h1>
              <p className="text-xs text-slate-300">{t.assistantPage.subtitle}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-teal-200 self-start sm:self-center">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>English / हिन्दी</span>
          </span>
        </div>

        {/* Starter Suggestions */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            {t.assistantPage.suggestedTitle}
          </p>
          <div className="flex flex-wrap gap-2">
            {t.assistantPage.suggestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => askQuestion(q)}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 text-[#0F294A] border border-slate-200 hover:border-blue-300 text-xs font-medium transition text-left cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat History */}
        <div className="p-6 space-y-5 max-h-[460px] overflow-y-auto bg-white">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-teal-700" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-4 text-sm sm:text-base leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#0F294A] text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 space-y-3'
                }`}
              >
                <p>{msg.content}</p>

                {msg.steps && msg.steps.length > 0 && (
                  <ol className="space-y-1.5 list-decimal pl-5 text-sm text-slate-800">
                    {msg.steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                )}

                {msg.officialLinks && msg.officialLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.officialLinks.map((lnk, idx) => (
                      <a
                        key={idx}
                        href={lnk.url}
                        target={lnk.url.startsWith('http') ? '_blank' : undefined}
                        rel={lnk.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-blue-200 hover:border-[#0F294A] text-xs font-semibold text-[#0F294A] transition"
                      >
                        <span>{lnk.label}</span>
                        {lnk.url.startsWith('http') && <ExternalLink className="w-3 h-3 text-teal-600" />}
                      </a>
                    ))}
                  </div>
                )}

                {msg.emergencyNote && (
                  <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-xs sm:text-sm font-semibold text-orange-950 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                    <span>{msg.emergencyNote}</span>
                  </div>
                )}

                {msg.disclaimer && (
                  <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                    {msg.disclaimer}
                  </p>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4 text-[#0F294A]" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
              <span>{t.assistantPage.thinking}</span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(input);
          }}
          className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.assistantPage.inputPlaceholder}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-[#0F294A] focus:outline-none text-sm sm:text-base"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-6 py-3 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] disabled:opacity-50 text-white font-bold text-sm sm:text-base transition flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{t.assistantPage.sendBtn}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
