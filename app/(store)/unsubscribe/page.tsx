import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Unsubscribe | Zivowan",
  description: "Unsubscribe from the Zivowan newsletter.",
};

interface UnsubscribePageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function UnsubscribePage({ searchParams }: UnsubscribePageProps) {
  const { token } = await searchParams;

  let status: "success" | "invalid" | "missing" = "missing";

  if (token) {
    try {
      const subscriber = await db.emailSubscriber.findUnique({
        where: { unsubToken: token },
      });

      if (subscriber && !subscriber.unsubscribedAt) {
        await db.emailSubscriber.update({
          where: { id: subscriber.id },
          data: {
            status: "unsubscribed",
            unsubscribedAt: new Date(),
          },
        });
        status = "success";
      } else if (subscriber?.unsubscribedAt) {
        status = "success"; // Already unsubscribed, still show success
      } else {
        status = "invalid";
      }
    } catch {
      status = "invalid";
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-200px)] items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          {status === "success" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                <svg className="h-8 w-8 text-emerald-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <h1 className="mt-6 text-2xl font-bold text-gray-900">
                You&apos;ve Been Unsubscribed
              </h1>
              <p className="mt-3 text-gray-600">
                You will no longer receive marketing emails from Zivowan.
                We&apos;re sorry to see you go.
              </p>
            </>
          )}

          {status === "invalid" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <h1 className="mt-6 text-2xl font-bold text-gray-900">
                Invalid Link
              </h1>
              <p className="mt-3 text-gray-600">
                This unsubscribe link is invalid or has expired. Please contact
                support if you continue to receive unwanted emails.
              </p>
            </>
          )}

          {status === "missing" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                <svg className="h-8 w-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <h1 className="mt-6 text-2xl font-bold text-gray-900">
                Missing Token
              </h1>
              <p className="mt-3 text-gray-600">
                No unsubscribe token was provided. Please use the unsubscribe
                link from one of our emails.
              </p>
            </>
          )}

          <Button asChild className="mt-6">
            <Link href="/">Back to Home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
