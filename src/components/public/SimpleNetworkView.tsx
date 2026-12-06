'use client';

import React, { useEffect, useState } from 'react';
import {
  Phone,
  QrCode,
  Globe,
  Mail,
  Wallet,
  Layers,
  ArrowRight,
  HelpCircle,
  ShieldAlert,
  AlertTriangle,
  Info,
  Lock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Language, PublicNetworkCluster, SimpleNetworkNode } from '@/types/publicSafety';
import { PUBLIC_NETWORK_CLUSTERS } from '@/data/scamSafetyData';
import { TRANSLATIONS } from '@/lib/i18n';

interface SimpleNetworkViewProps {
  language: Language;
  initialCluster?: PublicNetworkCluster | null;
  onOpenAdvancedInvestigation?: () => void;
  embedded?: boolean;
}

export const SimpleNetworkView: React.FC<SimpleNetworkViewProps> = ({
  language,
  initialCluster,
  onOpenAdvancedInvestigation,
  embedded = false,
}) => {
  const t = TRANSLATIONS[language];
  const [clusters, setClusters] = useState<PublicNetworkCluster[]>(
    initialCluster ? [initialCluster] : PUBLIC_NETWORK_CLUSTERS
  );
  const [selectedClusterId, setSelectedClusterId] = useState<string>(
    initialCluster?.id || PUBLIC_NETWORK_CLUSTERS[0].id
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showAllConnections, setShowAllConnections] = useState<boolean>(false);

  useEffect(() => {
    if (initialCluster) {
      setClusters([initialCluster]);
      setSelectedClusterId(initialCluster.id);
      return;
    }

    fetch('/api/network')
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.clusters) && data.clusters.length > 0) {
          setClusters(data.clusters);
          setSelectedClusterId(data.clusters[0].id);
        }
      })
      .catch(() => {
        // Fallback smoothly to local demo clusters
      });
  }, [initialCluster]);

  const activeCluster = clusters.find((c) => c.id === selectedClusterId) || clusters[0];
  const selectedNode =
    activeCluster.nodes.find((n) => n.id === selectedNodeId) || activeCluster.nodes[0];

  const getNodeIcon = (kind: SimpleNetworkNode['kind']) => {
    switch (kind) {
      case 'phone':
        return Phone;
      case 'upi':
        return QrCode;
      case 'url':
        return Globe;
      case 'email':
        return Mail;
      case 'crypto':
        return Wallet;
      default:
        return Layers;
    }
  };

  const getRiskStyle = (riskTag: SimpleNetworkNode['riskTag']) => {
    if (riskTag === 'warning') {
      return {
        badge: 'bg-red-100 text-red-800 border-red-200',
        border: 'border-red-200 hover:border-red-400',
        ring: 'ring-2 ring-red-400 bg-red-50/70',
        iconBg: 'bg-red-100 text-red-700',
      };
    }
    if (riskTag === 'caution') {
      return {
        badge: 'bg-orange-100 text-orange-800 border-orange-200',
        border: 'border-orange-200 hover:border-orange-400',
        ring: 'ring-2 ring-orange-400 bg-orange-50/70',
        iconBg: 'bg-orange-100 text-orange-700',
      };
    }
    return {
      badge: 'bg-slate-100 text-slate-700 border-slate-200',
      border: 'border-slate-200 hover:border-blue-300',
      ring: 'ring-2 ring-blue-400 bg-blue-50/70',
      iconBg: 'bg-blue-100 text-[#0F294A]',
    };
  };

  return (
    <section
      className={`${
        embedded ? 'mt-6' : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10'
      } animate-fade-up`}
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>{t.networkView.privacyGuard}</span>
            </div>
            <h2 className="text-2xl font-bold text-[#0F294A]">{t.networkView.title}</h2>
            <p className="text-sm text-slate-600 mt-1">{t.networkView.subtitle}</p>
          </div>

          {clusters.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {clusters.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedClusterId(c.id);
                    setSelectedNodeId(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                    c.id === activeCluster.id
                      ? 'bg-[#0F294A] text-white border-[#0F294A]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50'
                  }`}
                >
                  {language === 'hi' ? c.titleHi : c.title}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Clear Legend */}
        <div className="flex flex-wrap items-center gap-4 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <span className="font-semibold text-[#0F294A]">{t.networkView.legendTitle}:</span>
          <span className="inline-flex items-center gap-1.5 text-red-800 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            {t.networkView.legendWarning}
          </span>
          <span className="inline-flex items-center gap-1.5 text-orange-800 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
            {t.networkView.legendCaution}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            {t.networkView.legendNeutral}
          </span>
        </div>

        {/* Simple Connected Entities Visual Row */}
        <div>
          <p className="text-xs font-medium text-slate-500 mb-3">{t.networkView.expandDetails}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeCluster.nodes.map((node) => {
              const Icon = getNodeIcon(node.kind);
              const style = getRiskStyle(node.riskTag);
              const isSelected = selectedNode.id === node.id;

              return (
                <button
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`text-left p-4 rounded-2xl border bg-white transition shadow-xs ${
                    isSelected ? style.ring : style.border
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${style.iconBg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${style.badge}`}>
                      {node.riskTag === 'warning'
                        ? language === 'hi'
                          ? 'चेतावनी'
                          : 'Warning'
                        : node.riskTag === 'caution'
                        ? language === 'hi'
                          ? 'सावधानी'
                          : 'Caution'
                        : language === 'hi'
                        ? 'पैटर्न'
                        : 'Pattern'}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#0F294A]">{node.label}</div>
                  <div className="text-xs font-mono text-slate-600 mt-1 break-all">
                    {node.maskedIdentifier}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Node Plain-English Detail Box */}
        <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-5">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[#0F294A] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-[#0F294A]">
                {selectedNode.label} ({selectedNode.maskedIdentifier})
              </div>
              <p className="text-sm text-slate-700 mt-1">
                {language === 'hi' ? selectedNode.summaryHi : selectedNode.summary}
              </p>
            </div>
          </div>
        </div>

        {/* Expandable Plain-Language Connections */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden">
          <button
            onClick={() => setShowAllConnections(!showAllConnections)}
            className="w-full px-5 py-3.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-sm font-semibold text-[#0F294A] transition"
          >
            <span>
              {language === 'hi'
                ? `ये आपस में कैसे जुड़े हैं (${activeCluster.edges.length} कनेक्शन)`
                : `How These Items Connect (${activeCluster.edges.length} plain-English links)`}
            </span>
            {showAllConnections ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAllConnections && (
            <div className="p-5 space-y-3 bg-white">
              {activeCluster.edges.map((edge) => {
                const fromNode = activeCluster.nodes.find((n) => n.id === edge.from);
                const toNode = activeCluster.nodes.find((n) => n.id === edge.to);
                return (
                  <div
                    key={edge.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#0F294A]">
                      <span>{fromNode?.label}</span>
                      <ArrowRight className="w-4 h-4 text-teal-600" />
                      <span className="px-2.5 py-0.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 text-xs">
                        {language === 'hi' ? edge.relationLabelHi : edge.relationLabel}
                      </span>
                      <ArrowRight className="w-4 h-4 text-teal-600" />
                      <span>{toNode?.label}</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {language === 'hi' ? edge.explanationHi : edge.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* "What does this mean?" Box */}
        <div className="rounded-2xl bg-teal-50/80 border border-teal-200 p-5 flex items-start gap-3">
          <HelpCircle className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-base font-bold text-[#0F294A]">
              {t.networkView.whatDoesThisMean}
            </h3>
            <p className="text-sm text-slate-700 mt-1 leading-relaxed">
              {language === 'hi' ? activeCluster.whatThisMeansHi : activeCluster.whatThisMeans}
            </p>
          </div>
        </div>

        {/* Optional Restricted Link to Advanced Investigation */}
        {onOpenAdvancedInvestigation && (
          <div className="pt-2 flex justify-end">
            <button
              onClick={onOpenAdvancedInvestigation}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition"
            >
              <Lock className="w-3.5 h-3.5 text-[#0F294A]" />
              <span>{t.networkView.advancedCta}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
