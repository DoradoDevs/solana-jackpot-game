import type { Metadata } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import { SITE_URL, BUY_URL, TWITTER_URL, TELEGRAM_URL, TWITTER_HANDLE } from '@/lib/config';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

// URL the "Buy" buttons link to (token page). Configured via env — see lib/config.ts
const PUMPSWAP_URL = BUY_URL;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'LASTOOR - Last Buyer Wins',
  description: 'The ultimate last-buyer-wins game on Solana. Buy $LASTOOR, become the leader, win 90% of the jackpot!',
  keywords: ['Solana', 'crypto', 'game', 'lastoor', 'last buyer wins', 'jackpot'],
  openGraph: {
    title: 'LASTOOR - Last Buyer Wins',
    description: 'The ultimate last-buyer-wins game on Solana',
    type: 'website',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LASTOOR - Last Buyer Wins',
    description: 'The ultimate last-buyer-wins game on Solana',
    ...(TWITTER_HANDLE ? { site: TWITTER_HANDLE, creator: TWITTER_HANDLE } : {}),
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} font-sans bg-lastoor-darker text-white`}>
        <div className="min-h-screen flex flex-col bg-grid">
          {/* Header */}
          <header className="sticky top-0 z-50 backdrop-blur-md bg-lastoor-darker/80 border-b border-white/5">
            <div className="container mx-auto px-4 py-3 md:py-4">
              <div className="flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                  <span className="text-xl md:text-2xl font-bold tracking-tight">
                    <span className="text-lastoor-primary">LAST</span>
                    <span className="text-white">OOR</span>
                  </span>
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-8">
                  <Link
                    href="/"
                    className="text-sm text-gray-400 hover:text-white transition-colors link-hover"
                  >
                    Game
                  </Link>
                  <Link
                    href="/winners"
                    className="text-sm text-gray-400 hover:text-white transition-colors link-hover"
                  >
                    Winners
                  </Link>
                  <div className="flex items-center gap-4">
                    <a
                      href={TWITTER_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-500 hover:text-white transition-colors"
                      aria-label="Twitter"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    </a>
                    <a
                      href={TELEGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-500 hover:text-white transition-colors"
                      aria-label="Telegram"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                      </svg>
                    </a>
                  </div>
                  <a
                    href={PUMPSWAP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-sm py-2 px-4"
                  >
                    Buy $LASTOOR
                  </a>
                </nav>

                {/* Mobile Nav */}
                <div className="flex md:hidden items-center gap-3">
                  <div className="flex items-center gap-3">
                    <a
                      href={TWITTER_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-500 hover:text-white transition-colors"
                      aria-label="Twitter"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    </a>
                    <a
                      href={TELEGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-500 hover:text-white transition-colors"
                      aria-label="Telegram"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                      </svg>
                    </a>
                  </div>
                  <a
                    href={PUMPSWAP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-xs py-2 px-3"
                  >
                    Buy
                  </a>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1">{children}</main>

          {/* Footer */}
          <footer className="border-t border-white/5 py-4 md:py-8">
            <div className="container mx-auto px-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
                <div className="text-xs md:text-sm text-gray-500">
                  LASTOOR - Last Buyer Wins on Solana
                </div>
                <div className="flex items-center gap-4 md:gap-6 text-xs md:text-sm text-gray-500">
                  <a
                    href={TWITTER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-lastoor-primary transition-colors"
                  >
                    Twitter
                  </a>
                  <a
                    href={TELEGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-lastoor-primary transition-colors"
                  >
                    Telegram
                  </a>
                  <a
                    href={PUMPSWAP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-lastoor-primary transition-colors"
                  >
                    PumpSwap
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
