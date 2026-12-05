import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Catalog, CatalogSkeleton } from "@/components/store/catalog";
import { BAKERY } from "@/components/store/shared";
import { buttonVariants } from "@/components/ui/button";

function EditorialPhoto({ desktop, mobile, eager = false }: { desktop: string; mobile: string; eager?: boolean }) {
  const common = { alt: "", width: 1440, height: 780, sizes: "100vw", loading: eager ? "eager" as const : "lazy" as const, fetchPriority: eager ? "high" as const : "auto" as const };
  const { props: desktopProps } = getImageProps({ ...common, src: BAKERY + "/" + desktop });
  const { props: mobileProps } = getImageProps({ ...common, src: BAKERY + "/" + mobile });
  return (
    <picture className="editorial-photo">
      <source media="(max-width: 767px)" srcSet={mobileProps.srcSet} sizes={mobileProps.sizes} />
      <img {...desktopProps} alt="" />
    </picture>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <EditorialPhoto desktop="hero-desktop.png" mobile="hero-mobile.png" eager />
        <span className="hero-shade" aria-hidden="true" />
        <h1 id="hero-heading">Handcrafted Delights<br />for Every Occasion.<br />Made Fresh Daily.</h1>
      </section>
      <section className="signature page-gutter" aria-labelledby="signature-heading">
        <div className="signature__header">
          <h2 id="signature-heading" className="section-title">Our Signature Cakes</h2>
          <Link href="/shop" className="signature__link">Shop Now</Link>
        </div>
        <Suspense fallback={<CatalogSkeleton featured />}><Catalog featured /></Suspense>
        <Link href="/shop" className={buttonVariants({ className: "signature__mobile-link store-button" })}>Shop Now</Link>
      </section>
      <section className="craft" aria-labelledby="craft-heading">
        <EditorialPhoto desktop="craft-desktop.png" mobile="craft-mobile.png" />
        <div className="craft__copy page-gutter">
          <h2 id="craft-heading">Union Made Is Well Made</h2>
          <p>Our cakes are crafted with premium ingredients to guarantee quality in every bite.</p>
        </div>
      </section>
      <section id="group-order" className="group-order page-gutter" aria-labelledby="group-heading">
        <div className="group-order__copy">
          <Image src={BAKERY + "/logo-group.png"} width={162} height={32} alt="" />
          <h2 id="group-heading" className="section-title">Group Order</h2>
          <p>Whether you&apos;re treating clients or celebrating a company milestone, our cakes are sure to impress. We offer a variety of sizes to suit any occasion.</p>
          <a href="https://union-bakery.com/group-order" className={buttonVariants({ className: "store-button" })}>Discover More</a>
        </div>
        <div className="group-order__image">
          <Image src={BAKERY + "/group-order.png"} alt="A slice of pistachio raspberry pie beside a whole tart" fill sizes="(max-width: 767px) 100vw, 50vw" />
        </div>
      </section>
    </>
  );
}
