import type { Metadata } from 'next';
import { Press_Start_2P } from 'next/font/google';
import './globals.css';

const pressStart2P = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-press-start',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kikker Steekt Over',
  description: 'A retro pixel art Frogger-inspired browser game',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl" className={pressStart2P.variable}>
      <body className="bg-black min-h-screen flex flex-col items-center justify-center">
        {children}
      </body>
    </html>
  );
}
