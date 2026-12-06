import { PublicNetworkCluster, ScamCheckCategory, ResolvedCheckType } from '@/types/publicSafety';

export interface DemoRegistryEntry {
  id: string;
  identifier: string;
  type: ResolvedCheckType;
  category: ScamCheckCategory;
  verifiedComplaintCount: number;
  summaryEn: string;
  summaryHi: string;
  indicatorsEn: string[];
  indicatorsHi: string[];
  clusterId?: string;
}

/**
 * Curated synthetic demonstration registry for CrimeGraph AI – Public Safety Edition.
 * Clearly disclosed in UI & API responses as synthetic demonstration / safety awareness data.
 */
export const DEMO_SCAM_REGISTRY: DemoRegistryEntry[] = [
  {
    id: 'DEMO-PH-01',
    identifier: '+919800001234',
    type: 'phone',
    category: 'known_warning',
    verifiedComplaintCount: 4,
    summaryEn:
      'In the demo safety dataset, this test number has multiple sample reports linked to fake courier & KYC suspension calls.',
    summaryHi:
      'डेमो सुरक्षा डेटासेट में, इस टेस्ट नंबर पर नकली कूरियर और केवाईसी (KYC) बंद होने वाली कॉल से जुड़ी कई नमूना रिपोर्ट दर्ज हैं।',
    indicatorsEn: [
      'Pattern matches common "urgent KYC / parcel held" impersonation scripts in demo records.',
      'Linked to two sample suspicious payment handles in the demonstration network.',
    ],
    indicatorsHi: [
      'डेमो रिकॉर्ड में यह सामान्य "तुरंत KYC अपडेट / पार्सल रुका है" वाले धोखाधड़ी पैटर्न से मेल खाता है।',
      'प्रदर्शन नेटवर्क में दो संदिग्ध पेमेंट हैंडल से जुड़ा पाया गया।',
    ],
    clusterId: 'cluster-courier-scam',
  },
  {
    id: 'DEMO-UPI-01',
    identifier: 'fasthelp.kyc@okaxis',
    type: 'upi',
    category: 'known_warning',
    verifiedComplaintCount: 6,
    summaryEn:
      'In the demo dataset, this sample UPI ID impersonates bank/customer support ("fasthelp.kyc") to send collect requests.',
    summaryHi:
      'डेमो डेटासेट में, यह नमूना UPI आईडी बैंक या कस्टमर सपोर्ट ("fasthelp.kyc") का नकली नाम दिखाकर पैसे मांगने के अनुरोध भेजती है।',
    indicatorsEn: [
      'Handle uses support/KYC keywords uncommon for legitimate individual merchants.',
      'Matched sample demo warning logs for fake refund collect-request scams.',
    ],
    indicatorsHi: [
      'UPI आईडी में "help/kyc" जैसे शब्दों का उपयोग है, जो असली ग्राहक सेवा में ऐसे नहीं मांगा जाता।',
      'नकली रिफंड कलेक्ट-रिक्वेस्ट घोटाले के डेमो चेतावनी रिकॉर्ड से मेल खाता है।',
    ],
    clusterId: 'cluster-courier-scam',
  },
  {
    id: 'DEMO-URL-01',
    identifier: 'http://verify-kyc-rewards-bonus.xyz/login',
    type: 'url',
    category: 'known_warning',
    verifiedComplaintCount: 5,
    summaryEn:
      'In the demo dataset, this sample link uses insecure HTTP and reward/KYC lure words typical of phishing pages.',
    summaryHi:
      'डेमो डेटासेट में, यह नमूना लिंक असुरक्षित HTTP और इनाम/KYC लालच वाले शब्दों का उपयोग करता है जो फ़िशिंग वेबसाइटों में आम हैं।',
    indicatorsEn: [
      'Uses unencrypted HTTP instead of HTTPS.',
      'Suspicious ".xyz" domain combining "verify", "kyc", and "rewards".',
    ],
    indicatorsHi: [
      'HTTPS की जगह असुरक्षित HTTP का उपयोग करता है।',
      '".xyz" डोमेन में "verify", "kyc" और "rewards" जैसे संदिग्ध शब्द जुड़े हैं।',
    ],
    clusterId: 'cluster-phishing-job',
  },
  {
    id: 'DEMO-EMAIL-01',
    identifier: 'hr-urgent-offer@careers-globalpay-bonus.com',
    type: 'email',
    category: 'caution',
    verifiedComplaintCount: 0,
    summaryEn:
      'In the demo dataset, this sample email looks like an unsolicited job offer asking for a registration deposit.',
    summaryHi:
      'डेमो डेटासेट में, यह ईमेल एक अनचाहे नौकरी प्रस्ताव जैसा दिखता है जिसमें रजिस्ट्रेशन फीस की मांग की जा सकती है।',
    indicatorsEn: [
      'Lookalike multi-word corporate domain with urgency keywords ("urgent-offer", "bonus").',
      'No verified employer registration found in demo directory.',
    ],
    indicatorsHi: [
      'मिलते-जुलते नकली कंपनी डोमेन में "urgent-offer" और "bonus" जैसे शब्द शामिल हैं।',
      'डेमो डायरेक्टरी में कोई सत्यापित कंपनी पंजीकरण नहीं मिला।',
    ],
    clusterId: 'cluster-phishing-job',
  },
  {
    id: 'DEMO-CRYPTO-01',
    identifier: '0x9b2f8c44e1190abc00112233445566778899dead',
    type: 'crypto',
    category: 'known_warning',
    verifiedComplaintCount: 3,
    summaryEn:
      'Sample synthetic crypto wallet from the CrimeGraph AI demonstration network flagged for high-risk layering tests.',
    summaryHi:
      'CrimeGraph AI के प्रदर्शन नेटवर्क का यह नमूना क्रिप्टो वॉलेट उच्च-जोखिम वाले लेनदेन परीक्षण के लिए चिह्नित है।',
    indicatorsEn: [
      'Appears in CrimeGraph AI demo fraud scenario for guaranteed-return investment lures.',
    ],
    indicatorsHi: [
      'गारंटीड रिटर्न निवेश धोखाधड़ी के डेमो परिदृश्य में शामिल पाया गया।',
    ],
  },
  {
    id: 'DEMO-SAFE-01',
    identifier: '1930',
    type: 'phone',
    category: 'no_known_reports',
    verifiedComplaintCount: 0,
    summaryEn:
      'Official National Cyber Crime Helpline number in India (1930). Remember: scammers can still spoof caller IDs, so never share OTPs even if a caller claims to be from a helpline.',
    summaryHi:
      'भारत का आधिकारिक राष्ट्रीय साइबर अपराध हेल्पलाइन नंबर (1930)। याद रखें: धोखेबाज़ कॉलर आईडी की नकल भी कर सकते हैं, इसलिए कभी भी किसी को OTP या PIN न बताएं।',
    indicatorsEn: [],
    indicatorsHi: [],
  },
  {
    id: 'DEMO-SAFE-02',
    identifier: 'https://cybercrime.gov.in',
    type: 'url',
    category: 'no_known_reports',
    verifiedComplaintCount: 0,
    summaryEn:
      'Official Government of India National Cyber Crime Reporting Portal domain (.gov.in) with HTTPS security.',
    summaryHi:
      'भारत सरकार का आधिकारिक राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल (.gov.in) जो सुरक्षित HTTPS के साथ काम करता है।',
    indicatorsEn: [],
    indicatorsHi: [],
  },
];

