import "server-only";
import { cookies } from "next/headers";
import type { Delivery } from "./types";
import { deliverySchema } from "./validation";

export const CART_COOKIE = "union_cart";
export const SESSION_COOKIE = "union_customer";
const DELIVERY_COOKIE = "union_delivery";
export const COOKIE_OPTIONS = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" } as const;

type CookieStore = Awaited<ReturnType<typeof cookies>>;

export function rememberCart(jar: CookieStore, id: string) {
  jar.set(CART_COOKIE, id, { ...COOKIE_OPTIONS, maxAge: 60 * 60 * 24 * 14 });
}

export function rememberDelivery(jar: CookieStore, cartId: string, delivery: Delivery) {
  jar.set(DELIVERY_COOKIE, JSON.stringify({ cartId, delivery }), { ...COOKIE_OPTIONS, maxAge: 30 * 60 });
}

export function getPendingDelivery(jar: CookieStore, cartId: string): Delivery | undefined {
  try {
    const raw = jar.get(DELIVERY_COOKIE)?.value;
    if (!raw) return undefined;
    const pending = JSON.parse(raw);
    if (pending.cartId !== cartId) return undefined;
    const delivery = deliverySchema.safeParse(pending.delivery);
    return delivery.success ? delivery.data : undefined;
  } catch {
    return undefined;
  }
}

export function clearDelivery(jar: CookieStore) {
  jar.delete(DELIVERY_COOKIE);
}
