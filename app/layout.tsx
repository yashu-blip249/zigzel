import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "Zigzel — Print-on-Demand Marketplace", template: "%s | Zigzel" },
  description: "The print-on-demand marketplace for unique designs. Custom t-shirts, mugs, phone cases, posters, stickers, canvas prints, 3D designs & more. Made to order, shipped worldwide.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: "Zigzel",
    title: "Zigzel — Print-on-Demand Marketplace",
    description: "Custom t-shirts, mugs, phone cases, posters, stickers, 3D designs & more. Unique designs from independent artists, made to order & shipped worldwide.",
  },
  twitter: { card: "summary_large_image" },
  other: { "theme-color": "#7C3AED" },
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
