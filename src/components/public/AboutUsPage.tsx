'use client';

import React from 'react';
import {
  ShieldCheck,
  Lock,
  PhoneCall,
  CheckCircle2,
  Share2,
  ExternalLink,
} from 'lucide-react';
import { Language } from '@/types/publicSafety';
import { TRANSLATIONS } from '@/lib/i18n';
import { PublicTab } from './PublicNavbar';

interface AboutUsPageProps {
  language: Language;
  onSelectTab: (tab: PublicTab) => void;
  onOpenAdvancedInvestigation: () => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = ({
  language,
  onSelectTab,
  onOpenAdvancedInvestigation,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 animate-fade-up">
      {/* Intro Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#0F294A] border border-blue-200 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span>{t.tagline}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
          {t.aboutPage.title}
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">{t.aboutPage.subtitle}</p>
      </div>

      {/* Mission & Fairness */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-3">
          <h2 className="text-xl font-bold text-[#0F294A]">{t.aboutPage.missionTitle}</h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            {t.aboutPage.missionText}
          </p>
          <div className="pt-3">
            <button
              onClick={() => onSelectTab('network-simple')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 text-sm font-bold transition cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>{t.awareness.ctaNetwork}</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#0F294A]">{t.aboutPage.fairnessTitle}</h2>
          <ul className="space-y-3">
            {t.aboutPage.fairnessPoints.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Helplines */}
      <div className="bg-blue-50/80 rounded-3xl border border-blue-200 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <PhoneCall className="w-6 h-6 text-[#0F294A] shrink-0 mt-1" />
          <div>
            <h2 className="text-lg font-bold text-[#0F294A]">{t.aboutPage.helplineTitle}</h2>
            <p className="text-sm text-slate-700 mt-1 leading-relaxed">{t.aboutPage.helplineText}</p>
          </div>
        </div>
        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] text-white text-sm font-bold transition shrink-0"
        >
          <span>cybercrime.gov.in</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      {/* Restricted Advanced Investigation Portal Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-[#0F294A]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F294A]">{t.aboutPage.advancedTitle}</h2>
            <p className="text-sm text-slate-600 mt-1">{t.aboutPage.advancedText}</p>
          </div>
        </div>

        <button
          onClick={onOpenAdvancedInvestigation}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition shrink-0 cursor-pointer"
        >
          <Lock className="w-4 h-4 text-teal-300" />
          <span>{t.aboutPage.openAdvancedBtn}</span>
        </button>
      </div>
    </div>
  );
};
