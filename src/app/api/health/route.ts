import { NextResponse } from 'next/server';
import { getCommunityStats } from '@/lib/publicSafetyStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stats = getCommunityStats();
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasExternalUrlApi = Boolean(process.env.SAFE_BROWSING_API_KEY || process.env.VIRUSTOTAL_API_KEY);

  return NextResponse.json({
    ok: true,
    service: 'CrimeGraph AI – Public Safety Edition',
    status: 'online',
    demoMode: !hasExternalUrlApi,
    integrations: {
      aiAssistantLLM: hasOpenAI ? 'configured' : 'built_in_safety_knowledge_base',
      externalThreatFeeds: hasExternalUrlApi ? 'configured' : 'not_configured_using_demo_and_local_rules',
      communityReportsStore: 'active',
    },
    communityStats: stats,
    checkedAt: new Date().toISOString(),
  });
}
