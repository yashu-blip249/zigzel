import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "Zivowan — The Mental Health Digital Marketplace", template: "%s | Zivowan" },
  description: "The marketplace for mental health digital products. Therapy worksheets, CBT tools, meditation guides, self-help workbooks, and counseling resources for therapists and individuals.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: "Zivowan",
    title: "Zivowan — The Mental Health Digital Marketplace",
    description: "Digital tools for therapists, counselors, and self-help. Therapy worksheets, CBT workbooks, meditation guides, and professional resources.",
  },
  twitter: { card: "summary_large_image" },
  other: { "theme-color": "#0F172A" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0F172A" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Providers>{children}</Providers>
        <Script id="sw-register" strategy="afterInteractive">
          {`if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').catch(()=>{})}`}
        </Script>
      </body>
    </html>
  );
}
