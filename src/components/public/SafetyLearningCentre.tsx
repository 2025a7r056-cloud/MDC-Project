'use client';

import React, { useState } from 'react';
import {
  PhoneOff,
  Link2Off,
  QrCode,
  ShieldCheck,
  Briefcase,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Award,
  RotateCcw,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { Language } from '@/types/publicSafety';
import { LEARNING_TOPICS, SAFETY_QUIZ } from '@/data/scamSafetyData';
import { TRANSLATIONS } from '@/lib/i18n';

interface SafetyLearningCentreProps {
  language: Language;
}

export const SafetyLearningCentre: React.FC<SafetyLearningCentreProps> = ({ language }) => {
  const t = TRANSLATIONS[language];

  // Interactive Quiz State
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkedAnswer, setCheckedAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const topicIcon = (id: string) => {
    switch (id) {
      case 'fake-calls':
        return PhoneOff;
      case 'phishing-links':
        return Link2Off;
      case 'upi-fraud':
        return QrCode;
      case 'social-media':
        return ShieldCheck;
      case 'fake-jobs':
        return Briefcase;
      default:
        return TrendingDown;
    }
  };

  const currentQuestion = SAFETY_QUIZ[questionIndex];

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    setCheckedAnswer(true);
    if (selectedOption === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (questionIndex + 1 >= SAFETY_QUIZ.length) {
      setQuizCompleted(true);
    } else {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setCheckedAnswer(false);
    }
  };

  const handleRestartQuiz = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setCheckedAnswer(false);
    setScore(0);
    setQuizCompleted(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 animate-fade-up">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold mb-4">
          <BookOpen className="w-4 h-4" />
          <span>{language === 'hi' ? 'आसान सुरक्षा गाइड' : 'Everyday Cyber Safety Guides'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
          {t.learningPage.title}
        </h1>
        <p className="text-base text-slate-600 mt-3">{t.learningPage.subtitle}</p>
      </div>

      {/* 6 Educational Topic Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {LEARNING_TOPICS.map((topic) => {
          const Icon = topicIcon(topic.id);
          const redFlags = language === 'hi' ? topic.redFlagsHi : topic.redFlagsEn;
          const safeHabits = language === 'hi' ? topic.safeHabitsHi : topic.safeHabitsEn;

          return (
            <div
              key={topic.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-5 hover:shadow-md transition"
            >
              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-[#0F294A]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0F294A]">
                      {language === 'hi' ? topic.titleHi : topic.titleEn}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      {language === 'hi' ? topic.shortDescHi : topic.shortDescEn}
                    </p>
                  </div>
                </div>

                {/* Common Scam Example */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold uppercase text-slate-500">
                    {t.learningPage.exampleLabel}
                  </div>
                  <p className="text-sm text-slate-800 italic mt-1">
                    {language === 'hi' ? topic.exampleScamHi : topic.exampleScamEn}
                  </p>
                </div>

                {/* Red Flags */}
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-red-800 mb-2">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    <span>{t.learningPage.redFlagsLabel}</span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {redFlags.map((flag, i) => (
                      <li key={i}>{flag}</li>
                    ))}
                  </ul>
                </div>

                {/* Safe Habits */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-green-800 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span>{t.learningPage.safeHabitsLabel}</span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-slate-800 font-medium list-disc pl-5">
                    {safeHabits.map((habit, i) => (
                      <li key={i}>{habit}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Quiz Section */}
      <section className="bg-white rounded-3xl border-2 border-blue-200 shadow-sm p-6 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-teal-700" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#0F294A]">{t.learningPage.quizTitle}</h2>
              <p className="text-sm text-slate-600">{t.learningPage.quizSubtitle}</p>
            </div>
          </div>

          {!quizCompleted && (
            <div className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-slate-100 text-[#0F294A] self-start sm:self-center">
              {language === 'hi'
                ? `प्रश्न ${questionIndex + 1} / ${SAFETY_QUIZ.length}`
                : `Question ${questionIndex + 1} of ${SAFETY_QUIZ.length}`}
            </div>
          )}
        </div>

        {quizCompleted ? (
          <div className="text-center py-6 space-y-4 animate-fade-up">
            <Award className="w-14 h-14 text-teal-600 mx-auto" />
            <h3 className="text-2xl font-extrabold text-[#0F294A]">
              {t.learningPage.scoreLabel}: {score} / {SAFETY_QUIZ.length}
            </h3>
            <p className="text-base text-slate-600 max-w-lg mx-auto">
              {score >= 5
                ? language === 'hi'
                  ? 'शाबाश! आप सामान्य ऑनलाइन घोटालों को पहचानने में बहुत जागरूक हैं। इस जानकारी को अपने परिवार के साथ भी साझा करें।'
                  : 'Great job! You have strong instincts for spotting common online scams. Share these tips with your family too.'
                : language === 'hi'
                ? 'अच्छा प्रयास! ऊपर दिए गए गाइड एक बार फिर पढ़ें और सुरक्षित आदतों का अभ्यास करें।'
                : 'Good effort! Review the guides above anytime to keep your family protected from common scams.'}
            </p>
            <button
              type="button"
              onClick={handleRestartQuiz}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] text-white font-bold text-sm transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.learningPage.restartQuiz}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <h3 className="text-lg font-bold text-[#0F294A]">
              {language === 'hi' ? currentQuestion.questionHi : currentQuestion.questionEn}
            </h3>

            <div className="space-y-3">
              {(language === 'hi' ? currentQuestion.optionsHi : currentQuestion.optionsEn).map(
                (opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;

                  let btnClass =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:bg-blue-50/70';
                  if (checkedAnswer) {
                    if (isCorrect) {
                      btnClass = 'bg-green-50 border-green-400 text-green-950 font-semibold';
                    } else if (isSelected && !isCorrect) {
                      btnClass = 'bg-red-50 border-red-400 text-red-950';
                    }
                  } else if (isSelected) {
                    btnClass = 'bg-blue-50 border-[#0F294A] text-[#0F294A] font-semibold';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checkedAnswer}
                      onClick={() => setSelectedOption(idx)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border-2 text-sm sm:text-base transition cursor-pointer ${btnClass}`}
                    >
                      {opt}
                    </button>
                  );
                }
              )}
            </div>

            {checkedAnswer && (
              <div
                className={`p-4 rounded-2xl border text-sm font-medium ${
                  selectedOption === currentQuestion.correctIndex
                    ? 'bg-green-50 border-green-300 text-green-900'
                    : 'bg-orange-50 border-orange-300 text-orange-950'
                }`}
              >
                {language === 'hi'
                  ? currentQuestion.explanationHi
                  : currentQuestion.explanationEn}
              </div>
            )}

            <div className="flex justify-end pt-2">
              {!checkedAnswer ? (
                <button
                  type="button"
                  disabled={selectedOption === null}
                  onClick={handleCheckAnswer}
                  className="px-6 py-3 rounded-xl bg-[#0F294A] hover:bg-[#173D6E] disabled:opacity-50 text-white font-bold text-sm transition cursor-pointer"
                >
                  {t.learningPage.checkAnswer}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition cursor-pointer"
                >
                  <span>{t.learningPage.nextQuestion}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
