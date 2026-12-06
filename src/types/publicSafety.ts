export type Language = 'en' | 'hi';

export type ScamCheckType = 'auto' | 'phone' | 'upi' | 'url' | 'email' | 'crypto';
export type ResolvedCheckType = 'phone' | 'upi' | 'url' | 'email' | 'crypto';

export type ScamCheckCategory =
  | 'known_warning'
  | 'caution'
  | 'no_known_reports'
  | 'unable_to_verify';

export type ScamReportCategory =
  | 'upi_scam'
  | 'fake_call'
  | 'phishing_website'
  | 'social_media_fraud'
  | 'investment_scam'
  | 'job_scam'
  | 'identity_theft'
  | 'online_harassment';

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
  analysis: {
    whatWasChecked: string;
    whatWasCheckedHi: string;
    whatWasFound: string;
    whatWasFoundHi: string;
    verifiedComplaintsStatus: string;
    verifiedComplaintsStatusHi: string;
    unverifiedCommunityReportsCount: number;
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
  status: 'received_pending_review' | 'under_review';
  submittedAt: string;
  incidentDate: string;
  maskedIdentifier?: string;
  hasEvidence: boolean;
  privacyNote: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  steps?: string[];
  emergencyNote?: string;
  disclaimer?: string;
  timestamp: string;
  source?: 'ai_model' | 'safety_knowledge_base';
}
