'use client';

import dynamic from 'next/dynamic';
import type { EChartsOption } from 'echarts';
import type { MarketStock } from '@/lib/fetchMarketData';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

type StockModalProps = {
  stock: MarketStock | null;
  onClose: () => void;
};

export default function StockModal({ stock, onClose }: StockModalProps) {
  if (!stock) {
    return null;
  }

  const miniChartOption: EChartsOption = {
    backgroundColor: 'transparent',
    grid: {
      left: 16,
      right: 12,
      top: 12,
      bottom: 30
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0f172a',
      borderColor: '#334155',
      textStyle: {
        color: '#f8fafc'
      },
      formatter: (params: any) => {
        const point = params?.[0];
        if (!point) return '';
        return `${new Date(point.value[0]).toLocaleTimeString('en-IN')}<br/>₹${Number(point.value[1]).toFixed(2)}`;
      }
    },
    xAxis: {
      type: 'time',
      axisLabel: { color: '#93a0ba' },
      axisLine: { lineStyle: { color: '#263247' } }
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLabel: { color: '#93a0ba' },
      splitLine: { lineStyle: { color: '#1f2a3d' } }
    },
    series: [
      {
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: {
          width: 2,
          color: stock.changePct >= 0 ? '#22c55e' : '#ef4444'
        },
        areaStyle: {
          color: stock.changePct >= 0 ? 'rgba(34,197,94,0.14)' : 'rgba(239,68,68,0.14)'
        },
        data: stock.sparkline.map((point) => [point.time, point.price])
      }
    ]
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" onClick={onClose}>
      <div
        className="w-full max-w-2xl rounded-xl border border-border bg-surface p-5 shadow-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">{stock.name}</h2>
            <p className="text-sm text-textMuted">{stock.symbol}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md border border-border px-3 py-1 text-sm text-slate-200 hover:bg-panel"
          >
            Close
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-lg border border-border bg-panel p-3">
            <p className="text-xs text-textMuted">Price</p>
            <p className="text-lg font-semibold">₹{stock.price.toLocaleString('en-IN')}</p>
          </div>
          <div className="rounded-lg border border-border bg-panel p-3">
            <p className="text-xs text-textMuted">Change</p>
            <p className={`text-lg font-semibold ${stock.changePct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {stock.changePct >= 0 ? '+' : ''}
              {stock.changePct.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-lg border border-border bg-panel p-3">
            <p className="text-xs text-textMuted">Volume</p>
            <p className="text-lg font-semibold">{stock.volume.toLocaleString('en-IN')}</p>
          </div>
          <div className="rounded-lg border border-border bg-panel p-3">
            <p className="text-xs text-textMuted">Sector</p>
            <p className="text-lg font-semibold">{stock.sector}</p>
          </div>
        </div>

        <div className="h-64 overflow-hidden rounded-lg border border-border bg-panel/60">
          <ReactECharts option={miniChartOption} notMerge style={{ height: '100%', width: '100%' }} />
        </div>
      </div>
    </div>
  );
}
