import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Market Heatmap',
  description: 'Production-grade stock market heatmap dashboard'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
