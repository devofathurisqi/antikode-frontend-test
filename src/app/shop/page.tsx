import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog, CatalogSkeleton } from "@/components/store/catalog";
import { PRICE_NOTE } from "@/components/store/shared";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <section className="shop page-gutter" aria-labelledby="shop-heading">
      <h1 id="shop-heading" className="section-title">Handcrafted Signature Cakes</h1>
      <p className="price-note">*{PRICE_NOTE}</p>
      <Suspense fallback={<CatalogSkeleton />}><Catalog /></Suspense>
    </section>
  );
}
