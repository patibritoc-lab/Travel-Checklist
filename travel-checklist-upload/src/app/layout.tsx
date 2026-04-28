import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CloudSyncBootstrap } from "@/components/cloud-sync-bootstrap";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Trip Checklist",
  description: "Pre-trip checklists, visa planning, and shared lists.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TripCheck",
  },
};

export const viewport: Viewport = {
  themeColor: "#0ea5e9",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icon.svg" />
      </head>
      <body
        className={`${geistSans.variable} min-h-dvh font-sans antialiased [font-family:var(--font-geist-sans),system-ui,sans-serif]`}
      >
        <CloudSyncBootstrap />
        {children}
      </body>
    </html>
  );
}
