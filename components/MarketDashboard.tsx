'use client';

import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Header from '@/components/Header';
import Heatmap from '@/components/Heatmap';
import StockModal from '@/components/StockModal';
import type { MarketDashboardData, MarketStock, SectorTreeNode } from '@/lib/fetchMarketData';

type MarketDashboardProps = {
  initialData: MarketDashboardData | null;
  initialError: string | null;
};

function LegendBar() {
  return (
    <div className="hud-panel p-3">
      <div className="mb-2 flex items-center justify-between text-xs text-textMuted">
        <span>-5% or lower</span>
        <span>Neutral</span>
        <span>+5% or higher</span>
      </div>
      <div className="h-2 w-full rounded-full bg-gradient-to-r from-red-900 via-red-500 via-slate-500 to-green-500" />
    </div>
  );
}

function SkeletonState() {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="h-[640px] animate-pulse rounded-xl border border-border bg-panel/50" />
      <div className="space-y-4">
        <div className="h-48 animate-pulse rounded-xl border border-border bg-panel/50" />
        <div className="h-48 animate-pulse rounded-xl border border-border bg-panel/50" />
      </div>
    </div>
  );
}

function StockList({ title, stocks }: { title: string; stocks: MarketStock[] }) {
  return (
    <section className="hud-panel p-4">
      <h3 className="hud-title mb-3 text-xs font-semibold">{title}</h3>
      <div className="space-y-2">
        {stocks.map((stock) => (
          <div key={stock.symbol} className="rounded-lg border border-[var(--border)] bg-[#081326]/75 px-3 py-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-100">{stock.name}</p>
              <p className={`text-sm font-semibold ${stock.changePct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {stock.changePct >= 0 ? '+' : ''}
                {stock.changePct.toFixed(2)}%
              </p>
            </div>
            <p className="text-xs text-textMuted">₹{stock.price.toLocaleString('en-IN')}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-xl border border-red-900/70 bg-red-950/30 p-6 text-center">
      <h2 className="mb-2 text-lg font-semibold text-red-300">Failed to load market data</h2>
      <p className="mb-4 text-sm text-red-200/90">{message}</p>
      <button
        onClick={onRetry}
        className="rounded-lg border border-red-800 px-4 py-2 text-sm text-red-100 hover:bg-red-900/50"
      >
        Retry
      </button>
    </div>
  );
}

export default function MarketDashboard({ initialData, initialError }: MarketDashboardProps) {
  const [data, setData] = useState<MarketDashboardData | null>(initialData);
  const [error, setError] = useState<string | null>(initialError);
  const [search, setSearch] = useState('');
  const [theme, setTheme] = useState<'cyan' | 'amber'>('cyan');
  const [selectedStock, setSelectedStock] = useState<MarketStock | null>(null);
  const [loading, setLoading] = useState(!initialData && !initialError);

  const fetchData = async (showLoader = false) => {
    if (showLoader) {
      setLoading(true);
    }

    try {
      const response = await axios.get<MarketDashboardData>('/api/market', {
        timeout: 7000
      });
      setData(response.data);
      setError(null);
    } catch (requestError) {
      const message =
        axios.isAxiosError(requestError) && requestError.response?.data?.error
          ? String(requestError.response.data.error)
          : 'Unable to fetch latest stock data.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialData) {
      fetchData(true);
    }

    const interval = setInterval(() => {
      fetchData(false);
    }, 10_000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredSectors = useMemo<SectorTreeNode[]>(() => {
    if (!data) return [];
    const query = search.trim().toLowerCase();
    if (!query) return data.sectors;

    return data.sectors
      .map((sector) => ({
        ...sector,
        children: sector.children.filter(
          (stock) => stock.name.toLowerCase().includes(query) || stock.symbol.toLowerCase().includes(query)
        )
      }))
      .filter((sector) => sector.children.length > 0);
  }, [data, search]);

  const lastUpdated = data?.updatedAt ?? new Date().toISOString();

  return (
    <div className={`app-shell ${theme === 'amber' ? 'theme-amber' : ''}`}>
      <div className="relative z-10 mx-auto max-w-[1680px] px-4 py-6 md:px-6">
      <div className="mb-4">
        <Header
          lastUpdated={lastUpdated}
          search={search}
          onSearchChange={setSearch}
          theme={theme}
          onThemeToggle={() => setTheme((prev) => (prev === 'cyan' ? 'amber' : 'cyan'))}
        />
      </div>

      <div className="mb-4">
        <LegendBar />
      </div>

      {loading && <SkeletonState />}

      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={() => {
            fetchData(true);
          }}
        />
      )}

      {!loading && !error && data && (
        <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
          <aside className="space-y-4">
            <section className="hud-panel p-4">
              <h3 className="hud-title mb-3 text-xs font-semibold">System Status</h3>
              <div className="space-y-2">
                {[
                  { label: 'Auto Refresh', value: '10s active' },
                  { label: 'Data Source', value: 'Yahoo Finance' },
                  { label: 'Universe', value: `${data.stocks.length} symbols` },
                  { label: 'Sectors', value: `${data.sectors.length}` }
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[#081326]/75 px-3 py-2 text-xs"
                  >
                    <span className="text-textMuted">{item.label}</span>
                    <span className="font-semibold text-[var(--accent)]">{item.value}</span>
                  </div>
                ))}
              </div>
            </section>
            <StockList title="Top Gainers" stocks={data.topGainers} />
          </aside>

          <section className="hud-panel accent-glow h-[680px] p-2 transition-all duration-300">
            {filteredSectors.length ? (
              <Heatmap sectors={filteredSectors} onStockClick={setSelectedStock} />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-textMuted">No stocks match your search.</div>
            )}
          </section>

          <aside className="space-y-4">
            <StockList title="Top Losers" stocks={data.topLosers} />
            <section className="hud-panel p-4">
              <h3 className="hud-title mb-3 text-xs font-semibold">Telemetry</h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-[var(--border)] bg-[#081326]/75 px-2 py-3">
                  <p className="text-[11px] text-textMuted">Priority</p>
                  <p className="text-sm font-semibold text-[var(--accent)]">High</p>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[#081326]/75 px-2 py-3">
                  <p className="text-[11px] text-textMuted">Market</p>
                  <p className="text-sm font-semibold text-[var(--accent)]">NSE</p>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[#081326]/75 px-2 py-3">
                  <p className="text-[11px] text-textMuted">Mode</p>
                  <p className="text-sm font-semibold text-[var(--accent)]">Live</p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      )}

      <footer className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--panel-strong)] px-4 py-3 text-xs text-textMuted">
        terminal <span className="px-2 text-[var(--accent)]">KALI</span> | endpoint <span className="px-2 text-[var(--accent)]">heatmap.saiterukula.com</span> | command{' '}
        <span className="rounded border border-[var(--border)] px-2 py-1 text-[var(--accent)]">$ ./start-monitoring.sh</span>
      </footer>

      <StockModal stock={selectedStock} onClose={() => setSelectedStock(null)} />
      </div>
    </div>
  );
}
