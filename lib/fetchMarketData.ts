import axios from 'axios';

export type SparkPoint = {
  time: number;
  price: number;
};

export type MarketStock = {
  symbol: string;
  name: string;
  sector: string;
  marketCap: number;
  price: number;
  changePct: number;
  volume: number;
  sparkline: SparkPoint[];
};

export type SectorTreeNode = {
  name: string;
  children: MarketStock[];
};

export type MarketDashboardData = {
  updatedAt: string;
  sectors: SectorTreeNode[];
  stocks: MarketStock[];
  topGainers: MarketStock[];
  topLosers: MarketStock[];
};

type StockMeta = {
  symbol: string;
  name: string;
  sector: 'Financial Services' | 'IT' | 'Energy' | 'FMCG' | 'Pharma';
  marketCap: number;
};

const STOCK_UNIVERSE: StockMeta[] = [
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank', sector: 'Financial Services', marketCap: 13000000000000 },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank', sector: 'Financial Services', marketCap: 9000000000000 },
  { symbol: 'SBIN.NS', name: 'SBI', sector: 'Financial Services', marketCap: 7000000000000 },
  { symbol: 'KOTAKBANK.NS', name: 'Kotak Bank', sector: 'Financial Services', marketCap: 3500000000000 },
  { symbol: 'BAJFINANCE.NS', name: 'Bajaj Finance', sector: 'Financial Services', marketCap: 4200000000000 },
  { symbol: 'TCS.NS', name: 'TCS', sector: 'IT', marketCap: 14000000000000 },
  { symbol: 'INFY.NS', name: 'Infosys', sector: 'IT', marketCap: 7000000000000 },
  { symbol: 'HCLTECH.NS', name: 'HCL Tech', sector: 'IT', marketCap: 3800000000000 },
  { symbol: 'WIPRO.NS', name: 'Wipro', sector: 'IT', marketCap: 2200000000000 },
  { symbol: 'TECHM.NS', name: 'Tech Mahindra', sector: 'IT', marketCap: 1500000000000 },
  { symbol: 'RELIANCE.NS', name: 'Reliance', sector: 'Energy', marketCap: 20000000000000 },
  { symbol: 'ONGC.NS', name: 'ONGC', sector: 'Energy', marketCap: 4000000000000 },
  { symbol: 'BPCL.NS', name: 'BPCL', sector: 'Energy', marketCap: 1400000000000 },
  { symbol: 'IOC.NS', name: 'IOC', sector: 'Energy', marketCap: 2300000000000 },
  { symbol: 'GAIL.NS', name: 'GAIL', sector: 'Energy', marketCap: 1200000000000 },
  { symbol: 'HINDUNILVR.NS', name: 'HUL', sector: 'FMCG', marketCap: 5500000000000 },
  { symbol: 'ITC.NS', name: 'ITC', sector: 'FMCG', marketCap: 5200000000000 },
  { symbol: 'NESTLEIND.NS', name: 'Nestle India', sector: 'FMCG', marketCap: 2400000000000 },
  { symbol: 'BRITANNIA.NS', name: 'Britannia', sector: 'FMCG', marketCap: 1200000000000 },
  { symbol: 'DABUR.NS', name: 'Dabur', sector: 'FMCG', marketCap: 900000000000 },
  { symbol: 'SUNPHARMA.NS', name: 'Sun Pharma', sector: 'Pharma', marketCap: 4500000000000 },
  { symbol: 'DRREDDY.NS', name: 'Dr Reddy', sector: 'Pharma', marketCap: 1100000000000 },
  { symbol: 'CIPLA.NS', name: 'Cipla', sector: 'Pharma', marketCap: 1300000000000 },
  { symbol: 'DIVISLAB.NS', name: 'Divis Labs', sector: 'Pharma', marketCap: 1500000000000 },
  { symbol: 'LUPIN.NS', name: 'Lupin', sector: 'Pharma', marketCap: 900000000000 }
];

