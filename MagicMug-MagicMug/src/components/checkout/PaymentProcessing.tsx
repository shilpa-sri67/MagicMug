
"use client";

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface PaymentProcessingProps {
  onComplete: () => void;
}

export function PaymentProcessing({ onComplete }: PaymentProcessingProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          // Defer the onComplete call to the next event loop tick to prevent state update issues
          setTimeout(onComplete, 0); 
          return 100;
        }
        return prev + 20; // 100 / 20 = 5 seconds
      });
    }, 1000); // Update every second

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center space-y-6 p-8 bg-card rounded-lg shadow-xl max-w-md mx-auto my-20">
      <Loader2 className="h-16 w-16 animate-spin text-primary" />
      <div className="text-center">
        <p className="text-2xl font-semibold text-primary">Processing Your Payment...</p>
        <p className="text-muted-foreground">Please wait, do not refresh the page.</p>
      </div>
      <div className="w-full space-y-2">
        <Progress value={progress} className="w-full h-3" />
        <p className="text-sm text-muted-foreground text-center">{progress}% Complete</p>
      </div>
    </div>
  );
}
