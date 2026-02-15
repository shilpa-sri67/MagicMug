'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { JourneyLogo } from '@/components/JourneyLogo';
import { ArrowRight, LogOut, Coffee } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function WelcomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const loggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    setIsLoggedIn(loggedIn);
    if (loggedIn) {
      setShowAlert(true);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('magicmug-isLoggedIn');
    localStorage.removeItem('magicmug-isAdmin');
    localStorage.removeItem('magicmug-currentUser');
    localStorage.removeItem('magicmug-cart');
    setIsLoggedIn(false);
    setShowAlert(false);
    router.refresh(); 
  };

  if (isLoggedIn === null) {
    return (
      <div className="flex items-center justify-center flex-grow">
        <JourneyLogo stage="mug" />
      </div>
    );
  }

  if (showAlert) {
    return (
       <AlertDialog open={showAlert} onOpenChange={setShowAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You are already logged in!</AlertDialogTitle>
            <AlertDialogDescription>
              You can't go back to the welcome page while logged in. Please log out first if you wish to do so.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="outline" onClick={() => router.back()}>Go Back</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button onClick={() => router.push('/cafe/dashboard')}>
                <Coffee className="mr-2 h-4 w-4" /> Go to Dashboard
              </Button>
            </AlertDialogAction>
            <AlertDialogAction asChild>
               <Button onClick={handleLogout} variant="destructive">
                <LogOut className="mr-2 h-4 w-4" /> Log Out
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center flex-grow">
        <h1 
          className="text-5xl font-bold mb-4 text-primary"
          style={{ filter: `drop-shadow(0 0 12px hsl(var(--accent) / 0.6))` }}
        >
          Welcome to Magic Mug
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-md">
          Let our AI barista conjure your perfect brew.
        </p>
        <Link href="/auth" passHref>
          <Button 
            size="lg" 
            className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg shadow-[0_0_20px_hsl(var(--accent))] hover:shadow-[0_0_30px_hsl(var(--accent))] transition-all duration-300"
          >
            Enter the Cafe
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
    </div>
  );
}
