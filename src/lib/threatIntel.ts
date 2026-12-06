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

const KNOWN_INDIAN_UPI_HANDLES = new Set([
  'okaxis',
  'okicici',
  'okhdfcbank',
  'oksbi',
  'ybl',
  'ibl',
  'axl',
  'paytm',
  'ptsbi',
  'ptyes',
  'ptaxis',
  'pthdfc',
  'upi',
  'apl',
  'rapl',
  'icici',
  'sbi',
  'hdfcbank',
  'kotak',
  'federal',
  'barodampay',
  'idbi',
  'indus',
  'aubank',
  'cnrb',
  'pnb',
  'mahb',
  'axisbank',
  'yesbank',
  'jupiteraxis',
  'sliceaxis',
  'naviaxis',
]);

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
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const text = await res.text();
      const lines = text
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const hosts = new Set<string>();
      for (const line of lines) {
        hosts.add(extractHostname(line));
      }
      cache = {
        urls: lines,
        hosts,
        fetchedAt: nowIso,
        expiresAt: now + 10 * 60 * 1000,
      };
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
            ? `Exact URL matched active phishing feed (${cache.urls.length} active entries inspected).`
            : `Domain "${hostname}" appeared in OpenPhish active phishing feed.`,
          detailHi: exactUrlMatch
            ? `यह लिंक OpenPhish के सक्रिय फ़िशिंग डेटाबेस में पाया गया है।`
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
        detailEn: `Not listed among ${cache.urls.length} active phishing URLs in the latest feed snapshot.`,
        detailHi: `ताज़ा OpenPhish फ़ीड की ${cache.urls.length} सक्रिय फ़िशिंग प्रविष्टियों में नहीं मिला।`,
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
          detailEn: `No public URLScan history exists yet for "${hostname}". Unknown or unindexed sites require extra caution.`,
          detailHi: `"${hostname}" के लिए URLScan पर कोई पुराना सार्वजनिक स्कैन रिकॉर्ड नहीं मिला। अनजान साइटों पर सावधानी रखें।`,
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

    const allTags = results.flatMap((r) => [
      ...(Array.isArray(r?.task?.tags) ? r.task.tags : []),
      ...(Array.isArray(r?.labels) ? r.labels : []),
    ]).map((t: unknown) => String(t).toLowerCase());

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
          detailEn: `Public URLScan records (${total} scan(s)) include threat tags: ${Array.from(new Set(suspiciousTags)).join(', ')}.`,
          detailHi: `URLScan सार्वजनिक रिकॉर्ड (${total} स्कैन) में खतरे के टैग मिले: ${Array.from(new Set(suspiciousTags)).join(', ')}.`,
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
          detailEn: `Found ${total} public scan(s), but domain age is very young (${domainAgeDays} days). Newly created domains are frequently used in temporary scams.`,
          detailHi: `${total} सार्वजनिक स्कैन मिले, लेकिन यह डोमेन केवल ${domainAgeDays} दिन पुराना है। नए डोमेन का उपयोग अक्सर अस्थायी ठगी में होता है।`,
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
        detailEn: `Found ${total} public scan(s) with no phishing/malware tags on search index${typeof domainAgeDays === 'number' ? ` (domain age ~${domainAgeDays} days)` : ''}.`,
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
        detailEn: 'URLScan.io search could not be reached or timed out.',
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
          detailEn: `Domain record found for "${apexDomain}", but registration date is hidden or unlisted.`,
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
          detailEn: `Domain "${apexDomain}" was registered recently on ${formattedDate} (${ageDays} days ago). Scam sites often use brand-new domains.`,
          detailHi: `डोमेन "${apexDomain}" हाल ही में ${formattedDate} (${ageDays} दिन पहले) पंजीकृत हुआ है। नकली साइटें अक्सर नए डोमेन का उपयोग करती हैं।`,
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
        detailEn: `Domain "${apexDomain}" has been registered since ${formattedDate}${typeof ageDays === 'number' ? ` (${ageDays} days old)` : ''}.`,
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
        detailEn: `Public RDAP registration lookup did not return a record for "${apexDomain}".`,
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
    const status = data?.Status; // 0 = NOERROR, 3 = NXDOMAIN

    if (status === 3 || !hasAnswers) {
      return {
        exists: false,
        item: {
          sourceName: 'Google Public DNS',
          sourceCategory: 'live_api',
          checkedAt: nowIso,
          status: 'caution',
          detailEn:
            recordType === 'MX'
              ? `No active email server (MX record) found for domain "${hostname}". Genuine companies have valid mail servers.`
              : `Domain "${hostname}" does not currently resolve to an active website IP (NXDOMAIN / no A record).`,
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
        sourceName: 'Google Public DNS',
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        status: 'clean',
        detailEn:
          recordType === 'MX'
            ? `Domain "${hostname}" has active email servers (${data.Answer.length} MX record(s)).`
            : `Domain "${hostname}" resolves cleanly in public DNS (${data.Answer.length} record(s)).`,
        detailHi:
          recordType === 'MX'
            ? `डोमेन "${hostname}" पर सक्रिय ईमेल सर्वर (MX रिकॉर्ड) मौजूद हैं।`
            : `डोमेन "${hostname}" सार्वजनिक DNS पर सक्रिय है।`,
        sourceUrl: `https://dns.google/query?name=${encodeURIComponent(hostname)}`,
      },
    };
  } catch {
    return {
      exists: null,
      item: {
        sourceName: 'Google Public DNS',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'Public DNS verification timed out or could not be reached.',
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
          detailEn: 'No malware or social-engineering threat match returned.',
          detailHi: 'Google Safe Browsing में कोई मैलवेयर या फ़िशिंग मिलान नहीं मिला।',
        });
      }
    } catch {
      items.push({
        sourceName: 'Google Safe Browsing API',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'Configured Google Safe Browsing check failed to respond.',
        detailHi: 'Google Safe Browsing से प्रतिक्रिया नहीं मिल सकी।',
      });
    }
  } else {
    items.push({
      sourceName: 'Google Safe Browsing API',
      sourceCategory: 'unavailable',
      checkedAt: nowIso,
      status: 'unavailable',
      detailEn: 'Not configured (requires SAFE_BROWSING_API_KEY environment variable).',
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
            detailEn: 'No VirusTotal security vendor flags in latest analysis.',
            detailHi: 'VirusTotal के ताज़ा विश्लेषण में कोई खतरा नहीं दिखा।',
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
        detailEn: 'VirusTotal request failed or timed out.',
        detailHi: 'VirusTotal से संपर्क नहीं हो सका।',
      });
    }
  } else {
    items.push({
      sourceName: 'VirusTotal URL Intelligence',
      sourceCategory: 'unavailable',
      checkedAt: nowIso,
      status: 'unavailable',
      detailEn: 'Not configured (requires VIRUSTOTAL_API_KEY environment variable).',
      detailHi: 'कॉन्फ़िगर नहीं है (VIRUSTOTAL_API_KEY आवश्यक है)।',
    });
  }

  return { items, matched };
}

