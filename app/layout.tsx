import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { Mark } from "@/components/ui/logo";
import Offline from "@/components/ui/offline";
import "./globals.css";
import "@/components/ui/splash.css";

// The public address. Every copy of the site (Netlify, *.vercel.app) names it as the canonical one.
const SITE = "https://flashcardx.bea-b.site";
const TITLE = "flashcardx: Anki-style flashcards in your browser";
const DESCRIPTION =
  "A free flashcard app with spaced repetition. Import Anki .apkg decks or write your own, and study on any device. No account, and it works offline.";

// Tells search engines what the page is: a free study app.
const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "flashcardx",
  url: SITE,
  description: DESCRIPTION,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "flashcardx", title: TITLE, description: DESCRIPTION, images: ["/icon-512.png"] },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION, images: ["/icon-512.png"] },
  // Added to a phone's home screen, it opens full screen like an app.
  manifest: "/manifest.webmanifest",
  icons: { icon: "/logo.svg", apple: "/apple-icon.png" },
  appleWebApp: { title: "flashcardx", statusBarStyle: "black-translucent" },
};

// Before the app starts, the browser bar follows the device; app.tsx then matches it to the theme showing.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#111113" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets data-theme on <html> before React hydrates, hence suppressHydrationWarning.
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* The opening screen: in the static HTML so it paints before any script; it leaves when app.tsx sets data-ready on <html>. */}
        <div className="splash" aria-hidden="true">
          <div className="splash-stage">
            <div className="splash-mark">
              <Mark />
            </div>
            <p className="splash-name">
              {Array.from("flashcardx", (letter, i) => (
                <span key={i} style={{ "--i": i } as React.CSSProperties}>
                  {letter}
                </span>
              ))}
            </p>
            <div className="splash-line">
              <i />
            </div>
          </div>
        </div>
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
          {/* Own stacking context, so Base UI's portaled pop-ups always sit above the page. */}
          <div className="root">{children}</div>
        </ThemeProvider>
        <Offline />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      </body>
    </html>
  );
}
