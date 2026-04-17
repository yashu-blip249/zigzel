"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

interface FollowButtonProps {
  sellerId: string;
}

export function FollowButton({ sellerId }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [followerCount, setFollowerCount] = useState<number | null>(null);

  async function handleFollow() {
    setLoading(true);
    try {
      const res = await fetch(`/api/sellers/${sellerId}/follow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (res.ok) {
        setIsFollowing(data.following ?? !isFollowing);
        if (data.followerCount !== undefined) {
          setFollowerCount(data.followerCount);
        }
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={handleFollow}
        disabled={loading}
        size="sm"
        variant={isFollowing ? "outline" : "accent"}
        className={`rounded-full px-5 ${isFollowing ? "border-white/20 text-white hover:bg-white/10 bg-transparent" : ""}`}
      >
        {loading ? (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        ) : isFollowing ? (
          <>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            Following
          </>
        ) : (
          <>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Follow
          </>
        )}
      </Button>
      {followerCount !== null && (
        <span className="text-xs text-slate-400">{followerCount} follower{followerCount !== 1 ? "s" : ""}</span>
      )}
    </div>
  );
}
