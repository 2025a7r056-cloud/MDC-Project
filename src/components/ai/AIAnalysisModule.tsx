'use client';

import React, { useState } from 'react';
import {
  BrainCircuit,
  Network,
  Users2,
  AlertTriangle,
  GitBranch,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Activity,
  Search,
  ExternalLink,
  ChevronRight,
  Clock,
  HelpCircle,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { Entity, Relationship } from '@/types/intelligence';
import {
  calculateDegreeCentrality,
  calculateBetweennessCentrality,
  detectCommunities,
  findConnectedComponents,
  computeNetworkMetrics,
  calculatePageRank,
  predictCandidateLinks,
} from '@/lib/graphAnalytics';

interface AIAnalysisModuleProps {
  entities: Entity[];
  relationships: Relationship[];
  onSelectEntity: (id: string) => void;
  onNavigateToGraph: (entityId?: string) => void;
}

export const AIAnalysisModule: React.FC<AIAnalysisModuleProps> = ({
  entities,
  relationships,
  onSelectEntity,
  onNavigateToGraph,
}) => {
  const [activeTab, setActiveTab] = useState<'centrality' | 'communities' | 'anomalies' | 'link_prediction' | 'insights'>('insights');
  const [selectedInsight, setSelectedInsight] = useState<number | null>(null);
  const [expandedInsights, setExpandedInsights] = useState<Record<string, boolean>>({});

  const toggleInsight = (id: string) => {
    setExpandedInsights((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Compute graph analytics metrics
  const degreeMap = calculateDegreeCentrality(entities, relationships);
  const betweennessMap = calculateBetweennessCentrality(entities, relationships);
  const pageRankMap = calculatePageRank(entities, relationships);
  const communityMap = detectCommunities(entities, relationships);
  const networkMetrics = computeNetworkMetrics(entities, relationships);
  const candidateLinks = predictCandidateLinks(entities, relationships);

  // Group entities by community
  const communityGroups: Record<number, Entity[]> = {};
  entities.forEach((e) => {
    const cId = communityMap.get(e.id) || e.metrics.clusterId || 1;
    if (!communityGroups[cId]) communityGroups[cId] = [];
    communityGroups[cId].push(e);
  });

  // Top Betweenness Nodes (Brokers / Gatekeepers)
  const sortedBetweenness = [...entities].sort((a, b) => {
    const bB = betweennessMap.get(b.id) || b.metrics.betweennessCentrality;
    const aB = betweennessMap.get(a.id) || a.metrics.betweennessCentrality;
    return bB - aB;
  });

  // Top Degree Nodes (Hubs)
  const sortedDegree = [...entities].sort((a, b) => {
    const bD = degreeMap.get(b.id)?.totalDegree || b.metrics.degreeCentrality;
    const aD = degreeMap.get(a.id)?.totalDegree || a.metrics.degreeCentrality;
    return bD - aD;
  });

  // Top PageRank Nodes (Structural Influence)
  const sortedPageRank = [...entities].sort((a, b) => {
    const bP = pageRankMap.get(b.id) || 0;
    const aP = pageRankMap.get(a.id) || 0;
    return bP - aP;
  });

  const AI_INSIGHTS = [
    {
      id: 'AI-INSIGHT-01',
      title: 'Key Middleman Connecting Shipping & Offshore Accounts',
      category: 'Key Connector',
      confidenceScore: 0.92,
      riskLevel: 'critical',
      summary: 'Bluecrest Holdings (ENT-005) acts as a major bridge connecting maritime shipping operations directly to offshore bank accounts.',
      supportingEntities: ['ENT-005', 'ENT-004', 'ENT-003', 'ENT-001'],
      evidenceBasis: 'Call log INT-2026-081 & Bank Record SUB-CY-8819',
      reasonForAlert: 'Removing this link would break the main connection between leadership and offshore accounts.',
      suggestedNextSteps: [
        'Review bank records for Bluecrest Holdings accounts',
        'Verify registered company owners',
      ],
    },
    {
      id: 'AI-INSIGHT-02',
      title: 'Repeated Transfers Just Below $10,000',
      category: 'Unusual Transfers',
      confidenceScore: 0.88,
      riskLevel: 'high',
      summary: '14 transfers between $9,800 and $9,950 were sent within 48 hours, staying just under the $10,000 reporting limit.',
      supportingEntities: ['ENT-003', 'ENT-006', 'ENT-007'],
      evidenceBasis: 'Wire transfer log SWIFT-2026-CY-9921',
      reasonForAlert: 'Splitting large amounts into small transfers under $10k is a common way to avoid automatic bank checks.',
      suggestedNextSteps: [
        'Review bank statements for all 14 transfers',
        'Check account holder details for receiving banks',
      ],
    },
    {
      id: 'AI-INSIGHT-03',
      title: 'Possible Unrecorded Connection Near Harbor',
      category: 'Possible Link',
      confidenceScore: 0.81,
      riskLevel: 'high',
      summary: 'A burner phone (ENT-010) and a tracked vessel (ENT-015) appear closely linked through shared contacts and matching harbor activity.',
      supportingEntities: ['ENT-010', 'ENT-015', 'ENT-014'],
      evidenceBasis: 'Location records from Aug 14–16, 2026',
      reasonForAlert: 'Both were active in the same port area during the same time window.',
      suggestedNextSteps: [
        'Check port arrival logs for Limassol Harbor',
        'Review shared contacts between both entities',
      ],
    },
    {
      id: 'AI-INSIGHT-04',
      title: 'Money Returning to Starting Account',
      category: 'Circular Flow',
      confidenceScore: 0.86,
      riskLevel: 'medium',
      summary: '$4.2M moved through three accounts (ENT-003 → ENT-007 → ENT-012) and returned to the original sender as a loan payment.',
      supportingEntities: ['ENT-003', 'ENT-007', 'ENT-012'],
      evidenceBasis: 'Bank Record SUB-CH-2026-004 & Loan Filings',
      reasonForAlert: 'Money moving in a closed circle often disguises the true origin of funds.',
      suggestedNextSteps: [
        'Verify the underlying loan agreement paperwork',
        'Check directors listed on both companies',
      ],
    },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto transition-colors">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-[#f4ede1]">AI Insights</h2>
          <p className="text-xs text-slate-600 dark:text-[#b8ad99] mt-1">
            Automated findings highlighting key people, groups, and unusual patterns.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-1 bg-slate-100 dark:bg-[#161412] p-1 rounded-lg border border-slate-200 dark:border-[#2f2a23] text-xs shadow-xs">
          <button
            onClick={() => setActiveTab('insights')}
            className={`px-3 py-1.5 rounded transition ${
              activeTab === 'insights'
                ? 'bg-white dark:bg-[#231f1a] text-indigo-700 dark:text-[#dfd5bf] border border-slate-200 dark:border-[#42392e] shadow-xs font-semibold'
                : 'text-slate-600 dark:text-[#b8ad99] hover:text-slate-900 dark:hover:text-[#f4ede1]'
            }`}
          >
            Key Findings ({AI_INSIGHTS.length})
          </button>
          <button
            onClick={() => setActiveTab('centrality')}
            className={`px-3 py-1.5 rounded transition ${
              activeTab === 'centrality'
                ? 'bg-white dark:bg-[#231f1a] text-sky-700 dark:text-[#dfd5bf] border border-slate-200 dark:border-[#42392e] shadow-xs font-semibold'
                : 'text-slate-600 dark:text-[#b8ad99] hover:text-slate-900 dark:hover:text-[#f4ede1]'
            }`}
          >
            Top Connectors
          </button>
          <button
            onClick={() => setActiveTab('communities')}
            className={`px-3 py-1.5 rounded transition ${
              activeTab === 'communities'
                ? 'bg-white dark:bg-[#231f1a] text-sky-700 dark:text-[#dfd5bf] border border-slate-200 dark:border-[#42392e] shadow-xs font-semibold'
                : 'text-slate-600 dark:text-[#b8ad99] hover:text-slate-900 dark:hover:text-[#f4ede1]'
            }`}
          >
            Groups
          </button>
          <button
            onClick={() => setActiveTab('anomalies')}
            className={`px-3 py-1.5 rounded transition ${
              activeTab === 'anomalies'
                ? 'bg-white dark:bg-[#231f1a] text-rose-700 dark:text-[#c27d78] border border-slate-200 dark:border-[#42392e] shadow-xs font-semibold'
                : 'text-slate-600 dark:text-[#b8ad99] hover:text-slate-900 dark:hover:text-[#f4ede1]'
            }`}
          >
            Unusual Activity
          </button>
          <button
            onClick={() => setActiveTab('link_prediction')}
            className={`px-3 py-1.5 rounded transition ${
              activeTab === 'link_prediction'
                ? 'bg-white dark:bg-[#231f1a] text-amber-700 dark:text-[#d4af37] border border-slate-200 dark:border-[#42392e] shadow-xs font-semibold'
                : 'text-slate-600 dark:text-[#b8ad99] hover:text-slate-900 dark:hover:text-[#f4ede1]'
            }`}
          >
            Possible Links
          </button>
        </div>
      </div>

      {/* Tab 1: Key Findings */}
      {activeTab === 'insights' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AI_INSIGHTS.map((insight) => {
            const isExpanded = !!expandedInsights[insight.id];

            return (
              <div
                key={insight.id}
                className="p-4 rounded-xl glass-panel space-y-3 border border-slate-200 dark:border-[#2f2a23] hover:border-purple-500/50 dark:hover:border-[#dfd5bf]/40 transition flex flex-col justify-between shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] px-2 py-0.5 rounded bg-purple-100 dark:bg-[#1f1b16] border border-purple-300 dark:border-[#42392e] text-purple-700 dark:text-[#dfd5bf] font-medium">
                      {insight.category}
                    </span>
                    <span className="text-emerald-600 dark:text-[#7a9a83] font-mono text-[11px] font-semibold">
                      {(insight.confidenceScore * 100).toFixed(0)}% Match
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-[#f4ede1]">{insight.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-[#cfc1ab] leading-relaxed">{insight.summary}</p>

                  {/* Involved Entities */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {insight.supportingEntities.map((entId) => {
                      const ent = entities.find((e) => e.id === entId);
                      return (
                        <button
                          key={entId}
                          onClick={() => onSelectEntity(entId)}
                          className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#161412] border border-slate-200 dark:border-[#383127] hover:border-cyan dark:hover:border-[#dfd5bf] text-[11px] text-cyan-700 dark:text-[#dfd5bf] transition font-medium"
                        >
                          {ent ? ent.name : entId}
                        </button>
                      );
                    })}
                  </div>

                  {isExpanded && (
                    <div className="pt-2.5 space-y-2 border-t border-slate-100 dark:border-slate-800/80 animate-in fade-in duration-150 text-xs">
                      <p className="text-slate-600 dark:text-[#b8ad99]">
                        <strong className="text-slate-800 dark:text-[#dfd5bf]">Why it matters:</strong> {insight.reasonForAlert}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-[#8f8270]">
                        <strong>Source:</strong> {insight.evidenceBasis}
                      </p>
                      <div className="space-y-1 pt-1">
                        {insight.suggestedNextSteps.map((step, i) => (
                          <div key={i} className="flex items-start gap-1.5 text-xs text-slate-700 dark:text-[#cfc1ab]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-cyan dark:text-[#dfd5bf] shrink-0 mt-0.5" />
                            <span>{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                  <button
                    onClick={() => toggleInsight(insight.id)}
                    className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-[#1a1714] hover:bg-slate-200 dark:hover:bg-[#25201a] text-slate-700 dark:text-[#dfd5bf] border border-slate-200 dark:border-[#383127] text-xs flex items-center gap-1 transition font-medium"
                  >
                    <span>{isExpanded ? 'Less' : 'Details'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>

                  <button
                    onClick={() => onNavigateToGraph(insight.supportingEntities[0])}
                    className="text-cyan-600 dark:text-[#dfd5bf] hover:underline flex items-center gap-1 font-semibold text-xs"
                  >
                    View in Graph <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Top Connectors */}
      {activeTab === 'centrality' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Key Bridges */}
          <div className="p-5 rounded-xl glass-panel space-y-4 border border-slate-200 dark:border-[#2f2a23] shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f4ede1]">Key Bridges</h3>
              <p className="text-xs text-slate-500 dark:text-[#8f8270] mt-0.5">
                People or companies that link separate groups together.
              </p>
            </div>

            <div className="space-y-2">
              {sortedBetweenness.slice(0, 5).map((e) => {
                const bScore = betweennessMap.get(e.id) || e.metrics.betweennessCentrality;
                return (
                  <div
                    key={e.id}
                    onClick={() => onSelectEntity(e.id)}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-[#110f0d] border border-slate-200 dark:border-[#2f2a23] hover:border-purple-500/50 dark:hover:border-[#dfd5bf]/40 cursor-pointer transition flex items-center justify-between group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-[#f4ede1] truncate">{e.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-[#8f8270] truncate">{e.role}</div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span className="text-xs font-mono font-bold text-purple-700 dark:text-[#dfd5bf] block">
                        {(bScore * 100).toFixed(0)}%
                      </span>
                      <span className="text-[10px] text-slate-400">Bridge score</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Most Connected */}
          <div className="p-5 rounded-xl glass-panel space-y-4 border border-slate-200 dark:border-[#2f2a23] shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f4ede1]">Most Connected</h3>
              <p className="text-xs text-slate-500 dark:text-[#8f8270] mt-0.5">
                Entities with the highest number of direct links.
              </p>
            </div>

            <div className="space-y-2">
              {sortedDegree.slice(0, 5).map((e) => {
                const deg = degreeMap.get(e.id)?.totalDegree || e.metrics.degreeCentrality;
                return (
                  <div
                    key={e.id}
                    onClick={() => onSelectEntity(e.id)}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-[#110f0d] border border-slate-200 dark:border-[#2f2a23] hover:border-cyan-500/50 dark:hover:border-[#dfd5bf]/40 cursor-pointer transition flex items-center justify-between group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-[#f4ede1] truncate">{e.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-[#8f8270] truncate">{e.jurisdiction}</div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span className="text-xs font-mono font-bold text-cyan-700 dark:text-[#dfd5bf] block">
                        {deg} links
                      </span>
                      <span className="text-[10px] text-amber-600 dark:text-[#d4af37]">Risk {e.metrics.riskScore}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Influence */}
          <div className="p-5 rounded-xl glass-panel space-y-4 border border-slate-200 dark:border-[#2f2a23] shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f4ede1]">Most Influential</h3>
              <p className="text-xs text-slate-500 dark:text-[#8f8270] mt-0.5">
                Key figures connected to other major actors in the network.
              </p>
            </div>

            <div className="space-y-2">
              {sortedPageRank.slice(0, 5).map((e) => {
                const pr = pageRankMap.get(e.id) || 0;
                return (
                  <div
                    key={e.id}
                    onClick={() => onSelectEntity(e.id)}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-[#110f0d] border border-slate-200 dark:border-[#2f2a23] hover:border-amber-500/50 dark:hover:border-[#dfd5bf]/40 cursor-pointer transition flex items-center justify-between group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-[#f4ede1] truncate">{e.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-[#8f8270] truncate">{e.role}</div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span className="text-xs font-mono font-bold text-amber-700 dark:text-[#d4af37] block">
                        {(pr * 100).toFixed(1)}%
                      </span>
                      <span className="text-[10px] text-slate-400">Influence</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Groups */}
      {activeTab === 'communities' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-[#b8ad99]">
            People and organizations automatically grouped by how closely they interact.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(communityGroups).map(([clusterId, members]) => {
              const clusterLabel =
                clusterId === '1'
                  ? 'Offshore Companies & Banking'
                  : clusterId === '2'
                  ? 'Crypto & Online Transfers'
                  : 'Shipping & Port Logistics';

              return (
                <div key={clusterId} className="p-4 rounded-xl glass-panel space-y-3 border border-slate-200 dark:border-[#2f2a23] shadow-sm">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-900 dark:text-[#f4ede1]">{clusterLabel}</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1f1b16] text-slate-700 dark:text-[#dfd5bf] border dark:border-[#42392e]">
                      {members.length}
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-56 overflow-y-auto">
                    {members.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => onSelectEntity(m.id)}
                        className="p-2 rounded bg-slate-50 dark:bg-[#110f0d] border border-slate-200 dark:border-[#25201a] hover:border-cyan dark:hover:border-[#dfd5bf] text-xs cursor-pointer transition flex items-center justify-between"
                      >
                        <span className="text-slate-800 dark:text-[#d4c5a9] truncate">{m.name}</span>
                        <span className="text-[10px] text-slate-400 capitalize ml-2 shrink-0">{m.type.replace('_', ' ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Unusual Activity */}
      {activeTab === 'anomalies' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-600 dark:text-[#b8ad99]">
            Activity that stands out sharply from normal patterns.
          </p>

          <div className="p-4 rounded-xl glass-panel border border-slate-200 dark:border-[#2f2a23] border-l-4 border-l-amber-500 dark:border-l-[#d4af37] space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-[#f4ede1]">Split Transfers Under $10,000</span>
              <span className="text-amber-600 dark:text-[#d4af37] text-[11px] font-semibold">High Priority</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#cfc1ab]">
              14 transfers between $9,800 and $9,950 were sent from Aethelgard Holdings Ltd over 3 days to Cyprus Commercial Bank and Zurich Private Bank.
            </p>
          </div>

          <div className="p-4 rounded-xl glass-panel border border-slate-200 dark:border-[#2f2a23] border-l-4 border-l-red-500 dark:border-l-[#c27d78] space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-[#f4ede1]">Spike in Calls Before Ship Arrival</span>
              <span className="text-red-600 dark:text-[#c27d78] text-[11px] font-semibold">Critical</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#cfc1ab]">
              Burner phone ENT-010 made 38 calls to port warehouse contacts within 6 hours of M/V Poseidon Horizon arriving in Rotterdam.
            </p>
          </div>
        </div>
      )}

      {/* Tab 5: Possible Links */}
      {activeTab === 'link_prediction' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-[#b8ad99]">
            Unconfirmed connections suggested because two entities share multiple mutual contacts.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {candidateLinks.map((link, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl glass-panel space-y-3 border border-dashed border-amber-300 dark:border-[#dfd5bf]/40 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 dark:bg-[#dfd5bf]/10 border border-amber-500/30 dark:border-[#dfd5bf]/30 text-amber-700 dark:text-[#dfd5bf] font-semibold">
                    Suggested (Unconfirmed)
                  </span>
                  <span className="text-emerald-600 dark:text-[#7a9a83] font-mono font-semibold text-xs">
                    {link.confidencePercent}% Match
                  </span>
                </div>

                <div className="text-xs font-bold text-slate-900 dark:text-[#f4ede1]">
                  {link.sourceName} ⟷ {link.targetName}
                </div>

                <p className="text-xs text-slate-600 dark:text-[#cfc1ab] leading-relaxed">
                  Share {link.mutualCount} mutual connections in the network. {link.rationale}
                </p>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs flex justify-end gap-3">
                  <button
                    onClick={() => onNavigateToGraph(link.sourceId)}
                    className="text-cyan-600 dark:text-[#dfd5bf] hover:underline font-medium"
                  >
                    View {link.sourceName} →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
