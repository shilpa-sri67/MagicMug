
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ShoppingCart, Package, PersonStanding } from 'lucide-react';
import type { Order, UserProfile } from '@/lib/types';
import { PaymentProcessing } from '@/components/checkout/PaymentProcessing';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, totalPrice, clearCart } = useCart();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [orderType, setOrderType] = useState<'takeout' | 'delivery'>('takeout');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isProcessing && cartItems.length === 0) {
      router.replace('/menu');
    }
    const userJson = localStorage.getItem('magicmug-currentUser');
    if (userJson) {
      try {
        setCurrentUser(JSON.parse(userJson));
      } catch (e) {
        console.error("Failed to parse currentUser from localStorage", e);
        router.replace('/auth?message=profile_error');
      }
    } else {
       router.replace('/auth?message=login_required');
    }
  }, [cartItems, router, isProcessing]);

  const handleConfirmOrder = () => {
    if (orderType === 'delivery' && (!currentUser?.address?.street || !currentUser?.address?.city || !currentUser?.address?.zip)) {
      toast({
        variant: 'destructive',
        title: 'Address Required',
        description: 'Please add a delivery address to your profile before placing a delivery order.',
      });
      router.push('/profile');
      return;
    }
    setIsProcessing(true);
  };
  
  const handlePaymentComplete = () => {
    if (!currentUser) return;

    const deliveryAddress = orderType === 'delivery' && currentUser.address 
      ? `${currentUser.address.street}, ${currentUser.address.city}, ${currentUser.address.zip}`
      : "N/A (Takeout)";

    const newOrder: Order = {
      id: `order-${Date.now()}`,
      customerName: currentUser.name,
      customerEmail: currentUser.email,
      items: cartItems.map(item => ({ name: item.name, quantity: item.quantity, price: item.price })),
      totalPrice: totalPrice,
      orderDate: new Date().toISOString(),
      address: deliveryAddress,
      orderType: orderType,
      status: 'confirmed',
    };
    
    let existingOrders = [];
    try {
      existingOrders = JSON.parse(localStorage.getItem('magicmug-orders') || '[]');
    } catch(e) {
      console.error("Failed to parse existing orders:", e);
    }
    localStorage.setItem('magicmug-orders', JSON.stringify([...existingOrders, newOrder]));

    toast({
      title: "Order Placed!",
      description: "Your order has been confirmed. You can track its progress now.",
    });
    
    clearCart();
    router.push(`/tracking/${newOrder.id}`);
  };


  if (isProcessing) {
    return <PaymentProcessing onComplete={handlePaymentComplete} />;
  }

  if (cartItems.length === 0 || !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 min-h-[calc(100vh-300px)]">
        <ShoppingCart size={64} className="mx-auto mb-6 text-muted-foreground" />
        <h1 className="text-3xl font-semibold mb-4">Your Cart is Empty</h1>
        <Link href="/menu" passHref>
          <Button size="lg">Browse the Menu</Button>
        </Link>
      </div>
    );
  }
  
  const userAddress = currentUser.address;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-primary">Checkout</h1>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Review Your Order</CardTitle>
          <CardDescription>Confirm items and choose delivery or takeout.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <div>
            <Label className="text-lg font-semibold">Order Type</Label>
             <RadioGroup defaultValue="takeout" onValueChange={(v) => setOrderType(v as any)} className="mt-2 grid grid-cols-2 gap-4">
              <div>
                <RadioGroupItem value="takeout" id="takeout" className="peer sr-only" />
                <Label htmlFor="takeout" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                  <PersonStanding className="mb-3 h-6 w-6" />
                  Takeout
                </Label>
              </div>
              <div>
                <RadioGroupItem value="delivery" id="delivery" className="peer sr-only" />
                <Label htmlFor="delivery" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                  <Package className="mb-3 h-6 w-6" />
                  Delivery
                </Label>
              </div>
            </RadioGroup>
          </div>
          
          {orderType === 'delivery' && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Shipping to</h3>
              {userAddress?.street && userAddress?.city ? (
                 <div className="text-sm text-muted-foreground border p-3 rounded-md">
                    <p className="font-medium text-foreground">{currentUser.name}</p>
                    <p>{userAddress.street}</p>
                    <p>{userAddress.city}, {userAddress.zip}</p>
                    {currentUser.phone && <p>{currentUser.phone}</p>}
                 </div>
              ) : (
                <Alert variant="destructive">
                  <AlertTitle>No Address Found!</AlertTitle>
                  <AlertDescription className="flex justify-between items-center">
                    Please add a delivery address to your profile.
                    <Link href="/profile"><Button variant="outline" size="sm">Add Address</Button></Link>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          <div>
            <h3 className="text-lg font-semibold mb-2">Items</h3>
            <ul className="space-y-2">
              {cartItems.map(item => (
                <li key={item.id} className="flex justify-between text-sm">
                  <span>{item.name} x {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <hr className="my-4" />
            <div className="flex justify-between font-bold text-lg">
              <span>Total:</span>
              <span className="text-primary">₹{totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" onClick={handleConfirmOrder}>
            Proceed to Payment (₹{totalPrice.toFixed(2)})
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