export const SAMPLE_QUICK_TESTS: {
  type: ResolvedCheckType;
  labelEn: string;
  labelHi: string;
  value: string;
  hintEn: string;
}[] = [
  {
    type: 'phone',
    labelEn: 'Demo Flagged Phone',
    labelHi: 'डेमो संदिग्ध फ़ोन',
    value: '+91 98000 01234',
    hintEn: 'Shows "Known Warning Signs Found"',
  },
  {
    type: 'upi',
    labelEn: 'Demo Suspicious UPI',
    labelHi: 'डेमो संदिग्ध UPI',
    value: 'fasthelp.kyc@okaxis',
    hintEn: 'Fake bank KYC collect lure',
  },
  {
    type: 'url',
    labelEn: 'Demo Phishing Link',
    labelHi: 'डेमो नकली लिंक',
    value: 'http://verify-kyc-rewards-bonus.xyz/login',
    hintEn: 'Shows phishing warning signs',
  },
  {
    type: 'email',
    labelEn: 'Demo Caution Email',
    labelHi: 'डेमो सावधानी ईमेल',
    value: 'hr-urgent-offer@careers-globalpay-bonus.com',
    hintEn: 'Shows "Caution – Verify Further"',
  },
  {
    type: 'url',
    labelEn: 'Official Helpline Portal',
    labelHi: 'आधिकारिक सरकारी पोर्टल',
    value: 'https://cybercrime.gov.in',
    hintEn: 'Shows "No Known Reports Found"',
  },
];

