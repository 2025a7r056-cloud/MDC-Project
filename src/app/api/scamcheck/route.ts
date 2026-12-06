import { NextRequest, NextResponse } from 'next/server';
import {
  DEMO_SCAM_REGISTRY,
  PUBLIC_NETWORK_CLUSTERS,
} from '@/data/scamSafetyData';
import {
  countUnverifiedCommunityReports,
  detectIdentifierType,
  normalizeIdentifier,
  validateIdentifierFormat,
} from '@/lib/publicSafetyStore';
import {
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
      indicatorsEn.push('Uses unencrypted HTTP instead of secure HTTPS.');
      indicatorsHi.push('यह लिंक सुरक्षित HTTPS के बजाय असुरक्षित HTTP का उपयोग करता है।');
      riskSignal = 'caution';
    }
    if (/(\.xyz|\.top|\.click|\.buzz|\.tk|\.ml|\.ga|\.cf)(\/|$)/i.test(lower)) {
      indicatorsEn.push('Uses a low-cost top-level domain (.xyz / .top / .click etc.) commonly seen in temporary scam links.');
      indicatorsHi.push('इसमें .xyz / .top / .click जैसा डोमेन अंत है जो अक्सर अस्थायी धोखाधड़ी लिंक में देखा जाता है।');
      riskSignal = 'warning';
    }
    if (/(bit\.ly|tinyurl\.com|t\.co|rb\.gy|shorturl)/i.test(lower)) {
      indicatorsEn.push('Shortened link hides the real destination website address.');
      indicatorsHi.push('शॉर्ट लिंक असली वेबसाइट के पते को छुपाता है।');
      riskSignal = 'caution';
    }
    if (/(kyc|verify|reward|bonus|refund|urgent|suspended|lottery|update-bank)/i.test(lower)) {
      indicatorsEn.push('Contains high-pressure or bait words ("kyc", "verify", "reward", "refund").');
      indicatorsHi.push('वेब पते में "kyc", "verify", "reward", या "refund" जैसे लालच/जल्दबाज़ी वाले शब्द हैं।');
      riskSignal = riskSignal === 'warning' ? 'warning' : 'caution';
    }
    if (/^\d{1,3}(\.\d{1,3}){3}/.test(lower.replace(/^https?:\/\//, ''))) {
      indicatorsEn.push('Points directly to a raw numeric IP address rather than a verified organization domain.');
      indicatorsHi.push('यह आधिकारिक वेबसाइट नाम के बजाय सीधे IP नंबर पर ले जाता है।');
      riskSignal = 'warning';
    }
  } else if (type === 'upi') {
    if (/(kyc|help|support|care|refund|prize|cashback|reward|verify|customercare)/i.test(normalized)) {
      indicatorsEn.push('UPI ID uses support/KYC/refund keywords often mimicked in fake collect-request scams.');
      indicatorsHi.push('UPI आईडी में "support / kyc / refund" जैसे शब्द हैं जिनका उपयोग नकली पेमेंट अनुरोध में किया जाता है।');
      riskSignal = 'caution';
    }
  } else if (type === 'email') {
    if (/(urgent|winner|lottery|bonus|verify-account|kyc|claim-prize)/i.test(normalized)) {
      indicatorsEn.push('Sender address uses urgency or prize keywords uncommon for verified organizations.');
      indicatorsHi.push('ईमेल पते में "urgent", "winner" या "bonus" जैसे संदिग्ध शब्द हैं।');
      riskSignal = 'caution';
    }
    if (/(mailinator|tempmail|guerrillamail|yopmail|10minutemail)/i.test(normalized)) {
      indicatorsEn.push('Uses a temporary/disposable email provider.');
      indicatorsHi.push('यह एक अस्थायी (Disposable) ईमेल सेवा का पता है।');
      riskSignal = 'caution';
    }
  } else if (type === 'phone') {
    // Check repetitive test/spoof-looking pattern (excluding 1930/official shortcodes)
    if (normalized !== '1930' && normalized !== '112' && /(\d)\1{5,}/.test(normalized)) {
      indicatorsEn.push('Unusual repeated digits detected in number format.');
      indicatorsHi.push('फ़ोन नंबर में असामान्य रूप से बार-बार दोहराए गए अंक हैं।');
      riskSignal = 'caution';
    }
  } else if (type === 'crypto') {
    if (/0{6,}|dead$/i.test(normalized)) {
      indicatorsEn.push('Vanity or demonstration-style wallet address pattern.');
      indicatorsHi.push('यह वैनिटी या डेमो-शैली का क्रिप्टो वॉलेट पता प्रतीत होता है।');
      riskSignal = 'caution';
    }
  }

  return { indicatorsEn, indicatorsHi, riskSignal };
}

