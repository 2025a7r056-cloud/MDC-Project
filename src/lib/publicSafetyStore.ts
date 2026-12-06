import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  ModerationReportView,
  ReportModerationStatus,
  ResolvedCheckType,
  ScamReportCategory,
  ScamReportPublicSummary,
} from '@/types/publicSafety';

export interface StoredScamReport {
  referenceNumber: string;
  category: ScamReportCategory;
  identifier?: string;
  normalizedIdentifier?: string;
  detectedType?: ResolvedCheckType;
  description: string;
  descriptionFingerprint: string;
  incidentDate: string;
  approxAmountLost?: string;
  evidence?: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    dataBase64Snippet: string; // Stored privately; never returned in public endpoints
  };
  contactDetailsPrivate?: string; // Strictly private; never returned publicly
  status: ReportModerationStatus;
  duplicateOfReference?: string;
  moderationNote?: string;
  moderatedAt?: string;
  moderatedBy?: string;
  submittedAt: string;
}

interface StoreData {
  reports: StoredScamReport[];
}

declare global {
  // eslint-disable-next-line no-var
  var __crimegraphPublicSafetyStore: StoreData | undefined;
}

const getStoreFilePath = (): string => {
  const localDir = path.join(process.cwd(), 'data');
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    const testPath = path.join(localDir, 'public-safety-reports.json');
    fs.accessSync(localDir, fs.constants.W_OK);
    return testPath;
  } catch {
    return path.join('/tmp', 'crimegraph-public-safety-reports.json');
  }
};

function readStore(): StoreData {
  if (globalThis.__crimegraphPublicSafetyStore) {
    return globalThis.__crimegraphPublicSafetyStore;
  }
  try {
    const filePath = getStoreFilePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw) as StoreData;
      if (parsed && Array.isArray(parsed.reports)) {
        globalThis.__crimegraphPublicSafetyStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to memory
  }
  const initial: StoreData = { reports: [] };
  globalThis.__crimegraphPublicSafetyStore = initial;
  return initial;
}

function writeStore(data: StoreData): void {
  globalThis.__crimegraphPublicSafetyStore = data;
  try {
    const filePath = getStoreFilePath();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Read-only fallback already updated in memory
  }
}

export function normalizeIdentifier(value: string, type: ResolvedCheckType): string {
  const trimmed = value.trim();
  if (type === 'phone') {
    const hasPlus = trimmed.startsWith('+');
    const digits = trimmed.replace(/\D/g, '');
    return hasPlus ? `+${digits}` : digits;
  }
  if (type === 'url') {
    return trimmed.toLowerCase().replace(/\/+$/, '');
  }
  return trimmed.toLowerCase();
}

export function maskIdentifier(value?: string): string | undefined {
  if (!value) return undefined;
  const v = value.trim();
  if (v.length <= 4) return '****';
  if (v.includes('@')) {
    const [local, domain] = v.split('@');
    const safeLocal = local.length > 2 ? `${local.slice(0, 2)}***` : `${local[0] || '*'}***`;
    return `${safeLocal}@${domain}`;
  }
  return `${v.slice(0, 3)}***${v.slice(-3)}`;
}

export function detectIdentifierType(input: string): ResolvedCheckType | null {
  const v = input.trim();
  if (!v) return null;

  // URL check
  if (/^https?:\/\//i.test(v) || /^(www\.)?[a-z0-9-]+(\.[a-z]{2,})+(\/.*)?$/i.test(v)) {
    if (!v.includes('@')) return 'url';
  }

  // Crypto wallet (EVM 0x... or BTC 1.../3.../bc1...)
  if (
    /^0x[a-fA-F0-9]{40}$/.test(v) ||
    /^(1|3)[a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(v) ||
    /^bc1[a-z0-9]{25,59}$/i.test(v) ||
    /^T[A-Za-z1-9]{33}$/.test(v)
  ) {
    return 'crypto';
  }

  // Email vs UPI
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
    return 'email';
  }
  if (/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(v)) {
    return 'upi';
  }

  // Phone number (Indian helpline 1930/112 or 7-15 digit phone)
  const digitsOnly = v.replace(/\D/g, '');
  if (/^[+\d\s().-]{4,20}$/.test(v) && digitsOnly.length >= 4 && digitsOnly.length <= 15) {
    if (v.trim() === '1930' || v.trim() === '112' || digitsOnly.length >= 7) {
      return 'phone';
    }
  }

  return null;
}

