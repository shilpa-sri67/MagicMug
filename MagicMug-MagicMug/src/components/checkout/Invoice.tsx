
"use client";

import type { Order } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { JourneyLogo } from '../JourneyLogo';
import { Printer } from 'lucide-react';

interface InvoiceProps {
  order: Order;
}

export function Invoice({ order }: InvoiceProps) {
  
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-md mx-auto print-hidden">
      <div 
        className="bg-card border-2 border-dashed border-primary/50 rounded-lg p-6 shadow-lg relative animate-print-out font-mono"
      >
        <div className="absolute top-4 right-4">
          <Button onClick={handlePrint} size="icon" variant="ghost">
            <Printer className="h-5 w-5" />
          </Button>
        </div>

        <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto mb-2">
                <JourneyLogo stage='mug' isStatic={true} />
            </div>
          <h2 className="text-2xl font-bold text-primary">Magic Mug</h2>
          <p className="text-sm text-muted-foreground">Order #{order.id.slice(-6)}</p>
          <p className="text-xs text-muted-foreground">{new Date(order.orderDate).toLocaleString()}</p>
        </div>

        <Separator className="my-4 border-dashed" />
        
        <div className="space-y-2 text-sm">
          {order.items.map((item, index) => (
            <div key={index} className="flex justify-between">
              <span className="flex-1 truncate pr-2">{item.name} x{item.quantity}</span>
              <span className="text-right">₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        
        <Separator className="my-4 border-dashed" />
        
        <div className="space-y-2 text-sm font-semibold">
           <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{order.totalPrice.toFixed(2)}</span>
          </div>
           <div className="flex justify-between">
            <span>Taxes</span>
            <span>INCLUDED</span>
          </div>
          <div className="flex justify-between text-lg text-primary pt-2">
            <span>TOTAL</span>
            <span>₹{order.totalPrice.toFixed(2)}</span>
          </div>
        </div>

        <Separator className="my-4 border-dashed" />

        <div className="text-center text-xs text-muted-foreground">
          <p>Thank you for your order!</p>
          <p>Find your magic at magic-mug.com</p>
        </div>
      </div>

       {/* This is the content that will be printed */}
      <div className="hidden print-only">
        {/* Simplified for printing */}
        <div className="p-4 font-mono text-xs">
            <h2 className="text-center text-lg font-bold">Magic Mug</h2>
            <p className="text-center">Order #{order.id.slice(-6)}</p>
            <p className="text-center">{new Date(order.orderDate).toLocaleString()}</p>
            <hr className="my-2 border-dashed border-black" />
            {order.items.map((item, index) => (
                <div key={index} className="flex justify-between">
                <span>{item.name} x{item.quantity}</span>
                <span>Rs. {(item.price * item.quantity).toFixed(2)}</span>
                </div>
            ))}
            <hr className="my-2 border-dashed border-black" />
            <div className="flex justify-between font-bold">
                <span>TOTAL</span>
                <span>Rs. {order.totalPrice.toFixed(2)}</span>
            </div>
            <hr className="my-2 border-dashed border-black" />
            <p className="text-center">Thank you!</p>
        </div>
      </div>
    </div>
  );
}
