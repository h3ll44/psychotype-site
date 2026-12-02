import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Telegram WebApp type
declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        MainButton: {
          text: string;
          show: () => void;
          hide: () => void;
          onClick: (fn: () => void) => void;
          offClick: (fn: () => void) => void;
          setParams: (params: { text?: string; color?: string; text_color?: string; is_active?: boolean; is_visible?: boolean }) => void;
        };
        BackButton: {
          show: () => void;
          hide: () => void;
          onClick: (fn: () => void) => void;
          offClick: (fn: () => void) => void;
        };
        themeParams: {
          bg_color?: string;
          text_color?: string;
          hint_color?: string;
          button_color?: string;
          button_text_color?: string;
        };
        colorScheme: 'light' | 'dark';
      };
    };
  }
}

// Types
type Screen = 'welcome' | 'info' | 'test' | 'results' | 'course';

interface Question {
  id: number;
  text: string;
  type: number;
}

// Data
const questions: Question[] = [
  { id: 1, text: 'Я ощущаю ответственность за всё, что происходит вокруг меня, и хочу, чтобы всё было правильно', type: 1 },
  { id: 2, text: 'Я стремлюсь быть полезным другим и иногда жертвую своими желаниями ради их благополучия', type: 2 },
  { id: 3, text: 'Мне важно, чтобы окружающие видели мои достижения и признавали мои успехи', type: 3 },
  { id: 4, text: 'Другие не способны понять мои глубокие чувства и переживания', type: 4 },
  { id: 5, text: 'Я люблю разбираться в информации, анализировать и углубляться в знания', type: 5 },
  { id: 6, text: 'Меня часто беспокоит будущее, и я стараюсь заранее предугадать возможные проблемы', type: 6 },
  { id: 7, text: 'Я легко загораюсь новыми идеями и люблю пробовать что-то новое, чтобы не скучать', type: 7 },
  { id: 8, text: 'Я уверен, что мир держится на сильных людях, и не боюсь отстаивать свою позицию', type: 8 },
  { id: 9, text: 'Я не люблю конфликты, для меня важно сохранить комфорт, спокойствие и гармонию во всём', type: 9 },
  { id: 10, text: 'Я чувствую раздражение, когда люди не соблюдают правила и не стремятся к порядку', type: 1 },
  { id: 11, text: 'Мне важно, чтобы окружающие чувствовали мою заботу, я часто предугадываю их желания', type: 2 },
  { id: 12, text: 'Я ориентирован на успех и результат, мне важно быть лучшим в том, что я делаю', type: 3 },
  { id: 13, text: 'Моя жизнь — это череда сильных чувств, и я воспринимаю всё глубже, чем другие', type: 4 },
  { id: 14, text: 'Мне комфортно в уединении, и я предпочитаю оценивать, стоит ли включения в ситуацию моих сил', type: 5 },
  { id: 15, text: 'Мне важно чувствовать стабильность и безопасность, иначе я начинаю тревожиться', type: 6 },
  { id: 16, text: 'Я всегда нахожу, чем себя занять, не люблю однообразие в жизни', type: 7 },
  { id: 17, text: 'Если кто-то ведёт себя несправедливо или неправильно, я готов открыто сказать ему об этом', type: 8 },
  { id: 18, text: 'Я часто стараюсь избегать конфликтов, потому что хочу, чтобы все жили в мире и согласии', type: 9 },
  { id: 19, text: 'Меня расстраивает, когда что-то сделано неидеально, я стремлюсь это исправить', type: 1 },
  { id: 20, text: 'Мне бывает трудно сказать «нет», потому что я не хочу разочаровывать людей', type: 2 },
  { id: 21, text: 'Когда я достигаю успеха, я чувствую себя ценным и значимым', type: 3 },
  { id: 22, text: 'Я часто ощущаю себя уникальным и необычным, но боюсь, что меня не поймут', type: 4 },
  { id: 23, text: 'Мне важна компетентность, и я стараюсь глубоко разбираться в темах, которые меня интересуют', type: 5 },
  { id: 24, text: 'Я часто анализирую риски и составляю запасные планы действий, чтобы избежать неприятных ситуаций', type: 6 },
  { id: 25, text: 'Мне нравится жить ярко, пробовать новое и не зацикливаться на негативе', type: 7 },
  { id: 26, text: 'Я чувствую, что, если я не буду проявлять силу, мир может меня задавить', type: 8 },
  { id: 27, text: 'Иногда мне проще согласиться с другими, чем вступать в спор, потому что я ценю спокойствие', type: 9 },
];

