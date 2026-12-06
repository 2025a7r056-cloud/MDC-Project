'use client';

import React, { useState } from 'react';
import {
  SearchCheck,
  Phone,
  QrCode,
  Globe,
  Mail,
  Wallet,
  ShieldCheck,
  ArrowRight,
  Lock,
  BookOpen,
  Flag,
  Share2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  PhoneCall,
} from 'lucide-react';
import { AppMode, Language, ScamCheckType } from '@/types/publicSafety';
import { TRANSLATIONS } from '@/lib/i18n';
import { PublicTab } from './PublicNavbar';

interface HomePageProps {
  language: Language;
  mode: AppMode;
  onChangeMode: (mode: AppMode) => void;
  onRunScamCheck: (value: string, type: ScamCheckType) => void;
  onSelectTab: (tab: PublicTab) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  language,
  mode,
  onChangeMode,
  onRunScamCheck,
  onSelectTab,
}) => {
  const t = TRANSLATIONS[language];
  const isHi = language === 'hi';
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<ScamCheckType>('auto');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const quickOptions: {
    id: ScamCheckType;
    label: string;
    icon: React.FC<{ className?: string }>;
    sample: string;
  }[] = [
    {
      id: 'phone',
      label: t.hero.quickOptions.phone,
      icon: Phone,
      sample: mode === 'demo' ? '+91 98000 01234' : '1930',
    },
    {
      id: 'upi',
      label: t.hero.quickOptions.upi,
      icon: QrCode,
      sample: mode === 'demo' ? 'fasthelp.kyc@okaxis' : 'support.kyc@okaxis',
    },
    {
      id: 'url',
      label: t.hero.quickOptions.url,
      icon: Globe,
      sample:
        mode === 'demo'
          ? 'http://verify-kyc-rewards-bonus.xyz/login'
          : 'https://cybercrime.gov.in',
    },
    {
      id: 'email',
      label: t.hero.quickOptions.email,
      icon: Mail,
      sample: 'hr-urgent-offer@careers-globalpay-bonus.com',
    },
    {
      id: 'crypto',
      label: t.hero.quickOptions.crypto,
      icon: Wallet,
      sample: '0x9b2f8c44e1190abc00112233445566778899dead',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setErrorMsg(t.hero.inputErrorEmpty);
      return;
    }
    setErrorMsg(null);
    onRunScamCheck(trimmed, selectedType);
  };

  const handleQuickOption = (optionId: ScamCheckType, sample: string) => {
    setSelectedType(optionId);
    setErrorMsg(null);
    if (!query.trim()) {
      setQuery(sample);
    }
  };

  return (
    <div className="space-y-16 pb-10">
      {/* Honest Mode Status Bar (Strict Production vs Demo Separation) */}
      <div
        className={`border-b ${
          mode === 'demo' ? 'bg-orange-50 border-orange-200' : 'bg-blue-50 border-blue-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-xs text-[#0F294A] text-center">
          <div className="flex items-center gap-2">
            <Sparkles className={`w-4 h-4 shrink-0 ${mode === 'demo' ? 'text-orange-600' : 'text-teal-600'}`} />
            <span>
              {mode === 'demo'
                ? isHi
                  ? 'डेमो मोड सक्रिय: नमूना धोखाधड़ी उदाहरणों के साथ परीक्षण किया जा रहा है (वास्तविक पुलिस डेटा नहीं)।'
                  : 'Demonstration Mode Active: Showing simulated sample scam records alongside live URL tools for testing.'
                : isHi
                ? 'लाइव प्रोडक्शन मोड सक्रिय: केवल वास्तविक लाइव वेबसाइट थ्रेट स्रोतों (OpenPhish, URLScan, RDAP, DNS) और स्वीकृत रिपोर्ट का उपयोग हो रहा है।'
                : 'Production Mode Active: Uses only live external threat feeds (OpenPhish, URLScan, RDAP, DNS) & moderated reports — never simulated demo data.'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChangeMode(mode === 'demo' ? 'production' : 'demo')}
            className="px-3 py-1 rounded-full bg-white border border-slate-300 hover:border-[#0F294A] text-[11px] font-bold text-[#0F294A] transition shrink-0 cursor-pointer"
          >
            {mode === 'demo'
              ? isHi
                ? 'लाइव प्रोडक्शन मोड पर लौटें'
                : 'Switch to Production Mode'
              : isHi
              ? 'डेमो उदाहरण आज़माएं'
              : 'Try Demo Scenarios'}
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 animate-fade-up">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg shadow-blue-950/5 p-6 sm:p-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs sm:text-sm font-semibold mb-6">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F294A] leading-tight max-w-3xl mx-auto">
            {t.hero.heading}
          </h1>

          <p className="text-base sm:text-xl text-slate-600 mt-4 max-w-2xl mx-auto leading-relaxed">
            {t.hero.subheading}
          </p>

          {/* Prominent Center Search/Check Box */}
          <form onSubmit={handleSubmit} className="mt-8 max-w-3xl mx-auto">
            <div className="flex flex-col sm:flex-row items-stretch gap-3 p-2.5 rounded-2xl bg-slate-50 border-2 border-slate-200 focus-within:border-[#0F294A] focus-within:bg-white transition shadow-xs">
              <div className="flex items-center gap-3 flex-1 px-3">
                <SearchCheck className="w-6 h-6 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={t.hero.placeholder}
                  aria-label={t.hero.placeholder}
                  className="w-full py-2.5 text-base text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="px-8 py-4 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] text-white text-base font-bold transition shadow-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <span>{t.hero.checkNow}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mt-3 flex items-center justify-center gap-2 text-sm text-red-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </form>

          {/* Five Quick Options */}
          <div className="mt-8">
            <p className="text-xs sm:text-sm font-medium text-slate-500 mb-3">
              {t.hero.tryExample}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {quickOptions.map((opt) => {
                const Icon = opt.icon;
                const active = selectedType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleQuickOption(opt.id, opt.sample)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-blue-50 text-[#0F294A] border-blue-400 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50/50'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-teal-600" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-6 text-xs text-slate-500 flex items-center justify-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-teal-600" />
            <span>{t.tagline}</span>
          </p>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-up">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F294A]">
            {t.howItWorks.title}
          </h2>
          <p className="text-slate-600 mt-2 text-base">{t.howItWorks.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.howItWorks.steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-7 shadow-xs hover:shadow-md transition flex flex-col"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#0F294A] text-white font-bold text-lg flex items-center justify-center mb-5 shadow-xs">
                {idx + 1}
              </div>
              <h3 className="text-lg font-bold text-[#0F294A]">{step.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Common Online Scam Awareness Tips */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-up">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F294A]">
                {t.awareness.title}
              </h2>
              <p className="text-slate-600 mt-2 text-base">{t.awareness.subtitle}</p>
            </div>
            <button
              onClick={() => onSelectTab('learning')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t.awareness.ctaLearning}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.awareness.tips.map((tip, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2.5"
              >
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <h3 className="text-base font-bold text-[#0F294A]">{tip.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{tip.desc}</p>
              </div>
            ))}
          </div>

          {/* Helpful Action Strip */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => onSelectTab('india-help')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition cursor-pointer"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{isHi ? 'आपातकालीन सहायता (1930)' : 'India Cyber Help (1930)'}</span>
              </button>

              <button
                onClick={() => onSelectTab('report')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 text-sm font-bold transition cursor-pointer"
              >
                <Flag className="w-4 h-4" />
                <span>{t.awareness.ctaReport}</span>
              </button>
            </div>

            <button
              onClick={() => onSelectTab('network-simple')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0F294A] border border-blue-200 text-sm font-bold transition cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-teal-600" />
              <span>{t.awareness.ctaNetwork}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