export function validateIdentifierFormat(
  input: string,
  type: ResolvedCheckType
): { valid: boolean; reason?: string } {
  const v = input.trim();
  if (!v) return { valid: false, reason: 'Please enter a value to check.' };

  switch (type) {
    case 'phone': {
      const digits = v.replace(/\D/g, '');
      if (v === '1930' || v === '112') return { valid: true };
      if (!/^[+\d\s().-]+$/.test(v) || digits.length < 7 || digits.length > 15) {
        return { valid: false, reason: 'Please enter a valid phone number (7 to 15 digits).' };
      }
      return { valid: true };
    }
    case 'upi': {
      if (!/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(v)) {
        return { valid: false, reason: 'Please enter a valid UPI ID format (for example: name@okaxis).' };
      }
      return { valid: true };
    }
    case 'url': {
      if (v.includes(' ') || !/^(https?:\/\/)?[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/:?#].*)?$/.test(v)) {
        return { valid: false, reason: 'Please enter a valid website link (for example: https://example.com).' };
      }
      return { valid: true };
    }
    case 'email': {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        return { valid: false, reason: 'Please enter a valid email address (for example: name@example.com).' };
      }
      return { valid: true };
    }
    case 'crypto': {
      const isEth = /^0x[a-fA-F0-9]{40}$/.test(v);
      const isBtc = /^(1|3)[a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(v) || /^bc1[a-z0-9]{25,59}$/i.test(v);
      const isTron = /^T[A-Za-z1-9]{33}$/.test(v);
      if (!isEth && !isBtc && !isTron) {
        return { valid: false, reason: 'Please enter a valid BTC, ETH (0x...), or TRON wallet address.' };
      }
      return { valid: true };
    }
  }
}

function makeDescriptionFingerprint(category: ScamReportCategory, description: string): string {
  const norm = description.toLowerCase().replace(/\s+/g, ' ').trim();
  return crypto.createHash('sha256').update(`${category}::${norm}`).digest('hex').slice(0, 24);
}

export function addScamReport(
  payload: Omit<
    StoredScamReport,
    'referenceNumber' | 'status' | 'submittedAt' | 'descriptionFingerprint'
  >
): { summary: ScamReportPublicSummary; isDuplicate: boolean } {
  const store = readStore();
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const referenceNumber = `CG-RPT-${year}-${rand}`;
  const submittedAt = new Date().toISOString();
  const fingerprint = makeDescriptionFingerprint(payload.category, payload.description);

  // Duplicate detection: match existing non-dismissed report with identical description fingerprint
  // OR exact same normalized identifier + same incident date & category.
  const duplicateTarget = store.reports.find((existing) => {
    if (existing.status === 'dismissed') return false;
    if (existing.descriptionFingerprint === fingerprint) return true;
    if (
      payload.normalizedIdentifier &&
      existing.normalizedIdentifier &&
      existing.normalizedIdentifier === payload.normalizedIdentifier &&
      existing.category === payload.category &&
      existing.incidentDate === payload.incidentDate
    ) {
      return true;
    }
    return false;
  });

  const status: ReportModerationStatus = duplicateTarget ? 'flagged_duplicate' : 'pending_moderation';

  const record: StoredScamReport = {
    ...payload,
    referenceNumber,
    descriptionFingerprint: fingerprint,
    status,
    duplicateOfReference: duplicateTarget ? duplicateTarget.referenceNumber : undefined,
    moderationNote: duplicateTarget
      ? `Automatically linked as potential duplicate of ${duplicateTarget.referenceNumber} for moderator review.`
      : undefined,
    submittedAt,
  };

  store.reports.unshift(record);
  writeStore(store);

  return {
    summary: toPublicReportSummary(record),
    isDuplicate: Boolean(duplicateTarget),
  };
}

export function toPublicReportSummary(record: StoredScamReport): ScamReportPublicSummary {
  return {
    referenceNumber: record.referenceNumber,
    category: record.category,
    status: record.status,
    submittedAt: record.submittedAt,
    incidentDate: record.incidentDate,
    maskedIdentifier: maskIdentifier(record.identifier),
    hasEvidence: Boolean(record.evidence),
    duplicateOfReference: record.duplicateOfReference,
    moderationNote: record.moderationNote,
    moderatedAt: record.moderatedAt,
    privacyNote:
      'Report saved privately. Unmoderated reports are reviewed by administrators and private contact details are never displayed publicly.',
  };
}

export function findReportByReference(referenceNumber: string): ScamReportPublicSummary | null {
  const store = readStore();
  const clean = referenceNumber.trim().toUpperCase();
  const found = store.reports.find((r) => r.referenceNumber.toUpperCase() === clean);
  return found ? toPublicReportSummary(found) : null;
}

export function countCommunityReportsByStatus(normalizedIdentifier: string): {
  approvedCount: number;
  pendingCount: number;
  latestApprovedDate?: string;
} {
  const store = readStore();
  const clean = normalizedIdentifier.trim().toLowerCase();
  const cleanPhone = clean.replace(/^\+91/, '');

  const matching = store.reports.filter((r) => {
    if (!r.normalizedIdentifier) return false;
    const norm = r.normalizedIdentifier.toLowerCase();
    return norm === clean || norm.replace(/^\+91/, '') === cleanPhone;
  });

  const approved = matching.filter((r) => r.status === 'approved_for_awareness');
  const pending = matching.filter((r) => r.status === 'pending_moderation');

  return {
    approvedCount: approved.length,
    pendingCount: pending.length,
    latestApprovedDate: approved[0]?.moderatedAt || approved[0]?.submittedAt,
  };
}

export function listReportsForModeration(): ModerationReportView[] {
  const store = readStore();
  return store.reports.map((r) => ({
    referenceNumber: r.referenceNumber,
    category: r.category,
    status: r.status,
    submittedAt: r.submittedAt,
    incidentDate: r.incidentDate,
    maskedIdentifier: maskIdentifier(r.identifier),
    detectedType: r.detectedType,
    description: r.description,
    approxAmountLost: r.approxAmountLost,
    evidenceMeta: r.evidence
      ? {
          fileName: r.evidence.fileName,
          mimeType: r.evidence.mimeType,
          sizeBytes: r.evidence.sizeBytes,
        }
      : undefined,
    hasPrivateContact: Boolean(r.contactDetailsPrivate),
    duplicateOfReference: r.duplicateOfReference,
    moderationNote: r.moderationNote,
    moderatedAt: r.moderatedAt,
    moderatedBy: r.moderatedBy,
  }));
}

export function moderateScamReport(
  referenceNumber: string,
  status: ReportModerationStatus,
  moderationNote: string | undefined,
  moderatorUsername: string
): ModerationReportView | null {
  const store = readStore();
  const clean = referenceNumber.trim().toUpperCase();
  const idx = store.reports.findIndex((r) => r.referenceNumber.toUpperCase() === clean);
  if (idx === -1) return null;

  store.reports[idx] = {
    ...store.reports[idx],
    status,
    moderationNote: moderationNote?.trim() || store.reports[idx].moderationNote,
    moderatedAt: new Date().toISOString(),
    moderatedBy: moderatorUsername,
  };

  writeStore(store);
  return listReportsForModeration()[idx];
}

export function getCommunityStats(): {
  totalReports: number;
  approvedReports: number;
  pendingModeration: number;
  categories: Record<string, number>;
} {
  const store = readStore();
  const categories: Record<string, number> = {};
  let approvedReports = 0;
  let pendingModeration = 0;

  for (const r of store.reports) {
    categories[r.category] = (categories[r.category] || 0) + 1;
    if (r.status === 'approved_for_awareness') approvedReports++;
    if (r.status === 'pending_moderation') pendingModeration++;
  }
  return {
    totalReports: store.reports.length,
    approvedReports,
    pendingModeration,
    categories,
  };
}

// ==============================================================================
// HMAC Session Helpers for Restricted Advanced Investigation & Moderation
// ==============================================================================

const AUTH_SECRET =
  process.env.INVESTIGATOR_AUTH_SECRET ||
  process.env.SECRET_KEY ||
  'crimegraph-public-safety-session-secret-2026';

export interface InvestigatorSessionPayload {
  username: string;
  role: 'Admin' | 'Lead Investigator' | 'Forensic Analyst' | 'Field Agent';
  displayName: string;
  exp: number;
}

export function signAuthToken(payload: InvestigatorSessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifyAuthToken(token: string): InvestigatorSessionPayload | null {
  try {
    const [body, sig] = token.split('.');
    if (!body || !sig) return null;
    const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(body).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as InvestigatorSessionPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}
