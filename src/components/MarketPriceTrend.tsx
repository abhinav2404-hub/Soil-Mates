import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  AreaChart,
  ReferenceDot
} from 'recharts';
import { Calendar, ArrowUpRight, ArrowDownRight, LineChart as LineChartIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { MANDI_PRICES } from '../data/agriData';
import { MandiPriceItem } from '../types';
import { TactileButton, ICON_BOUNCE_WHILE_TAP } from './MotionPrimitives';

interface MarketPriceTrendProps {
  rates?: MandiPriceItem[];
  selectedCropId?: string;
  onSelectCrop?: (crop: MandiPriceItem) => void;
  className?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  unit?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    const dataPoint = payload[0].payload;
    const priceVal = payload[0].value;
    const avgVal = dataPoint.mandiAverage ?? dataPoint.mandiAvg;
    return (
      <div className="bg-[#183D2A] text-[#F8F6EF] p-3 rounded-xl text-xs shadow-lg border border-white/15">
        <div className="font-bold flex items-center gap-1.5 text-xs border-b border-white/15 pb-1.5 mb-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#D99B36]" />
          <span>{dataPoint.fullDate || label}</span>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between items-center gap-4">
            <span className="text-white/75">Mandi Rate:</span>
            <span className="font-bold text-white tabular-nums">
              ₹{priceVal} {unit || ''}
            </span>
          </div>
          {avgVal ? (
            <div className="flex justify-between items-center gap-4 text-[#D99B36]">
              <span>State Avg:</span>
              <span className="font-semibold tabular-nums">₹{Math.round(avgVal)}</span>
            </div>
          ) : null}
        </div>
      </div>
    );
  }
  return null;
};

