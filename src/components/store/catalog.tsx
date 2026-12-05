import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { getProducts, StoreApiError } from "@/lib/store/api";
import { CakeImage, Price } from "./shared";
import { Retry } from "./retry";

const featuredSlugs = ["flash-sale-product-1", "red-velvet-christmas-edition", "nutella-ferrero", "pistachio-raspberry-pie"];
const productLabels: Record<string, string> = {
  "flash-sale-product-1": "Best Seller",
  "red-velvet-christmas-edition": "Seasonal",
  "pistachio-raspberry-pie": "Seasonal",
};

export function productLabel(slug: string) {
  return productLabels[slug];
}

export async function Catalog({ featured = false }: { featured?: boolean }) {
  let allProducts;
  try {
    allProducts = await getProducts();
  } catch (error) {
    return (
      <div className="empty-catalog" role="status">
        <p>{error instanceof StoreApiError ? error.message : "We could not load the cakes. Please try again."}</p>
        <Retry />
      </div>
    );
  }
  const ordered = featuredSlugs.flatMap((slug) => allProducts.find((product) => product.slug === slug) ?? []);
  const products = featured ? [...ordered, ...allProducts.filter((product) => !featuredSlugs.includes(product.slug))].slice(0, 4) : allProducts;
  if (products.length === 0) {
    return <div className="empty-catalog"><p>There are no cakes on the menu right now.</p><Retry /></div>;
  }
  return (
    <ul className={featured ? "catalog-grid featured-grid" : "catalog-grid"} aria-label={featured ? "Signature cakes" : "All cakes"}>
      {products.map((product) => (
        <li key={product.id}>
          <Link className="product-card" href={`/shop/${product.slug}`} prefetch={false}>
            <div className="product-card__image">
              <CakeImage image={product.image} sizes={featured ? "(max-width: 767px) 280px, 25vw" : "(max-width: 767px) 50vw, 25vw"} />
              {productLabel(product.slug) && <span className="ribbon">{productLabel(product.slug)}</span>}
            </div>
            <div className="product-card__label"><h3>{product.title}</h3><Price price={product.price} /></div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CatalogSkeleton({ featured = false }: { featured?: boolean }) {
  return (
    <div className={featured ? "catalog-grid featured-grid" : "catalog-grid"} role="status" aria-label="Loading cakes">
      {Array.from({ length: featured ? 4 : 8 }, (_, index) => (
        <div aria-hidden="true" key={index}><Skeleton className="aspect-square rounded-none" /><Skeleton className="mt-3 h-4 w-3/5 rounded-none" /></div>
      ))}
    </div>
  );
}
