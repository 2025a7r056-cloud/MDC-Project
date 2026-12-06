import { NextRequest, NextResponse } from 'next/server';
import { Language } from '@/types/publicSafety';

interface GuidanceResult {
  answer: string;
  steps: string[];
  emergencyNote?: string;
}

function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

function getKnowledgeBaseGuidance(prompt: string, lang: Language): GuidanceResult {
  const q = prompt.toLowerCase();
  const isHindi = lang === 'hi' || containsDevanagari(prompt);

  // 1. OTP / PIN request
  if (q.includes('otp') || q.includes('pin') || q.includes('cvv') || q.includes('ओटीपी') || q.includes('पिन')) {
    return isHindi
      ? {
          answer:
            'तुरंत रुक जाएं और किसी को भी OTP, ATM PIN या UPI PIN न बताएं। कोई भी असली बैंक, पुलिस या कूरियर अधिकारी आपसे OTP नहीं मांगता।',
          steps: [
            'फ़ोन कॉल तुरंत काट दें या चैट बंद कर दें।',
            'यदि आपने गलती से OTP बता दिया है, तो तुरंत अपने बैंक के आधिकारिक नंबर पर कॉल करके खाता/कार्ड अस्थायी रूप से ब्लॉक कराएं।',
            'अपने नेट-बैंकिंग और ईमेल का पासवर्ड बदलें।',
            'यदि पैसे कट गए हैं, तो तुरंत 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।',
          ],
          emergencyNote: 'याद रखें: पैसे प्राप्त करने के लिए कभी भी OTP या PIN की ज़रूरत नहीं होती।',
        }
      : {
          answer:
            'Stop immediately and do NOT share your OTP, ATM PIN, CVV, or UPI PIN. No real bank, courier, or government official ever needs your OTP.',
          steps: [
            'Hang up the call or stop replying to the message right away.',
            'If you already shared an OTP, call your bank’s official customer care number immediately to freeze your card or account.',
            'Change your banking and email passwords from your official app.',
            'If money was taken, call National Cyber Crime Helpline 1930 (India) or report at cybercrime.gov.in immediately.',
          ],
          emergencyNote: 'Important: You never need to share an OTP or enter a PIN to receive money or avoid a block.',
        };
  }

  // 2. Accidental UPI transfer / money lost
  if (
    q.includes('upi') ||
    q.includes('transfer') ||
    q.includes('sent money') ||
    q.includes('lost money') ||
    q.includes('पैसे भेज') ||
    q.includes('गलती से') ||
    q.includes('यूपीआई')
  ) {
    return isHindi
      ? {
          answer:
            'शांत रहें और तुरंत कदम उठाएं। शुरुआती 1-2 घंटे बहुत महत्वपूर्ण होते हैं ताकि बैंक संदिग्ध खाते में रकम को फ्रीज़ कर सके।',
          steps: [
            'सबसे पहले राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें (भारत में) या अपने देश की साइबर हेल्पलाइन पर संपर्क करें।',
            'अपने बैंक के आधिकारिक फ्रॉड नंबर या ब्रांच में जाकर Transaction ID (UTR नंबर) के साथ विवाद (Dispute) दर्ज कराएं।',
            'cybercrime.gov.in पर ऑनलाइन शिकायत दर्ज करें और पेमेंट का स्क्रीनशॉट व तारीख संभाल कर रखें।',
            'किसी अनजान "पैसे वापस दिलाने वाले एजेंट" को फीस न दें — वह दूसरी ठगी हो सकती है।',
          ],
          emergencyNote: 'तुरंत कार्रवाई करें: 1930 डायल करें और अपने बैंक को UTR नंबर दें।',
        }
      : {
          answer:
            'Stay calm and act right away. Quick reporting within the first couple of hours gives your bank the best chance to freeze the money before it is withdrawn.',
          steps: [
            'Call your bank’s official fraud helpline immediately and share the UPI Transaction / UTR reference number.',
            'Call 1930 (India National Cyber Crime Helpline) or file a report at cybercrime.gov.in (or your local cyber fraud portal).',
            'Take screenshots of the UPI receipt, chat messages, and phone number as evidence.',
            'Never pay anyone on social media claiming to be a "recovery agent" — that is a common second scam.',
          ],
          emergencyNote: 'Act immediately: Dial 1930 and contact your bank through the number on your bank card or official app.',
        };
  }

  // 3. Fake website / phishing link
  if (
    q.includes('website') ||
    q.includes('link') ||
    q.includes('url') ||
    q.includes('phishing') ||
    q.includes('वेबसाइट') ||
    q.includes('लिंक') ||
    q.includes('नकली')
  ) {
    return isHindi
      ? {
          answer:
            'नकली वेबसाइटें अक्सर असली बैंक या कंपनी जैसी दिखती हैं, लेकिन उनके वेब पते (URL) में थोड़ा सा अंतर होता है।',
          steps: [
            'लिंक की स्पेलिंग ध्यान से देखें — नकली साइटों में "-kyc", "-bonus", "-verify" या ".xyz" जैसे शब्द जुड़े होते हैं।',
            'जांचें कि पता "https://" से शुरू होता है या असुरक्षित "http://" से।',
            'SMS या WhatsApp पर आए लिंक पर क्लिक करने के बजाय हमेशा खुद ब्राउज़र में आधिकारिक वेबसाइट टाइप करें।',
            'संदेह होने पर ऊपर दिए गए ScamCheck AI टूल में लिंक को पेस्ट करके जांचें।',
          ],
        }
      : {
          answer:
            'Fake websites often copy real logos and colors, but their web address usually gives them away.',
          steps: [
            'Look closely at the exact domain name before the first "/" for spelling tricks or extra words like "-kyc", "-verify", or "-reward".',
            'Notice unusual endings (.xyz, .top) or unencrypted "http://" instead of "https://".',
            'Do not click links in unexpected SMS or WhatsApp messages — type the official company website yourself or use the official app.',
            'You can paste any suspicious link into ScamCheck AI here to inspect warning signs first.',
          ],
        };
  }

  // 4. Online threats / blackmail / harassment
  if (
    q.includes('threat') ||
    q.includes('blackmail') ||
    q.includes('harass') ||
    q.includes('police') ||
    q.includes('arrest') ||
    q.includes('धमकी') ||
    q.includes('ब्लैकमेल') ||
    q.includes('डिजिटल अरेस्ट')
  ) {
    return isHindi
      ? {
          answer:
            'यदि कोई आपको ऑनलाइन धमकी दे रहा है या "डिजिटल अरेस्ट" के नाम पर पैसे मांग रहा है, तो घबराएं नहीं और पैसे बिल्कुल न भेजें। असली पुलिस कभी वीडियो कॉल पर गिरफ्तारी या पैसे की मांग नहीं करती।',
          steps: [
            'वीडियो कॉल या चैट तुरंत बंद करें और धमकी देने वाले को ब्लॉक करें।',
            'पैसे देने पर ब्लैकमेल बंद नहीं होता — अक्सर मांग बढ़ती जाती है।',
            'चैट, प्रोफ़ाइल लिंक और कॉल रिकॉर्ड के स्क्रीनशॉट सुरक्षित रखें।',
            'तुरंत 1930, नज़दीकी पुलिस स्टेशन या cybercrime.gov.in पर शिकायत दर्ज करें। यदि शारीरिक खतरा लगे तो 112 डायल करें।',
          ],
          emergencyNote: 'आपातकालीन मदद: पुलिस आपातकाल 112 या साइबर अपराध हेल्पलाइन 1930 पर संपर्क करें।',
        }
      : {
          answer:
            'Do NOT panic and do NOT pay money to someone threatening you or claiming you are under "digital arrest". Real police and courts never demand payments or keep you trapped on video calls.',
          steps: [
            'End the call or chat immediately and stop replying.',
            'Do not pay blackmail demands — paying usually leads to more demands.',
            'Save screenshots of messages, caller numbers, and usernames as evidence.',
            'Report immediately at cybercrime.gov.in, call 1930, or contact your local police (dial 112 / 911 if you feel physically unsafe).',
          ],
          emergencyNote: 'If you are in immediate danger, contact local emergency services (112 / 911) or cyber helpline 1930 right away.',
        };
  }

  // 5. How to report cybercrime
  if (q.includes('report') || q.includes('complaint') || q.includes('cybercrime') || q.includes('शिकायत') || q.includes('रिपोर्ट')) {
    return isHindi
      ? {
          answer:
            'आप सरकारी पोर्टल पर ऑनलाइन या फ़ोन के ज़रिए आसानी से साइबर अपराध की शिकायत दर्ज कर सकते हैं।',
          steps: [
            'वित्तीय धोखाधड़ी के लिए तुरंत राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें।',
            'आधिकारिक वेबसाइट https://cybercrime.gov.in पर जाकर "Report Other Cyber Crime" या "Financial Fraud" चुनें।',
            'अपने बैंक को तुरंत कॉल करके ट्रांज़ैक्शन विवाद (Dispute) दर्ज कराएं।',
            'तैयार रखें: ट्रांज़ैक्शन आईडी, तारीख-समय, कॉलर नंबर/UPI आईडी और स्क्रीनशॉट।',
          ],
        }
      : {
          answer:
            'You can report online scams safely through official government channels and your bank:',
          steps: [
            'In India: Call 1930 as fast as possible for financial fraud, or submit an official complaint at https://cybercrime.gov.in.',
            'Outside India: Contact your bank’s fraud team and your national portal (such as ReportFraud.ftc.gov in the US or Action Fraud in the UK).',
            'Keep screenshots, transaction IDs (UTR), phone numbers, and dates ready.',
            'You can also log a community pattern report on our "Report a Scam" page to help raise public awareness.',
          ],
        };
  }

  // 6. Protecting parents / elderly / family
  if (
    q.includes('parent') ||
    q.includes('mother') ||
    q.includes('father') ||
    q.includes('senior') ||
    q.includes('family') ||
    q.includes('माता') ||
    q.includes('पिता') ||
    q.includes('बुजुर्ग')
  ) {
    return isHindi
      ? {
          answer:
            'अपने माता-पिता और परिवार को बचाने का सबसे अच्छा तरीका बिना डराए कुछ आसान नियम तय करना है।',
          steps: [
            'एक "परिवार नियम" बनाएं: कोई भी कॉल अगर तुरंत पैसे, OTP या डर की बात करे, तो फ़ोन काटकर पहले आपसे बात करें।',
            'फ़ोन में केवल आधिकारिक बैंक और पुलिस हेल्पलाइन नंबर सेव कर दें।',
            'WhatsApp, Gmail और बैंक ऐप्स में टू-स्टेप वेरिफिकेशन (2FA) चालू कर दें।',
            'अज्ञात स्रोतों से ऐप (APK) डाउनलोड करने की अनुमति बंद रखें।',
          ],
        }
      : {
          answer:
            'The best way to protect parents and seniors is putting simple, calm habits in place so panic calls cannot rush them:',
          steps: [
            'Create a "Pause & Call Family First" rule: if any caller threatens bank closure, arrest, or urgent fees, hang up and call you first.',
            'Remind them regularly: no bank or government office ever asks for an OTP or UPI PIN on phone or video call.',
            'Enable Two-Step Verification (2FA) on WhatsApp, Gmail, and social media, and keep unknown APK installs turned off.',
            'Bookmark official bank apps and save official customer care numbers clearly on their phone.',
          ],
        };
  }

  // Default helpful guidance
  return isHindi
    ? {
        answer:
          'मैं आपकी ऑनलाइन सुरक्षा में मदद करने के लिए यहाँ हूँ। किसी अनजान कॉल, लिंक, नौकरी प्रस्ताव या पेमेंट अनुरोध पर संदेह हो, तो पहले रुककर जांच करना सबसे सुरक्षित कदम है।',
        steps: [
          'किसी को भी OTP, UPI PIN, पासवर्ड या आधार/कार्ड की गोपनीय जानकारी न दें।',
          'संदिग्ध नंबर, लिंक या UPI आईडी को हमारे ScamCheck AI में डालकर जांचें।',
          'आधिकारिक कंपनी या बैंक के असली नंबर पर खुद कॉल करके पुष्टि करें।',
          'यदि पैसे गए हों, तो तुरंत 1930 और अपने बैंक को सूचित करें।',
        ],
      }
    : {
        answer:
          'I am here to help you stay safe online. Whenever a call, message, job offer, or payment request feels urgent or unusual, pausing before acting protects you best.',
        steps: [
          'Never share OTPs, UPI PINs, passwords, or CVV numbers with anyone.',
          'Check suspicious phone numbers, UPI IDs, links, or emails using ScamCheck AI.',
          'Verify independently by calling the official number printed on your bank card or official website.',
          'If money was lost, call your bank and dial 1930 (or report at cybercrime.gov.in) right away.',
        ],
      };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const lang: Language = body?.language === 'hi' ? 'hi' : 'en';

    if (!prompt) {
      return NextResponse.json(
        { ok: false, error: 'Please write a question first.' },
        { status: 400 }
      );
    }

    const effectiveLang: Language = lang === 'hi' || containsDevanagari(prompt) ? 'hi' : 'en';

    // Use live OpenAI model only if explicitly configured; otherwise use transparent built-in safety KB
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      try {
        const sysPrompt =
          effectiveLang === 'hi'
            ? 'You are CrimeGraph AI, a friendly, calm public safety assistant. Reply in simple, easy-to-understand Hindi. Give practical step-by-step advice. Do NOT pretend to be police, government, or a lawyer. Keep responses concise and safe.'
            : 'You are CrimeGraph AI, a friendly, calm public safety assistant helping ordinary citizens stay safe from online scams. Reply in simple, clear English without technical jargon. Give practical step-by-step guidance. Do NOT pretend to be police, government authorities, or legal counsel.';

        const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: sysPrompt },
              { role: 'user', content: prompt.slice(0, 800) },
            ],
            temperature: 0.3,
            max_tokens: 350,
          }),
        });

        if (upstream.ok) {
          const json = await upstream.json();
          const text = json?.choices?.[0]?.message?.content?.trim();
          if (text) {
            return NextResponse.json({
              ok: true,
              answer: text,
              steps: [],
              officialLinks: [
                {
                  label: effectiveLang === 'hi' ? 'हेल्पलाइन 1930 (वित्तीय धोखाधड़ी)' : 'Call 1930 (Cyber Financial Helpline)',
                  url: 'tel:1930',
                },
                {
                  label: effectiveLang === 'hi' ? 'cybercrime.gov.in (आधिकारिक पोर्टल)' : 'cybercrime.gov.in (Official Portal)',
                  url: 'https://cybercrime.gov.in/',
                },
                {
                  label: effectiveLang === 'hi' ? 'संचार साथी चक्षु पोर्टल' : 'Sanchar Saathi Chakshu Portal',
                  url: 'https://sancharsaathi.gov.in/sfc/',
                },
              ],
              disclaimer:
                effectiveLang === 'hi'
                  ? 'यह केवल जन सुरक्षा मार्गदर्शन है — CrimeGraph AI कोई पुलिस जांच या कानूनी सलाह नहीं है।'
                  : 'Educational public safety advice only — CrimeGraph AI is not police, bank authority, or an official investigation.',
              source: 'ai_model',
              timestamp: new Date().toISOString(),
            });
          }
        }
      } catch {
        // Fall through smoothly to built-in safety guidance
      }
    }

    const kb = getKnowledgeBaseGuidance(prompt, effectiveLang);
    return NextResponse.json({
      ok: true,
      answer: kb.answer,
      steps: kb.steps,
      officialLinks: [
        {
          label: effectiveLang === 'hi' ? 'हेल्पलाइन 1930 (तुरंत कॉल करें)' : 'Helpline 1930 (Financial Fraud)',
          url: 'tel:1930',
        },
        {
          label: effectiveLang === 'hi' ? 'cybercrime.gov.in (आधिकारिक रिपोर्ट)' : 'cybercrime.gov.in (Official Reporting)',
          url: 'https://cybercrime.gov.in/',
        },
        {
          label: effectiveLang === 'hi' ? 'चक्षु पोर्टल (नकली कॉल/SMS रिपोर्ट)' : 'Sanchar Saathi Chakshu (Fraud Calls/SMS)',
          url: 'https://sancharsaathi.gov.in/sfc/',
        },
      ],
      emergencyNote: kb.emergencyNote,
      disclaimer:
        effectiveLang === 'hi'
          ? 'यह केवल जन सुरक्षा मार्गदर्शन है — CrimeGraph AI कोई पुलिस जांच या कानूनी सलाह नहीं है।'
          : 'Educational public safety advice only — CrimeGraph AI is not police, bank authority, or an official investigation.',
      source: 'safety_knowledge_base',
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to answer right now. Please try again.' },
      { status: 500 }
    );
  }
}
