'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Copy, RefreshCw, ShieldAlert, FileText } from 'lucide-react';
import { ModerationReportView, ReportModerationStatus } from '@/types/publicSafety';

export const CitizenReportModeration: React.FC = () => {
  const [reports, setReports] = useState<ModerationReportView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyRef, setBusyRef] = useState<string | null>(null);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('crimegraph-investigator-token') || '';
      const res = await fetch('/api/reports/moderate', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setError(data?.error || 'Could not load citizen reports.');
      } else {
        setReports(data.reports || []);
      }
    } catch {
      setError('Failed to connect to moderation endpoint.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const updateStatus = async (referenceNumber: string, status: ReportModerationStatus, note?: string) => {
    setBusyRef(referenceNumber);
    try {
      const token = localStorage.getItem('crimegraph-investigator-token') || '';
      const res = await fetch('/api/reports/moderate', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ referenceNumber, status, moderationNote: note }),
      });
      const data = await res.json();
      if (res.ok && data?.ok && data.report) {
        setReports((prev) =>
          prev.map((r) => (r.referenceNumber === referenceNumber ? data.report : r))
        );
      }
    } finally {
      setBusyRef(null);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0F294A]">Citizen Report Moderation Queue</h2>
          <p className="text-xs text-slate-600 mt-1">
            Only approved citizen reports influence Production ScamCheck advisories. Reporter contact info stays hidden.
          </p>
        </div>
        <button
          onClick={fetchReports}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0F294A] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-500 p-6 bg-white rounded-2xl border border-slate-200">
          Loading moderation queue...
        </div>
      ) : reports.length === 0 ? (
        <div className="text-sm text-slate-500 p-8 bg-white rounded-2xl border border-slate-200 text-center">
          No citizen scam reports submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r.referenceNumber} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#0F294A]">{r.referenceNumber}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {r.category}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      r.status === 'approved_for_awareness'
                        ? 'bg-green-100 text-green-800 border-green-200'
                        : r.status === 'flagged_duplicate'
                        ? 'bg-orange-100 text-orange-800 border-orange-200'
                        : r.status === 'dismissed'
                        ? 'bg-red-100 text-red-800 border-red-200'
                        : 'bg-blue-100 text-blue-800 border-blue-200'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  Incident: {r.incidentDate} • Masked ID: {r.maskedIdentifier || 'N/A'}
                </span>
              </div>

              <p className="text-sm text-slate-800">{r.description}</p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                {r.approxAmountLost && <span>Amount: {r.approxAmountLost}</span>}
                {r.evidenceMeta && (
                  <span className="inline-flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    {r.evidenceMeta.fileName} ({Math.round(r.evidenceMeta.sizeBytes / 1024)} KB)
                  </span>
                )}
                {r.duplicateOfReference && (
                  <span className="text-orange-700 font-semibold">Duplicate of: {r.duplicateOfReference}</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <button
                  disabled={busyRef === r.referenceNumber}
                  onClick={() => updateStatus(r.referenceNumber, 'approved_for_awareness', 'Verified pattern suitable for citizen caution advisory.')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve for Awareness</span>
                </button>
                <button
                  disabled={busyRef === r.referenceNumber}
                  onClick={() => updateStatus(r.referenceNumber, 'flagged_duplicate', 'Marked duplicate during moderator triage.')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Flag Duplicate</span>
                </button>
                <button
                  disabled={busyRef === r.referenceNumber}
                  onClick={() => updateStatus(r.referenceNumber, 'dismissed', 'Dismissed by moderator.')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Dismiss</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
