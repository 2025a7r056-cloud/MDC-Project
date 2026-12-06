'use client';

import React from 'react';
import { PhoneCall, ShieldCheck, ExternalLink, Lock } from 'lucide-react';
import { AppMode, Language } from '@/types/publicSafety';
import { TRANSLATIONS } from '@/lib/i18n';
import { PublicTab } from './PublicNavbar';

interface PublicFooterProps {
  language: Language;
  mode: AppMode;
  onSelectTab: (tab: PublicTab) => void;
  onOpenAdvancedInvestigation: () => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({
  language,
  mode,
  onSelectTab,
  onOpenAdvancedInvestigation,
}) => {
  const t = TRANSLATIONS[language];
  const modeStatusText =
    mode === 'demo'
      ? language === 'hi'
        ? 'CrimeGraph AI – जन सुरक्षा संस्करण • डेमो मोड सक्रिय (नमूना डेटा शामिल है)'
        : 'CrimeGraph AI – Public Safety Edition • Demonstration Mode (Includes Simulated Sample Data)'
      : language === 'hi'
      ? 'CrimeGraph AI – जन सुरक्षा संस्करण • लाइव प्रोडक्शन मोड (केवल वास्तविक स्रोत और स्वीकृत रिपोर्ट)'
      : 'CrimeGraph AI – Public Safety Edition • Production Mode (Live Sources & Moderated Reports Only)';

  return (
    <footer className="bg-[#0F294A] text-slate-200 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Emergency Helpline Banner */}
        <div className="rounded-2xl bg-white/10 border border-white/15 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5 text-teal-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{t.footer.emergency}</p>
              <p className="text-xs text-slate-300 mt-1">{modeStatusText}</p>
            </div>
          </div>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0F294A] text-xs font-bold transition shrink-0"
          >
            <span>cybercrime.gov.in</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Links Grid */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pt-2 border-t border-white/10 text-xs text-slate-300">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-teal-300" />
            <span className="font-semibold text-white">{t.brandTitle}</span>
            <span className="text-slate-400">— {t.footer.rights}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button onClick={() => onSelectTab('scamcheck')} className="hover:text-white transition">
              {t.nav.scamcheck}
            </button>
            <button onClick={() => onSelectTab('india-help')} className="hover:text-white transition">
              {language === 'hi' ? '1930 सहायता' : 'India Cyber Help'}
            </button>
            <button onClick={() => onSelectTab('report')} className="hover:text-white transition">
              {t.nav.report}
            </button>
            <button onClick={() => onSelectTab('learning')} className="hover:text-white transition">
              {t.nav.learning}
            </button>
            <button onClick={() => onSelectTab('network-simple')} className="hover:text-white transition">
              {language === 'hi' ? 'पैटर्न कनेक्शन' : 'Pattern Connections'}
            </button>
            <button
              onClick={onOpenAdvancedInvestigation}
              className="inline-flex items-center gap-1 text-teal-300 hover:text-teal-200 transition"
            >
              <Lock className="w-3 h-3" />
              <span>{t.nav.advancedPortal}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
