import './globals.css';
import type { Metadata } from 'next';
import { Syne, Exo_2 } from 'next/font/google';

const syne = Syne({ subsets: ['latin'], variable: '--font-syne', display: 'swap' });
const exo2 = Exo_2({ subsets: ['latin'], variable: '--font-exo2', display: 'swap' });

export const metadata: Metadata = {
  title: 'mapKart — Discover Local Shops on the Map',
  description: 'A map-based marketplace to discover shops, browse products, and order directly from local sellers worldwide.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${exo2.variable}`}>
      <body className="h-full m-0 p-0 font-[var(--font-exo2)] antialiased">{children}</body>
    </html>
  );
}