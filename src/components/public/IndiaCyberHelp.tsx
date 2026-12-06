'use client';

import React, { useState } from 'react';
import {
  PhoneCall,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  FileText,
  Landmark,
  Clock,
  Camera,
  AlertTriangle,
} from 'lucide-react';
import { Language } from '@/types/publicSafety';

interface IndiaCyberHelpProps {
  language: Language;
}

export const IndiaCyberHelp: React.FC<IndiaCyberHelpProps> = ({ language }) => {
  const isHi = language === 'hi';
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const responseSteps = isHi
    ? [
        {
          title: '1. तुरंत 1930 पर कॉल करें (गोल्डन आवर नियम)',
          desc: 'वित्तीय धोखाधड़ी होने के पहले 1 से 2 घंटे सबसे अहम होते हैं। 1930 पर कॉल करने से पुलिस/बैंक संदिग्ध खाते में पैसे को फ्रीज़ (Lien Mark) करने की कोशिश कर सकते हैं।',
        },
        {
          title: '2. तुरंत अपने बैंक या पेमेंट ऐप को सूचित करें',
          desc: 'अपने बैंक के आधिकारिक कस्टमर केयर (कार्ड के पीछे छपे नंबर) पर कॉल करके डेबिट/क्रेडिट कार्ड, नेट-बैंकिंग या UPI तुरंत ब्लॉक कराएं।',
        },
        {
          title: '3. सभी सबूत (Transaction ID, SMS, स्क्रीनशॉट) सुरक्षित रखें',
          desc: 'पैसे कटने का UTR / UPI रेफ़रेंस नंबर, कॉलर नंबर, नकली वेबसाइट लिंक और WhatsApp/SMS चैट के स्क्रीनशॉट तुरंत सेव करें — इन्हें डिलीट न करें।',
        },
        {
          title: '4. cybercrime.gov.in पर आधिकारिक शिकायत दर्ज करें',
          desc: 'राष्ट्रीय साइबर अपराध पोर्टल पर जाकर "Report Other Cyber Crime" या "Financial Fraud" चुनें और प्राप्त रसीद (Acknowledgement Number) संभाल कर रखें।',
        },
        {
          title: '5. नकली कॉल/SMS की रिपोर्ट "चक्षु" पोर्टल पर करें',
          desc: 'यदि आपने पैसे नहीं गंवाए लेकिन संदिग्ध कॉल/मैसेज आया, तो भारत सरकार के Sanchar Saathi Chakshu पोर्टल पर नंबर रिपोर्ट करें।',
        },
      ]
    : [
        {
          title: '1. Dial 1930 Immediately (The Golden Hour)',
          desc: 'Reporting within the first 1–2 hours gives India’s I4C / CFCFRMS system the best chance to put a hold (lien) on stolen funds before scammers withdraw them.',
        },
        {
          title: '2. Contact Your Bank or Payment App Right Away',
          desc: 'Call the official fraud helpline printed on the back of your bank card or open your official bank/UPI app (GPay, PhonePe, Paytm) to freeze compromised cards or raise a dispute.',
        },
        {
          title: '3. Preserve Every Evidence Item Immediately',
          desc: 'Save your 12-digit UPI UTR / Bank Transaction ID, exact date & time, scammer phone number/UPI ID, phishing link, and full chat/SMS screenshots. Do not delete messages.',
        },
        {
          title: '4. File Official Complaint at cybercrime.gov.in',
          desc: 'Submit your formal report at India’s National Cyber Crime Reporting Portal and keep the Acknowledgement Number safely for your bank & nearest police station.',
        },
        {
          title: '5. Report Fraud Calls/SMS on DoT Chakshu',
          desc: 'Even if you did not lose money, report suspicious calls, SMS, or WhatsApp messages on Sanchar Saathi Chakshu to help block scam numbers nationwide.',
        },
      ];

  const evidenceChecklist = isHi
    ? [
        '12-अंकों का UPI UTR नंबर या बैंक ट्रांज़ैक्शन रेफ़रेंस नंबर',
        'भुगतान रसीद का स्क्रीनशॉट (जिसमें प्राप्तकर्ता UPI/खाता, समय और राशि दिखे)',
        'स्कैमर का फ़ोन नंबर, कॉल लॉग और कॉल की अवधि',
        'संदिग्ध SMS, ईमेल या वेबसाइट URL का पूरा स्क्रीनशॉट',
      ]
    : [
        '12-digit UPI UTR number or Bank Transaction Reference ID',
        'Payment receipt screenshot showing amount, date/time, and recipient UPI ID/account',
        'Caller phone number, call logs, and scammer WhatsApp/Telegram profile screenshots',
        'Full SMS text, email sender address, and phishing website URL',
      ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 animate-fade-up">
      {/* Hero Emergency Banner */}
      <div className="bg-[#0F294A] text-white rounded-3xl p-6 sm:p-10 shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/20 border border-red-400/40 text-red-200 text-xs font-bold">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {isHi
                ? 'भारत राष्ट्रीय साइबर वित्तीय सहायता'
                : 'India Cyber Financial Fraud Emergency Response'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isHi ? 'पैसे कट गए या ऑनलाइन धोखाधड़ी हुई?' : 'Lost Money or Targeted by an Online Scam in India?'}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {isHi
              ? 'तुरंत 1930 पर कॉल करें और आधिकारिक सरकारी पोर्टल cybercrime.gov.in पर शिकायत दर्ज करें। जितनी जल्दी रिपोर्ट करेंगे, पैसे बचने की संभावना उतनी अधिक होगी।'
              : 'Act calmly and fast. Calling 1930 immediately and reporting on cybercrime.gov.in can help freeze stolen money before it leaves the banking system.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full lg:w-auto shrink-0">
          <a
            href="tel:1930"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-red-600 hover:bg-red-500 text-white text-lg font-extrabold shadow-md transition"
          >
            <PhoneCall className="w-5 h-5" />
            <span>{isHi ? 'अभी 1930 डायल करें' : 'Call 1930 Now'}</span>
          </a>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-teal-500 hover:bg-teal-400 text-[#0F294A] text-sm font-bold transition"
          >
            <span>cybercrime.gov.in</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Official Indian Portals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-[#0F294A]" />
          </div>
          <h2 className="text-lg font-bold text-[#0F294A]">
            {isHi ? 'राष्ट्रीय साइबर अपराध पोर्टल (I4C)' : 'National Cyber Crime Portal (I4C)'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isHi
              ? 'ऑनलाइन शिकायत दर्ज करने और "Report & Check Suspect" टूल से संदिग्ध नंबर/UPI जांचने के लिए आधिकारिक वेबसाइट।'
              : 'Official Government of India portal to file cybercrime complaints and manually search the I4C Suspect Repository ("Check Suspect").'}
          </p>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800"
          >
            <span>Open cybercrime.gov.in</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center">
            <PhoneCall className="w-6 h-6 text-teal-700" />
          </div>
          <h2 className="text-lg font-bold text-[#0F294A]">
            {isHi ? 'संचार साथी – चक्षु (DoT)' : 'Sanchar Saathi – Chakshu (DoT)'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isHi
              ? 'नकली बैंक कॉल, डिजिटल अरेस्ट धमकी, नकली SMS और WhatsApp स्कैम संदेशों की सीधे दूरसंचार विभाग को रिपोर्ट करें।'
              : 'Official Department of Telecommunications portal to report suspected fraud calls, SMS, or WhatsApp scams.'}
          </p>
          <a
            href="https://sancharsaathi.gov.in/sfc/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800"
          >
            <span>Open sancharsaathi.gov.in</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center">
            <Landmark className="w-6 h-6 text-orange-700" />
          </div>
          <h2 className="text-lg font-bold text-[#0F294A]">
            {isHi ? 'तुरंत बैंक / UPI ऐप सहायता' : 'Bank & UPI App Emergency Action'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isHi
              ? 'हमेशा बैंक कार्ड के पीछे छपे आधिकारिक नंबर पर कॉल करें। कभी भी Google सर्च से कस्टमर केयर नंबर न ढूंढें।'
              : 'Call ONLY the official customer care number printed on your ATM card, passbook, or official RBI/bank website — never trust random Google search numbers.'}
          </p>
          <a
            href="https://sachet.rbi.org.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800"
          >
            <span>RBI Sachet Portal</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Step-by-Step Interactive Fraud Response Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <FileText className="w-6 h-6 text-[#0F294A]" />
            <div>
              <h2 className="text-xl font-bold text-[#0F294A]">
                {isHi ? 'धोखाधड़ी होने पर 5 ज़रूरी कदम (चेकलिस्ट)' : '5-Step Emergency Fraud Response Checklist'}
              </h2>
              <p className="text-xs text-slate-500">
                {isHi ? 'प्रगति ट्रैक करने के लिए पूरा होने पर टिक करें।' : 'Tap any step as you complete it.'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {responseSteps.map((step, idx) => {
              const done = Boolean(checkedSteps[idx]);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition flex items-start gap-3.5 cursor-pointer ${
                    done
                      ? 'bg-green-50 border-green-300'
                      : 'bg-slate-50 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <CheckCircle2
                    className={`w-6 h-6 shrink-0 mt-0.5 ${
                      done ? 'text-green-600' : 'text-slate-300'
                    }`}
                  />
                  <div>
                    <div className={`text-sm sm:text-base font-bold ${done ? 'text-green-950 line-through' : 'text-[#0F294A]'}`}>
                      {step.title}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preserve Evidence Guide */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Camera className="w-6 h-6 text-teal-600" />
              <h2 className="text-lg font-bold text-[#0F294A]">
                {isHi ? 'सबूत कैसे सुरक्षित रखें' : 'What Evidence to Preserve'}
              </h2>
            </div>

            <ul className="space-y-3">
              {evidenceChecklist.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <p className="text-xs text-orange-950 leading-relaxed">
              {isHi
                ? 'सावधान: सोशल मीडिया या कॉल पर पैसे वापस दिलाने का वादा करने वाले अनजान "रिकवरी एजेंट" को कभी फीस न दें।'
                : 'Warning: Never pay any stranger on WhatsApp or social media claiming to be a "cyber recovery agent". Official 1930 / police help is free.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
