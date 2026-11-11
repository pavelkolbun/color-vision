import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans, Roboto, Unbounded } from 'next/font/google';
import { AppProvider } from '../context/AppContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { StoryModal } from '../components/StoryModal';
import { CartCheckoutModal } from '../components/CartCheckoutModal';
import { AuthModal } from '../components/AuthModal';
import { LogoutConfirmModal } from '../components/LogoutConfirmModal';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'cyrillic-ext'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});
const unbounded = Unbounded({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-unbounded',
});
const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
});

const roboto = Roboto({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '700'],
  variable: '--font-roboto',
});

const title = 'Color Vision of Life - Алмазная Мозаика и Маркетплейс';
const description =
  'Интернет-магазин и веб-студия алмазной мозаики по фото бренда Color Vision of Life. Каталог, генератор мозаики, AR-модуль Оживи, программа лояльности.';

export const metadata: Metadata = {
  title: { default: title, template: '%s — Color Vision of Life' },
  description,
  icons: { icon: '/assets/logo.png' },
  openGraph: { title, description, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${jakarta.variable} ${unbounded.variable} ${inter.variable} ${roboto.variable}`}>
      <body className="bg-[#f8f9fc] text-[#0f172a] antialiased selection:bg-purple-600 selection:text-white">
        <AppProvider>
          <div className="flex min-h-screen flex-col bg-[#f8f9fc] text-[#0f172a]">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <MobileBottomNav />

            {/* Modals & Dialogs (Cart is a right slide-over drawer) */}
            <StoryModal />
            <CartCheckoutModal />
            <AuthModal />
            <LogoutConfirmModal />
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
