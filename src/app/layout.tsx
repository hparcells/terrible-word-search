import { ReactNode } from 'react';
import { Metadata, Viewport } from 'next';
import { Cutive_Mono as cutiveMonoFont } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';

import '../styles/index.css';

const cutiveMono = cutiveMonoFont({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-cutive-mono',
  // The generated fallback isn't monospaced, so use the one in the CSS instead.
  adjustFontFallback: false
});

export const metadata: Metadata = {
  title: 'Terrible Word Search Generator',
  description: 'Create terrible word searches with ease.',
  manifest: '/manifest.json',
  icons: {
    shortcut: '/favicon.ico',
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 64x64' },
      { url: '/favicon-192.png', type: 'image/png', sizes: '196x196' },
      { url: '/favicon-160.png', type: 'image/png', sizes: '160x160' },
      { url: '/favicon-96.png', type: 'image/png', sizes: '96x96' },
      { url: '/favicon-64.png', type: 'image/png', sizes: '64x64' },
      { url: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16.png', type: 'image/png', sizes: '16x16' }
    ],
    apple: [
      { url: '/favicon-57.png' },
      { url: '/favicon-114.png', sizes: '114x114' },
      { url: '/favicon-72.png', sizes: '72x72' },
      { url: '/favicon-144.png', sizes: '144x144' },
      { url: '/favicon-60.png', sizes: '60x60' },
      { url: '/favicon-120.png', sizes: '120x120' },
      { url: '/favicon-76.png', sizes: '76x76' },
      { url: '/favicon-152.png', sizes: '152x152' },
      { url: '/favicon-180.png', sizes: '180x180' }
    ]
  },
  other: {
    'msapplication-TileColor': '#FFFFFF',
    'msapplication-TileImage': '/favicon-144.png',
    'msapplication-config': '/browserconfig.xml'
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000'
};

const googleAnalyticsId = process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang='en'
      className={cutiveMono.variable}
    >
      <body>
        <noscript>You need to enable JavaScript to run this app.</noscript>
        {children}
        {googleAnalyticsId ? <GoogleAnalytics gaId={googleAnalyticsId} /> : null}
      </body>
    </html>
  );
}
