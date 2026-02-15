
import type {Metadata} from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { CartProvider } from '@/contexts/CartContext';
import { AppHeader } from '@/components/AppHeader';
import { cn } from '@/lib/utils';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Magic Mug',
  description: 'AI-powered coffee experiences.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body className={cn(`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`)}>
        <CartProvider>
          <AppHeader />
          <main className="flex-grow container mx-auto px-4 py-8 flex flex-col">
            {children}
          </main>
          <Toaster />
        </CartProvider>
      </body>
    </html>
  );
}
