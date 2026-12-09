import { Suspense } from "react";
import { Catalog, CatalogSkeleton } from "@/components/store/catalog";
import { TableStories } from "@/components/store/table-stories";

export default function Home() {
  return (
    <>
      <link rel="preload" as="image" href="/bakery/walnut.webp" fetchPriority="high" />
      <Suspense fallback={<CatalogSkeleton featured />}><Catalog featured /></Suspense>
      <TableStories />
    </>
  );
}
