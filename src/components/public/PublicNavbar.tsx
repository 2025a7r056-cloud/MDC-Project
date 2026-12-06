'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  Home,
  SearchCheck,
  Flag,
  BookOpen,
  MessageCircle,
  Info,
  Lock,
  Languages,
  Menu,
  X,
  PhoneCall,
} from 'lucide-react';
import { AppMode, Language } from '@/types/publicSafety';
import { TRANSLATIONS } from '@/lib/i18n';

export type PublicTab =
  | 'home'
  | 'scamcheck'
  | 'india-help'
  | 'report'
  | 'learning'
  | 'ask-ai'
  | 'about'
  | 'network-simple';

interface PublicNavbarProps {
  currentTab: PublicTab;
  onSelectTab: (tab: PublicTab) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  mode: AppMode;
  onChangeMode: (mode: AppMode) => void;
  onOpenAdvancedInvestigation: () => void;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = ({
  currentTab,
  onSelectTab,
  language,
  onChangeLanguage,
  mode,
  onChangeMode,
  onOpenAdvancedInvestigation,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = TRANSLATIONS[language];

  const navItems: { id: PublicTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'scamcheck', label: t.nav.scamcheck, icon: SearchCheck },
    { id: 'india-help', label: language === 'hi' ? '1930 सहायता' : 'India Help', icon: PhoneCall },
    { id: 'report', label: t.nav.report, icon: Flag },
    { id: 'learning', label: t.nav.learning, icon: BookOpen },
    { id: 'ask-ai', label: t.nav.askAi, icon: MessageCircle },
    { id: 'about', label: t.nav.about, icon: Info },
  ];

  const handleSelect = (tab: PublicTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 text-left group focus:outline-none shrink-0"
        >
          <div className="w-10 h-10 rounded-xl bg-[#0F294A] text-white flex items-center justify-center shadow-sm group-hover:bg-[#163B6B] transition">
            <ShieldCheck className="w-6 h-6 text-teal-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-[#0F294A]">
                {t.brandTitle}
              </span>
              <span
                className={`hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                  mode === 'demo'
                    ? 'bg-orange-50 text-orange-800 border-orange-300'
                    : 'bg-teal-50 text-teal-800 border-teal-200'
                }`}
              >
                {mode === 'demo'
                  ? language === 'hi'
                    ? 'डेमो मोड'
                    : 'Demo Mode'
                  : language === 'hi'
                  ? 'प्रोडक्शन मोड'
                  : 'Production Mode'}
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              {t.brandSubtitle}
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#0F294A] text-white shadow-sm'
                    : item.id === 'india-help'
                    ? 'text-red-700 hover:bg-red-50'
                    : 'text-slate-600 hover:text-[#0F294A] hover:bg-blue-50/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2">
          {/* Production / Demo Toggle */}
          <div className="hidden sm:inline-flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
            <button
              onClick={() => onChangeMode('production')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                mode === 'production'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Use real configured sources only"
            >
              {language === 'hi' ? 'प्रोडक्शन' : 'Production'}
            </button>
            <button
              onClick={() => onChangeMode('demo')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                mode === 'demo'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Use simulated demo dataset for sample testing"
            >
              {language === 'hi' ? 'डेमो' : 'Demo'}
            </button>
          </div>

          {/* Language Switcher */}
          <div className="inline-flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
            <Languages className="w-3.5 h-3.5 text-slate-500 ml-1 mr-1 hidden sm:block" />
            <button
              onClick={() => onChangeLanguage('en')}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-[#0F294A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              aria-label="Switch to English"
            >
              EN
            </button>
            <button
              onClick={() => onChangeLanguage('hi')}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                language === 'hi'
                  ? 'bg-white text-[#0F294A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              aria-label="Switch to Hindi"
            >
              हिन्दी
            </button>
          </div>

          {/* Investigator Portal Gate */}
          <button
            onClick={onOpenAdvancedInvestigation}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition cursor-pointer"
            title={t.nav.advancedPortal}
          >
            <Lock className="w-3.5 h-3.5 text-[#0F294A]" />
            <span className="hidden md:inline">{t.nav.advancedPortal}</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2 animate-fade-up">
          {/* Mobile Mode Toggle */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-slate-600">
              {language === 'hi' ? 'डेटा मोड:' : 'Data Mode:'}
            </span>
            <div className="inline-flex bg-slate-200 rounded-lg p-0.5">
              <button
                onClick={() => onChangeMode('production')}
                className={`px-3 py-1 rounded-md text-xs font-bold ${
                  mode === 'production' ? 'bg-teal-600 text-white' : 'text-slate-700'
                }`}
              >
                {language === 'hi' ? 'प्रोडक्शन' : 'Production'}
              </button>
              <button
                onClick={() => onChangeMode('demo')}
                className={`px-3 py-1 rounded-md text-xs font-bold ${
                  mode === 'demo' ? 'bg-orange-600 text-white' : 'text-slate-700'
                }`}
              >
                Demo
              </button>
            </div>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  active
                    ? 'bg-[#0F294A] text-white'
                    : item.id === 'india-help'
                    ? 'text-red-700 bg-red-50/70'
                    : 'text-slate-700 hover:bg-blue-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAdvancedInvestigation();
            }}
            className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200"
          >
            <Lock className="w-4 h-4 text-[#0F294A]" />
            <span>{t.nav.advancedPortal}</span>
          </button>
        </div>
      )}
    </header>
  );
};
