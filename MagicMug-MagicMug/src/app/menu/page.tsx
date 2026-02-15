'use client';

import { useState, useEffect } from 'react';
import type { CafeMenuItem } from '@/lib/types';
import { getCafeMenuItems } from '@/lib/utils';
import { ItemCard } from '@/components/menu/ItemCard'; // Use the new component
import { Skeleton } from '@/components/ui/skeleton';
import { Coffee } from 'lucide-react';

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<CafeMenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate a network request to load menu items
    const timer = setTimeout(() => {
      setMenuItems(getCafeMenuItems());
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary mb-2" style={{ filter: `drop-shadow(0 0 8px hsl(var(--accent) / 0.5))` }}>Our Menu</h1>
        <p className="text-lg text-muted-foreground">Hand-crafted with magic, just for you.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : menuItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {menuItems.map((item) => (
            <ItemCard key={item.id} item={item} /> // Use the new component
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 bg-card rounded-lg">
            <Coffee className="h-16 w-16 text-primary/50 mb-4" />
            <h2 className="text-2xl font-semibold mb-2">The Cafe is Quiet...</h2>
            <p className="text-muted-foreground max-w-sm">
                Our menu is currently empty. The cafe owner needs to add some items!
            </p>
        </div>
      )}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="border bg-card rounded-lg shadow-lg p-4 space-y-3">
      <Skeleton className="h-48 w-full rounded-md" />
      <Skeleton className="h-6 w-3/4 rounded-md" />
      <Skeleton className="h-4 w-1/2 rounded-md" />
      <div className="flex justify-between items-center pt-2">
        <Skeleton className="h-8 w-1/4 rounded-md" />
        <Skeleton className="h-10 w-2/5 rounded-md" />
      </div>
    </div>
  );
}
