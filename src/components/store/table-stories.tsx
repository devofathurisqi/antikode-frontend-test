"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
function curve(v: number) {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
}

// Only measure while the stage is in view. Without scripting the final frame
// and links are visible. The same progress drives both directions of travel.
function useStage(ref: React.RefObject<HTMLElement | null>) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const stage = el.firstElementChild as HTMLElement;
    const media = matchMedia("(prefers-reduced-motion: reduce), (max-height: 510px)");
    let frame = 0;
    let visible = false;
    function draw() {
      frame = 0;
      const box = el.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const p = media.matches ? 1 : clamp((top - box.top) / Math.max(1, box.height - stage.offsetHeight));
      const vars = {
        zoom: curve(p / 0.4) - 0.5 * curve((p - 0.4) / 0.5),
        cut: curve((p - 0.23) / 0.52),
        seam: curve((p - 0.23) / 0.09),
        notes: curve((p - 0.62) / 0.25),
        wide: curve(p / 0.88),
      };
      for (const [key, value] of Object.entries(vars)) el.style.setProperty("--" + key, value.toFixed(4));
    }
    function update() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) setReady(true);
        update();
      },
      { rootMargin: "0px 0px -8px" },
    );
    observer.observe(el);
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      media.removeEventListener("change", update);
    };
  }, [ref]);
  return ready;
}

export function TableStories() {
  const slice = useRef<HTMLElement>(null);
  const party = useRef<HTMLElement>(null);
  const sliceReady = useStage(slice);
  const partyReady = useStage(party);
  return (
    <>
      <section className="table-story first-cut" ref={slice} aria-labelledby="slice-title">
        <div className="story-pin">
          <div className="cut-copy">
            <p className="eyebrow">Inside the Red Velvet Pie</p>
            <h2 id="slice-title" className="section-title">
              The first <em>slice.</em>
            </h2>
            <p>Cashew nougat gives way to red velvet sponge and cream cheese buttercream.</p>
            <Link className="editorial-link" href="/shop/red-velvet-pie">
              Explore Red Velvet Pie <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="cut-scene" aria-hidden="true">
            {sliceReady ? (
              <div className="cut-camera">
                <div className="dessert-plate porcelain" />
                <Image className="cut-pie" src="/bakery/pie.webp" width={1181} height={887} alt="" unoptimized />
                <Image className="cut-wedge" src="/bakery/slice.webp" width={592} height={887} alt="" unoptimized />
                <Image className="cut-whole" src="/bakery/whole.webp" width={1181} height={887} alt="" unoptimized />
                <span className="note note-top">Cashew nougat</span>
                <span className="note note-bottom">Cream cheese buttercream</span>
              </div>
            ) : (
              <noscript>
                <Image src="/bakery/pie.webp" alt="" fill unoptimized style={{ objectFit: "contain" }} />
              </noscript>
            )}
          </div>
        </div>
      </section>
      <section className="table-story banquet" ref={party} id="group-order" aria-labelledby="party-title">
        <div className="story-pin">
          <div className="feast-photo">
            {partyReady ? (
              <Image
                src="/bakery/celebration.webp"
                fill
                unoptimized
                alt="A celebration table with cakes, candles and ribbon-tied boxes"
              />
            ) : (
              <noscript>
                <Image src="/bakery/celebration.webp" alt="" fill unoptimized />
              </noscript>
            )}
          </div>
          <div className="feast-copy">
            <p className="eyebrow">Group orders</p>
            <h2 id="party-title" className="section-title">
              A table for <em>everyone.</em>
            </h2>
            <a href="https://union-bakery.com/group-order" className="editorial-link">
              Discover group orders <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
