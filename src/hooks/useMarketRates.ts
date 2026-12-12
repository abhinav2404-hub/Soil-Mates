import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { MANDI_PRICES } from '../data/agriData';
import { MandiPriceItem } from '../types';

const CACHE_KEY = 'soilMatesCachedMarketRates';

interface CachedRatesPayload {
  rates: MandiPriceItem[];
  provider: string;
  disclaimer: string;
  lastUpdated: string;
}

function readCachedRates(): CachedRatesPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.rates) && parsed.rates.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore storage read error
  }
  return null;
}

function saveCachedRates(rates: MandiPriceItem[], provider: string, disclaimer: string): string {
  const now = new Date().toISOString();
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ rates, provider, disclaimer, lastUpdated: now }));
  } catch {
    // Ignore storage quota error
  }
  return now;
}

export function useMarketRates() {
  const cachedInit = readCachedRates();
  const [rates, setRates] = useState<MandiPriceItem[]>(cachedInit?.rates || MANDI_PRICES);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [provider, setProvider] = useState<string>(cachedInit?.provider || 'Soil Mates APMC Mandi Network');
  const [disclaimer, setDisclaimer] = useState<string>(
    cachedInit?.disclaimer || 'Demonstration and sample APMC mandi benchmark rates.'
  );
  const [error, setError] = useState<string | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(cachedInit?.lastUpdated || null);

  const fetchRates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.getMarketRates();
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        const nextProvider = res.provider || 'Soil Mates Indian Mandi Network';
        const nextDisclaimer = res.disclaimer || 'Sample APMC mandi benchmark rates';
        setProvider(nextProvider);
        setDisclaimer(nextDisclaimer);

        const mapped: MandiPriceItem[] = res.data.map((r: any, idx: number) => ({
          id: r.id || r._id || `rate-${idx}`,
          crop: r.commodity,
          emoji: r.emoji || '🌾',
          category: r.category || 'grains',
          unit: r.unit || 'quintal',
          price: r.price,
          changePercent: Math.abs(r.changePercent || 0),
          changeType: (r.changePercent || 0) >= 0 ? 'up' : 'down',
          trendNote: r.trend === 'up' ? `High demand in ${r.mandi}` : `Heavy arrivals in ${r.mandi}`,
          mandi: r.mandi,
          demandStatus: r.demandStatus || 'STABLE',
          history: (r.history || []).map((h: any) => ({
            day: h.day || 'Day',
            fullDate: 'This Week',
            price: h.price,
            mandiAverage: h.price * 0.98
          }))
        }));
        setRates(mapped);
        setIsStale(false);
        setLastUpdated(saveCachedRates(mapped, nextProvider, nextDisclaimer));
      } else {
        const cached = readCachedRates();
        setRates(cached?.rates || MANDI_PRICES);
        setIsStale(true);
      }
    } catch (err: any) {
      console.warn('[useMarketRates] API note:', err.message);
      setError(err.message);
      setIsStale(true);
      const cached = readCachedRates();
      setRates(cached?.rates || MANDI_PRICES);
      if (cached?.lastUpdated) {
        setLastUpdated(cached.lastUpdated);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  return {
    rates,
    isLoading,
    provider,
    disclaimer,
    error,
    isStale,
    lastUpdated,
    refetch: fetchRates
  };
}