export const PUBLIC_NETWORK_CLUSTERS: PublicNetworkCluster[] = [
  {
    id: 'cluster-courier-scam',
    title: 'Fake Parcel & KYC Support Pattern (Demo Example)',
    titleHi: 'नकली पार्सल और KYC सपोर्ट पैटर्न (डेमो उदाहरण)',
    subtitle: 'Shows how one scam phone number often connects to fake support UPI IDs and phishing links.',
    subtitleHi: 'दिखाता है कि कैसे एक ही धोखाधड़ी वाला फ़ोन नंबर कई नकली UPI आईडी और लिंक से जुड़ा होता है।',
    whatThisMeans:
      'Scammers rarely use just one account. In this demonstration pattern, callers claiming your parcel or bank KYC is blocked direct victims to the same "support" UPI handle or lookalike link. Blocking or checking one piece helps warn others about the connected handles.',
    whatThisMeansHi:
      'धोखेबाज़ अक्सर एक ही खाते का उपयोग नहीं करते। इस डेमो उदाहरण में, पार्सल या बैंक KYC बंद होने का डर दिखाने वाले कॉलर लोगों को एक ही नकली "सपोर्ट" UPI आईडी या लिंक पर भेजते हैं। इनमें से किसी एक की जांच करने से जुड़े हुए अन्य खतरों का भी पता चल सकता है।',
    nodes: [
      {
        id: 'n1',
        label: 'Suspicious Caller',
        maskedIdentifier: '+91 980** *1234',
        kind: 'phone',
        riskTag: 'warning',
        summary: 'Sample demo phone number used in fake parcel delivery & KYC calls.',
        summaryHi: 'नकली पार्सल डिलीवरी और KYC कॉल में इस्तेमाल किया गया डेमो फ़ोन नंबर।',
      },
      {
        id: 'n2',
        label: 'Fake Helpdesk UPI',
        maskedIdentifier: 'fasthelp.kyc@okaxis',
        kind: 'upi',
        riskTag: 'warning',
        summary: 'Sends "Collect Money" requests disguised as ₹2 verification or refund.',
        summaryHi: '₹2 वेरिफिकेशन या रिफंड के नाम पर पैसे काटने वाले "कलेक्ट रिक्वेस्ट" भेजता है।',
      },
      {
        id: 'n3',
        label: 'Lookalike Portal Link',
        maskedIdentifier: 'verify-kyc-...xyz',
        kind: 'url',
        riskTag: 'warning',
        summary: 'Asks users to type bank card details and OTPs on a fake login screen.',
        summaryHi: 'नकली लॉगिन पेज पर बैंक कार्ड की जानकारी और OTP भरने के लिए कहता है।',
      },
      {
        id: 'n4',
        label: 'Pattern Group',
        maskedIdentifier: 'Urgency Support Script',
        kind: 'pattern',
        riskTag: 'caution',
        summary: 'Common tactic: creates panic ("account freezes in 2 hours") so victims act quickly.',
        summaryHi: 'सामान्य तरीका: घबराहट पैदा करना ("2 घंटे में खाता बंद हो जाएगा") ताकि व्यक्ति बिना सोचे कदम उठाए।',
      },
    ],
    edges: [
      {
        id: 'e1',
        from: 'n1',
        to: 'n2',
        relationLabel: 'Caller asks victim to pay via UPI',
        relationLabelHi: 'कॉलर पीड़ित को इस UPI पर भुगतान करने को कहता है',
        explanation: 'During the phone call, the caller instructs the person to approve a UPI request to this handle.',
        explanationHi: 'फ़ोन कॉल के दौरान कॉलर इस UPI आईडी से आए अनुरोध को स्वीकार करने के लिए कहता है।',
      },
      {
        id: 'e2',
        from: 'n1',
        to: 'n3',
        relationLabel: 'Sends link by SMS / WhatsApp',
        relationLabelHi: 'SMS / WhatsApp पर लिंक भेजता है',
        explanation: 'An automated SMS sends this unverified ".xyz" link claiming KYC verification.',
        explanationHi: 'SMS के ज़रिए यह असुरक्षित ".xyz" लिंक भेजकर KYC अपडेट करने का झांसा दिया जाता है।',
      },
      {
        id: 'e3',
        from: 'n2',
        to: 'n4',
        relationLabel: 'Shares scam script behavior',
        relationLabelHi: 'एक जैसे धोखाधड़ी पैटर्न से जुड़ा है',
        explanation: 'Both indicators follow the same urgency-based impersonation pattern seen in citizen awareness cases.',
        explanationHi: 'दोनों संकेत एक ही तरह की घबराहट पैदा करने वाली नकली पहचान तकनीक का हिस्सा हैं।',
      },
    ],
  },
  {
    id: 'cluster-phishing-job',
    title: 'Fake Part-Time Job & Deposit Pattern (Demo Example)',
    titleHi: 'नकली पार्ट-टाइम नौकरी और जमा राशि पैटर्न (डेमो उदाहरण)',
    subtitle: 'Illustrates how unsolicited job emails route victims to registration fees and crypto deposits.',
    subtitleHi: 'दिखाता है कि कैसे अनचाहे नौकरी ईमेल लोगों को रजिस्ट्रेशन फीस और क्रिप्टो जमा करने की ओर ले जाते हैं।',
    whatThisMeans:
      'Genuine employers do not ask candidates to pay "registration fees" or "task deposits" to unlock salary payouts. Notice how a fake job email connects to a lookalike portal and an external wallet address.',
    whatThisMeansHi:
      'कोई भी असली कंपनी नौकरी देने या सैलरी निकालने के लिए पहले आपसे "रजिस्ट्रेशन फीस" या "टास्क डिपॉज़िट" नहीं मांगती। देखें कि कैसे एक नकली ईमेल फर्जी वेबसाइट और क्रिप्टो वॉलेट से जुड़ा होता है।',
    nodes: [
      {
        id: 'j1',
        label: 'Unsolicited Job Email',
        maskedIdentifier: 'hr-urgent-offer@...',
        kind: 'email',
        riskTag: 'caution',
        summary: 'Promises high daily earnings for simple online rating tasks.',
        summaryHi: 'आसान ऑनलाइन काम के बदले रोज़ाना मोटी कमाई का वादा करता है।',
      },
      {
        id: 'j2',
        label: 'Fake Task Website',
        maskedIdentifier: 'verify-kyc-...xyz',
        kind: 'url',
        riskTag: 'warning',
        summary: 'Shows fake dashboard earnings to build trust before asking for money.',
        summaryHi: 'पैसे मांगने से पहले नकली डैशबोर्ड पर कमाई दिखाकर भरोसा जीतता है।',
      },
      {
        id: 'j3',
        label: 'Deposit Crypto Wallet',
        maskedIdentifier: '0x9b2f...9dead',
        kind: 'crypto',
        riskTag: 'warning',
        summary: 'Demo wallet used to collect "VIP upgrade" or withdrawal unlock fees.',
        summaryHi: '"VIP अपग्रेड" या पैसे निकालने की फीस वसूलने के लिए इस्तेमाल किया गया डेमो वॉलेट।',
      },
    ],
    edges: [
      {
        id: 'je1',
        from: 'j1',
        to: 'j2',
        relationLabel: 'Invites user to register on link',
        relationLabelHi: 'लिंक पर रजिस्टर करने को कहता है',
        explanation: 'Email pushes candidate to sign up immediately using a non-official domain.',
        explanationHi: 'ईमेल तुरंत एक गैर-आधिकारिक वेबसाइट पर खाता बनाने के लिए प्रेरित करता है।',
      },
      {
        id: 'je2',
        from: 'j2',
        to: 'j3',
        relationLabel: 'Requests deposit to unlock payout',
        relationLabelHi: 'कमाई निकालने के लिए पैसे जमा करने को कहता है',
        explanation: 'Once a small reward is shown, the site asks for deposits into this wallet to withdraw.',
        explanationHi: 'थोड़ी कमाई दिखाने के बाद, पैसे निकालने के लिए इस वॉलेट में रकम जमा करने को कहा जाता है।',
      },
    ],
  },
];

