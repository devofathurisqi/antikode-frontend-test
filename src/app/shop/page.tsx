import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog, CatalogSkeleton } from "@/components/store/catalog";
import { PRICE_NOTE } from "@/components/store/shared";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <section className="shop page-gutter" aria-labelledby="shop-heading">
      <div className="shop-intro">
        <p className="eyebrow">Union Bakery / The Collection</p>
        <h1 id="shop-heading" className="section-title">Handcrafted <em>signature cakes.</em></h1>
        <p className="price-note">*{PRICE_NOTE}</p>
      </div>
      <Suspense fallback={<CatalogSkeleton />}><Catalog /></Suspense>
    </section>
  );
}
