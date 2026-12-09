"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, MoveHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { ProductSummary } from "@/lib/store/types";
import { fullPrice } from "@/lib/store/format";
import { CakeImage } from "./shared";
import { plateArt, reducedMotion } from "./plates";
import { enterPlate } from "./plate-flight";

const wrap = (n: number, length: number) => ((n % length) + length) % length;
const number = (n: number) => String(n).padStart(2, "0");

// The position is continuous across the last/first seam. Perspective, focus,
// hit order and contact shadows all use the same lens distance.
function pose(slot: number, total: number) {
  const angle = (slot * 2 * Math.PI) / total;
  const depth = (1 - Math.cos(angle)) / 2;
  const size = 1 / (1 + 1.26 * depth);
  const x = Math.sin(angle) * (1.16 - 0.32 * depth);
  return {
    left: 50 + 34 * x + "%",
    top: 98 - 59 * depth + "%",
    transform: "translate(-50%, -90%) scale(" + size + ")",
    filter: "blur(" + 3.2 * depth + "px) brightness(" + (1 - 0.24 * depth) + ")",
    zIndex: Math.round(100 - 90 * depth),
  };
}

export function ProductDiscovery({ products }: { products: (ProductSummary & { priceLabel?: string })[] }) {
  const total = products.length;
  const [selected, setSelected] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const destination = useRef(0);
  const frame = useRef(0);
  const drag = useRef<{ id: number; x: number; start: number; time: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const product = products[selected] ?? products[0];
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function paint(value: number) {
    position.current = value;
    stage.current?.querySelectorAll<HTMLElement>(".counter-plate").forEach((el, i) => {
      Object.assign(el.style, pose(i - value, total));
    });
  }

  function settle(target: number) {
    cancelAnimationFrame(frame.current);
    destination.current = target;
    const start = position.current;
    let time: number | undefined;
    const duration = reducedMotion() ? 0 : Math.min(920, 300 + Math.abs(target - start) * 440);
    function tick(now: number) {
      time ??= now;
      const t = duration ? Math.max(0, Math.min(1, (now - time) / duration)) : 1;
      const ease = 1 - Math.pow(1 - t, 3) * Math.cos(t * 2);
      paint(start + (target - start) * ease);
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else setSelected(wrap(target, total));
    }
    frame.current = requestAnimationFrame(tick);
  }

  function choose(i: number) {
    if (i === selected && Math.abs(position.current - destination.current) < 0.001) {
      document.querySelector<HTMLAnchorElement>(".counter-link")?.click();
      return;
    }
    settle(i + Math.round((position.current - i) / total) * total);
  }

  function startDrag(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    cancelAnimationFrame(frame.current);
    suppressClick.current = false;
    drag.current = { id: e.pointerId, x: e.clientX, time: e.timeStamp, start: position.current, moved: false };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = d.x - e.clientX;
    if (!d.moved && Math.abs(dx) < 5) return;
    if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId);
    d.moved = true;
    suppressClick.current = true;
    const distance = Math.max(155, e.currentTarget.clientWidth * 0.43);
    if (!reducedMotion()) paint(d.start + Math.max(-1, Math.min(1, dx / distance)));
  }
  function endDrag(e: PointerEvent<HTMLDivElement>, cancelled = false) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const dx = d.x - e.clientX;
    const quick = e.timeStamp - d.time < 270 && Math.abs(dx) > 34;
    const commit =
      !cancelled && d.moved && (quick || Math.abs(dx) > Math.max(60, e.currentTarget.clientWidth * 0.16));
    settle(commit ? Math.round(d.start) + Math.sign(dx) : destination.current);
  }

  return (
    <section
      className="counter"
      aria-label="The cake counter"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        settle(destination.current + (e.key === "ArrowRight" ? 1 : -1));
      }}
    >
      <Image src="/bakery/counter.webp" alt="" fill unoptimized preload className="counter-room" />
      <div className="counter-heading">
        <p className="eyebrow">
          Union Bakery <span aria-hidden="true">✦</span> Jakarta
        </p>
        <h1 className="hero-title">
          <span>
            <span>The Cake</span>
          </span>{" "}
          <span>
            <span>
              <em>Counter</em>
            </span>
          </span>
        </h1>
      </div>
      <div
        ref={stage}
        className="counter-stage"
        onPointerDown={startDrag}
        onPointerMove={move}
        onPointerUp={(e) => endDrag(e)}
        onPointerCancel={(e) => endDrag(e, true)}
        onPointerLeave={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) endDrag(e, true);
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        {products.map((cake, i) => {
          const art = plateArt(cake.slug);
          return (
            <button
              type="button"
              key={cake.id}
              className="counter-plate"
              style={pose(i - selected, total)}
              data-plate={cake.slug}
              aria-pressed={selected === i}
              aria-label={(selected === i ? "Open " : "Bring forward ") + cake.title}
              onClick={(e) => {
                if (!e.detail || !suppressClick.current) choose(i);
              }}
            >
              {art ? (
                <Image
                  src={art}
                  alt=""
                  width={627}
                  height={627}
                  draggable={false}
                  unoptimized
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : "auto"}
                />
              ) : (
                <span className="counter-fallback">
                  <CakeImage image={cake.image} sizes="32vw" />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="counter-choice" aria-live="polite" aria-atomic="true">
        <div key={product.slug}>
          <p>
            {product.priceLabel ?? "Catalog price"} {fullPrice(product.price.amount, product.price.currency)}
          </p>
          <Link className="counter-link" href={"/shop/" + product.slug} onClick={(e) => enterPlate(e, product.slug)}>
            View {product.title} <ArrowUpRight size={19} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="counter-rail">
        <div className="counter-controls">
          <button aria-label="Previous cake" onClick={() => settle(destination.current - 1)}>
            <ArrowLeft size={19} />
          </button>
          <span>
            {number(selected + 1)} <i /> {number(total)}
          </span>
          <button aria-label="Next cake" onClick={() => settle(destination.current + 1)}>
            <ArrowRight size={19} />
          </button>
        </div>
        <span className="drag-hint">
          <MoveHorizontal size={21} strokeWidth={1.3} /> Drag to explore
        </span>
        <Link href="/shop" className="editorial-link">
          Full menu <ArrowUpRight size={17} />
        </Link>
      </div>
    </section>
  );
}
