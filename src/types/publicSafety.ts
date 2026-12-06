export type Language = 'en' | 'hi';
export type AppMode = 'production' | 'demo';

export type ScamCheckType = 'auto' | 'phone' | 'upi' | 'url' | 'email' | 'crypto';
export type ResolvedCheckType = 'phone' | 'upi' | 'url' | 'email' | 'crypto';

export type ScamCheckCategory =
  | 'known_warning'
  | 'caution'
  | 'no_known_reports'
  | 'insufficient_data';

export type ScamReportCategory =
  | 'upi_scam'
  | 'fake_call'
  | 'phishing_website'
  | 'social_media_fraud'
  | 'investment_scam'
  | 'job_scam'
  | 'identity_theft'
  | 'online_harassment';

export type ReportModerationStatus =
  | 'pending_moderation'
  | 'approved_for_awareness'
  | 'flagged_duplicate'
  | 'dismissed';

export interface EvidenceSourceItem {
  sourceName: string;
  sourceCategory:
    | 'live_api'
    | 'community_moderated'
    | 'demo_data'
    | 'format_rule'
    | 'unavailable';
  checkedAt: string;
  recordDate?: string;
  status: 'matched' | 'caution' | 'clean' | 'unavailable';
  detailEn: string;
  detailHi: string;
  sourceUrl?: string;
}

export interface OfficialResourceLink {
  labelEn: string;
  labelHi: string;
  url: string;
  noteEn: string;
  noteHi: string;
}

export interface SimpleNetworkNode {
  id: string;
  label: string;
  maskedIdentifier: string;
  kind: 'phone' | 'upi' | 'url' | 'email' | 'crypto' | 'pattern';
  riskTag: 'warning' | 'caution' | 'neutral';
  summary: string;
  summaryHi: string;
}

export interface SimpleNetworkEdge {
  id: string;
  from: string;
  to: string;
  relationLabel: string;
  relationLabelHi: string;
  explanation: string;
  explanationHi: string;
}

export interface PublicNetworkCluster {
  id: string;
  title: string;
  titleHi: string;
  subtitle: string;
  subtitleHi: string;
  whatThisMeans: string;
  whatThisMeansHi: string;
  nodes: SimpleNetworkNode[];
  edges: SimpleNetworkEdge[];
}

export interface ScamCheckResponse {
  ok: boolean;
  mode: AppMode;
  checkedValue: string;
  normalizedValue: string;
  detectedType: ResolvedCheckType;
  category: ScamCheckCategory;
  categoryTitle: string;
  categoryTitleHi: string;
  confidenceNote: string;
  confidenceNoteHi: string;
  demoMode: boolean;
  dataSourceLabel: string;
  dataSourceLabelHi: string;
  reason: string;
  reasonHi: string;
  limitations: string[];
  limitationsHi: string[];
  lastCheckedAt: string;
  sourcesChecked: EvidenceSourceItem[];
  officialResources: OfficialResourceLink[];
  analysis: {
    whatWasChecked: string;
    whatWasCheckedHi: string;
    whatWasFound: string;
    whatWasFoundHi: string;
    verifiedComplaintsStatus: string;
    verifiedComplaintsStatusHi: string;
    approvedCommunityReportsCount: number;
    pendingCommunityReportsCount: number;
    suspiciousIndicators: string[];
    suspiciousIndicatorsHi: string[];
    unavailableInformation: string[];
    unavailableInformationHi: string[];
  };
  recommendations: string[];
  recommendationsHi: string[];
  relatedNetwork?: PublicNetworkCluster | null;
  checkedAt: string;
}

export interface ScamReportPublicSummary {
  referenceNumber: string;
  category: ScamReportCategory;
  status: ReportModerationStatus;
  submittedAt: string;
  incidentDate: string;
  maskedIdentifier?: string;
  hasEvidence: boolean;
  duplicateOfReference?: string;
  moderationNote?: string;
  moderatedAt?: string;
  privacyNote: string;
}

export interface ModerationReportView {
  referenceNumber: string;
  category: ScamReportCategory;
  status: ReportModerationStatus;
  submittedAt: string;
  incidentDate: string;
  maskedIdentifier?: string;
  detectedType?: ResolvedCheckType;
  description: string;
  approxAmountLost?: string;
  evidenceMeta?: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  };
  hasPrivateContact: boolean;
  duplicateOfReference?: string;
  moderationNote?: string;
  moderatedAt?: string;
  moderatedBy?: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  steps?: string[];
  officialLinks?: { label: string; url: string }[];
  emergencyNote?: string;
  disclaimer?: string;
  timestamp: string;
  source?: 'ai_model' | 'safety_knowledge_base';
}
