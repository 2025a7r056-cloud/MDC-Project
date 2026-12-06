import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/lib/publicSafetyStore';

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return NextResponse.json({ ok: false, authenticated: false }, { status: 401 });
  }

  const session = verifyAuthToken(token);
  if (!session) {
    return NextResponse.json({ ok: false, authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    ok: true,
    authenticated: true,
    user: {
      username: session.username,
      role: session.role,
      displayName: session.displayName,
    },
  });
}
