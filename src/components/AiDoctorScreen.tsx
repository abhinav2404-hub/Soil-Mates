import React, { useState, useRef, useEffect } from 'react';
import { CropDiagnosis, ScreenId, SupportedLanguage } from '../types';
import { SAMPLE_DIAGNOSES } from '../data/agriData';
import { AGRI_IMAGES } from '../assets/agriAssets';
import {
  Camera,
  Upload,
  Mic,
  Clock,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Stethoscope,
  X
} from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../services/api';
import { SafeImage } from './SafeImage';
import { compressCanvasSnapshot, validateAndCompressImage } from '../utils/imageUtils';
import {
  TactileButton,
  TactileCard,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface AiDoctorScreenProps {
  currentLanguage?: SupportedLanguage;
  onNavigate: (screen: ScreenId) => void;
  onSetDiagnosis: (diag: CropDiagnosis) => void;
  onStartVoice: (context: string) => void;
  onShowToast: (msg: string) => void;
}

const CROP_HINTS = [
  { id: 'Tomato', label: 'Tomato', labelHi: 'टमाटर', emoji: '🍅' },
  { id: 'Wheat', label: 'Wheat', labelHi: 'गेहूँ', emoji: '🌾' },
  { id: 'Potato', label: 'Potato', labelHi: 'आलू', emoji: '🥔' },
  { id: 'Rice', label: 'Rice', labelHi: 'धान', emoji: '🍚' },
  { id: 'Cotton', label: 'Cotton', labelHi: 'कपास', emoji: '☁️' },
  { id: 'Chili', label: 'Chili', labelHi: 'मिर्च', emoji: '🌶️' },
  { id: 'Mustard', label: 'Mustard', labelHi: 'सरसों', emoji: '🌼' },
  { id: 'Maize', label: 'Maize', labelHi: 'मक्का', emoji: '🌽' }
];

interface HistoryEntry {
  id: string;
  crop: string;
  disease: string;
  severity: string;
  confidence: number;
  createdAt?: string;
}

type DiagnosisStage = 'idle' | 'preparing' | 'uploading' | 'analyzing' | 'ready' | 'error';

export const AiDoctorScreen: React.FC<AiDoctorScreenProps> = ({
  currentLanguage = 'English',
  onNavigate,
  onSetDiagnosis,
  onStartVoice,
  onShowToast
}) => {
  const isHindi = currentLanguage === 'Hindi';
  const [selectedCropHint, setSelectedCropHint] = useState<string>('Tomato');
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [photoReady, setPhotoReady] = useState<boolean>(false);
  const [diagnosisStage, setDiagnosisStage] = useState<DiagnosisStage>('idle');
  const [uploadPercent, setUploadPercent] = useState<number>(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const isAnalyzing = diagnosisStage === 'uploading' || diagnosisStage === 'analyzing';

  const [historyList, setHistoryList] = useState<HistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem('soilMatesToken');
      if (!token) return;
      setHistoryLoading(true);
      try {
        const res = await api.getDiagnosisHistory();
        if (res.success && Array.isArray(res.data)) {
          setHistoryList(res.data.slice(0, 6));
        }
      } catch {
        // Silent if offline or unauthenticated
      } finally {
        setHistoryLoading(false);
      }
    };
    fetchHistory();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startLiveCamera = async () => {
    setAnalysisError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraActive(true);
        setPhotoReady(false);
        onShowToast(isHindi ? 'कैमरा चालू है। पत्ती को साफ़ रोशनी में रखें।' : 'Camera active. Center leaf under daylight.');
      } else {
        setAnalysisError(
          isHindi
            ? 'इस ब्राउज़र में कैमरा उपलब्ध नहीं है। कृपया फोटो अपलोड करें।'
            : 'Camera not detected here. Upload a leaf photo or load the sample leaf.'
        );
      }
    } catch {
      setAnalysisError(
        isHindi
          ? 'कैमरा अनुमति नहीं मिली। कृपया अपने फ़ोन से फोटो चुनें।'
          : 'Camera permission denied or unavailable. Please upload a leaf photo.'
      );
    }
  };

  const captureCameraFrame = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        setPreviewImage(compressCanvasSnapshot(canvas, 1280, 0.78));
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    setPhotoReady(true);
    setAnalysisError(null);
    onShowToast(isHindi ? 'पत्ती की तस्वीर ली गई।' : 'Leaf snapshot captured.');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDiagnosisStage('preparing');
    setAnalysisError(null);
    try {
      const compressed = await validateAndCompressImage(file, {
        maxWidth: 1280,
        maxHeight: 1280,
        quality: 0.78
      });
      setPreviewImage(compressed);
      setPhotoReady(true);
      setIsCameraActive(false);
      setDiagnosisStage('idle');
      onShowToast(isHindi ? 'पत्ती की फोटो तैयार है।' : 'Leaf image compressed and ready.');
    } catch (err: any) {
      setDiagnosisStage('idle');
      setAnalysisError(
        err?.message ||
          (isHindi
            ? 'यह फ़ाइल उपयोग नहीं हो सकी। कृपया साफ़ JPG या PNG फ़ोटो चुनें।'
            : 'Could not read image file. Please select a valid JPG, PNG, or WebP leaf photo.')
      );
    } finally {
      e.target.value = '';
    }
  };

  const openRegionalReference = (cropName: string = selectedCropHint) => {
    const match =
      SAMPLE_DIAGNOSES.find((s) => s.cropName.toLowerCase() === cropName.toLowerCase()) ||
      SAMPLE_DIAGNOSES[0];
    onSetDiagnosis(match);
    onNavigate('s-result');
  };

  const runAnalysisWithPreset = (diag: CropDiagnosis) => {
    setAnalysisError(null);
    setPreviewImage(null);
    setPhotoReady(true);
    setIsCameraActive(false);
    setSelectedCropHint(diag.cropName);
    setDiagnosisStage('ready');
    onSetDiagnosis(diag);
    onNavigate('s-result');
  };

  const runLiveAnalysis = async () => {
    if (isAnalyzing) return;
    setAnalysisError(null);

    if (!previewImage) {
      openRegionalReference(selectedCropHint);
      return;
    }

    setUploadPercent(0);
    setDiagnosisStage('uploading');

    try {
      const res = await api.diagnoseCropBase64WithProgress(
        {
          imageBase64: previewImage,
          cropHint: selectedCropHint
        },
        {
          onUploadProgress: (pct) => setUploadPercent(pct),
          onUploadComplete: () => setDiagnosisStage('analyzing')
        }
      );

      if (res.success && res.data) {
        const d = res.data;
        const rawConf =
          typeof d.confidence === 'number' && !Number.isNaN(d.confidence) ? d.confidence : 0.85;
        const normalizedConfidence = rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf);
        const fallbackPreset =
          SAMPLE_DIAGNOSES.find((s) => s.cropName.toLowerCase() === selectedCropHint.toLowerCase()) ||
          SAMPLE_DIAGNOSES[0];

        const finalDiagnosis: CropDiagnosis = {
          ...fallbackPreset,
          id: d.id || `diag-${Date.now()}`,
          cropName: d.crop || selectedCropHint,
          diseaseName: d.disease || 'Detected Foliar Issue',
          scientificName: d.scientificName || 'Agricultural Pathology Assessment',
          severity:
            d.severity?.toLowerCase() === 'high' || d.severity?.toLowerCase() === 'severe'
              ? 'high'
              : d.severity?.toLowerCase() === 'moderate' || d.severity?.toLowerCase() === 'medium'
              ? 'medium'
              : 'low',
          confidence: Math.max(1, Math.min(99, normalizedConfidence)),
          detectedVisual:
            selectedCropHint === 'Tomato'
              ? '🍅'
              : selectedCropHint === 'Wheat'
              ? '🌾'
              : selectedCropHint === 'Potato'
              ? '🥔'
              : '🍃',
          symptoms:
            Array.isArray(d.symptoms) && d.symptoms.length > 0
              ? d.symptoms
              : fallbackPreset.symptoms,
          causes:
            Array.isArray(d.possibleCauses) && d.possibleCauses.length > 0
              ? d.possibleCauses
              : fallbackPreset.causes,
          treatmentSteps:
            Array.isArray(d.treatment) && d.treatment.length > 0
              ? d.treatment
              : fallbackPreset.treatmentSteps,
          preventiveMeasures:
            Array.isArray(d.prevention) && d.prevention.length > 0
              ? d.prevention
              : fallbackPreset.preventiveMeasures,
          organicRemedies:
            Array.isArray(d.organicTreatment) && d.organicTreatment.length > 0
              ? d.organicTreatment
              : fallbackPreset.organicRemedies,
          chemicalRemedies:
            Array.isArray(d.chemicalTreatment) && d.chemicalTreatment.length > 0
              ? d.chemicalTreatment
              : fallbackPreset.chemicalRemedies,
          urgencyDays: '24-48 hours',
          hindiNarration: `आपकी ${selectedCropHint} की फसल में लक्षण मिले हैं। कृपया उपचार निर्देशों का पालन करें।`,
          englishNarration: `Symptoms observed in your ${selectedCropHint} crop. Follow prescribed bio or standard spray guidance.`
        };

        setDiagnosisStage('ready');
        onSetDiagnosis(finalDiagnosis);
        onNavigate('s-result');
        return;
      }

      throw new Error(res.message || 'Server did not return a crop analysis result.');
    } catch (apiErr: any) {
      setDiagnosisStage('error');
      setAnalysisError(
        apiErr?.message ||
          (isHindi
            ? 'लाइव सर्वर जांच पूरी नहीं हो सकी। इंटरनेट जांचें और फिर प्रयास करें।'
            : 'Live leaf analysis failed to complete. Check your connection and retry, or open the offline regional guide.')
      );
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Header Banner */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#347A45] border border-[#D99B36]/40 flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-serif-soil text-xl sm:text-2xl font-bold text-white">
                {isHindi ? 'AI फसल डॉक्टर (प्राथमिक जांच)' : 'AI Crop Doctor'}
              </h1>
              <p className="text-sm text-[#F8F6EF]/85 mt-0.5 leading-snug">
                {isHindi
                  ? 'सलाह मात्र: लैब जांच नहीं — बड़े प्रकोप पर KVK विशेषज्ञ से पुष्टि करें'
                  : 'AI Crop Screening (Advisory Only — Not a Lab Diagnosis)'}
              </p>
            </div>
          </div>

          <TactileButton
            onClick={() => onStartVoice('crop')}
            className="w-full sm:w-auto min-h-[48px] px-4 rounded-xl bg-[#D99B36] hover:bg-[#c58a2b] text-[#183D2A] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <Mic className="w-4 h-4" />
            </motion.span>
            <span>{isHindi ? 'बोलकर लक्षण बताएं' : 'Describe via Voice'}</span>
          </TactileButton>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-6">
        {analysisError && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-xl bg-[var(--coral-pale)] border border-[var(--coral)]/40 text-sm text-[var(--coral)] space-y-2.5"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="flex-1 font-medium leading-snug">{analysisError}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {previewImage && (
                <TactileButton
                  onClick={runLiveAnalysis}
                  className="min-h-[48px] px-3.5 rounded-xl bg-[#183D2A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#D99B36]" />
                  <span>{isHindi ? 'फिर जांचें' : 'Retry Analysis'}</span>
                </TactileButton>
              )}
              {previewImage && (
                <TactileButton
                  onClick={() => openRegionalReference(selectedCropHint)}
                  className="min-h-[48px] px-3.5 rounded-xl bg-[var(--leaf-pale)] border border-[#347A45]/30 text-xs font-bold text-[var(--leaf)] flex items-center gap-1.5 cursor-pointer"
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>{isHindi ? 'ऑफ़लाइन संदर्भ गाइड देखें' : 'Open Offline Reference'}</span>
                </TactileButton>
              )}
              <TactileButton
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[48px] px-3.5 rounded-xl bg-[var(--white)] border border-[var(--coral)]/40 text-xs font-bold text-[var(--text)] flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--leaf)]" />
                <span>{isHindi ? 'गैलरी से फोटो चुनें' : 'Upload Leaf Photo'}</span>
              </TactileButton>
              <TactileButton
                onClick={() => {
                  setPreviewImage(AGRI_IMAGES.cropDoctorLeafScan);
                  setPhotoReady(true);
                  setAnalysisError(null);
                  onShowToast(isHindi ? 'नमूना पत्ती लोड की गई।' : 'Sample leaf scan loaded.');
                }}
                className="min-h-[48px] px-3.5 rounded-xl bg-[var(--leaf-pale)] border border-[#347A45]/30 text-xs font-bold text-[var(--leaf)] flex items-center gap-1.5 cursor-pointer"
              >
                <span>🍃</span>
                <span>{isHindi ? 'नमूना पत्ती आज़माएं' : 'Try Sample Leaf'}</span>
              </TactileButton>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: 3-Step Scan Flow */}
          <div className="lg:col-span-7 space-y-4">
            {/* Step 1: 4-Column Crop Grid */}
            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[var(--text)]">
                  {isHindi ? '1. फसल चुनें' : '1. Select Crop'}
                </h2>
                <span className="text-sm font-bold text-[var(--leaf)]">{selectedCropHint}</span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                {CROP_HINTS.map((crop) => {
                  const selected = selectedCropHint === crop.id;
                  return (
                    <TactileButton
                      key={crop.id}
                      onClick={() => setSelectedCropHint(crop.id)}
                      className={`min-h-[68px] p-1.5 sm:p-2.5 rounded-xl border text-center flex flex-col items-center justify-center transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[var(--leaf-pale)] border-[#347A45] text-[var(--text)] font-bold shadow-xs'
                          : 'bg-[var(--cream2)] border-[var(--border)] text-[var(--text2)] hover:bg-[var(--leaf-pale)]/50'
                      }`}
                    >
                      <motion.span
                        whileTap={ICON_BOUNCE_WHILE_TAP}
                        className="text-xl sm:text-2xl block leading-none"
                      >
                        {crop.emoji}
                      </motion.span>
                      <span className="text-xs block truncate w-full mt-1">
                        {isHindi ? crop.labelHi : crop.label}
                      </span>
                    </TactileButton>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Large Full-Width Camera & Upload Buttons */}
            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[var(--text)]">
                  {isHindi ? '2. पत्ती की फोटो लें' : '2. Leaf Photo'}
                </h2>
                {photoReady && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--leaf)]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isHindi ? 'तैयार' : 'Ready'}</span>
                  </span>
                )}
              </div>

              <div
                className={`border-2 border-dashed rounded-2xl p-3.5 sm:p-4 text-center bg-[var(--cream2)] ${
                  photoReady ? 'border-[#347A45]' : 'border-[var(--border)]'
                }`}
              >
                {isCameraActive ? (
                  <div className="relative rounded-xl overflow-hidden mb-3 bg-black max-h-60 flex items-center justify-center">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-56 object-cover" />
                    <TactileButton
                      onClick={captureCameraFrame}
                      className="absolute bottom-3 min-h-[48px] px-5 rounded-xl bg-[#347A45] hover:bg-[#2A6839] text-white text-sm font-bold shadow-md cursor-pointer flex items-center gap-2"
                    >
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                        <Camera className="w-4 h-4" />
                      </motion.span>
                      <span>{isHindi ? 'फोटो खींचें' : 'Capture Photo'}</span>
                    </TactileButton>
                  </div>
                ) : previewImage ? (
                  <div className="relative mb-3 max-w-xs mx-auto rounded-xl overflow-hidden border border-[#347A45]">
                    <SafeImage
                      src={previewImage}
                      alt="Selected leaf specimen"
                      className="w-full h-44 object-cover"
                      fallbackText="🍃"
                    />
                    <TactileButton
                      onClick={() => {
                        setPreviewImage(null);
                        setPhotoReady(false);
                      }}
                      aria-label="Remove leaf photo"
                      className="absolute top-2 right-2 min-h-[48px] min-w-[48px] bg-black/75 text-white rounded-xl flex items-center justify-center cursor-pointer"
                    >
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                        <X className="w-4 h-4" />
                      </motion.span>
                    </TactileButton>
                  </div>
                ) : (
                  <div className="py-3 space-y-1.5">
                    <Camera className="w-8 h-8 text-[var(--leaf)] mx-auto" />
                    <div className="text-sm font-bold text-[var(--text)]">
                      {isHindi ? 'संक्रमित पत्ती की साफ़ तस्वीर लें' : 'Take a clear photo of one leaf'}
                    </div>
                    <p className="text-sm text-[var(--text3)] max-w-sm mx-auto leading-snug">
                      {isHindi ? 'दिन की रोशनी में जांच सबसे सटीक होती है।' : 'Natural daylight gives the clearest result.'}
                    </p>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div className="rounded-xl bg-[var(--amber-pale)] border border-[#D99B36]/40 p-3 text-xs text-[var(--text2)] space-y-1">
                  <div className="font-bold text-[var(--amber-dark)]">
                    {isHindi ? 'कैमरा अनुमति क्यों आवश्यक है?' : 'Camera Access & Permissions'}
                  </div>
                  <p className="leading-snug">
                    {isHindi
                      ? 'फसल के पत्तों में बीमारी (जैसे ब्लाइट या कीट) की पहचान करने के लिए कैमरा आवश्यक है। अनुमति न मिलने पर आप नीचे दिए गए बटन से सीधे गैलरी से फोटो अपलोड कर सकते हैं।'
                      : 'Camera access is requested solely to capture close-up leaf photos for AI pathology analysis. If camera permission is denied or unavailable, you can instantly upload from your photo library or use the sample leaf.'}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 mt-3">
                  <TactileButton
                    onClick={startLiveCamera}
                    className="w-full min-h-[52px] px-4 rounded-xl bg-[#183D2A] hover:bg-[#24573B] text-white text-sm font-bold flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Camera className="w-5 h-5 text-[#D99B36]" />
                    </motion.span>
                    <span>{isHindi ? 'कैमरा खोलें' : 'Open Camera'}</span>
                  </TactileButton>

                  <TactileButton
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full min-h-[52px] px-4 rounded-xl bg-[var(--white)] border border-[var(--border)] hover:bg-[var(--leaf-pale)] text-sm font-bold text-[var(--text)] flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Upload className="w-5 h-5 text-[var(--leaf)]" />
                    </motion.span>
                    <span>{isHindi ? 'गैलरी से फोटो अपलोड करें' : 'Upload Leaf Photo'}</span>
                  </TactileButton>

                  <TactileButton
                    onClick={() => {
                      setPreviewImage(AGRI_IMAGES.cropDoctorLeafScan);
                      setPhotoReady(true);
                      setAnalysisError(null);
                      onShowToast(isHindi ? 'नमूना पत्ती लोड की गई।' : 'Sample leaf scan loaded.');
                    }}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[var(--leaf-pale)] border border-[#347A45]/30 text-sm font-bold text-[var(--leaf)] hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                      🍃
                    </motion.span>
                    <span>{isHindi ? 'नमूना पत्ती से जांचें' : 'Try Sample Leaf Photo'}</span>
                  </TactileButton>
                </div>
              </div>
            </div>

            {/* Step 3: Run Diagnosis */}
            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
              <h2 className="text-sm font-bold text-[var(--text)]">
                {isHindi ? '3. जांच शुरू करें' : '3. Run Diagnosis'}
              </h2>

              {diagnosisStage === 'preparing' ? (
                <div className="p-4 rounded-xl bg-[#183D2A] text-white flex items-center justify-between text-sm">
                  <span className="font-bold flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-[#D99B36]" />
                    <span>{isHindi ? 'पत्ती की फोटो तैयार हो रही है...' : 'Compressing & validating photo...'}</span>
                  </span>
                </div>
              ) : isAnalyzing ? (
                <div className="p-4 rounded-xl bg-[#183D2A] text-white space-y-2.5" aria-live="polite">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#D99B36]" />
                      <span>
                        {diagnosisStage === 'uploading'
                          ? isHindi
                            ? 'फोटो सर्वर पर अपलोड हो रही है...'
                            : `Uploading ${selectedCropHint} photo...`
                          : isHindi
                          ? `${selectedCropHint} के लक्षणों का विश्लेषण जारी है...`
                          : `Analyzing ${selectedCropHint} symptoms...`}
                      </span>
                    </span>
                    <span className="font-mono text-[#D99B36] tabular-nums">
                      {diagnosisStage === 'uploading' ? `${uploadPercent}%` : 'Server'}
                    </span>
                  </div>
                  {diagnosisStage === 'uploading' && (
                    <div className="h-2 bg-white/15 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#D99B36] transition-[width] duration-150"
                        style={{ width: `${uploadPercent}%` }}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <TactileButton
                  onClick={runLiveAnalysis}
                  className="w-full min-h-[52px] px-5 rounded-xl bg-[#347A45] hover:bg-[#2A6839] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Sparkles className="w-5 h-5 text-[#D99B36]" />
                  </motion.span>
                  <span>
                    {photoReady && previewImage
                      ? isHindi
                        ? `${selectedCropHint} की लाइव जांच करें`
                        : `Analyze ${selectedCropHint} Photo`
                      : isHindi
                      ? `${selectedCropHint} संदर्भ गाइड देखें`
                      : `Open ${selectedCropHint} Reference Guide`}
                  </span>
                </TactileButton>
              )}
            </div>
          </div>

          {/* Right Column: Sample Clinical Presets & Diagnosis History */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
              <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                {isHindi ? 'त्वरित नमूना मामले' : 'Quick Sample Cases'}
              </h3>
              <p className="text-sm text-[var(--text3)] leading-snug">
                {isHindi
                  ? 'आम फसल रोगों की उदाहरण रिपोर्ट तुरंत देखें।'
                  : 'View example treatment guides for common crop issues.'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SAMPLE_DIAGNOSES.map((diag) => (
                  <TactileButton
                    key={diag.id}
                    onClick={() => runAnalysisWithPreset(diag)}
                    className="min-h-[60px] sm:min-h-[84px] p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)] hover:border-[#347A45] flex sm:flex-col items-center justify-between sm:justify-center gap-3 sm:gap-1 text-left sm:text-center cursor-pointer"
                  >
                    <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1 min-w-0">
                      <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="text-2xl shrink-0 inline-block">
                        {diag.detectedVisual}
                      </motion.span>
                      <div className="text-sm font-bold text-[var(--text)] truncate">{diag.cropName}</div>
                    </div>
                    <div className="text-xs font-bold text-[var(--coral)] uppercase shrink-0">
                      {diag.severity}
                    </div>
                  </TactileButton>
                ))}
              </div>
            </div>

            <div className="bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-soil text-base font-bold text-[var(--text)] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[var(--leaf)]" />
                  <span>{isHindi ? 'पिछली जांच रिपोर्ट' : 'Saved History'}</span>
                </h3>
                {historyLoading && <RefreshCw className="w-4 h-4 animate-spin text-[var(--text3)]" />}
              </div>

              {historyList.length > 0 ? (
                <div className="space-y-2">
                  {historyList.map((item) => {
                    const matchedPreset =
                      SAMPLE_DIAGNOSES.find((d) => d.cropName.toLowerCase() === item.crop.toLowerCase()) ||
                      SAMPLE_DIAGNOSES[0];
                    const histConf =
                      item.confidence <= 1 ? Math.round(item.confidence * 100) : Math.round(item.confidence);
                    return (
                      <TactileCard
                        key={item.id}
                        onClick={() => {
                          onSetDiagnosis({
                            ...matchedPreset,
                            id: item.id,
                            cropName: item.crop,
                            diseaseName: item.disease,
                            confidence: histConf
                          });
                          onNavigate('s-result');
                        }}
                        className="p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)] hover:border-[#347A45] flex items-center justify-between gap-3 text-sm cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[var(--text)] truncate">
                            {item.crop} — {item.disease}
                          </div>
                          <div className="text-xs text-[var(--text3)]">
                            {item.severity} · {histConf}% match
                          </div>
                        </div>
                        <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0 text-[var(--leaf)]">
                          <Sparkles className="w-4 h-4" />
                        </motion.span>
                      </TactileCard>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl bg-[var(--cream2)] border border-[var(--border)] p-4 text-center space-y-2.5">
                  <p className="text-sm text-[var(--text2)] leading-snug">
                    {isHindi
                      ? 'अभी कोई सहेजी गई जांच नहीं है। नमूना रिपोर्ट देखें।'
                      : 'No saved scans yet. Open an example report below.'}
                  </p>
                  <TactileButton
                    onClick={() => {
                      onSetDiagnosis(SAMPLE_DIAGNOSES[0]);
                      onNavigate('s-result');
                    }}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[var(--white)] border border-[var(--border)] hover:bg-[var(--leaf-pale)] text-sm font-bold text-[var(--text)] cursor-pointer flex items-center justify-center gap-2"
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <Stethoscope className="w-4 h-4 text-[var(--leaf)]" />
                    </motion.span>
                    <span>{isHindi ? 'नमूना रिपोर्ट खोलें' : 'Open Sample Report'}</span>
                  </TactileButton>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

