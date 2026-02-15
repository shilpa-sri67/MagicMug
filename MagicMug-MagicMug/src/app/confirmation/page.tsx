
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function ConfirmationPage() {
  const router = useRouter();

  useEffect(() => {
    // This page is deprecated. The new flow redirects to the tracking page.
    // We'll redirect users to their profile to see their order history.
    const timer = setTimeout(() => {
      router.replace('/profile');
    }, 3000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="text-center py-20">
      <h1 className="text-2xl font-semibold mb-4">This page has moved!</h1>
      <p className="text-muted-foreground mb-6">
        You can now track your orders and view receipts from your profile page.
        <br />
        Redirecting you now...
      </p>
      <Link href="/profile" passHref>
        <Button>Go to Profile</Button>
      </Link>
    </div>
  );
}
