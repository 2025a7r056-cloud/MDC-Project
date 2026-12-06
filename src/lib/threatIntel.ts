import { EvidenceSourceItem, OfficialResourceLink, ResolvedCheckType } from '@/types/publicSafety';

interface OpenPhishCache {
  urls: string[];
  hosts: Set<string>;
  fetchedAt: string;
  expiresAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __crimegraphOpenPhishCache: OpenPhishCache | undefined;
}

const NPCI_UPI_PSP_DIRECTORY: Record<string, string> = {
  okaxis: 'Google Pay (Axis Bank)',
  okicici: 'Google Pay (ICICI Bank)',
  okhdfcbank: 'Google Pay (HDFC Bank)',
  oksbi: 'Google Pay (State Bank of India)',
  ybl: 'PhonePe (Yes Bank)',
  ibl: 'PhonePe (ICICI Bank)',
  axl: 'PhonePe (Axis Bank)',
  paytm: 'Paytm Payments Bank / Partner PSP',
  ptsbi: 'Paytm (State Bank of India)',
  ptyes: 'Paytm (Yes Bank)',
  ptaxis: 'Paytm (Axis Bank)',
  pthdfc: 'Paytm (HDFC Bank)',
  upi: 'BHIM (NPCI)',
  apl: 'Amazon Pay (Axis Bank)',
  rapl: 'Amazon Pay (RBL Bank)',
  yapl: 'Amazon Pay (Yes Bank)',
  icici: 'ICICI Bank iMobile',
  sbi: 'SBI YONO / BHIM SBI Pay',
  hdfcbank: 'HDFC Bank PayZapp',
  axisbank: 'Axis Bank',
  kotak: 'Kotak Mahindra Bank',
  federal: 'Federal Bank',
  barodampay: 'Bank of Baroda',
  idbi: 'IDBI Bank',
  indus: 'IndusInd Bank',
  aubank: 'AU Small Finance Bank',
  cnrb: 'Canara Bank',
  pnb: 'Punjab National Bank',
  mahb: 'Bank of Maharashtra',
  yesbank: 'Yes Bank',
  jupiteraxis: 'Jupiter (Axis Bank)',
  sliceaxis: 'Slice (Axis Bank)',
  naviaxis: 'Navi (Axis Bank)',
  airtel: 'Airtel Payments Bank',
  jio: 'JioPay',
  fam: 'FamPay (IDFC First)',
  freecharge: 'Freecharge (Axis Bank)',
};

const OFFICIAL_INDIA_HELPLINES: Record<string, { nameEn: string; nameHi: string }> = {
  '1930': {
    nameEn: 'National Cyber Financial Fraud Helpline (I4C / MHA)',
    nameHi: 'राष्ट्रीय साइबर वित्तीय धोखाधड़ी हेल्पलाइन (1930)',
  },
  '112': {
    nameEn: 'National Emergency Response Support System (Police / Emergency)',
    nameHi: 'राष्ट्रीय आपातकालीन सहायता नंबर (112)',
  },
  '100': {
    nameEn: 'Indian Police Emergency Control Room',
    nameHi: 'भारतीय पुलिस आपातकालीन नियंत्रण कक्ष (100)',
  },
  '1091': {
    nameEn: 'Women Helpline India',
    nameHi: 'महिला हेल्पलाइन भारत (1091)',
  },
  '14440': {
    nameEn: 'RBI Sachet / Banking Ombudsman Info Line',
    nameHi: 'RBI बैंकिंग जागरूकता हेल्पलाइन',
  },
};

async function fetchWithTimeout(url: string, init?: RequestInit, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: 'no-store' });
  } finally {
    clearTimeout(timer);
  }
}

