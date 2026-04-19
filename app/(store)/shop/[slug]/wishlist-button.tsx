"use client";
import { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { useToast } from "@/lib/use-toast";

export function WishlistButton({ productId }: { productId: string }) {
  const { data: session } = useSession();
  const { addToast } = useToast();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function toggleWishlist() {
    if (!session) {
      window.location.href = "/login";
      return;
    }
    setLoading(true);
    try {
      if (saved) {
        await fetch("/api/wishlist", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        setSaved(false);
        addToast({ title: "Removed from wishlist", variant: "default" });
      } else {
        await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        setSaved(true);
        addToast({ title: "Saved to wishlist", variant: "success" });
      }
    } catch {} finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="lg"
      className="w-full"
      onClick={toggleWishlist}
      disabled={loading}
    >
      <Heart className={`h-4 w-4 mr-2 ${saved ? "fill-red-500 text-red-500" : ""}`} />
      {saved ? "Saved to Wishlist" : "Save to Wishlist"}
    </Button>
  );
}