export const MarketPriceTrend: React.FC<MarketPriceTrendProps> = ({
  rates = MANDI_PRICES,
  selectedCropId: controlledId,
  onSelectCrop,
  className = ''
}) => {
  const [internalId, setInternalId] = useState<string>(rates[0]?.id || 'm-1');
  const activeId = controlledId || internalId;
  const activeCrop = rates.find((m) => m.id === activeId) || rates[0] || MANDI_PRICES[0];
  const historyData = activeCrop.history || [];

  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(() =>
    Math.max(0, historyData.length - 1)
  );

  useEffect(() => {
    setSelectedDayIdx(Math.max(0, historyData.length - 1));
  }, [activeCrop.id, historyData.length]);

  const prices = historyData.map((h) => h.price);
  const minPrice = prices.length ? Math.min(...prices) : activeCrop.price;
  const maxPrice = prices.length ? Math.max(...prices) : activeCrop.price;
  const isUp = activeCrop.changeType === 'up';

  const safeIdx = Math.min(Math.max(0, selectedDayIdx), Math.max(0, historyData.length - 1));
  const selectedPoint = historyData[safeIdx];
  const selectedAvg = selectedPoint
    ? ((selectedPoint as any).mandiAverage ?? (selectedPoint as any).mandiAvg ?? activeCrop.price)
    : activeCrop.price;
  const deltaFromAvg = selectedPoint ? Math.round(selectedPoint.price - selectedAvg) : 0;
  const unitShort = activeCrop.unit.split('·')[0].trim();

  const handleChooseCrop = (crop: MandiPriceItem) => {
    setInternalId(crop.id);
    onSelectCrop?.(crop);
  };

  const handleChartPointer = (chartState: any) => {
    const idx = chartState?.activeTooltipIndex;
    if (typeof idx === 'number' && idx >= 0 && idx < historyData.length) {
      setSelectedDayIdx(idx);
    }
  };

  return (
    <div
      className={`bg-[var(--white)] rounded-2xl p-4 sm:p-5 border border-[var(--border)] space-y-4 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] flex items-center justify-center shrink-0">
            <LineChartIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-serif-soil text-base sm:text-lg font-bold text-[var(--text)] truncate">
              7-Day Mandi Price Trend
            </h3>
            <p className="text-xs text-[var(--text3)] truncate">
              {activeCrop.crop} · {activeCrop.mandi}
            </p>
          </div>
        </div>

        <div className="sm:text-right">
          <div className="font-serif-soil text-2xl font-bold text-[var(--text)] tabular-nums">
            ₹{activeCrop.price}
            <span className="text-xs font-normal text-[var(--text3)] ml-1">/{unitShort}</span>
          </div>
          <div
            className={`inline-flex items-center gap-1 text-xs font-bold mt-0.5 tabular-nums ${
              isUp ? 'text-[var(--leaf)]' : 'text-[var(--coral)]'
            }`}
          >
            {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            <span>
              {isUp ? '+' : '-'}
              {activeCrop.changePercent}% (7d)
            </span>
          </div>
        </div>
      </div>

      {/* Swipeable Commodity Selector */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {rates.slice(0, 6).map((crop) => {
          const isSelected = crop.id === activeCrop.id;
          return (
            <TactileButton
              key={crop.id}
              onClick={() => handleChooseCrop(crop)}
              className={`min-h-[48px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[#183D2A] text-white'
                  : 'bg-[var(--cream2)] text-[var(--text2)] border border-[var(--border)] hover:bg-[var(--leaf-pale)]'
              }`}
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP}>{crop.emoji}</motion.span>
              <span>{crop.crop}</span>
            </TactileButton>
          );
        })}
      </div>

      {/* Explicit Touch-Selected Day Feedback Strip */}
      {selectedPoint && (
        <div
          aria-live="polite"
          className="rounded-xl bg-[#183D2A] text-[#F8F6EF] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Calendar className="w-4 h-4 text-[#D99B36] shrink-0" />
            <span className="font-bold truncate">
              {selectedPoint.fullDate || selectedPoint.day}
            </span>
          </div>
          <div className="flex items-center gap-3 tabular-nums">
            <span>
              Rate: <strong className="text-white text-sm">₹{selectedPoint.price}</strong>/{unitShort}
            </span>
            <span className="text-[#D99B36] font-semibold">
              Avg: ₹{Math.round(selectedAvg)} ({deltaFromAvg >= 0 ? `+₹${deltaFromAvg}` : `-₹${Math.abs(deltaFromAvg)}`})
            </span>
          </div>
        </div>
      )}

      {/* Area Chart with clean 360px margins & tap feedback */}
      <div className="w-full h-52 sm:h-56 bg-[var(--cream2)] rounded-xl p-2.5 sm:p-3 border border-[var(--border)] min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={historyData}
            margin={{ top: 10, right: 8, left: -12, bottom: 0 }}
            onClick={handleChartPointer}
            onMouseMove={handleChartPointer}
          >
            <defs>
              <linearGradient id="mandiPriceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isUp ? '#347A45' : '#C0392B'} stopOpacity={0.35} />
                <stop offset="95%" stopColor={isUp ? '#347A45' : '#C0392B'} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
            <XAxis dataKey="day" interval={0} tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
            <YAxis
              width={42}
              tick={{ fontSize: 11, fill: 'var(--text3)' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => `₹${val}`}
              domain={['dataMin - 2', 'dataMax + 2']}
            />
            <Tooltip content={<CustomTooltip unit={unitShort} />} />
            <Area
              type="monotone"
              dataKey="price"
              stroke={isUp ? '#347A45' : '#C0392B'}
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#mandiPriceGrad)"
              activeDot={{
                r: 6,
                fill: isUp ? '#183D2A' : '#C0392B',
                stroke: '#FFFFFF',
                strokeWidth: 2
              }}
            />
            {selectedPoint && (
              <ReferenceDot
                x={selectedPoint.day}
                y={selectedPoint.price}
                r={5}
                fill="#D99B36"
                stroke="#183D2A"
                strokeWidth={2}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Touch-Friendly Day Selector Pills */}
      {historyData.length > 0 && (
        <div
          role="group"
          aria-label="Select chart day"
          className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {historyData.map((pt, idx) => {
            const active = idx === safeIdx;
            return (
              <TactileButton
                key={`${activeCrop.id}-${pt.day}-${idx}`}
                onClick={() => setSelectedDayIdx(idx)}
                aria-pressed={active}
                className={`min-h-[48px] min-w-[54px] px-2.5 py-1.5 rounded-xl border text-center shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#183D2A] text-white border-[#183D2A]'
                    : 'bg-[var(--cream2)] text-[var(--text2)] border-[var(--border)] hover:bg-[var(--leaf-pale)]'
                }`}
              >
                <span className="block text-[11px] font-bold leading-tight">{pt.day}</span>
                <span
                  className={`block text-xs font-extrabold tabular-nums mt-0.5 ${
                    active ? 'text-[#D99B36]' : 'text-[var(--text)]'
                  }`}
                >
                  ₹{pt.price}
                </span>
              </TactileButton>
            );
          })}
        </div>
      )}

      {/* 7-Day Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-center">
          <span className="text-xs text-[var(--text3)] block">7d Low</span>
          <span className="text-sm font-bold text-[var(--coral)] tabular-nums">₹{minPrice}</span>
        </div>
        <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-center">
          <span className="text-xs text-[var(--text3)] block">7d High</span>
          <span className="text-sm font-bold text-[var(--leaf)] tabular-nums">₹{maxPrice}</span>
        </div>
        <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-center">
          <span className="text-xs text-[var(--text3)] block">Demand</span>
          <span className="text-sm font-bold text-[var(--text)] truncate block">{activeCrop.demandStatus}</span>
        </div>
      </div>
    </div>
  );
};
