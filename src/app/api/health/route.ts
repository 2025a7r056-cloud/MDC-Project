import { NextResponse } from 'next/server';
import { getCommunityStats } from '@/lib/publicSafetyStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stats = getCommunityStats();
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasSafeBrowsing = Boolean(process.env.SAFE_BROWSING_API_KEY);
  const hasVirusTotal = Boolean(process.env.VIRUSTOTAL_API_KEY);

  return NextResponse.json({
    ok: true,
    service: 'CrimeGraph AI – Public Safety Edition (India)',
    status: 'online',
    integrations: {
      workingLiveApis: [
        { name: 'OpenPhish Community Feed', scope: 'Active phishing URLs' },
        { name: 'URLScan.io Public Search API', scope: 'Domain & scan archive' },
        { name: 'ICANN RDAP', scope: 'Domain registration age & date' },
        { name: 'Google Public DNS', scope: 'Website A & Email MX verification' },
      ],
      optionalConfiguredApis: {
        googleSafeBrowsing: hasSafeBrowsing ? 'configured' : 'not_configured',
        virusTotal: hasVirusTotal ? 'configured' : 'not_configured',
        openAiAssistant: hasOpenAI ? 'configured' : 'built_in_bilingual_kb',
      },
      requiresExternalPartnerOrManualPortal: [
        'I4C National Cyber Crime Suspect Repository (cybercrime.gov.in — manual web Check Suspect portal only; no public REST API)',
        'DoT Sanchar Saathi / Chakshu (sancharsaathi.gov.in — manual web reporting; no public REST API)',
        'NPCI / Bank Real-Time UPI Ownership Verification (restricted to RBI/NPCI regulated entities)',
        'Telecom Caller Identity & Spam Feeds (requires licensed carrier API access)',
      ],
    },
    communityStats: stats,
    checkedAt: new Date().toISOString(),
  });
}
