const artwork: Record<string, string> = {
  "nutella-ferrero": "chocolate",
  "pistachio-raspberry-pie": "pistachio",
  "birthday-cake": "birthday",
  "red-velvet-pie": "velvet",
};

export const featuredSlugs = Object.keys(artwork);

export function plateArt(slug: string, overhead = false) {
  return artwork[slug] ? "/bakery/" + artwork[slug] + (overhead ? "-top" : "") + ".webp" : undefined;
}

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
