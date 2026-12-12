import React from 'react';
import { ProduceItem } from '../types';
import { MANDI_PRICES } from '../data/agriData';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { TrendingUp } from 'lucide-react';

interface PriceTrendChartProps {
  product: ProduceItem;
}

export const PriceTrendChart: React.FC<PriceTrendChartProps> = ({ product }) => {
  const matchedMandi = MANDI_PRICES.find(
    (m) =>
      m.crop.toLowerCase().includes(product.name.toLowerCase()) ||
      product.name.toLowerCase().includes(m.crop.toLowerCase())
  );

  const historyData = matchedMandi?.history || [
    { day: 'Mon', fullDate: 'Day 1', price: Math.round(product.pricePerKg * 0.92) },
    { day: 'Tue', fullDate: 'Day 2', price: Math.round(product.pricePerKg * 0.95) },
    { day: 'Wed', fullDate: 'Day 3', price: Math.round(product.pricePerKg * 0.94) },
    { day: 'Thu', fullDate: 'Day 4', price: Math.round(product.pricePerKg * 0.97) },
    { day: 'Fri', fullDate: 'Day 5', price: Math.round(product.pricePerKg * 0.99) },
    { day: 'Sat', fullDate: 'Day 6', price: Math.round(product.pricePerKg * 1.01) },
    { day: 'Today', fullDate: 'Today', price: product.pricePerKg }
  ];

  return (
    <div className="bg-[var(--white)] rounded-2xl p-4 border border-[var(--border)] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--leaf-pale)] text-[var(--leaf)] flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-serif-soil text-sm font-bold text-[var(--text)]">
              7-Day Benchmark · {product.name}
            </h4>
            <p className="text-[11px] text-[var(--text3)]">
              Regional APMC reference movement
            </p>
          </div>
        </div>
      </div>

      <div className="w-full h-40 bg-[var(--cream2)] rounded-xl p-2 border border-[var(--border)] min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={historyData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="prodPriceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#347A45" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#347A45" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
            <XAxis dataKey="day" interval={0} tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
            <YAxis
              width={40}
              tick={{ fontSize: 10, fill: 'var(--text3)' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `₹${v}`}
              domain={['dataMin - 2', 'dataMax + 2']}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const d = payload[0].payload;
                  return (
                    <div className="bg-[#183D2A] text-white p-2.5 rounded-lg text-xs shadow-md border border-white/15">
                      <div className="font-bold text-[#D99B36]">{d.fullDate || d.day}</div>
                      <div className="tabular-nums">₹{d.price}/{product.unit}</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area type="monotone" dataKey="price" stroke="#347A45" strokeWidth={2} fillOpacity={1} fill="url(#prodPriceGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