export interface LearningTopic {
  id: string;
  titleEn: string;
  titleHi: string;
  shortDescEn: string;
  shortDescHi: string;
  exampleScamEn: string;
  exampleScamHi: string;
  redFlagsEn: string[];
  redFlagsHi: string[];
  safeHabitsEn: string[];
  safeHabitsHi: string[];
  accent: 'blue' | 'teal' | 'orange' | 'red';
}

export const LEARNING_TOPICS: LearningTopic[] = [
  {
    id: 'fake-calls',
    titleEn: 'How to Identify Fake Calls',
    titleHi: 'नकली कॉल की पहचान कैसे करें',
    shortDescEn:
      'Scammers pretend to be your bank, police, courier, or electricity office to create panic.',
    shortDescHi:
      'धोखेबाज़ घबराहट पैदा करने के लिए खुद को बैंक, पुलिस, कूरियर या बिजली विभाग का अधिकारी बताते हैं।',
    exampleScamEn:
      '"Your bank account or SIM card will be blocked in 2 hours unless you share the OTP we just sent."',
    exampleScamHi:
      '"आपका बैंक खाता या सिम कार्ड 2 घंटे में बंद हो जाएगा, अभी आया हुआ OTP बताएं।"',
    redFlagsEn: [
      'Caller pressures you to act immediately or stay on video call ("digital arrest" threat).',
      'Asks for your OTP, ATM PIN, CVV, or screen-sharing app download.',
      'Calls from an ordinary 10-digit mobile number claiming to be an official bank desk.',
    ],
    redFlagsHi: [
      'कॉलर तुरंत कदम उठाने का दबाव डालता है या वीडियो कॉल पर बने रहने की धमकी ("डिजिटल अरेस्ट") देता है।',
      'OTP, ATM PIN, CVV पूछता है या स्क्रीन-शेयरिंग ऐप डाउनलोड करने को कहता है।',
      'सामान्य मोबाइल नंबर से कॉल करके सरकारी या बैंक अधिकारी होने का दावा करता है।',
    ],
    safeHabitsEn: [
      'Hang up calmly. Call the official number printed on the back of your bank card or official website.',
      'No real bank, police officer, or courier ever needs your OTP or UPI PIN.',
    ],
    safeHabitsHi: [
      'शांत रहकर कॉल काट दें। अपने बैंक कार्ड के पीछे छपे या आधिकारिक वेबसाइट के नंबर पर खुद कॉल करें।',
      'कोई भी असली बैंक, पुलिस या कूरियर कभी आपका OTP या UPI PIN नहीं मांगता।',
    ],
    accent: 'red',
  },
  {
    id: 'phishing-links',
    titleEn: 'How to Identify Phishing Links',
    titleHi: 'नकली (फ़िशिंग) लिंक की पहचान कैसे करें',
    shortDescEn:
      'Fake websites copy the logo and colors of banks, government portals, or shopping sites to steal logins.',
    shortDescHi:
      'नकली वेबसाइटें लॉगिन और कार्ड की जानकारी चुराने के लिए बैंक, सरकारी पोर्टल या शॉपिंग साइट की हूबहू नकल करती हैं।',
    exampleScamEn:
      'http://sbi-kyc-update-reward.xyz instead of the real bank website.',
    exampleScamHi:
      'असली बैंक वेबसाइट की जगह http://sbi-kyc-update-reward.xyz जैसा नकली लिंक।',
    redFlagsEn: [
      'Misspelled brand names or extra words like "-kyc", "-bonus", "-verify" in the web address.',
      'Starts with "http://" without the padlock ("https://"), or uses unusual endings like .xyz / .top.',
      'Sent through random SMS or WhatsApp promising free gifts, electricity refunds, or lottery prizes.',
    ],
    redFlagsHi: [
      'वेब एड्रेस में कंपनी के नाम की गलत स्पेलिंग या "-kyc", "-bonus", "-verify" जैसे अतिरिक्त शब्द जुड़े हों।',
      '"https://" के बजाय "http://" से शुरू हो, या .xyz / .top जैसे अजीब अंत हों।',
      'अनजान SMS या WhatsApp द्वारा मुफ्त इनाम, बिजली बिल रिफंड या लॉटरी के नाम पर भेजा गया हो।',
    ],
    safeHabitsEn: [
      'Check the exact domain before the first "/" carefully.',
      'Open your bank or government portal by typing the official address yourself or using the official app.',
    ],
    safeHabitsHi: [
      'पहले "/" से ठीक पहले लिखे मुख्य वेबसाइट नाम को ध्यान से पढ़ें।',
      'SMS के लिंक पर क्लिक करने के बजाय हमेशा खुद ब्राउज़र में आधिकारिक वेबसाइट टाइप करें या आधिकारिक ऐप खोलें।',
    ],
    accent: 'orange',
  },
  {
    id: 'upi-fraud',
    titleEn: 'How to Avoid UPI Fraud',
    titleHi: 'UPI धोखाधड़ी से कैसे बचें',
    shortDescEn:
      'Many victims lose money because they confuse receiving money with approving a payment request.',
    shortDescHi:
      'कई लोग पैसे मिलने और पैसे भेजने के अनुरोध के बीच अंतर न समझ पाने के कारण ठगी का शिकार हो जाते हैं।',
    exampleScamEn:
      'A buyer says "Accept this ₹5,000 UPI request and enter your PIN to receive the payment."',
    exampleScamHi:
      'एक खरीदार कहता है "पैसे प्राप्त करने के लिए इस ₹5,000 के UPI अनुरोध को स्वीकार करें और अपना पिन डालें।"',
    redFlagsEn: [
      'Anyone asking you to enter your UPI PIN or scan a QR code to RECEIVE money.',
      'Collect requests from handles named "refund", "cashback", or "support".',
      'Rushing you on the phone so you do not read "Pay" vs "Receive" on screen.',
    ],
    redFlagsHi: [
      'कोई भी व्यक्ति आपसे पैसे प्राप्त करने के लिए UPI PIN डालने या QR कोड स्कैन करने को कहे।',
      '"refund", "cashback" या "support" जैसे नामों वाली UPI आईडी से कलेक्ट रिक्वेस्ट आना।',
      'फ़ोन पर जल्दबाज़ी मचाना ताकि आप स्क्रीन पर "Pay" लिखा हुआ न पढ़ पाएं।',
    ],
    safeHabitsEn: [
      'Golden Rule: You NEVER need to enter your UPI PIN or scan a QR code to receive money.',
      'Always read the recipient name and amount on the UPI app screen before entering your PIN.',
    ],
    safeHabitsHi: [
      'सुनहरा नियम: पैसे प्राप्त करने के लिए आपको कभी भी UPI PIN डालने या QR कोड स्कैन करने की ज़रूरत नहीं होती।',
      'पिन डालने से पहले हमेशा स्क्रीन पर प्राप्तकर्ता का नाम और राशि ध्यान से पढ़ें।',
    ],
    accent: 'blue',
  },
  {
    id: 'social-media',
    titleEn: 'How to Protect Social Media Accounts',
    titleHi: 'सोशल मीडिया खातों को सुरक्षित कैसे रखें',
    shortDescEn:
      'Hacked WhatsApp, Instagram, or Facebook accounts are used to message friends asking for emergency money.',
    shortDescHi:
      'हैक किए गए WhatsApp, Instagram या Facebook खातों का इस्तेमाल आपके दोस्तों से इमरजेंसी के नाम पर पैसे मांगने के लिए किया जाता है।',
    exampleScamEn:
      'A friend’s account texts: "My phone is broken, please send ₹10,000 to this UPI right now, I will return it tonight."',
    exampleScamHi:
      'दोस्त के खाते से मैसेज आता है: "मेरा फ़ोन खराब है, कृपया इस UPI पर तुरंत ₹10,000 भेज दो, रात को लौटा दूंगा।"',
    redFlagsEn: [
      'A friend suddenly messages asking for urgent money to a stranger’s UPI or account.',
      'Someone asks you to forward a 6-digit SMS code "sent to you by mistake".',
    ],
    redFlagsHi: [
      'अचानक किसी दोस्त या रिश्तेदार के खाते से किसी अनजान UPI पर तुरंत पैसे मांगने का मैसेज आना।',
      'कोई आपसे कहता है कि "गलती से आपके नंबर पर आया 6-अंकों का कोड मुझे भेज दें।"',
    ],
    safeHabitsEn: [
      'Turn on Two-Step Verification (2FA) in WhatsApp, Instagram, Facebook, and Gmail.',
      'If a friend asks for money online, call their voice number directly to confirm first.',
    ],
    safeHabitsHi: [
      'WhatsApp, Instagram, Facebook और Gmail में टू-स्टेप वेरिफिकेशन (2FA) चालू करें।',
      'यदि कोई परिचित ऑनलाइन पैसे मांगे, तो पैसे भेजने से पहले उन्हें सामान्य फ़ोन कॉल करके पुष्टि करें।',
    ],
    accent: 'teal',
  },
  {
    id: 'fake-jobs',
    titleEn: 'How to Identify Fake Job Offers',
    titleHi: 'नकली नौकरी के प्रस्तावों की पहचान कैसे करें',
    shortDescEn:
      'Scammers lure students and job seekers with easy work-from-home offers and then demand fees.',
    shortDescHi:
      'धोखेबाज़ छात्रों और नौकरी तलाशने वालों को आसान वर्क-फ्रॉम-होम काम का लालच देकर फीस मांगते हैं।',
    exampleScamEn:
      '"Earn ₹3,000/day liking videos or reviewing hotels. Pay ₹1,500 starter task deposit first."',
    exampleScamHi:
      '"वीडियो लाइक करके या होटल रिव्यू लिखकर ₹3,000/दिन कमाएं। शुरू करने के लिए पहले ₹1,500 जमा करें।"',
    redFlagsEn: [
      'Job requires you to pay registration fees, laptop deposits, or "task recharge" money.',
      'Recruiter refuses video/office interviews and only chats on Telegram or WhatsApp.',
      'Offer email uses Gmail/Yahoo instead of an official company domain.',
    ],
    redFlagsHi: [
      'नौकरी के नाम पर आपसे रजिस्ट्रेशन फीस, लैपटॉप सिक्योरिटी या "टास्क रिचार्ज" के पैसे मांगे जाएं।',
      'भर्ती करने वाला केवल Telegram या WhatsApp पर बात करे और कोई आधिकारिक इंटरव्यू न ले।',
      'ईमेल कंपनी की आधिकारिक वेबसाइट के बजाय सामान्य @gmail.com या संदिग्ध डोमेन से आए।',
    ],
    safeHabitsEn: [
      'Never pay money to get a job or withdraw earned "task commissions".',
      'Verify openings directly on the company’s official careers website.',
    ],
    safeHabitsHi: [
      'नौकरी पाने या कथित "टास्क कमीशन" निकालने के लिए कभी भी पैसे न दें।',
      'कंपनी की आधिकारिक करियर वेबसाइट पर जाकर नौकरी की पुष्टि करें।',
    ],
    accent: 'orange',
  },
  {
    id: 'investment-scams',
    titleEn: 'How to Avoid Online Investment Scams',
    titleHi: 'ऑनलाइन निवेश धोखाधड़ी से कैसे बचें',
    shortDescEn:
      'Fake trading apps and Telegram groups promise guaranteed double returns with zero risk.',
    shortDescHi:
      'नकली ट्रेडिंग ऐप और टेलीग्राम ग्रुप बिना किसी जोखिम के गारंटीड दोगुने मुनाफे का झांसा देते हैं।',
    exampleScamEn:
      'WhatsApp "VIP Stock / Crypto Group" showing screenshots of huge daily profits before blocking withdrawals.',
    exampleScamHi:
      'WhatsApp "VIP स्टॉक / क्रिप्टो ग्रुप" जिसमें रोज़ाना बड़े मुनाफे के स्क्रीनशॉट दिखाए जाते हैं, पर पैसे निकालने पर खाता ब्लॉक कर दिया जाता है।',
    redFlagsEn: [
      'Promises "guaranteed" high returns (e.g., 20% weekly or doubling money in days).',
      'Asks you to install an unknown APK app outside official Google Play / App Store, or transfer money to personal bank accounts.',
      'Asks you to pay "tax or unlock fee" before letting you withdraw your own money.',
    ],
    redFlagsHi: [
      '"गारंटीड" भारी मुनाफे (जैसे हर हफ्ते 20% लाभ या कुछ दिनों में पैसा दोगुना) का वादा।',
      'Play Store/App Store के बाहर से कोई अनजान ऐप डाउनलोड करने या निजी खातों में पैसे भेजने को कहना।',
      'आपका अपना पैसा निकालने से पहले अलग से "टैक्स या अनलॉक फीस" जमा करने की मांग करना।',
    ],
    safeHabitsEn: [
      'No legitimate regulated investment offers guaranteed risk-free returns.',
      'Use only SEBI/government-registered brokers and official app stores.',
    ],
    safeHabitsHi: [
      'कोई भी वैध और पंजीकृत निवेश कभी भी बिना जोखिम के गारंटीड मुनाफे का वादा नहीं करता।',
      'केवल SEBI/सरकार द्वारा पंजीकृत ब्रोकर और आधिकारिक ऐप स्टोर का ही उपयोग करें।',
    ],
    accent: 'red',
  },
];

