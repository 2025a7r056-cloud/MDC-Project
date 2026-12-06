import { Language } from '@/types/publicSafety';

export const TRANSLATIONS: Record<
  Language,
  {
    brandTitle: string;
    brandSubtitle: string;
    tagline: string;
    demoBanner: string;
    nav: {
      home: string;
      scamcheck: string;
      report: string;
      learning: string;
      askAi: string;
      about: string;
      advancedPortal: string;
    };
    hero: {
      badge: string;
      heading: string;
      subheading: string;
      placeholder: string;
      checkNow: string;
      tryExample: string;
      quickOptions: {
        phone: string;
        upi: string;
        url: string;
        email: string;
        crypto: string;
      };
      inputErrorEmpty: string;
    };
    howItWorks: {
      title: string;
      subtitle: string;
      steps: {
        title: string;
        desc: string;
      }[];
    };
    awareness: {
      title: string;
      subtitle: string;
      ctaLearning: string;
      ctaReport: string;
      ctaNetwork: string;
      tips: {
        title: string;
        desc: string;
      }[];
    };
    scamCheck: {
      title: string;
      subtitle: string;
      typeLabel: string;
      autoOption: string;
      inputLabel: string;
      submitBtn: string;
      checkingBtn: string;
      sampleTitle: string;
      resultSectionA: string;
      resultSectionB: string;
      resultSectionC: string;
      resultSectionD: string;
      whatWasChecked: string;
      whatWasFound: string;
      verifiedStatus: string;
      communityReports: string;
      suspiciousIndicators: string;
      unavailableInfo: string;
      noIndicators: string;
      reportCta: string;
      seeNetworkBtn: string;
      fairnessNotice: string;
    };
    reportPage: {
      title: string;
      subtitle: string;
      categoryLabel: string;
      identifierLabel: string;
      identifierPlaceholder: string;
      descriptionLabel: string;
      descriptionPlaceholder: string;
      dateLabel: string;
      amountLabel: string;
      amountPlaceholder: string;
      evidenceLabel: string;
      evidenceHint: string;
      contactLabel: string;
      contactPlaceholder: string;
      privacyTitle: string;
      privacyText: string;
      submitBtn: string;
      submittingBtn: string;
      successTitle: string;
      refLabel: string;
      reportAnother: string;
      lookupTitle: string;
      lookupPlaceholder: string;
      lookupBtn: string;
      categories: {
        id: string;
        label: string;
      }[];
    };
    learningPage: {
      title: string;
      subtitle: string;
      exampleLabel: string;
      redFlagsLabel: string;
      safeHabitsLabel: string;
      quizTitle: string;
      quizSubtitle: string;
      checkAnswer: string;
      nextQuestion: string;
      restartQuiz: string;
      scoreLabel: string;
    };
    assistantPage: {
      title: string;
      subtitle: string;
      disclaimer: string;
      inputPlaceholder: string;
      sendBtn: string;
      thinking: string;
      suggestedTitle: string;
      emergencyBannerTitle: string;
      emergencyBannerBody: string;
      suggestions: string[];
    };
    networkView: {
      title: string;
      subtitle: string;
      whatDoesThisMean: string;
      legendTitle: string;
      legendWarning: string;
      legendCaution: string;
      legendNeutral: string;
      expandDetails: string;
      privacyGuard: string;
      advancedCta: string;
    };
    aboutPage: {
      title: string;
      subtitle: string;
      missionTitle: string;
      missionText: string;
      fairnessTitle: string;
      fairnessPoints: string[];
      helplineTitle: string;
      helplineText: string;
      advancedTitle: string;
      advancedText: string;
      openAdvancedBtn: string;
    };
    footer: {
      emergency: string;
      privacy: string;
      rights: string;
    };
  }
