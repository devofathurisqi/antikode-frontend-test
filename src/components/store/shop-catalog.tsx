"use client";

import { useId, useState, ViewTransition } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { ProductSummary } from "@/lib/store/types";
import { CakeImage, Price } from "./shared";

export function ShopCatalog({ products, labels }: { products: ProductSummary[]; labels: Record<string, string> }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const matches = products.filter((product) => product.title.toLowerCase().includes(query.trim().toLowerCase()));
  if (sort !== "featured") matches.sort((left, right) => sort === "low" ? left.price.amount - right.price.amount : right.price.amount - left.price.amount);

  return (
    <>
      <div className="shop-tools">
        <label className="catalog-search" htmlFor={id}><Search size={18} aria-hidden="true" /><span className="sr-only">Search cakes</span>
          <Input type="search" id={id} placeholder="Find a cake" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <p role="status">{matches.length} {matches.length === 1 ? "cake" : "cakes"}</p>
        <label className="catalog-sort">
          <span className="sr-only">Sort cakes</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </label>
      </div>
      {matches.length ? (
        <ul className="catalog-grid" aria-label="All cakes">
          {matches.map((product) => (
            <li key={product.id}>
              <Link className="product-card" href={"/shop/" + product.slug} prefetch={false} transitionTypes={["cake-navigation"]}>
                <ViewTransition name={"cake-" + product.slug} default="none" share="cake-share">
                  <div className="product-card__image">
                    <CakeImage image={product.image} sizes="(max-width: 600px) 50vw, (max-width: 1023px) 33vw, 25vw" />
                    {labels[product.slug] && <span className="ribbon">{labels[product.slug]}</span>}
                    <span className="product-card__arrow"><ArrowUpRight size={21} aria-hidden="true" /></span>
                  </div>
                </ViewTransition>
                <div className="product-card__label"><h3>{product.title}</h3><Price price={product.price} /></div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-catalog"><p>No cakes match your search.</p><button type="button" className="editorial-link" onClick={() => setQuery("")}>Clear search</button></div>
      )}
    </>
  );
}