const CACHE_TTL_MS = 10_000;
let inMemoryCache: { expiresAt: number; payload: MarketDashboardData } | null = null;

function toNumber(value: unknown): number | null {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function pickLastTwo(values: unknown[]): { current: number; previous: number } | null {
  const finite = values.map(toNumber).filter((v): v is number => v !== null);
  if (finite.length < 2) {
    return null;
  }

  return {
    current: finite[finite.length - 1],
    previous: finite[finite.length - 2]
  };
}

function getSparklineData(timestamps: number[], closes: unknown[]): SparkPoint[] {
  if (!timestamps.length) {
    return [];
  }

  const latestTimestampMs = timestamps[timestamps.length - 1] * 1000;
  const cutoff = latestTimestampMs - 24 * 60 * 60 * 1000;

  return timestamps
    .map((ts, idx) => {
      const close = toNumber(closes[idx]);
      const time = ts * 1000;
      if (close === null || time < cutoff) {
        return null;
      }
      return { time, price: close };
    })
    .filter((point): point is SparkPoint => point !== null);
}

async function fetchSingleStock(meta: StockMeta): Promise<MarketStock | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${meta.symbol}`;
    const { data } = await axios.get(url, {
      params: {
        interval: '5m',
        range: '2d',
        includePrePost: false
      },
      timeout: 6000,
      headers: {
        'User-Agent': 'Mozilla/5.0 market-heatmap'
      }
    });

    const result = data?.chart?.result?.[0];
    const quote = result?.indicators?.quote?.[0];
    const closes: unknown[] = quote?.close ?? [];
    const volumes: unknown[] = quote?.volume ?? [];
    const timestamps: number[] = result?.timestamp ?? [];

    const lastTwo = pickLastTwo(closes);
    if (!lastTwo) {
      return null;
    }

    const volume = volumes.map(toNumber).filter((v): v is number => v !== null).at(-1) ?? 0;
    const changePct = ((lastTwo.current - lastTwo.previous) / lastTwo.previous) * 100;

    return {
      symbol: meta.symbol,
      name: meta.name,
      sector: meta.sector,
      marketCap: meta.marketCap,
      price: Number(lastTwo.current.toFixed(2)),
      changePct: Number(changePct.toFixed(2)),
      volume,
      sparkline: getSparklineData(timestamps, closes)
    };
  } catch {
    return null;
  }
}

export async function fetchMarketData(forceRefresh = false): Promise<MarketDashboardData> {
  const now = Date.now();
  if (!forceRefresh && inMemoryCache && inMemoryCache.expiresAt > now) {
    return inMemoryCache.payload;
  }

  const settled = await Promise.allSettled(STOCK_UNIVERSE.map((stock) => fetchSingleStock(stock)));
  const stocks = settled
    .filter((entry): entry is PromiseFulfilledResult<MarketStock | null> => entry.status === 'fulfilled')
    .map((entry) => entry.value)
    .filter((stock): stock is MarketStock => stock !== null);

  if (!stocks.length) {
    throw new Error('Unable to fetch market data from Yahoo Finance right now.');
  }

  const sectors = stocks.reduce<Record<string, MarketStock[]>>((acc, stock) => {
    if (!acc[stock.sector]) {
      acc[stock.sector] = [];
    }
    acc[stock.sector].push(stock);
    return acc;
  }, {});

  const sectorTree = Object.entries(sectors)
    .map(([name, children]) => ({ name, children }))
    .sort((a, b) => b.children.length - a.children.length);

  const sortedByChange = [...stocks].sort((a, b) => b.changePct - a.changePct);

  const payload: MarketDashboardData = {
    updatedAt: new Date().toISOString(),
    sectors: sectorTree,
    stocks,
    topGainers: sortedByChange.slice(0, 5),
    topLosers: [...sortedByChange].reverse().slice(0, 5)
  };

  inMemoryCache = {
    expiresAt: now + CACHE_TTL_MS,
    payload
  };

  return payload;
}
