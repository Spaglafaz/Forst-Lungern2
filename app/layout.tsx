import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { MotionShell } from '@/components/motion/MotionShell';
import { Nav } from '@/components/site/Nav';
import { Footer } from '@/components/site/Footer';
import './globals.css';
import { asset } from '@/lib/base';
import { CHRISTBAUM } from '@/lib/data';

// Schriften liegen im Projekt (app/fonts, siehe LIZENZ.md): kein Download beim Build, keine Anfrage an Google.
const oswald = localFont({
  src: './fonts/oswald.woff2',
  weight: '300 700',
  variable: '--font-oswald',
  display: 'swap',
  fallback: ['Arial Narrow', 'sans-serif'],
});
const alegreya = localFont({
  src: [
    { path: './fonts/alegreya.woff2', weight: '400 700', style: 'normal' },
    { path: './fonts/alegreya-kursiv.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-alegreya',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
  adjustFontFallback: 'Times New Roman',
});

const xmasEnd = Date.parse(CHRISTBAUM.termine[CHRISTBAUM.termine.length - 1].ende);

// Bild im Vorschaukästchen, wenn der Link geteilt wird (WhatsApp, Facebook …). Wird beim Build gewählt:
// bis zum letzten Termin das Christbaum-Bild, danach das neutrale (deploy.yml baut am 22.12. neu).
const shareImage =
  Date.now() < xmasEnd
    ? { url: asset('/assets/teilen/christbaum.jpg'), alt: CHRISTBAUM.titel + ' ' + CHRISTBAUM.kurz + ', ' + CHRISTBAUM.ort }
    : { url: asset('/assets/teilen/standard.jpg'), alt: 'Forst Lungern AG' };

export const metadata: Metadata = {
  metadataBase: new URL('https://www.forst-lungern.ch'),
  title: { default: 'Forst Lungern AG – Für einen sicheren und gesunden Wald', template: '%s · Forst Lungern AG' },
  description:
    'Holzerei, Schutzwaldpflege, Verbauungen und Winterdienst – aus einer Hand, vom Forstwerkhof in Lungern OW.',
  // Vorschau-Version (läuft in einem Unterordner): nicht in Suchmaschinen aufnehmen
  robots: process.env.NEXT_PUBLIC_BASE_PATH ? { index: false, follow: false } : undefined,
  openGraph: {
    type: 'website',
    locale: 'de_CH',
    siteName: 'Forst Lungern AG',
    images: [{ ...shareImage, width: 1200, height: 630, type: 'image/jpeg' }],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: asset('/assets/logo.png') },
};

export const viewport: Viewport = { themeColor: '#1A3325', width: 'device-width', initialScale: 1 };

// Aktiviert Bewegung vor dem ersten Zeichnen – ausser bei «Bewegung reduzieren».
const motionScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('has-motion')}catch(e){}`;

// Christbaumverkauf nach dem letzten Termin schon vor dem ersten Zeichnen ausblenden.
const xmasScript = `if(Date.now()>=${xmasEnd})document.documentElement.classList.add('xmas-over')`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH" className={`${oswald.variable} ${alegreya.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        <script dangerouslySetInnerHTML={{ __html: xmasScript }} />
      </head>
      <body>
        <MotionShell chrome={<Nav />}>
          {children}
          <Footer />
          <div className="mobile-bar-spacer" />
        </MotionShell>
      </body>
    </html>
  );
}
