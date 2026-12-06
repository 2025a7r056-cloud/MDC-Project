import { NextRequest, NextResponse } from 'next/server';
import { signAuthToken } from '@/lib/publicSafetyStore';

// Demo authorized staff directory for the restricted Advanced Investigation section.
// In production deployments with an external identity provider, set INVESTIGATOR_PASSWORD env var.
const AUTHORIZED_INVESTIGATORS = [
  {
    username: 'investigator',
    password: process.env.INVESTIGATOR_PASSWORD || 'CrimeGraph@2026',
    role: 'Lead Investigator' as const,
    displayName: 'Lead Investigator S. Chen',
  },
  {
    username: 'analyst',
    password: process.env.ANALYST_PASSWORD || 'Analyst@2026',
    role: 'Forensic Analyst' as const,
    displayName: 'Forensic Analyst M. Davies',
  },
  {
    username: 'admin',
    password: process.env.ADMIN_PASSWORD || 'Admin@2026',
    role: 'Admin' as const,
    displayName: 'System Administrator',
  },
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!username || !password) {
      return NextResponse.json(
        { ok: false, error: 'Please enter both username and access passcode.' },
        { status: 400 }
      );
    }

    const user = AUTHORIZED_INVESTIGATORS.find(
      (u) => u.username === username && u.password === password
    );

    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'Invalid investigator credentials. Access to Advanced Investigation denied.' },
        { status: 401 }
      );
    }

    const token = signAuthToken({
      username: user.username,
      role: user.role,
      displayName: user.displayName,
      exp: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
    });

    return NextResponse.json({
      ok: true,
      token,
      user: {
        username: user.username,
        role: user.role,
        displayName: user.displayName,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to verify credentials right now.' },
      { status: 500 }
    );
  }
}
