import { NextRequest, NextResponse } from 'next/server';
import {
  addScamReport,
  detectIdentifierType,
  findReportByReference,
  getCommunityStats,
  normalizeIdentifier,
} from '@/lib/publicSafetyStore';
import { ScamReportCategory } from '@/types/publicSafety';

export const dynamic = 'force-dynamic';

const VALID_CATEGORIES: ScamReportCategory[] = [
  'upi_scam',
  'fake_call',
  'phishing_website',
  'social_media_fraud',
  'investment_scam',
  'job_scam',
  'identity_theft',
  'online_harassment',
];

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'application/pdf',
  'text/plain',
]);

const MAX_EVIDENCE_BYTES = 2 * 1024 * 1024; // 2 MB

export async function GET(req: NextRequest) {
  const ref = req.nextUrl.searchParams.get('ref');
  if (ref) {
    const found = findReportByReference(ref);
    if (!found) {
      return NextResponse.json(
        { ok: false, error: 'No report found with that reference number. Please check the code carefully.' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, report: found });
  }

  return NextResponse.json({
    ok: true,
    stats: getCommunityStats(),
    privacyNote: 'Individual reports and reporter personal details are never exposed publicly.',
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const category = body?.category as ScamReportCategory;
    const identifier = typeof body?.identifier === 'string' ? body.identifier.trim().slice(0, 200) : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : '';
    const incidentDate =
      typeof body?.incidentDate === 'string' && body.incidentDate.trim()
        ? body.incidentDate.trim().slice(0, 30)
        : new Date().toISOString().slice(0, 10);
    const approxAmountLost =
      typeof body?.approxAmountLost === 'string' ? body.approxAmountLost.trim().slice(0, 60) : '';
    const contactDetailsPrivate =
      typeof body?.contactDetails === 'string' ? body.contactDetails.trim().slice(0, 160) : '';

    if (!VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { ok: false, error: 'Please select a valid suspicious activity category.' },
        { status: 400 }
      );
    }

    if (description.length < 15) {
      return NextResponse.json(
        { ok: false, error: 'Please describe what happened in at least 15 characters.' },
        { status: 400 }
      );
    }

    let safeEvidence:
      | {
          fileName: string;
          mimeType: string;
          sizeBytes: number;
          dataBase64Snippet: string;
        }
      | undefined;

    if (body?.evidence && typeof body.evidence === 'object') {
      const { fileName, mimeType, sizeBytes, contentBase64 } = body.evidence as {
        fileName?: string;
        mimeType?: string;
        sizeBytes?: number;
        contentBase64?: string;
      };

      if (!fileName || !mimeType || typeof sizeBytes !== 'number' || !contentBase64) {
        return NextResponse.json(
          { ok: false, error: 'Uploaded evidence file is incomplete.' },
          { status: 400 }
        );
      }
      if (!ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())) {
        return NextResponse.json(
          { ok: false, error: 'Unsupported evidence file type. Please upload PNG, JPG, WebP, PDF, or TXT.' },
          { status: 400 }
        );
      }
      if (sizeBytes > MAX_EVIDENCE_BYTES) {
        return NextResponse.json(
          { ok: false, error: 'Evidence file exceeds the 2 MB limit.' },
          { status: 400 }
        );
      }

      const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
      safeEvidence = {
        fileName: sanitizedFileName,
        mimeType: mimeType.toLowerCase(),
        sizeBytes,
        dataBase64Snippet: contentBase64.slice(0, 16000),
      };
    }

    const detectedType = identifier ? detectIdentifierType(identifier) ?? undefined : undefined;
    const normalizedIdentifier =
      identifier && detectedType
        ? normalizeIdentifier(identifier, detectedType)
        : identifier
        ? identifier.toLowerCase()
        : undefined;

    const { summary, isDuplicate } = addScamReport({
      category,
      identifier: identifier || undefined,
      normalizedIdentifier,
      detectedType,
      description: description.slice(0, 2000),
      incidentDate,
      approxAmountLost: approxAmountLost || undefined,
      evidence: safeEvidence,
      contactDetailsPrivate: contactDetailsPrivate || undefined,
    });

    return NextResponse.json({
      ok: true,
      report: summary,
      isDuplicate,
      message: isDuplicate
        ? `A similar report (${summary.duplicateOfReference}) already exists; your submission has been recorded as a linked duplicate for moderator review.`
        : 'Your report has been saved securely and queued for administrator moderation.',
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Could not save your report right now. Please try again.' },
      { status: 500 }
    );
  }
}
