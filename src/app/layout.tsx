import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "Project Blueprint & Scope Engine | Cynbit Technologies",
    template: "%s | Cynbit Blueprint",
  },
  description:
    "Interactive project scoping, Launch Offer estimator, AI automation ROI calculator, and structured proposal handoff prototype built for Cynbit Technologies (cynbit.in).",
  applicationName: "Cynbit Blueprint Engine",
  keywords: [
    "Cynbit Technologies",
    "Project Estimator",
    "AI Automation ROI",
    "Software Scoping",
    "Website Development Jaipur",
  ],
};

export const viewport: Viewport = {
  themeColor: "#006067",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-surface text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
