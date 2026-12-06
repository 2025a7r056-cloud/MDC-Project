'use client';

import React, { useState, useEffect } from 'react';
import { Lock, ArrowLeft, ShieldAlert, Loader2, LogOut, Flag } from 'lucide-react';
import { CitizenReportModeration } from './CitizenReportModeration';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { OverviewDashboard } from '@/components/dashboard/OverviewDashboard';
import { NetworkGraph } from '@/components/graph/NetworkGraph';
import { AIAnalysisModule } from '@/components/ai/AIAnalysisModule';
import { EntityExplorer } from '@/components/entities/EntityExplorer';
import { TransactionAnalysis } from '@/components/analytics/TransactionAnalysis';
import { CaseManagement } from '@/components/cases/CaseManagement';
import { AlertsFindings } from '@/components/analytics/AlertsFindings';
import { DataImportExport } from '@/components/importer/DataImportExport';
import { AuditLogViewer } from '@/components/security/AuditLogViewer';
import { SettingsUserManagement } from '@/components/security/SettingsUserManagement';
import { InvestigationAssistant } from '@/components/ai/InvestigationAssistant';
import { GuidedDemoController } from '@/components/demo/GuidedDemoController';
import { OnboardingTutorial } from '@/components/onboarding/OnboardingTutorial';
import { HelpCenterModal } from '@/components/help/HelpCenterModal';

import {
  INITIAL_ENTITIES,
  INITIAL_RELATIONSHIPS,
  INITIAL_CASES,
  INITIAL_TIMELINE_EVENTS,
  INITIAL_AUDIT_LOGS,
} from '@/data/mockIntelligenceData';
import { Entity, Relationship, Case, TimelineEvent, AuditLogEntry } from '@/types/intelligence';

interface AdvancedInvestigationPortalProps {
  onExitToPublic: () => void;
}

