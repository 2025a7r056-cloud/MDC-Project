import { NextRequest, NextResponse } from 'next/server';
import {
  DEMO_SCAM_REGISTRY,
  PUBLIC_NETWORK_CLUSTERS,
} from '@/data/scamSafetyData';
import {
  countCommunityReportsByStatus,
  detectIdentifierType,
  normalizeIdentifier,
  validateIdentifierFormat,
} from '@/lib/publicSafetyStore';
import {
  checkDnsLookup,
  checkIndianUpiHandle,
  checkKeyedThreatApis,
  checkOpenPhish,
  checkRdapRegistration,
  checkUrlScanArchive,
  extractApexDomain,
  extractHostname,
  getOfficialIndianResources,
} from '@/lib/threatIntel';
import {
  AppMode,
  EvidenceSourceItem,
  ResolvedCheckType,
  ScamCheckCategory,
  ScamCheckResponse,
  ScamCheckType,
} from '@/types/publicSafety';

function analyzeHeuristics(normalized: string, type: ResolvedCheckType) {
  const indicatorsEn: string[] = [];
  const indicatorsHi: string[] = [];
  let riskSignal: 'warning' | 'caution' | 'clean' = 'clean';

  if (type === 'url') {
    const lower = normalized.toLowerCase();
    if (lower.startsWith('http://')) {
      indicatorsEn.push('Uses unencrypted HTTP instead of HTTPS (browsers warn on password/payment pages).');
      indicatorsHi.push('यह लिंक सुरक्षित HTTPS के बजाय असुरक्षित HTTP का उपयोग करता है।');
      riskSignal = 'caution';
    }
    if (/(\.xyz|\.top|\.click|\.buzz|\.tk|\.ml|\.ga|\.cf)(\/|$)/i.test(lower)) {
      indicatorsEn.push('Uses a low-cost TLD (.xyz / .top / .click etc.) commonly seen in temporary scam links.');
      indicatorsHi.push('इसमें .xyz / .top / .click जैसा डोमेन अंत है जो अस्थायी धोखाधड़ी लिंक में आम है।');
      riskSignal = 'caution';
    }
    if (/(bit\.ly|tinyurl\.com|t\.co|rb\.gy|shorturl)/i.test(lower)) {
      indicatorsEn.push('Shortened link hides the true destination website domain.');
      indicatorsHi.push('शॉर्ट लिंक असली वेबसाइट के पते को छुपाता है।');
      riskSignal = 'caution';
    }
    if (/(kyc|verify|reward|bonus|refund|urgent|suspended|lottery|update-bank|epfo|aadhaar-update)/i.test(lower)) {
      indicatorsEn.push('URL contains lure/urgency terms ("kyc", "verify", "reward", "refund", "aadhaar-update").');
      indicatorsHi.push('वेब पते में "kyc", "verify", "reward", या "refund" जैसे लालच/जल्दबाज़ी वाले शब्द हैं।');
      riskSignal = 'caution';
    }
    if (/^\d{1,3}(\.\d{1,3}){3}/.test(lower.replace(/^https?:\/\//, ''))) {
      indicatorsEn.push('Points directly to a numeric IP address rather than a verified organization domain.');
      indicatorsHi.push('यह आधिकारिक वेबसाइट नाम के बजाय सीधे IP नंबर पर ले जाता है।');
      riskSignal = 'warning';
    }
  } else if (type === 'upi') {
    if (/(kyc|help|support|care|refund|prize|cashback|reward|verify|customercare|helpline)/i.test(normalized)) {
      indicatorsEn.push('UPI handle contains impersonation-prone support/KYC/refund keywords.');
      indicatorsHi.push('UPI आईडी में "support / kyc / refund" जैसे शब्द हैं जिनका उपयोग नकली पेमेंट अनुरोध में होता है।');
      riskSignal = 'caution';
    }
  } else if (type === 'email') {
    if (/(urgent|winner|lottery|bonus|verify-account|kyc|claim-prize)/i.test(normalized)) {
      indicatorsEn.push('Sender address contains urgency or prize keywords uncommon for genuine institutions.');
      indicatorsHi.push('ईमेल पते में "urgent", "winner" या "bonus" जैसे संदिग्ध शब्द हैं।');
      riskSignal = 'caution';
    }
    if (/(mailinator|tempmail|guerrillamail|yopmail|10minutemail)/i.test(normalized)) {
      indicatorsEn.push('Uses a temporary/disposable email provider.');
      indicatorsHi.push('यह एक अस्थायी (Disposable) ईमेल सेवा का पता है।');
      riskSignal = 'caution';
    }
  }

  return { indicatorsEn, indicatorsHi, riskSignal };
}

function buildRecommendations(category: ScamCheckCategory, type: ResolvedCheckType): { en: string[]; hi: string[] } {
  const baseEn = [
    'Never share your OTP, ATM PIN, CVV, Aadhaar/PAN photo, or UPI PIN with anyone.',
    'Golden UPI Rule: You NEVER need to enter your UPI PIN or scan a QR code to receive money.',
  ];
  const baseHi = [
    'अपना OTP, ATM PIN, CVV, या UPI PIN कभी किसी के साथ साझा न करें।',
    'सुनहरा UPI नियम: पैसे प्राप्त करने के लिए आपको कभी भी UPI PIN डालने या QR कोड स्कैन करने की ज़रूरत नहीं होती।',
  ];

  if (type === 'url') {
    baseEn.push('Avoid clicking links from unknown SMS/WhatsApp messages. Type the official bank or government URL yourself.');
    baseHi.push('अनजान SMS/WhatsApp लिंक पर क्लिक करने के बजाय हमेशा खुद ब्राउज़र में आधिकारिक वेबसाइट टाइप करें।');
  } else if (type === 'phone') {
    baseEn.push('Use the official I4C "Check Suspect" page on cybercrime.gov.in or report fraud calls via DoT Sanchar Saathi Chakshu.');
    baseHi.push('संदिग्ध नंबर की आधिकारिक जांच के लिए cybercrime.gov.in पर "Check Suspect" और शिकायत के लिए चक्षु पोर्टल का उपयोग करें।');
  } else if (type === 'upi') {
    baseEn.push('Verify the registered banking name shown on your UPI app screen and ensure it says "Pay" vs "Receive" before confirming.');
    baseHi.push('UPI ऐप पर पैसे भेजने से पहले स्क्रीन पर दिखने वाला बैंकिंग नाम और राशि ध्यान से जांचें।');
  } else if (type === 'email') {
    baseEn.push('Check the sender’s exact domain carefully and never pay "registration fees" for job offers or lottery prizes.');
    baseHi.push('ईमेल भेजने वाले का मुख्य डोमेन ध्यान से देखें और नौकरी या इनाम के नाम पर कोई फीस न दें।');
  }

  if (category === 'known_warning' || category === 'caution' || category === 'unable_to_verify') {
    baseEn.push('If money has already been lost, call 1930 immediately (India Cyber Financial Fraud Helpline), inform your bank, and file a report at cybercrime.gov.in.');
    baseHi.push('यदि पैसे पहले ही कट चुके हैं, तो तुरंत 1930 पर कॉल करें, अपने बैंक को सूचित करें और cybercrime.gov.in पर शिकायत दर्ज करें।');
  }

  return { en: baseEn, hi: baseHi };
}

export async function POST(req: NextRequest) {
  const nowIso = new Date().toISOString();
  try {
    const body = await req.json();
    const rawValue = typeof body?.value === 'string' ? body.value.trim() : '';
    const requestedType = (body?.type as ScamCheckType) || 'auto';
    const mode: AppMode = body?.mode === 'demo' ? 'demo' : 'production';

    if (!rawValue) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a phone number, UPI ID, website link, email, or crypto wallet to check.' },
        { status: 400 }
      );
    }

    const detectedType: ResolvedCheckType | null =
      requestedType === 'auto' ? detectIdentifierType(rawValue) : (requestedType as ResolvedCheckType);

    if (!detectedType) {
      const unableRes: ScamCheckResponse = {
        ok: true,
        mode,
        checkedValue: rawValue,
        normalizedValue: rawValue,
        detectedType: 'phone',
        category: 'unable_to_verify',
        categoryTitle: 'Unable to Verify',
        categoryTitleHi: 'सत्यापित करने में असमर्थ',
        confidenceNote:
          'This input did not match a recognizable phone number, UPI ID, website URL, email address, or crypto wallet format.',
        confidenceNoteHi:
          'यह जानकारी किसी मान्य फ़ोन नंबर, UPI आईडी, वेबसाइट लिंक, ईमेल या क्रिप्टो वॉलेट प्रारूप से मेल नहीं खाती।',
        demoMode: mode === 'demo',
        dataSourceLabel: mode === 'demo' ? 'Demo Mode — Format Check' : 'Production Mode — Format Check',
        dataSourceLabelHi: mode === 'demo' ? 'डेमो मोड — प्रारूप जांच' : 'प्रोडक्शन मोड — प्रारूप जांच',
        sourcesChecked: [
          {
            sourceName: 'Identifier Format Validator',
            sourceCategory: 'format_rule',
            checkedAt: nowIso,
            status: 'unavailable',
            detailEn: 'Input format could not be classified automatically. Select the exact type above and verify spelling.',
            detailHi: 'प्रारूप स्वतः पहचाना नहीं जा सका। कृपया ऊपर से सही श्रेणी चुनें।',
          },
        ],
        officialResources: getOfficialIndianResources('phone'),
        analysis: {
          whatWasChecked: `Input "${rawValue}" (unrecognized format).`,
          whatWasCheckedHi: `दर्ज जानकारी "${rawValue}" (अस्पष्ट प्रारूप)।`,
          whatWasFound: 'No verification could run because the text did not match a valid phone, UPI, URL, email, or wallet.',
          whatWasFoundHi: 'मान्य प्रारूप न होने के कारण जांच पूरी नहीं हो सकी।',
          verifiedComplaintsStatus: 'No official database lookup performed.',
          verifiedComplaintsStatusHi: 'कोई आधिकारिक डेटाबेस जांच नहीं हुई।',
          approvedCommunityReportsCount: 0,
          pendingCommunityReportsCount: 0,
          suspiciousIndicators: [],
          suspiciousIndicatorsHi: [],
          unavailableInformation: ['Please select Phone, UPI ID, Website, Email, or Crypto Wallet manually and check spelling.'],
          unavailableInformationHi: ['कृपया ऊपर से सही श्रेणी चुनें और स्पेलिंग जांचें।'],
        },
        recommendations: buildRecommendations('unable_to_verify', 'phone').en,
        recommendationsHi: buildRecommendations('unable_to_verify', 'phone').hi,
        relatedNetwork: null,
        checkedAt: nowIso,
      };
      return NextResponse.json(unableRes);
    }

    const validation = validateIdentifierFormat(rawValue, detectedType);
    if (!validation.valid) {
      return NextResponse.json({ ok: false, error: validation.reason }, { status: 400 });
    }

    const normalized = normalizeIdentifier(rawValue, detectedType);
    const sourcesChecked: EvidenceSourceItem[] = [];
    const suspiciousIndicators: string[] = [];
    const suspiciousIndicatorsHi: string[] = [];

    // 1. Check Official Indian Verified Helplines (Real factual public constants)
    const isOfficialIndiaHelpline =
      (detectedType === 'phone' && (normalized === '1930' || normalized === '112')) ||
      (detectedType === 'url' && normalized.includes('cybercrime.gov.in')) ||
      (detectedType === 'url' && normalized.includes('sancharsaathi.gov.in'));

    if (isOfficialIndiaHelpline) {
      sourcesChecked.push({
        sourceName: 'Official Government of India Public Helpline Directory',
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        status: 'clean',
        detailEn: `Matches an official Indian citizen cyber safety helpline/portal (${normalized}). Beware: callers can still spoof numbers, so never share OTPs.`,
        detailHi: `यह भारत सरकार की आधिकारिक साइबर सुरक्षा हेल्पलाइन/पोर्टल (${normalized}) से मेल खाता है। फिर भी कभी किसी को OTP न बताएं।`,
        sourceUrl: 'https://cybercrime.gov.in/',
      });
    }

    // 2. Demo Mode ONLY: Check synthetic demonstration registry
    const demoMatch =
      mode === 'demo'
        ? DEMO_SCAM_REGISTRY.find((entry) => {
            const normEntry = normalizeIdentifier(entry.identifier, entry.type);
            if (entry.type !== detectedType) return false;
            if (normEntry === normalized) return true;
            if (detectedType === 'phone' && normEntry.replace(/^\+91/, '') === normalized.replace(/^\+91/, '')) return true;
            return false;
          })
        : undefined;

    if (mode === 'demo' && demoMatch) {
      sourcesChecked.push({
        sourceName: 'CrimeGraph Simulated Demonstration Dataset [DEMO ONLY]',
        sourceCategory: 'demo_data',
        checkedAt: nowIso,
        recordDate: '2026-10-15',
        status: demoMatch.category === 'known_warning' ? 'matched' : demoMatch.category === 'caution' ? 'caution' : 'clean',
        detailEn: `[DEMO DATA] ${demoMatch.summaryEn}`,
        detailHi: `[डेमो डेटा] ${demoMatch.summaryHi}`,
      });
      suspiciousIndicators.push(...demoMatch.indicatorsEn.map((i) => `[Demo] ${i}`));
      suspiciousIndicatorsHi.push(...demoMatch.indicatorsHi.map((i) => `[डेमो] ${i}`));
    }

    // 3. Local Moderated Citizen Reports (Strict separation: ONLY Admin-approved reports affect risk in Production)
    const reportStats = countCommunityReportsByStatus(normalized);
    sourcesChecked.push({
      sourceName: 'CrimeGraph Moderated Citizen Reports Repository',
      sourceCategory: 'community_moderated',
      checkedAt: nowIso,
      recordDate: reportStats.latestApprovedDate,
      status: reportStats.approvedCount >= 2 ? 'matched' : reportStats.approvedCount === 1 ? 'caution' : 'clean',
      detailEn:
        reportStats.approvedCount > 0
          ? `${reportStats.approvedCount} administrator-moderated citizen report(s) found (plus ${reportStats.pendingCount} pending review). Citizen reports are advisory and not legal proof.`
          : `0 moderator-approved citizen reports found (${reportStats.pendingCount} unverified pending review).`,
      detailHi:
        reportStats.approvedCount > 0
          ? `${reportStats.approvedCount} एडमिन-समीक्षित नागरिक रिपोर्ट मिलीं (${reportStats.pendingCount} समीक्षाधीन)।`
          : `कोई स्वीकृत नागरिक रिपोर्ट नहीं मिली (${reportStats.pendingCount} अभी समीक्षाधीन हैं)।`,
    });

    if (reportStats.approvedCount > 0) {
      suspiciousIndicators.push(
        `${reportStats.approvedCount} moderator-approved citizen scam report(s) reference this identifier.`
      );
      suspiciousIndicatorsHi.push(
        `एडमिन द्वारा समीक्षित ${reportStats.approvedCount} नागरिक रिपोर्ट इस जानकारी से जुड़ी हैं।`
      );
    }

    // 4. Heuristics
    const heuristics = analyzeHeuristics(normalized, detectedType);
    suspiciousIndicators.push(...heuristics.indicatorsEn);
    suspiciousIndicatorsHi.push(...heuristics.indicatorsHi);

    // 5. Real External Threat Intelligence (Live for URL & Email domains)
    let liveThreatMatched = false;
    let liveCautionTriggered = false;
    let liveCleanConfirmed = false;

    if (detectedType === 'url') {
      const fullUrl = /^https?:\/\//i.test(rawValue) ? rawValue : `https://${rawValue}`;
      const hostname = extractHostname(rawValue);
      const apexDomain = extractApexDomain(hostname);

      const [openPhishRes, urlScanRes, rdapRes, dnsRes, keyedRes] = await Promise.all([
        checkOpenPhish(fullUrl, hostname),
        checkUrlScanArchive(hostname),
        checkRdapRegistration(apexDomain),
        checkDnsLookup(hostname, 'A'),
        checkKeyedThreatApis(fullUrl),
      ]);

      sourcesChecked.push(openPhishRes.item, urlScanRes.item, rdapRes.item, dnsRes.item, ...keyedRes.items);

      if (openPhishRes.matched || urlScanRes.signal === 'matched' || keyedRes.matched) {
        liveThreatMatched = true;
        if (openPhishRes.matched) {
          suspiciousIndicators.push(openPhishRes.item.detailEn);
          suspiciousIndicatorsHi.push(openPhishRes.item.detailHi);
        }
        if (urlScanRes.signal === 'matched') {
          suspiciousIndicators.push(urlScanRes.item.detailEn);
          suspiciousIndicatorsHi.push(urlScanRes.item.detailHi);
        }
        for (const ki of keyedRes.items) {
          if (ki.status === 'matched') {
            suspiciousIndicators.push(ki.detailEn);
            suspiciousIndicatorsHi.push(ki.detailHi);
          }
        }
      }

      if (urlScanRes.signal === 'caution' || rdapRes.signal === 'caution' || dnsRes.exists === false) {
        liveCautionTriggered = true;
        if (rdapRes.signal === 'caution') {
          suspiciousIndicators.push(rdapRes.item.detailEn);
          suspiciousIndicatorsHi.push(rdapRes.item.detailHi);
        }
        if (urlScanRes.signal === 'caution') {
          suspiciousIndicators.push(urlScanRes.item.detailEn);
          suspiciousIndicatorsHi.push(urlScanRes.item.detailHi);
        }
        if (dnsRes.exists === false) {
          suspiciousIndicators.push(dnsRes.item.detailEn);
          suspiciousIndicatorsHi.push(dnsRes.item.detailHi);
        }
      }

      if (
        !openPhishRes.matched &&
        !keyedRes.matched &&
        urlScanRes.signal === 'clean' &&
        rdapRes.signal === 'clean' &&
        dnsRes.exists === true
      ) {
        liveCleanConfirmed = true;
      }
    } else if (detectedType === 'email') {
      const domain = normalized.split('@')[1] || '';
      const apex = extractApexDomain(domain);
      const [mxRes, rdapRes, urlScanRes] = await Promise.all([
        checkDnsLookup(domain, 'MX'),
        checkRdapRegistration(apex),
        checkUrlScanArchive(domain),
      ]);
      sourcesChecked.push(mxRes.item, rdapRes.item, urlScanRes.item);

      if (urlScanRes.signal === 'matched') {
        liveThreatMatched = true;
        suspiciousIndicators.push(urlScanRes.item.detailEn);
        suspiciousIndicatorsHi.push(urlScanRes.item.detailHi);
      }
      if (mxRes.exists === false || rdapRes.signal === 'caution') {
        liveCautionTriggered = true;
        if (mxRes.exists === false) {
          suspiciousIndicators.push(mxRes.item.detailEn);
          suspiciousIndicatorsHi.push(mxRes.item.detailHi);
        }
        if (rdapRes.signal === 'caution') {
          suspiciousIndicators.push(rdapRes.item.detailEn);
          suspiciousIndicatorsHi.push(rdapRes.item.detailHi);
        }
      }
    } else if (detectedType === 'upi') {
      const upiCheck = checkIndianUpiHandle(normalized);
      sourcesChecked.push(upiCheck.item);
      if (!upiCheck.knownPsp) {
        liveCautionTriggered = true;
        suspiciousIndicators.push(upiCheck.item.detailEn);
        suspiciousIndicatorsHi.push(upiCheck.item.detailHi);
      }
      sourcesChecked.push({
        sourceName: 'I4C Check Suspect & NPCI Real-Time UPI Directory',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn:
          'No open public API is offered by NPCI or I4C for automated UPI checks. Use cybercrime.gov.in Check Suspect manually or confirm recipient name inside your UPI app.',
        detailHi:
          'NPCI या I4C द्वारा स्वचालित सार्वजनिक UPI जांच API उपलब्ध नहीं है। कृपया अपने UPI ऐप में नाम जांचें या cybercrime.gov.in पर मैन्युअल जांच करें।',
        sourceUrl: 'https://cybercrime.gov.in/',
      });
    } else if (detectedType === 'phone') {
      sourcesChecked.push({
        sourceName: 'I4C Suspect Repository & DoT Sanchar Saathi Chakshu',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn:
          'Restricted to regulated banks/telecom portals and manual web captcha lookup (cybercrime.gov.in). Real-time live telecom fraud status is unavailable here.',
        detailHi:
          'यह आधिकारिक डेटाबेस केवल बैंकों और मैन्युअल वेब जांच (cybercrime.gov.in) के लिए उपलब्ध है; लाइव टेलीकॉम API जुड़ा नहीं है।',
        sourceUrl: 'https://cybercrime.gov.in/',
      });
    } else if (detectedType === 'crypto') {
      sourcesChecked.push({
        sourceName: 'Blockchain Sanctions / Analytics Feeds',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'External blockchain intelligence APIs are not configured in this deployment.',
        detailHi: 'इस संस्करण में बाहरी ब्लॉकचेन इंटेलिजेंस API जुड़े नहीं हैं।',
      });
    }

    // 6. Determine Result Category strictly & honestly without fabricating matches
    let category: ScamCheckCategory = 'unable_to_verify';
    let categoryTitle = 'Unable to Verify';
    let categoryTitleHi = 'सत्यापित करने में असमर्थ';
    let confidenceNote =
      'No verified real-time source or moderated report confirms whether this identifier is safe or risky. Stay cautious and verify independently.';
    let confidenceNoteHi =
      'इस जानकारी के सुरक्षित या संदिग्ध होने की पुष्टि करने वाला कोई लाइव आधिकारिक डेटाबेस उपलब्ध नहीं है। सावधानी बरतें।';

    if (
      liveThreatMatched ||
      reportStats.approvedCount >= 2 ||
      heuristics.riskSignal === 'warning' ||
      demoMatch?.category === 'known_warning'
    ) {
      category = 'known_warning';
      categoryTitle = 'Known Warning Signs Found';
      categoryTitleHi = 'चेतावनी संकेत मिले हैं';
      confidenceNote =
        mode === 'demo' && demoMatch
          ? '[DEMO DATA] Sample warning indicators matched in Demonstration Mode. Do not treat demo test records as real-world accusations.'
          : 'Warning signs were detected by live threat feeds, moderated citizen reports, or high-risk URL structure. Pause before trusting.';
      confidenceNoteHi =
        mode === 'demo' && demoMatch
          ? '[डेमो डेटा] डेमो मोड में नमूना चेतावनी संकेत मिले हैं।'
          : 'लाइव सुरक्षा फ़ीड, समीक्षित नागरिक रिपोर्ट या संदिग्ध लिंक संकेतों में चेतावनी मिली है। भरोसा करने से पहले रुकें।';
    } else if (
      liveCautionTriggered ||
      reportStats.approvedCount === 1 ||
      heuristics.riskSignal === 'caution' ||
      demoMatch?.category === 'caution'
    ) {
      category = 'caution';
      categoryTitle = 'Caution – Further Verification Recommended';
      categoryTitleHi = 'सावधानी — अतिरिक्त जांच की सलाह';
      confidenceNote =
        'Caution signals (such as newly registered/unknown domain, suspicious support keywords, or a moderated citizen report) were observed. Verify through official sources first.';
      confidenceNoteHi =
        'सावधानी के संकेत (जैसे नया/अनजान डोमेन, संदिग्ध शब्द या समीक्षित रिपोर्ट) मिले हैं। पहले आधिकारिक माध्यम से पुष्टि करें।';
    } else if (isOfficialIndiaHelpline || liveCleanConfirmed || (mode === 'demo' && demoMatch?.category === 'no_known_reports')) {
      category = 'no_known_reports';
      categoryTitle = 'No Known Reports Found';
      categoryTitleHi = 'कोई ज्ञात रिपोर्ट नहीं मिली';
      confidenceNote = isOfficialIndiaHelpline
        ? 'Verified official Government of India cyber safety helpline / portal.'
        : 'Checked configured live URL/domain sources with no malicious flags found. Always verify the exact spelling and never share OTPs.';
      confidenceNoteHi = isOfficialIndiaHelpline
        ? 'यह भारत सरकार की आधिकारिक साइबर सुरक्षा हेल्पलाइन / पोर्टल है।'
        : 'जांचे गए लाइव स्रोतों में कोई खतरा नहीं दिखा। फिर भी स्पेलिंग जांचें और कभी OTP साझा न करें।';
    }

    const unavailableSources = sourcesChecked.filter((s) => s.status === 'unavailable');
    const unavailableInfoEn = unavailableSources.map((s) => `${s.sourceName}: ${s.detailEn}`);
    const unavailableInfoHi = unavailableSources.map((s) => `${s.sourceName}: ${s.detailHi}`);

    if (unavailableInfoEn.length === 0) {
      unavailableInfoEn.push('Private bank account holder identity records are never accessible to public tools.');
      unavailableInfoHi.push('खाताधारक की निजी पहचान जानकारी सार्वजनिक टूल के लिए उपलब्ध नहीं होती।');
    }

    const activeLiveCount = sourcesChecked.filter((s) => s.sourceCategory === 'live_api').length;
    const dataSourceLabel =
      mode === 'demo'
        ? `DEMO MODE (Sample Registry + ${activeLiveCount} Live Checks)`
        : `Production Mode (${activeLiveCount} Live External Check(s) + Moderated Reports)`;
    const dataSourceLabelHi =
      mode === 'demo'
        ? `डेमो मोड (नमूना डेटा + ${activeLiveCount} लाइव जांच)`
        : `प्रोडक्शन मोड (${activeLiveCount} लाइव बाहरी जांच + समीक्षित रिपोर्ट)`;

    const recs = buildRecommendations(category, detectedType);

    // Only include Demo Pattern Cluster in Demo Mode (strict separation requirement #6)
    const relatedNetwork =
      mode === 'demo' && demoMatch?.clusterId
        ? PUBLIC_NETWORK_CLUSTERS.find((c) => c.id === demoMatch.clusterId) || null
        : null;

    const responsePayload: ScamCheckResponse = {
      ok: true,
      mode,
      checkedValue: rawValue,
      normalizedValue: normalized,
      detectedType,
      category,
      categoryTitle,
      categoryTitleHi,
      confidenceNote,
      confidenceNoteHi,
      demoMode: mode === 'demo',
      dataSourceLabel,
      dataSourceLabelHi,
      sourcesChecked,
      officialResources: getOfficialIndianResources(detectedType),
      analysis: {
        whatWasChecked: `Checked "${rawValue}" (${detectedType.toUpperCase()}) in ${mode.toUpperCase()} mode across ${sourcesChecked.length} source checks.`,
        whatWasCheckedHi: `"${rawValue}" (${detectedType.toUpperCase()}) की ${mode === 'demo' ? 'डेमो' : 'प्रोडक्शन'} मोड में ${sourcesChecked.length} स्रोतों से जांच की गई।`,
        whatWasFound:
          sourcesChecked
            .filter((s) => s.status === 'matched' || s.status === 'caution')
            .map((s) => `${s.sourceName}: ${s.detailEn}`)
            .join(' ') ||
          (isOfficialIndiaHelpline
            ? 'Verified official Government of India public safety helpline/portal.'
            : 'No warning records found across available connected sources.'),
        whatWasFoundHi:
          sourcesChecked
            .filter((s) => s.status === 'matched' || s.status === 'caution')
            .map((s) => `${s.sourceName}: ${s.detailHi}`)
            .join(' ') ||
          (isOfficialIndiaHelpline
            ? 'भारत सरकार की आधिकारिक हेल्पलाइन / पोर्टल से मेल खाता है।'
            : 'उपलब्ध जुड़े हुए स्रोतों में कोई चेतावनी रिकॉर्ड नहीं मिला।'),
        verifiedComplaintsStatus:
          mode === 'demo' && demoMatch && demoMatch.verifiedComplaintCount > 0
            ? `[DEMO DATA] ${demoMatch.verifiedComplaintCount} simulated complaint records exist in demo dataset.`
            : 'Official Government/Bank complaint registries (I4C / NPCI) require manual lookup on cybercrime.gov.in.',
        verifiedComplaintsStatusHi:
          mode === 'demo' && demoMatch && demoMatch.verifiedComplaintCount > 0
            ? `[डेमो डेटा] डेमो सेट में ${demoMatch.verifiedComplaintCount} नमूना शिकायत रिकॉर्ड हैं।`
            : 'आधिकारिक I4C / NPCI शिकायत रिकॉर्ड केवल cybercrime.gov.in पर मैन्युअल जांच द्वारा देखे जा सकते हैं।',
        approvedCommunityReportsCount: reportStats.approvedCount,
        pendingCommunityReportsCount: reportStats.pendingCount,
        suspiciousIndicators,
        suspiciousIndicatorsHi,
        unavailableInformation: unavailableInfoEn,
        unavailableInformationHi: unavailableInfoHi,
      },
      recommendations: recs.en,
      recommendationsHi: recs.hi,
      relatedNetwork,
      checkedAt: nowIso,
    };

    return NextResponse.json(responsePayload);
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to complete your check right now. Please try again.' },
      { status: 500 }
    );
  }
}
