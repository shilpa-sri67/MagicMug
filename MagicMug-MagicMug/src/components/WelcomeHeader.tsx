
"use client";

import Link from 'next/link';
import { ThemeToggle } from "./ThemeToggle";
import { JourneyLogo } from './JourneyLogo';

export function WelcomeHeader() {
  return (
    <header className="bg-card/80 backdrop-blur-sm shadow-sm sticky top-0 z-50 -mx-4 -mt-8 mb-8">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-primary" style={{filter: `drop-shadow(0 0 8px hsl(var(--accent) / 0.5))`}}>
          <div className="w-8 h-8">
            <JourneyLogo stage='mug' isStatic={true} />
          </div>
          <span>Magic Mug</span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
