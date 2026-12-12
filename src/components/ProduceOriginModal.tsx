import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ProduceItem, ProduceTraceabilityData } from '../types';
import { PRODUCE_TRACEABILITY_DATABASE } from '../data/agriData';
import {
  X,
  ShieldCheck,
  QrCode,
  MapPin,
  CheckCircle2,
  Clock,
  Camera,
  Copy,
  ExternalLink,
  Leaf
} from 'lucide-react';
import {
  BottomSheetModal,
  TactileButton,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface ProduceOriginModalProps {
  isOpen: boolean;
  produce?: ProduceItem | null;
  onClose: () => void;
  onShowToast: (msg: string) => void;
  onOpenQRScanner?: () => void;
}

export const ProduceOriginModal: React.FC<ProduceOriginModalProps> = ({
  isOpen,
  produce,
  onClose,
  onShowToast,
  onOpenQRScanner
}) => {
  const [selectedProduceId, setSelectedProduceId] = useState<string>(produce?.id || 'prod-1');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'journey' | 'farmer' | 'lab'>('journey');

  React.useEffect(() => {
    if (produce?.id && PRODUCE_TRACEABILITY_DATABASE[produce.id]) {
      setSelectedProduceId(produce.id);
    }
  }, [produce]);

  const traceData: ProduceTraceabilityData =
    PRODUCE_TRACEABILITY_DATABASE[selectedProduceId] ||
    PRODUCE_TRACEABILITY_DATABASE['prod-1'];

  const handleScanClick = () => {
    if (onOpenQRScanner) {
      onOpenQRScanner();
      return;
    }
    setIsScanning(true);
    onShowToast('Point camera at produce QR code label...');
    setTimeout(() => {
      setIsScanning(false);
      const keys = Object.keys(PRODUCE_TRACEABILITY_DATABASE);
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      setSelectedProduceId(randomKey);
      onShowToast(`QR Loaded: ${PRODUCE_TRACEABILITY_DATABASE[randomKey].produceName}`);
    }, 1200);
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard?.writeText(hash);
    onShowToast('Batch reference hash copied to clipboard.');
  };

  return (
    <BottomSheetModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="sm:max-w-lg"
      ariaLabel="Produce origin and traceability"
    >
      <div className="bg-[var(--cream)] flex flex-col overflow-x-hidden">
        {/* Header */}
        <div className="p-4 flex items-center justify-between gap-2 bg-[#183D2A] text-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#347A45] flex items-center justify-center text-[#D99B36] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif-soil text-base font-bold text-white truncate">
                Produce Origin & Traceability
              </h3>
              <p className="text-xs text-white/75 font-mono truncate">
                SoilChain Batch Ledger · Provenance Log
              </p>
            </div>
          </div>

          <TactileButton
            onClick={onClose}
            aria-label="Close produce origin modal"
            className="min-w-[48px] min-h-[48px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <X className="w-5 h-5" />
            </motion.span>
          </TactileButton>
        </div>

        {/* Produce Switcher & QR Scanner Bar */}
        <div className="p-3 bg-[var(--cream2)] border-b border-[var(--border)] flex items-center justify-between gap-2 shrink-0">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
            {[
              { id: 'prod-1', label: '🍅 Tomato' },
              { id: 'prod-2', label: '🥬 Palak' },
              { id: 'prod-3', label: '🥔 Potato' },
              { id: 'prod-4', label: '🧅 Onion' },
              { id: 'prod-6', label: '🌾 Wheat' }
            ].map((chip) => (
              <TactileButton
                key={chip.id}
                onClick={() => setSelectedProduceId(chip.id)}
                className={`min-h-[48px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer shrink-0 ${
                  selectedProduceId === chip.id
                    ? 'bg-[#347A45] text-white shadow-xs'
                    : 'bg-[var(--white)] text-[var(--text2)] border border-[var(--border)] hover:bg-[var(--leaf-pale)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                  {chip.label}
                </motion.span>
              </TactileButton>
            ))}
          </div>

          <TactileButton
            onClick={handleScanClick}
            disabled={isScanning}
            className="min-h-[48px] px-3 py-1.5 rounded-xl bg-[#183D2A] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-[#23543B] shrink-0 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <Camera className="w-4 h-4 text-[#D99B36]" />
            </motion.span>
            <span>{isScanning ? 'Scanning...' : 'Scan QR'}</span>
          </TactileButton>
        </div>

        {/* Trace Content */}
        <div className="p-4 space-y-3.5">
          {/* Main Lot Summary Card */}
          <div className="bg-[var(--white)] rounded-2xl p-4 border border-[var(--border)] shadow-xs space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-[var(--leaf-pale)] border border-[#347A45]/25 flex items-center justify-center text-3xl shrink-0">
                  {traceData.emoji}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-serif-soil text-base font-bold text-[var(--text)]">
                      {traceData.produceName}
                    </h4>
                    <span className="bg-[var(--leaf-pale)] text-[var(--leaf2)] text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified Batch
                    </span>
                  </div>
                  <div className="text-xs font-mono text-[var(--text3)] mt-0.5 tabular-nums truncate">
                    Batch: <span className="font-bold text-[var(--text)]">{traceData.batchNumber}</span>
                  </div>
                </div>
              </div>

              <TactileButton
                onClick={() => onShowToast('Batch provenance certificate ID: ' + traceData.batchNumber)}
                className="min-w-[48px] min-h-[48px] bg-[var(--cream)] p-1.5 rounded-xl border border-[var(--border)] flex items-center justify-center hover:border-[#347A45] cursor-pointer shrink-0"
                title="View batch QR details"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <QrCode className="w-6 h-6 text-[var(--text)]" />
                </motion.span>
              </TactileButton>
            </div>

            <div className="pt-2.5 border-t border-[var(--border)] bg-[var(--cream2)] rounded-xl p-2.5 text-xs font-mono text-[var(--text2)] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text3)]">Ledger Ref:</span>
                <TactileButton
                  onClick={() => handleCopyHash(traceData.blockHash)}
                  className="min-h-[48px] px-2 flex items-center gap-1.5 text-[var(--leaf2)] hover:underline font-bold cursor-pointer rounded-lg"
                >
                  <span>{traceData.blockHash.substring(0, 14)}...</span>
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    <Copy className="w-3.5 h-3.5" />
                  </motion.span>
                </TactileButton>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text3)]">Registry:</span>
                <span className="text-[var(--text)] font-bold truncate">{traceData.contractAddress}</span>
              </div>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="grid grid-cols-3 bg-[var(--cream2)] p-1 rounded-xl border border-[var(--border)] text-center text-xs font-bold gap-1">
            {[
              { id: 'journey' as const, label: 'Transit' },
              { id: 'farmer' as const, label: 'Farm Origin' },
              { id: 'lab' as const, label: 'Lab & Quality' }
            ].map((tab) => (
              <TactileButton
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[48px] py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#183D2A] text-white shadow-xs'
                    : 'text-[var(--text2)] hover:text-[var(--text)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-block">
                  {tab.label}
                </motion.span>
              </TactileButton>
            ))}
          </div>

          {activeTab === 'journey' && (
            <div className="bg-[var(--white)] rounded-2xl p-4 border border-[var(--border)] shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h5 className="font-serif-soil text-sm font-bold text-[var(--text)]">
                  Cold-Chain Transit Checkpoints
                </h5>
                <span className="text-xs bg-[var(--leaf-pale)] text-[var(--leaf2)] font-bold px-2.5 py-0.5 rounded-md tabular-nums shrink-0">
                  10°C–13°C
                </span>
              </div>

              <div className="space-y-3 relative pl-1">
                <div className="absolute left-[15px] top-3 bottom-3 w-0.5 bg-[var(--leaf-pale)] z-0" />

                {traceData.transitHistory.map((step, idx) => {
                  const isDone = step.status === 'completed';
                  const isCurrent = step.status === 'current';

                  return (
                    <div key={step.id} className="flex items-start gap-3 relative z-10">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          isDone
                            ? 'bg-[#347A45] text-white'
                            : isCurrent
                            ? 'bg-[#D99B36] text-[#183D2A] ring-4 ring-[var(--amber-pale)]'
                            : 'bg-[var(--leaf-pale)] text-[var(--leaf2)]'
                        }`}
                      >
                        {isDone ? '✓' : idx + 1}
                      </div>

                      <div className="flex-1 min-w-0 bg-[var(--cream2)] rounded-xl p-3 border border-[var(--border)] text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="font-bold text-[var(--text)] truncate">
                            {step.stage}
                          </strong>
                          <span className="text-xs text-[var(--text3)] flex items-center gap-1 font-medium shrink-0">
                            <Clock className="w-3 h-3" />
                            <span>{step.timestamp}</span>
                          </span>
                        </div>

                        <div className="text-xs text-[var(--leaf2)] font-semibold mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{step.location}</span>
                        </div>

                        <p className="text-sm text-[var(--text2)] mt-1 leading-relaxed">
                          {step.details}
                        </p>

                        <div className="mt-2 pt-1.5 border-t border-[var(--border)] flex items-center justify-between text-xs font-mono text-[var(--text3)] gap-2">
                          <span className="truncate">Handler: {step.handler}</span>
                          {step.temperature && (
                            <span className="text-[var(--leaf2)] font-bold bg-[var(--white)] px-2 py-0.5 rounded border border-[var(--border)] tabular-nums shrink-0">
                              {step.temperature}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'farmer' && (
            <div className="bg-[var(--white)] rounded-2xl p-4 border border-[var(--border)] shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[var(--cream2)] border-2 border-[#347A45]/40 flex items-center justify-center text-2xl shrink-0">
                  👨‍🌾
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h5 className="font-serif-soil text-base font-bold text-[var(--text)]">
                      {traceData.farmer.name}
                    </h5>
                    <span className="bg-[var(--leaf-pale)] text-[var(--leaf2)] text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Aadhaar {traceData.farmer.aadhaarStatus}</span>
                    </span>
                  </div>
                  <div className="text-sm text-[var(--text3)] mt-0.5">
                    {traceData.farmer.village}, {traceData.farmer.district}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[var(--cream2)] p-3 rounded-xl border border-[var(--border)]">
                  <div className="text-xs text-[var(--text3)] uppercase">Farm Size</div>
                  <div className="font-serif-soil text-base font-extrabold text-[var(--text)] mt-0.5 tabular-nums">
                    {traceData.farmer.farmSizeAcres} Acres
                  </div>
                </div>

                <div className="bg-[var(--cream2)] p-3 rounded-xl border border-[var(--border)]">
                  <div className="text-xs text-[var(--text3)] uppercase">Soil Health</div>
                  <div className="font-bold text-sm text-[var(--leaf2)] mt-0.5 truncate">
                    {traceData.farmer.soilType}
                  </div>
                </div>
              </div>

              <div className="bg-[var(--leaf-pale)] rounded-xl p-3 border border-[#347A45]/20 text-sm space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-[var(--leaf2)]">
                  <Leaf className="w-4 h-4" />
                  <span>Cultivation Standards</span>
                </div>
                <p className="text-sm text-[var(--text2)] leading-relaxed">
                  Field nourished with vermicompost and organic manure using drip irrigation.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'lab' && (
            <div className="bg-[var(--white)] rounded-2xl p-4 border border-[var(--border)] shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h5 className="font-serif-soil text-sm font-bold text-[var(--text)]">
                  Quality Inspection Summary
                </h5>
                <span className="text-[11px] bg-[var(--leaf-pale)] text-[var(--leaf2)] font-bold px-2 py-0.5 rounded-md shrink-0">
                  ISO/IEC 17025 Ref
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[var(--cream2)] p-3 rounded-xl border border-[var(--border)]">
                  <div className="text-xs text-[var(--text3)] uppercase">Harvest Time</div>
                  <div className="font-bold text-sm text-[var(--text)] mt-0.5 tabular-nums">
                    {traceData.harvest.exactTime}
                  </div>
                  <div className="text-xs text-[var(--text3)]">{traceData.harvest.date}</div>
                </div>

                <div className="bg-[var(--cream2)] p-3 rounded-xl border border-[var(--border)]">
                  <div className="text-xs text-[var(--text3)] uppercase">Sorting Grade</div>
                  <div className="font-bold text-sm text-[var(--leaf2)] mt-0.5">
                    {traceData.harvest.grade}
                  </div>
                  <div className="text-xs text-[var(--text3)]">Market Ready</div>
                </div>

                <div className="bg-[var(--cream2)] p-3 rounded-xl border border-[var(--border)]">
                  <div className="text-xs text-[var(--text3)] uppercase">Moisture</div>
                  <div className="font-bold text-sm text-[var(--text)] mt-0.5 tabular-nums">
                    {traceData.harvest.moisturePercent}%
                  </div>
                  <div className="text-xs text-[var(--leaf2)]">Optimal range</div>
                </div>

                <div className="bg-[var(--cream2)] p-3 rounded-xl border border-[var(--border)]">
                  <div className="text-xs text-[var(--text3)] uppercase">Chemical Residue</div>
                  <div className="font-bold text-sm text-[var(--leaf2)] mt-0.5 tabular-nums">
                    {traceData.harvest.chemicalResiduePPM} PPM
                  </div>
                  <div className="text-xs text-[var(--leaf2)]">Within safe limits</div>
                </div>
              </div>

              <div className="bg-[var(--cream2)] rounded-xl p-3 border border-[var(--border)] text-xs text-[var(--text2)] space-y-1 font-mono">
                <div className="font-bold text-[var(--text)]">
                  Lab: {traceData.harvest.certificationLab}
                </div>
                <div className="text-[var(--text3)]">
                  Ref ID: CERT-MP-94821-V2
                </div>
              </div>
            </div>
          )}

          <TactileButton
            onClick={() => onShowToast('Batch certificate saved: ' + traceData.batchNumber)}
            className="w-full min-h-[48px] py-2.5 rounded-xl text-sm font-bold bg-[#183D2A] hover:bg-[#23543B] text-white shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <ExternalLink className="w-4 h-4 text-[#D99B36]" />
            </motion.span>
            <span>Save Batch Certificate</span>
          </TactileButton>
        </div>
      </div>
    </BottomSheetModal>
  );
};
