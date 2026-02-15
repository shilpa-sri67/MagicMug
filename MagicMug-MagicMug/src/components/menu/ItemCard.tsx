
"use client";

import { Card, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { CafeMenuItem } from '@/lib/types';
import { useCart } from '@/contexts/CartContext';
import { MinusCircle, PlusCircle, ShoppingCart, Utensils, Coffee, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ItemCardProps {
  item: CafeMenuItem;
}

export function ItemCard({ item }: ItemCardProps) {
  const { cartItems, addToCart, updateQuantity } = useCart();
  const itemInCart = cartItems.find((cartItem) => cartItem.id === item.id);
  const itemQuantity = itemInCart?.quantity || 0;

  const handleAddToCart = () => {
    addToCart(item);
  };

  const handleUpdateQuantity = (newQuantity: number) => {
    updateQuantity(item.id, newQuantity);
  };
  
  const Icon = ({ category }: { category: string }) => {
    const iconProps = { className: "h-16 w-16 text-primary/80 transition-transform group-hover:scale-110", "aria-hidden": true };
    switch (category) {
      case 'drink': return <Coffee {...iconProps} />;
      case 'food': return <Utensils {...iconProps} />;
      case 'merchandise': return <Sparkles {...iconProps} />;
      default: return <ShoppingCart {...iconProps} />;
    }
  };

  return (
    <Card className="group flex flex-col justify-between shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
      <CardHeader className="flex-grow flex flex-col items-center justify-center text-center p-6 bg-muted/30">
        <Icon category={item.category} />
      </CardHeader>
      
      <div className="p-4 bg-card">
         <CardTitle className="text-xl text-primary text-center mb-2 truncate">{item.name}</CardTitle>
         {item.remarks && <p className="text-xs text-muted-foreground italic text-center mb-4 h-8 overflow-hidden">"{item.remarks}"</p>}
      </div>

      <CardFooter className="flex items-center justify-between bg-muted/20 p-4 mt-auto">
        <p className="text-xl font-bold text-primary">₹{item.price.toFixed(2)}</p>

        {itemQuantity === 0 ? (
          <Button onClick={handleAddToCart} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <ShoppingCart className="mr-2 h-4 w-4" /> Add
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => handleUpdateQuantity(itemQuantity - 1)}>
              <MinusCircle className="h-6 w-6" />
            </Button>
            <span className="text-lg font-bold w-8 text-center">{itemQuantity}</span>
            <Button variant="ghost" size="icon" onClick={() => handleUpdateQuantity(itemQuantity + 1)}>
              <PlusCircle className="h-6 w-6" />
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
