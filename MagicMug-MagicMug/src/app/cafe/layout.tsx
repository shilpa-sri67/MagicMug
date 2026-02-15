
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Utensils, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CafeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navLinks = [
    { href: '/cafe/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/cafe/menu', label: 'Menu Items', icon: Utensils },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-8">
      <aside className="md:w-64">
        <h2 className="text-xl font-semibold mb-4 text-primary">Admin Menu</h2>
        <nav className="flex flex-col space-y-2">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link href={href} key={href} passHref>
              <Button
                variant={pathname === href ? 'secondary' : 'ghost'}
                className="w-full justify-start"
              >
                <Icon className="mr-2 h-4 w-4" />
                {label}
              </Button>
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
