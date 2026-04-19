"use client";

import { useState } from "react";
import { useCartStore, type CartItem } from "@/lib/cart-store";
import { useToast } from "@/lib/use-toast";
import { Button } from "@/components/ui/button";

export function AddToCartButton({ item }: { item: CartItem }) {
  const { items, addItem } = useCartStore();
  const { addToast } = useToast();
  const [added, setAdded] = useState(false);
  const isInCart = items.some((i) => i.id === item.id && i.type === item.type);

  function handleAdd() {
    addItem(item);
    setAdded(true);
    addToast({ title: "Added to cart", description: item.title, variant: "success" });
    setTimeout(() => setAdded(false), 2500);
  }

  if (isInCart && !added) {
    return (
      <Button size="xl" variant="secondary" className="w-full" disabled>
        <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" className="animate-check" />
        </svg>
        Already in Cart
      </Button>
    );
  }

  if (added) {
    return (
      <Button size="xl" className="w-full bg-green-500 hover:bg-green-600 text-white" disabled>
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" className="animate-check" />
        </svg>
        <span className="animate-fade-text">Added to cart!</span>
      </Button>
    );
  }

  return (
    <Button
      size="xl"
      variant="accent"
      className="w-full animate-pulse-cta group"
      onClick={handleAdd}
    >
      <svg
        className="h-5 w-5 transition-transform group-hover:scale-110"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
      </svg>
      Add to Cart
    </Button>
  );
}
