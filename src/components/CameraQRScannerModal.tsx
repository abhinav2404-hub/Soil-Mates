import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import jsQR from 'jsqr';
import {
  Camera,
  X,
  Flashlight,
  CheckCircle2,
  QrCode,
  Sparkles,
  RefreshCw,
  Upload
} from 'lucide-react';
import { PRODUCE_TRACEABILITY_DATABASE } from '../data/agriData';
import { validateAndCompressImage } from '../utils/imageUtils';
import { ProduceItem } from '../types';
import {
  BottomSheetModal,
  TactileButton,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface CameraQRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (produceId: string) => void;
  onShowToast: (msg: string) => void;
  products: ProduceItem[];
}

export const CameraQRScannerModal: React.FC<CameraQRScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  onShowToast,
  products
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const qrFileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [isProcessingScan, setIsProcessingScan] = useState<boolean>(false);

  const playScanBeep = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const audioCtx = new AudioContextClass();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.16);
      }
    } catch {
      // ignore restricted audio context
    }

    if (navigator.vibrate) {
      navigator.vibrate([80, 40, 80]);
    }
  };

  const resolveProduceIdFromQR = (rawText: string): string => {
    const text = rawText.trim().toLowerCase();

    const matchedById = products.find((p) => p.id.toLowerCase() === text);
    if (matchedById) return matchedById.id;

    for (const [pId, trace] of Object.entries(PRODUCE_TRACEABILITY_DATABASE)) {
      if (
        text.includes(trace.batchNumber.toLowerCase()) ||
        text.includes(pId.toLowerCase()) ||
        trace.batchNumber.toLowerCase().includes(text)
      ) {
        return pId;
      }
    }

    if (text.includes('tomato')) return 'prod-1';
    if (text.includes('palak') || text.includes('spinach')) return 'prod-2';
    if (text.includes('potato') || text.includes('aloo')) return 'prod-3';
    if (text.includes('onion') || text.includes('pyaaz')) return 'prod-4';
    if (text.includes('wheat') || text.includes('gehun')) return 'prod-6';

    return 'prod-1';
  };

  const handleValidTagDetected = (decodedText: string) => {
    if (isProcessingScan) return;
    setIsProcessingScan(true);
    setScannedResult(decodedText);
    playScanBeep();

    const targetProduceId = resolveProduceIdFromQR(decodedText);
    const targetProduct = products.find((p) => p.id === targetProduceId) || products[0];

    setTimeout(() => {
      stopCamera();
      onScanSuccess(targetProduceId);
      onShowToast(`Scanned tag for ${targetProduct.name} (${targetProduct.farmName})`);
      onClose();
      setIsProcessingScan(false);
      setScannedResult(null);
    }, 650);
  };

  const startCamera = async () => {
    setErrorMessage(null);
    setHasCameraPermission(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMessage('Camera access is not supported here. Select a sample crate tag below.');
      setHasCameraPermission(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        setHasCameraPermission(true);
        startScanningLoop();
      }
    } catch (err: any) {
      setHasCameraPermission(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMessage('Camera permission denied. Enable camera access or test using a sample crate tag below.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setErrorMessage('No camera detected on this device. Test using the sample crate tags below.');
      } else {
        setErrorMessage('Camera preview unavailable. Test using a sample crate tag below.');
      }
    }
  };

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      try {
        const capabilities: any = track.getCapabilities?.() || {};
        if (capabilities.torch) {
          const nextState = !torchOn;
          await track.applyConstraints({
            advanced: [{ torch: nextState } as any]
          });
          setTorchOn(nextState);
          onShowToast(nextState ? 'Flashlight ON' : 'Flashlight OFF');
        } else {
          onShowToast('Flashlight not supported on this camera.');
        }
      } catch {
        onShowToast('Flashlight control unavailable.');
      }
    }
  };

  const startScanningLoop = () => {
    const scanFrame = () => {
      if (
        videoRef.current &&
        videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA &&
        canvasRef.current
      ) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        if (ctx) {
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          try {
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const qrCode = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: 'dontInvert'
            });

            if (qrCode && qrCode.data) {
              handleValidTagDetected(qrCode.data);
              return;
            }
          } catch {
            // continue frame scanning
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(scanFrame);
    };

    animationFrameRef.current = requestAnimationFrame(scanFrame);
  };

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const handleQrImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await validateAndCompressImage(file, {
        maxWidth: 1024,
        maxHeight: 1024,
        quality: 0.9
      });
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 640;
        canvas.height = img.naturalHeight || img.height || 640;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          setErrorMessage('Could not inspect uploaded image. Try a sample crate tag below.');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const qrCode = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth'
        });
        if (qrCode && qrCode.data) {
          handleValidTagDetected(qrCode.data);
        } else {
          setErrorMessage('No readable QR code found in this photo. Try a clearer photo or pick a sample crate below.');
          onShowToast('No QR tag detected in uploaded image.');
        }
      };
      img.onerror = () => {
        setErrorMessage('Could not decode uploaded image.');
      };
      img.src = dataUrl;
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unsupported image format.');
    } finally {
      e.target.value = '';
    }
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidthClass="sm:max-w-md"
      ariaLabel="Scan Produce Crate Tag"
    >
      <div className="bg-[#183D2A] text-[#F8F6EF] flex flex-col overflow-x-hidden">
        {/* Header */}
        <div className="p-4 flex items-center justify-between gap-2 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#347A45] flex items-center justify-center text-[#D99B36] shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif-soil text-base font-bold text-white truncate">
                Scan Produce Crate Tag
              </h3>
              <p className="text-xs text-white/75 truncate">
                Point camera at crate QR code
              </p>
            </div>
          </div>

          <TactileButton
            onClick={handleClose}
            aria-label="Close QR scanner"
            className="min-w-[48px] min-h-[48px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <X className="w-5 h-5" />
            </motion.span>
          </TactileButton>
        </div>

        {/* Viewfinder */}
        <div className="relative w-full aspect-square max-h-72 bg-black overflow-hidden flex items-center justify-center shrink-0">
          <video
            ref={videoRef}
            className={`w-full h-full object-cover ${hasCameraPermission ? 'block' : 'hidden'}`}
            muted
            playsInline
          />
          <canvas ref={canvasRef} className="hidden" />

          <input
            ref={qrFileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            onChange={handleQrImageUpload}
            className="hidden"
          />

          {!hasCameraPermission && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center bg-black/90 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-[#D99B36]">
                <QrCode className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <p className="font-serif-soil text-base font-bold text-white">
                  {errorMessage ? 'Camera Scanner Standby' : 'Connecting to Camera...'}
                </p>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xs mx-auto">
                  {errorMessage || 'Camera access is used only to read produce crate QR tags.'}
                </p>
              </div>

              {errorMessage && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <TactileButton
                    onClick={startCamera}
                    className="min-h-[48px] px-4 py-2 rounded-xl bg-[#347A45] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <RefreshCw className="w-4 h-4" />
                    </motion.span>
                    <span>Retry Camera</span>
                  </TactileButton>
                  <TactileButton
                    onClick={() => qrFileInputRef.current?.click()}
                    className="min-h-[48px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Upload className="w-4 h-4 text-[#D99B36]" />
                    </motion.span>
                    <span>Upload QR Photo</span>
                  </TactileButton>
                </div>
              )}
            </div>
          )}

          {hasCameraPermission && (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
              <div
                className={`relative w-48 h-48 rounded-2xl border-2 transition-all ${
                  scannedResult
                    ? 'border-[#63B376] bg-[#347A45]/25 scale-105'
                    : 'border-[#D99B36]'
                }`}
              >
                <div className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-[#D99B36] rounded-tl-lg" />
                <div className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-[#D99B36] rounded-tr-lg" />
                <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-[#D99B36] rounded-bl-lg" />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-[#D99B36] rounded-br-lg" />

                {scannedResult && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-2">
                    <CheckCircle2 className="w-10 h-10 text-[#63B376]" />
                    <span className="text-sm font-bold text-white mt-1">
                      Tag Recognized!
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-3 px-3.5 py-1 rounded-full bg-black/70 border border-white/20 text-xs text-white font-semibold">
                Align produce QR tag inside frame
              </div>
            </div>
          )}

          {hasCameraPermission && (
            <TactileButton
              onClick={toggleTorch}
              className={`absolute bottom-3 right-3 min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center border cursor-pointer ${
                torchOn
                  ? 'bg-[#D99B36] text-[#183D2A] border-[#D99B36]'
                  : 'bg-black/70 text-white border-white/20 hover:bg-black'
              }`}
              title="Toggle Flashlight"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <Flashlight className="w-5 h-5" />
              </motion.span>
            </TactileButton>
          )}
        </div>

        {/* Sample Crate Tags */}
        <div className="p-4 space-y-2.5 bg-[#122F20]">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-bold text-[#F8F6EF] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D99B36]" />
              <span>Test Sample Crate Tags</span>
            </div>
            <span className="text-xs text-white/65">Tap to inspect</span>
          </div>

          <div className="space-y-2">
            {products.slice(0, 4).map((p) => {
              const trace = PRODUCE_TRACEABILITY_DATABASE[p.id];
              return (
                <TactileButton
                  key={p.id}
                  onClick={() => handleValidTagDetected(trace ? trace.batchNumber : p.id)}
                  disabled={isProcessingScan}
                  className="w-full min-h-[54px] p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-2xl shrink-0 inline-block">
                      {p.emoji}
                    </motion.span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {p.name}{' '}
                        <span className="text-xs text-[#D99B36] font-mono">
                          ({trace ? trace.batchNumber : p.id})
                        </span>
                      </div>
                      <div className="text-xs text-white/75 truncate">
                        {p.farmName} · {p.location.split(',')[0]}
                      </div>
                    </div>
                  </div>

                  <motion.span
                    whileTap={ICON_BOUNCE_WHILE_TAP}
                    className="px-3 py-1.5 rounded-lg bg-[#347A45] text-white text-xs font-bold shrink-0 inline-block"
                  >
                    Open →
                  </motion.span>
                </TactileButton>
              );
            })}
          </div>
        </div>

        <div className="p-3 bg-[#183D2A] border-t border-white/10 text-center text-xs text-white/70">
          SoilChain QR tags verify harvest batch and farm origin
        </div>
      </div>
    </BottomSheetModal>
  );
};
