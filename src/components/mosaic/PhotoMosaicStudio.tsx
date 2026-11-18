'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ApiError } from '../../api/http';
import {
  fetchCurrentGeneration,
  fetchGeneration,
  finishGeneration,
  generateInstruction,
  generateVariants,
  isDeliveryFailed,
  mosaicPhase,
  retryInstruction,
  retryVariants,
  saveColorScheme,
  saveSelectedVariant,
  saveStep,
  startGeneration,
  type MosaicGeneration,
  type MosaicStep,
} from '../../api/mosaic';
import { useApp } from '../../context/AppContext';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';
import { PhotoStep } from './PhotoStep';
import { CodeStep, DoneStep, EmailStep, StyleStep, TipsStep, VariantsStep } from './steps';
import { PrimaryButton, ProgressModal, StepShell, friendlyError } from './ui';

type UiStep = 'code' | MosaicStep;
type Awaiting = { kind: 'variants' | 'instruction'; startedAt: number } | null;

const POLL_MS = 3000;
const TOO_MANY_ATTEMPTS = 'Слишком много неуспешных попыток. Повторите ввод позднее.';

/** Куда вернуть пользователя при восстановлении незавершённой генерации (ТЗ 2.4). */
function resumeStep(g: MosaicGeneration): UiStep {
  const phase = mosaicPhase(g);
  const saved = g.step as UiStep | null;
  switch (phase) {
    case 'finished':
      return 'code';
    case 'instruction_ready':
      return 'done';
    case 'instruction_pending':
    case 'instruction_failed':
      return 'email';
    case 'variants_pending':
    case 'variants_failed':
      return 'photo';
    case 'variants_ready':
      return saved === 'photo' || saved === 'email' ? saved : 'variants';
    default:
      return saved === 'tips' || saved === 'photo' ? saved : 'style';
  }
}

function awaitingFor(g: MosaicGeneration): Awaiting {
  const phase = mosaicPhase(g);
  const startedAt = Date.parse(g.updatedAt ?? '') || Date.now();
  if (phase === 'variants_pending' || phase === 'variants_failed') return { kind: 'variants', startedAt };
  if (phase === 'instruction_pending' || phase === 'instruction_failed') return { kind: 'instruction', startedAt };
  return null;
}

