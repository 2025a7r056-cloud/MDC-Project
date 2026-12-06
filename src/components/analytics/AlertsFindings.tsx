'use client';

import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Clock,
  User,
  ExternalLink,
  Filter,
  Search,
  ArrowRight,
  ShieldCheck,
  Eye,
  Info,
  Scale,
  Sparkles,
  X,
  FileText,
  ChevronDown,
  Activity,
} from 'lucide-react';
import { Entity, Relationship } from '@/types/intelligence';

interface AlertsFindingsProps {
  entities: Entity[];
  relationships: Relationship[];
  onSelectEntity: (id: string) => void;
  onNavigateToGraph: (id: string) => void;
}

export type AlertReviewStatus = 'unreviewed' | 'investigating' | 'verified' | 'dismissed';

interface AlertItem {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: 'financial_velocity' | 'crypto_peeling' | 'comms_burst' | 'broker_vulnerability' | 'sanctions_match';
  targetEntityId: string;
  targetEntityName: string;
  detectedAt: string;
  status: AlertReviewStatus;
  ruleTriggered: string;
  evidenceRef: string;
  admiraltyCode: string;
  explanation: string;
  dataLimitations: string;
  recommendation: string;
}

export const AlertsFindings: React.FC<AlertsFindingsProps> = ({
  entities,
  relationships,
  onSelectEntity,
  onNavigateToGraph,
}) => {
  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: 'ALT-901',
      title: 'Repeated Transfers Just Below $10,000',
      severity: 'critical',
      category: 'financial_velocity',
      targetEntityId: 'ENT-003',
      targetEntityName: 'Aethelgard Holdings Ltd',
      detectedAt: '2026-10-15 08:30:12 UTC',
      status: 'unreviewed',
      ruleTriggered: '14 transfers under $10,000 within 48 hours',
      evidenceRef: 'Wire log SWIFT-2026-CY-9921',
      admiraltyCode: 'Verified',
      explanation: '14 consecutive transfers between $9,800 and $9,950 were sent within 48 hours, staying just below the $10,000 reporting limit.',
      dataLimitations: 'Based on recorded wire transfer logs.',
      recommendation: 'Review bank statements for all 14 transfers and verify receiving accounts.',
    },
    {
      id: 'ALT-902',
      title: 'Crypto Wallet Splitting Funds Across Multiple Addresses',
      severity: 'high',
      category: 'crypto_peeling',
      targetEntityId: 'ENT-008',
      targetEntityName: '0x9b2f...81e2 (Crypto Wallet)',
      detectedAt: '2026-10-14 21:15:44 UTC',
      status: 'investigating',
      ruleTriggered: 'Split transfer across 15+ wallets',
      evidenceRef: 'Blockchain record 0x7b2a991b8201...',
      admiraltyCode: 'Verified',
      explanation: '45 BTC and 120 ETH were automatically split into small amounts across 15 new wallet addresses.',
      dataLimitations: 'Public ledger records only; exchange account info pending.',
      recommendation: 'Flag destination wallet addresses for exchange compliance checks.',
    },
    {
      id: 'ALT-903',
      title: 'Key Bridge Between Shipping & Offshore Banking',
      severity: 'high',
      category: 'broker_vulnerability',
      targetEntityId: 'ENT-004',
      targetEntityName: 'Phoenix Maritime Logistics SA',
      detectedAt: '2026-10-13 14:02:19 UTC',
      status: 'verified',
      ruleTriggered: 'Connects 3 separate network groups',
      evidenceRef: 'Network analysis & Rotterdam Port Records',
      admiraltyCode: 'Verified',
      explanation: 'Acts as the main link connecting maritime shipping activity directly to offshore shell company bank accounts.',
      dataLimitations: 'Based on currently imported network records.',
      recommendation: 'Inspect shipping manifests and linked company records.',
    },
    {
      id: 'ALT-904',
      title: 'Sudden Spike in Calls Before Ship Arrival',
      severity: 'medium',
      category: 'comms_burst',
      targetEntityId: 'ENT-010',
      targetEntityName: 'Burner Phone (ENT-010)',
      detectedAt: '2026-10-12 17:45:00 UTC',
      status: 'investigating',
      ruleTriggered: '38 calls during 6-hour arrival window',
      evidenceRef: 'Call log INT-2026-088',
      admiraltyCode: 'Verified',
      explanation: '38 calls were placed to port terminal contacts shortly before MV Poseidon Sea docked in Rotterdam.',
      dataLimitations: 'Call metadata and tower location logs only.',
      recommendation: 'Cross-check port terminal access logs for that arrival time.',
    },
    {
      id: 'ALT-905',
      title: 'Money Returning to Starting Account',
      severity: 'medium',
      category: 'financial_velocity',
      targetEntityId: 'ENT-001',
      targetEntityName: 'Anton "The Bishop" Vance',
      detectedAt: '2026-10-11 11:20:30 UTC',
      status: 'unreviewed',
      ruleTriggered: 'Closed-loop transfer of $4.2M',
      evidenceRef: 'Bank Audit SBC-2026-90',
      admiraltyCode: 'Verified',
      explanation: '$4.2M left an offshore account and returned to the original Swiss trust disguised as a business loan.',
      dataLimitations: 'Additional foreign bank records pending review.',
      recommendation: 'Verify loan agreements and ownership documents.',
    },
  ]);

  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [explainingRiskEntity, setExplainingRiskEntity] = useState<Entity | null>(null);
  const [expandedAlerts, setExpandedAlerts] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedAlerts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const criticalCount = alerts.filter((a) => a.severity === 'critical').length;
  const highCount = alerts.filter((a) => a.severity === 'high').length;
  const mediumCount = alerts.filter((a) => a.severity === 'medium').length;
  const verifiedCount = alerts.filter((a) => a.status === 'verified').length;

  const filteredAlerts = alerts.filter((a) => {
    if (severityFilter !== 'all' && a.severity !== severityFilter) return false;
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches =
        a.title.toLowerCase().includes(q) ||
        a.targetEntityName.toLowerCase().includes(q) ||
        a.targetEntityId.toLowerCase().includes(q) ||
        a.ruleTriggered.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  const handleUpdateStatus = (alertId: string, newStatus: AlertReviewStatus) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: newStatus } : a))
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto transition-colors">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-[#f4ede1]">
            Alerts ({filteredAlerts.length})
          </h2>
          <p className="text-xs text-slate-600 dark:text-[#b8ad99] mt-1">
            Unusual transfers, calls, and connections flagged for review.
          </p>
        </div>

        {/* Severity Metrics Strip */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-[#201413] border border-rose-200 dark:border-[#c27d78]/30 text-rose-700 dark:text-[#c27d78] font-semibold">
            <span>{criticalCount} Critical</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-[#1f1b16] border border-amber-200 dark:border-[#d4af37]/30 text-amber-700 dark:text-[#d4af37] font-semibold">
            <span>{highCount} High</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-[#161412] border border-sky-200 dark:border-[#dfd5bf]/30 text-sky-700 dark:text-[#dfd5bf] font-semibold">
            <span>{mediumCount} Medium</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-[#131a15] border border-emerald-200 dark:border-[#7a9a83]/30 text-emerald-700 dark:text-[#7a9a83] font-semibold">
            <span>{verifiedCount} Verified</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#12100e] p-3.5 rounded-xl border border-slate-200 dark:border-[#2f2a23] shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search alerts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#161412] border border-slate-300 dark:border-[#383127] rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-900 dark:text-[#f4ede1] focus:outline-none focus:border-amber-400 dark:focus:border-[#dfd5bf]"
          />
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="bg-slate-50 dark:bg-[#161412] border border-slate-300 dark:border-[#383127] rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-[#f4ede1] focus:outline-none"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-50 dark:bg-[#161412] border border-slate-300 dark:border-[#383127] rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-[#f4ede1] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="unreviewed">Unreviewed</option>
          <option value="investigating">Investigating</option>
          <option value="verified">Verified</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => {
          const isExpanded = !!expandedAlerts[alert.id];

          return (
            <div
              key={alert.id}
              className={`p-4 rounded-xl border glass-panel space-y-2.5 transition duration-150 shadow-xs ${
                alert.severity === 'critical'
                  ? 'border-rose-200 dark:border-[#c27d78]/40 bg-rose-50/15 dark:bg-[#201413]/25'
                  : alert.severity === 'high'
                  ? 'border-amber-200 dark:border-[#d4af37]/40 bg-amber-50/15 dark:bg-[#1f1a14]/25'
                  : 'border-slate-200 dark:border-[#2f2a23]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${
                      alert.severity === 'critical'
                        ? 'bg-rose-100 dark:bg-[#201413] text-rose-700 dark:text-[#c27d78] border border-rose-300 dark:border-[#c27d78]/30'
                        : alert.severity === 'high'
                        ? 'bg-amber-100 dark:bg-[#1f1b16] text-amber-700 dark:text-[#d4af37] border border-amber-300 dark:border-[#d4af37]/30'
                        : 'bg-sky-100 dark:bg-[#161412] text-sky-700 dark:text-[#dfd5bf] border border-sky-300 dark:border-[#dfd5bf]/30'
                    }`}
                  >
                    {alert.severity}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-[#f4ede1]">{alert.title}</h3>
                </div>

                <span className="text-[11px] text-slate-500 dark:text-[#8f8270] flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {alert.detectedAt.split(' ')[0]}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-[#b8ad99] leading-relaxed">
                {alert.explanation}
              </p>

              {isExpanded && (
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/60 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs animate-in fade-in duration-150">
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#100f0d] border border-slate-200 dark:border-[#25201a]">
                    <span className="text-[10px] uppercase text-slate-400 font-semibold block mb-0.5">Source</span>
                    <p className="text-slate-700 dark:text-[#dfd5bf]">{alert.evidenceRef}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#100f0d] border border-slate-200 dark:border-[#25201a]">
                    <span className="text-[10px] uppercase text-slate-400 font-semibold block mb-0.5">Next Step</span>
                    <p className="text-slate-700 dark:text-[#dfd5bf]">{alert.recommendation}</p>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800/60 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSelectEntity(alert.targetEntityId)}
                    className="font-medium text-sky-700 dark:text-[#dfd5bf] hover:underline flex items-center gap-1"
                  >
                    {alert.targetEntityName} <ExternalLink className="w-3 h-3" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={alert.status}
                    onChange={(e) => handleUpdateStatus(alert.id, e.target.value as AlertReviewStatus)}
                    className="bg-slate-50 dark:bg-[#161412] border border-slate-300 dark:border-[#383127] rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-[#dfd5bf] capitalize focus:outline-none"
                  >
                    <option value="unreviewed">Unreviewed</option>
                    <option value="investigating">Investigating</option>
                    <option value="verified">Verified</option>
                    <option value="dismissed">Dismissed</option>
                  </select>

                  <button
                    onClick={() => toggleExpand(alert.id)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1a1714] hover:bg-slate-200 dark:hover:bg-[#25201a] text-slate-700 dark:text-[#dfd5bf] border border-slate-200 dark:border-[#383127] text-xs flex items-center gap-1 transition"
                  >
                    <span>{isExpanded ? 'Less' : 'Details'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>

                  <button
                    onClick={() => onNavigateToGraph(alert.targetEntityId)}
                    className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-[#dfd5bf] text-white dark:text-[#080706] hover:dark:bg-[#e8dec8] font-semibold text-xs flex items-center gap-1 transition"
                  >
                    Graph <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Risk Score Explainer Modal */}
      {explainingRiskEntity && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#14120f] border border-slate-200 dark:border-[#2f2a23] rounded-xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 dark:text-[#d4af37]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-[#f4ede1] font-mono">
                  Risk Score Breakdown: {explainingRiskEntity.name}
                </h3>
              </div>
              <button
                onClick={() => setExplainingRiskEntity(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Overall Score Badge */}
            <div className="p-3.5 rounded-lg bg-red-50 dark:bg-[#201010] border border-red-200 dark:border-[#4d2424] flex items-center justify-between font-mono">
              <div>
                <span className="text-[10px] uppercase text-red-700 dark:text-red-400 block font-bold">Composite Forensic Risk</span>
                <span className="text-xl font-bold text-red-600 dark:text-red-400">{explainingRiskEntity.metrics.riskScore} / 100</span>
              </div>
              <span className="px-2 py-1 rounded bg-red-200/50 dark:bg-red-950 text-red-800 dark:text-red-300 text-xs font-bold uppercase">
                {explainingRiskEntity.riskLevel}
              </span>
            </div>

            {/* Contributing Factors with Weights */}
            <div className="space-y-2">
              <span className="text-xs font-mono uppercase text-slate-500 dark:text-[#8f8270] font-bold block">
                Algorithmic Risk Contributing Factors:
              </span>
              <div className="space-y-2 font-mono text-xs">
                {explainingRiskEntity.metrics.explainableRiskFactors?.map((factor, idx) => (
                  <div key={idx} className="p-2.5 rounded bg-slate-50 dark:bg-[#100f0d] border border-slate-200 dark:border-[#25201a]">
                    <div className="flex justify-between text-slate-800 dark:text-[#dfd5bf] font-bold">
                      <span>{factor.factor}</span>
                      <span className="text-red-500">+{factor.weight}%</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-[#8f8270] mt-0.5 leading-relaxed">
                      {factor.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setExplainingRiskEntity(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-[#dfd5bf] text-white dark:text-[#080706] font-bold text-xs font-mono shadow-xs"
              >
                Close Breakdown
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
