'use client';

import React, { useEffect, useState } from 'react';
import { PublicNavbar, PublicTab } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { HomePage } from '@/components/public/HomePage';
import { ScamCheckAI } from '@/components/public/ScamCheckAI';
import { ReportScamPage } from '@/components/public/ReportScamPage';
import { SafetyLearningCentre } from '@/components/public/SafetyLearningCentre';
import { AskCrimeGraphAI } from '@/components/public/AskCrimeGraphAI';
import { AboutUsPage } from '@/components/public/AboutUsPage';
import { SimpleNetworkView } from '@/components/public/SimpleNetworkView';
import { AdvancedInvestigationPortal } from '@/components/advanced/AdvancedInvestigationPortal';
import { Language, ScamCheckType } from '@/types/publicSafety';

export default function CrimeGraphPublicSafetyApp() {
  const [currentTab, setCurrentTab] = useState<PublicTab>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [advancedMode, setAdvancedMode] = useState<boolean>(false);

  // Pre-filled ScamCheck state when launching from Homepage hero
  const [scamCheckSeed, setScamCheckSeed] = useState<{
    query: string;
    type: ScamCheckType;
    nonce: number;
  }>({ query: '', type: 'auto', nonce: 0 });

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('crimegraph-public-lang');
      if (savedLang === 'en' || savedLang === 'hi') {
        setLanguage(savedLang);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleChangeLanguage = (lang: Language) => {
    setLanguage(lang);
    try {
      localStorage.setItem('crimegraph-public-lang', lang);
    } catch {
      // Ignore storage access errors
    }
  };

  const handleSelectTab = (tab: PublicTab) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunScamCheckFromHome = (value: string, type: ScamCheckType) => {
    setScamCheckSeed({ query: value, type, nonce: Date.now() });
    setCurrentTab('scamcheck');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Restricted Advanced Investigation Mode (preserves full existing analytics workspace behind auth)
  if (advancedMode) {
    return (
      <AdvancedInvestigationPortal
        onExitToPublic={() => {
          setAdvancedMode(false);
          // Ensure clean public light mode is restored if toggled inside advanced mode
          document.documentElement.classList.remove('dark');
          document.documentElement.classList.add('light');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <PublicNavbar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        onOpenAdvancedInvestigation={() => setAdvancedMode(true)}
      />

      <main className="flex-1">
        {currentTab === 'home' && (
          <HomePage
            language={language}
            onRunScamCheck={handleRunScamCheckFromHome}
            onSelectTab={handleSelectTab}
          />
        )}

        {currentTab === 'scamcheck' && (
          <ScamCheckAI
            key={scamCheckSeed.nonce}
            language={language}
            initialQuery={scamCheckSeed.query}
            initialType={scamCheckSeed.type}
            onOpenAdvancedInvestigation={() => setAdvancedMode(true)}
          />
        )}

        {currentTab === 'report' && <ReportScamPage language={language} />}

        {currentTab === 'learning' && <SafetyLearningCentre language={language} />}

        {currentTab === 'ask-ai' && <AskCrimeGraphAI language={language} />}

        {currentTab === 'about' && (
          <AboutUsPage
            language={language}
            onSelectTab={handleSelectTab}
            onOpenAdvancedInvestigation={() => setAdvancedMode(true)}
          />
        )}

        {currentTab === 'network-simple' && (
          <SimpleNetworkView
            language={language}
            onOpenAdvancedInvestigation={() => setAdvancedMode(true)}
          />
        )}
      </main>

      <PublicFooter
        language={language}
        onSelectTab={handleSelectTab}
        onOpenAdvancedInvestigation={() => setAdvancedMode(true)}
      />
    </div>
  );
}
