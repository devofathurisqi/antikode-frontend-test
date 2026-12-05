import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="shop empty-catalog page-gutter">
      <h1 className="section-title">This page is unavailable</h1>
      <p>Explore the shop to find a cake that&apos;s available today.</p>
      <Link href="/shop" className={buttonVariants({ className: "store-button" })}>Browse Shop</Link>
    </section>
  );
}
