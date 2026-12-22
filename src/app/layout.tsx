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
  adjustFontFallback: false
});

export const metadata: Metadata = {
  title: 'Terrible Word Search Generator',
  description: 'Create terrible word searches with ease.',
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' }
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' }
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
      <body className='bg-stone-100 text-stone-900'>
        <noscript>You need to enable JavaScript to run this app.</noscript>
        {children}
        {googleAnalyticsId ? <GoogleAnalytics gaId={googleAnalyticsId} /> : null}
      </body>
    </html>
  );
}
