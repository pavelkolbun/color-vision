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
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-20 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-semibold text-purple-700 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
          <span>Дополненная реальность (AR)</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black font-display text-slate-900">
          Модуль «Оживи!»
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Наведите камеру смартфона на собранную алмазную картину — приложение распознает изображение и воспроизведет живое видео прямо поверх полотна!
        </p>
      </div>

      {/* Main AR Viewport */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-6 shadow-xl space-y-6">
        <div className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[520px] rounded-2xl overflow-hidden bg-black border border-slate-200 flex items-center justify-center">
          {/* Webcam background or Canvas image */}
          {isCameraActive ? (
            <video
              ref={webcamVideoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="relative w-full h-full">
              <img
                src={selectedSample.canvasImage}
                alt={selectedSample.name}
                className="w-full h-full object-cover filter brightness-95"
              />
              {/* Diamond facet shimmer */}
              <div
                className="absolute inset-0 pointer-events-none opacity-25 mix-blend-overlay"
                style={{
                  backgroundImage: 'radial-gradient(circle, #ffffff 20%, transparent 20%)',
                  backgroundSize: '8px 8px',
                }}
              />
            </div>
          )}

          {/* AR Video Overlay when Locked */}
          {isLocked ? (
            <div className="absolute inset-4 sm:inset-10 rounded-xl overflow-hidden border-2 border-purple-500 shadow-[0_0_50px_rgba(124,58,237,0.4)] animate-in zoom-in-95 duration-500">
              <video
                ref={videoRef}
                src={selectedSample.videoUrl}
                autoPlay
                loop
                playsInline
                muted={isMuted}
                className="w-full h-full object-cover"
              />

              {/* Glowing Aura & Floating Jewels */}
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/80 backdrop-blur-md text-[11px] font-bold text-purple-300 border border-purple-500/40 flex items-center gap-1.5 shadow-lg">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                <span>AR ЭФФЕКТ АКТИВЕН</span>
              </div>

              {/* Controls bar inside video */}
              <div className="absolute bottom-3 right-3 flex items-center gap-2 z-20">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-2 rounded-full bg-black/75 hover:bg-black text-white backdrop-blur-md border border-white/20 cursor-pointer"
                  title={isMuted ? 'Включить звук' : 'Выключить звук'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-purple-400" />}
                </button>
              </div>
            </div>
          ) : null}

          {/* Scanning Reticle Overlay */}
          {isScanning && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] z-20">
              <div className="relative w-48 h-48 sm:w-64 sm:h-64 border-2 border-purple-500 rounded-2xl animate-pulse flex items-center justify-center">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-purple-500 -translate-x-1 -translate-y-1" />
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-purple-500 translate-x-1 -translate-y-1" />
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-purple-500 -translate-x-1 translate-y-1" />
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-purple-500 translate-x-1 -translate-y-1" />

                {/* Sweeping laser line */}
                <div className="w-full h-0.5 bg-purple-400 shadow-[0_0_15px_#a855f7] animate-bounce" />
              </div>

              <div className="mt-4 px-4 py-2 rounded-full bg-black/80 text-white text-xs font-bold tracking-wider uppercase flex items-center gap-2">
                <Scan className="w-4 h-4 text-purple-400 animate-spin" />
                <span>Распознаем маркер картины...</span>
              </div>
            </div>
          )}

          {/* Initial State before scan */}
          {!isScanning && !isLocked && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex flex-col items-center justify-center p-6 text-center space-y-4 z-10">
              <div className="w-16 h-16 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-xl shadow-purple-600/30 animate-bounce">
                <Scan className="w-8 h-8" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h3 className="text-lg font-bold text-white">Картина готова к распознаванию</h3>
                <p className="text-xs text-neutral-200">
                  Нажмите кнопку ниже, чтобы запустить сканирование и воспроизвести оживление.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={startRecognitionScan}
                  className="px-6 py-3 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-xl shadow-purple-600/30 transition-all cursor-pointer flex items-center gap-2 active:scale-95"
                >
                  <Play className="w-4 h-4" />
                  <span>Распознать и оживить</span>
                </button>
                <button
                  onClick={handleStartRealCamera}
                  className="px-5 py-3 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-xs sm:text-sm tracking-wide border border-white/30 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Camera className="w-4 h-4 text-sky-300" />
                  <span>Включить камеру</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Toolbar below viewport */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <span>{selectedSample.name}</span>
              {isLocked && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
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
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-purple-600" />
                <span>Сбросить AR</span>
              </button>
            )}
          </div>
        </div>

        {/* Preset картины для выбора */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
            <span>Выберите сюжет для примерки AR:</span>
            <span className="text-slate-400 font-normal">или сканируйте QR с коробки</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {AR_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                onClick={() => {
                  setSelectedSample(sample);
                  setIsLocked(false);
                  setIsScanning(false);
                }}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  selectedSample.id === sample.id
                    ? 'bg-purple-50/60 border-purple-600 shadow-md ring-2 ring-purple-600/30'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <img
                  src={sample.canvasImage}
                  alt={sample.name}
                  className="w-12 h-12 object-cover rounded-xl flex-shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">{sample.name}</div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">{sample.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
