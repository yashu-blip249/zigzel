"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function LoginForm() {
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError("");
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl: "/admin",
    });
    if (result?.error) {
      setError("Invalid email or password.");
      setLoading(false);
    } else if (result?.url) {
      window.location.href = result.url;
    }
  }

  return (
    <div className="relative flex min-h-[calc(100vh-200px)] items-center justify-center px-4 py-16 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-amber-50/30 to-slate-100" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-100/40 via-transparent to-transparent" />

      {/* Decorative floating elements */}
      <div className="absolute top-20 left-[15%] h-32 w-32 rounded-full bg-amber-200/20 blur-3xl animate-float" />
      <div className="absolute bottom-20 right-[15%] h-40 w-40 rounded-full bg-slate-200/30 blur-3xl animate-float-delayed" />
      <div className="absolute top-1/3 right-[25%] h-24 w-24 rounded-full bg-amber-100/20 blur-2xl animate-float-delayed" />

      <div className="relative w-full max-w-md animate-scale-in">
        <Card className="border-slate-200/60 shadow-xl shadow-slate-200/50 backdrop-blur-sm bg-white/80">
          <CardContent className="p-8 sm:p-10">
            <div className="text-center">
              {/* Premium ZW Logo */}
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 shadow-lg shadow-slate-900/20">
                <span className="text-2xl font-bold tracking-tight gradient-text" style={{
                  background: "linear-gradient(135deg, #C8A255 0%, #E4C88A 50%, #C8A255 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}>ZW</span>
              </div>
              <h1 className="mt-6 text-2xl font-bold text-slate-900 tracking-tight">Sign in to Zivowan</h1>
              <p className="mt-2 text-sm text-slate-500">
                Access your purchases, dashboard, and account settings.
              </p>
            </div>

            {registered && (
              <div className="mt-4 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700 text-center">
                Account created successfully. Please sign in.
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700 text-center">
                {error}
              </div>
            )}

            {/* Email login */}
            <form onSubmit={handleEmailLogin} className="mt-8 space-y-4">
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
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium text-slate-700">Password</Label>
                  <Link href="/forgot-password" className="text-xs text-amber-600 hover:text-amber-700 transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="rounded-xl h-12"
                />
              </div>
              <Button type="submit" variant="accent" className="w-full h-12 text-[15px]" size="lg" disabled={loading}>
                {loading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Signing in...
                  </>
                ) : "Sign In"}
              </Button>
            </form>

            <div className="relative my-8">
              <Separator />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/80 px-4 text-xs font-medium text-slate-400">or</span>
            </div>

            {/* Google login */}
            <Button
              className="w-full h-12 bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm text-[15px]"
              size="lg"
              onClick={() => signIn("google", { callbackUrl: "/" })}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </Button>

            {/* Sign up link */}
            <p className="mt-6 text-center text-sm text-slate-500">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-semibold text-amber-600 hover:text-amber-700 transition-colors">
                Sign up
              </Link>
            </p>

            {/* Social proof */}
            <div className="mt-6 text-center">
              <div className="flex items-center justify-center gap-1 mb-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <svg key={s} className="h-3.5 w-3.5 text-amber-400 fill-amber-400" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-xs font-semibold text-slate-600">Join 4,800+ mental health professionals</p>
              <p className="text-[10px] text-slate-400 mt-0.5">who trust Zivowan for therapy worksheets & clinical tools</p>
            </div>

            <p className="mt-6 text-center text-xs text-slate-400">
              By signing in, you agree to our{" "}
              <a href="/terms" className="text-slate-600 hover:text-amber-600 hover:underline transition-colors">Terms</a>{" "}
              and{" "}
              <a href="/privacy" className="text-slate-600 hover:text-amber-600 hover:underline transition-colors">Privacy Policy</a>.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[calc(100vh-200px)] items-center justify-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
