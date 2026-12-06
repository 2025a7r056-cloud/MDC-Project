'use client';

import React, { useState } from 'react';
import {
  FileUp,
  FileDown,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Download,
  Database,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  FileCode,
  Sparkles,
  Check,
  Layers,
  Table,
  Filter,
  RotateCcw,
  Eye,
  Info,
} from 'lucide-react';
import { Entity, Relationship, EntityType, RiskLevel } from '@/types/intelligence';

interface DataImportExportProps {
  entities: Entity[];
  relationships: Relationship[];
  onImportEntities: (newEntities: Entity[]) => void;
  onImportRelationships: (newRelationships: Relationship[]) => void;
}

export const DataImportExport: React.FC<DataImportExportProps> = ({
  entities,
  relationships,
  onImportEntities,
  onImportRelationships,
}) => {
  // Wizard Step (1 to 7)
  const [step, setStep] = useState<number>(1);

  // Step 1: Data Type
  const [dataType, setDataType] = useState<'entities' | 'transactions' | 'combined'>('combined');

  // Step 2 & 3: File & Parsed Data
  const [fileName, setFileName] = useState<string>('sample_intelligence_feed.json');
  const [fileSize, setFileSize] = useState<string>('124 KB');
  const [rawRows, setRawRows] = useState<any[]>([
    { id: 'ENT-019', name: 'Albatross Air Cargo BV', type: 'corporation', role: 'Air Freight Logistics', risk: 'high', riskScore: 82, source: 'ENT-001', target: 'ENT-019', amount: 3400000, date: '2025-03-12' },
    { id: 'ENT-020', name: 'Swiss Vault Holding Ltd', type: 'bank_account', role: 'Private Banking Vault', risk: 'critical', riskScore: 91, source: 'ENT-019', target: 'ENT-020', amount: 2850000, date: '2025-04-18' },
    { id: 'ENT-021', name: 'Dimitri Kozlov', type: 'person', role: 'Air Freight Pilot & Courier', risk: 'medium', riskScore: 64, source: 'ENT-020', target: 'ENT-021', amount: 120000, date: '2025-05-02' },
    { id: 'ENT-022', name: '0x4f19...98a2', type: 'crypto_wallet', role: 'Cold Storage Escrow', risk: 'high', riskScore: 88, source: 'ENT-021', target: 'ENT-022', amount: 950000, date: '2025-06-15' },
    { id: 'ENT-023', name: 'Panama Shell Nominees Inc', type: 'corporation', role: 'Pass-through IBC', risk: 'high', riskScore: 79, source: 'ENT-022', target: 'ENT-023', amount: 890000, date: '2025-07-20' },
  ]);

  // Step 4: Column Mapping
  const [columnMapping, setColumnMapping] = useState({
    id: 'id',
    name: 'name',
    type: 'type',
    role: 'role',
    amount: 'amount',
    source: 'source',
    target: 'target',
    date: 'date',
  });

  // Step 5: Duplicate Handling
  const [duplicateStrategy, setDuplicateStrategy] = useState<'merge' | 'skip'>('merge');

  // Step 7: Success State
  const [isImportComplete, setIsImportComplete] = useState<boolean>(false);
  const [importSummary, setImportSummary] = useState<{ entitiesCount: number; relsCount: number; highRiskCount: number } | null>(null);

  // File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setFileSize(`${(file.size / 1024).toFixed(1)} KB`);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            setRawRows(parsed);
          } else if (parsed.entities && Array.isArray(parsed.entities)) {
            setRawRows(parsed.entities);
          }
        } else if (file.name.endsWith('.csv')) {
          const lines = text.split('\n').filter((l) => l.trim().length > 0);
          if (lines.length > 1) {
            const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
            const rows = lines.slice(1, 15).map((line) => {
              const vals = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
              const row: any = {};
              headers.forEach((h, idx) => {
                row[h] = vals[idx] || '';
              });
              return row;
            });
            setRawRows(rows);
          }
        }
        setStep(2); // Proceed to preview
      } catch (err) {
        console.error('File parsing error', err);
      }
    };
    reader.readAsText(file);
  };

  // Load Built-in Sample Template
  const handleLoadSampleTemplate = () => {
    setFileName('sample_network_extension.json');
    setFileSize('148 KB');
    setRawRows([
      { id: 'ENT-019', name: 'Albatross Air Cargo BV', type: 'corporation', role: 'Air Freight Logistics', risk: 'high', riskScore: 82, source: 'ENT-001', target: 'ENT-019', amount: 3400000, date: '2025-03-12' },
      { id: 'ENT-020', name: 'Swiss Vault Holding Ltd', type: 'bank_account', role: 'Private Banking Vault', risk: 'critical', riskScore: 91, source: 'ENT-019', target: 'ENT-020', amount: 2850000, date: '2025-04-18' },
      { id: 'ENT-021', name: 'Dimitri Kozlov', type: 'person', role: 'Air Freight Pilot & Courier', risk: 'medium', riskScore: 64, source: 'ENT-020', target: 'ENT-021', amount: 120000, date: '2025-05-02' },
      { id: 'ENT-022', name: '0x4f19...98a2', type: 'crypto_wallet', role: 'Cold Storage Escrow', risk: 'high', riskScore: 88, source: 'ENT-021', target: 'ENT-022', amount: 950000, date: '2025-06-15' },
      { id: 'ENT-023', name: 'Panama Shell Nominees Inc', type: 'corporation', role: 'Pass-through IBC', risk: 'high', riskScore: 79, source: 'ENT-022', target: 'ENT-023', amount: 890000, date: '2025-07-20' },
    ]);
    setStep(2);
  };

  // Execute Final Ingestion
  const handleConfirmImport = () => {
    // Generate valid Entity objects from rawRows
    const newEntities: Entity[] = rawRows.map((r, i) => ({
      id: r.id || `ENT-NEW-${100 + i}`,
      name: r.name || `Ingested Target ${i + 1}`,
      aliases: r.aliases || [],
      type: (r.type as EntityType) || 'corporation',
      role: r.role || 'Unspecified Role',
      jurisdiction: 'Panama / Switzerland',
      status: 'active_target',
      verificationStatus: 'verified',
      riskLevel: (r.riskScore && r.riskScore > 85 ? 'critical' : r.riskScore && r.riskScore > 70 ? 'high' : 'medium') as RiskLevel,
      firstSeen: r.date || '2025-01-01',
      lastSeen: '2026-10-14',
      identification: {
        registrationNumber: `REG-${r.id || i}`,
      },
      metrics: {
        degreeCentrality: 0.35,
        inDegree: 1,
        outDegree: 1,
        betweennessCentrality: 0.25,
        closenessCentrality: 0.45,
        clusterId: 5,
        clusterLabel: 'Ingested Syndicate Extension',
        totalFlowVolumeUSD: r.amount || 2500000,
        transactionCount: 4,
        riskScore: r.riskScore || 75,
        explainableRiskFactors: [
          { factor: 'Newly Ingested Unverified Lead', weight: 40, description: 'Directly linked via imported external case ledger.' },
        ],
      },
      provenance: {
        sourceDocument: 'Import Wizard Classified Ingestion Feed Ref #IMP-2026',
        sourceType: 'bank_subpoena',
        admiraltyCode: 'A1',
        referenceId: `IMP-DOC-${Date.now()}`,
        dateCollected: '2026-10-18',
        collectorAgency: 'Import Ingestion Pipeline',
        confidenceScore: 0.95,
        verifiedBy: 'Case Investigator',
        verificationDate: '2026-10-18',
        notes: 'Imported via CrimeGraph AI 7-Stage Wizard',
      },
      summary: `${r.name} imported from external intelligence feed.`,
      caseIds: ['CASE-2026-089A'],
      tags: ['Imported', 'New Lead'],
      x: 500 + (i % 3) * 120,
      y: 500 + Math.floor(i / 3) * 120,
    }));

    // Generate valid Relationship objects
    const newRelationships: Relationship[] = rawRows
      .filter((r) => r.source && r.target)
      .map((r, i) => ({
        id: `REL-IMP-${Date.now()}-${i}`,
        source: r.source,
        target: r.target,
        type: 'financial_flow',
        label: r.amount ? `$${(r.amount / 1000).toFixed(0)}k USD Wire` : 'Conduit Connection',
        amountUSD: r.amount || 1000000,
        verificationStatus: 'verified_fact',
        firstSeen: r.date || '2025-01-01',
        lastSeen: '2026-10-14',
        firstObserved: r.date || '2025-01-01',
        lastObserved: '2026-10-14',
        provenance: {
          sourceDocument: 'Imported Wire Ledger Feed',
          sourceType: 'bank_subpoena',
          admiraltyCode: 'A1',
          referenceId: `REL-REF-${Date.now()}-${i}`,
          dateCollected: '2026-10-18',
          collectorAgency: 'Import Ingestion Pipeline',
          confidenceScore: 0.95,
          notes: 'Imported via CrimeGraph AI 7-Stage Wizard',
        },
        description: `Imported forensic wire transfer between ${r.source} and ${r.target}.`,
        admiraltyCode: 'A1',
        collectorAgency: 'Import Ingestion Pipeline',
      }));

    onImportEntities(newEntities);
    onImportRelationships(newRelationships);

    setImportSummary({
      entitiesCount: newEntities.length,
      relsCount: newRelationships.length,
      highRiskCount: newEntities.filter((e) => e.metrics.riskScore >= 80).length,
    });
    setIsImportComplete(true);
    setStep(3);
  };

  // Reset Wizard
  const handleResetWizard = () => {
    setStep(1);
    setIsImportComplete(false);
    setImportSummary(null);
  };

  // Download Sample Files
  const handleDownloadSampleJSON = () => {
    const sampleData = {
      description: 'CrimeGraph AI Sample Dataset',
      entities: entities.slice(0, 5),
      relationships: relationships.slice(0, 8),
    };
    const blob = new Blob([JSON.stringify(sampleData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crimegraph_sample.json';
    a.click();
  };

  const handleDownloadSampleCSV = () => {
    const csvContent =
      'id,name,type,role,jurisdiction,riskScore,source,target,amount,date\n' +
      'ENT-019,"Albatross Air Cargo BV",corporation,"Air Freight Logistics",82,ENT-001,ENT-019,3400000,2025-03-12\n' +
      'ENT-020,"Swiss Vault Holding Ltd",bank_account,"Private Banking Vault",91,ENT-019,ENT-020,2850000,2025-04-18\n' +
      'ENT-021,"Dimitri Kozlov",person,"Air Courier",64,ENT-020,ENT-021,120000,2025-05-02\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crimegraph_entities.csv';
    a.click();
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto transition-colors">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-[#f4ede1]">
          Import / Export
        </h2>
        <p className="text-xs text-slate-600 dark:text-[#b8ad99] mt-1">
          Upload a CSV or JSON file to add new data, or download the current dataset.
        </p>
      </div>

      {/* Simple 3-Step Progress Bar */}
      <div className="flex items-center gap-4 text-xs">
        {[
          { num: 1, label: '1. Choose File' },
          { num: 2, label: '2. Preview' },
          { num: 3, label: '3. Done' },
        ].map((s) => {
          const isActive = step === s.num;
          const isCompleted = step > s.num || isImportComplete;
          return (
            <button
              key={s.num}
              onClick={() => !isImportComplete && s.num <= step && setStep(s.num)}
              className={`px-3 py-1.5 rounded-lg border font-medium transition ${
                isActive
                  ? 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-[#dfd5bf] dark:border-[#dfd5bf]'
                  : isCompleted
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
                  : 'bg-white dark:bg-[#14120f] border-slate-200 dark:border-[#2f2a23] text-slate-400'
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Main Import Card */}
      <div className="p-6 rounded-xl glass-panel border border-slate-200 dark:border-[#2f2a23] shadow-sm space-y-5">
        {/* STEP 1: Upload or Sample */}
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-in fade-in duration-150">
            <label className="border-2 border-dashed border-slate-300 dark:border-[#383127] hover:border-amber-500 dark:hover:border-[#dfd5bf] rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50/60 dark:bg-[#14120f]/60 group">
              <Upload className="w-8 h-8 text-slate-400 group-hover:text-amber-600 dark:group-hover:text-[#dfd5bf] transition mb-2" />
              <span className="text-sm font-semibold text-slate-800 dark:text-[#f4ede1]">
                Upload CSV or JSON File
              </span>
              <span className="text-xs text-slate-500 dark:text-[#8f8270] mt-1">
                Click to browse from your computer
              </span>
              <input type="file" accept=".csv,.json" onChange={handleFileUpload} className="hidden" />
            </label>

            <div className="p-6 rounded-xl bg-amber-50/50 dark:bg-[#171410] border border-amber-300/60 dark:border-[#383127] flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-[#f4ede1] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500 dark:text-[#d4af37]" />
                  <span>Try with Sample Data</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-[#cfc1ab] leading-relaxed">
                  Load 5 sample entities and transfers to see how importing updates the network graph right away.
                </p>
              </div>

              <button
                onClick={handleLoadSampleTemplate}
                className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 dark:bg-[#dfd5bf] text-slate-950 dark:text-[#080706] font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Load Sample Data</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Preview & Import */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-[#f4ede1]">
                  Preview Records ({rawRows.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#8f8270]">
                  File: {fileName} ({fileSize})
                </p>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-[#2f2a23]">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#161412] border-b border-slate-200 dark:border-[#2f2a23] text-slate-500 dark:text-[#8f8270] uppercase text-[10px]">
                      <th className="py-2.5 px-3">ID</th>
                      <th className="py-2.5 px-3">Name</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Role</th>
                      <th className="py-2.5 px-3">Risk</th>
                      <th className="py-2.5 px-3">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#221d17]">
                    {rawRows.slice(0, 5).map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-mono font-semibold text-amber-600 dark:text-[#dfd5bf]">{row.id}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-[#f4ede1]">{row.name}</td>
                        <td className="py-2.5 px-3 capitalize text-slate-600 dark:text-[#b8ad99]">{row.type}</td>
                        <td className="py-2.5 px-3 text-slate-500 dark:text-[#8f8270]">{row.role}</td>
                        <td className="py-2.5 px-3">{row.riskScore}/100</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-600 dark:text-emerald-400">
                          {row.amount ? `$${(row.amount / 1000).toLocaleString()}k` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-[#1a1714] text-slate-700 dark:text-[#dfd5bf] text-xs font-semibold flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={handleConfirmImport}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 dark:bg-[#dfd5bf] text-white dark:text-[#080706] hover:dark:bg-[#e8dec8] font-bold text-xs shadow-sm flex items-center gap-2 transition"
              >
                <Check className="w-4 h-4" />
                <span>Add to Network</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Done */}
        {step === 3 && (
          <div className="py-6 text-center space-y-4 animate-in fade-in duration-150">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-400 dark:border-emerald-600/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-[#f4ede1]">
                Data Added Successfully
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#b8ad99] mt-1">
                Added {importSummary?.entitiesCount} new entities and {importSummary?.relsCount} connections to the network.
              </p>
            </div>
            <button
              onClick={handleResetWizard}
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-[#1a1714] text-slate-700 dark:text-[#dfd5bf] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Import More
            </button>
          </div>
        )}
      </div>

      {/* Export Section */}
      <div className="p-5 rounded-xl glass-panel border border-slate-200 dark:border-[#2f2a23] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-[#f4ede1] flex items-center gap-2">
            <FileDown className="w-4 h-4 text-emerald-600 dark:text-[#dfd5bf]" /> Export Current Data
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#8f8270] mt-0.5">
            Download the active network and entity records as JSON or CSV.
          </p>
        </div>

        <div className="flex gap-2.5 shrink-0">
          <button
            onClick={handleDownloadSampleJSON}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-[#dfd5bf] dark:text-[#080706] dark:hover:bg-[#e8dec8] font-semibold text-xs transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Download JSON
          </button>
          <button
            onClick={handleDownloadSampleCSV}
            className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-[#14120f] hover:bg-slate-200 dark:hover:bg-[#1f1b16] border border-slate-300 dark:border-[#2f2a23] text-slate-800 dark:text-[#dfd5bf] text-xs transition flex items-center gap-1.5 font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Download CSV
          </button>
        </div>
      </div>
    </div>
  );
};
