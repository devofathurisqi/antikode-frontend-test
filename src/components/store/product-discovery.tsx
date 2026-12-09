"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { ProductSummary } from "@/lib/store/types";
import { CakeImage, Price } from "./shared";

export function ProductDiscovery({ products }: { products: ProductSummary[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const selected = products[index] ?? products[0];

  function choose(next: number, step = Math.sign(next - index)) {
    setDirection(step);
    setIndex(next);
  }

  function step(delta: number) {
    choose((index + delta + products.length) % products.length, delta);
  }

  return (
    <div className="discovery">
      <figure className="discovery__figure">
        <div className="discovery__photo" key={selected.id} data-direction={direction}>
          <CakeImage image={selected.image} sizes="(max-width: 767px) 100vw, 55vw" />
        </div>
        <figcaption className="eyebrow"><span>Selected from the counter</span><span>{String(index + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}</span></figcaption>
      </figure>
      <div className="discovery__control">
        <div className="discovery__switch">
          <p className="eyebrow">Find your favorite</p>
          <div className="discovery__arrows" aria-label="Browse featured cakes">
            <button type="button" aria-label="Previous featured cake" onClick={() => step(-1)} disabled={products.length <= 1}><ArrowLeft size={17} /></button>
            <button type="button" aria-label="Next featured cake" onClick={() => step(1)} disabled={products.length <= 1}><ArrowRight size={17} /></button>
          </div>
        </div>
        <ul className="discovery__list" aria-label="Signature cakes">
          {products.map((product, position) => (
            <li key={product.id}>
              <button type="button" aria-pressed={position === index} onClick={() => choose(position)}>
                <span className="discovery__number" aria-hidden="true">{String(position + 1).padStart(2, "0")}</span>
                <span>{product.title}</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <div className="discovery__detail">
          <span className="sr-only" role="status">{selected.title} selected</span>
          <div><span className="discovery__currency">IDR </span><Price price={selected.price} /><small> in thousands</small></div>
          <Link className="editorial-cta" href={"/shop/" + selected.slug} prefetch={false}>View cake <span className="sr-only">{selected.title}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
    </div>
  );
}
