import "server-only";

import { z } from "zod";
import type { Cart, Customer, Money, Product, ProductImage, ProductSummary } from "./types";

const BASE_URL = (process.env.NATRON_API_URL || "https://api-natron.antikode.dev/api").replace(/\/+$/, "");

export class StoreApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
    this.name = "StoreApiError";
  }
}

const envelope = z.object({
  success: z.boolean().optional(),
  data: z.unknown().optional(),
  message: z.string().optional(),
  errors: z.array(z.object({ message: z.string().optional() })).optional(),
});

type FetchOptions = {
  body?: object;
  token?: string;
  revalidate?: number;
};

export async function upstream(path: string, options: FetchOptions = {}): Promise<unknown> {
  const { body, token, revalidate } = options;
  const headers = new Headers({ Accept: "application/json" });
  if (body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", token);

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: body ? "POST" : "GET",
      headers,
      body: body ? JSON.stringify(body) : undefined,
      ...(revalidate ? { next: { revalidate } } : { cache: "no-store" }),
      signal: AbortSignal.timeout(9_000),
    });
  } catch {
    throw new StoreApiError("The bakery service is temporarily unavailable. Please try again.", 503);
  }

  if (response.status === 429) {
    throw new StoreApiError("Too many requests. Give it a few seconds and try again.", 429, "RATE_LIMITED");
  }
  if (response.status === 401) {
    throw new StoreApiError("Please sign in to continue.", 401, "AUTH_REQUIRED");
  }
  const result = envelope.safeParse(await response.json().catch(() => null));
  if (response.status >= 500 || !result.success) {
    throw new StoreApiError("The bakery service could not complete your request. Please try again.", 502);
  }
  if (!response.ok || result.data.success === false) {
    const message = result.data.errors?.[0]?.message || result.data.message;
    throw new StoreApiError(message?.slice(0, 200) || "The bakery could not complete your request.", response.ok ? 422 : response.status);
  }
  return result.data.data;
}

const moneySchema = z.object({ amount: z.union([z.number(), z.string()]), currencyCode: z.string().regex(/^[A-Z]{3}$/) });
const imageSchema = z.object({ url: z.url({ protocol: /^https$/ }), altText: z.string().nullish() });
const imageNodes = z.object({ nodes: z.array(imageSchema) });
const mediaNodes = z.object({ nodes: z.array(z.object({ previewImage: imageSchema.nullish() })) });

const catalogItemSchema = z.object({
  id: z.string(),
  handle: z.string(),
  title: z.string(),
  priceRange: z.object({ maxVariantPrice: moneySchema }),
  media: mediaNodes.nullish(),
  images: imageNodes.nullish(),
});

const productSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullish(),
  variants: z.object({ nodes: z.array(z.object({
    id: z.string(),
    title: z.string(),
    price: moneySchema,
    availableForSale: z.boolean(),
    quantityAvailable: z.number().int().nullish(),
    image: imageSchema.nullish(),
  })) }),
  images: imageNodes.nullish(),
});

function read<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) throw new StoreApiError("The bakery returned an unexpected response. Please try again.", 502);
  return result.data;
}

function money(value: z.infer<typeof moneySchema>): Money {
  const amount = Number(value.amount);
  if (!Number.isFinite(amount) || amount < 0) throw new StoreApiError("The bakery returned an invalid price.", 502);
  return { amount, currency: value.currencyCode };
}

function image(value: z.infer<typeof imageSchema> | null | undefined, title: string): ProductImage | undefined {
  if (!value || new URL(value.url).hostname !== "cdn.shopify.com") return undefined;
  return { url: value.url, alt: value.altText || title };
}

export async function getProducts(): Promise<ProductSummary[]> {
  const products = read(z.array(catalogItemSchema), await upstream("/all-products", { revalidate: 60 }));
  return products.map((product) => ({
    id: product.id,
    slug: product.handle,
    title: product.title,
    price: money(product.priceRange.maxVariantPrice),
    image: image(product.media?.nodes.find((node) => node.previewImage)?.previewImage ?? product.images?.nodes[0], product.title),
  }));
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (!/^[a-z0-9][a-z0-9-]{0,149}$/.test(slug)) return null;
  const data = await upstream(`/product/${encodeURIComponent(slug)}`, { revalidate: 30 });
  if (data === null) return null;
  const product = read(productSchema, data);
  const images = (product.images?.nodes ?? []).flatMap((entry) => image(entry, product.title) ?? []);
  const variants = product.variants.nodes.map((variant) => ({
    id: variant.id,
    title: variant.title,
    available: variant.availableForSale && (variant.quantityAvailable == null || variant.quantityAvailable > 0),
    quantityAvailable: variant.quantityAvailable ?? undefined,
    price: money(variant.price),
    image: image(variant.image, product.title),
  }));
  return {
    id: product.id,
    slug,
    title: product.title,
    description: product.description ?? "",
    price: variants.find((variant) => variant.available)?.price ?? variants[0]?.price ?? { amount: 0, currency: "IDR" },
    image: images[0],
    images,
    variants,
  };
}

const cartSchema = z.object({
  id: z.string().startsWith("gid://shopify/Cart/"),
  lines: z.object({ nodes: z.array(z.object({
    id: z.string(),
    quantity: z.number().int().positive(),
    attributes: z.array(z.object({ key: z.string(), value: z.string().nullish() })).default([]),
    merchandise: z.object({
      title: z.string(),
      availableForSale: z.boolean().optional(),
      price: moneySchema,
      product: z.object({ title: z.string() }),
      image: imageSchema.nullish(),
    }),
  })) }),
  cost: z.object({ subtotalAmount: moneySchema }),
});

export interface UpstreamCart {
  id: string;
  cart: Cart;
}

export function readCart(data: unknown): UpstreamCart {
  const raw = read(cartSchema, data);
  const items = raw.lines.nodes.map((line) => {
    const attributes = Object.fromEntries(line.attributes.map(({ key, value }) => [key, value ?? ""]));
    return {
      id: line.id,
      title: line.merchandise.product.title,
      variant: line.merchandise.title,
      available: line.merchandise.availableForSale !== false,
      quantity: line.quantity,
      price: money(line.merchandise.price),
      image: image(line.merchandise.image, line.merchandise.product.title),
      cakeWording: attributes["Cake Wording"] ?? "",
      greetingWording: attributes.Greetings ?? "",
    };
  });
  return { id: raw.id, cart: { items, subtotal: money(raw.cost.subtotalAmount) } };
}

export async function getCart(cartId: string): Promise<UpstreamCart | null> {
  const data = await upstream("/get-cart", { body: { cartId } });
  const cart = typeof data === "object" && data !== null && "cart" in data ? data.cart : data;
  return cart === null ? null : readCart(cart);
}

export function updatedCart(data: unknown): UpstreamCart {
  const result = read(z.object({ cartLinesUpdate: z.object({ cart: z.unknown() }) }), data);
  return readCart(result.cartLinesUpdate.cart);
}

export async function getCustomer(token: string): Promise<Customer> {
  return read(z.object({ firstName: z.string(), lastName: z.string(), email: z.email() }), await upstream("/customer", { token }));
}

export async function authenticate(mode: "login" | "register", body: object) {
  const credentials = await upstream(`/${mode}`, { body });
  return read(z.object({ accessToken: z.string().min(1), expiresAt: z.string().optional() }), credentials);
}
