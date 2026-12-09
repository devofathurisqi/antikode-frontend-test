import { reducedMotion } from "./plates";

// Cosmetic feedback must never turn a confirmed cart mutation into an error.
export async function packOrder(message: string) {
  const cart = document.querySelector<HTMLElement>(".site-nav .nav-action");
  if (!cart || reducedMotion() || !cart.animate || document.hidden) return;
  const parcel = document.createElement("div");
  parcel.className = "parcel";
  parcel.setAttribute("aria-hidden", "true");
  const box = new Image();
  const lid = new Image();
  box.src = "/bakery/box.webp";
  lid.src = "/bakery/lid.webp";
  const card = document.createElement("span");
  card.textContent = message;
  parcel.append(box, lid);
  if (message) parcel.append(card);
  try {
    await Promise.race([
      Promise.all([box.decode(), lid.decode()]),
      new Promise((resolve) => setTimeout(resolve, 160)),
    ]);
    document.body.append(parcel);
    const target = cart.getBoundingClientRect();
    const origin = parcel.getBoundingClientRect();
    const x = target.left + target.width / 2 - origin.left - origin.width / 2;
    const y = target.top + target.height / 2 - origin.top - origin.height / 2;
    const delay = message ? 170 : 0;
    if (message)
      card.animate(
        [
          { transform: "translate(-95%,-80%) rotate(-14deg)" },
          { transform: "translate(0,0) rotate(-5deg)", opacity: 1, offset: 0.7 },
          { transform: "translate(20%,8%) scale(.9)", opacity: 0 },
        ],
        { duration: 390, fill: "both" },
      );
    lid.animate(
      [
        { transform: "translateY(-60%) rotate(-5deg)", opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: "translateY(0) scale(1.035,.96)", offset: 0.77 },
        { transform: "none" },
      ],
      { delay, duration: 390, fill: "both", easing: "ease-out" },
    );
    const flight = parcel.animate(
      [
        { transform: "scale(.86)", opacity: 0 },
        { transform: "scale(1)", opacity: 1, offset: 0.16 },
        { transform: "scale(1)", opacity: 1, offset: 0.56 },
        {
          transform: "translate(" + x * 0.36 + "px," + y * 0.64 + "px) scale(.58) rotate(8deg)",
          opacity: 1,
          offset: 0.79,
        },
        { transform: "translate(" + x + "px," + y + "px) scale(.09)", opacity: 0.25 },
      ],
      { duration: 790 + delay, fill: "both" },
    );
    await Promise.race([flight.finished, new Promise((resolve) => setTimeout(resolve, 1100))]);
  } finally {
    parcel.remove();
  }
}