> = {
  en: {
    brandTitle: 'CrimeGraph AI',
    brandSubtitle: 'Your Smart Public Safety Assistant',
    tagline: 'Stay Aware. Check Before You Trust. Stay Safe.',
    demoBanner:
      'Public Safety Mode Active — Checks use CrimeGraph AI’s local safety patterns, demo scam registry, and citizen reports. External live telecom/bank verification APIs are shown clearly when not connected.',
    nav: {
      home: 'Home',
      scamcheck: 'ScamCheck AI',
      report: 'Report a Scam',
      learning: 'Safety Learning',
      askAi: 'Ask AI',
      about: 'About Us',
      advancedPortal: 'Investigator Access',
    },
    hero: {
      badge: 'Public Safety & Cyber Fraud Awareness',
      heading: 'Think Something Is a Scam? Check It Here.',
      subheading:
        'Check suspicious phone numbers, UPI IDs, websites and emails before you trust them.',
      placeholder: 'Enter a phone number, UPI ID, website link, email or crypto wallet...',
      checkNow: 'Check Now',
      tryExample: 'Quick options or click a category below:',
      quickOptions: {
        phone: 'Check Phone Number',
        upi: 'Check UPI ID',
        url: 'Check Website Link',
        email: 'Check Email Address',
        crypto: 'Check Crypto Wallet',
      },
      inputErrorEmpty: 'Please enter a phone number, UPI ID, website link, email, or wallet address to check.',
    },
    howItWorks: {
      title: 'How It Works',
      subtitle: 'Get clear safety guidance in three simple steps.',
      steps: [
        {
          title: 'Step 1: Enter suspicious information',
          desc: 'Paste the phone number, UPI ID, website link, email, or crypto wallet someone sent you.',
        },
        {
          title: 'Step 2: Our system checks available trusted information',
          desc: 'We check known scam warning patterns, citizen reports, and configured safety registries.',
        },
        {
          title: 'Step 3: Understand the findings and learn what to do next',
          desc: 'See plain-English results, warning signs, and practical steps to protect yourself and your money.',
        },
      ],
    },
    awareness: {
      title: 'Common Online Scam Awareness Tips',
      subtitle: 'Simple everyday habits that stop most frauds before money is lost.',
      ctaLearning: 'Explore Cyber Safety Learning Centre',
      ctaReport: 'Report a Suspected Scam',
      ctaNetwork: 'See How Scam Patterns Connect',
      tips: [
        {
          title: 'Never Share OTP or UPI PIN',
          desc: 'No bank, courier, or police official ever needs your OTP or PIN to help you or send money.',
        },
        {
          title: 'Pause Before Clicking Urgent Links',
          desc: 'Messages claiming "account blocked today" or "free prize" often lead to fake lookalike sites.',
        },
        {
          title: 'PIN Is Only for Sending Money',
          desc: 'To receive money on UPI, you never need to enter your PIN or scan someone else’s QR code.',
        },
        {
          title: 'Verify With a Direct Official Call',
          desc: 'If someone claims to be from your bank or a friend in trouble, call their real saved/official number first.',
        },
      ],
    },
    scamCheck: {
      title: 'ScamCheck AI',
      subtitle:
        'Check phone numbers, UPI IDs, websites, email addresses, or crypto wallets for warning signs in plain language.',
      typeLabel: 'What would you like to check?',
      autoOption: 'Auto-detect',
      inputLabel: 'Enter phone number, UPI ID, link, email, or wallet',
      submitBtn: 'Check Now',
      checkingBtn: 'Checking safety indicators...',
      sampleTitle: 'Try a sample check (Demo Data):',
      resultSectionA: 'A. Check Result',
      resultSectionB: 'B. Analysis',
      resultSectionC: 'C. Safety Recommendations',
      resultSectionD: 'D. Report This Identifier',
      whatWasChecked: 'What Was Checked',
      whatWasFound: 'What Information Was Found',
      verifiedStatus: 'Verified Complaints Status',
      communityReports: 'Community Reports Received (Unverified)',
      suspiciousIndicators: 'Suspicious Indicators Detected',
      unavailableInfo: 'What Information Is Unavailable',
      noIndicators: 'No automated technical red flags detected in the text/format itself.',
      reportCta: 'Report Suspected Scam Safely',
      seeNetworkBtn: 'See Connected Pattern Map',
      fairnessNotice:
        'Fairness & Privacy Notice: A warning sign or unverified report helps you stay cautious, but does not automatically declare any person guilty.',
    },
    reportPage: {
      title: 'Report a Suspected Scam Safely',
      subtitle:
        'Share details of suspicious calls, UPI IDs, websites, or scams. Your report helps build community awareness without exposing your private information.',
      categoryLabel: 'Type of Suspicious Activity',
      identifierLabel: 'Suspicious Phone, UPI ID, Website, or Email (Optional)',
      identifierPlaceholder: 'e.g. +91 98XXXXXX, name@upi, or https://...',
      descriptionLabel: 'What Happened? (Simple description)',
      descriptionPlaceholder:
        'Describe what the caller or message asked you to do. Do not include your passwords, PINs, or full card numbers.',
      dateLabel: 'Date of Incident',
      amountLabel: 'Approximate Amount Lost (Optional)',
      amountPlaceholder: 'e.g. ₹5,000 or $0 if no money was lost',
      evidenceLabel: 'Optional Supporting Evidence (Screenshot / Receipt / PDF, max 2 MB)',
      evidenceHint: 'Accepted: PNG, JPG, WebP, PDF, or TXT. Stored privately for review only.',
      contactLabel: 'Optional Contact Details (Email or Phone — kept strictly private)',
      contactPlaceholder: 'Optional: for follow-up only, never displayed publicly',
      privacyTitle: 'Privacy & Fairness Promise',
      privacyText:
        'Your contact information and uploaded files are stored privately and never shown publicly. Citizen reports help flag patterns for review and do not become automatic public accusations against any individual.',
      submitBtn: 'Submit Scam Report',
      submittingBtn: 'Submitting safely...',
      successTitle: 'Thank You — Your Report Has Been Recorded Safely',
      refLabel: 'Your Report Reference Number',
      reportAnother: 'Submit Another Report',
      lookupTitle: 'Check Status of an Existing Report',
      lookupPlaceholder: 'Enter reference number (e.g. CG-RPT-2026-...)',
      lookupBtn: 'Check Status',
      categories: [
        { id: 'upi_scam', label: 'UPI Payment Scam' },
        { id: 'fake_call', label: 'Fake Call / Impersonation' },
        { id: 'phishing_website', label: 'Phishing / Fake Website' },
        { id: 'social_media_fraud', label: 'Social Media Fraud' },
        { id: 'investment_scam', label: 'Investment / Trading Scam' },
        { id: 'job_scam', label: 'Fake Job / Task Offer' },
        { id: 'identity_theft', label: 'Identity Theft' },
        { id: 'online_harassment', label: 'Online Harassment / Threats' },
      ],
    },
    learningPage: {
      title: 'Cyber Safety Learning Centre',
      subtitle:
        'Easy-to-read guides and short quizzes to help students, parents, and senior citizens spot online scams quickly.',
      exampleLabel: 'Common Scam Example',
      redFlagsLabel: 'Warning Signs to Watch For',
      safeHabitsLabel: 'What To Do Instead',
      quizTitle: 'Quick Safety Knowledge Quiz',
      quizSubtitle: 'Test your ability to spot common online scams with 6 everyday scenarios.',
      checkAnswer: 'Check Answer',
      nextQuestion: 'Next Question',
      restartQuiz: 'Retake Quiz',
      scoreLabel: 'Your Score',
    },
    assistantPage: {
      title: 'Ask CrimeGraph AI',
      subtitle:
        'Ask any cyber safety question in simple English or Hindi and get calm, step-by-step practical advice.',
      disclaimer:
        'Guidance only: CrimeGraph AI is an educational public safety assistant, not police, bank staff, or legal counsel.',
      inputPlaceholder: 'Ask a question (e.g., Someone is asking for my OTP, what should I do?)...',
      sendBtn: 'Ask AI',
      thinking: 'Preparing simple guidance...',
      suggestedTitle: 'Common Questions You Can Tap',
      emergencyBannerTitle: 'Lost money just now or facing immediate threats?',
      emergencyBannerBody:
        'Call your bank fraud helpline immediately and dial National Cyber Crime Helpline 1930 (India) or report at cybercrime.gov.in (or your local cybercrime authority).',
      suggestions: [
        'Someone is asking me for my OTP. What should I do?',
        'I accidentally transferred money to a suspicious UPI ID.',
        'How do I identify a fake website?',
        'Someone is threatening me online.',
        'How can I report cybercrime?',
        'How can I protect my parents from online scams?',
      ],
    },
    networkView: {
      title: 'Simple Scam Pattern Connections',
      subtitle:
        'Everyday view showing how fake calls, suspicious payment handles, and lookalike links connect — with all private details hidden.',
      whatDoesThisMean: 'What does this mean?',
      legendTitle: 'Simple Color Guide',
      legendWarning: 'Warning Signs in Demo/Reports',
      legendCaution: 'Needs Extra Verification',
      legendNeutral: 'Pattern / Behaviour Group',
      expandDetails: 'Click any item below to understand how it connects in plain language.',
      privacyGuard: 'Privacy Protected: Only masked or synthetic demo identifiers are shown here.',
      advancedCta: 'Authorized Investigator? Open Advanced Investigation',
    },
    aboutPage: {
      title: 'About CrimeGraph AI – Public Safety Edition',
      subtitle:
        'Built so everyday citizens can check suspicious numbers, links, and payment requests without technical jargon.',
      missionTitle: 'Our Public Safety Mission',
      missionText:
        'Online scams target people in moments of urgency and fear. CrimeGraph AI translates complex fraud pattern intelligence into calm, simple checks and clear guidance that students, working adults, parents, and senior citizens can use in seconds.',
      fairnessTitle: 'Trust, Transparency & Privacy Principles',
      fairnessPoints: [
        'No invented findings: Whenever external telecom, bank, or URL verification APIs are not connected, CrimeGraph AI clearly states what was checked (demo registry, format rules, local citizen reports) and what was unavailable.',
        'Fairness first: A single unverified submission or phone number never declares any person guilty.',
        'Private citizen data stays private: Contact details and uploaded evidence are never exposed publicly.',
        'Practical next steps: Every result connects you to simple safety tips and official cybercrime reporting helplines.',
      ],
      helplineTitle: 'Official Emergency Helplines',
      helplineText:
        'If money was taken or someone is threatening you, act immediately: call your bank’s official fraud desk, dial 1930 (India National Cyber Crime Helpline), visit cybercrime.gov.in, or contact your local police / national fraud reporting portal (such as ReportFraud.ftc.gov in the US or Action Fraud in the UK).',
      advancedTitle: 'Looking for the Technical Investigation Suite?',
      advancedText:
        'CrimeGraph AI’s advanced network analytics, case workspace, and forensic tools remain preserved inside a restricted Advanced Investigation portal for authorized staff.',
      openAdvancedBtn: 'Open Advanced Investigation Portal',
    },
    footer: {
      emergency: 'Emergency Fraud Help (India): Dial 1930 or visit cybercrime.gov.in • Always verify official local helplines.',
      privacy: 'CrimeGraph AI – Public Safety Edition • Production Mode (Live Configured Sources Only)',
      rights: 'Stay Aware. Check Before You Trust. Stay Safe.',
    },
  },
  hi: {
    brandTitle: 'CrimeGraph AI',
    brandSubtitle: 'आपका स्मार्ट जन सुरक्षा सहायक',
    tagline: 'जागरूक रहें। भरोसा करने से पहले जांचें। सुरक्षित रहें।',
    demoBanner:
      'जन सुरक्षा मोड सक्रिय — जांच CrimeGraph AI के स्थानीय सुरक्षा पैटर्न, डेमो स्कैम रजिस्ट्री और नागरिक रिपोर्ट पर आधारित है। बाहरी लाइव बैंक/टेलीकॉम API उपलब्ध न होने पर स्पष्ट रूप से दिखाया जाता है।',
    nav: {
      home: 'होम',
      scamcheck: 'ScamCheck AI',
      report: 'स्कैम रिपोर्ट करें',
      learning: 'सुरक्षा सीखें',
      askAi: 'AI से पूछें',
      about: 'हमारे बारे में',
      advancedPortal: 'अधिकृत जांच पोर्टल',
    },
    hero: {
      badge: 'जन सुरक्षा और साइबर धोखाधड़ी जागरूकता',
      heading: 'क्या कुछ संदिग्ध लग रहा है? यहाँ तुरंत जांचें।',
      subheading:
        'भरोसा करने से पहले संदिग्ध फ़ोन नंबर, UPI आईडी, वेबसाइट लिंक और ईमेल की जांच करें।',
      placeholder: 'फ़ोन नंबर, UPI आईडी, वेबसाइट लिंक, ईमेल या क्रिप्टो वॉलेट लिखें...',
      checkNow: 'अभी जांचें',
      tryExample: 'तुरंत श्रेणी चुनें:',
      quickOptions: {
        phone: 'फ़ोन नंबर जांचें',
        upi: 'UPI आईडी जांचें',
        url: 'वेबसाइट लिंक जांचें',
        email: 'ईमेल पता जांचें',
        crypto: 'क्रिप्टो वॉलेट जांचें',
      },
      inputErrorEmpty: 'कृपया जांच करने के लिए फ़ोन नंबर, UPI आईडी, वेबसाइट लिंक, ईमेल या वॉलेट पता दर्ज करें।',
    },
    howItWorks: {
      title: 'यह कैसे काम करता है',
      subtitle: 'तीन आसान चरणों में सुरक्षा जानकारी प्राप्त करें।',
      steps: [
        {
          title: 'चरण 1: संदिग्ध जानकारी दर्ज करें',
          desc: 'किसी अनजान व्यक्ति द्वारा भेजा गया फ़ोन नंबर, UPI आईडी, लिंक या ईमेल यहां डालें।',
        },
        {
          title: 'चरण 2: हमारा सिस्टम उपलब्ध जानकारी जांचता है',
          desc: 'हम ज्ञात धोखाधड़ी संकेतों, नागरिक रिपोर्ट और उपलब्ध सुरक्षा डेटा से मिलान करते हैं।',
        },
        {
          title: 'चरण 3: परिणाम समझें और सही कदम उठाएं',
          desc: 'आसान भाषा में जोखिम, चेतावनी संकेत और अपने पैसे बचाने के उपाय देखें।',
        },
      ],
    },
    awareness: {
      title: 'ऑनलाइन धोखाधड़ी से बचने के आसान उपाय',
      subtitle: 'ये छोटी सावधानियां ज़्यादातर ऑनलाइन ठगी को पहले ही रोक देती हैं।',
      ctaLearning: 'साइबर सुरक्षा लर्निंग सेंटर देखें',
      ctaReport: 'संदिग्ध स्कैम की रिपोर्ट करें',
      ctaNetwork: 'देखें स्कैम पैटर्न कैसे जुड़ते हैं',
      tips: [
        {
          title: 'OTP या UPI PIN कभी साझा न करें',
          desc: 'कोई भी असली बैंक, कूरियर या पुलिस अधिकारी आपसे मदद या पैसे भेजने के लिए OTP/PIN नहीं मांगता।',
        },
        {
          title: 'जल्दबाज़ी वाले लिंक पर क्लिक न करें',
          desc: '"आज खाता बंद होगा" या "इनाम जीतें" वाले मैसेज अक्सर नकली वेबसाइटों पर ले जाते हैं।',
        },
        {
          title: 'पैसे पाने के लिए PIN की ज़रूरत नहीं',
          desc: 'UPI पर पैसे प्राप्त करने के लिए कभी भी PIN डालने या QR कोड स्कैन करने की ज़रूरत नहीं होती।',
        },
        {
          title: 'सीधे आधिकारिक नंबर पर कॉल करके जांचें',
          desc: 'यदि कोई बैंक या मुसीबत में दोस्त होने का दावा करे, तो पहले उनके असली नंबर पर कॉल करके पुष्टि करें।',
        },
      ],
    },
    scamCheck: {
      title: 'ScamCheck AI',
      subtitle:
        'फ़ोन नंबर, UPI आईडी, वेबसाइट, ईमेल या क्रिप्टो वॉलेट में धोखाधड़ी के संकेतों की सरल भाषा में जांच करें।',
      typeLabel: 'आप क्या जांचना चाहते हैं?',
      autoOption: 'स्वयं पहचानें (Auto)',
      inputLabel: 'फ़ोन नंबर, UPI आईडी, लिंक, ईमेल या वॉलेट दर्ज करें',
      submitBtn: 'अभी जांचें',
      checkingBtn: 'सुरक्षा संकेतों की जांच हो रही है...',
      sampleTitle: 'डेमो उदाहरण आज़माएं:',
      resultSectionA: 'A. जांच परिणाम (Check Result)',
      resultSectionB: 'B. विश्लेषण (Analysis)',
      resultSectionC: 'C. सुरक्षा सलाह (Safety Recommendations)',
      resultSectionD: 'D. संदिग्ध गतिविधि रिपोर्ट करें',
      whatWasChecked: 'क्या जांचा गया',
      whatWasFound: 'क्या जानकारी मिली',
      verifiedStatus: 'सत्यापित शिकायतों की स्थिति',
      communityReports: 'प्राप्त सामुदायिक रिपोर्ट (असत्यापित)',
      suspiciousIndicators: 'मिले हुए संदिग्ध संकेत',
      unavailableInfo: 'कौन-सी जानकारी उपलब्ध नहीं है',
      noIndicators: 'इस टेक्स्ट या प्रारूप में कोई स्वचालित तकनीकी चेतावनी संकेत नहीं मिला।',
      reportCta: 'सुरक्षित रूप से रिपोर्ट दर्ज करें',
      seeNetworkBtn: 'जुड़े हुए पैटर्न का आसान नक्शा देखें',
      fairnessNotice:
        'निष्पक्षता एवं गोपनीयता सूचना: चेतावनी संकेत केवल सावधानी के लिए हैं और किसी व्यक्ति को स्वतः दोषी नहीं ठहराते।',
    },
    reportPage: {
      title: 'संदिग्ध स्कैम की सुरक्षित रिपोर्ट करें',
      subtitle:
        'नकली कॉल, UPI ठगी, फ़िशिंग लिंक या किसी भी ऑनलाइन धोखाधड़ी की जानकारी साझा करें। आपकी निजी जानकारी गुप्त रखी जाती है।',
      categoryLabel: 'संदिग्ध गतिविधि का प्रकार',
      identifierLabel: 'संदिग्ध फ़ोन, UPI आईडी, वेबसाइट या ईमेल (वैकल्पिक)',
      identifierPlaceholder: 'उदा. +91 98XXXXXX, name@upi, या https://...',
      descriptionLabel: 'क्या हुआ था? (सरल विवरण)',
      descriptionPlaceholder:
        'बताएं कि कॉलर या मैसेज ने आपसे क्या करने को कहा। कृपया अपना पासवर्ड, PIN या कार्ड नंबर यहाँ न लिखें।',
      dateLabel: 'घटना की तारीख',
      amountLabel: 'अनुमानित नुकसान राशि (यदि पैसे गए हों)',
      amountPlaceholder: 'उदा. ₹5,000 (या पैसे न गए हों तो ₹0)',
      evidenceLabel: 'वैकल्पिक सबूत अपलोड करें (स्क्रीनशॉट / रसीद / PDF, अधिकतम 2 MB)',
      evidenceHint: 'स्वीकृत: PNG, JPG, WebP, PDF या TXT। केवल समीक्षा के लिए निजी रूप से सुरक्षित।',
      contactLabel: 'वैकल्पिक संपर्क (ईमेल या फ़ोन — पूरी तरह गोपनीय)',
      contactPlaceholder: 'वैकल्पिक: केवल संपर्क के लिए, सार्वजनिक रूप से नहीं दिखेगा',
      privacyTitle: 'गोपनीयता और निष्पक्षता का वादा',
      privacyText:
        'आपकी संपर्क जानकारी और फ़ाइलें पूरी तरह सुरक्षित रखी जाती हैं और कभी सार्वजनिक नहीं की जातीं। नागरिक रिपोर्ट किसी व्यक्ति पर स्वतः सार्वजनिक आरोप नहीं बनतीं।',
      submitBtn: 'रिपोर्ट सुरक्षित जमा करें',
      submittingBtn: 'रिपोर्ट जमा हो रही है...',
      successTitle: 'धन्यवाद — आपकी रिपोर्ट सुरक्षित रूप से दर्ज हो गई है',
      refLabel: 'आपका रिपोर्ट संदर्भ नंबर (Reference Number)',
      reportAnother: 'एक और रिपोर्ट दर्ज करें',
      lookupTitle: 'पुरानी रिपोर्ट की स्थिति जांचें',
      lookupPlaceholder: 'संदर्भ नंबर दर्ज करें (जैसे CG-RPT-2026-...)',
      lookupBtn: 'स्थिति देखें',
      categories: [
        { id: 'upi_scam', label: 'UPI पेमेंट धोखाधड़ी' },
        { id: 'fake_call', label: 'नकली कॉल / पहचान चोरी' },
        { id: 'phishing_website', label: 'नकली वेबसाइट (फ़िशिंग)' },
        { id: 'social_media_fraud', label: 'सोशल मीडिया धोखाधड़ी' },
        { id: 'investment_scam', label: 'निवेश / ट्रेडिंग धोखाधड़ी' },
        { id: 'job_scam', label: 'नकली नौकरी / टास्क ऑफर' },
        { id: 'identity_theft', label: 'पहचान की चोरी' },
        { id: 'online_harassment', label: 'ऑनलाइन धमकी / उत्पीड़न' },
      ],
    },
    learningPage: {
      title: 'साइबर सुरक्षा लर्निंग सेंटर',
      subtitle:
        'छात्रों, माता-पिता और वरिष्ठ नागरिकों के लिए आसान गाइड और छोटे क्विज़ ताकि ऑनलाइन ठगी तुरंत पकड़ी जा सके।',
      exampleLabel: 'सामान्य धोखाधड़ी का उदाहरण',
      redFlagsLabel: 'सावधान करने वाले संकेत',
      safeHabitsLabel: 'सही और सुरक्षित कदम',
      quizTitle: 'सुरक्षा ज्ञान क्विज़',
      quizSubtitle: '6 रोज़मर्रा की स्थितियों के साथ अपनी समझ परखें।',
      checkAnswer: 'उत्तर जांचें',
      nextQuestion: 'अगला प्रश्न',
      restartQuiz: 'क्विज़ फिर से खेलें',
      scoreLabel: 'आपका स्कोर',
    },
    assistantPage: {
      title: 'Ask CrimeGraph AI (AI से पूछें)',
      subtitle:
        'सरल हिंदी या अंग्रेज़ी में अपना सवाल पूछें और शांत, कदम-दर-कदम व्यावहारिक सलाह पाएं।',
      disclaimer:
        'केवल मार्गदर्शन: CrimeGraph AI एक जन सुरक्षा सहायक है, यह पुलिस, बैंक अधिकारी या कानूनी सलाहकार नहीं है।',
      inputPlaceholder: 'अपना सवाल लिखें (जैसे: कोई मुझसे OTP मांग रहा है, क्या करूं?)...',
      sendBtn: 'पूछें',
      thinking: 'सरल सलाह तैयार की जा रही है...',
      suggestedTitle: 'आम सवाल (क्लिक करें)',
      emergencyBannerTitle: 'क्या अभी-अभी पैसे कट गए हैं या कोई धमकी दे रहा है?',
      emergencyBannerBody:
        'तुरंत अपने बैंक के आधिकारिक धोखाधड़ी नंबर पर कॉल करें और राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।',
      suggestions: [
        'कोई मुझसे मेरा OTP मांग रहा है। मुझे क्या करना चाहिए?',
        'मैंने गलती से एक संदिग्ध UPI आईडी पर पैसे भेज दिए।',
        'नकली वेबसाइट की पहचान कैसे करें?',
        'कोई मुझे ऑनलाइन धमकी दे रहा है।',
        'साइबर क्राइम की शिकायत कैसे दर्ज करें?',
        'मैं अपने माता-पिता को ऑनलाइन स्कैम से कैसे बचाऊं?',
      ],
    },
    networkView: {
      title: 'आसान स्कैम पैटर्न कनेक्शन',
      subtitle:
        'आसान भाषा में देखें कि कैसे नकली कॉल, UPI हैंडल और फर्जी लिंक आपस में जुड़े होते हैं (निजी जानकारी छिपी हुई है)।',
      whatDoesThisMean: 'इसका क्या मतलब है?',
      legendTitle: 'रंग पहचान गाइड',
      legendWarning: 'चेतावनी संकेत (डेमो/रिपोर्ट)',
      legendCaution: 'अतिरिक्त जांच ज़रूरी',
      legendNeutral: 'व्यवहार / पैटर्न समूह',
      expandDetails: 'आसान शब्दों में विवरण देखने के लिए किसी भी कार्ड पर क्लिक करें।',
      privacyGuard: 'गोपनीयता सुरक्षित: यहाँ केवल छुपाए गए या डेमो संकेतक दिखाए जाते हैं।',
      advancedCta: 'अधिकृत जांचकर्ता हैं? एडवांस्ड जांच पोर्टल खोलें',
    },
    aboutPage: {
      title: 'CrimeGraph AI – जन सुरक्षा संस्करण के बारे में',
      subtitle:
        'आम नागरिकों के लिए बनाया गया ताकि बिना किसी तकनीकी ज्ञान के संदिग्ध नंबर, लिंक और UPI की जांच हो सके।',
      missionTitle: 'हमारा जन सुरक्षा उद्देश्य',
      missionText:
        'ऑनलाइन ठगी अक्सर घबराहट और जल्दबाज़ी का फायदा उठाकर की जाती है। CrimeGraph AI जटिल सुरक्षा विश्लेषण को सरल भाषा में बदलता है ताकि हर छात्र, अभिभावक और वरिष्ठ नागरिक कुछ ही सेकंड में सही फैसला ले सके।',
      fairnessTitle: 'भरोसा, पारदर्शिता और गोपनीयता के सिद्धांत',
      fairnessPoints: [
        'कोई बनावटी दावा नहीं: जब बाहरी बैंक या टेलीकॉम डेटाबेस उपलब्ध नहीं होते, तो सिस्टम स्पष्ट बताता है कि क्या जांचा गया और क्या उपलब्ध नहीं है।',
        'निष्पक्षता: किसी एक असत्यापित रिपोर्ट या नंबर के आधार पर किसी व्यक्ति को दोषी घोषित नहीं किया जाता।',
        'गोपनीयता सबसे पहले: रिपोर्ट करने वाले की निजी जानकारी और फ़ाइलें कभी सार्वजनिक नहीं होतीं।',
        'व्यावहारिक मदद: हर परिणाम के साथ आसान बचाव के तरीके और आधिकारिक हेल्पलाइन नंबर दिए जाते हैं।',
      ],
      helplineTitle: 'आधिकारिक आपातकालीन हेल्पलाइन',
      helplineText:
        'यदि पैसे कट गए हैं या धमकी मिल रही है, तो तुरंत बैंक के धोखाधड़ी नंबर पर कॉल करें, भारत में 1930 डायल करें या cybercrime.gov.in पर जाएं।',
      advancedTitle: 'क्या आप तकनीकी जांच प्रणाली ढूंढ रहे हैं?',
      advancedText:
        'अधिकृत टीम के लिए CrimeGraph AI के पुराने नेटवर्क ग्राफ और केस जांच टूल्स अलग सुरक्षित "Advanced Investigation" पोर्टल में रखे गए हैं।',
      openAdvancedBtn: 'एडवांस्ड जांच पोर्टल खोलें',
    },
    footer: {
      emergency: 'आपातकालीन साइबर सहायता (भारत): 1930 डायल करें या cybercrime.gov.in पर जाएं।',
      privacy: 'CrimeGraph AI – जन सुरक्षा संस्करण • पारदर्शी डेमो एवं जागरूकता मोड',
      rights: 'जागरूक रहें। भरोसा करने से पहले जांचें। सुरक्षित रहें।',
    },
  },
};
