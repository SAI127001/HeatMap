'use client';

import dynamic from 'next/dynamic';
import type { EChartsOption } from 'echarts';
import type { MarketStock, SectorTreeNode } from '@/lib/fetchMarketData';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

type HeatmapProps = {
  sectors: SectorTreeNode[];
  onStockClick: (stock: MarketStock) => void;
};

function getColorByChange(change: number): string {
  if (change <= -5) return '#7f1d1d';
  if (change < -1) return '#dc2626';
  if (change < 1) return '#64748b';
  if (change <= 5) return '#16a34a';
  return '#14532d';
}

export default function Heatmap({ sectors, onStockClick }: HeatmapProps) {
  const data = sectors.map((sector) => ({
    name: sector.name,
    children: sector.children.map((stock) => ({
      name: stock.name,
      value: stock.marketCap,
      changePct: stock.changePct,
      price: stock.price,
      volume: stock.volume,
      symbol: stock.symbol,
      stockPayload: stock,
      itemStyle: {
        color: getColorByChange(stock.changePct),
        borderColor: '#0b0f19',
        borderWidth: 1
      },
      label: {
        formatter: `${stock.name}\n${stock.changePct > 0 ? '+' : ''}${stock.changePct}%`
      }
    }))
  }));

  const option: EChartsOption = {
    animationDurationUpdate: 500,
    animationEasingUpdate: 'cubicOut',
    tooltip: {
      backgroundColor: '#111827',
      borderColor: '#2c3b5b',
      textStyle: {
        color: '#f8fafc'
      },
      formatter: (params: any) => {
        const stock = params?.data?.stockPayload as MarketStock | undefined;
        if (!stock) {
          return `<b>${params.name}</b>`;
        }
        const pct = `${stock.changePct > 0 ? '+' : ''}${stock.changePct.toFixed(2)}%`;
        return [
          `<div style="font-weight:600; margin-bottom:4px;">${stock.name}</div>`,
          `<div>Price: ₹${stock.price.toLocaleString('en-IN')}</div>`,
          `<div>Change: ${pct}</div>`,
          `<div>Volume: ${stock.volume.toLocaleString('en-IN')}</div>`
        ].join('');
      }
    },
    series: [
      {
        type: 'treemap',
        data,
        roam: false,
        nodeClick: false,
        breadcrumb: { show: false },
        visibleMin: 300,
        upperLabel: {
          show: true,
          height: 22,
          color: '#dbe4ff',
          fontWeight: 600
        },
        label: {
          show: true,
          color: '#f9fafb',
          fontSize: 12,
          overflow: 'truncate'
        },
        itemStyle: {
          gapWidth: 2,
          borderRadius: 6
        }
      }
    ]
  };

  return (
    <ReactECharts
      option={option}
      notMerge
      style={{ height: '100%', width: '100%', minHeight: 540 }}
      onEvents={{
        click: (params: any) => {
          if (params?.data?.stockPayload) {
            onStockClick(params.data.stockPayload as MarketStock);
          }
        }
      }}
    />
  );
}
