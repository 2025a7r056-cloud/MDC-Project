import { NextResponse } from 'next/server';
import { getCommunityStats } from '@/lib/publicSafetyStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stats = getCommunityStats();
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasSafeBrowsing = Boolean(process.env.SAFE_BROWSING_API_KEY);
  const hasVirusTotal = Boolean(process.env.VIRUSTOTAL_API_KEY);
  const hasIpqs = Boolean(process.env.IPQS_API_KEY);
  const hasNumverify = Boolean(process.env.NUMVERIFY_API_KEY);
  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  return NextResponse.json({
    ok: true,
    service: 'CrimeGraph AI – Public Safety Edition (India)',
    status: 'online',
    integrations: {
      workingLiveApis: [
        { name: 'OpenPhish Community Feed', scope: 'Active phishing URLs' },
        { name: 'URLScan.io Public Search API', scope: 'Website & domain scan archive' },
        { name: 'ICANN RDAP', scope: 'Domain registration age & date' },
        { name: 'Google Public DNS (A, MX, DMARC)', scope: 'Website DNS, Mail servers & DMARC anti-spoofing' },
        { name: 'StopForumSpam Email Feed', scope: 'Live reported spam/abuse emails' },
        { name: 'Sendune / Debounce Disposable Email API', scope: 'Temporary/throwaway email detection' },
        { name: 'Blockscout & Blockstream Explorers', scope: 'Public Ethereum & Bitcoin address lookup' },
      ],
      optionalConfiguredApis: {
        googleSafeBrowsing: hasSafeBrowsing ? 'configured' : 'not_configured',
        virusTotal: hasVirusTotal ? 'configured' : 'not_configured',
        ipQualityScorePhone: hasIpqs ? 'configured' : 'not_configured',
        numverifyPhone: hasNumverify ? 'configured' : 'not_configured',
        supabaseCloudDb: hasSupabase ? 'configured' : 'using_local_or_tmp_json_store',
        openAiAssistant: hasOpenAI ? 'configured' : 'built_in_bilingual_kb',
      },
      requiresExternalPartnerOrManualPortal: [
        'I4C National Cyber Crime Suspect Repository (cybercrime.gov.in — manual web Check Suspect portal only; no public REST API)',
        'DoT Sanchar Saathi / Chakshu (sancharsaathi.gov.in — manual web reporting; no public REST API)',
        'NPCI / Bank Real-Time UPI Ownership Verification (restricted to RBI/NPCI regulated entities)',
        'Telecom Caller Identity & Live Spam Databases (requires IPQS_API_KEY / NUMVERIFY_API_KEY or licensed carrier access)',
      ],
    },
    communityStats: stats,
    checkedAt: new Date().toISOString(),
  });
}
