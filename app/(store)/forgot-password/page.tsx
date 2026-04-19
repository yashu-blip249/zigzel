"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch {
      // Always show success to not reveal if email exists
    }
    setSubmitted(true);
    setLoading(false);
  }

  return (
    <div className="relative flex min-h-[calc(100vh-200px)] items-center justify-center px-4 py-16 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-amber-50/30 to-slate-100" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-100/40 via-transparent to-transparent" />

      <div className="relative w-full max-w-md animate-scale-in">
        <Card className="border-slate-200/60 shadow-xl shadow-slate-200/50 backdrop-blur-sm bg-white/80">
          <CardContent className="p-8 sm:p-10">
            <div className="text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 shadow-lg shadow-slate-900/20">
                <span className="text-2xl font-bold tracking-tight" style={{
                  background: "linear-gradient(135deg, #C8A255 0%, #E4C88A 50%, #C8A255 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}>ZW</span>
              </div>
              <h1 className="mt-6 text-2xl font-bold text-slate-900 tracking-tight">Reset your password</h1>
              <p className="mt-2 text-sm text-slate-500">
                Enter your email and we will send you a reset link.
              </p>
            </div>

            {submitted ? (
              <div className="mt-8 rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-700 text-center">
                If an account exists with that email, we have sent a password reset link. Please check your inbox.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-slate-700">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="rounded-xl h-12"
                  />
                </div>
                <Button type="submit" variant="accent" className="w-full h-12 text-[15px]" size="lg" disabled={loading}>
                  {loading ? "Sending..." : "Send Reset Link"}
                </Button>
              </form>
            )}

            <p className="mt-6 text-center text-sm text-slate-500">
              <Link href="/login" className="font-semibold text-amber-600 hover:text-amber-700 transition-colors">
                Back to sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