function buildRecommendations(category: ScamCheckCategory, type: ResolvedCheckType): { en: string[]; hi: string[] } {
  const baseEn = [
    'Never share your OTP, ATM PIN, CVV, or net-banking password with anyone.',
    'You NEVER need to enter your UPI PIN or scan a QR code to receive money.',
  ];
  const baseHi = [
    'अपना OTP, ATM PIN, CVV या नेट-बैंकिंग पासवर्ड कभी किसी के साथ साझा न करें।',
    'पैसे प्राप्त करने के लिए आपको कभी भी UPI PIN डालने या QR कोड स्कैन करने की ज़रूरत नहीं होती।',
  ];

  if (type === 'url') {
    baseEn.push('Open your bank, courier, or government website directly by typing the official web address instead of clicking sent links.');
    baseHi.push('भेजे गए लिंक पर क्लिक करने के बजाय हमेशा खुद ब्राउज़र में आधिकारिक वेबसाइट टाइप करके खोलें।');
  } else if (type === 'phone') {
    baseEn.push('If a caller claims to be from your bank, police, or courier, hang up and call the official number printed on your card or official site.');
    baseHi.push('यदि कॉलर बैंक, पुलिस या कूरियर होने का दावा करे, तो कॉल काटें और कार्ड या आधिकारिक वेबसाइट के नंबर पर खुद कॉल करें।');
  } else if (type === 'upi') {
    baseEn.push('Read the recipient name and "Pay vs Receive" wording carefully before approving any UPI prompt.');
    baseHi.push('किसी भी UPI अनुरोध को स्वीकार करने से पहले प्राप्तकर्ता का नाम और राशि ध्यान से पढ़ें।');
  } else if (type === 'email') {
    baseEn.push('Verify job offers or prize notices on the company’s real website before paying any fee or sharing ID documents.');
    baseHi.push('कोई भी फीस देने या दस्तावेज़ भेजने से पहले कंपनी की असली वेबसाइट पर जाकर जांच करें।');
  } else if (type === 'crypto') {
    baseEn.push('Be very cautious of anyone promising guaranteed profits or asking for crypto deposits to "unlock" withdrawals.');
    baseHi.push('गारंटीड मुनाफे का वादा करने वाले या निकासी के नाम पर क्रिप्टो जमा मांगने वाले लोगों से सावधान रहें।');
  }

  if (category === 'known_warning' || category === 'caution') {
    baseEn.push('If you have already sent money or shared details, contact your bank through its official helpline immediately and dial 1930 / report at cybercrime.gov.in.');
    baseHi.push('यदि आप पहले ही पैसे भेज चुके हैं या जानकारी दे चुके हैं, तो तुरंत बैंक की आधिकारिक हेल्पलाइन और 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।');
  }

  return { en: baseEn, hi: baseHi };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawValue = typeof body?.value === 'string' ? body.value.trim() : '';
    const requestedType = (body?.type as ScamCheckType) || 'auto';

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
        checkedValue: rawValue,
        normalizedValue: rawValue,
        detectedType: 'phone',
        category: 'unable_to_verify',
        categoryTitle: 'Unable to Verify',
        categoryTitleHi: 'सत्यापित करने में असमर्थ',
        confidenceNote:
          'We could not clearly recognize this as a standard phone number, UPI ID, website link, email, or crypto wallet.',
        confidenceNoteHi:
          'हम इसे सामान्य फ़ोन नंबर, UPI आईडी, वेबसाइट लिंक, ईमेल या क्रिप्टो वॉलेट के रूप में स्पष्ट रूप से पहचान नहीं सके।',
        demoMode: true,
        dataSourceLabel: 'Format validation only',
        dataSourceLabelHi: 'केवल प्रारूप जांच',
        analysis: {
          whatWasChecked: `Input "${rawValue}" (type could not be auto-detected cleanly).`,
          whatWasCheckedHi: `दर्ज जानकारी "${rawValue}" (प्रकार स्वतः पहचाना नहीं जा सका)।`,
          whatWasFound: 'No exact check could run because the identifier format did not match a supported category.',
          whatWasFoundHi: 'प्रारूप किसी समर्थित श्रेणी से मेल नहीं खाने के कारण पूरी जांच नहीं हो सकी।',
          verifiedComplaintsStatus: 'No verified database lookup completed for unrecognized format.',
          verifiedComplaintsStatusHi: 'अस्पष्ट प्रारूप के कारण कोई सत्यापित शिकायत जांच नहीं हुई।',
          unverifiedCommunityReportsCount: 0,
          suspiciousIndicators: [],
          suspiciousIndicatorsHi: [],
          unavailableInformation: [
            'Please choose the category manually (Phone, UPI ID, Website, Email, or Crypto Wallet) and check the spelling.',
            'External telecom, banking, and live threat APIs are not connected in this environment.',
          ],
          unavailableInformationHi: [
            'कृपया ऊपर से श्रेणी स्वयं चुनें (फ़ोन, UPI आईडी, वेबसाइट, ईमेल या क्रिप्टो) और स्पेलिंग जांचें।',
            'इस वातावरण में बाहरी टेलीकॉम, बैंक या लाइव थ्रेट API जुड़े नहीं हैं।',
          ],
        },
        recommendations: [
          'Double-check the spelling or select the exact category above and try again.',
          'Do not trust or send money to an unknown contact until you verify through official sources.',
        ],
        recommendationsHi: [
          'कृपया स्पेलिंग जांचें या ऊपर से सही श्रेणी चुनकर फिर से प्रयास करें।',
          'आधिकारिक माध्यम से पुष्टि होने तक किसी अनजान संपर्क पर भरोसा न करें और पैसे न भेजें।',
        ],
        relatedNetwork: null,
        checkedAt: new Date().toISOString(),
      };
      return NextResponse.json(unableRes);
    }

    const validation = validateIdentifierFormat(rawValue, detectedType);
    if (!validation.valid) {
      return NextResponse.json({ ok: false, error: validation.reason }, { status: 400 });
    }

    const normalized = normalizeIdentifier(rawValue, detectedType);
    const hasExternalFeed = Boolean(process.env.SAFE_BROWSING_API_KEY || process.env.VIRUSTOTAL_API_KEY);

    // 1. Check curated Demo Safety Registry
    const demoMatch = DEMO_SCAM_REGISTRY.find((entry) => {
      const normEntry = normalizeIdentifier(entry.identifier, entry.type);
      if (entry.type !== detectedType) return false;
      if (normEntry === normalized) return true;
      if (detectedType === 'phone' && normEntry.replace(/^\+91/, '') === normalized.replace(/^\+91/, '')) return true;
      return false;
    });

    // 2. Check persisted unverified citizen reports count (never exposes reporter PII)
    const communityReportsCount = countUnverifiedCommunityReports(normalized);

    // 3. Structural & text-pattern heuristics
    const heuristics = analyzeHeuristics(normalized, detectedType);

    // Combine honestly without inventing results
    let category: ScamCheckCategory = 'no_known_reports';
    let categoryTitle = 'No Known Reports Found';
    let categoryTitleHi = 'कोई ज्ञात रिपोर्ट नहीं मिली';
    let confidenceNote =
      'Not found in our local demo records or community reports — still verify carefully before sending money or personal details.';
    let confidenceNoteHi =
      'हमारे डेमो रिकॉर्ड या नागरिक रिपोर्ट में नहीं मिला — फिर भी पैसे या निजी जानकारी भेजने से पहले सावधानी से पुष्टि करें।';

    if (demoMatch?.category === 'known_warning' || communityReportsCount >= 2 || heuristics.riskSignal === 'warning') {
      category = 'known_warning';
      categoryTitle = 'Known Warning Signs Found';
      categoryTitleHi = 'चेतावनी संकेत मिले हैं';
      confidenceNote =
        'Warning indicators or sample/community reports match this identifier. Pause and verify carefully before trusting.';
      confidenceNoteHi =
        'इस जानकारी में चेतावनी संकेत या नमूना/सामुदायिक रिपोर्ट मिली हैं। भरोसा करने से पहले रुकें और जांचें।';
    } else if (demoMatch?.category === 'caution' || communityReportsCount === 1 || heuristics.riskSignal === 'caution') {
      category = 'caution';
      categoryTitle = 'Caution – Further Verification Recommended';
      categoryTitleHi = 'सावधानी — अतिरिक्त जांच की सलाह';
      confidenceNote =
        'Some caution indicators or an unverified report were noticed. Do not share OTPs, PINs, or advance payments without confirming independently.';
      confidenceNoteHi =
        'कुछ सावधानी के संकेत या एक असत्यापित रिपोर्ट मिली है। स्वतंत्र पुष्टि के बिना OTP, PIN या अग्रिम भुगतान न करें।';
    }

    const suspiciousIndicators = [
      ...(demoMatch?.indicatorsEn || []),
      ...heuristics.indicatorsEn,
      ...(communityReportsCount > 0
        ? [`${communityReportsCount} unverified citizen report(s) submitted locally referencing this identifier.`]
        : []),
    ];

    const suspiciousIndicatorsHi = [
      ...(demoMatch?.indicatorsHi || []),
      ...heuristics.indicatorsHi,
      ...(communityReportsCount > 0
        ? [`इस जानकारी से जुड़ी ${communityReportsCount} असत्यापित नागरिक रिपोर्ट स्थानीय रूप से दर्ज की गई हैं।`]
        : []),
    ];

    const whatWasFoundEn = demoMatch
      ? demoMatch.summaryEn
      : communityReportsCount > 0
      ? `Found ${communityReportsCount} unverified citizen submission(s) in local storage along with format pattern checks.`
      : heuristics.indicatorsEn.length > 0
      ? 'No matching entry in the demo scam database, but format/wording analysis noticed caution indicators.'
      : 'No warning entries were found in the demo dataset or local citizen reports.';

    const whatWasFoundHi = demoMatch
      ? demoMatch.summaryHi
      : communityReportsCount > 0
      ? `स्थानीय संग्रहण में ${communityReportsCount} असत्यापित नागरिक रिपोर्ट और पैटर्न संकेत मिले हैं।`
      : heuristics.indicatorsHi.length > 0
      ? 'डेमो डेटाबेस में सीधा मिलान नहीं मिला, लेकिन लिंक/शब्दों के पैटर्न में सावधानी के संकेत दिखे हैं।'
      : 'डेमो डेटासेट या स्थानीय नागरिक रिपोर्ट में कोई चेतावनी प्रविष्टि नहीं मिली।';

    const unavailableInfoEn = [
      !hasExternalFeed
        ? 'Live external threat feeds (telecom carrier databases, NPCI/bank UPI verification, and Google Safe Browsing) are not connected in this demo deployment.'
        : 'Real-time private bank account holder ownership records are restricted to official banking/police channels.',
      'This tool cannot look up private personal identity details of an ordinary phone or UPI holder.',
    ];

    const unavailableInfoHi = [
      !hasExternalFeed
        ? 'इस डेमो संस्करण में लाइव बाहरी टेलीकॉम, बैंक/UPI सत्यापन या सेफ ब्राउज़िंग API जुड़े नहीं हैं।'
        : 'बैंक खाताधारक की निजी पहचान जानकारी केवल आधिकारिक बैंक/पुलिस के पास होती है।',
      'यह टूल किसी भी व्यक्ति की निजी व्यक्तिगत पहचान प्रकट नहीं करता।',
    ];

    const relatedNetwork = demoMatch?.clusterId
      ? PUBLIC_NETWORK_CLUSTERS.find((c) => c.id === demoMatch.clusterId) || null
      : null;

    const recs = buildRecommendations(category, detectedType);

    const responsePayload: ScamCheckResponse = {
      ok: true,
      checkedValue: rawValue,
      normalizedValue: normalized,
      detectedType,
      category,
      categoryTitle,
      categoryTitleHi,
      confidenceNote,
      confidenceNoteHi,
      demoMode: !hasExternalFeed,
      dataSourceLabel: !hasExternalFeed
        ? 'Demo Safety Registry, Pattern Rules & Local Citizen Reports'
        : 'Configured Threat Feeds, Pattern Rules & Citizen Reports',
      dataSourceLabelHi: !hasExternalFeed
        ? 'डेमो सुरक्षा रजिस्ट्री, पैटर्न नियम और स्थानीय नागरिक रिपोर्ट'
        : 'कॉन्फ़िगर थ्रेट फ़ीड, पैटर्न नियम और नागरिक रिपोर्ट',
      analysis: {
        whatWasChecked: `Checked "${rawValue}" as ${detectedType.toUpperCase()} format, compared against the demo safety registry, local unverified citizen submissions, and scam wording/link heuristics.`,
        whatWasCheckedHi: `"${rawValue}" को ${detectedType.toUpperCase()} के रूप में जांचा गया और डेमो सुरक्षा रजिस्ट्री, स्थानीय नागरिक रिपोर्ट व धोखाधड़ी पैटर्न नियमों से मिलान किया गया।`,
        whatWasFound: whatWasFoundEn,
        whatWasFoundHi: whatWasFoundHi,
        verifiedComplaintsStatus:
          demoMatch && demoMatch.verifiedComplaintCount > 0
            ? `${demoMatch.verifiedComplaintCount} sample demo warning records exist in the demonstration dataset (synthetic test data, not a legal ruling).`
            : 'No verified official law-enforcement complaint records are connected to this environment.',
        verifiedComplaintsStatusHi:
          demoMatch && demoMatch.verifiedComplaintCount > 0
            ? `डेमो डेटासेट में ${demoMatch.verifiedComplaintCount} नमूना चेतावनी रिकॉर्ड मौजूद हैं (यह प्रदर्शन डेटा है, कोई कानूनी फैसला नहीं)।`
            : 'इस वातावरण में कोई आधिकारिक सत्यापित पुलिस शिकायत डेटाबेस जुड़ा नहीं है।',
        unverifiedCommunityReportsCount: communityReportsCount,
        suspiciousIndicators,
        suspiciousIndicatorsHi,
        unavailableInformation: unavailableInfoEn,
        unavailableInformationHi: unavailableInfoHi,
      },
      recommendations: recs.en,
      recommendationsHi: recs.hi,
      relatedNetwork,
      checkedAt: new Date().toISOString(),
    };

    return NextResponse.json(responsePayload);
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to process your check right now. Please try again.' },
      { status: 500 }
    );
  }
}
