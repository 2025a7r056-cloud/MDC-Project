'use client';

import React, { useEffect, useState } from 'react';
import {
  SearchCheck,
  Phone,
  QrCode,
  Globe,
  Mail,
  Wallet,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Loader2,
  Flag,
  Share2,
  Info,
  Upload,
  Check,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  Language,
  ScamCheckResponse,
  ScamCheckType,
  ScamReportCategory,
  ScamReportPublicSummary,
} from '@/types/publicSafety';
import { SAMPLE_QUICK_TESTS } from '@/data/scamSafetyData';
import { TRANSLATIONS } from '@/lib/i18n';
import { SimpleNetworkView } from './SimpleNetworkView';

interface ScamCheckAIProps {
  language: Language;
  initialQuery?: string;
  initialType?: ScamCheckType;
  onOpenAdvancedInvestigation?: () => void;
}

export const ScamCheckAI: React.FC<ScamCheckAIProps> = ({
  language,
  initialQuery = '',
  initialType = 'auto',
  onOpenAdvancedInvestigation,
}) => {
  const t = TRANSLATIONS[language];
  const [value, setValue] = useState(initialQuery);
  const [checkType, setCheckType] = useState<ScamCheckType>(initialType);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ScamCheckResponse | null>(null);
  const [showNetwork, setShowNetwork] = useState(false);

  // Inline Section D Report State
  const [reportCategory, setReportCategory] = useState<ScamReportCategory>('upi_scam');
  const [reportDescription, setReportDescription] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
  const [reportContact, setReportContact] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<{
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    contentBase64: string;
  } | null>(null);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportSuccess, setReportSuccess] = useState<ScamReportPublicSummary | null>(null);

  const runCheck = async (valToCheck: string, typeToUse: ScamCheckType) => {
    const clean = valToCheck.trim();
    if (!clean) {
      setErrorMsg(t.hero.inputErrorEmpty);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setShowNetwork(false);
    setReportSuccess(null);
    setReportError(null);

    try {
      const res = await fetch('/api/scamcheck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: clean, type: typeToUse }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setErrorMsg(data?.error || 'Could not complete check. Please verify the format.');
        setResult(null);
      } else {
        setResult(data as ScamCheckResponse);
        // Pick matching default category for inline report convenience
        const dt = (data as ScamCheckResponse).detectedType;
        if (dt === 'phone') setReportCategory('fake_call');
        else if (dt === 'upi') setReportCategory('upi_scam');
        else if (dt === 'url') setReportCategory('phishing_website');
        else if (dt === 'email') setReportCategory('job_scam');
        else if (dt === 'crypto') setReportCategory('investment_scam');
      }
    } catch {
      setErrorMsg('Network error while checking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery.trim()) {
      setValue(initialQuery);
      setCheckType(initialType);
      runCheck(initialQuery, initialType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, initialType]);

  const handleEvidenceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setEvidenceFile(null);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setReportError('Evidence file must be under 2 MB.');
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
      setReportError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleInlineReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportDescription.trim().length < 15) {
      setReportError(
        language === 'hi'
          ? 'कृपया कम से कम 15 अक्षरों में घटना का विवरण लिखें।'
          : 'Please provide a short description (at least 15 characters).'
      );
      return;
    }

    setReportSubmitting(true);
    setReportError(null);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: reportCategory,
          identifier: result?.checkedValue || value,
          description: reportDescription.trim(),
          incidentDate: reportDate,
          contactDetails: reportContact.trim() || undefined,
          evidence: evidenceFile || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setReportError(data?.error || 'Could not submit report.');
      } else {
        setReportSuccess(data.report);
        setReportDescription('');
        setReportContact('');
        setEvidenceFile(null);
      }
    } catch {
      setReportError('Network error submitting report. Please try again.');
    } finally {
      setReportSubmitting(false);
    }
  };

  const categoryBannerStyle = (cat: ScamCheckResponse['category']) => {
    switch (cat) {
      case 'known_warning':
        return {
          wrap: 'bg-red-50 border-red-300 text-red-950',
          badge: 'bg-red-600 text-white',
          icon: ShieldAlert,
          iconColor: 'text-red-600',
        };
      case 'caution':
        return {
          wrap: 'bg-orange-50 border-orange-300 text-orange-950',
          badge: 'bg-orange-600 text-white',
          icon: AlertTriangle,
          iconColor: 'text-orange-600',
        };
      case 'no_known_reports':
        return {
          wrap: 'bg-green-50 border-green-300 text-green-950',
          badge: 'bg-green-600 text-white',
          icon: CheckCircle2,
          iconColor: 'text-green-600',
        };
      case 'unable_to_verify':
        return {
          wrap: 'bg-slate-100 border-slate-300 text-slate-900',
          badge: 'bg-[#0F294A] text-white',
          icon: HelpCircle,
          iconColor: 'text-[#0F294A]',
        };
    }
  };

  const types: { id: ScamCheckType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'auto', label: t.scamCheck.autoOption, icon: SearchCheck },
    { id: 'phone', label: t.hero.quickOptions.phone, icon: Phone },
    { id: 'upi', label: t.hero.quickOptions.upi, icon: QrCode },
    { id: 'url', label: t.hero.quickOptions.url, icon: Globe },
    { id: 'email', label: t.hero.quickOptions.email, icon: Mail },
    { id: 'crypto', label: t.hero.quickOptions.crypto, icon: Wallet },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 animate-fade-up">
      {/* Input Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-9 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F294A]">{t.scamCheck.title}</h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">{t.scamCheck.subtitle}</p>
        </div>

        {/* Category Selector */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            {t.scamCheck.typeLabel}
          </label>
          <div className="flex flex-wrap gap-2">
            {types.map((item) => {
              const Icon = item.icon;
              const active = checkType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCheckType(item.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-[#0F294A] text-white border-[#0F294A] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCheck(value, checkType);
          }}
          className="space-y-3"
        >
          <label htmlFor="scamcheck-input" className="block text-sm font-semibold text-[#0F294A]">
            {t.scamCheck.inputLabel}
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="scamcheck-input"
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={t.hero.placeholder}
              className="flex-1 px-4 py-3.5 rounded-xl border-2 border-slate-200 focus:border-[#0F294A] focus:outline-none text-base text-slate-900 bg-slate-50 focus:bg-white transition"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3.5 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] disabled:opacity-60 text-white font-bold text-base transition flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{t.scamCheck.checkingBtn}</span>
                </>
              ) : (
                <>
                  <span>{t.scamCheck.submitBtn}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </form>

        {/* Demo Quick Sample Buttons */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>{t.scamCheck.sampleTitle}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_QUICK_TESTS.map((sample) => (
              <button
                key={sample.value}
                type="button"
                onClick={() => {
                  setValue(sample.value);
                  setCheckType(sample.type);
                  runCheck(sample.value, sample.type);
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-50/70 hover:bg-blue-100 text-[#0F294A] border border-blue-200 text-xs font-medium transition cursor-pointer"
                title={sample.hintEn}
              >
                {language === 'hi' ? sample.labelHi : sample.labelEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Intelligent Results Page (Sections A, B, C, D) */}
      {result && (
        <div className="space-y-6 animate-fade-up">
          {/* A. CHECK RESULT */}
          {(() => {
            const style = categoryBannerStyle(result.category);
            const Icon = style.icon;
            return (
              <div className={`rounded-3xl border-2 p-6 sm:p-8 shadow-sm ${style.wrap}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                    {t.scamCheck.resultSectionA}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 text-xs font-semibold text-slate-700 border border-slate-200">
                    <Info className="w-3.5 h-3.5 text-teal-600" />
                    <span>{language === 'hi' ? result.dataSourceLabelHi : result.dataSourceLabel}</span>
                  </span>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-2xl bg-white shadow-xs shrink-0">
                    <Icon className={`w-8 h-8 ${style.iconColor}`} />
                  </div>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold">
                      {language === 'hi' ? result.categoryTitleHi : result.categoryTitle}
                    </h2>
                    <p className="text-sm sm:text-base mt-2 leading-relaxed opacity-90">
                      {language === 'hi' ? result.confidenceNoteHi : result.confidenceNote}
                    </p>
                  </div>
                </div>

                <p className="mt-5 pt-4 border-t border-black/10 text-xs font-medium opacity-85">
                  {t.scamCheck.fairnessNotice}
                </p>
              </div>
            );
          })()}

          {/* B. ANALYSIS */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
            <h3 className="text-lg font-bold text-[#0F294A] border-b border-slate-100 pb-3">
              {t.scamCheck.resultSectionB}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-bold uppercase text-slate-500">
                  {t.scamCheck.whatWasChecked}
                </div>
                <p className="text-sm text-slate-800 mt-1.5">
                  {language === 'hi' ? result.analysis.whatWasCheckedHi : result.analysis.whatWasChecked}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-bold uppercase text-slate-500">
                  {t.scamCheck.whatWasFound}
                </div>
                <p className="text-sm text-slate-800 mt-1.5">
                  {language === 'hi' ? result.analysis.whatWasFoundHi : result.analysis.whatWasFound}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-bold uppercase text-slate-500">
                  {t.scamCheck.verifiedStatus}
                </div>
                <p className="text-sm text-slate-800 mt-1.5">
                  {language === 'hi'
                    ? result.analysis.verifiedComplaintsStatusHi
                    : result.analysis.verifiedComplaintsStatus}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-bold uppercase text-slate-500">
                  {t.scamCheck.communityReports}
                </div>
                <p className="text-2xl font-extrabold text-[#0F294A] mt-1">
                  {result.analysis.unverifiedCommunityReportsCount}
                </p>
              </div>
            </div>

            {/* Suspicious Indicators */}
            <div className="p-4 rounded-2xl bg-orange-50/50 border border-orange-200">
              <div className="text-xs font-bold uppercase text-orange-900 mb-2">
                {t.scamCheck.suspiciousIndicators}
              </div>
              {(language === 'hi'
                ? result.analysis.suspiciousIndicatorsHi
                : result.analysis.suspiciousIndicators
              ).length > 0 ? (
                <ul className="space-y-1.5 text-sm text-slate-800 list-disc pl-5">
                  {(language === 'hi'
                    ? result.analysis.suspiciousIndicatorsHi
                    : result.analysis.suspiciousIndicators
                  ).map((ind, idx) => (
                    <li key={idx}>{ind}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-700">{t.scamCheck.noIndicators}</p>
              )}
            </div>

            {/* Unavailable Info */}
            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200">
              <div className="text-xs font-bold uppercase text-[#0F294A] mb-2">
                {t.scamCheck.unavailableInfo}
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                {(language === 'hi'
                  ? result.analysis.unavailableInformationHi
                  : result.analysis.unavailableInformation
                ).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Optional Simplified Connected Network Toggle */}
            {result.relatedNetwork && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowNetwork(!showNetwork)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 text-sm font-bold transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.scamCheck.seeNetworkBtn}</span>
                </button>

                {showNetwork && (
                  <SimpleNetworkView
                    language={language}
                    initialCluster={result.relatedNetwork}
                    onOpenAdvancedInvestigation={onOpenAdvancedInvestigation}
                    embedded
                  />
                )}
              </div>
            )}
          </div>

          {/* C. SAFETY RECOMMENDATIONS */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
            <h3 className="text-lg font-bold text-[#0F294A] border-b border-slate-100 pb-3">
              {t.scamCheck.resultSectionC}
            </h3>
            <ul className="space-y-3">
              {(language === 'hi' ? result.recommendationsHi : result.recommendations).map((rec, i) => (
                <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-slate-800">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* D. REPORT OPTION */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <Flag className="w-5 h-5 text-red-600" />
              <h3 className="text-lg font-bold text-[#0F294A]">{t.scamCheck.resultSectionD}</h3>
            </div>

            {reportSuccess ? (
              <div className="p-6 rounded-2xl bg-green-50 border border-green-300 space-y-2">
                <div className="flex items-center gap-2 text-green-800 font-bold text-base">
                  <Check className="w-5 h-5" />
                  <span>{t.reportPage.successTitle}</span>
                </div>
                <p className="text-sm text-green-900">
                  {t.reportPage.refLabel}:{' '}
                  <span className="font-mono font-bold px-2 py-0.5 rounded bg-white border border-green-300">
                    {reportSuccess.referenceNumber}
                  </span>
                </p>
                <p className="text-xs text-green-800">{reportSuccess.privacyNote}</p>
              </div>
            ) : (
              <form onSubmit={handleInlineReportSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      {t.reportPage.categoryLabel}
                    </label>
                    <select
                      value={reportCategory}
                      onChange={(e) => setReportCategory(e.target.value as ScamReportCategory)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#0F294A]"
                    >
                      {t.reportPage.categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      {t.reportPage.dateLabel}
                    </label>
                    <input
                      type="date"
                      value={reportDate}
                      onChange={(e) => setReportDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#0F294A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    {t.reportPage.descriptionLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    placeholder={t.reportPage.descriptionPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#0F294A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      {t.reportPage.evidenceLabel}
                    </label>
                    <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-blue-50/40 cursor-pointer text-xs text-slate-700">
                      <Upload className="w-4 h-4 text-[#0F294A]" />
                      <span className="truncate">
                        {evidenceFile ? evidenceFile.fileName : t.reportPage.evidenceHint}
                      </span>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"
                        onChange={handleEvidenceChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      {t.reportPage.contactLabel}
                    </label>
                    <input
                      type="text"
                      value={reportContact}
                      onChange={(e) => setReportContact(e.target.value)}
                      placeholder={t.reportPage.contactPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#0F294A]"
                    />
                  </div>
                </div>

                {reportError && (
                  <p className="text-xs font-semibold text-red-700">{reportError}</p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <p className="text-xs text-slate-500">{t.reportPage.privacyText}</p>
                  <button
                    type="submit"
                    disabled={reportSubmitting}
                    className="px-6 py-3 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] text-white text-sm font-bold transition shrink-0 cursor-pointer"
                  >
                    {reportSubmitting ? t.reportPage.submittingBtn : t.scamCheck.reportCta}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
