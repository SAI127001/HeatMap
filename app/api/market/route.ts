import { NextResponse } from 'next/server';
import { fetchMarketData } from '@/lib/fetchMarketData';

export const revalidate = 10;

export async function GET() {
  try {
    const data = await fetchMarketData();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=20'
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected server error';
    return NextResponse.json(
      {
        error: message
      },
      { status: 500 }
    );
  }
}
