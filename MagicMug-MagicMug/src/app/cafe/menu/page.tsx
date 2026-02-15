
'use client';

import { useState, useEffect } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getCafeMenuItems, saveCafeMenuItems, generateItemId } from '@/lib/utils';
import type { CafeMenuItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, Edit, Coffee, Utensils, Sparkles } from 'lucide-react';

const menuItemSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  price: z.coerce.number().min(0, { message: "Price must be a positive number." }),
  category: z.enum(['drink', 'food', 'merchandise']),
  remarks: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
});

type MenuItemFormValues = z.infer<typeof menuItemSchema>;

export default function CafeMenuPage() {
  const [menuItems, setMenuItems] = useState<CafeMenuItem[]>([]);
  const [editingItem, setEditingItem] = useState<CafeMenuItem | null>(null);
  const { toast } = useToast();

  const form = useForm<MenuItemFormValues>({
    resolver: zodResolver(menuItemSchema),
  });

  useEffect(() => {
    setMenuItems(getCafeMenuItems());
  }, []);

  useEffect(() => {
    saveCafeMenuItems(menuItems);
  }, [menuItems]);

  const onSubmit = (data: MenuItemFormValues) => {
    if (editingItem) {
      // Update existing item
      const updatedItems = menuItems.map(item => 
        item.id === editingItem.id ? { ...item, ...data } : item
      );
      setMenuItems(updatedItems);
      toast({ title: 'Item Updated!', description: `${data.name} has been updated.` });
      setEditingItem(null);
    } else {
      // Add new item
      const newItem: CafeMenuItem = {
        id: generateItemId(data.name) + `-${Date.now()}`, // Ensure unique ID
        ...data,
      };
      setMenuItems([...menuItems, newItem]);
      toast({ title: 'Item Added!', description: `${data.name} has been added to the menu.` });
    }
    form.reset({ name: '', price: 0, category: 'drink', remarks: '', imageUrl: '' });
  };

  const handleEdit = (item: CafeMenuItem) => {
    setEditingItem(item);
    form.reset(item);
  };

  const handleDelete = (id: string) => {
    setMenuItems(menuItems.filter(item => item.id !== id));
    toast({ title: 'Item Deleted', variant: 'destructive' });
  };
  
  const cancelEdit = () => {
    setEditingItem(null);
    form.reset({ name: '', price: 0, category: 'drink', remarks: '', imageUrl: '' });
  };

  const ItemIcon = ({ category }: { category: string }) => {
    switch (category) {
      case 'drink': return <Coffee className="h-5 w-5 text-primary" />;
      case 'food': return <Utensils className="h-5 w-5 text-primary" />;
      case 'merchandise': return <Sparkles className="h-5 w-5 text-primary" />;
      default: return null;
    }
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <Card className="sticky top-24">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              {editingItem ? <Edit /> : <PlusCircle />}
              {editingItem ? 'Edit Menu Item' : 'Add New Item'}
            </CardTitle>
            <CardDescription>
              {editingItem ? 'Update the details for this item.' : 'Fill out the form to add a new item to your menu.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <RadioGroup {...form.register('category')} defaultValue="drink" onValueChange={(value) => form.setValue('category', value as any)} className="flex pt-2">
                  <div className="flex items-center space-x-2"><RadioGroupItem value="drink" id="drink" /><Label htmlFor="drink">Drink</Label></div>
                  <div className="flex items-center space-x-2"><RadioGroupItem value="food" id="food" /><Label htmlFor="food">Food</Label></div>
                  <div className="flex items-center space-x-2"><RadioGroupItem value="merchandise" id="merchandise" /><Label htmlFor="merchandise">Merch</Label></div>
                </RadioGroup>
              </div>
              <div>
                <Label htmlFor="name">Item Name</Label>
                <Input id="name" {...form.register('name')} />
                {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
              </div>
              <div>
                <Label htmlFor="price">Price (₹)</Label>
                <Input id="price" type="number" step="0.01" {...form.register('price')} />
                {form.formState.errors.price && <p className="text-sm text-destructive">{form.formState.errors.price.message}</p>}
              </div>
              <div>
                <Label htmlFor="remarks">Remarks (Optional)</Label>
                <Textarea id="remarks" {...form.register('remarks')} />
              </div>
              <div>
                 <Label htmlFor="imageUrl">Image URL (Optional)</Label>
                 <Input id="imageUrl" {...form.register('imageUrl')} placeholder="https://..."/>
                 {form.formState.errors.imageUrl && <p className="text-sm text-destructive">{form.formState.errors.imageUrl.message}</p>}
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">{editingItem ? 'Update Item' : 'Add Item'}</Button>
                {editingItem && <Button type="button" variant="outline" onClick={cancelEdit}>Cancel</Button>}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <h2 className="text-2xl font-bold mb-4">Current Menu</h2>
        <div className="space-y-4">
          {menuItems.length === 0 ? (
            <p className="text-muted-foreground text-center py-10">No menu items yet. Add one using the form!</p>
          ) : (
            menuItems.map(item => (
              <Card key={item.id} className="p-4 flex justify-between items-center">
                 <div className="flex items-center gap-4">
                  <ItemIcon category={item.category} />
                  <div>
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Price: ₹{item.price.toFixed(2)}
                    </p>
                    {item.remarks && <p className="text-xs text-muted-foreground italic">"{item.remarks}"</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit size={16} /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80" onClick={() => handleDelete(item.id)}><Trash2 size={16} /></Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
