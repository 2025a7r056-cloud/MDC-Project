'use client';

import React, { useState } from 'react';
import {
  Flag,
  Upload,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Search,
  Loader2,
  Lock,
} from 'lucide-react';
import {
  Language,
  ScamReportCategory,
  ScamReportPublicSummary,
} from '@/types/publicSafety';
import { TRANSLATIONS } from '@/lib/i18n';

interface ReportScamPageProps {
  language: Language;
}

export const ReportScamPage: React.FC<ReportScamPageProps> = ({ language }) => {
  const t = TRANSLATIONS[language];

  const [category, setCategory] = useState<ScamReportCategory>('upi_scam');
  const [identifier, setIdentifier] = useState('');
  const [description, setDescription] = useState('');
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().slice(0, 10));
  const [approxAmountLost, setApproxAmountLost] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<{
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    contentBase64: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<ScamReportPublicSummary | null>(null);
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null);

  // Reference status lookup
  const [lookupRef, setLookupRef] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<ScamReportPublicSummary | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const formatModerationStatus = (status: ScamReportPublicSummary['status']) => {
    switch (status) {
      case 'approved_for_awareness':
        return language === 'hi' ? 'स्वीकृत (समुदाय जागरूकता हेतु)' : 'APPROVED FOR AWARENESS';
      case 'flagged_duplicate':
        return language === 'hi' ? 'डुप्लिकेट के रूप में चिह्नित' : 'LINKED AS DUPLICATE';
      case 'dismissed':
        return language === 'hi' ? 'समीक्षा के बाद बंद' : 'DISMISSED BY MODERATOR';
      default:
        return language === 'hi' ? 'एडमिन समीक्षाधीन' : 'PENDING MODERATOR REVIEW';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setEvidenceFile(null);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg(
        language === 'hi'
          ? 'फ़ाइल का आकार 2 MB से कम होना चाहिए।'
          : 'Evidence file must be under 2 MB.'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setEvidenceFile({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        contentBase64: typeof reader.result === 'string' ? reader.result : '',
      });
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 15) {
      setErrorMsg(
        language === 'hi'
          ? 'कृपया कम से कम 15 अक्षरों में घटना का विवरण लिखें।'
          : 'Please describe what happened in at least 15 characters.'
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setDuplicateNotice(null);

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          identifier: identifier.trim() || undefined,
          description: description.trim(),
          incidentDate,
          approxAmountLost: approxAmountLost.trim() || undefined,
          contactDetails: contactDetails.trim() || undefined,
          evidence: evidenceFile || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setErrorMsg(data?.error || 'Unable to submit report right now.');
      } else {
        setSubmittedSummary(data.report);
        if (data.isDuplicate) {
          setDuplicateNotice(data.message);
        }
        setLookupRef(data.report.referenceNumber);
        setIdentifier('');
        setDescription('');
        setApproxAmountLost('');
        setContactDetails('');
        setEvidenceFile(null);
      }
    } catch {
      setErrorMsg('Network error submitting your report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupRef.trim()) return;
    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);

    try {
      const res = await fetch(`/api/reports?ref=${encodeURIComponent(lookupRef.trim())}`);
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setLookupError(data?.error || 'Reference number not found.');
      } else {
        setLookupResult(data.report);
      }
    } catch {
      setLookupError('Unable to check report status right now.');
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 animate-fade-up">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
            <Flag className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F294A]">
              {t.reportPage.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5">
              {t.reportPage.subtitle}
            </p>
          </div>
        </div>

        {submittedSummary ? (
          <div className="rounded-3xl bg-green-50 border-2 border-green-300 p-6 sm:p-8 space-y-4 animate-fade-up">
            <div className="flex items-center gap-3 text-green-900">
              <CheckCircle2 className="w-8 h-8 text-green-600 shrink-0" />
              <h2 className="text-xl font-bold">{t.reportPage.successTitle}</h2>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-green-200 space-y-1">
              <div className="text-xs font-bold uppercase text-slate-500">
                {t.reportPage.refLabel}
              </div>
              <div className="text-2xl font-mono font-extrabold text-[#0F294A]">
                {submittedSummary.referenceNumber}
              </div>
              <div className="text-xs font-semibold text-teal-800">
                Status: {formatModerationStatus(submittedSummary.status)}
              </div>
            </div>

            {duplicateNotice && (
              <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 text-xs sm:text-sm font-semibold text-orange-950">
                {duplicateNotice}
              </div>
            )}

            <p className="text-sm text-green-900">{submittedSummary.privacyNote}</p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSubmittedSummary(null)}
                className="px-6 py-3 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] text-white text-sm font-bold transition cursor-pointer"
              >
                {t.reportPage.reportAnother}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Category Selection Grid */}
            <div>
              <label className="block text-sm font-bold text-[#0F294A] mb-2.5">
                {t.reportPage.categoryLabel}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {t.reportPage.categories.map((cat) => {
                  const selected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id as ScamReportCategory)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                        selected
                          ? 'bg-[#0F294A] text-white border-[#0F294A] shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Identifier */}
            <div>
              <label htmlFor="report-identifier" className="block text-sm font-bold text-[#0F294A] mb-1.5">
                {t.reportPage.identifierLabel}
              </label>
              <input
                id="report-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={t.reportPage.identifierPlaceholder}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0F294A] focus:outline-none text-sm"
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="report-desc" className="block text-sm font-bold text-[#0F294A] mb-1.5">
                {t.reportPage.descriptionLabel} *
              </label>
              <textarea
                id="report-desc"
                rows={4}
                required
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={t.reportPage.descriptionPlaceholder}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0F294A] focus:outline-none text-sm"
              />
            </div>

            {/* Date & Approx Amount Lost */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="report-date" className="block text-sm font-bold text-[#0F294A] mb-1.5">
                  {t.reportPage.dateLabel}
                </label>
                <input
                  id="report-date"
                  type="date"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0F294A] focus:outline-none text-sm"
                />
              </div>

              <div>
                <label htmlFor="report-amount" className="block text-sm font-bold text-[#0F294A] mb-1.5">
                  {t.reportPage.amountLabel}
                </label>
                <input
                  id="report-amount"
                  type="text"
                  value={approxAmountLost}
                  onChange={(e) => setApproxAmountLost(e.target.value)}
                  placeholder={t.reportPage.amountPlaceholder}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0F294A] focus:outline-none text-sm"
                />
              </div>
            </div>

            {/* Evidence Upload & Optional Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-[#0F294A] mb-1.5">
                  {t.reportPage.evidenceLabel}
                </label>
                <label className="flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-blue-50/40 cursor-pointer text-xs text-slate-700">
                  <Upload className="w-4 h-4 text-[#0F294A] shrink-0" />
                  <span className="truncate">
                    {evidenceFile ? evidenceFile.fileName : t.reportPage.evidenceHint}
                  </span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label htmlFor="report-contact" className="block text-sm font-bold text-[#0F294A] mb-1.5">
                  {t.reportPage.contactLabel}
                </label>
                <input
                  id="report-contact"
                  type="text"
                  value={contactDetails}
                  onChange={(e) => setContactDetails(e.target.value)}
                  placeholder={t.reportPage.contactPlaceholder}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0F294A] focus:outline-none text-sm"
                />
              </div>
            </div>

            {/* Privacy Notice */}
            <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 flex items-start gap-3">
              <Lock className="w-5 h-5 text-[#0F294A] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-[#0F294A]">{t.reportPage.privacyTitle}</div>
                <p className="text-xs sm:text-sm text-slate-700 mt-1">{t.reportPage.privacyText}</p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] disabled:opacity-60 text-white font-bold text-base transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{t.reportPage.submittingBtn}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>{t.reportPage.submitBtn}</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Reference Status Lookup */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-bold text-[#0F294A]">{t.reportPage.lookupTitle}</h2>
        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={lookupRef}
            onChange={(e) => setLookupRef(e.target.value)}
            placeholder={t.reportPage.lookupPlaceholder}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0F294A] focus:outline-none text-sm font-mono"
          />
          <button
            type="submit"
            disabled={lookupLoading}
            className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{t.reportPage.lookupBtn}</span>
          </button>
        </form>

        {lookupError && <p className="text-sm text-red-700 font-medium">{lookupError}</p>}

        {lookupResult && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm space-y-1.5">
            <div className="font-bold text-[#0F294A]">
              {lookupResult.referenceNumber} — {formatModerationStatus(lookupResult.status)}
            </div>
            <div className="text-slate-600">
              Incident Date: {lookupResult.incidentDate} • Evidence attached:{' '}
              {lookupResult.hasEvidence ? 'Yes (stored privately)' : 'No'}
            </div>
            {lookupResult.duplicateOfReference && (
              <div className="text-xs font-semibold text-orange-800">
                Linked to earlier report: {lookupResult.duplicateOfReference}
              </div>
            )}
            {lookupResult.moderationNote && (
              <div className="text-xs text-slate-700">Moderator Note: {lookupResult.moderationNote}</div>
            )}
            <div className="text-xs text-slate-500">{lookupResult.privacyNote}</div>
          </div>
        )}
      </div>
    </div>
  );
};
