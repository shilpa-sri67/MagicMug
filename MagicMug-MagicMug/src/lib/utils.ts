
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { CafeMenuItem } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Generates a simple slug-like ID from the item name
export const generateItemId = (name: string): string => {
  return name.toLowerCase().replace(/\s+/g, '-');
};

// A mock function to get menu items from local storage
export const getCafeMenuItems = (): CafeMenuItem[] => {
  if (typeof window === 'undefined') return [];
  const itemsJSON = localStorage.getItem('magicmug-cafe-menu');
  if (!itemsJSON) return [];

  try {
    const items = JSON.parse(itemsJSON);
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error("Failed to parse cafe menu items from localStorage", error);
    return [];
  }
};

// A mock function to save menu items to local storage
export const saveCafeMenuItems = (items: CafeMenuItem[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('magicmug-cafe-menu', JSON.stringify(items));
};
