import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Providers } from '@/components/Providers';
import { Toaster } from '@/components/ui/Toast';

export const metadata: Metadata = {
  title: 'Neon Market — маркетплейс цифровых товаров',
  description: 'Покупайте и продавайте графику, 3D-модели, электронные книги и другие цифровые товары.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