export function extractHostname(rawUrlOrDomain: string): string {
  const withProto = /^https?:\/\//i.test(rawUrlOrDomain) ? rawUrlOrDomain : `https://${rawUrlOrDomain}`;
  try {
    const parsed = new URL(withProto);
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return rawUrlOrDomain.toLowerCase().replace(/^https?:\/\//, '').split('/')[0].split(':')[0].replace(/^www\./, '');
  }
}

export function extractApexDomain(hostname: string): string {
  const parts = hostname.split('.').filter(Boolean);
  if (parts.length <= 2) return hostname;
  const multiPartCountrySuffix = new Set(['gov.in', 'nic.in', 'co.in', 'org.in', 'ac.in', 'co.uk', 'org.uk', 'com.au']);
  const lastTwo = parts.slice(-2).join('.');
  if (multiPartCountrySuffix.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

// ==============================================================================
// 1. LIVE WEBSITE & DOMAIN INTELLIGENCE
// ==============================================================================

export async function checkOpenPhish(rawUrl: string, hostname: string): Promise<{
  item: EvidenceSourceItem;
  matched: boolean;
}> {
  const nowIso = new Date().toISOString();
  try {
    const now = Date.now();
    let cache = globalThis.__crimegraphOpenPhishCache;

    if (!cache || now > cache.expiresAt) {
      const res = await fetchWithTimeout('https://openphish.com/feed.txt', undefined, 5000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
      const hosts = new Set<string>();
      for (const line of lines) hosts.add(extractHostname(line));
      cache = { urls: lines, hosts, fetchedAt: nowIso, expiresAt: now + 10 * 60 * 1000 };
      globalThis.__crimegraphOpenPhishCache = cache;
    }

    const normalizedUrl = (/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`).toLowerCase().replace(/\/+$/, '');
    const exactUrlMatch = cache.urls.some((u) => u.toLowerCase().replace(/\/+$/, '') === normalizedUrl);
    const hostMatch = cache.hosts.has(hostname);

    if (exactUrlMatch || hostMatch) {
      return {
        matched: true,
        item: {
          sourceName: 'OpenPhish Live Community Phishing Feed',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          recordDate: cache.fetchedAt,
          status: 'matched',
          detailEn: exactUrlMatch
            ? `Exact URL matched OpenPhish active phishing feed (${cache.urls.length} active entries).`
            : `Hostname "${hostname}" appears in OpenPhish active phishing feed.`,
          detailHi: exactUrlMatch
            ? 'यह लिंक OpenPhish के सक्रिय फ़िशिंग डेटाबेस में पाया गया है।'
            : `डोमेन "${hostname}" OpenPhish सक्रिय फ़िशिंग सूची में मिला है।`,
          sourceUrl: 'https://openphish.com/',
        },
      };
    }

    return {
      matched: false,
      item: {
        sourceName: 'OpenPhish Live Community Phishing Feed',
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        recordDate: cache.fetchedAt,
        status: 'clean',
        detailEn: `Not listed among ${cache.urls.length} active phishing URLs in latest snapshot.`,
        detailHi: `ताज़ा OpenPhish फ़ीड की ${cache.urls.length} सक्रिय प्रविष्टियों में नहीं मिला।`,
        sourceUrl: 'https://openphish.com/',
      },
    };
  } catch {
    return {
      matched: false,
      item: {
        sourceName: 'OpenPhish Live Community Phishing Feed',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'Live OpenPhish feed could not be reached right now.',
        detailHi: 'अभी लाइव OpenPhish फ़ीड से संपर्क नहीं हो सका।',
        sourceUrl: 'https://openphish.com/',
      },
    };
  }
}

export async function checkUrlScanArchive(hostname: string): Promise<{
  item: EvidenceSourceItem;
  signal: 'matched' | 'caution' | 'clean' | 'unavailable';
  domainAgeDays?: number;
}> {
  const nowIso = new Date().toISOString();
  try {
    const res = await fetchWithTimeout(
      `https://urlscan.io/api/v1/search/?q=domain:${encodeURIComponent(hostname)}&size=5`,
      undefined,
      4500
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const total = typeof data?.total === 'number' ? data.total : 0;
    const results: any[] = Array.isArray(data?.results) ? data.results : [];

    if (results.length === 0) {
      return {
        signal: 'caution',
        item: {
          sourceName: 'URLScan.io Public Security Archive',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          status: 'caution',
          detailEn: `No public URLScan history exists yet for "${hostname}". Unindexed domains warrant extra caution.`,
          detailHi: `"${hostname}" के लिए URLScan पर कोई पुराना सार्वजनिक रिकॉर्ड नहीं मिला।`,
          sourceUrl: `https://urlscan.io/search/#domain%3A${encodeURIComponent(hostname)}`,
        },
      };
    }

    const latest = results[0];
    const latestDate = latest?.task?.time || undefined;
    const latestUuid = latest?.task?.uuid;
    const domainAgeDays =
      typeof latest?.page?.apexDomainAgeDays === 'number'
        ? latest.page.apexDomainAgeDays
        : typeof latest?.page?.domainAgeDays === 'number'
        ? latest.page.domainAgeDays
        : undefined;

    const allTags = results
      .flatMap((r) => [
        ...(Array.isArray(r?.task?.tags) ? r.task.tags : []),
        ...(Array.isArray(r?.labels) ? r.labels : []),
      ])
      .map((t: unknown) => String(t).toLowerCase());

    const suspiciousTags = allTags.filter((t) =>
      /(phish|malicious|malware|scam|fraud|suspicious|cobalt|stealer)/.test(t)
    );

    if (suspiciousTags.length > 0) {
      return {
        signal: 'matched',
        domainAgeDays,
        item: {
          sourceName: 'URLScan.io Public Security Archive',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          recordDate: latestDate,
          status: 'matched',
          detailEn: `URLScan records (${total} scan(s)) contain threat tags: ${Array.from(new Set(suspiciousTags)).join(', ')}.`,
          detailHi: `URLScan रिकॉर्ड (${total} स्कैन) में खतरे के टैग मिले: ${Array.from(new Set(suspiciousTags)).join(', ')}.`,
          sourceUrl: latestUuid ? `https://urlscan.io/result/${latestUuid}/` : 'https://urlscan.io/',
        },
      };
    }

    if (typeof domainAgeDays === 'number' && domainAgeDays < 60) {
      return {
        signal: 'caution',
        domainAgeDays,
        item: {
          sourceName: 'URLScan.io Public Security Archive',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          recordDate: latestDate,
          status: 'caution',
          detailEn: `Domain age is only ${domainAgeDays} days (${total} scan(s)). Newly registered domains are common in phishing.`,
          detailHi: `यह डोमेन केवल ${domainAgeDays} दिन पुराना है। नए डोमेन का उपयोग अक्सर ठगी में होता है।`,
          sourceUrl: latestUuid ? `https://urlscan.io/result/${latestUuid}/` : 'https://urlscan.io/',
        },
      };
    }

    return {
      signal: 'clean',
      domainAgeDays,
      item: {
        sourceName: 'URLScan.io Public Security Archive',
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        recordDate: latestDate,
        status: 'clean',
        detailEn: `Found ${total} public scan(s) with no phishing/malware tags${typeof domainAgeDays === 'number' ? ` (domain age ~${domainAgeDays} days)` : ''}.`,
        detailHi: `URLScan में ${total} सार्वजनिक स्कैन मिले और कोई फ़िशिंग टैग नहीं दिखा${typeof domainAgeDays === 'number' ? ` (डोमेन आयु ~${domainAgeDays} दिन)` : ''}।`,
        sourceUrl: latestUuid ? `https://urlscan.io/result/${latestUuid}/` : 'https://urlscan.io/',
      },
    };
  } catch {
    return {
      signal: 'unavailable',
      item: {
        sourceName: 'URLScan.io Public Security Archive',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'URLScan.io search timed out or could not be reached.',
        detailHi: 'URLScan.io सेवा अभी उपलब्ध नहीं हो सकी।',
        sourceUrl: 'https://urlscan.io/',
      },
    };
  }
}

export async function checkRdapRegistration(apexDomain: string): Promise<{
  item: EvidenceSourceItem;
  signal: 'caution' | 'clean' | 'unavailable';
}> {
  const nowIso = new Date().toISOString();
  const headers = {
    'User-Agent': 'CrimeGraphAI/2.0',
    Accept: 'application/rdap+json, application/json',
  };
  const endpoints = [`https://rdap.org/domain/${encodeURIComponent(apexDomain)}`];
  if (apexDomain.endsWith('.com')) {
    endpoints.push(`https://rdap.verisign.com/com/v1/domain/${encodeURIComponent(apexDomain)}`);
  } else if (apexDomain.endsWith('.in')) {
    endpoints.push(`https://rdap.nixiregistry.in/rdap/domain/${encodeURIComponent(apexDomain)}`);
  }

  try {
    let data: any = null;
    for (const ep of endpoints) {
      try {
        const res = await fetchWithTimeout(ep, { headers }, 6500);
        if (res.ok) {
          data = await res.json();
          break;
        }
      } catch {
        // Try next RDAP endpoint
      }
    }
    if (!data) throw new Error('RDAP unavailable');
    const events: any[] = Array.isArray(data?.events) ? data.events : [];
    const regEvent = events.find((e) => e?.eventAction === 'registration');
    const regDateStr: string | undefined = regEvent?.eventDate;

    if (!regDateStr) {
      return {
        signal: 'unavailable',
        item: {
          sourceName: 'ICANN RDAP Domain Registry',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          status: 'unavailable',
          detailEn: `Domain record found for "${apexDomain}", but registration date is unlisted.`,
          detailHi: `"${apexDomain}" का डोमेन रिकॉर्ड मिला, लेकिन पंजीकरण तिथि उपलब्ध नहीं है।`,
          sourceUrl: `https://rdap.org/domain/${encodeURIComponent(apexDomain)}`,
        },
      };
    }

    const regMs = Date.parse(regDateStr);
    const ageDays = Number.isFinite(regMs) ? Math.floor((Date.now() - regMs) / (1000 * 60 * 60 * 24)) : undefined;
    const formattedDate = regDateStr.slice(0, 10);

    if (typeof ageDays === 'number' && ageDays < 90) {
      return {
        signal: 'caution',
        item: {
          sourceName: 'ICANN RDAP Domain Registry',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          recordDate: regDateStr,
          status: 'caution',
          detailEn: `Domain "${apexDomain}" was registered recently on ${formattedDate} (${ageDays} days ago).`,
          detailHi: `डोमेन "${apexDomain}" हाल ही में ${formattedDate} (${ageDays} दिन पहले) पंजीकृत हुआ है।`,
          sourceUrl: `https://rdap.org/domain/${encodeURIComponent(apexDomain)}`,
        },
      };
    }

    return {
      signal: 'clean',
      item: {
        sourceName: 'ICANN RDAP Domain Registry',
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        recordDate: regDateStr,
        status: 'clean',
        detailEn: `Domain "${apexDomain}" registered since ${formattedDate}${typeof ageDays === 'number' ? ` (${ageDays} days old)` : ''}.`,
        detailHi: `डोमेन "${apexDomain}" ${formattedDate} से पंजीकृत है${typeof ageDays === 'number' ? ` (${ageDays} दिन पुराना)` : ''}।`,
        sourceUrl: `https://rdap.org/domain/${encodeURIComponent(apexDomain)}`,
      },
    };
  } catch {
    return {
      signal: 'unavailable',
      item: {
        sourceName: 'ICANN RDAP Domain Registry',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: `Public RDAP lookup did not return a registration record for "${apexDomain}".`,
        detailHi: `"${apexDomain}" के लिए सार्वजनिक RDAP पंजीकरण जानकारी उपलब्ध नहीं हो सकी।`,
      },
    };
  }
}

export async function checkDnsLookup(
  hostname: string,
  recordType: 'A' | 'MX'
): Promise<{
  item: EvidenceSourceItem;
  exists: boolean | null;
}> {
  const nowIso = new Date().toISOString();
  try {
    const res = await fetchWithTimeout(
      `https://dns.google/resolve?name=${encodeURIComponent(hostname)}&type=${recordType}`,
      undefined,
      4000
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const hasAnswers = Array.isArray(data?.Answer) && data.Answer.length > 0;
    const status = data?.Status;

    if (status === 3 || !hasAnswers) {
      return {
        exists: false,
        item: {
          sourceName: `Google Public DNS (${recordType})`,
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          status: 'caution',
          detailEn:
            recordType === 'MX'
              ? `No active mail server (MX record) found for "${hostname}". Authentic organizations configure valid MX servers.`
              : `Domain "${hostname}" does not resolve to an active server IP (no A record).`,
          detailHi:
            recordType === 'MX'
              ? `डोमेन "${hostname}" के लिए कोई सक्रिय ईमेल सर्वर (MX रिकॉर्ड) नहीं मिला।`
              : `डोमेन "${hostname}" अभी किसी सक्रिय वेबसाइट सर्वर से जुड़ा नहीं मिला।`,
          sourceUrl: `https://dns.google/query?name=${encodeURIComponent(hostname)}`,
        },
      };
    }

    return {
      exists: true,
      item: {
        sourceName: `Google Public DNS (${recordType})`,
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        status: 'clean',
        detailEn:
          recordType === 'MX'
            ? `Domain "${hostname}" has ${data.Answer.length} valid MX mail server record(s).`
            : `Domain "${hostname}" resolves cleanly in public DNS (${data.Answer.length} A record(s)).`,
        detailHi:
          recordType === 'MX'
            ? `डोमेन "${hostname}" पर ${data.Answer.length} सक्रिय ईमेल सर्वर (MX) मौजूद हैं।`
            : `डोमेन "${hostname}" सार्वजनिक DNS पर सक्रिय है।`,
        sourceUrl: `https://dns.google/query?name=${encodeURIComponent(hostname)}`,
      },
    };
  } catch {
    return {
      exists: null,
      item: {
        sourceName: `Google Public DNS (${recordType})`,
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'Public DNS verification timed out.',
        detailHi: 'सार्वजनिक DNS जांच अभी उपलब्ध नहीं हो सकी।',
      },
    };
  }
}

export async function checkKeyedThreatApis(fullUrl: string): Promise<{
  items: EvidenceSourceItem[];
  matched: boolean;
}> {
  const nowIso = new Date().toISOString();
  const items: EvidenceSourceItem[] = [];
  let matched = false;

  const gsbKey = process.env.SAFE_BROWSING_API_KEY;
  if (gsbKey) {
    try {
      const res = await fetchWithTimeout(
        `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(gsbKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            client: { clientId: 'crimegraph-ai', clientVersion: '2.0' },
            threatInfo: {
              threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
              platformTypes: ['ANY_PLATFORM'],
              threatEntryTypes: ['URL'],
              threatEntries: [{ url: fullUrl }],
            },
          }),
        },
        4500
      );
      const data = await res.json();
      const matches = Array.isArray(data?.matches) ? data.matches : [];
      if (matches.length > 0) {
        matched = true;
        items.push({
          sourceName: 'Google Safe Browsing API',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          recordDate: nowIso,
          status: 'matched',
          detailEn: `Flagged by Google Safe Browsing (${matches.map((m: any) => m.threatType).join(', ')}).`,
          detailHi: `Google Safe Browsing द्वारा खतरनाक चिह्नित (${matches.map((m: any) => m.threatType).join(', ')})।`,
        });
      } else {
        items.push({
          sourceName: 'Google Safe Browsing API',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          status: 'clean',
          detailEn: 'No malware or phishing threat match returned.',
          detailHi: 'Google Safe Browsing में कोई मैलवेयर या फ़िशिंग मिलान नहीं मिला।',
        });
      }
    } catch {
      items.push({
        sourceName: 'Google Safe Browsing API',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'Configured Google Safe Browsing API failed to respond.',
        detailHi: 'Google Safe Browsing से प्रतिक्रिया नहीं मिल सकी।',
      });
    }
  } else {
    items.push({
      sourceName: 'Google Safe Browsing API',
      sourceCategory: 'unavailable',
      checkedAt: nowIso,
      status: 'unavailable',
      detailEn: 'Not configured (requires SAFE_BROWSING_API_KEY env var).',
      detailHi: 'कॉन्फ़िगर नहीं है (SAFE_BROWSING_API_KEY आवश्यक है)।',
    });
  }

  const vtKey = process.env.VIRUSTOTAL_API_KEY;
  if (vtKey) {
    try {
      const urlId = Buffer.from(fullUrl).toString('base64url');
      const res = await fetchWithTimeout(
        `https://www.virustotal.com/api/v3/urls/${urlId}`,
        { headers: { 'x-apikey': vtKey } },
        4500
      );
      if (res.ok) {
        const data = await res.json();
        const stats = data?.data?.attributes?.last_analysis_stats;
        const maliciousCount = stats?.malicious || 0;
        const suspiciousCount = stats?.suspicious || 0;
        if (maliciousCount > 0 || suspiciousCount > 0) {
          matched = true;
          items.push({
            sourceName: 'VirusTotal URL Intelligence',
            sourceCategory: 'live_api',
            checkedAt: nowIso,
            recordDate: nowIso,
            status: 'matched',
            detailEn: `VirusTotal vendors flagged this URL (${maliciousCount} malicious, ${suspiciousCount} suspicious).`,
            detailHi: `VirusTotal स्कैन में यह लिंक संदिग्ध मिला (${maliciousCount} malicious, ${suspiciousCount} suspicious)।`,
          });
        } else {
          items.push({
            sourceName: 'VirusTotal URL Intelligence',
            sourceCategory: 'live_api',
            checkedAt: nowIso,
            status: 'clean',
            detailEn: 'No VirusTotal vendor threat flags found.',
            detailHi: 'VirusTotal के विश्लेषण में कोई खतरा नहीं दिखा।',
          });
        }
      } else {
        items.push({
          sourceName: 'VirusTotal URL Intelligence',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          status: 'unavailable',
          detailEn: 'No prior VirusTotal scan record found for this exact URL.',
          detailHi: 'इस लिंक का कोई पुराना VirusTotal रिकॉर्ड उपलब्ध नहीं है।',
        });
      }
    } catch {
      items.push({
        sourceName: 'VirusTotal URL Intelligence',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'VirusTotal lookup timed out.',
        detailHi: 'VirusTotal से संपर्क नहीं हो सका।',
      });
    }
  } else {
    items.push({
      sourceName: 'VirusTotal URL Intelligence',
      sourceCategory: 'unavailable',
      checkedAt: nowIso,
      status: 'unavailable',
      detailEn: 'Not configured (requires VIRUSTOTAL_API_KEY env var).',
      detailHi: 'कॉन्फ़िगर नहीं है (VIRUSTOTAL_API_KEY आवश्यक है)।',
    });
  }

  return { items, matched };
}

// ==============================================================================
// 2. LIVE EMAIL THREAT INTELLIGENCE (StopForumSpam, Disposable, DMARC, MX)
// ==============================================================================

export async function checkStopForumSpamEmail(email: string): Promise<{
  item: EvidenceSourceItem;
  flagged: boolean;
}> {
  const nowIso = new Date().toISOString();
  try {
    const res = await fetchWithTimeout(
      `https://api.stopforumspam.org/api?email=${encodeURIComponent(email)}&json`,
      undefined,
      4500
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const appears = data?.email?.appears === 1;
    const frequency = Number(data?.email?.frequency || 0);
    const lastSeen: string | undefined = data?.email?.lastseen;

    if (appears) {
      return {
        flagged: true,
        item: {
          sourceName: 'StopForumSpam Email Threat Feed',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          recordDate: lastSeen || nowIso,
          status: 'matched',
          detailEn: `Email appeared in StopForumSpam abuse reports (${frequency} report(s)${lastSeen ? `, last seen ${lastSeen}` : ''}).`,
          detailHi: `यह ईमेल StopForumSpam की स्पैम/दुरुपयोग रिपोर्ट (${frequency} बार) में दर्ज है।`,
          sourceUrl: 'https://www.stopforumspam.com/',
        },
      };
    }

    return {
      flagged: false,
      item: {
        sourceName: 'StopForumSpam Email Threat Feed',
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        status: 'clean',
        detailEn: 'Not reported in StopForumSpam email abuse database.',
        detailHi: 'StopForumSpam ईमेल दुरुपयोग डेटाबेस में कोई रिपोर्ट नहीं मिली।',
        sourceUrl: 'https://www.stopforumspam.com/',
      },
    };
  } catch {
    return {
      flagged: false,
      item: {
        sourceName: 'StopForumSpam Email Threat Feed',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'StopForumSpam lookup could not be reached right now.',
        detailHi: 'StopForumSpam सेवा से अभी संपर्क नहीं हो सका।',
      },
    };
  }
}

export async function checkDisposableEmail(email: string): Promise<{
  item: EvidenceSourceItem;
  isDisposable: boolean | null;
}> {
  const nowIso = new Date().toISOString();
  const endpoints = [
    `https://check.sendune.com/v1/disposable?email=${encodeURIComponent(email)}`,
    `https://disposable.debounce.io/?email=${encodeURIComponent(email)}`,
  ];

  for (const ep of endpoints) {
    try {
      const res = await fetchWithTimeout(ep, undefined, 4000);
      if (!res.ok) continue;
      const data = await res.json();
      const disp = data?.disposable === true || data?.disposable === 'true';
      return {
        isDisposable: disp,
        item: {
          sourceName: 'Disposable Email Domain Intelligence',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          status: disp ? 'caution' : 'clean',
          detailEn: disp
            ? 'Email uses a temporary/disposable domain service commonly abused in anonymous scams.'
            : 'Email domain is not listed as a temporary/disposable email provider.',
          detailHi: disp
            ? 'यह ईमेल एक अस्थायी (Disposable/Throwaway) डोमेन सेवा का उपयोग करता है।'
            : 'यह अस्थायी/थ्रोअवे ईमेल प्रदाता नहीं पाया गया।',
        },
      };
    } catch {
      // Try secondary disposable check API
    }
  }

  return {
    isDisposable: null,
    item: {
      sourceName: 'Disposable Email Domain Intelligence',
      sourceCategory: 'unavailable',
      checkedAt: nowIso,
      status: 'unavailable',
      detailEn: 'Disposable email lookup service timed out.',
      detailHi: 'अस्थायी ईमेल जांच सेवा अभी उपलब्ध नहीं हो सकी।',
    },
  };
}

export async function checkDmarcPolicy(domain: string): Promise<{
  item: EvidenceSourceItem;
  hasDmarc: boolean | null;
}> {
  const nowIso = new Date().toISOString();
  try {
    const res = await fetchWithTimeout(
      `https://dns.google/resolve?name=${encodeURIComponent(`_dmarc.${domain}`)}&type=TXT`,
      undefined,
      4000
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const answers: any[] = Array.isArray(data?.Answer) ? data.Answer : [];
    const dmarcRecord = answers.find((a) => typeof a?.data === 'string' && a.data.toUpperCase().includes('VDMARC1') || (typeof a?.data === 'string' && a.data.toUpperCase().includes('V=DMARC1')));

    if (dmarcRecord) {
      return {
        hasDmarc: true,
        item: {
          sourceName: 'DMARC Anti-Spoofing Policy (DNS)',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          status: 'clean',
          detailEn: `Domain "${domain}" publishes a DMARC anti-spoofing policy.`,
          detailHi: `डोमेन "${domain}" पर नकली ईमेल रोकने की DMARC सुरक्षा नीति सक्रिय है।`,
        },
      };
    }

    return {
      hasDmarc: false,
      item: {
        sourceName: 'DMARC Anti-Spoofing Policy (DNS)',
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        status: 'caution',
        detailEn: `No DMARC policy found on "${domain}" — domains without DMARC are easier for scammers to spoof.`,
        detailHi: `"${domain}" पर DMARC नीति नहीं मिली — ऐसे डोमेन के नाम से नकली ईमेल भेजना आसान होता है।`,
      },
    };
  } catch {
    return {
      hasDmarc: null,
      item: {
        sourceName: 'DMARC Anti-Spoofing Policy (DNS)',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'DMARC DNS lookup timed out.',
        detailHi: 'DMARC DNS जांच उपलब्ध नहीं हो सकी।',
      },
    };
  }
}

// ==============================================================================
// 3. PHONE NUMBER VALIDATION, INDIAN DOT PLAN & OPTIONAL KEYED FRAUD APIS
// ==============================================================================

export function analyzeIndianPhoneNumber(normalizedPhone: string): {
  isOfficialHelpline: boolean;
  officialNameEn?: string;
  officialNameHi?: string;
  formatCaution: boolean;
  item: EvidenceSourceItem;
} {
  const nowIso = new Date().toISOString();
  const digits = normalizedPhone.replace(/\D/g, '');

  const helpline = OFFICIAL_INDIA_HELPLINES[digits] || OFFICIAL_INDIA_HELPLINES[normalizedPhone];
  if (helpline) {
    return {
      isOfficialHelpline: true,
      officialNameEn: helpline.nameEn,
      officialNameHi: helpline.nameHi,
      formatCaution: false,
      item: {
        sourceName: 'Official Indian Emergency & Cyber Helpline Directory',
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        status: 'clean',
        detailEn: `Verified public shortcode: ${helpline.nameEn}. Note: Scammers can spoof caller IDs, so never share OTPs even on incoming helpline calls.`,
        detailHi: `यह भारत की आधिकारिक सार्वजनिक हेल्पलाइन है: ${helpline.nameHi}। ध्यान दें: कॉलर आईडी की नकल हो सकती है, इसलिए कभी OTP न दें।`,
        sourceUrl: 'https://cybercrime.gov.in/',
      },
    };
  }

  // Indian E.164 or 10-digit mobile checks
  const isIndiaPrefixed = normalizedPhone.startsWith('+91') || (digits.length === 12 && digits.startsWith('91'));
  const local10 = isIndiaPrefixed ? digits.slice(-10) : digits.length === 10 ? digits : '';

  if (local10.length === 10) {
    const firstDigit = local10[0];
    const validIndianMobileStart = ['6', '7', '8', '9'].includes(firstDigit);
    const isTollFree = digits.startsWith('1800');

    if (!validIndianMobileStart && !isTollFree) {
      return {
        isOfficialHelpline: false,
        formatCaution: true,
        item: {
          sourceName: 'Indian DoT Numbering Plan Format Check',
          sourceCategory: 'format_rule',
          checkedAt: nowIso,
          status: 'caution',
          detailEn: `10-digit Indian mobile numbers begin with 6, 7, 8, or 9; starting with "${firstDigit}" does not match standard mobile allocations (could be landline/VoIP/spoofed CLI).`,
          detailHi: `भारतीय मोबाइल नंबर 6, 7, 8 या 9 से शुरू होते हैं; "${firstDigit}" से शुरू होने वाला 10-अंकों का नंबर मानक मोबाइल श्रृंखला से मेल नहीं खाता।`,
        },
      };
    }

    return {
      isOfficialHelpline: false,
      formatCaution: false,
      item: {
        sourceName: 'Indian DoT Numbering Plan Format Check',
        sourceCategory: 'format_rule',
        checkedAt: nowIso,
        status: 'clean',
        detailEn: 'Valid Indian 10-digit mobile allocation format (series 6–9). Structural format validity does NOT prove caller safety.',
        detailHi: 'भारतीय 10-अंकों के मोबाइल नंबर प्रारूप से मेल खाता है। केवल सही प्रारूप सुरक्षा की गारंटी नहीं है।',
      },
    };
  }

  if (normalizedPhone.startsWith('+') && digits.length >= 8) {
    return {
      isOfficialHelpline: false,
      formatCaution: true,
      item: {
        sourceName: 'International E.164 Prefix Check',
        sourceCategory: 'format_rule',
        checkedAt: nowIso,
        status: 'caution',
        detailEn: 'International phone prefix (+non-91). Indian banks, police, and couriers do not call citizens from foreign/VoIP numbers.',
        detailHi: 'अंतरराष्ट्रीय फ़ोन कोड (+91 से अलग)। भारतीय बैंक, पुलिस या कूरियर विदेशी नंबर से कॉल नहीं करते।',
      },
    };
  }

  return {
    isOfficialHelpline: false,
    formatCaution: false,
    item: {
      sourceName: 'Phone Number Format Validator',
      sourceCategory: 'format_rule',
      checkedAt: nowIso,
      status: 'clean',
      detailEn: 'Valid phone digit structure; no live telecom reputation data available without carrier API.',
      detailHi: 'फ़ोन नंबर प्रारूप मान्य है; बिना टेलीकॉम API के लाइव कॉल प्रतिष्ठा उपलब्ध नहीं है।',
    },
  };
}

export async function checkKeyedPhoneApis(normalizedPhone: string): Promise<{
  items: EvidenceSourceItem[];
  threatLevel: 'matched' | 'caution' | 'clean' | 'none';
}> {
  const nowIso = new Date().toISOString();
  const items: EvidenceSourceItem[] = [];
  let threatLevel: 'matched' | 'caution' | 'clean' | 'none' = 'none';
  const digits = normalizedPhone.replace(/\D/g, '');
  const e164India = digits.length === 10 ? `91${digits}` : digits;

  const ipqsKey = process.env.IPQS_API_KEY;
  if (ipqsKey) {
    try {
      const res = await fetchWithTimeout(
        `https://www.ipqualityscore.com/api/json/phone/${encodeURIComponent(ipqsKey)}/${encodeURIComponent(e164India)}?country[]=IN`,
        undefined,
        5000
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.success) {
          const score = Number(data.fraud_score || 0);
          const isVoip = Boolean(data.VOIP);
          const recentAbuse = Boolean(data.recent_abuse);
          const carrier = data.carrier || 'Unknown carrier';
          const lineType = data.line_type || 'Unknown';

          if (score >= 75 || recentAbuse) {
            threatLevel = 'matched';
            items.push({
              sourceName: 'IPQualityScore Phone Fraud Intelligence',
              sourceCategory: 'live_api',
              checkedAt: nowIso,
              recordDate: nowIso,
              status: 'matched',
              detailEn: `High fraud score (${score}/100${recentAbuse ? ', recent abuse reported' : ''}). Carrier: ${carrier}, Type: ${lineType}.`,
              detailHi: `उच्च जोखिम स्कोर (${score}/100${recentAbuse ? ', हालिया दुरुपयोग दर्ज' : ''})। कैरियर: ${carrier}।`,
            });
          } else if (score >= 45 || isVoip) {
            threatLevel = 'caution';
            items.push({
              sourceName: 'IPQualityScore Phone Fraud Intelligence',
              sourceCategory: 'live_api',
              checkedAt: nowIso,
              recordDate: nowIso,
              status: 'caution',
              detailEn: `Moderate caution (${score}/100${isVoip ? ', VoIP/virtual line' : ''}). Carrier: ${carrier}, Type: ${lineType}.`,
              detailHi: `मध्यम सावधानी (${score}/100${isVoip ? ', VoIP नंबर' : ''})। कैरियर: ${carrier}।`,
            });
          } else {
            threatLevel = 'clean';
            items.push({
              sourceName: 'IPQualityScore Phone Fraud Intelligence',
              sourceCategory: 'live_api',
              checkedAt: nowIso,
              recordDate: nowIso,
              status: 'clean',
              detailEn: `Low fraud score (${score}/100). Active=${Boolean(data.active)}, Carrier: ${carrier}, Type: ${lineType}.`,
              detailHi: `कम जोखिम स्कोर (${score}/100)। कैरियर: ${carrier}, प्रकार: ${lineType}।`,
            });
          }
        }
      }
    } catch {
      items.push({
        sourceName: 'IPQualityScore Phone Fraud Intelligence',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'IPQualityScore phone request failed or timed out.',
        detailHi: 'IPQualityScore से प्रतिक्रिया नहीं मिल सकी।',
      });
    }
  } else {
    items.push({
      sourceName: 'IPQualityScore Phone Fraud Intelligence',
      sourceCategory: 'unavailable',
      checkedAt: nowIso,
      status: 'unavailable',
      detailEn: 'Not configured (requires IPQS_API_KEY env var for live VoIP, spam score & carrier checks).',
      detailHi: 'कॉन्फ़िगर नहीं है (लाइव VoIP और स्पैम स्कोर के लिए IPQS_API_KEY आवश्यक है)।',
    });
  }

  const numverifyKey = process.env.NUMVERIFY_API_KEY;
  if (numverifyKey) {
    try {
      const res = await fetchWithTimeout(
        `http://apilayer.net/api/validate?access_key=${encodeURIComponent(numverifyKey)}&number=${encodeURIComponent(e164India)}`,
        undefined,
        4500
      );
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.valid === 'boolean') {
          items.push({
            sourceName: 'Numverify Telecom Carrier Lookup',
            sourceCategory: 'live_api',
            checkedAt: nowIso,
            status: data.valid ? 'clean' : 'caution',
            detailEn: `Valid=${data.valid}, Carrier=${data.carrier || 'Unknown'}, LineType=${data.line_type || 'Unknown'}, Location=${data.location || 'Unknown'}.`,
            detailHi: `वैध=${data.valid}, कैरियर=${data.carrier || 'अज्ञात'}, प्रकार=${data.line_type || 'अज्ञात'}।`,
          });
        }
      }
    } catch {
      items.push({
        sourceName: 'Numverify Telecom Carrier Lookup',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'Numverify lookup failed.',
        detailHi: 'Numverify से संपर्क नहीं हो सका।',
      });
    }
  }

  return { items, threatLevel };
}

// ==============================================================================
// 4. INDIAN UPI PSP DIRECTORY & IMPERSONATION INDICATORS
// ==============================================================================

export function analyzeIndianUpi(upiId: string): {
  item: EvidenceSourceItem;
  knownPsp: boolean;
  providerName?: string;
} {
  const nowIso = new Date().toISOString();
  const [localPart = '', handle = ''] = upiId.toLowerCase().split('@');
  const providerName = NPCI_UPI_PSP_DIRECTORY[handle];
  const knownPsp = Boolean(providerName);

  const hasInvalidDots = localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..');

  if (hasInvalidDots) {
    return {
      knownPsp,
      providerName,
      item: {
        sourceName: 'NPCI Indian UPI VPA Format & PSP Directory',
        sourceCategory: 'format_rule',
        checkedAt: nowIso,
        status: 'caution',
        detailEn: `Unusual punctuation in UPI username before "@${handle}". Verify exact VPA inside your bank/UPI app.`,
        detailHi: `"@${handle}" से पहले असामान्य बिंदु (.) प्रारूप मिला। भुगतान से पहले अपने UPI ऐप में जांचें।`,
      },
    };
  }

  return {
    knownPsp,
    providerName,
    item: {
      sourceName: 'NPCI Indian UPI VPA Format & PSP Directory',
      sourceCategory: 'format_rule',
      checkedAt: nowIso,
      status: knownPsp ? 'clean' : 'caution',
      detailEn: knownPsp
        ? `Handle "@${handle}" maps to recognized PSP: ${providerName}. Note: A valid handle only identifies the app/bank, not whether the account owner is honest.`
        : `Handle "@${handle}" is not in our recognized Indian bank/UPI PSP handle list. Double-check recipient name inside your official UPI app.`,
      detailHi: knownPsp
        ? `हैंडल "@${handle}" मान्यता प्राप्त बैंक/ऐप (${providerName}) से जुड़ा है। ध्यान दें: यह केवल ऐप बताता है, व्यक्ति की ईमानदारी नहीं।`
        : `हैंडल "@${handle}" हमारे सामान्य भारतीय UPI बैंक हैंडल डेटाबेस में नहीं मिला।`,
    },
  };
}

// ==============================================================================
// 5. PUBLIC BLOCKCHAIN EXPLORER CHECK (Ethereum Blockscout & Bitcoin Blockstream)
// ==============================================================================

export async function checkCryptoExplorer(address: string): Promise<{
  item: EvidenceSourceItem;
  isFlaggedScam: boolean;
}> {
  const nowIso = new Date().toISOString();
  const clean = address.trim();

  if (/^0x[a-fA-F0-9]{40}$/.test(clean)) {
    try {
      const res = await fetchWithTimeout(
        `https://eth.blockscout.com/api/v2/addresses/${encodeURIComponent(clean)}`,
        undefined,
        4500
      );
      if (res.ok) {
        const data = await res.json();
        const isScam = Boolean(data?.is_scam);
        const hasContract = Boolean(data?.is_contract);
        const balanceWei = data?.coin_balance ? BigInt(data.coin_balance) : BigInt(0);
        const hasBalance = balanceWei > BigInt(0);

        return {
          isFlaggedScam: isScam,
          item: {
            sourceName: 'Blockscout Public Ethereum Explorer',
            sourceCategory: 'live_api',
            checkedAt: nowIso,
            status: isScam ? 'matched' : 'clean',
            detailEn: isScam
              ? 'Flagged as a scam address on Blockscout public explorer.'
              : `Valid Ethereum address on-chain (${hasContract ? 'Smart Contract' : 'Wallet'}, balance ${hasBalance ? 'non-zero' : 'zero/unfunded'}). On-chain existence does not verify sender trustworthiness.`,
            detailHi: isScam
              ? 'Blockscout एक्सप्लोरर पर यह वॉलेट स्कैम के रूप में चिह्नित है।'
              : `वैध Ethereum पता (${hasContract ? 'स्मार्ट कॉन्ट्रैक्ट' : 'वॉलेट'})। ब्लॉकचेन पर होना सुरक्षा की गारंटी नहीं है।`,
            sourceUrl: `https://eth.blockscout.com/address/${encodeURIComponent(clean)}`,
          },
        };
      }
    } catch {
      // Fall through cleanly
    }
  } else if (/^(1|3)[a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(clean) || /^bc1[a-z0-9]{25,59}$/i.test(clean)) {
    try {
      const res = await fetchWithTimeout(
        `https://blockstream.info/api/address/${encodeURIComponent(clean)}`,
        undefined,
        4500
      );
      if (res.ok) {
        const data = await res.json();
        const txCount = Number(data?.chain_stats?.tx_count || 0);
        return {
          isFlaggedScam: false,
          item: {
            sourceName: 'Blockstream Public Bitcoin Explorer',
            sourceCategory: 'live_api',
            checkedAt: nowIso,
            status: 'clean',
            detailEn: `Valid Bitcoin address observed on-chain (${txCount} confirmed transaction(s)). Public block explorers cannot identify off-chain scam operators alone.`,
            detailHi: `वैध Bitcoin पता (${txCount} पुष्ट लेनदेन)। पब्लिक एक्सप्लोरर अकेले धोखाधड़ी की पुष्टि नहीं कर सकता।`,
            sourceUrl: `https://blockstream.info/address/${encodeURIComponent(clean)}`,
          },
        };
      }
    } catch {
      // Fall through cleanly
    }
  }

  return {
    isFlaggedScam: false,
    item: {
      sourceName: 'Blockchain Explorer & Sanctions Feeds',
      sourceCategory: 'unavailable',
      checkedAt: nowIso,
      status: 'unavailable',
      detailEn: 'Public explorer lookup timed out or wallet risk/sanctions attribution feeds are not configured.',
      detailHi: 'ब्लॉकचेन एक्सप्लोरर या प्रतिबंध/स्कैम फ़ीड अभी उपलब्ध नहीं हैं।',
    },
  };
}

export function getOfficialIndianResources(type: ResolvedCheckType): OfficialResourceLink[] {
  const base: OfficialResourceLink[] = [
    {
      labelEn: 'I4C Check Suspect Portal (cybercrime.gov.in)',
      labelHi: 'आधिकारिक संदिग्ध जांच पोर्टल (cybercrime.gov.in)',
      url: 'https://cybercrime.gov.in/',
      noteEn: 'Verify reported mobile numbers, UPI IDs & bank accounts manually via Report & Check Suspect (no open public API exists).',
      noteHi: 'रिपोर्ट किए गए फ़ोन नंबर, UPI और बैंक खातों की आधिकारिक जांच के लिए पोर्टल पर "Report & Check Suspect" उपयोग करें।',
    },
    {
      labelEn: 'DoT Sanchar Saathi – Chakshu Portal',
      labelHi: 'दूरसंचार विभाग (DoT) संचार साथी – चक्षु पोर्टल',
      url: 'https://sancharsaathi.gov.in/sfc/',
      noteEn: 'Report suspected fraud calls, SMS, or WhatsApp messages directly to India’s Department of Telecommunications.',
      noteHi: 'संदिग्ध धोखाधड़ी कॉल, SMS या WhatsApp संदेशों की सीधी शिकायत भारत सरकार के दूरसंचार विभाग में करें।',
    },
  ];

  if (type === 'url' || type === 'email') {
    base.push({
      labelEn: 'URLScan.io Public Lookup',
      labelHi: 'URLScan.io सार्वजनिक डोमेन जांच',
      url: 'https://urlscan.io/',
      noteEn: 'Inspect public domain scan history safely without visiting suspicious links directly.',
      noteHi: 'संदिग्ध लिंक खोले बिना डोमेन का सार्वजनिक इतिहास सुरक्षित रूप से देखें।',
    });
  }

  return base;
}
