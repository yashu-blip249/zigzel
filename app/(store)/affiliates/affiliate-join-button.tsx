"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function AffiliateJoinButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState("");

  async function handleJoin() {
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/affiliate/join", {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }
        throw new Error(data.error || "Failed to join");
      }

      setJoined(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  if (joined) {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-100 px-6 py-3 text-emerald-800 font-medium">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
        You&apos;re now an affiliate! Check your dashboard for your referral link.
      </div>
    );
  }

  return (
    <div>
      <Button
        size="lg"
        className="bg-white text-emerald-900 hover:bg-emerald-50"
        onClick={handleJoin}
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            Joining...
          </>
        ) : (
          "Join Affiliate Program"
        )}
      </Button>
      {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  );
}
