import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://airplane-tracker.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Airplane Tracker - Real-time Flight Tracking & Live Aircraft Map",
    template: "%s | Airplane Tracker",
  },
  description: "Track airplanes worldwide in real-time with our live flight tracker. View aircraft positions, flight details, routes, and more. Powered by OpenSky Network data.",
  keywords: [
    "airplane tracker",
    "flight tracker",
    "live flight tracking",
    "aircraft positions",
    "real-time flights",
    "flight radar",
    "plane tracker",
    "flight map",
    "aircraft tracking",
    "opensky network",
  ],
  authors: [{ name: "Airplane Tracker" }],
  creator: "Airplane Tracker",
  publisher: "Airplane Tracker",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Airplane Tracker",
    title: "Airplane Tracker - Real-time Flight Tracking & Live Aircraft Map",
    description: "Track airplanes worldwide in real-time with our live flight tracker. View aircraft positions, flight details, routes, and more.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Airplane Tracker - Real-time Flight Tracking",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Airplane Tracker - Real-time Flight Tracking",
    description: "Track airplanes worldwide in real-time with our live flight tracker.",
    images: ["/og-image.png"],
    creator: "@airplanetracker",
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="google-adsense-account" content="ca-pub-1285117831702493" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1285117831702493"
          crossOrigin="anonymous"
        />
        <link rel="canonical" href={siteUrl} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Airplane Tracker",
              description: "Real-time airplane tracking application using OpenSky Network data",
              url: siteUrl,
              applicationCategory: "TravelApplication",
              operatingSystem: "Web Browser",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              featureList: [
                "Real-time flight tracking",
                "Live aircraft positions on map",
                "Flight details and information",
                "Multiple map styles",
                "Flight trail visualization",
              ],
              browserRequirements: "Requires JavaScript and a modern web browser",
              softwareVersion: "1.0.0",
              datePublished: "2024-01-01",
            }),
          }}
        />
      </body>
    </html>
  );
}
