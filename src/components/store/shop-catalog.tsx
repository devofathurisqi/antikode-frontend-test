"use client";

import { useId, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { plateArt } from "./plates";
import { enterPlate } from "./plate-flight";
import { ArrowUpRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { ProductSummary } from "@/lib/store/types";
import { CakeImage, Price } from "./shared";

export function ShopCatalog({ products, labels }: { products: ProductSummary[]; labels: Record<string, string> }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(0);
  const matches = products.filter((product) => product.title.toLowerCase().includes(query.trim().toLowerCase()));
  if (sort !== "featured")
    matches.sort((left, right) =>
      sort === "low" ? left.price.amount - right.price.amount : right.price.amount - left.price.amount,
    );

  const pages = Math.ceil(matches.length / 4);
  function turn(next: number) {
    setDirection(Math.sign(next - page));
    setPage(next);
  }

  return (
    <>
      <div className="shop-tools">
        <label className="catalog-search" htmlFor={id}>
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search cakes</span>
          <Input
            type="search"
            id={id}
            placeholder="Find a cake"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
              setDirection(0);
            }}
          />
        </label>
        <p role="status">
          {matches.length} {matches.length === 1 ? "cake" : "cakes"}
        </p>
        <label className="catalog-sort">
          <span className="sr-only">Sort cakes</span>
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(0);
              setDirection(0);
            }}
          >
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </label>
      </div>
      {matches.length ? (
        <div className="menu-desk">
          <div className="book-controls">
            <button type="button" aria-label="Previous page" disabled={!page} onClick={() => turn(page - 1)}>
              ←
            </button>
            <span aria-live="polite">
              Page {page + 1} of {pages}
            </span>
            <button type="button" aria-label="Next page" disabled={page >= pages - 1} onClick={() => turn(page + 1)}>
              →
            </button>
          </div>
          <ul key={page} className="catalog-grid menu-book" data-turn={direction} aria-label="All cakes">
            {matches.slice(page * 4, page * 4 + 4).map((product) => (
              <li key={product.id}>
                <Link
                  className="product-card"
                  href={"/shop/" + product.slug}
                  prefetch={false}
                  onClick={(e) => enterPlate(e, product.slug)}
                >
                  <div className="product-card__image" data-plate={product.slug}>
                    {plateArt(product.slug) ? (
                      <Image src={plateArt(product.slug)!} unoptimized fill alt="" className="menu-plate" />
                    ) : (
                      <CakeImage image={product.image} sizes="(max-width: 767px) 50vw, 25vw" />
                    )}
                    {labels[product.slug] && <span className="ribbon">{labels[product.slug]}</span>}
                    <span className="product-card__arrow">
                      <ArrowUpRight size={21} aria-hidden="true" />
                    </span>
                  </div>

                  <div className="product-card__label">
                    <h3>{product.title}</h3>
                    <Price price={product.price} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="empty-catalog">
          <p>No cakes match your search.</p>
          <button type="button" className="editorial-link" onClick={() => setQuery("")}>
            Clear search
          </button>
        </div>
      )}
    </>
  );
}
