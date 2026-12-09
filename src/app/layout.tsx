import type { Metadata } from "next";
import { CartProvider } from "@/components/store/cart-provider";
import { CartOverlay } from "@/components/store/cart-overlay";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { Toaster } from "@/components/ui/sonner";
import "@fontsource-variable/montserrat";
import "@fontsource/rozha-one/latin-400.css";
import "@fontsource/eb-garamond/latin-400-italic.css";
import "@fontsource/eb-garamond/latin-400.css";
import "./globals.css";
import "./editorial.css";
import "./atelier.css";

export const metadata: Metadata = {
  title: { default: "Union Bakery | Handcrafted Cakes", template: "%s | Union Bakery" },
  description: "Browse Union Bakery’s signature cakes and personalize a cake for your next celebration.",
  robots: { index: false, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="paper-surface">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <CartProvider>
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <SiteFooter />
          <CartOverlay />
          <Toaster position="top-center" theme="light" duration={5500} />
        </CartProvider>
      </body>
    </html>
  );
}
