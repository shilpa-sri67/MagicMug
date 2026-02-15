"use client";

import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Trash2, MinusCircle, PlusCircle, ShoppingCart, Utensils, Coffee, Sparkles } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, totalItems, totalPrice } = useCart();

  const ItemIcon = ({ category }: { category: string }) => {
    const iconProps = { className: "h-10 w-10 text-primary/80 shrink-0", "aria-hidden": true };
    switch (category) {
      case 'drink':
        return <Coffee {...iconProps} />;
      case 'food':
        return <Utensils {...iconProps} />;
      case 'merchandise':
        return <Sparkles {...iconProps} />;
      default:
        return <Utensils {...iconProps} />;
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20">
        <ShoppingCart size={64} className="mx-auto mb-6 text-muted-foreground" />
        <h1 className="text-3xl font-semibold mb-4">Your Cart is Empty</h1>
        <p className="text-muted-foreground mb-6">Looks like you haven't added anything to your cart yet.</p>
        <Link href="/menu" passHref>
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
            Browse the Menu
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-primary">Your Shopping Cart</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          {cartItems.map((item) => (
            <Card key={item.id} className="flex items-center p-4 shadow-sm">
               <div className="w-20 h-20 rounded-md flex items-center justify-center shrink-0 mr-6 bg-muted/30">
                  <ItemIcon category={item.category} />
              </div>
              <div className="flex-grow">
                <h2 className="text-lg font-semibold text-primary">{item.name}</h2>
                <p className="text-sm text-muted-foreground">Price: ₹{item.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center space-x-2 ml-auto shrink-0">
                <Button variant="outline" size="icon" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                  <MinusCircle size={18} />
                </Button>
                <Input
                  type="number"
                  value={item.quantity}
                  readOnly
                  className="w-16 h-9 text-center"
                />
                <Button variant="outline" size="icon" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                  <PlusCircle size={18} />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)} className="text-destructive hover:text-destructive/80">
                  <Trash2 size={18} />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <div className="md:col-span-1">
          <Card className="sticky top-24 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Items:</span>
                <span className="font-medium">{totalItems}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-xl font-semibold">
                <span>Total Price:</span>
                <span className="text-primary">₹{totalPrice.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Link href="/checkout" passHref className="w-full">
                <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                  Proceed to Checkout
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
