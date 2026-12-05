import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, StoreApiError } from "@/lib/store/api";
import { Retry } from "@/components/store/retry";
import { ProductDetails } from "@/components/store/product-details";
import { productLabel } from "@/components/store/catalog";
import { Skeleton } from "@/components/ui/skeleton";

const productBySlug = cache(getProduct);
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await productBySlug(slug).catch(() => null);
  return { title: product?.title ?? "Cake", description: product?.description || undefined };
}

function ProductSkeleton() {
  return (
    <div className="product-grid" role="status" aria-label="Loading cake details">
      <Skeleton className="aspect-square rounded-none" aria-hidden="true" />
      <div className="product-info" aria-hidden="true">
        <Skeleton className="mb-4 h-8 w-3/4 rounded-none" />
        <Skeleton className="mb-12 h-4 w-1/2 rounded-none" />
        <Skeleton className="h-24 w-full rounded-none" />
      </div>
    </div>
  );
}

async function ProductContent({ slug }: { slug: string }) {
  let product;
  try {
    product = await productBySlug(slug);
  } catch (error) {
    if (error instanceof StoreApiError && error.status === 404) notFound();
    return <section className="empty-catalog page-gutter"><h1 className="section-title">Could not load this cake</h1><p>{error instanceof StoreApiError ? error.message : "Please try again."}</p><Retry /></section>;
  }
  if (!product) notFound();
  return (
    <>
      <nav className="breadcrumbs page-gutter" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">•</span><Link href="/shop">Shop</Link><span aria-hidden="true">•</span><span aria-current="page">{product.title}</span>
      </nav>
      <ProductDetails product={product} badge={productLabel(slug)} />
    </>
  );
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  return <Suspense fallback={<ProductSkeleton />}><ProductContent slug={slug} /></Suspense>;
}
