
'use client';

import { Header } from './Header';
import { WelcomeHeader } from './WelcomeHeader';
import { usePathname } from 'next/navigation';

export function AppHeader() {
  const pathname = usePathname();

  if (pathname === '/') {
    return <WelcomeHeader />;
  }

  // Don't render any header on the auth page to prevent bypass
  if (pathname === '/auth') {
    return null;
  }

  // Render the full header for all other authenticated pages
  return <Header />;
}
