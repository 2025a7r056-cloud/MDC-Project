'use client';

import React, { useState } from 'react';
import {
  Users,
  Share2,
  Briefcase,
  AlertTriangle,
  Activity,
  ShieldAlert,
  TrendingUp,
  BrainCircuit,
  FileUp,
  ArrowRight,
  Play,
  Award,
  HelpCircle,
  X,
  Sparkles,
  ExternalLink,
  CircleDollarSign,
  Bot,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Entity, Relationship, Case, TimelineEvent } from '@/types/intelligence';
import { useTheme } from '@/lib/themeContext';

interface OverviewDashboardProps {
  entities: Entity[];
  relationships: Relationship[];
  cases: Case[];
  timelineEvents: TimelineEvent[];
  onNavigate: (tab: string) => void;
  onSelectEntity: (id: string) => void;
  onSelectCase: (id: string) => void;
  onOpenAssistant?: () => void;
  onStartDemo?: () => void;
  onStartPresentationMode?: () => void;
  onLaunchTutorial?: () => void;
}

interface KpiDetail {
  id: string;
  name: string;
  value: string | number;
  badge: string;
  measures: string;
  formula: string;
  calculation: string;
  investigativeImportance: string;
  targetTab: string;
  targetTabLabel: string;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  entities,
  relationships,
  cases,
  timelineEvents,
  onNavigate,
  onSelectEntity,
  onSelectCase,
  onOpenAssistant,
  onStartDemo,
  onStartPresentationMode,
  onLaunchTutorial,
}) => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const [inspectedKpi, setInspectedKpi] = useState<KpiDetail | null>(null);

  // Compute Key Metrics
  const totalEntities = entities.length;
  const totalRelationships = relationships.length;
  const activeCases = cases.filter((c) => c.status === 'active_investigation' || c.status === 'open');
  const flaggedTransactions = relationships.filter(
    (r) => r.type === 'financial_flow' && (r.amountUSD || 0) > 1000000
  );
  const highRiskEntities = entities.filter(
    (e) => e.riskLevel === 'critical' || e.riskLevel === 'high'
  );
  const networkDensity =
    totalEntities > 1
      ? ((2 * totalRelationships) / (totalEntities * (totalEntities - 1))).toFixed(3)
      : '0.000';

  // Entity Type Distribution Data for Chart
  const typeCounts: Record<string, number> = {};
  entities.forEach((e) => {
    typeCounts[e.type] = (typeCounts[e.type] || 0) + 1;
  });
  const entityTypeData = Object.entries(typeCounts).map(([type, count]) => ({
    name: type.replace('_', ' ').toUpperCase(),
    value: count,
  }));

  // Synthetic Network Activity Over Time Data
  const activityData = [
    { month: 'May', transactions: 12, intercepts: 8, entitiesDetected: 4 },
    { month: 'Jun', transactions: 18, intercepts: 14, entitiesDetected: 6 },
    { month: 'Jul', transactions: 24, intercepts: 21, entitiesDetected: 7 },
    { month: 'Aug', transactions: 31, intercepts: 29, entitiesDetected: 11 },
    { month: 'Sep', transactions: 45, intercepts: 38, entitiesDetected: 15 },
    { month: 'Oct', transactions: 62, intercepts: 54, entitiesDetected: 18 },
  ];

  const TYPE_COLORS: Record<string, string> = {
    PERSON: isDark ? '#dfd5bf' : '#0284c7',
    CORPORATION: isDark ? '#c5b497' : '#4f46e5',
    CRYPTO_WALLET: isDark ? '#d4af37' : '#d97706',
    BURNER_PHONE: isDark ? '#c27d78' : '#e11d48',
    BANK_ACCOUNT: isDark ? '#7a9a83' : '#059669',
    LOCATION: isDark ? '#9e8e78' : '#7c3aed',
    VESSEL: isDark ? '#8a9ea7' : '#0d9488',
  };

  const chartTooltipStyle = {
    backgroundColor: isDark ? '#14120f' : '#ffffff',
    borderColor: isDark ? '#2e2820' : '#e2e8f0',
    borderRadius: '8px',
    fontSize: '11px',
    color: isDark ? '#f4ede1' : '#0f172a',
    boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 16px rgba(0,0,0,0.08)',
  };

  const axisStroke = isDark ? '#736b5d' : '#94a3b8';

  // Plain-English explanations for each metric
  const kpiDetails: Record<string, KpiDetail> = {
    entities: {
      id: 'entities',
      name: 'People & Entities',
      value: totalEntities,
      badge: `${totalEntities} Tracked`,
      measures: 'People, companies, bank accounts, and wallets included in the current dataset.',
      formula: 'Total entities',
      calculation: `${totalEntities} entities across the network.`,
      investigativeImportance: 'Gives you a single view of every person, company, and account involved.',
      targetTab: 'entities',
      targetTabLabel: 'View All Entities',
    },
    relationships: {
      id: 'relationships',
      name: 'Connections',
      value: totalRelationships,
      badge: `${totalRelationships} Links`,
      measures: 'Recorded links between entities, such as money transfers, ownership, or calls.',
      formula: 'Total links',
      calculation: `${totalRelationships} verified links.`,
      investigativeImportance: 'Shows how seemingly separate people and companies are connected.',
      targetTab: 'network',
      targetTabLabel: 'Open Network Graph',
    },
    transactions: {
      id: 'transactions',
      name: 'Flagged Transfers',
      value: flaggedTransactions.length,
      badge: `${flaggedTransactions.length} Flagged`,
      measures: 'Large or unusual money transfers over $1,000,000 that require review.',
      formula: 'Transfers > $1M',
      calculation: `${flaggedTransactions.length} high-value transfers detected.`,
      investigativeImportance: 'Highlights where large sums of money are moving so you can trace the source.',
      targetTab: 'transactions',
      targetTabLabel: 'Trace Transactions',
    },
    high_risk: {
      id: 'high_risk',
      name: 'High Risk',
      value: highRiskEntities.length,
      badge: `${highRiskEntities.length} Priority`,
      measures: 'People and accounts with the highest risk scores based on activity and links.',
      formula: 'High or Critical Risk',
      calculation: `${highRiskEntities.length} priority items.`,
      investigativeImportance: 'Helps you focus on the most important leads first.',
      targetTab: 'alerts',
      targetTabLabel: 'Review Alerts',
    },
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* 1. Clean Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-[#2f2a23] bg-gradient-to-r from-slate-50 via-sky-50/20 to-slate-50 dark:from-[#110f0d] dark:via-[#161411] dark:to-[#110f0d] p-6 sm:p-7 shadow-xs transition-colors duration-200">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 relative z-10">
          <div className="max-w-2xl space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#f4ede1] tracking-tight">
              Understand Connections. Trace Transactions. Spot Patterns.
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b8ad99]">
              Explore relationships, follow money flows, and review key alerts in one simple workspace.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('network')}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-[#dfd5bf] dark:text-[#080706] hover:dark:bg-[#e8dec8] font-semibold text-xs transition flex items-center gap-2 shadow-sm"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Explore Network</span>
            </button>

            {onStartDemo && (
              <button
                onClick={onStartDemo}
                className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#1a1714] hover:bg-slate-50 dark:hover:bg-[#231f1a] border border-slate-300 dark:border-[#383127] text-slate-800 dark:text-[#dfd5bf] font-medium text-xs transition flex items-center gap-1.5 shadow-xs"
              >
                <Play className="w-3.5 h-3.5 text-emerald-600 dark:text-[#dfd5bf]" />
                <span>Guided Tour</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div
          onClick={() => onNavigate('network')}
          className="group p-4 rounded-xl glass-panel glass-panel-hover cursor-pointer border border-slate-200 dark:border-[#2f2a23] space-y-2 transition shadow-xs"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-sky-100 dark:bg-[#1f1b16] border border-sky-300 dark:border-[#42392e] flex items-center justify-center text-sky-700 dark:text-[#dfd5bf]">
              <Share2 className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-[#dfd5bf] group-hover:translate-x-0.5 transition" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f4ede1]">Network Graph</h3>
            <p className="text-xs text-slate-500 dark:text-[#8f8270] mt-0.5">See how people and accounts connect.</p>
          </div>
        </div>

        <div
          onClick={() => onNavigate('transactions')}
          className="group p-4 rounded-xl glass-panel glass-panel-hover cursor-pointer border border-slate-200 dark:border-[#2f2a23] space-y-2 transition shadow-xs"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-[#201c14] border border-amber-300 dark:border-[#473b22] flex items-center justify-center text-amber-700 dark:text-[#d4af37]">
              <CircleDollarSign className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 dark:group-hover:text-[#d4af37] group-hover:translate-x-0.5 transition" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f4ede1]">Transactions</h3>
            <p className="text-xs text-slate-500 dark:text-[#8f8270] mt-0.5">Follow money from source to target.</p>
          </div>
        </div>

        <div
          onClick={() => (onOpenAssistant ? onOpenAssistant() : onNavigate('ai'))}
          className="group p-4 rounded-xl glass-panel glass-panel-hover cursor-pointer border border-slate-200 dark:border-[#2f2a23] space-y-2 transition shadow-xs"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-[#1f1b1a] border border-indigo-300 dark:border-[#4a3b35] flex items-center justify-center text-indigo-700 dark:text-[#dfd5bf]">
              <Bot className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-[#dfd5bf] group-hover:translate-x-0.5 transition" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f4ede1]">Ask AI</h3>
            <p className="text-xs text-slate-500 dark:text-[#8f8270] mt-0.5">Ask questions in plain English.</p>
          </div>
        </div>

        <div
          onClick={() => onNavigate('cases')}
          className="group p-4 rounded-xl glass-panel glass-panel-hover cursor-pointer border border-slate-200 dark:border-[#2f2a23] space-y-2 transition shadow-xs"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-[#1b211d] border border-emerald-300 dark:border-[#38483d] flex items-center justify-center text-emerald-700 dark:text-[#7a9a83]">
              <Briefcase className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-[#7a9a83] group-hover:translate-x-0.5 transition" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f4ede1]">Cases</h3>
            <p className="text-xs text-slate-500 dark:text-[#8f8270] mt-0.5">Track open files and tasks.</p>
          </div>
        </div>
      </div>

      {/* 3. Key Numbers (4 Clean Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div
          onClick={() => setInspectedKpi(kpiDetails.entities)}
          className="p-4 rounded-xl glass-panel glass-panel-hover cursor-pointer border border-slate-200 dark:border-[#2f2a23] hover:border-sky-400 dark:hover:border-[#dfd5bf]/50 transition"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-[#8f8270] mb-1">
            <span className="text-xs font-medium">People &amp; Entities</span>
            <Users className="w-4 h-4 text-sky-600 dark:text-[#dfd5bf]" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-[#f4ede1]">{totalEntities}</div>
          <div className="text-[11px] text-slate-400 dark:text-[#8f8270] mt-0.5">In current dataset</div>
        </div>

        <div
          onClick={() => setInspectedKpi(kpiDetails.relationships)}
          className="p-4 rounded-xl glass-panel glass-panel-hover cursor-pointer border border-slate-200 dark:border-[#2f2a23] hover:border-indigo-400 dark:hover:border-[#dfd5bf]/50 transition"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-[#8f8270] mb-1">
            <span className="text-xs font-medium">Connections</span>
            <Share2 className="w-4 h-4 text-indigo-600 dark:text-[#c5b497]" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-[#f4ede1]">{totalRelationships}</div>
          <div className="text-[11px] text-slate-400 dark:text-[#8f8270] mt-0.5">Recorded links</div>
        </div>

        <div
          onClick={() => setInspectedKpi(kpiDetails.transactions)}
          className="p-4 rounded-xl glass-panel glass-panel-hover cursor-pointer border border-slate-200 dark:border-[#2f2a23] hover:border-amber-400 dark:hover:border-[#dfd5bf]/50 transition"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-[#8f8270] mb-1">
            <span className="text-xs font-medium">Flagged Transfers</span>
            <TrendingUp className="w-4 h-4 text-amber-600 dark:text-[#d4af37]" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-600 dark:text-[#d4af37]">{flaggedTransactions.length}</div>
          <div className="text-[11px] text-slate-400 dark:text-[#8f8270] mt-0.5">Over $1M threshold</div>
        </div>

        <div
          onClick={() => setInspectedKpi(kpiDetails.high_risk)}
          className="p-4 rounded-xl glass-panel glass-panel-hover cursor-pointer border border-slate-200 dark:border-[#2f2a23] hover:border-rose-400 dark:hover:border-[#dfd5bf]/50 transition"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-[#8f8270] mb-1">
            <span className="text-xs font-medium">High Risk</span>
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-[#c27d78]" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-600 dark:text-[#c27d78]">{highRiskEntities.length}</div>
          <div className="text-[11px] text-slate-400 dark:text-[#8f8270] mt-0.5">Needs review</div>
        </div>
      </div>

      {/* 4. Visual Overview: Activity Chart + Priority Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 p-5 rounded-xl glass-panel space-y-3 border border-slate-200 dark:border-[#2f2a23]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f4ede1]">Activity Over Time</h3>
            <span className="text-xs text-slate-500 dark:text-[#8f8270]">Last 6 months</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="transColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isDark ? '#dfd5bf' : '#06b6d4'} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={isDark ? '#dfd5bf' : '#06b6d4'} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="interceptColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isDark ? '#c5b497' : '#8b5cf6'} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={isDark ? '#c5b497' : '#8b5cf6'} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke={axisStroke} fontSize={11} tickLine={false} />
                <YAxis stroke={axisStroke} fontSize={11} tickLine={false} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="transactions"
                  name="Transactions"
                  stroke={isDark ? '#dfd5bf' : '#0891b2'}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#transColor)"
                />
                <Area
                  type="monotone"
                  dataKey="intercepts"
                  name="Messages"
                  stroke={isDark ? '#c5b497' : '#8b5cf6'}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#interceptColor)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* High Risk Leads */}
        <div className="p-5 rounded-xl glass-panel space-y-3 border border-slate-200 dark:border-[#2f2a23]">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f4ede1]">Priority Review</h3>
            <button
              onClick={() => onNavigate('entities')}
              className="text-xs text-sky-700 dark:text-[#dfd5bf] hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {highRiskEntities.slice(0, 4).map((entity) => (
              <div
                key={entity.id}
                onClick={() => onSelectEntity(entity.id)}
                className="p-2.5 rounded-lg bg-slate-50/70 dark:bg-[#12100e] border border-slate-200 dark:border-[#25201a] hover:border-rose-300 dark:hover:border-[#c27d78]/30 cursor-pointer transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-[#c27d78]/30 flex items-center justify-center font-mono text-xs font-bold text-rose-700 dark:text-[#c27d78] shrink-0">
                    {entity.metrics.riskScore}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {entity.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-[#8f8270] capitalize truncate">
                      {entity.type.replace('_', ' ')}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-[#dfd5bf] shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 7. KPI Explanation Modal (Clean & Plain English) */}
      {/* ============================================================ */}
      {inspectedKpi && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#14120f] border border-slate-200 dark:border-[#2f2a23] rounded-xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#25201a]">
              <div>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-[#1f1b16] border border-sky-300 dark:border-[#42392e] text-sky-800 dark:text-[#dfd5bf]">
                  {inspectedKpi.badge}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-[#f4ede1] mt-2">
                  {inspectedKpi.name}: <span className="text-sky-600 dark:text-[#dfd5bf] font-mono">{inspectedKpi.value}</span>
                </h3>
              </div>
              <button
                onClick={() => setInspectedKpi(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#100f0d] border border-slate-200 dark:border-[#25201a] space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-700 dark:text-[#dfd5bf]">
                  What this means
                </div>
                <p className="text-slate-600 dark:text-[#cfc1ab] leading-relaxed">
                  {inspectedKpi.measures}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-sky-50/50 dark:bg-[#171410] border border-sky-200/60 dark:border-[#383127] space-y-1.5">
                <div className="text-[11px] font-semibold text-sky-800 dark:text-[#dfd5bf] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Why it matters for investigators
                </div>
                <p className="text-slate-700 dark:text-[#e4dac8] leading-relaxed">
                  {inspectedKpi.investigativeImportance}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-200 dark:border-[#25201a] flex items-center justify-between">
              <button
                onClick={() => setInspectedKpi(null)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#1a1714] text-slate-700 dark:text-[#b8ad99] border dark:border-[#383127] text-xs hover:bg-slate-200 dark:hover:bg-[#25201a] transition"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const tab = inspectedKpi.targetTab;
                  setInspectedKpi(null);
                  onNavigate(tab);
                }}
                className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 dark:bg-[#dfd5bf] text-white dark:text-[#080706] hover:dark:bg-[#e8dec8] font-bold text-xs shadow-sm flex items-center gap-1.5"
              >
                <span>{inspectedKpi.targetTabLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