const typeNames: Record<number, string> = {
  1: 'Реформатор',
  2: 'Помощник',
  3: 'Достиженец',
  4: 'Индивидуалист',
  5: 'Исследователь',
  6: 'Скептик',
  7: 'Энтузиаст',
  8: 'Лидер',
  9: 'Медиатор',
};

const typeDescriptions: Record<number, string> = {
  1: 'Вы стремитесь к совершенству и справедливости. У вас сильное внутреннее чувство правильного и неправильного. Вы ответственны, надёжны и хотите улучшить мир вокруг себя.',
  2: 'Вы щедры, заботливы и ориентированы на людей. Вам важно быть нужным и любимым. Вы интуитивно чувствуете потребности других и стремитесь помочь.',
  3: 'Вы ориентированы на успех и достижения. Вы адаптивны, энергичны и стремитесь быть лучшим. Вам важно признание и эффективность.',
  4: 'Вы чувствительны, глубины и стремитесь к аутентичности. Вы осознаёте свою уникальность и ищете смысл. Вас привлекает красота и выразительность.',
  5: 'Вы наблюдательны, аналитичны и цените знания. Вам нужно время для уединения и размышлений. Вы стремитесь понять мир через изучение.',
  6: 'Вы надёжны, преданы и внимательны к рискам. Вы цените безопасность и стабильность. Вы способны предвидеть проблемы и готовиться к ним.',
  7: 'Вы энтузиастичны, спонтанны и полны идей. Вы стремитесь к новому опыту и избегаете боли. Вы оптимистичны и вдохновляете других.',
  8: 'Вы уверены в себе, решительны и защищаете слабых. Вы не боитесь конфронтации и стремитесь контролировать свою жизнь. Вы сильны и прямолинейны.',
  9: 'Вы мирны, принимаете других и стремитесь к гармонии. Вы избегаете конфликтов и цените спокойствие. Вы умеете видеть разные точки зрения.',
};

const typeEmojis: Record<number, string> = {
  1: '⚖️',
  2: '💛',
  3: '🏆',
  4: '🎭',
  5: '🔍',
  6: '🛡️',
  7: '✨',
  8: '🦁',
  9: '☮️',
};

// Utility: calculate results
function calculateResults(answers: Record<number, number>): { type: number; score: number }[] {
  const scores: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };

  questions.forEach(q => {
    if (answers[q.id] !== undefined) {
      scores[q.type] += answers[q.id];
    }
  });

  return Object.entries(scores)
    .map(([type, score]) => ({ type: Number(type), score }))
    .sort((a, b) => b.score - a.score);
}

// Animation variants
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
};

// ============ COMPONENTS ============

function EnneagramSymbol() {
  return (
    <div className="relative w-28 h-28 mx-auto mb-6">
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Outer circle */}
        <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(201,168,76,0.4)" strokeWidth="1.5" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(201,168,76,0.2)" strokeWidth="0.8" />

        {/* Inner triangle (3-6-9) */}
        <polygon
          points="50,14 81,68 19,68"
          fill="none"
          stroke="rgba(201,168,76,0.5)"
          strokeWidth="1"
        />

        {/* Inner hexad */}
        <polygon
          points="50,82 25,30 75,30 50,82 30,60 70,60"
          fill="none"
          stroke="rgba(201,168,76,0.3)"
          strokeWidth="0.8"
        />

        {/* 9 points */}
        {[0,1,2,3,4,5,6,7,8].map(i => {
          const angle = (i * 40 - 90) * Math.PI / 180;
          const x = 50 + 46 * Math.cos(angle);
          const y = 50 + 46 * Math.sin(angle);
          return (
            <circle key={i} cx={x} cy={y} r="3" fill="rgba(201,168,76,0.7)" />
          );
        })}
      </svg>
    </div>
  );
}

