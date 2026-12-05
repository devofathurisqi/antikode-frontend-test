"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "./cart-provider";
import { Logo, mainLinks } from "./shared";

export function SiteHeader() {
  const pathname = usePathname();
  const { count, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const accountScreen = ["/login", "/register", "/account"].includes(pathname);

  if (accountScreen) return <header className="site-header site-header--account"><Logo olive /></header>;

  return (
    <header className={`site-header ${pathname === "/" ? "site-header--overlay" : ""}`}>
      <Logo />
      <nav aria-label="Main navigation" className="site-nav">
        <div className="desktop-links">
          {mainLinks.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}
          <span aria-hidden="true" className="nav-dot">•</span>
        </div>
        <button type="button" className="nav-action" onClick={() => openCart()} aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}>
          Cart {count > 0 && <span aria-hidden="true">({count})</span>}
        </button>
        <Link href="/account" className="desktop-account">Account</Link>
        <div className="mobile-menu">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger className="nav-action menu-trigger" aria-label="Open navigation"><Menu size={22} aria-hidden="true" /></SheetTrigger>
            <SheetContent className="menu-sheet paper-surface">
              <SheetTitle className="drawer-heading">Menu</SheetTitle>
              <SheetDescription className="sr-only">Union Bakery navigation</SheetDescription>
              <nav aria-label="Mobile navigation">
                {[...mainLinks, { href: "/account", label: "Account" }].map(({ href, label }) => (
                  <SheetClose key={href} render={<Link href={href} />} nativeButton={false}>{label}</SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
