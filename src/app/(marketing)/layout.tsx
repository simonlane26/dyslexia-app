import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Atkinson_Hyperlegible } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { LandingHeader } from "@/components/LandingHeader";
import { landing } from "@/lib/landingTheme";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  // `absolute` stops the root layout's "%s | DyslexiaWrite" template from
  // wrapping this again — this title already ends in "| DyslexiaWrite", so
  // without `absolute` it rendered as "...| DyslexiaWrite | DyslexiaWrite".
  title: { absolute: "Dyslexia Writing Tools for Clear, Confident Writing | DyslexiaWrite" },
  description:
    "AI text simplification, sentence rewriting, read-aloud, and dyslexia-friendly fonts in one writing app. Built for dyslexic writers — free to start.",
  alternates: { canonical: "https://www.dyslexiawrite.com/" },
  openGraph: {
    title: "DyslexiaWrite — Write, Simplify & Read Aloud",
    description:
      "Dictation, text simplification, and read-aloud built for dyslexic readers and writers.",
    url: "https://www.dyslexiawrite.com/",
    siteName: "DyslexiaWrite",
    images: [{ url: "https://www.dyslexiawrite.com/og/cover.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DyslexiaWrite — Write, Simplify & Read Aloud",
    description:
      "Dyslexia-friendly writing app with dictation, simplification, and read-aloud.",
    images: ["https://www.dyslexiawrite.com/og/cover.jpg"],
  },
};

// ✅ required default export
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider>
      <div
        className={`min-h-screen ${fraunces.variable} ${atkinson.variable}`}
        style={{ backgroundColor: landing.bg, fontFamily: landing.fontBody, color: landing.ink }}
      >
        <LandingHeader />
        {children}
      </div>
    </ClerkProvider>
  );
}
