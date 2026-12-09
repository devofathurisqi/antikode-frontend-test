import { Skeleton } from "@/components/ui/skeleton";
import { getProduct, getProducts, StoreApiError } from "@/lib/store/api";
import { Retry } from "./retry";
import { ProductDiscovery } from "./product-discovery";
import { ShopCatalog } from "./shop-catalog";

import { featuredSlugs } from "./plates";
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
  const menu = [...ordered, ...allProducts.filter((product) => !featuredSlugs.includes(product.slug))];
  const products = featured ? menu.slice(0, 4) : menu;
  if (products.length === 0) {
    return (
      <div className="empty-catalog">
        <p>There are no cakes on the menu right now.</p>
        <Retry />
      </div>
    );
  }
  // The list endpoint quotes the maximum, which can belong to a sold-out size.
  const priced = await Promise.all(
    products.map(async (product) => {
      const detail = await getProduct(product.slug).catch(() => null);
      const first = detail?.variants.filter((v) => v.available).sort((a, b) => a.price.amount - b.price.amount)[0];
      return first ? { ...product, price: first.price, priceLabel: "From" } : product;
    }),
  );
  return featured ? <ProductDiscovery products={priced} /> : <ShopCatalog products={priced} labels={productLabels} />;
}

export function CatalogSkeleton({ featured = false }: { featured?: boolean }) {
  if (featured) return <div className="counter counter-loading" role="status" aria-label="Loading cakes" />;
  return (
    <div className="catalog-grid" role="status" aria-label="Loading cakes">
      {Array.from({ length: 8 }, (_, index) => (
        <div aria-hidden="true" key={index}>
          <Skeleton className="aspect-square rounded-none" />
          <Skeleton className="mt-3 h-4 w-3/5 rounded-none" />
        </div>
      ))}
    </div>
  );
}
