import { NextRequest, NextResponse } from 'next/server';
import {
  listReportsForModeration,
  moderateScamReport,
  verifyAuthToken,
} from '@/lib/publicSafetyStore';
import { ReportModerationStatus } from '@/types/publicSafety';

export const dynamic = 'force-dynamic';

const VALID_MOD_STATUSES: ReportModerationStatus[] = [
  'pending_moderation',
  'approved_for_awareness',
  'flagged_duplicate',
  'dismissed',
];

function authenticateModerator(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  const session = verifyAuthToken(token);
  if (!session) return null;
  if (session.role !== 'Admin' && session.role !== 'Lead Investigator') return null;
  return session;
}

export async function GET(req: NextRequest) {
  const session = authenticateModerator(req);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized. Admin or Lead Investigator sign-in required.' },
      { status: 401 }
    );
  }

  return NextResponse.json({
    ok: true,
    reports: listReportsForModeration(),
  });
}

export async function PATCH(req: NextRequest) {
  const session = authenticateModerator(req);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized. Admin or Lead Investigator sign-in required.' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const referenceNumber = typeof body?.referenceNumber === 'string' ? body.referenceNumber.trim() : '';
    const status = body?.status as ReportModerationStatus;
    const moderationNote = typeof body?.moderationNote === 'string' ? body.moderationNote.trim() : undefined;

    if (!referenceNumber || !VALID_MOD_STATUSES.includes(status)) {
      return NextResponse.json(
        { ok: false, error: 'Valid referenceNumber and moderation status are required.' },
        { status: 400 }
      );
    }

    const updated = moderateScamReport(referenceNumber, status, moderationNote, session.username);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'Report reference number not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      report: updated,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Failed to update moderation status.' },
      { status: 500 }
    );
  }
}
