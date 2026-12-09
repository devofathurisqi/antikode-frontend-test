"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "./cart-provider";
import { Logo, mainLinks } from "./shared";

export function SiteHeader() {
  const pathname = usePathname();
  const { count, open, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const accountScreen = ["/login", "/register", "/account"].includes(pathname);

  const [scene, setScene] = useState("counter");
  const night = pathname === "/" && Boolean(scene);
  const current = (href: string) =>
    pathname === href || (href === "/shop" && pathname.startsWith("/shop/"))
      ? "page"
      : pathname === "/" && scene === "banquet" && href === "/#group-order"
        ? "location"
        : undefined;
  useEffect(() => {
    if (pathname !== "/") return;
    function update() {
      const active = Array.from(document.querySelectorAll(".counter, .banquet")).find((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= 90 && rect.bottom > 90;
      });
      setScene(active?.classList.contains("banquet") ? "banquet" : active ? "counter" : "");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  if (accountScreen)
    return (
      <header className="site-header site-header--account">
        <Logo olive />
      </header>
    );

  return (
    <header className="site-header" data-night={night || undefined}>
      <Logo olive />
      <nav aria-label="Main navigation" className="site-nav">
        <div className="desktop-links">
          {mainLinks.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={current(href)}>
              {label}
            </Link>
          ))}
        </div>
        <button
          type="button"
          className="nav-action"
          onClick={() => openCart()}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
        >
          <ShoppingBag size={16} strokeWidth={1.5} aria-hidden="true" /> Cart
          {count > 0 && (
            <span key={count} className="cart-count" aria-hidden="true">
              {count}
            </span>
          )}
        </button>
        <Link href="/account" className="desktop-account">
          Account
        </Link>
        <div className="mobile-menu">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger className="nav-action menu-trigger" aria-label="Open navigation">
              <Menu size={22} aria-hidden="true" />
            </SheetTrigger>
            <SheetContent className="menu-sheet paper-surface">
              <SheetTitle className="drawer-heading">Menu</SheetTitle>
              <SheetDescription className="sr-only">Union Bakery navigation</SheetDescription>
              <nav aria-label="Mobile navigation">
                {[...mainLinks, { href: "/account", label: "Account" }].map(({ href, label }) => (
                  <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={current(href)}>
                    {label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
