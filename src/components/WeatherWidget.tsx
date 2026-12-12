import React, { useState } from 'react';
import { CloudRain, Droplets, Thermometer, Wind, Sun, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { SupportedLanguage } from '../types';
import { TactileCard, ICON_BOUNCE_WHILE_TAP } from './MotionPrimitives';

interface WeatherData {
  city: string;
  temp: number;
  condition: string;
  conditionHi: string;
  humidity: number;
  rainProbability: number;
  windSpeed: number;
  advice: string;
  adviceHi: string;
  irrigationWindow: string;
  irrigationWindowHi: string;
}

const LOCATIONS: WeatherData[] = [
  {
    city: 'Vidisha / Sonpur, MP',
    temp: 29,
    condition: 'Sunny & Clear',
    conditionHi: 'साफ़ और धूप',
    humidity: 58,
    rainProbability: 12,
    windSpeed: 11,
    advice: 'Clear skies. Favorable for morning foliar spraying and wheat drying.',
    adviceHi: 'आसमान साफ़ है। सुबह के छिड़काव और गेहूं सुखाने के लिए अनुकूल मौसम।',
    irrigationWindow: 'Best irrigation: 6 PM – 8 PM',
    irrigationWindowHi: 'सिंचाई का सही समय: शाम 6 – 8 बजे'
  },
  {
    city: 'Bhopal Rural, MP',
    temp: 28,
    condition: 'Partly Cloudy',
    conditionHi: 'हल्के बादल',
    humidity: 65,
    rainProbability: 25,
    windSpeed: 14,
    advice: 'Mild humidity. Good window for transplanting nursery saplings.',
    adviceHi: 'मध्यम नमी। नर्सरी पौध रोपाई के लिए उपयुक्त समय।',
    irrigationWindow: 'Best irrigation: Early morning drip',
    irrigationWindowHi: 'सिंचाई का सही समय: सुबह की ड्रिप'
  },
  {
    city: 'Sehore Mandi Hub, MP',
    temp: 31,
    condition: 'Warm & Sunny',
    conditionHi: 'गर्म और धूप',
    humidity: 52,
    rainProbability: 8,
    windSpeed: 9,
    advice: 'Warm afternoon winds expected. Keep harvested crates shaded.',
    adviceHi: 'दोपहर में गर्म हवाएं चल सकती हैं। कटाई किए गए क्रेट छाया में रखें।',
    irrigationWindow: 'Best irrigation: Drip irrigation active',
    irrigationWindowHi: 'सिंचाई का सही समय: ड्रिप सिंचाई सक्रिय'
  },
  {
    city: 'Indore APMC, MP',
    temp: 30,
    condition: 'Mostly Clear',
    conditionHi: 'मुख्यतः साफ़',
    humidity: 55,
    rainProbability: 15,
    windSpeed: 12,
    advice: 'Stable transport weather for mandi dispatch trolleys.',
    adviceHi: 'मंडी परिवहन के लिए स्थिर और अनुकूल मौसम।',
    irrigationWindow: 'Best irrigation: Evening cycle',
    irrigationWindowHi: 'सिंचाई का सही समय: शाम का चक्र'
  }
];

interface WeatherWidgetProps {
  currentLanguage?: SupportedLanguage;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ currentLanguage = 'English' }) => {
  const [selectedLocationIndex, setSelectedLocationIndex] = useState(0);
  const data = LOCATIONS[selectedLocationIndex];
  const isHindi = currentLanguage === 'Hindi';

  return (
    <div className="rounded-2xl bg-[#183D2A] text-[#F8F6EF] p-3.5 sm:p-5 border border-[#24573B] shadow-sm">
      {/* Compact Header with Location Dropdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-white/15">
        <div className="flex items-center gap-2.5 min-w-0">
          <motion.div
            whileTap={ICON_BOUNCE_WHILE_TAP}
            className="w-9 h-9 rounded-xl bg-[#D99B36]/20 border border-[#D99B36]/30 flex items-center justify-center shrink-0"
          >
            <Sun className="w-5 h-5 text-[#D99B36]" />
          </motion.div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white tracking-tight truncate">
              {isHindi ? 'मौसम और सिंचाई सलाह' : 'Weather & Irrigation'}
            </h3>
            <p className="text-xs text-[#F8F6EF]/75 truncate">
              {isHindi ? data.conditionHi : data.condition}
            </p>
          </div>
        </div>

        <select
          aria-label="Select agricultural region"
          value={selectedLocationIndex}
          onChange={(e) => setSelectedLocationIndex(Number(e.target.value))}
          className="w-full sm:w-auto min-h-[48px] text-sm sm:text-xs bg-[#123021] border border-white/20 text-white rounded-xl px-3 py-2 outline-none font-semibold cursor-pointer focus:border-[#D99B36]"
        >
          {LOCATIONS.map((loc, i) => (
            <option key={loc.city} value={i} className="bg-[#183D2A] text-white">
              {loc.city}
            </option>
          ))}
        </select>
      </div>

      {/* Compact 2x2 / 4-col Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 py-3">
        <TactileCard className="rounded-xl bg-white/5 border border-white/10 p-2.5 flex items-center gap-2 cursor-pointer">
          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
            <Thermometer className="w-4 h-4 text-[#D99B36]" />
          </motion.span>
          <div className="min-w-0">
            <div className="text-xs text-white/75 truncate">{isHindi ? 'तापमान' : 'Temp'}</div>
            <div className="text-base font-bold text-white tabular-nums">{data.temp}°C</div>
          </div>
        </TactileCard>

        <TactileCard className="rounded-xl bg-white/5 border border-white/10 p-2.5 flex items-center gap-2 cursor-pointer">
          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
            <Droplets className="w-4 h-4 text-sky-300" />
          </motion.span>
          <div className="min-w-0">
            <div className="text-xs text-white/75 truncate">{isHindi ? 'नमी' : 'Humidity'}</div>
            <div className="text-base font-bold text-white tabular-nums">{data.humidity}%</div>
          </div>
        </TactileCard>

        <TactileCard className="rounded-xl bg-white/5 border border-white/10 p-2.5 flex items-center gap-2 cursor-pointer">
          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
            <CloudRain className="w-4 h-4 text-blue-300" />
          </motion.span>
          <div className="min-w-0">
            <div className="text-xs text-white/75 truncate">{isHindi ? 'बारिश' : 'Rain'}</div>
            <div className="text-base font-bold text-white tabular-nums">{data.rainProbability}%</div>
          </div>
        </TactileCard>

        <TactileCard className="rounded-xl bg-white/5 border border-white/10 p-2.5 flex items-center gap-2 cursor-pointer">
          <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
            <Wind className="w-4 h-4 text-[#63B376]" />
          </motion.span>
          <div className="min-w-0">
            <div className="text-xs text-white/75 truncate">{isHindi ? 'हवा' : 'Wind'}</div>
            <div className="text-base font-bold text-white tabular-nums">{data.windSpeed} km/h</div>
          </div>
        </TactileCard>
      </div>

      {/* Compact Advisory */}
      <div className="flex items-start gap-2.5 bg-[#123021] p-3 rounded-xl border border-white/10 text-sm leading-snug">
        <Info className="w-4 h-4 text-[#D99B36] shrink-0 mt-0.5" />
        <div className="space-y-1 min-w-0">
          <p className="text-[#F8F6EF] font-medium">{isHindi ? data.adviceHi : data.advice}</p>
          <p className="text-[#D99B36] text-xs font-semibold">
            {isHindi ? data.irrigationWindowHi : data.irrigationWindow}
          </p>
        </div>
      </div>
    </div>
  );
};