function Header() {
  return (
    <div className="text-center pt-6 pb-2">
      <div className="text-xs font-medium tracking-[0.3em] uppercase text-gold-400 mb-1">
        Университет
      </div>
      <h1 className="font-serif text-2xl font-semibold gold-text tracking-wide">
        СИМУРГ
      </h1>
    </div>
  );
}

function WelcomeScreen({ onNext }: { onNext: () => void }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen flex flex-col items-center justify-center px-6 py-8"
    >
      <EnneagramSymbol />

      <div className="text-center mb-8">
        <p className="text-xs font-medium tracking-[0.3em] uppercase text-gold-400 mb-3">
          Университет Симург
        </p>
        <h2 className="font-serif text-3xl md:text-4xl font-semibold text-white mb-4 leading-tight">
          Тест
        </h2>
        <p className="font-serif text-xl md:text-2xl text-simurg-100 italic leading-relaxed">
          «Первый шаг<br />к определению<br />своего эннеатипа»
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 mb-8 max-w-sm w-full">
        <p className="text-simurg-200 text-sm leading-relaxed text-center">
          Эннеаграмма — глубокая система типологии личности, описывающая 9 основных типов людей.
        </p>
      </div>

      <button
        onClick={onNext}
        className="w-full max-w-sm py-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-simurg-900 font-semibold text-base shadow-lg shadow-gold-500/20 active:scale-[0.98] transition-transform"
      >
        Начать тест
      </button>

      <p className="text-simurg-300 text-xs mt-6 text-center max-w-xs">
        Все материалы являются собственностью Открытого университета «Симург»
      </p>
    </motion.div>
  );
}

