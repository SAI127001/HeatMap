# Market Heatmap Dashboard

Portfolio-themed, production-ready stock market heatmap built with Next.js 14, TailwindCSS, ECharts, and Yahoo Finance.

## Features

- Live treemap heatmap grouped by sectors
- Color by percent change (deep red to deep green)
- Block size by market cap
- Auto-refresh every 10 seconds
- Stock modal with 24h mini chart, price, volume
- Search, loading skeleton, error fallback
- Top gainers/losers sidebar
- Cyber-grid UI theme with cyan/amber toggle
- Server caching + API route for rate-limit safety

## Run Locally

```bash
npm install
npm run dev
```

Open: `http://localhost:3000`

## Production Build

```bash
npm run build
npm run start
```

## Deploy to `heatmap.saiterukula.com` (Vercel)

1. Push this project to GitHub.
2. Import repo in Vercel.
3. Framework preset: **Next.js**.
4. Build command: `npm run build` (default).
5. Output: `.next` (default).
6. Deploy.
7. In Vercel project settings, add domain: `heatmap.saiterukula.com`.
8. In your DNS provider, add:
   - `CNAME` record
   - Host: `heatmap`
   - Value: `cname.vercel-dns.com`
9. Wait for DNS propagation, then verify HTTPS is active in Vercel.

## Notes

- Data source endpoint: `https://query1.finance.yahoo.com/v8/finance/chart/{symbol}`
- API route: `/api/market`
- Revalidation and cache TTL: 10 seconds
