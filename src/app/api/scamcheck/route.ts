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
  analyzeIndianPhoneNumber,
  analyzeIndianUpi,
  checkCryptoExplorer,
  checkDisposableEmail,
  checkDmarcPolicy,
  checkDnsLookup,
  checkKeyedPhoneApis,
  checkKeyedThreatApis,
  checkOpenPhish,
  checkRdapRegistration,
  checkStopForumSpamEmail,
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
      indicatorsEn.push('Uses unencrypted HTTP instead of HTTPS.');
      indicatorsHi.push('यह लिंक सुरक्षित HTTPS के बजाय असुरक्षित HTTP का उपयोग करता है।');
      riskSignal = 'caution';
    }
    if (/(\.xyz|\.top|\.click|\.buzz|\.tk|\.ml|\.ga|\.cf)(\/|$)/i.test(lower)) {
      indicatorsEn.push('Uses a low-cost TLD (.xyz / .top / .click etc.) frequently seen in temporary scam links.');
      indicatorsHi.push('इसमें .xyz / .top / .click जैसा डोमेन अंत है जो अस्थायी धोखाधड़ी लिंक में आम है।');
      riskSignal = 'caution';
    }
    if (/(bit\.ly|tinyurl\.com|t\.co|rb\.gy|shorturl)/i.test(lower)) {
      indicatorsEn.push('Shortened link hides the true destination website domain.');
      indicatorsHi.push('शॉर्ट लिंक असली वेबसाइट के पते को छुपाता है।');
      riskSignal = 'caution';
    }
    if (/(kyc|verify|reward|bonus|refund|urgent|suspended|lottery|update-bank|epfo|aadhaar-update)/i.test(lower)) {
      indicatorsEn.push('URL contains urgency or reward lure terms ("kyc", "verify", "reward", "refund").');
      indicatorsHi.push('वेब पते में "kyc", "verify", "reward", या "refund" जैसे लालच/जल्दबाज़ी वाले शब्द हैं।');
      riskSignal = 'caution';
    }
    if (/^\d{1,3}(\.\d{1,3}){3}/.test(lower.replace(/^https?:\/\//, ''))) {
      indicatorsEn.push('Points directly to a raw numeric IP address rather than a verified organization domain.');
      indicatorsHi.push('यह आधिकारिक वेबसाइट नाम के बजाय सीधे IP नंबर पर ले जाता है।');
      riskSignal = 'warning';
    }
  } else if (type === 'upi') {
    if (/(kyc|help|support|care|refund|prize|cashback|reward|verify|customercare|helpline|police|cbi|trai)/i.test(normalized)) {
      indicatorsEn.push('UPI ID contains impersonation-prone keywords ("support", "kyc", "refund", "helpline").');
      indicatorsHi.push('UPI आईडी में "support / kyc / refund" जैसे शब्द हैं जिनका उपयोग नकली पेमेंट अनुरोध में होता है।');
      riskSignal = 'caution';
    }
  } else if (type === 'email') {
    if (/(urgent|winner|lottery|bonus|verify-account|kyc|claim-prize)/i.test(normalized)) {
      indicatorsEn.push('Email address contains urgency or prize-lure keywords uncommon for genuine institutions.');
      indicatorsHi.push('ईमेल पते में "urgent", "winner" या "bonus" जैसे संदिग्ध शब्द हैं।');
      riskSignal = 'caution';
    }
  }

  return { indicatorsEn, indicatorsHi, riskSignal };
}

