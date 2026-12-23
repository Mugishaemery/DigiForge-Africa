import type { Metadata, Viewport } from 'next';
import Navbar from '@/components/Navbar';
import OfflineBanner from '@/components/OfflineBanner';
import Providers from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'DigiForge Africa: Learn. Build. Prove.',
  description: 'Practical digital skills for African high school students: missions, an AI learning coach and a verifiable skills passport.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = {
  themeColor: 'navy',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://googleapis.com" />
        <link rel="preconnect" href="https://gstatic.com" crossOrigin="anonymous" />
        <link href="https://googleapis.com" rel="stylesheet" />
      </head>
      <body className="font-sans">
        <Providers>
          <OfflineBanner />
          <Navbar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