export const AdvancedInvestigationPortal: React.FC<AdvancedInvestigationPortalProps> = ({
  onExitToPublic,
}) => {
  // Authentication State
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticatedUser, setAuthenticatedUser] = useState<{
    username: string;
    role: 'Admin' | 'Lead Investigator' | 'Forensic Analyst' | 'Field Agent';
    displayName: string;
  } | null>(null);
  const [loginUsername, setLoginUsername] = useState('investigator');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Navigation & View State (preserved from original application)
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);
  const [isDemoActive, setIsDemoActive] = useState<boolean>(false);
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(false);

  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [activeCaseId, setActiveCaseId] = useState<string>('CASE-2026-089A');
  const [userRole, setUserRole] = useState<'Admin' | 'Lead Investigator' | 'Forensic Analyst' | 'Field Agent'>('Lead Investigator');
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);

  const [entities, setEntities] = useState<Entity[]>(INITIAL_ENTITIES);
  const [relationships, setRelationships] = useState<Relationship[]>(INITIAL_RELATIONSHIPS);
  const [cases, setCases] = useState<Case[]>(INITIAL_CASES);
  const [timelineEvents] = useState<TimelineEvent[]>(INITIAL_TIMELINE_EVENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  useEffect(() => {
    const token = localStorage.getItem('crimegraph-investigator-token');
    if (!token) {
      setAuthChecking(false);
      return;
    }

    fetch('/api/auth/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok && data.authenticated && data.user) {
          setAuthenticatedUser(data.user);
          setUserRole(data.user.role);
        } else {
          localStorage.removeItem('crimegraph-investigator-token');
        }
      })
      .catch(() => {
        localStorage.removeItem('crimegraph-investigator-token');
      })
      .finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k' && authenticatedUser) {
        e.preventDefault();
        setIsAssistantOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authenticatedUser]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginSubmitting(true);
    setLoginError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setLoginError(data?.error || 'Authentication failed.');
      } else {
        localStorage.setItem('crimegraph-investigator-token', data.token);
        setAuthenticatedUser(data.user);
        setUserRole(data.user.role);
      }
    } catch {
      setLoginError('Unable to reach authentication service.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('crimegraph-investigator-token');
    setAuthenticatedUser(null);
    setLoginPassword('');
  };

  const handleSelectEntity = (id: string | null) => {
    setSelectedEntityId(id);
    if (id) {
      const newAudit: AuditLogEntry = {
        id: `AUD-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString(),
        user: authenticatedUser?.displayName || 'Authorized Investigator',
        userRole: userRole as any,
        action: 'VIEW_DOSSIER',
        targetId: id,
        details: `Inspected target dossier for entity ${id}`,
        classificationLevel: 'RESTRICTED // DEMO',
        ipHash: 'e3b0c44298fc1c149afbf4c8996fb924',
      };
      setAuditLogs((prev) => [newAudit, ...prev]);
    }
  };

  const handleNavigateToGraph = (entityId?: string) => {
    if (entityId) setSelectedEntityId(entityId);
    setCurrentTab('network');
  };

  const handleCreateCase = (newCase: Case) => {
    setCases((prev) => [newCase, ...prev]);
    setActiveCaseId(newCase.id);
  };

  const handleUpdateCase = (updatedCase: Case) => {
    setCases((prev) => prev.map((c) => (c.id === updatedCase.id ? updatedCase : c)));
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0F294A]" />
      </div>
    );
  }

  // Restricted Login Screen if not authenticated
  if (!authenticatedUser) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-8 space-y-6">
          <button
            onClick={onExitToPublic}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F294A] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Public Safety Edition</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0F294A] text-white flex items-center justify-center">
              <Lock className="w-5 h-5 text-teal-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F294A]">Advanced Investigation</h1>
              <p className="text-xs text-slate-500">Restricted to authorized investigators & analysts</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Username</label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:border-[#0F294A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Passcode</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter investigator passcode"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:border-[#0F294A] focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginSubmitting}
              className="w-full py-3 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] text-white text-sm font-bold transition cursor-pointer"
            >
              {loginSubmitting ? 'Verifying...' : 'Sign In to Advanced Investigation'}
            </button>
          </form>

          <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-slate-700 space-y-1">
            <div className="font-bold text-[#0F294A]">Demo Investigator Credentials (Synthetic Workspace)</div>
            <div>
              Username: <code className="font-mono font-bold">investigator</code> • Passcode:{' '}
              <code className="font-mono font-bold">CrimeGraph@2026</code>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stats = {
    entityCount: entities.length,
    relationCount: relationships.length,
    alertCount: 5,
    activeCasesCount: cases.filter((c) => c.status === 'active_investigation' || c.status === 'open').length,
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-[#080706] text-slate-900 dark:text-[#f4ede1]">
      {/* Public Safety Return Bar */}
      <div className="bg-[#0F294A] text-white px-4 py-2 text-xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onExitToPublic}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-semibold transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Safety Edition</span>
          </button>
          <span className="hidden sm:inline text-teal-200">
            Advanced Investigation ({authenticatedUser.displayName} • {userRole})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              setCurrentTab(currentTab === 'citizen-moderation' ? 'dashboard' : 'citizen-moderation')
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
              currentTab === 'citizen-moderation'
                ? 'bg-teal-500 text-[#0F294A]'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>
              {currentTab === 'citizen-moderation' ? 'Back to Graph Suite' : 'Moderate Citizen Reports'}
            </span>
          </button>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-100 font-semibold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        userRole={userRole}
        onRoleChange={setUserRole}
        entities={entities}
        cases={cases}
        onSelectEntity={handleSelectEntity}
        onSelectCase={(id) => {
          setActiveCaseId(id);
          setCurrentTab('cases');
        }}
        activeCaseId={activeCaseId}
        isBackendConnected={isBackendConnected}
        onStartDemo={() => setIsDemoActive(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      <div className="flex flex-1 relative overflow-hidden">
        <Sidebar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          onOpenAssistant={() => setIsAssistantOpen(true)}
          stats={stats}
        />

        <main className="flex-1 overflow-y-auto tactical-bg h-[calc(100vh-6.25rem)]">
          {currentTab === 'citizen-moderation' && <CitizenReportModeration />}
          {currentTab === 'dashboard' && (
            <OverviewDashboard
              entities={entities}
              relationships={relationships}
              cases={cases}
              timelineEvents={timelineEvents}
              onNavigate={setCurrentTab}
              onSelectEntity={handleSelectEntity}
              onSelectCase={(id) => {
                setActiveCaseId(id);
                setCurrentTab('cases');
              }}
              onStartDemo={() => setIsDemoActive(true)}
              onStartPresentationMode={() => {
                setIsDemoActive(true);
                setIsPresentationMode(true);
              }}
            />
          )}

          {currentTab === 'network' && (
            <NetworkGraph
              entities={entities}
              relationships={relationships}
              selectedEntityId={selectedEntityId}
              onSelectEntity={handleSelectEntity}
            />
          )}

          {currentTab === 'ai' && (
            <AIAnalysisModule
              entities={entities}
              relationships={relationships}
              onSelectEntity={handleSelectEntity}
              onNavigateToGraph={handleNavigateToGraph}
            />
          )}

          {currentTab === 'entities' && (
            <EntityExplorer
              entities={entities}
              relationships={relationships}
              cases={cases}
              selectedEntityId={selectedEntityId}
              onSelectEntity={handleSelectEntity}
              onNavigateToGraph={handleNavigateToGraph}
            />
          )}

          {currentTab === 'transactions' && (
            <TransactionAnalysis
              entities={entities}
              relationships={relationships}
              onSelectEntity={handleSelectEntity}
              onNavigateToGraph={handleNavigateToGraph}
            />
          )}

          {currentTab === 'cases' && (
            <CaseManagement
              cases={cases}
              entities={entities}
              timelineEvents={timelineEvents}
              onSelectEntity={handleSelectEntity}
              onNavigateToGraph={handleNavigateToGraph}
              onCreateCase={handleCreateCase}
              onUpdateCase={handleUpdateCase}
            />
          )}

          {currentTab === 'alerts' && (
            <AlertsFindings
              entities={entities}
              relationships={relationships}
              onSelectEntity={handleSelectEntity}
              onNavigateToGraph={handleNavigateToGraph}
            />
          )}

          {currentTab === 'import-export' && (
            <DataImportExport
              entities={entities}
              relationships={relationships}
              onImportEntities={(ne) => setEntities((p) => [...p, ...ne])}
              onImportRelationships={(nr) => setRelationships((p) => [...p, ...nr])}
            />
          )}

          {currentTab === 'audit' && <AuditLogViewer logs={auditLogs} />}

          {currentTab === 'settings' && (
            <SettingsUserManagement
              currentRole={userRole}
              onRoleChange={setUserRole}
              isBackendConnected={isBackendConnected}
              onToggleDemoMode={() => setIsBackendConnected(!isBackendConnected)}
            />
          )}
        </main>
      </div>

      <InvestigationAssistant
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        entities={entities}
        relationships={relationships}
        cases={cases}
        onSelectEntity={handleSelectEntity}
        onNavigateToGraph={handleNavigateToGraph}
      />

      <GuidedDemoController
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onSelectEntity={handleSelectEntity}
        onSelectCase={(id) => {
          setActiveCaseId(id);
          setCurrentTab('cases');
        }}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        entities={entities}
        relationships={relationships}
        cases={cases}
        isDemoActive={isDemoActive}
        onCloseDemo={() => setIsDemoActive(false)}
        isPresentationMode={isPresentationMode}
        onTogglePresentationMode={() => setIsPresentationMode(!isPresentationMode)}
      />

      <OnboardingTutorial
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
        onNavigateTab={setCurrentTab}
      />

      <HelpCenterModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onLaunchTutorial={() => {
          setIsHelpOpen(false);
          setIsTutorialOpen(true);
        }}
        onNavigateTab={setCurrentTab}
      />
    </div>
  );
};