function buildRecommendations(category: ScamCheckCategory, type: ResolvedCheckType): { en: string[]; hi: string[] } {
  const baseEn = [
    'Never share your OTP, ATM PIN, CVV, Aadhaar/PAN copy, or UPI PIN with anyone.',
    'Golden UPI Rule: You NEVER need to enter your UPI PIN or scan a QR code to receive money.',
  ];
  const baseHi = [
    'अपना OTP, ATM PIN, CVV, या UPI PIN कभी किसी के साथ साझा न करें।',
    'सुनहरा UPI नियम: पैसे प्राप्त करने के लिए आपको कभी भी UPI PIN डालने या QR कोड स्कैन करने की ज़रूरत नहीं होती।',
  ];

  if (type === 'url') {
    baseEn.push('Do not log into banking or government portals from SMS/WhatsApp links. Type the official web address yourself.');
    baseHi.push('SMS/WhatsApp लिंक पर क्लिक करके लॉगिन न करें — हमेशा खुद ब्राउज़र में आधिकारिक वेबसाइट टाइप करें।');
  } else if (type === 'phone') {
    baseEn.push('Use the official I4C "Check Suspect" page on cybercrime.gov.in or report scam calls on DoT Sanchar Saathi Chakshu.');
    baseHi.push('संदिग्ध नंबर की आधिकारिक जांच के लिए cybercrime.gov.in पर "Check Suspect" और शिकायत के लिए चक्षु पोर्टल उपयोग करें।');
  } else if (type === 'upi') {
    baseEn.push('Confirm the recipient’s registered banking name on your UPI app screen and check whether it is "Pay" or "Receive" before entering your PIN.');
    baseHi.push('UPI ऐप पर पिन डालने से पहले प्राप्तकर्ता का पंजीकृत बैंकिंग नाम और "Pay / Receive" ध्यान से पढ़ें।');
  } else if (type === 'email') {
    baseEn.push('Never pay upfront "registration" or "processing" fees for job offers, lottery winnings, or KYC reactivation emails.');
    baseHi.push('नौकरी, इनाम या KYC ईमेल के नाम पर कभी भी कोई अग्रिम शुल्क (फीस) न दें।');
  } else if (type === 'crypto') {
    baseEn.push('Be cautious of anyone promising guaranteed crypto profits or asking for wallet deposits to unlock withdrawals.');
    baseHi.push('गारंटीड क्रिप्टो मुनाफे का वादा करने वाले या निकासी के लिए जमा मांगने वाले लोगों से सावधान रहें।');
  }

  if (category !== 'no_known_reports') {
    baseEn.push('If money has been lost, dial 1930 (India Cyber Financial Fraud Helpline), contact your bank fraud desk, and report at cybercrime.gov.in immediately.');
    baseHi.push('यदि पैसे कट चुके हैं, तो तुरंत 1930 पर कॉल करें, अपने बैंक को सूचित करें और cybercrime.gov.in पर रिपोर्ट करें।');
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
      const reasonEn =
        'The text entered could not be matched to a valid phone number, UPI ID, website URL, email address, or crypto wallet format.';
      const reasonHi =
        'दर्ज की गई जानकारी किसी मान्य फ़ोन नंबर, UPI आईडी, वेबसाइट लिंक, ईमेल या क्रिप्टो वॉलेट प्रारूप से मेल नहीं खाती।';
      const limEn = [
        'Format could not be automatically classified.',
        'Choose the exact type manually above (Phone, UPI, Website, Email, or Crypto Wallet) and check spelling.',
      ];
      const limHi = [
        'प्रारूप स्वतः पहचाना नहीं जा सका। कृपया ऊपर से सही श्रेणी स्वयं चुनें।',
      ];

      const insufficientInputRes: ScamCheckResponse = {
        ok: true,
        mode,
        checkedValue: rawValue,
        normalizedValue: rawValue,
        detectedType: 'phone',
        category: 'insufficient_data',
        categoryTitle: 'Insufficient Data',
        categoryTitleHi: 'अपर्याप्त डेटा (Insufficient Data)',
        confidenceNote: reasonEn,
        confidenceNoteHi: reasonHi,
        demoMode: mode === 'demo',
        dataSourceLabel: mode === 'demo' ? 'Demo Mode — Format Validator' : 'Production Mode — Format Validator',
        dataSourceLabelHi: mode === 'demo' ? 'डेमो मोड — प्रारूप जांच' : 'प्रोडक्शन मोड — प्रारूप जांच',
        reason: reasonEn,
        reasonHi: reasonHi,
        limitations: limEn,
        limitationsHi: limHi,
        lastCheckedAt: nowIso,
        sourcesChecked: [
          {
            sourceName: 'Identifier Format Validator',
            sourceCategory: 'format_rule',
            checkedAt: nowIso,
            status: 'unavailable',
            detailEn: reasonEn,
            detailHi: reasonHi,
          },
        ],
        officialResources: getOfficialIndianResources('phone'),
        analysis: {
          whatWasChecked: `Input "${rawValue}" (unrecognized format).`,
          whatWasCheckedHi: `दर्ज जानकारी "${rawValue}" (अस्पष्ट प्रारूप)।`,
          whatWasFound: 'No verification lookups ran because the identifier category was ambiguous.',
          whatWasFoundHi: 'अस्पष्ट श्रेणी होने के कारण कोई बाहरी जांच नहीं चल सकी।',
          verifiedComplaintsStatus: 'No database check run.',
          verifiedComplaintsStatusHi: 'कोई डेटाबेस जांच नहीं हुई।',
          approvedCommunityReportsCount: 0,
          pendingCommunityReportsCount: 0,
          suspiciousIndicators: [],
          suspiciousIndicatorsHi: [],
          unavailableInformation: limEn,
          unavailableInformationHi: limHi,
        },
        recommendations: buildRecommendations('insufficient_data', 'phone').en,
        recommendationsHi: buildRecommendations('insufficient_data', 'phone').hi,
        relatedNetwork: null,
        checkedAt: nowIso,
      };
      return NextResponse.json(insufficientInputRes);
    }

    const validation = validateIdentifierFormat(rawValue, detectedType);
    if (!validation.valid) {
      return NextResponse.json({ ok: false, error: validation.reason }, { status: 400 });
    }

    const normalized = normalizeIdentifier(rawValue, detectedType);
    const sourcesChecked: EvidenceSourceItem[] = [];
    const suspiciousIndicators: string[] = [];
    const suspiciousIndicatorsHi: string[] = [];

    // 1. Official Government of India URLs/Helplines
    const isOfficialIndiaPortal =
      detectedType === 'url' &&
      (normalized.includes('cybercrime.gov.in') || normalized.includes('sancharsaathi.gov.in'));

    if (isOfficialIndiaPortal) {
      sourcesChecked.push({
        sourceName: 'Official Government of India Cyber Safety Directory',
        sourceCategory: 'live_api',
        checkedAt: nowIso,
        status: 'clean',
        detailEn: `Matches an official Government of India cyber reporting portal (${normalized}).`,
        detailHi: `यह भारत सरकार के आधिकारिक साइबर रिपोर्टिंग पोर्टल (${normalized}) से मेल खाता है।`,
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
        sourceName: 'CrimeGraph Simulated Demonstration Dataset [DEMO DATA]',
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

    // 3. Moderator-Approved Community Fraud Reports
    const reportStats = countCommunityReportsByStatus(normalized);
    sourcesChecked.push({
      sourceName: 'CrimeGraph Moderated Citizen Fraud Reports',
      sourceCategory: 'community_moderated',
      checkedAt: nowIso,
      recordDate: reportStats.latestApprovedDate,
      status: reportStats.approvedCount >= 2 ? 'matched' : reportStats.approvedCount === 1 ? 'caution' : 'clean',
      detailEn:
        reportStats.approvedCount > 0
          ? `${reportStats.approvedCount} administrator-approved citizen report(s) matched (${reportStats.pendingCount} pending review). Citizen reports are advisory only.`
          : `0 approved citizen fraud reports matched (${reportStats.pendingCount} unverified submission(s) pending moderation).`,
      detailHi:
        reportStats.approvedCount > 0
          ? `${reportStats.approvedCount} एडमिन-स्वीकृत नागरिक रिपोर्ट मिलीं (${reportStats.pendingCount} समीक्षाधीन)।`
          : `कोई स्वीकृत नागरिक रिपोर्ट नहीं मिली (${reportStats.pendingCount} समीक्षाधीन)।`,
    });

    if (reportStats.approvedCount > 0) {
      suspiciousIndicators.push(`${reportStats.approvedCount} moderator-approved citizen report(s) reference this identifier.`);
      suspiciousIndicatorsHi.push(`एडमिन द्वारा स्वीकृत ${reportStats.approvedCount} नागरिक रिपोर्ट इस जानकारी से जुड़ी हैं।`);
    }

    // 4. Local structural & phishing-bait heuristics
    const heuristics = analyzeHeuristics(normalized, detectedType);
    suspiciousIndicators.push(...heuristics.indicatorsEn);
    suspiciousIndicatorsHi.push(...heuristics.indicatorsHi);

    // 5. Category-Specific Real Backend Integrations
    let liveThreatMatched = false;
    let liveCautionTriggered = false;
    let liveCleanConfirmed = isOfficialIndiaPortal;
    let reasonEn = '';
    let reasonHi = '';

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

      const [sfsRes, dispRes, mxRes, dmarcRes, rdapRes, urlScanRes] = await Promise.all([
        checkStopForumSpamEmail(normalized),
        checkDisposableEmail(normalized),
        checkDnsLookup(domain, 'MX'),
        checkDmarcPolicy(domain),
        checkRdapRegistration(apex),
        checkUrlScanArchive(domain),
      ]);

      sourcesChecked.push(sfsRes.item, dispRes.item, mxRes.item, dmarcRes.item, rdapRes.item, urlScanRes.item);

      if (sfsRes.flagged || urlScanRes.signal === 'matched') {
        liveThreatMatched = true;
        if (sfsRes.flagged) {
          suspiciousIndicators.push(sfsRes.item.detailEn);
          suspiciousIndicatorsHi.push(sfsRes.item.detailHi);
        }
        if (urlScanRes.signal === 'matched') {
          suspiciousIndicators.push(urlScanRes.item.detailEn);
          suspiciousIndicatorsHi.push(urlScanRes.item.detailHi);
        }
      }

      if (
        dispRes.isDisposable === true ||
        mxRes.exists === false ||
        dmarcRes.hasDmarc === false ||
        rdapRes.signal === 'caution' ||
        urlScanRes.signal === 'caution'
      ) {
        liveCautionTriggered = true;
        if (dispRes.isDisposable) {
          suspiciousIndicators.push(dispRes.item.detailEn);
          suspiciousIndicatorsHi.push(dispRes.item.detailHi);
        }
        if (mxRes.exists === false) {
          suspiciousIndicators.push(mxRes.item.detailEn);
          suspiciousIndicatorsHi.push(mxRes.item.detailHi);
        }
        if (dmarcRes.hasDmarc === false) {
          suspiciousIndicators.push(dmarcRes.item.detailEn);
          suspiciousIndicatorsHi.push(dmarcRes.item.detailHi);
        }
        if (rdapRes.signal === 'caution') {
          suspiciousIndicators.push(rdapRes.item.detailEn);
          suspiciousIndicatorsHi.push(rdapRes.item.detailHi);
        }
      }

      // Live email reputation verified clean when StopForumSpam + Disposable + MX + DMARC + Domain history all check out
      if (
        !sfsRes.flagged &&
        dispRes.isDisposable === false &&
        mxRes.exists === true &&
        dmarcRes.hasDmarc === true &&
        urlScanRes.signal !== 'matched' &&
        (rdapRes.signal === 'clean' || urlScanRes.signal === 'clean')
      ) {
        liveCleanConfirmed = true;
      }
    } else if (detectedType === 'phone') {
      const phoneFormat = analyzeIndianPhoneNumber(normalized);
      const keyedPhone = await checkKeyedPhoneApis(normalized);
      sourcesChecked.push(phoneFormat.item, ...keyedPhone.items);

      if (phoneFormat.isOfficialHelpline) {
        liveCleanConfirmed = true;
        reasonEn = `Matched official Indian public helpline (${phoneFormat.officialNameEn}). Still never share OTPs if an unknown caller spoofs this ID.`;
        reasonHi = `भारत की आधिकारिक सार्वजनिक हेल्पलाइन (${phoneFormat.officialNameHi}) से मेल खाता है।`;
      } else if (keyedPhone.threatLevel === 'matched') {
        liveThreatMatched = true;
      } else if (phoneFormat.formatCaution || keyedPhone.threatLevel === 'caution') {
        liveCautionTriggered = true;
      } else if (keyedPhone.threatLevel === 'clean') {
        liveCleanConfirmed = true;
      }

      sourcesChecked.push({
        sourceName: 'I4C Suspect Repository & DoT Sanchar Saathi Chakshu',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn:
          'Restricted to regulated banks & manual captcha lookup on cybercrime.gov.in; no public developer REST API exists.',
        detailHi:
          'यह सरकारी डेटाबेस केवल बैंकों और मैन्युअल वेब जांच (cybercrime.gov.in) के लिए उपलब्ध है; सार्वजनिक API उपलब्ध नहीं है।',
        sourceUrl: 'https://cybercrime.gov.in/',
      });
    } else if (detectedType === 'upi') {
      const upiInfo = analyzeIndianUpi(normalized);
      sourcesChecked.push(upiInfo.item);

      if (!upiInfo.knownPsp || upiInfo.item.status === 'caution') {
        liveCautionTriggered = true;
        suspiciousIndicators.push(upiInfo.item.detailEn);
        suspiciousIndicatorsHi.push(upiInfo.item.detailHi);
      }

      sourcesChecked.push({
        sourceName: 'NPCI Live VPA Account-Holder & I4C Suspect Directory',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn:
          'NPCI restricts real-time UPI payee-name & fraud status verification strictly to RBI-regulated banks and payment apps. Verify recipient name directly in your UPI app.',
        detailHi:
          'NPCI द्वारा लाइव UPI खाताधारक सत्यापन केवल बैंकों और UPI ऐप्स के लिए सीमित है। पैसे भेजने से पहले अपने UPI ऐप में नाम अवश्य जांचें।',
        sourceUrl: 'https://cybercrime.gov.in/',
      });

      if (!liveThreatMatched && !liveCautionTriggered && upiInfo.knownPsp) {
        reasonEn = `UPI format matches valid NPCI PSP handle (${upiInfo.providerName}) with 0 approved fraud reports, but real-time NPCI bank verification is unavailable publicly — insufficient data to guarantee safety.`;
        reasonHi = `यह UPI आईडी मान्य बैंक/ऐप हैंडल (${upiInfo.providerName}) से मेल खाती है और कोई स्वीकृत रिपोर्ट नहीं है, लेकिन लाइव बैंक सत्यापन सार्वजनिक रूप से उपलब्ध न होने के कारण सुरक्षा की पुष्टि के लिए डेटा अपर्याप्त है।`;
      }
    } else if (detectedType === 'crypto') {
      const explorerRes = await checkCryptoExplorer(normalized);
      sourcesChecked.push(explorerRes.item);
      if (explorerRes.isFlaggedScam) {
        liveThreatMatched = true;
        suspiciousIndicators.push(explorerRes.item.detailEn);
        suspiciousIndicatorsHi.push(explorerRes.item.detailHi);
      }
      sourcesChecked.push({
        sourceName: 'Enterprise Blockchain Attribution & Sanctions Feeds',
        sourceCategory: 'unavailable',
        checkedAt: nowIso,
        status: 'unavailable',
        detailEn: 'Commercial blockchain attribution/sanctions intelligence APIs are not configured.',
        detailHi: 'वाणिज्यिक ब्लॉकचेन एट्रिब्यूशन फ़ीड इस संस्करण में कॉन्फ़िगर नहीं हैं।',
      });
    }

    // 6. Determine Final Result Category Honestly (Insufficient Data instead of guessing Safe)
    let category: ScamCheckCategory = 'insufficient_data';
    let categoryTitle = 'Insufficient Data';
    let categoryTitleHi = 'अपर्याप्त डेटा (Insufficient Data)';
    let confidenceNote =
      reasonEn ||
      'No verified live threat or telecom/UPI ownership database could confirm whether this identifier is safe or malicious.';
    let confidenceNoteHi =
      reasonHi ||
      'इस जानकारी के सुरक्षित या संदिग्ध होने की पुष्टि करने के लिए पर्याप्त सत्यापित लाइव डेटा उपलब्ध नहीं है।';

    if (
      liveThreatMatched ||
      reportStats.approvedCount >= 2 ||
      heuristics.riskSignal === 'warning' ||
      demoMatch?.category === 'known_warning'
    ) {
      category = 'known_warning';
      categoryTitle = 'Known Warning Signs Found';
      categoryTitleHi = 'चेतावनी संकेत मिले हैं';
      reasonEn =
        mode === 'demo' && demoMatch
          ? '[DEMO DATA] Matched synthetic warning records in Demonstration Mode.'
          : 'Matched live threat intelligence, moderator-approved fraud reports, or critical structural warning signs.';
      reasonHi =
        mode === 'demo' && demoMatch
          ? '[डेमो डेटा] डेमो मोड के नमूना चेतावनी रिकॉर्ड से मिलान हुआ।'
          : 'लाइव थ्रेट फ़ीड, एडमिन-स्वीकृत नागरिक रिपोर्ट या गंभीर संदिग्ध संकेतों में चेतावनी मिली है।';
      confidenceNote = reasonEn;
      confidenceNoteHi = reasonHi;
    } else if (
      liveCautionTriggered ||
      reportStats.approvedCount === 1 ||
      heuristics.riskSignal === 'caution' ||
      demoMatch?.category === 'caution'
    ) {
      category = 'caution';
      categoryTitle = 'Caution – Further Verification Recommended';
      categoryTitleHi = 'सावधानी — अतिरिक्त जांच की सलाह';
      reasonEn =
        'One or more caution signals were observed (such as disposable domain, missing DMARC/MX, young domain age, unverified handle, lure keywords, or an approved citizen report).';
      reasonHi =
        'सावधानी के संकेत मिले हैं (जैसे अस्थायी डोमेन, नया डोमेन, संदिग्ध कीवर्ड, DMARC/MX की कमी या स्वीकृत रिपोर्ट)।';
      confidenceNote = reasonEn;
      confidenceNoteHi = reasonHi;
    } else if (
      liveCleanConfirmed ||
      (mode === 'demo' && demoMatch?.category === 'no_known_reports')
    ) {
      category = 'no_known_reports';
      categoryTitle = 'No Known Reports Found';
      categoryTitleHi = 'कोई ज्ञात रिपोर्ट नहीं मिली';
      reasonEn =
        reasonEn ||
        'All queried live security feeds, DNS/DMARC/domain checks, and moderated community reports returned clean signals with zero warnings.';
      reasonHi =
        reasonHi ||
        'सभी जांचे गए लाइव सुरक्षा स्रोतों, DNS/DMARC जांच और स्वीकृत नागरिक रिपोर्ट में कोई चेतावनी नहीं मिली।';
      confidenceNote = reasonEn;
      confidenceNoteHi = reasonHi;
    } else {
      // Insufficient Data — set explicit clear explanation per type
      if (!reasonEn) {
        if (detectedType === 'phone') {
          reasonEn =
            'Number syntax matches a valid dialing format with 0 approved citizen reports, but live Indian telecom spam/caller-reputation APIs (IPQualityScore / Numverify / I4C Suspect API) are not connected.';
          reasonHi =
            'फ़ोन नंबर का प्रारूप मान्य है और कोई स्वीकृत रिपोर्ट नहीं है, लेकिन लाइव टेलीकॉम स्पैम/कॉलर प्रतिष्ठा API जुड़े न होने से सुरक्षा की पुष्टि नहीं हो सकती।';
        } else if (detectedType === 'email') {
          reasonEn =
            'Some external email checks could not complete or lacked sufficient domain verification records to confirm trustworthiness.';
          reasonHi =
            'कुछ बाहरी ईमेल जांच पूरी नहीं हो सकीं या सुरक्षा की पुष्टि के लिए पर्याप्त रिकॉर्ड उपलब्ध नहीं थे।';
        } else if (detectedType === 'crypto') {
          reasonEn =
            'Public explorer checks did not flag this wallet, but off-chain scam attribution & sanctions databases are not connected.';
          reasonHi =
            'पब्लिक ब्लॉकचेन एक्सप्लोरर में फ़्लैग नहीं दिखा, लेकिन ऑफ़-चेन स्कैम डेटाबेस जुड़ा न होने से डेटा अपर्याप्त है।';
        } else {
          reasonEn = 'Not enough verified external source records were returned to confirm safety or risk.';
          reasonHi = 'सुरक्षा या जोखिम की पुष्टि के लिए पर्याप्त सत्यापित बाहरी रिकॉर्ड उपलब्ध नहीं हैं।';
        }
      }
      confidenceNote = reasonEn;
      confidenceNoteHi = reasonHi;
    }

    const unavailableSources = sourcesChecked.filter((s) => s.status === 'unavailable');
    const limitationsEn = [
      ...unavailableSources.map((s) => `${s.sourceName}: ${s.detailEn}`),
      'Private identity/ownership records (SIM owner, UPI bank holder, inbox spoofing beyond domain policy) are never visible to public tools.',
    ];
    const limitationsHi = [
      ...unavailableSources.map((s) => `${s.sourceName}: ${s.detailHi}`),
      'सिम कार्ड धारक या बैंक खाताधारक की निजी पहचान सार्वजनिक टूल के लिए उपलब्ध नहीं होती।',
    ];

    const liveCheckedCount = sourcesChecked.filter((s) => s.sourceCategory === 'live_api').length;
    const dataSourceLabel =
      mode === 'demo'
        ? `Demonstration Mode (${liveCheckedCount} live API check(s) + Simulated Demo Dataset)`
        : `Production Mode (${liveCheckedCount} live API check(s) + Moderated Community Reports)`;
    const dataSourceLabelHi =
      mode === 'demo'
        ? `डेमो मोड (${liveCheckedCount} लाइव API + नमूना डेमो डेटासेट)`
        : `प्रोडक्शन मोड (${liveCheckedCount} लाइव API + एडमिन-स्वीकृत रिपोर्ट)`;

    const recs = buildRecommendations(category, detectedType);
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
      reason: reasonEn,
      reasonHi: reasonHi,
      limitations: limitationsEn,
      limitationsHi: limitationsHi,
      lastCheckedAt: nowIso,
      sourcesChecked,
      officialResources: getOfficialIndianResources(detectedType),
      analysis: {
        whatWasChecked: `Checked "${rawValue}" (${detectedType.toUpperCase()}) in ${mode.toUpperCase()} mode across ${sourcesChecked.length} check(s).`,
        whatWasCheckedHi: `"${rawValue}" (${detectedType.toUpperCase()}) की ${mode === 'demo' ? 'डेमो' : 'प्रोडक्शन'} मोड में ${sourcesChecked.length} स्रोतों से जांच की गई।`,
        whatWasFound:
          sourcesChecked
            .filter((s) => s.status === 'matched' || s.status === 'caution' || s.sourceCategory === 'live_api')
            .map((s) => `${s.sourceName}: ${s.detailEn}`)
            .slice(0, 3)
            .join(' ') || reasonEn,
        whatWasFoundHi:
          sourcesChecked
            .filter((s) => s.status === 'matched' || s.status === 'caution' || s.sourceCategory === 'live_api')
            .map((s) => `${s.sourceName}: ${s.detailHi}`)
            .slice(0, 3)
            .join(' ') || reasonHi,
        verifiedComplaintsStatus:
          mode === 'demo' && demoMatch && demoMatch.verifiedComplaintCount > 0
            ? `[DEMO DATA] ${demoMatch.verifiedComplaintCount} simulated sample complaint records exist in Demo Mode.`
            : 'Official Government/Bank complaint registries (I4C / NPCI) require manual lookup on cybercrime.gov.in.',
        verifiedComplaintsStatusHi:
          mode === 'demo' && demoMatch && demoMatch.verifiedComplaintCount > 0
            ? `[डेमो डेटा] डेमो सेट में ${demoMatch.verifiedComplaintCount} नमूना शिकायत रिकॉर्ड हैं।`
            : 'आधिकारिक I4C / NPCI शिकायत रिकॉर्ड केवल cybercrime.gov.in पर मैन्युअल जांच द्वारा देखे जा सकते हैं।',
        approvedCommunityReportsCount: reportStats.approvedCount,
        pendingCommunityReportsCount: reportStats.pendingCount,
        suspiciousIndicators,
        suspiciousIndicatorsHi,
        unavailableInformation: limitationsEn,
        unavailableInformationHi: limitationsHi,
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
