'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Camera,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Scan,
  Sparkles,
  QrCode,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Maximize2,
} from 'lucide-react';

interface ARSample {
  id: string;
  name: string;
  canvasImage: string;
  videoUrl: string;
  description: string;
}

const AR_SAMPLES: ARSample[] = [
  {
    id: 'ar-1',
    name: 'Космическая Одиссея: Туманность',
    canvasImage: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1000&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-starry-night-sky-with-clouds-and-stars-41544-large.mp4',
    description: 'Звездные скопления начинают мерцать, а туманность плавно вращается в невесомости.',
  },
  {
    id: 'ar-2',
    name: 'Морской Бриз и Волна',
    canvasImage: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1000&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4',
    description: 'Лазурная вода оживает, накатывая кристальными волнами под шум прибоя.',
  },
  {
    id: 'ar-3',
    name: 'Семейное Тепло и Уют',
    canvasImage: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1000&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-fire-burning-in-a-fireplace-43285-large.mp4',
    description: 'Мягкий свет камина озаряет семейный портрет теплыми золотистыми бликами.',
  },
];

export const ARLiveModule: React.FC = () => {
  const { showToast } = useApp();

  const [selectedSample, setSelectedSample] = useState<ARSample>(AR_SAMPLES[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const webcamVideoRef = useRef<HTMLVideoElement>(null);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      if (webcamVideoRef.current && webcamVideoRef.current.srcObject) {
        const stream = webcamVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleStartRealCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (webcamVideoRef.current) {
        webcamVideoRef.current.srcObject = stream;
        setIsCameraActive(true);
        startRecognitionScan();
      }
    } catch (err) {
      setCameraError('Не удалось получить доступ к камере устройства. Используйте интерактивный режим холста.');
      startRecognitionScan();
    }
  };

  const startRecognitionScan = () => {
    setIsScanning(true);
    setIsLocked(false);

    // Simulate scanning target detection
    setTimeout(() => {
      setIsScanning(false);
      setIsLocked(true);
      showToast('Картина успешно распознана! Воспроизведение AR видео ✨');
    }, 2000);
  };

  const handleResetScan = () => {
    setIsLocked(false);
    setIsScanning(false);
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 pb-20 sm:px-6">
      {/* Header */}
      <div className="mx-auto max-w-2xl space-y-2 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold tracking-wider text-purple-700 uppercase">
          <Sparkles className="h-3.5 w-3.5 text-purple-600" />
          <span>Дополненная реальность (AR)</span>
        </div>
        <h1 className="font-display text-2xl font-black text-slate-900 sm:text-4xl">Модуль «Оживи!»</h1>
        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
          Наведите камеру смартфона на собранную алмазную картину — приложение распознает изображение и воспроизведет
          живое видео прямо поверх полотна!
        </p>
      </div>

      {/* Main AR Viewport */}
      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-xl sm:p-6">
        <div className="relative flex aspect-[16/10] max-h-[520px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-black sm:aspect-[16/9]">
          {/* Webcam background or Canvas image */}
          {isCameraActive ? (
            <video
              ref={webcamVideoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="relative h-full w-full">
              <img
                src={selectedSample.canvasImage}
                alt={selectedSample.name}
                className="h-full w-full object-cover brightness-95 filter"
              />
              {/* Diamond facet shimmer */}
              <div
                className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay"
                style={{
                  backgroundImage: 'radial-gradient(circle, #ffffff 20%, transparent 20%)',
                  backgroundSize: '8px 8px',
                }}
              />
            </div>
          )}

          {/* AR Video Overlay when Locked */}
          {isLocked ? (
            <div className="animate-in zoom-in-95 absolute inset-4 overflow-hidden rounded-xl border-2 border-purple-500 shadow-[0_0_50px_rgba(124,58,237,0.4)] duration-500 sm:inset-10">
              <video
                ref={videoRef}
                src={selectedSample.videoUrl}
                autoPlay
                loop
                playsInline
                muted={isMuted}
                className="h-full w-full object-cover"
              />

              {/* Glowing Aura & Floating Jewels */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-purple-500/40 bg-black/80 px-3 py-1 text-[11px] font-bold text-purple-300 shadow-lg backdrop-blur-md">
                <span className="h-2 w-2 animate-ping rounded-full bg-purple-400" />
                <span>AR ЭФФЕКТ АКТИВЕН</span>
              </div>

              {/* Controls bar inside video */}
              <div className="absolute right-3 bottom-3 z-20 flex items-center gap-2">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="cursor-pointer rounded-full border border-white/20 bg-black/75 p-2 text-white backdrop-blur-md hover:bg-black"
                  title={isMuted ? 'Включить звук' : 'Выключить звук'}
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-purple-400" />}
                </button>
              </div>
            </div>
          ) : null}

          {/* Scanning Reticle Overlay */}
          {isScanning && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px]">
              <div className="relative flex h-48 w-48 animate-pulse items-center justify-center rounded-2xl border-2 border-purple-500 sm:h-64 sm:w-64">
                <div className="absolute top-0 left-0 h-6 w-6 -translate-x-1 -translate-y-1 border-t-4 border-l-4 border-purple-500" />
                <div className="absolute top-0 right-0 h-6 w-6 translate-x-1 -translate-y-1 border-t-4 border-r-4 border-purple-500" />
                <div className="absolute bottom-0 left-0 h-6 w-6 -translate-x-1 translate-y-1 border-b-4 border-l-4 border-purple-500" />
                <div className="absolute right-0 bottom-0 h-6 w-6 translate-x-1 -translate-y-1 border-r-4 border-b-4 border-purple-500" />

                {/* Sweeping laser line */}
                <div className="h-0.5 w-full animate-bounce bg-purple-400 shadow-[0_0_15px_#a855f7]" />
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-full bg-black/80 px-4 py-2 text-xs font-bold tracking-wider text-white uppercase">
                <Scan className="h-4 w-4 animate-spin text-purple-400" />
                <span>Распознаем маркер картины...</span>
              </div>
            </div>
          )}

          {/* Initial State before scan */}
          {!isScanning && !isLocked && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center space-y-4 bg-black/50 p-6 text-center backdrop-blur-[1px]">
              <div className="flex h-16 w-16 animate-bounce items-center justify-center rounded-full bg-purple-600 text-white shadow-xl shadow-purple-600/30">
                <Scan className="h-8 w-8" />
              </div>
              <div className="max-w-sm space-y-1">
                <h3 className="text-lg font-bold text-white">Картина готова к распознаванию</h3>
                <p className="text-xs text-neutral-200">
                  Нажмите кнопку ниже, чтобы запустить сканирование и воспроизвести оживление.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={startRecognitionScan}
                  className="flex cursor-pointer items-center gap-2 rounded-full bg-purple-600 px-6 py-3 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/30 transition-all hover:bg-purple-700 active:scale-95 sm:text-sm"
                >
                  <Play className="h-4 w-4" />
                  <span>Распознать и оживить</span>
                </button>
                <button
                  onClick={handleStartRealCamera}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-white/30 bg-white/20 px-5 py-3 text-xs font-bold tracking-wide text-white transition-all hover:bg-white/30 sm:text-sm"
                >
                  <Camera className="h-4 w-4 text-sky-300" />
                  <span>Включить камеру</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Toolbar below viewport */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <span>{selectedSample.name}</span>
              {isLocked && (
                <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Оживлено
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-500">{selectedSample.description}</div>
          </div>

          <div className="flex items-center gap-2">
            {isLocked && (
              <button
                onClick={handleResetScan}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5 text-purple-600" />
                <span>Сбросить AR</span>
              </button>
            )}
          </div>
        </div>

        {/* Preset картины для выбора */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold tracking-wider text-slate-900 uppercase">
            <span>Выберите сюжет для примерки AR:</span>
            <span className="font-normal text-slate-400">или сканируйте QR с коробки</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {AR_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                onClick={() => {
                  setSelectedSample(sample);
                  setIsLocked(false);
                  setIsScanning(false);
                }}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                  selectedSample.id === sample.id
                    ? 'border-purple-600 bg-purple-50/60 shadow-md ring-2 ring-purple-600/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <img
                  src={sample.canvasImage}
                  alt={sample.name}
                  className="h-12 w-12 flex-shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-slate-900">{sample.name}</div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-500">{sample.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
