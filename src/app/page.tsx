import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { Catalog, CatalogSkeleton } from "@/components/store/catalog";
import { BAKERY } from "@/components/store/shared";

function EditorialPhoto({ desktop, mobile, hero = false }: { desktop: string; mobile: string; hero?: boolean }) {
  const common = { alt: "", width: 1440, height: 780, loading: hero ? "eager" as const : "lazy" as const, fetchPriority: hero ? "high" as const : "auto" as const };
  const { props: desktopProps } = getImageProps({ ...common, sizes: hero ? "60vw" : "94vw", src: BAKERY + "/" + desktop });
  const { props: mobileProps } = getImageProps({ ...common, sizes: "100vw", src: BAKERY + "/" + mobile });
  return (
    <picture className="campaign-photo">
      <source media="(max-width: 767px)" srcSet={mobileProps.srcSet} sizes={mobileProps.sizes} />
      <img {...desktopProps} alt="" />
    </picture>
  );
}

export default function Home() {
  return (
    <>
      <section className="campaign-hero" aria-labelledby="hero-heading">
        <div className="campaign-hero__copy">
          <p className="eyebrow hero-intro">Union Bakery <span aria-hidden="true">✦</span> Est. 2011</p>
          <h1 id="hero-heading" className="hero-title">
            <span><span>Every slice</span></span>{" "}
            <span><span>tells a <em>story.</em></span></span>
          </h1>
          <p className="hero-intro hero-description">Handcrafted cakes for every occasion. Made fresh daily.</p>
          <Link className="editorial-cta hero-intro" href="/shop">Explore the cakes <ArrowUpRight size={19} aria-hidden="true" /></Link>
        </div>

        <div className="campaign-hero__media">
          <div className="campaign-hero__frame">
            <EditorialPhoto desktop="hero-desktop.png" mobile="hero-mobile.png" hero />
          </div>
        </div>
        <div className="campaign-hero__edge">
          <a href="#signature"><ArrowDown size={15} aria-hidden="true" /> Discover the collection</a>
        </div>
      </section>

      <section id="signature" className="signature page-gutter" aria-labelledby="signature-heading">
        <div className="signature__header">
          <div>
            <p className="eyebrow">The cake counter</p>
            <h2 id="signature-heading" className="section-title">Our signature <em>cakes.</em></h2>
          </div>
          <Link href="/shop" className="editorial-link">Shop all cakes <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
        <Suspense fallback={<CatalogSkeleton featured />}><Catalog featured /></Suspense>
      </section>

      <section className="slice-story" id="the-story" aria-labelledby="craft-heading">
        <div className="slice-stage">
          <div className="slice-image">
            <EditorialPhoto desktop="craft-desktop.png" mobile="craft-mobile.png" />
          </div>
          <div className="slice-copy">
            <p className="eyebrow">From the bakery</p>
            <h2 id="craft-heading">The art of<br />every <em>slice.</em></h2>
            <p>Layered, filled, and finished by hand. Our cakes are made with premium ingredients, from the first layer to the last bite.</p>
            <Link className="editorial-link" href="/shop">Find your slice <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <span className="slice-registration" aria-hidden="true"><ArrowDownRight size={20} />&nbsp; UNION MADE IS WELL MADE</span>
        </div>
      </section>

      <section id="group-order" className="group-order page-gutter" aria-labelledby="group-heading">
        <div className="group-order__image">
          <Image src={BAKERY + "/group-order.png"} alt="A slice of pistachio raspberry pie beside a whole tart" fill sizes="(max-width: 767px) 100vw, 53vw" />
        </div>
        <div className="group-order__copy">
          <p className="eyebrow"><span aria-hidden="true">✦</span> Group orders</p>
          <h2 id="group-heading" className="section-title">A bigger<br /><em>celebration.</em></h2>
          <p>For a company milestone, a table full of friends, or any occasion that calls for more cake.</p>
          <a href="https://union-bakery.com/group-order" className="editorial-link">Discover group orders <ArrowRight size={18} aria-hidden="true" /></a>
        </div>
      </section>
    </>
  );
}
