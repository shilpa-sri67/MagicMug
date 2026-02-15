
export type CafeMenuItem = {
  id: string; // Should be unique, e.g., using UUID
  name: string;
  price: number;
  category: 'drink' | 'food' | 'merchandise';
  remarks?: string;
  imageUrl?: string;
};

export type Rating = {
  orderId: string;
  rating: number; // e.g., 1-5
  comment?: string;
};

export type Order = {
  id: string;
  customerName: string;
  customerEmail: string;
  items: {
    name: string;
    quantity: number;
    price: number;
  }[];
  totalPrice: number;
  orderDate: string; // ISO string
  address: string; // Storing the address used for this specific order
  orderType: 'takeout' | 'delivery';
  status: 'confirmed' | 'brewing' | 'ready';
  rating?: Rating;
};

// This represents an item once it's in the shopping cart.
export interface CartItem {
  id: string; 
  name: string;
  quantity: number;
  price: number; 
  category: 'drink' | 'food' | 'merchandise';
  imageUrl?: string;
}

export interface UserProfile {
  name:string;
  email: string;
  phone?: string;
  allergies?: string[];
  address?: {
    street: string;
    city: string;
    zip: string;
  };
}
