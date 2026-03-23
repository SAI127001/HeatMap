import MarketDashboard from '@/components/MarketDashboard';
import { fetchMarketData } from '@/lib/fetchMarketData';

export const revalidate = 10;

export default async function HomePage() {
  try {
    const initialData = await fetchMarketData();

    return (
      <main>
        <MarketDashboard initialData={initialData} initialError={null} />
      </main>
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to initialize dashboard';

    return (
      <main>
        <MarketDashboard initialData={null} initialError={message} />
      </main>
    );
  }
}