function InfoScreen({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen flex flex-col px-5 py-6"
    >
      <Header />

      <div className="flex-1 overflow-y-auto mt-4 pb-4">
        <h2 className="font-serif text-xl font-semibold text-white mb-4 text-center">
          О тесте
        </h2>

        <div className="space-y-4 text-sm text-simurg-200 leading-relaxed">
          <p>
            <span className="text-gold-400 font-medium">Эннеаграмма</span> — это глубокая и комплексная система типологии личности, описывающая 9 основных типов людей и их поведенческие стратегии.
          </p>
          <p>
            Она помогает лучше понять себя: свои эмоции, мотивы, страхи, предубеждения, а также сильные стороны, дары и таланты.
          </p>
          <p>
            Определение своего эннеатипа — это долгая практическая работа по наблюдению за собой. Но первый шаг навстречу к себе настоящему вы можете сделать уже сегодня.
          </p>

          <div className="glass-card rounded-xl p-4 mt-6">
            <p className="text-simurg-100 font-medium mb-3 text-center">
              Ваша задача — оценить каждое утверждение по шкале:
            </p>
            <div className="grid grid-cols-5 gap-1 text-center text-xs">
              {[
                { n: '1', label: 'Совсем не про меня' },
                { n: '2', label: 'Скорее не про меня' },
                { n: '3', label: 'Иногда про меня' },
                { n: '4', label: 'Часто про меня' },
                { n: '5', label: 'Точно про меня' },
              ].map(item => (
                <div key={item.n} className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-simurg-700 flex items-center justify-center text-gold-400 font-bold mb-1">
                    {item.n}
                  </div>
                  <span className="text-simurg-300 leading-tight">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-simurg-300 text-xs italic text-center mt-4">
            27 утверждений • ~5 минут
          </p>
        </div>
      </div>

      <button
        onClick={onNext}
        className="w-full py-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-simurg-900 font-semibold text-base shadow-lg shadow-gold-500/20 active:scale-[0.98] transition-transform mt-4"
      >
        Перейти к вопросам
      </button>
    </motion.div>
  );
}

function TestScreen({
  answers,
  setAnswers,
  onFinish
}: {
  answers: Record<number, number>;
  setAnswers: (a: Record<number, number>) => void;
  onFinish: () => void;
}) {
  const [currentQ, setCurrentQ] = useState(0);
  const question = questions[currentQ];
  const progress = ((currentQ + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  const handleRate = (value: number) => {
    const newAnswers = { ...answers, [question.id]: value };
    setAnswers(newAnswers);

    if (currentQ < questions.length - 1) {
      setTimeout(() => setCurrentQ(currentQ + 1), 200);
    }
  };

  const handlePrev = () => {
    if (currentQ > 0) setCurrentQ(currentQ - 1);
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) setCurrentQ(currentQ + 1);
  };

  const canFinish = answeredCount === questions.length;

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen flex flex-col px-5 py-4"
    >
      <Header />

      {/* Progress */}
      <div className="mt-4 mb-2">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-simurg-300">
            Вопрос {currentQ + 1} из {questions.length}
          </span>
          <span className="text-xs text-gold-400">
            {answeredCount}/{questions.length}
          </span>
        </div>
        <div className="w-full h-1.5 bg-simurg-800 rounded-full overflow-hidden">
          <div
            className="progress-bar h-full rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={question.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="glass-card rounded-2xl p-6 mb-6"
          >
            <div className="flex items-start gap-3">
              <span className="text-gold-400 font-serif text-2xl font-bold shrink-0">
                {question.id}.
              </span>
              <p className="text-white text-base leading-relaxed">
                {question.text}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Rating buttons */}
        <div className="flex justify-between gap-2 mb-6">
          {[1, 2, 3, 4, 5].map(value => {
            const isSelected = answers[question.id] === value;
            return (
              <button
                key={value}
                onClick={() => handleRate(value)}
                className={`rating-btn flex-1 py-3 rounded-xl text-center font-semibold transition-all ${
                  isSelected
                    ? 'bg-gradient-to-b from-gold-500 to-gold-400 text-simurg-900 shadow-lg shadow-gold-500/30 scale-105'
                    : 'bg-simurg-800/80 text-simurg-200 border border-simurg-600/30'
                }`}
              >
                <div className="text-lg">{value}</div>
              </button>
            );
          })}
        </div>

        {/* Rating labels */}
        <div className="flex justify-between gap-2 px-1 mb-4">
          <span className="text-[10px] text-simurg-400 text-center flex-1">Совсем не про меня</span>
          <span className="text-[10px] text-simurg-400 text-center flex-1">Точно про меня</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3 mt-auto pt-4">
        <button
          onClick={handlePrev}
          disabled={currentQ === 0}
          className="flex-1 py-3 rounded-xl bg-simurg-800/60 text-simurg-200 font-medium border border-simurg-600/20 disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
        >
          ← Назад
        </button>

        {currentQ < questions.length - 1 ? (
          <button
            onClick={handleNext}
            className="flex-1 py-3 rounded-xl bg-simurg-700 text-white font-medium active:scale-[0.98] transition-all"
          >
            Далее →
          </button>
        ) : (
          <button
            onClick={onFinish}
            disabled={!canFinish}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-simurg-900 font-semibold disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
          >
            Результаты
          </button>
        )}
      </div>
    </motion.div>
  );
}

function ResultsScreen({
  answers,
  onBack,
  onCourse
}: {
  answers: Record<number, number>;
  onBack: () => void;
  onCourse: () => void;
}) {
  const results = calculateResults(answers);
  const topType = results[0];
  const maxScore = topType.score;
  const possibleMax = 15; // 3 questions × 5 max

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen flex flex-col px-5 py-6"
    >
      <Header />

      <div className="flex-1 overflow-y-auto mt-4 pb-4">
        <h2 className="font-serif text-xl font-semibold text-white mb-2 text-center">
          Ваши результаты
        </h2>
        <p className="text-simurg-300 text-xs text-center mb-6">
          Сумма баллов по каждому типу
        </p>

        {/* Top result */}
        <div className="glass-card rounded-2xl p-5 mb-5 text-center animate-scale-in">
          <div className="text-3xl mb-2">{typeEmojis[topType.type]}</div>
          <p className="text-simurg-300 text-xs uppercase tracking-wider mb-1">
            Ваш возможный тип
          </p>
          <h3 className="font-serif text-2xl font-bold gold-text mb-2">
            {topType.type}. {typeNames[topType.type]}
          </h3>
          <p className="text-simurg-200 text-sm leading-relaxed">
            {typeDescriptions[topType.type]}
          </p>
          <div className="mt-3 text-xs text-simurg-400">
            Баллы: {topType.score} из {possibleMax}
          </div>
        </div>

        {/* All results */}
        <div className="space-y-2 mb-6">
          {results.map((r, idx) => (
            <div
              key={r.type}
              className="flex items-center gap-3 glass-card rounded-xl px-4 py-3"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <span className="text-lg">{typeEmojis[r.type]}</span>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-white font-medium truncate">
                    {r.type}. {typeNames[r.type]}
                  </span>
                  <span className="text-xs text-simurg-300 ml-2">{r.score}/{possibleMax}</span>
                </div>
                <div className="w-full h-1.5 bg-simurg-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      idx === 0 ? 'bg-gradient-to-r from-gold-500 to-gold-400' : 'bg-simurg-500'
                    }`}
                    style={{ width: `${(r.score / possibleMax) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Questions for reflection */}
        <div className="glass-card rounded-xl p-4 mb-4">
          <h4 className="text-sm font-medium text-gold-400 mb-3">
            Вопросы для самонаблюдения:
          </h4>
          <ul className="space-y-2 text-xs text-simurg-200 leading-relaxed">
            <li>• Вы склонны больше фокусироваться на чувствах или на внешней реальности?</li>
            <li>• Что для вас важнее: комфорт или достижение целей?</li>
            <li>• Как вы относитесь к контролю ситуации?</li>
            <li>• Чего вы боитесь больше всего?</li>
            <li>• Как вы ведёте себя в конфликте?</li>
          </ul>
        </div>

        <p className="text-simurg-400 text-xs text-center italic mb-4">
          Важно: с помощью одного тестирования невозможно определить свой эннеатип. Этот тест — первый шаг к самопознанию.
        </p>
      </div>

      {/* Actions */}
      <div className="space-y-3 mt-auto pt-4">
        <button
          onClick={onCourse}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-simurg-900 font-semibold text-base shadow-lg shadow-gold-500/20 active:scale-[0.98] transition-transform"
        >
          Узнать больше об эннеаграмме
        </button>
        <button
          onClick={onBack}
          className="w-full py-3 rounded-xl bg-simurg-800/60 text-simurg-200 font-medium border border-simurg-600/20 active:scale-[0.98] transition-all"
        >
          Пройти тест заново
        </button>
      </div>
    </motion.div>
  );
}

function CourseScreen({ onBack }: { onBack: () => void }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen flex flex-col px-5 py-6"
    >
      <Header />

      <div className="flex-1 overflow-y-auto mt-4 pb-4">
        <h2 className="font-serif text-xl font-semibold text-white mb-4 text-center">
          Авторское обучение
        </h2>

        {/* Teacher card */}
        <div className="glass-card rounded-2xl p-5 mb-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-simurg-600 to-simurg-800 flex items-center justify-center border-2 border-gold-500/30">
              <span className="font-serif text-2xl gold-text font-bold">ВМ</span>
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-white">
                Вания Маркович
              </h3>
              <p className="text-xs text-simurg-300">
                Доктор психологии (PsyD)
              </p>
            </div>
          </div>
          <p className="text-sm text-simurg-200 leading-relaxed">
            Системный психолог, основатель Открытого университета «Симург». Более 20 лет помогает разобраться, что влияет на наши решения, почему мы по-разному реагируем на одни и те же события и как строим отношения с другими.
          </p>
        </div>

        {/* Course description */}
        <div className="glass-card rounded-xl p-4 mb-4">
          <h4 className="text-sm font-medium text-gold-400 mb-2">
            «Психология эннеаграммы»
          </h4>
          <p className="text-sm text-simurg-200 leading-relaxed mb-3">
            В течение нескольких месяцев вы будете изучать каждый эннеатип и инструменты внутренней работы.
          </p>
          <p className="text-sm text-simurg-200 leading-relaxed">
            В «Симурге» эннеаграмма — это возможность лучше узнать себя и человека рядом. Понять, что для каждого из вас важно, чего вы боитесь и почему порой так по-разному реагируете на одно и то же.
          </p>
        </div>

        {/* Benefits */}
        <div className="glass-card rounded-xl p-4 mb-4">
          <h4 className="text-sm font-medium text-gold-400 mb-3">
            Преимущества предзаписи:
          </h4>
          <ul className="space-y-2 text-sm text-simurg-200">
            <li className="flex items-start gap-2">
              <span className="text-gold-400 mt-0.5">✦</span>
              <span>Первыми узнаете о старте набора и выгодных условиях</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gold-400 mt-0.5">✦</span>
              <span>Закрытые эфиры с Ванией только для участников предзаписи</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gold-400 mt-0.5">✦</span>
              <span>Доступ к Telegram-каналу с активностями и мероприятиями</span>
            </li>
          </ul>
        </div>

        {/* CTA */}
        <div className="text-center py-4">
          <div className="inline-block px-4 py-2 rounded-full bg-simurg-700/50 border border-gold-500/20 mb-4">
            <span className="text-xs text-gold-400 font-medium">
              Новый поток — ноябрь 2026
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3 mt-auto pt-4">
        <a
          href="https://forms.tally.so/r/wMZk0j"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-simurg-900 font-semibold text-base text-center shadow-lg shadow-gold-500/20 active:scale-[0.98] transition-transform"
        >
          Оставить заявку
        </a>
        <button
          onClick={onBack}
          className="w-full py-3 rounded-xl bg-simurg-800/60 text-simurg-200 font-medium border border-simurg-600/20 active:scale-[0.98] transition-all"
        >
          Назад к результатам
        </button>
      </div>

      <p className="text-simurg-400 text-[10px] text-center mt-4">
        Анкета предзаписи ни к чему не обязывает
      </p>
    </motion.div>
  );
}

// ============ MAIN APP ============

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [answers, setAnswers] = useState<Record<number, number>>({});

  // Telegram WebApp initialization
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
    }
  }, []);

  const handleFinishTest = () => {
    setScreen('results');
  };

  const handleRetake = () => {
    setAnswers({});
    setScreen('welcome');
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-simurg-600/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-gold-500/5 rounded-full blur-[80px]" />
        <div className="absolute top-1/2 right-0 w-[200px] h-[200px] bg-simurg-500/10 rounded-full blur-[60px]" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {screen === 'welcome' && (
            <WelcomeScreen
              key="welcome"
              onNext={() => setScreen('info')}
            />
          )}
          {screen === 'info' && (
            <InfoScreen
              key="info"
              onNext={() => setScreen('test')}
              onBack={() => setScreen('welcome')}
            />
          )}
          {screen === 'test' && (
            <TestScreen
              key="test"
              answers={answers}
              setAnswers={setAnswers}
              onFinish={handleFinishTest}
            />
          )}
          {screen === 'results' && (
            <ResultsScreen
              key="results"
              answers={answers}
              onBack={handleRetake}
              onCourse={() => setScreen('course')}
            />
          )}
          {screen === 'course' && (
            <CourseScreen
              key="course"
              onBack={() => setScreen('results')}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
