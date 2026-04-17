"use client";

import { useState } from "react";
import { useCartStore, type CartItem } from "@/lib/cart-store";
import { Button } from "@/components/ui/button";

export function AddToCartButton({ item }: { item: CartItem }) {
  const { items, addItem } = useCartStore();
  const [added, setAdded] = useState(false);
  const isInCart = items.some((i) => i.id === item.id && i.type === item.type);

  function handleAdd() {
    addItem(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  if (isInCart || added) {
    return (
      <Button size="lg" className="w-full" disabled>
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
        Added to Cart
      </Button>
    );
  }

  return (
    <Button size="lg" className="w-full" onClick={handleAdd}>
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
      </svg>
      Add Bundle to Cart
    </Button>
  );
}
