import { Skeleton } from "@/components/ui/skeleton";
import { getProducts, StoreApiError } from "@/lib/store/api";
import { Retry } from "./retry";
import { ProductDiscovery } from "./product-discovery";
import { ShopCatalog } from "./shop-catalog";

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
  return featured ? <ProductDiscovery products={products} /> : <ShopCatalog products={products} labels={productLabels} />;
}

export function CatalogSkeleton({ featured = false }: { featured?: boolean }) {
  if (featured) return <div className="discovery" role="status" aria-label="Loading cakes"><Skeleton className="aspect-[5/4]" /><Skeleton className="min-h-56" /></div>;
  return (
    <div className="catalog-grid" role="status" aria-label="Loading cakes">
      {Array.from({ length: 8 }, (_, index) => (
        <div aria-hidden="true" key={index}><Skeleton className="aspect-square rounded-none" /><Skeleton className="mt-3 h-4 w-3/5 rounded-none" /></div>
      ))}
    </div>
  );
}
