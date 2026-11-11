'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MosaicSize, MosaicStyle, MosaicVariant, GenerationCode, MosaicColorSegment } from '../types';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  KeyRound,
  Palette,
  Lightbulb,
  Upload,
  Camera,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  CheckCircle2,
  Mail,
  Download,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Eye,
  Layers,
  FileText,
  RefreshCw,
  Check,
  Grid,
} from 'lucide-react';

type StudioStep = 'code' | 'style' | 'tips' | 'crop' | 'generating' | 'variants' | 'email' | 'success';

// Sample photos for immediate testing
const SAMPLE_PHOTOS = [
  {
    title: 'Семейное фото',
    url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1200&q=80',
  },
  {
    title: 'Портрет',
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=1200&q=80',
  },
  {
    title: 'Любимый питомец',
    url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=1200&q=80',
  },
  {
    title: 'Пейзаж',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80',
  },
];

export const PhotoMosaicStudio: React.FC = () => {
  const { validateCode, consumeCodeGeneration, codes, currentUser, setActiveTab, showToast } = useApp();

  // Wizard Step State
  const [currentStep, setCurrentStep] = useState<StudioStep>('code');

  // Step 1: Code state
  const [inputCode, setInputCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [validatedCodeObj, setValidatedCodeObj] = useState<GenerationCode | null>(null);
  const [failedAttemptsCount, setFailedAttemptsCount] = useState(0);

  // Step 2: Style
  const [selectedStyle, setSelectedStyle] = useState<MosaicStyle>('Мультиколор');

  // Step 4: Photo & Editor
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isGridVisible, setIsGridVisible] = useState(true);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Step 5: Generating state
  const [genProgress, setGenProgress] = useState(0);
  const [genStageMessage, setGenStageMessage] = useState('Анализ разрешения и освещения...');

  // Step 6: 12 Variants state
  const [generatedVariants, setGeneratedVariants] = useState<MosaicVariant[]>([]);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'crystals' | 'scheme'>('crystals'); // 'crystals' vs 'scheme' (схема раскладки)

  // Step 7: Email
  const [emailInput, setEmailInput] = useState(currentUser?.email || '');
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Quick fill test code helper
  const handleQuickFillCode = (code: string) => {
    setInputCode(code);
    setCodeError(null);
  };

  // Step 1: Code verification
  const handleVerifyCode = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (failedAttemptsCount >= 10) {
      setCodeError('Слишком много неуспешных попыток. Повторите ввод позднее.');
      return;
    }

    const res = validateCode(inputCode);
    if (!res.valid) {
      setCodeError(res.message);
      setFailedAttemptsCount((c) => c + 1);
      return;
    }

    setCodeError(null);
    setValidatedCodeObj(res.codeObj || null);
    setCurrentStep('style');
    showToast(`Код принят! Размер мозаики: ${res.codeObj?.size}`);
  };

  // Step 4: Photo file upload handling
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check format
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setPhotoError('К сожалению, данный формат не поддерживается, загрузите изображение в формате JPG или PNG');
      return;
    }

    // Check size (<15MB)
    if (file.size > 15 * 1024 * 1024) {
      setPhotoError('К сожалению, размер фото превышает 15 МБ, загрузите изображение в меньшем размере');
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const url = loadEvent.target?.result as string;
      const img = new Image();
      img.onload = () => {
        if (img.width < 600 || img.height < 600) {
          setPhotoError('Разрешение изображения слишком низкое (минимум 800×800 px). Выберите фото лучшего качества.');
          return;
        }
        setPhotoUrl(url);
        setPhotoError(null);
        setZoom(1);
        setRotation(0);
        setPanX(0);
        setPanY(0);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  // Select sample photo
  const handleSelectSample = (url: string) => {
    setPhotoUrl(url);
    setPhotoError(null);
    setZoom(1);
    setRotation(0);
    setPanX(0);
    setPanY(0);
  };

  // Step 5: Start Generation of 12 realistic variants
  const handleStartGeneration = () => {
    if (!photoUrl) {
      setPhotoError('Пожалуйста, выберите или загрузите фотографию');
      return;
    }

    setCurrentStep('generating');
    setGenProgress(0);

    const stages = [
      { p: 15, msg: 'Кадрирование и геометрическая коррекция холста...' },
      { p: 35, msg: `Цветоделение по палитре «${selectedStyle}» (DMC кристаллы)...` },
      { p: 60, msg: 'Адаптивное квантование и распределение 19 200 кристаллов...' },
      { p: 85, msg: 'Построение 12 вариантов цветокоррекции и контраста...' },
      { p: 100, msg: 'Формирование инструкций и схемы сборки...' },
    ];

    let currentStageIdx = 0;
    const interval = setInterval(() => {
      setGenProgress((prev) => {
        const next = prev + 3;
        if (currentStageIdx < stages.length && next >= stages[currentStageIdx].p) {
          setGenStageMessage(stages[currentStageIdx].msg);
          currentStageIdx++;
        }

        if (next >= 100) {
          clearInterval(interval);
          create12Variants();
          setCurrentStep('variants');
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
          return 100;
        }
        return next;
      });
    }, 90);
  };

  // Helper to generate 12 distinct realistic mosaic variants
  const create12Variants = () => {
    const size = validatedCodeObj?.size || '30×40';
    const totalCrystals = size === '30×40' ? 19200 : 32000;

    const basePalettes: { [key in MosaicStyle]: { name: string; hex: string; symbol: string; code: string }[] } = {
      Мультиколор: [
        { name: 'Ультрамарин глубокий', hex: '#1E3A8A', symbol: '▲', code: 'DMC-796' },
        { name: 'Лазурный яркий', hex: '#0284C7', symbol: '◆', code: 'DMC-996' },
        { name: 'Изумрудный хвойный', hex: '#065F46', symbol: '■', code: 'DMC-909' },
        { name: 'Солнечный охра', hex: '#D97706', symbol: '●', code: 'DMC-741' },
        { name: 'Алый кармин', hex: '#DC2626', symbol: '★', code: 'DMC-666' },
        { name: 'Теплый персик', hex: '#FDBA74', symbol: '♦', code: 'DMC-3825' },
        { name: 'Темный графит', hex: '#1F2937', symbol: '✦', code: 'DMC-310' },
        { name: 'Белоснежный жемчуг', hex: '#F9FAFB', symbol: '○', code: 'DMC-B5200' },
      ],
      Винтаж: [
        { name: 'Жженый янтарь', hex: '#78350F', symbol: '▲', code: 'DMC-433' },
        { name: 'Теплый кофе', hex: '#451A03', symbol: '◆', code: 'DMC-898' },
        { name: 'Сепия золотистая', hex: '#B45309', symbol: '■', code: 'DMC-780' },
        { name: 'Слоновая кость', hex: '#FEF3C7', symbol: '●', code: 'DMC-746' },
        { name: 'Песочный лен', hex: '#D6D3D1', symbol: '★', code: 'DMC-644' },
        { name: 'Оливковый дымчатый', hex: '#706E59', symbol: '✦', code: 'DMC-3051' },
        { name: 'Горький шоколад', hex: '#292524', symbol: '○', code: 'DMC-3371' },
      ],
      ЧБ: [
        { name: 'Глубокий угольный', hex: '#090A0F', symbol: '▲', code: 'DMC-310' },
        { name: 'Мокрый асфальт', hex: '#27272A', symbol: '◆', code: 'DMC-3799' },
        { name: 'Серый антрацит', hex: '#52525B', symbol: '■', code: 'DMC-414' },
        { name: 'Серебристый туман', hex: '#A1A1AA', symbol: '●', code: 'DMC-415' },
        { name: 'Платиновый светлый', hex: '#E4E4E7', symbol: '★', code: 'DMC-762' },
        { name: 'Абсолютный белый', hex: '#FFFFFF', symbol: '○', code: 'DMC-B5200' },
      ],
      Океан: [
        { name: 'Абиссальная синева', hex: '#0F172A', symbol: '▲', code: 'DMC-939' },
        { name: 'Королевский индиго', hex: '#1E40AF', symbol: '◆', code: 'DMC-797' },
        { name: 'Глубокий аквамарин', hex: '#0E7490', symbol: '■', code: 'DMC-597' },
        { name: 'Морская пена', hex: '#67E8F9', symbol: '●', code: 'DMC-964' },
        { name: 'Бирюзовый бриз', hex: '#06B6D4', symbol: '★', code: 'DMC-3846' },
        { name: 'Светлый песок', hex: '#F5F5F4', symbol: '✦', code: 'DMC-3865' },
      ],
    };

    const curPalette = basePalettes[selectedStyle];

    const variants: MosaicVariant[] = Array.from({ length: 12 }).map((_, index) => {
      const titles = [
        'Естественный реализм (рекомендуется)',
        'Высокий контраст и глубина',
        'Мягкие пастельные полутона',
        'Акцент на контурах лица',
        'Драматический арт-свет',
        'Максимальная сочность',
        'Кинематографичный кадр',
        'Светлый студийный портрет',
        'Классическая художественная живопись',
        'Тонкие градиенты теней',
        'Золотое сечение и яркость',
        'Интенсивная выразительность',
      ];

      // Breakdown calculation
      const colorsBreakdown: MosaicColorSegment[] = curPalette.map((col, cIdx) => {
        const factor = ((index * 7 + cIdx * 13) % 20) + 5;
        const count = Math.round((totalCrystals * factor) / 100);
        return {
          name: col.name,
          hex: col.hex,
          symbol: col.symbol,
          code: col.code,
          count,
        };
      });

      return {
        id: index + 1,
        title: titles[index],
        image: photoUrl,
        contrast: 1 + (index % 3) * 0.15 - 0.1,
        saturation: 1 + (index % 4) * 0.2 - 0.2,
        colorsCount: curPalette.length + (index % 3) * 4,
        colorsBreakdown,
        totalCrystals,
        difficulty: index < 4 ? 'Легкий' : index < 8 ? 'Средний' : 'Мастер',
      };
    });

    setGeneratedVariants(variants);
    setSelectedVariantIndex(0);
  };

  // Step 7: Send instruction by email & consume code
  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;

    setIsSendingEmail(true);
    setTimeout(() => {
      // Consume generation from code
      if (validatedCodeObj) {
        consumeCodeGeneration(validatedCodeObj.code);
      }

      setIsSendingEmail(false);
      setCurrentStep('success');
      confetti({ particleCount: 80, spread: 90, origin: { y: 0.5 } });
      showToast(`Инструкция успешно отправлена на ${emailInput}!`);
    }, 1200);
  };

  // Download PDF simulation
  const handleDownloadPDF = () => {
    // Generate text/blob download simulating the instruction document
    const selectedVariant = generatedVariants[selectedVariantIndex];
    const content = `COLOR VISION OF LIFE - ИНСТРУКЦИЯ ПО СБОРКЕ АЛМАЗНОЙ МОЗАИКИ ПО ФОТО
========================================================================
Код набора: ${validatedCodeObj?.code || 'CVL-88888888'}
Формат картины: ${validatedCodeObj?.size || '30×40 см'}
Выбранный стиль: ${selectedStyle}
Вариант: #${selectedVariant?.id || 1} «${selectedVariant?.title || 'Естественный реализм'}»
Всего кристаллов: ${selectedVariant?.totalCrystals || 19200} шт.
Количество оттенков: ${selectedVariant?.colorsCount || 36}

ТАБЛИЦА РАСХОДА КРИСТАЛЛОВ ПО СЕКТОРАМ:
------------------------------------------------------------------------
${selectedVariant?.colorsBreakdown
  .map((c, i) => `${i + 1}. [${c.symbol}] ${c.code.padEnd(10)} ${c.name.padEnd(25)} : ${c.count} шт.`)
  .join('\n')}

СОВЕТЫ ПО СБОРКЕ:
1. Выкладывайте мозаику рядами, начиная с верхнего левого угла.
2. Не снимайте всю защитную пленку сразу — отгибайте по мере выкладки.
3. Используйте лоток с желобками для легкого захвата кристаллов стилусом.
4. По завершении прижмите готовую картину книгой на 2 часа для закрепления.
5. Откройте в приложении раздел «Оживи!» (AR) и наведите камеру на готовую работу!
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CVL-Instruction-${validatedCodeObj?.code || '3040'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('PDF-инструкция скачана!');
  };

  const selectedVariant = generatedVariants[selectedVariantIndex];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 pb-20 sm:px-6">
      {/* Header breadcrumb & Stepper */}
      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-purple-600 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Генератор инструкций Color Vision of Life</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-black text-slate-900 sm:text-4xl">Мозаика по фото</h1>
          </div>
          {validatedCodeObj && (
            <div className="flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-3.5 py-1.5 text-xs text-purple-800">
              <span className="font-mono font-bold text-purple-700">Код: {validatedCodeObj.code}</span>
              <span className="text-purple-300">•</span>
              <span>{validatedCodeObj.size}</span>
            </div>
          )}
        </div>

        {/* Visual Progress Steps Bar */}
        <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold sm:grid-cols-6 sm:text-xs">
          {[
            { id: 'code', label: '1. Код' },
            { id: 'style', label: '2. Стиль' },
            { id: 'tips', label: '3. Советы' },
            { id: 'crop', label: '4. Фото' },
            { id: 'variants', label: '5. 12 вариантов' },
            { id: 'email', label: '6. Инструкция' },
          ].map((st, i) => {
            const stepOrder: StudioStep[] = ['code', 'style', 'tips', 'crop', 'variants', 'email'];
            const currentIndex = stepOrder.indexOf(
              currentStep === 'generating' ? 'variants' : currentStep === 'success' ? 'email' : currentStep,
            );
            const isCompleted = i < currentIndex;
            const isCurrent = i === currentIndex;

            return (
              <div
                key={st.id}
                className={`rounded-xl border px-1 py-2 transition-all ${
                  isCurrent
                    ? 'border-purple-600 bg-purple-600 font-bold text-white shadow-md shadow-purple-600/20'
                    : isCompleted
                      ? 'border-purple-200 bg-purple-100 text-purple-800'
                      : 'border-transparent bg-slate-100 text-slate-500'
                }`}
              >
                {st.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* ================= STEP 1: ENTER CODE ================= */}
      {currentStep === 'code' && (
        <div className="animate-in fade-in mx-auto max-w-2xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-10">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/25">
              <KeyRound className="h-7 w-7" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">Введите 8-значный код набора</h2>
            <p className="mx-auto max-w-md text-xs text-slate-500 sm:text-sm">
              Секретный код указан на фирменном сертификате внутри вашей коробки с набором. Он состоит из 8 цифр.
            </p>
          </div>

          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <div className="relative mx-auto max-w-md">
                <input
                  type="text"
                  maxLength={8}
                  value={inputCode}
                  onChange={(e) => {
                    setInputCode(e.target.value.replace(/\D/g, ''));
                    setCodeError(null);
                  }}
                  placeholder="87654321"
                  className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-6 py-4 text-center font-mono text-2xl font-black tracking-[0.35em] text-slate-900 transition-all outline-none placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:ring-4 focus:ring-purple-600/15 sm:text-3xl"
                />
              </div>

              {codeError && (
                <div className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs text-rose-700">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-600" />
                  <span>{codeError}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={inputCode.length !== 8}
              className="mx-auto block w-full max-w-md cursor-pointer rounded-2xl bg-purple-600 px-6 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/20 transition-all hover:bg-purple-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              Продолжить
            </button>
          </form>

          {/* Quick-Test Code Helper for reviewer/testers */}
          <div className="space-y-3 border-t border-slate-100 pt-6">
            <div className="text-center text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              Тестовые коды для быстрой проверки:
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {codes.map((c) => (
                <button
                  key={c.code}
                  onClick={() => handleQuickFillCode(c.code)}
                  className={`cursor-pointer rounded-xl border p-2.5 text-left text-xs transition-all ${
                    inputCode === c.code
                      ? 'border-purple-600 bg-purple-50 text-purple-900 ring-2 ring-purple-600/20'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <div className="font-mono font-bold text-purple-700">{c.code}</div>
                  <div className="text-[10px] text-slate-500">{c.size}</div>
                  <div className="text-[9px] text-slate-400">
                    {c.status === 'blocked'
                      ? 'Заблокирован'
                      : c.remainingLimit === 0
                        ? 'Лимит 0'
                        : `Осталось: ${c.remainingLimit}`}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= STEP 2: SELECT STYLE ================= */}
      {currentStep === 'style' && (
        <div className="animate-in fade-in mx-auto max-w-3xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-10">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <button
              onClick={() => setCurrentStep('code')}
              className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Назад к вводу кода</span>
            </button>
            <div className="font-mono text-xs font-bold text-purple-700">Шаг 2 из 6</div>
          </div>

          <div className="space-y-2 text-center">
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">Выберите стиль цветопередачи</h2>
            <p className="mx-auto max-w-lg text-xs text-slate-500 sm:text-sm">
              Алгоритм скорректирует оттенки фотографии под выбранную цветовую гамму перед созданием 12 вариантов
              картины.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {
                style: 'Мультиколор' as MosaicStyle,
                title: 'Мультиколор',
                desc: 'Яркие, сочные, насыщенные оттенки с максимальной точностью к оригиналу.',
                gradient: 'from-pink-500 via-amber-400 to-indigo-600',
                popular: true,
              },
              {
                style: 'Винтаж' as MosaicStyle,
                title: 'Винтаж',
                desc: 'Теплая благородная сепия, охра, золотистый янтарь и оттенки натурального кофе.',
                gradient: 'from-amber-700 via-yellow-600 to-stone-800',
              },
              {
                style: 'ЧБ' as MosaicStyle,
                title: 'Черно-белый (ЧБ)',
                desc: 'Культовая монохромная классика с глубокими тенями и графичной выразительностью.',
                gradient: 'from-zinc-900 via-zinc-500 to-white',
              },
              {
                style: 'Океан' as MosaicStyle,
                title: 'Океан',
                desc: 'Глубокие индиго, морская бирюза, кобальт и лазурная свежесть.',
                gradient: 'from-cyan-400 via-blue-600 to-slate-900',
              },
            ].map((item) => (
              <button
                key={item.style}
                onClick={() => setSelectedStyle(item.style)}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl border p-5 text-left transition-all ${
                  selectedStyle === item.style
                    ? 'border-purple-600 bg-purple-50/50 shadow-md ring-2 ring-purple-600/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {item.popular && (
                  <span className="absolute top-3 right-3 rounded-full bg-purple-600 px-2 py-0.5 text-[9px] font-black text-white uppercase shadow-xs">
                    ХИТ
                  </span>
                )}
                {/* Gradient color bar preview */}
                <div className={`h-3 w-full rounded-full bg-gradient-to-r ${item.gradient} mb-3`} />
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-purple-700">
                    {item.title}
                  </h3>
                  {selectedStyle === item.style && (
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-white">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{item.desc}</p>
              </button>
            ))}
          </div>

          <button
            onClick={() => setCurrentStep('tips')}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/20 transition-all hover:bg-purple-700"
          >
            <span>Далее: советы по выбору фото</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ================= STEP 3: TIPS ================= */}
      {currentStep === 'tips' && (
        <div className="animate-in fade-in mx-auto max-w-3xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-10">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <button
              onClick={() => setCurrentStep('style')}
              className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Назад к выбору стиля</span>
            </button>
            <div className="font-mono text-xs font-bold text-purple-700">Шаг 3 из 6</div>
          </div>

          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200 bg-amber-100 text-amber-600">
              <Lightbulb className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">Рекомендации колористов</h2>
            <p className="mx-auto max-w-lg text-xs text-slate-500 sm:text-sm">
              Чтобы мозаика сверкала и была максимально четкой, обратите внимание на следующие советы:
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-emerald-800 uppercase">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Идеально подойдет:</span>
              </div>
              <ul className="list-inside list-disc space-y-1.5 text-xs leading-relaxed text-slate-700">
                <li>Крупный план лиц или питомцев (портреты)</li>
                <li>Мягкое дневное или студийное освещение</li>
                <li>Четкий фокус и выразительные глаза</li>
                <li>Контрастные сюжеты и яркие детали</li>
              </ul>
            </div>

            <div className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-rose-800 uppercase">
                <AlertCircle className="h-4 w-4 text-rose-600" />
                <span>Не рекомендуется:</span>
              </div>
              <ul className="list-inside list-disc space-y-1.5 text-xs leading-relaxed text-slate-700">
                <li>Групповые фото более 5 человек в полный рост</li>
                <li>Слишком темные снимки без направленного света</li>
                <li>Сильно размытые фотографии с низким разрешением</li>
                <li>Однотонные плоские фоны без переходов</li>
              </ul>
            </div>
          </div>

          <button
            onClick={() => setCurrentStep('crop')}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/20 transition-all hover:bg-purple-700"
          >
            <span>Перейти к загрузке фото</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ================= STEP 4: PHOTO UPLOAD & EDITOR ================= */}
      {currentStep === 'crop' && (
        <div className="animate-in fade-in mx-auto max-w-4xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-8">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <button
              onClick={() => setCurrentStep('tips')}
              className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Назад к советам</span>
            </button>
            <div className="font-mono text-xs font-bold text-purple-700">
              Шаг 4 из 6 • {validatedCodeObj?.size || '30×40'}
            </div>
          </div>

          {/* Quick Samples Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold tracking-wider text-slate-800 uppercase">
              <span>Или выберите готовое фото для теста:</span>
              <span className="font-normal text-slate-400">кликните для выбора</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SAMPLE_PHOTOS.map((sample) => (
                <button
                  key={sample.title}
                  onClick={() => handleSelectSample(sample.url)}
                  className={`group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
                    photoUrl === sample.url
                      ? 'scale-102 border-purple-600 shadow-md ring-2 ring-purple-600/30'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img
                    src={sample.url}
                    alt={sample.title}
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                  <span className="absolute right-1.5 bottom-1.5 left-1.5 truncate rounded bg-black/75 px-2 py-0.5 text-center text-[10px] font-bold text-white backdrop-blur-xs">
                    {sample.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Canvas Preview Area with Mosaic Grid Overlay */}
          <div className="space-y-4">
            <div className="relative flex aspect-[4/3] max-h-[460px] w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-950">
              {photoUrl ? (
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
                  <img
                    src={photoUrl}
                    alt="Uploaded preview"
                    style={{
                      transform: `scale(${zoom}) rotate(${rotation}deg) translate(${panX}px, ${panY}px)`,
                      transition: 'transform 0.15s ease-out',
                    }}
                    className="pointer-events-none max-h-full max-w-full object-contain select-none"
                  />

                  {/* Grid Overlay */}
                  {isGridVisible && (
                    <div
                      className="pointer-events-none absolute inset-0 border border-purple-400/50 opacity-40"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(168, 85, 247, 0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(168, 85, 247, 0.3) 1px, transparent 1px)',
                        backgroundSize: '24px 24px',
                      }}
                    />
                  )}

                  {/* Canvas Size Watermark */}
                  <div className="absolute right-3 bottom-3 rounded-lg border border-white/20 bg-black/80 px-2.5 py-1 font-mono text-[11px] text-purple-300 backdrop-blur-md">
                    Область: {validatedCodeObj?.size || '30×40'} см
                  </div>
                </div>
              ) : (
                <div className="space-y-3 p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 text-slate-300">
                    <Upload className="h-6 w-6" />
                  </div>
                  <div className="text-sm font-bold text-white">Загрузите фотографию</div>
                  <p className="max-w-sm text-xs text-slate-400">
                    Поддерживаются форматы JPG, JPEG, PNG весом до 15 МБ. Разрешение от 800×800 px.
                  </p>
                </div>
              )}
            </div>

            {photoError && (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-600" />
                <span>{photoError}</span>
              </div>
            )}

            {/* Photo Editor Controls Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2 text-xs font-semibold text-purple-700 transition-colors hover:bg-purple-100"
                >
                  <Upload className="h-4 w-4 text-purple-600" />
                  <span>Загрузить фото</span>
                </button>
                <button
                  onClick={() => setIsGridVisible(!isGridVisible)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    isGridVisible
                      ? 'border-purple-600 bg-purple-600 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Grid className="h-4 w-4" />
                  <span>Сетка</span>
                </button>
              </div>

              {/* Zoom & Rotation controls */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-100"
                  title="Отдалить"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-mono text-xs text-slate-600">{Math.round(zoom * 100)}%</span>
                <button
                  onClick={() => setZoom((z) => Math.min(2.5, z + 0.1))}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-100"
                  title="Приблизить"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>

                <div className="mx-1 h-6 w-px bg-slate-200" />

                <button
                  onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-100"
                  title="Повернуть против часовой"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-100"
                  title="Повернуть по часовой"
                >
                  <RotateCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleStartGeneration}
            disabled={!photoUrl}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 py-4 text-sm font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/20 transition-all hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400"
          >
            <Sparkles className="h-4 w-4" />
            <span>Запустить генерацию 12 вариантов</span>
          </button>
        </div>
      )}

      {/* ================= STEP 5: GENERATING PROGRESS ================= */}
      {currentStep === 'generating' && (
        <div className="animate-in fade-in mx-auto max-w-lg space-y-6 rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-900 shadow-xl sm:p-14">
          <div className="relative mx-auto h-24 w-24">
            <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />
            <div className="absolute inset-0 flex items-center justify-center font-mono text-xl font-black text-purple-700">
              {genProgress}%
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-xl font-bold text-slate-900">Создаем 12 вариантов мозаики</h3>
            <p className="flex h-8 items-center justify-center text-xs font-medium text-slate-600">{genStageMessage}</p>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-purple-600 transition-all duration-150"
              style={{ width: `${genProgress}%` }}
            />
          </div>

          <div className="text-[11px] text-slate-400">
            Обычно расчет занимает до 10-15 секунд. Вы сможете примерить все варианты.
          </div>
        </div>
      )}

      {/* ================= STEP 6: 12 VARIANTS SELECTOR ================= */}
      {currentStep === 'variants' && selectedVariant && (
        <div className="animate-in fade-in space-y-6 text-slate-900">
          {/* Top variant details bar */}
          <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-xs font-semibold tracking-wider text-purple-600 uppercase">
                  Вариант #{selectedVariant.id} из 12
                </div>
                <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900 sm:text-2xl">
                  {selectedVariant.title}
                </h2>
              </div>

              {/* View Mode Switcher: Crystals vs Scheme */}
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 p-1">
                <button
                  onClick={() => setViewMode('crystals')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    viewMode === 'crystals'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Кристаллы 5D</span>
                </button>
                <button
                  onClick={() => setViewMode('scheme')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    viewMode === 'scheme' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Схема сборки</span>
                </button>
              </div>
            </div>

            {/* Main Interactive Canvas Viewer */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Preview Box */}
              <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 lg:col-span-2">
                {viewMode === 'crystals' ? (
                  <div className="relative h-full w-full">
                    {/* Simulated faceted diamond mosaic canvas */}
                    <img
                      src={selectedVariant.image}
                      alt="Mosaic Preview"
                      style={{
                        filter: `contrast(${selectedVariant.contrast}) saturate(${selectedVariant.saturation})`,
                      }}
                      className="h-full w-full object-cover"
                    />
                    {/* Crystal texture overlay */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle, #ffffff 15%, transparent 20%), radial-gradient(circle, #000000 15%, transparent 20%)',
                        backgroundSize: '6px 6px',
                        backgroundPosition: '0 0, 3px 3px',
                      }}
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                      <Sparkles className="h-3.5 w-3.5 text-purple-400" />
                      <span>{selectedVariant.totalCrystals.toLocaleString()} кристаллов</span>
                    </div>
                  </div>
                ) : (
                  /* Interactive Assembly Diagram Simulation */
                  <div className="flex h-full w-full flex-col justify-between bg-slate-900 p-4 select-none">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 font-mono text-[11px] text-slate-300">
                      <span>СЕКТОР А1 • СХЕМА ВЫКЛАДКИ СИМВОЛОВ</span>
                      <span className="font-bold text-purple-400">ШАГ 1-12</span>
                    </div>

                    {/* Matrix grid simulation with symbols */}
                    <div className="my-auto grid grid-cols-12 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-2">
                      {Array.from({ length: 96 }).map((_, cellIdx) => {
                        const col = selectedVariant.colorsBreakdown[cellIdx % selectedVariant.colorsBreakdown.length];
                        return (
                          <div
                            key={cellIdx}
                            style={{ backgroundColor: `${col.hex}22`, borderColor: `${col.hex}55` }}
                            className="flex aspect-square cursor-pointer items-center justify-center rounded border font-mono text-[9px] font-black text-white transition-transform hover:scale-125 sm:text-xs"
                            title={`${col.symbol} - ${col.code} (${col.name})`}
                          >
                            <span style={{ color: col.hex }}>{col.symbol}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="text-center text-[10px] text-slate-400">
                      Наведите на клетку схемы, чтобы увидеть номер цвета и символ стразы
                    </div>
                  </div>
                )}
              </div>

              {/* Palette & Crystal Stats sidebar */}
              <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs font-bold tracking-wider text-slate-900 uppercase">
                    <span>Расход страз ({selectedVariant.colorsCount} цветов)</span>
                    <span className="font-mono text-[11px] font-bold text-purple-700">
                      {selectedVariant.totalCrystals.toLocaleString()} шт.
                    </span>
                  </div>

                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {selectedVariant.colorsBreakdown.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-2 text-xs shadow-xs"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="flex h-5 w-5 items-center justify-center rounded text-xs font-bold text-white shadow-xs"
                            style={{ backgroundColor: item.hex }}
                          >
                            {item.symbol}
                          </div>
                          <div>
                            <div className="max-w-[120px] truncate text-[11px] font-medium text-slate-800">
                              {item.name}
                            </div>
                            <div className="font-mono text-[9px] text-slate-400">{item.code}</div>
                          </div>
                        </div>
                        <span className="font-mono text-[11px] font-bold text-slate-800">{item.count} шт.</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setCurrentStep('email')}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3.5 text-xs font-extrabold tracking-wide text-white shadow-lg shadow-purple-600/20 transition-all hover:bg-purple-700 active:scale-95 sm:text-sm"
                >
                  <span>Выбрать этот вариант</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 12 Variants Thumbnail Switcher Carousel */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-bold tracking-wider text-slate-900 uppercase">
              <span>Все 12 вариантов генерации:</span>
              <span className="font-normal text-slate-400">кликните для примерки</span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {generatedVariants.map((v, idx) => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVariantIndex(idx)}
                  className={`relative cursor-pointer rounded-2xl border p-2.5 text-left transition-all ${
                    selectedVariantIndex === idx
                      ? 'scale-102 border-purple-600 bg-purple-50/60 shadow-md ring-2 ring-purple-600/30'
                      : 'border-slate-200 bg-white opacity-80 shadow-xs hover:border-slate-300 hover:opacity-100'
                  }`}
                >
                  <div className="relative mb-2 aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src={v.image}
                      alt={v.title}
                      style={{ filter: `contrast(${v.contrast}) saturate(${v.saturation})` }}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-1 left-1 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                      #{v.id}
                    </span>
                  </div>
                  <div className="truncate text-[11px] font-bold text-slate-900">{v.title}</div>
                  <div className="mt-0.5 flex items-center justify-between text-[10px] text-slate-500">
                    <span>{v.colorsCount} цветов</span>
                    <span className="font-mono font-bold text-purple-700">{v.difficulty}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= STEP 7: ENTER EMAIL ================= */}
      {currentStep === 'email' && (
        <div className="animate-in fade-in mx-auto max-w-xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-10">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <button
              onClick={() => setCurrentStep('variants')}
              className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Назад к выбору варианта</span>
            </button>
            <div className="font-mono text-xs font-bold text-purple-700">Шаг 6 из 6</div>
          </div>

          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-200 bg-purple-100 text-purple-700">
              <Mail className="h-7 w-7" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Куда отправить готовую инструкцию?
            </h2>
            <p className="mx-auto max-w-sm text-xs text-slate-500 sm:text-sm">
              Мы вышлем PDF-схему со всеми секторами, расчетом деталей и памяткой по сборке на ваш адрес электронной
              почты.
            </p>
          </div>

          <form onSubmit={handleSendEmail} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Ваш Email *</label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="example@mail.ru"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 transition-colors outline-none focus:border-purple-600 focus:bg-white"
              />
            </div>

            <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
              <div className="font-semibold text-slate-900">Выбранные параметры:</div>
              <div className="flex justify-between text-slate-500">
                <span>Вариант картины:</span>
                <span className="font-medium text-slate-900">
                  #{selectedVariant?.id} «{selectedVariant?.title}»
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Стиль и размер:</span>
                <span className="font-medium text-slate-900">
                  {selectedStyle} • {validatedCodeObj?.size || '30×40'}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSendingEmail}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 py-4 text-sm font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/20 transition-all hover:bg-purple-700"
            >
              {isSendingEmail ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Формируем и отправляем инструкцию...</span>
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" />
                  <span>Отправить инструкцию и получить схему</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* ================= STEP 8: SUCCESS & DOWNLOAD ================= */}
      {currentStep === 'success' && (
        <div className="animate-in zoom-in-95 mx-auto max-w-xl space-y-6 rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-900 shadow-xl duration-200 sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-emerald-200 bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-2xl font-black text-slate-900 sm:text-3xl">Инструкция готова!</h2>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
              Схема сборки с детальной разбивкой символов и расчетом кристаллов успешно сформирована и отправлена на{' '}
              <span className="font-bold text-purple-700">{emailInput}</span>.
            </p>
          </div>

          {/* Download Action Box */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-center gap-2 text-xs font-bold tracking-wider text-slate-900 uppercase">
              <FileText className="h-4 w-4 text-purple-600" />
              <span>PDF-Инструкция (12 секторов раскладки)</span>
            </div>
            <button
              onClick={handleDownloadPDF}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-900 shadow-xs transition-colors hover:bg-slate-100"
            >
              <Download className="h-4 w-4 text-purple-600" />
              <span>Скачать схему сборки прямо сейчас</span>
            </button>
          </div>

          {/* AR Callout */}
          <div className="space-y-2 rounded-2xl border border-purple-100 bg-gradient-to-r from-purple-50 to-indigo-50 p-4 text-left">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-700">
              <Sparkles className="h-4 w-4" />
              <span>Не забудьте оживить картину!</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-600">
              Когда мозаика будет готова, откройте раздел «Оживи!» в нашем приложении и наведите камеру — картина начнет
              двигаться!
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              onClick={() => {
                setCurrentStep('code');
                setInputCode('');
                setPhotoUrl('');
              }}
              className="flex-1 cursor-pointer rounded-xl bg-slate-100 px-4 py-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-200"
            >
              Сгенерировать еще одну
            </button>
            <button
              onClick={() => setActiveTab('catalog')}
              className="flex-1 cursor-pointer rounded-xl bg-purple-600 px-4 py-3 text-xs font-extrabold text-white shadow-md shadow-purple-600/20 transition-colors hover:bg-purple-700"
            >
              Вернуться в каталог
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