export function checkIndianUpiHandle(upiId: string): {
  item: EvidenceSourceItem;
  knownPsp: boolean;
} {
  const nowIso = new Date().toISOString();
  const handle = upiId.split('@')[1]?.toLowerCase() || '';
  const knownPsp = KNOWN_INDIAN_UPI_HANDLES.has(handle);

  return {
    knownPsp,
    item: {
      sourceName: 'Indian UPI Handle Format Check',
      sourceCategory: 'format_rule',
      checkedAt: nowIso,
      status: knownPsp ? 'clean' : 'caution',
      detailEn: knownPsp
        ? `"@${handle}" matches a recognized Indian bank/UPI app handle format (still verify recipient name before paying).`
        : `"@${handle}" is not in our list of common Indian PSP handles. Double-check the recipient in your UPI app.`,
      detailHi: knownPsp
        ? `"@${handle}" एक ज्ञात भारतीय बैंक/UPI ऐप हैंडल प्रारूप से मेल खाता है (फिर भी पैसे भेजने से पहले नाम अवश्य जांचें)।`
        : `"@${handle}" आम भारतीय UPI बैंक हैंडल सूची में नहीं मिला। भुगतान से पहले नाम ध्यान से जांचें।`,
    },
  };
}

export function getOfficialIndianResources(type: ResolvedCheckType): OfficialResourceLink[] {
  const base: OfficialResourceLink[] = [
    {
      labelEn: 'I4C Check Suspect Portal (cybercrime.gov.in)',
      labelHi: 'आधिकारिक संदिग्ध जांच पोर्टल (cybercrime.gov.in)',
      url: 'https://cybercrime.gov.in/',
      noteEn: 'Verify reported mobile numbers, UPI IDs & bank accounts via Report & Check Suspect (no open public API exists).',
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

  if (type === 'url') {
    base.push({
      labelEn: 'URLScan.io Public Lookup',
      labelHi: 'URLScan.io सार्वजनिक लिंक जांच',
      url: 'https://urlscan.io/',
      noteEn: 'View public screenshot & infrastructure history for websites safely.',
      noteHi: 'वेबसाइटों की सुरक्षा जांच और तकनीकी इतिहास सुरक्षित रूप से देखें।',
    });
  }

  return base;
}
