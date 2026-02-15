
"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Order } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCircle, Coffee, Box, PackageCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Invoice } from '@/components/checkout/Invoice';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"

const statusSteps = [
  { status: 'confirmed', title: 'Order Confirmed', icon: CheckCircle },
  { status: 'brewing', title: 'Brewing Your Order', icon: Coffee },
  { status: 'ready', title: 'Ready for Pickup/Delivery', icon: PackageCheck },
];

export default function OrderTrackingPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.orderId as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = () => {
      let allOrders: Order[] = [];
      try {
        const ordersJSON = localStorage.getItem('magicmug-orders') || '[]';
        allOrders = JSON.parse(ordersJSON);
      } catch (e) {
        console.error("Failed to parse orders from localStorage on tracking page", e);
      }

      const currentOrder = allOrders.find(o => o.id === orderId);

      if (currentOrder) {
        // Check if status has changed before setting state to avoid unnecessary re-renders
        setOrder(prevOrder => {
          if (JSON.stringify(prevOrder) !== JSON.stringify(currentOrder)) {
            return currentOrder;
          }
          return prevOrder;
        });
      } else if (!isLoading) { // Only redirect if not initial load
        router.replace('/profile'); // Redirect if order not found
      }
      setIsLoading(false);
    };

    fetchOrder(); // Initial fetch

    // Poll for status updates
    const interval = setInterval(fetchOrder, 2000); // Check every 2 seconds

    return () => clearInterval(interval);

  }, [orderId, router, isLoading]);
  
  if (isLoading) {
    return <div className="text-center py-20">Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <p className="text-xl">Order not found.</p>
        <Link href="/profile">
          <Button variant="link">Go to your profile</Button>
        </Link>
      </div>
    );
  }

  const currentStatusIndex = statusSteps.findIndex(step => step.status === order.status);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-primary">Track Your Order</h1>
        <p className="text-muted-foreground">Order ID: #{order.id.slice(-6)}</p>
      </div>

      <Card>
        <CardContent className="pt-6">
            <div className="flex justify-between items-center">
                {statusSteps.map((step, index) => {
                    const isActive = index <= currentStatusIndex;
                    return (
                        <div key={step.status} className="flex-1 flex flex-col items-center relative">
                            <div className={cn(
                                "h-12 w-12 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                                isActive ? "bg-primary border-primary text-primary-foreground" : "bg-muted border-border text-muted-foreground"
                            )}>
                                <step.icon className="h-6 w-6" />
                            </div>
                            <p className={cn(
                                "mt-2 text-sm font-semibold text-center",
                                isActive ? "text-primary" : "text-muted-foreground"
                            )}>
                                {step.title}
                            </p>
                            {index < statusSteps.length - 1 && (
                               <div className={cn(
                                   "absolute top-6 left-1/2 w-full h-1 -z-10",
                                   "bg-border"
                               )}>
                                    <div className={cn(
                                        "h-full bg-primary transition-all duration-500",
                                        currentStatusIndex > index ? "w-full" : "w-0"
                                    )}></div>
                               </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
          <CardDescription>Placed on {new Date(order.orderDate).toLocaleString()}</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {order.items.map((item, index) => (
              <li key={index} className="flex justify-between text-sm">
                <span>{item.name} x {item.quantity}</span>
                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <hr className="my-4" />
          <div className="flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span className="text-primary">₹{order.totalPrice.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-center gap-4">
        <Link href="/menu" passHref><Button variant="outline">Continue Shopping</Button></Link>
         <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button>View Receipt</Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="max-w-lg">
             <AlertDialogHeader>
                <AlertDialogTitle>Your Receipt</AlertDialogTitle>
            </AlertDialogHeader>
            <div className="scale-90">
                 <Invoice order={order} />
            </div>
            <AlertDialogFooter>
                <AlertDialogCancel>Close</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

    </div>
  );
}
