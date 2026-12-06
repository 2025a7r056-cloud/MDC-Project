import { NextRequest, NextResponse } from 'next/server';
import { PUBLIC_NETWORK_CLUSTERS } from '@/data/scamSafetyData';
import { getCommunityStats } from '@/lib/publicSafetyStore';

export async function GET(req: NextRequest) {
  const clusterId = req.nextUrl.searchParams.get('clusterId');
  const stats = getCommunityStats();

  const clusters = clusterId
    ? PUBLIC_NETWORK_CLUSTERS.filter((c) => c.id === clusterId)
    : PUBLIC_NETWORK_CLUSTERS;

  return NextResponse.json({
    ok: true,
    demoMode: true,
    privacyNotice:
      'Only anonymized or demonstration pattern connections are shown here. Private personal citizen data is never exposed.',
    communityReportCount: stats.totalReports,
    clusters,
  });
}
