"use client";

import Link from 'next/link';
import { ShoppingCart, User, LogOut, UserCircle, Shield, Languages } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useCallback } from 'react';
import type { UserProfile } from '@/lib/types';
import { useRouter, usePathname } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from './ThemeToggle';
import { JourneyLogo } from './JourneyLogo';

export function Header() {
  const { totalItems } = useCart();
  const router = useRouter();
  const pathname = usePathname();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('magicmug-isLoggedIn');
    localStorage.removeItem('magicmug-isAdmin');
    localStorage.removeItem('magicmug-currentUser');
    localStorage.removeItem('magicmug-cart');
    // The state will be updated via the 'storage' event listener or page navigation
    router.push('/auth');
  }, [router]);

  const updateAuthState = useCallback(() => {
    const loggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    const admin = localStorage.getItem('magicmug-isAdmin') === 'true';
    setIsLoggedIn(loggedIn);
    setIsAdmin(admin);

    if (loggedIn) {
      if (admin) {
        setUserName("Admin");
      } else {
        const storedUser = localStorage.getItem('magicmug-currentUser');
        if (storedUser) {
          try {
            const profile: UserProfile = JSON.parse(storedUser);
            setUserName(profile.name);
          } catch (error) {
            console.error("Failed to parse user profile", error);
            handleLogout();
          }
        }
      }
    } else {
      setUserName(null);
    }
  }, [handleLogout]); 

  useEffect(() => {
    updateAuthState(); 
    window.addEventListener('storage', updateAuthState);
    return () => window.removeEventListener('storage', updateAuthState);
  }, [updateAuthState]); 
  
  const isCafePage = pathname.startsWith('/cafe');

  return (
    <header className="bg-card/80 backdrop-blur-sm shadow-lg shadow-accent/5 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href={isAdmin ? "/cafe/dashboard" : "/menu"} className="flex items-center gap-2 text-2xl font-bold text-primary" style={{filter: `drop-shadow(0 0 8px hsl(var(--accent) / 0.5))`}}>
          <div className="w-8 h-8">
            <JourneyLogo stage='mug' isStatic={true} />
          </div>
          <span>Magic Mug</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {isLoggedIn && !isAdmin && (
            <>
              <Link href="/menu" legacyBehavior passHref>
                <Button variant="ghost" className="px-2 sm:px-4">Menu</Button>
              </Link>
              <Link href="/cart" legacyBehavior passHref>
                <Button variant="ghost" className="relative px-2 sm:px-3">
                  <ShoppingCart size={24} />
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center shadow-[0_0_8px_hsl(var(--accent))]">
                      {totalItems}
                    </span>
                  )}
                </Button>
              </Link>
            </>
          )}

          {!isCafePage && <ThemeToggle />}

           {isLoggedIn ? (
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2 sm:px-3">
                  {isAdmin ? <Shield size={24} /> : <UserCircle size={24} />}
                  {userName && <span className="hidden sm:inline">Hey, {userName.split(' ')[0]}!</span>}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{isAdmin ? "Admin Account" : "My Account"}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {!isAdmin && (
                  <Link href="/profile" passHref legacyBehavior>
                    <DropdownMenuItem className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                  </Link>
                )}
                 {isAdmin ? (
                   <Link href="/cafe/dashboard" passHref legacyBehavior>
                    <DropdownMenuItem className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                  </Link>
                 ) : null }
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
             <Link href="/auth" legacyBehavior passHref>
              <Button variant="outline" className="px-3 sm:px-4">Login</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