export const PhotoMosaicStudio: React.FC = () => {
  const { authStatus, currentUser, setIsAuthModalOpen, setActiveTab } = useApp();

  const [generation, setGeneration] = useState<MosaicGeneration | null>(null);
  const [step, setStep] = useState<UiStep>('code');
  const [restoring, setRestoring] = useState(true);
  const [restoreError, setRestoreError] = useState<LoadError | null>(null);
  const [restoreKey, setRestoreKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [awaiting, setAwaiting] = useState<Awaiting>(null);
  const [pollOffline, setPollOffline] = useState(false);
  const [pollKey, setPollKey] = useState(0);

  const [schemeId, setSchemeId] = useState<number | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);

  const apply = useCallback((g: MosaicGeneration | null) => {
    setGeneration(g);
    if (g) setSchemeId((id) => id ?? g.colorSchemeId);
  }, []);

  // Восстановление: при входе в раздел подхватываем незавершённую генерацию.
  useEffect(() => {
    if (authStatus !== 'authed') {
      setRestoring(authStatus === 'unknown');
      return;
    }
    let cancelled = false;
    setRestoring(true);
    setRestoreError(null);
    fetchCurrentGeneration()
      .then((g) => {
        if (cancelled) return;
        const next = g ? resumeStep(g) : 'code';
        apply(next === 'code' ? null : g);
        setSelectedVariant(g?.selectedImageUrl ?? null);
        setStep(next);
        setAwaiting(g && next !== 'code' ? awaitingFor(g) : null);
      })
      .catch((e) => !cancelled && setRestoreError(toLoadError(e)))
      .finally(() => !cancelled && setRestoring(false));
    return () => {
      cancelled = true;
    };
  }, [authStatus, restoreKey, apply]);

  // Опрос статуса, пока генерация идёт. Ошибки сети не прерывают ожидание — пробуем снова.
  const phase = generation ? mosaicPhase(generation) : null;
  const polling = !!awaiting && (phase === 'variants_pending' || phase === 'instruction_pending');
  useEffect(() => {
    if (!polling || !generation) return;
    const t = setTimeout(() => {
      fetchGeneration(generation.id)
        .then((g) => {
          setPollOffline(false);
          apply(g);
        })
        .catch(() => {
          setPollOffline(true);
          setPollKey((k) => k + 1);
        });
    }, POLL_MS);
    return () => clearTimeout(t);
  }, [polling, generation, pollKey, apply]);

  const go = useCallback(
    (next: UiStep, g = generation) => {
      setError(null);
      setStep(next);
      // Шаг на бэкенде — только для восстановления сценария; его сбой не должен мешать пользователю.
      if (g && next !== 'code') saveStep(g.id, next).catch(() => {});
    },
    [generation],
  );

  // Результат готов — уходим с модалки на следующий шаг.
  useEffect(() => {
    if (!awaiting || !generation) return;
    if (awaiting.kind === 'variants' && phase === 'variants_ready') {
      setAwaiting(null);
      setSelectedVariant(generation.selectedImageUrl ?? generation.variants[0]);
      go('variants');
    } else if (awaiting.kind === 'instruction' && phase === 'instruction_ready') {
      setAwaiting(null);
      go('done');
    }
  }, [awaiting, phase, generation, go]);

  const run = async (action: () => Promise<void>, fallback: string, field?: string) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof ApiError && e.status === 429 ? TOO_MANY_ATTEMPTS : friendlyError(e, fallback, field));
    } finally {
      setBusy(false);
    }
  };

  // ----- обработчики шагов -----

  const submitCode = (code: string) =>
    run(
      async () => {
        const g = await startGeneration(code);
        apply(g);
        setSchemeId(g.colorSchemeId);
        go('style', g);
      },
      'Не удалось проверить код. Попробуйте ещё раз.',
      'code',
    );

  const submitStyle = () =>
    run(async () => {
      if (!generation || !schemeId) return;
      if (schemeId !== generation.colorSchemeId) apply(await saveColorScheme(generation.id, schemeId));
      go('tips');
    }, 'Не удалось сохранить стиль. Попробуйте ещё раз.');

  const submitPhoto = (image: string) =>
    run(
      async () => {
        if (!generation) return;
        const startedAt = Date.now();
        apply(await generateVariants(generation.id, image));
        setAwaiting({ kind: 'variants', startedAt });
      },
      'Не удалось загрузить фотографию. Проверьте соединение и повторите попытку.',
      'image',
    );

  const submitVariant = () =>
    run(async () => {
      if (!generation || !selectedVariant) return;
      if (selectedVariant !== generation.selectedImageUrl)
        apply(await saveSelectedVariant(generation.id, selectedVariant));
      go('email');
    }, 'Не удалось сохранить выбор. Попробуйте ещё раз.');

  const submitEmail = (email: string) =>
    run(
      async () => {
        if (!generation) return;
        const startedAt = Date.now();
        apply(await generateInstruction(generation.id, email));
        setAwaiting({ kind: 'instruction', startedAt });
      },
      'Не удалось отправить инструкцию. Попробуйте ещё раз.',
      'email',
    );

  const [retrying, setRetrying] = useState(false);
  const retry = async () => {
    if (!generation || !awaiting) return;
    setRetrying(true);
    try {
      const g = await (awaiting.kind === 'variants' ? retryVariants : retryInstruction)(generation.id);
      apply(g);
      setAwaiting({ kind: awaiting.kind, startedAt: Date.now() });
    } catch (e) {
      setError(friendlyError(e, 'Не удалось перезапустить генерацию. Попробуйте позже.'));
      setAwaiting(null);
    } finally {
      setRetrying(false);
    }
  };

  const finish = () =>
    run(async () => {
      // Завершение — служебное: даже если запрос не прошёл, пользователь свой PDF уже получил.
      if (generation) await finishGeneration(generation.id).catch(() => {});
      apply(null);
      setSchemeId(null);
      setSelectedVariant(null);
      setStep('code');
      setActiveTab('home');
    }, '');

  // ----- рендер -----

  if (restoring) {
    return (
      <StepShell>
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
        </div>
      </StepShell>
    );
  }

  if (authStatus !== 'authed') {
    return (
      <StepShell centered>
        <div className="mt-4">
          <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Войдите в профиль</h2>
          <p className="mt-3 text-sm text-slate-500">
            Генерация инструкции доступна после входа — так мы сохраним ваш прогресс и результат.
          </p>
        </div>
        <div className="mt-6 flex justify-center">
          <PrimaryButton onClick={() => setIsAuthModalOpen(true)}>Войти</PrimaryButton>
        </div>
      </StepShell>
    );
  }

  if (restoreError) {
    return (
      <StepShell>
        <LoadErrorBox
          error={restoreError}
          title="Не удалось открыть раздел"
          onRetry={() => setRestoreKey((k) => k + 1)}
        />
      </StepShell>
    );
  }

  const aspect = generation ? generation.size.widthCm / generation.size.heightCm : 3 / 4;
  const failedPhase = phase === 'variants_failed' || phase === 'instruction_failed';
  const modal = awaiting && generation && (
    <ProgressModal
      title={awaiting.kind === 'variants' ? 'Генерация вариантов' : 'Генерация инструкции'}
      startedAt={awaiting.startedAt}
      offline={pollOffline}
      failed={
        failedPhase
          ? {
              message:
                awaiting.kind === 'variants'
                  ? 'Что-то пошло не так при создании вариантов. Лимит генераций не израсходован — попробуйте ещё раз.'
                  : 'Не удалось сформировать инструкцию. Попробуйте ещё раз.',
              onRetry: retry,
              onClose: () => setAwaiting(null),
              retrying,
            }
          : undefined
      }
    />
  );

  return (
    <>
      {step === 'code' && <CodeStep onSubmit={submitCode} busy={busy} error={error} />}
      {step === 'style' && (
        <StyleStep
          selectedId={schemeId}
          onSelect={setSchemeId}
          onBack={() => go('code')}
          onNext={submitStyle}
          busy={busy}
          error={error}
        />
      )}
      {step === 'tips' && <TipsStep onBack={() => go('style')} onNext={() => go('photo')} />}
      {step === 'photo' && (
        <PhotoStep aspect={aspect} onBack={() => go('tips')} onSubmit={submitPhoto} busy={busy} error={error} />
      )}
      {step === 'variants' && generation && (
        <VariantsStep
          variants={generation.variants}
          selected={selectedVariant ?? generation.variants[0]}
          onSelect={setSelectedVariant}
          aspect={aspect}
          onBack={() => go('photo')}
          onNext={submitVariant}
          busy={busy}
          error={error}
        />
      )}
      {step === 'email' && (
        <EmailStep
          initial={generation?.email ?? currentUser?.email ?? ''}
          onBack={() => go('variants')}
          onSubmit={submitEmail}
          busy={busy}
          error={error}
        />
      )}
      {step === 'done' && generation?.pdfUrl && (
        <DoneStep
          email={generation.email}
          pdfUrl={generation.pdfUrl}
          deliveryFailed={isDeliveryFailed(generation)}
          onFinish={finish}
          busy={busy}
        />
      )}
      {modal}
    </>
  );
};
