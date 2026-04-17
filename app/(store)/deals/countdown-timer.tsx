"use client";

import { useState, useEffect } from "react";

interface CountdownTimerProps {
  endsAt: string;
}

export function CountdownTimer({ endsAt }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(endsAt));

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = calculateTimeLeft(endsAt);
      setTimeLeft(remaining);
      if (remaining.total <= 0) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  if (timeLeft.total <= 0) {
    return <span className="text-sm font-bold text-white/90">Expired</span>;
  }

  return (
    <span className="text-sm font-mono font-bold text-white/90 tabular-nums">
      {String(timeLeft.hours).padStart(2, "0")}:{String(timeLeft.minutes).padStart(2, "0")}:{String(timeLeft.seconds).padStart(2, "0")}
    </span>
  );
}

function calculateTimeLeft(endsAt: string) {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return { total: 0, hours: 0, minutes: 0, seconds: 0 };

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { total: diff, hours, minutes, seconds };
}
