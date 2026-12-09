import type { MouseEvent } from "react";
import { plateArt, reducedMotion } from "./plates";

let cancel: (() => void) | undefined;

// Keep the camera outside the changing route tree. Navigation starts immediately,
// even on an uncached link. A slow or failed request simply reveals the page.
export function enterPlate(event: MouseEvent<HTMLAnchorElement>, slug: string) {
  if (
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button ||
    reducedMotion()
  )
    return;
  const art = plateArt(slug);
  const source =
    event.currentTarget.querySelector("[data-plate]") ??
    document.querySelector('[data-plate="' + CSS.escape(slug) + '"]');
  if (!art || !source || !Element.prototype.animate) return;
  cancel?.();
  const rect = source.getBoundingClientRect();
  const curtain = document.createElement("div");
  curtain.className = "plate-flight";
  curtain.setAttribute("aria-hidden", "true");
  const side = new Image();
  side.src = art;
  const overhead = document.createElement("div");
  curtain.append(side, overhead);
  document.body.append(curtain);
  const width = Math.min(innerWidth, innerHeight) * 1.42;
  const frame = (x: number, y: number, size: number) =>
    "translate(" + x + "px," + y + "px) translate(-50%,-50%) scale(" + size / 500 + ")";
  const center = frame(innerWidth / 2, innerHeight / 2, width);
  const easing = "cubic-bezier(.42,0,.14,1)";
  const zoom = side.animate(
    [{ transform: frame(rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width) }, { transform: center }],
    { duration: 460, easing, fill: "forwards" },
  );
  let done = false;
  const observer = new MutationObserver(find);
  const timeout = window.setTimeout(clean, 2200);
  function clean() {
    done = true;
    observer.disconnect();
    clearTimeout(timeout);
    curtain.remove();
    removeEventListener("popstate", clean);
    if (cancel === clean) cancel = undefined;
  }
  function find() {
    const target = document.querySelector<HTMLElement>('[data-overhead="' + CSS.escape(slug) + '"]');
    if (!target || done) return;
    observer.disconnect();
    const plate = target.cloneNode(true) as HTMLElement;
    plate.removeAttribute("data-overhead");
    overhead.append(plate);
    const photo = plate.querySelector("img");
    if (photo) photo.loading = "eager";
    Promise.all([zoom.finished, photo?.decode()])
      .then(() => {
        if (done || !target.isConnected) return clean();
        const end = target.getBoundingClientRect();
        side.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 145, fill: "forwards" });
        overhead.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 145, fill: "forwards" });
        overhead.animate(
          [{ transform: center }, { transform: frame(end.x + end.width / 2, end.y + end.height / 2, end.width) }],
          { duration: 540, easing, fill: "forwards" },
        );
        curtain
          .animate([{ opacity: 1 }, { opacity: 0 }], { delay: 365, duration: 185, fill: "forwards" })
          .finished.then(clean, clean);
      })
      .catch(clean);
  }
  cancel = clean;
  addEventListener("popstate", clean);
  observer.observe(document.body, { childList: true, subtree: true });
  find();
}