export interface QuizQuestion {
  id: string;
  questionEn: string;
  questionHi: string;
  optionsEn: string[];
  optionsHi: string[];
  correctIndex: number;
  explanationEn: string;
  explanationHi: string;
}

export const SAFETY_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    questionEn:
      'Someone wants to buy your old sofa online and sends a QR code asking you to scan it and enter your UPI PIN to RECEIVE ₹8,000. What should you do?',
    questionHi:
      'कोई व्यक्ति ऑनलाइन आपका पुराना सोफा खरीदना चाहता है और ₹8,000 प्राप्त करने के लिए आपसे QR कोड स्कैन करके UPI PIN डालने को कहता है। आपको क्या करना चाहिए?',
    optionsEn: [
      'Scan it quickly so the buyer does not cancel',
      'Refuse — entering your UPI PIN always SENDS money, never receives it',
      'Share your PIN on phone instead of scanning',
    ],
    optionsHi: [
      'जल्दी से स्कैन कर लें ताकि खरीदार मना न कर दे',
      'मना कर दें — UPI PIN डालने से हमेशा पैसे कटते हैं, प्राप्त नहीं होते',
      'स्कैन करने के बजाय फ़ोन पर पिन बता दें',
    ],
    correctIndex: 1,
    explanationEn:
      'Correct! Receiving money on UPI never requires scanning a QR code or entering your PIN.',
    explanationHi:
      'सही जवाब! UPI पर पैसे प्राप्त करने के लिए कभी भी QR कोड स्कैन करने या PIN डालने की आवश्यकता नहीं होती।',
  },
  {
    id: 'q2',
    questionEn:
      'You receive an SMS: "Your electricity will be disconnected tonight at 9 PM. Call +91-98XXXXXX immediately." What is the safest first step?',
    questionHi:
      'आपको SMS मिलता है: "आज रात 9 बजे आपकी बिजली काट दी जाएगी। तुरंत +91-98XXXXXX पर कॉल करें।" सबसे सुरक्षित पहला कदम क्या है?',
    optionsEn: [
      'Check your official electricity bill app or call the helpline printed on your monthly bill',
      'Call the mobile number in the SMS and download the app they suggest',
      'Send ₹10 to test if the connection stays active',
    ],
    optionsHi: [
      'अपने बिजली बोर्ड के आधिकारिक ऐप या मासिक बिल पर छपे हेल्पलाइन नंबर से जांच करें',
      'SMS में दिए नंबर पर कॉल करें और उनके बताए अनुसार ऐप डाउनलोड करें',
      'जांचने के लिए ₹10 भेज दें',
    ],
    correctIndex: 0,
    explanationEn:
      'Correct! Fake disconnection SMS messages rely on fear. Always verify directly using your monthly bill or official utility app.',
    explanationHi:
      'सही! बिजली कटने का डर दिखाने वाले नकली SMS बहुत आम हैं। हमेशा आधिकारिक बिल या ऐप से ही जांच करें।',
  },
  {
    id: 'q3',
    questionEn:
      'An email offers a work-from-home job earning ₹4,000/day, but asks for a ₹1,200 "registration fee" before onboarding. What sign is this?',
    questionHi:
      'एक ईमेल में घर बैठे ₹4,000/दिन की नौकरी का प्रस्ताव है, लेकिन शुरू करने से पहले ₹1,200 "रजिस्ट्रेशन फीस" मांगी जा रही है। यह किस बात का संकेत है?',
    optionsEn: [
      'Normal company policy for high-paying jobs',
      'Strong warning sign of a fake job scam',
      'Required government verification tax',
    ],
    optionsHi: [
      'अच्छी सैलरी वाली नौकरी के लिए सामान्य नियम',
      'नकली नौकरी धोखाधड़ी (Job Scam) का बड़ा चेतावनी संकेत',
      'आवश्यक सरकारी टैक्स',
    ],
    correctIndex: 1,
    explanationEn:
      'Correct! Real employers pay employees — they do not ask applicants to pay upfront registration or task fees.',
    explanationHi:
      'सही! असली कंपनियां काम के बदले पैसे देती हैं, नौकरी देने के लिए पहले रजिस्ट्रेशन फीस नहीं मांगतीं।',
  },
  {
    id: 'q4',
    questionEn:
      'If money has just been stolen from your bank account or UPI by a scammer, what should you do right away?',
    questionHi:
      'यदि किसी धोखेबाज़ ने अभी-अभी आपके बैंक खाते या UPI से पैसे चुरा लिए हैं, तो आपको तुरंत क्या करना चाहिए?',
    optionsEn: [
      'Wait 7 days to see if the money comes back on its own',
      'Contact your bank’s official fraud helpline & call 1930 / report on cybercrime.gov.in immediately',
      'Pay an unknown "recovery agent" on social media to get it back',
    ],
    optionsHi: [
      '7 दिन इंतज़ार करें कि शायद पैसे अपने आप वापस आ जाएं',
      'तुरंत अपने बैंक के आधिकारिक धोखाधड़ी नंबर पर संपर्क करें और 1930 पर कॉल / cybercrime.gov.in पर रिपोर्ट करें',
      'पैसे वापस दिलाने वाले किसी अनजान सोशल मीडिया एजेंट को पैसे दें',
    ],
    correctIndex: 1,
    explanationEn:
      'Correct! Fast reporting increases the chance of freezing stolen funds before scammers withdraw them. Beware of fake "recovery agents" too!',
    explanationHi:
      'सही! तुरंत रिपोर्ट करने से धोखेबाज़ के पैसे निकालने से पहले खाते को फ्रीज़ करने की संभावना बढ़ जाती है। नकली "रिकवरी एजेंट्स" से भी सावधान रहें।',
  },
  {
    id: 'q5',
    questionEn:
      'Which web address looks safest when logging into an official service?',
    questionHi:
      'किसी आधिकारिक सेवा में लॉगिन करते समय कौन-सा वेब पता सबसे सुरक्षित दिखता है?',
    optionsEn: [
      'http://official-bank-kyc-bonus.xyz/login',
      'https://cybercrime.gov.in (checked carefully with padlock & official domain)',
      'http://bit.ly/3xFreeGiftBank',
    ],
    optionsHi: [
      'http://official-bank-kyc-bonus.xyz/login',
      'https://cybercrime.gov.in (पैडलॉक और सही आधिकारिक डोमेन के साथ)',
      'http://bit.ly/3xFreeGiftBank',
    ],
    correctIndex: 1,
    explanationEn:
      'Correct! Official domains (like .gov.in or exact bank domain with https://) avoid suspicious extra words and URL shorteners.',
    explanationHi:
      'सही! आधिकारिक डोमेन (.gov.in या सही बैंक डोमेन + https://) में संदिग्ध अतिरिक्त शब्द या शॉर्ट लिंक नहीं होते।',
  },
  {
    id: 'q6',
    questionEn:
      'How can you help protect elderly parents or relatives from online phone scams?',
    questionHi:
      'आप अपने माता-पिता या बुजुर्ग रिश्तेदारों को ऑनलाइन फ़ोन धोखाधड़ी से कैसे बचा सकते हैं?',
    optionsEn: [
      'Agree on a family rule: always pause and verify with a trusted family member before sending money or sharing any code',
      'Never tell them about scams so they do not worry',
      'Share your banking OTP with them on group chats',
    ],
    optionsHi: [
      'परिवार में एक नियम बनाएं: पैसे भेजने या कोई कोड बताने से पहले हमेशा परिवार के किसी सदस्य से बात करके पुष्टि करें',
      'उन्हें घोटालों के बारे में कुछ न बताएं ताकि वे परेशान न हों',
      'ग्रुप चैट पर अपना बैंकिंग OTP साझा करें',
    ],
    correctIndex: 0,
    explanationEn:
      'Correct! Scammers create artificial urgency. A calm "pause and call family first" habit stops most scams before money leaves.',
    explanationHi:
      'सही! धोखेबाज़ घबराहट पैदा करते हैं। "रुकें और पहले परिवार से पूछें" की आदत ज़्यादातर ठगी को पैसे जाने से पहले ही रोक देती है।',
  },
];
