import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { authenticate, getCart, readCart, StoreApiError, updatedCart, upstream } from "@/lib/store/api";
import { CART_COOKIE, COOKIE_OPTIONS, SESSION_COOKIE, clearDelivery, getPendingDelivery, rememberCart, rememberDelivery } from "@/lib/store/cookies";
import { addItemSchema, checkoutSchema, editItemSchema, loginSchema, registerSchema, removeItemSchema } from "@/lib/store/validation";

type Context = { params: Promise<{ action: string }> };

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function errorResponse(error: unknown) {
  if (error instanceof StoreApiError) return json({ message: error.message, code: error.code }, error.status);
  return json({ message: "Something went wrong. Please try again." }, 500);
}

function validate<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) throw new StoreApiError(result.error.issues[0].message, 400, "INVALID_INPUT");
  return result.data;
}

export async function GET(_request: Request, context: Context) {
  const { action } = await context.params;
  if (action !== "cart") return json({ message: "Not found." }, 404);
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE)?.value;
  if (!cartId) return json({ cart: null });

  try {
    const result = await getCart(cartId);
    if (!result) {
      jar.delete(CART_COOKIE);
      clearDelivery(jar);
      return json({ cart: null });
    }
    if (result.id !== cartId) rememberCart(jar, result.id);
    return json({ cart: result.cart, delivery: getPendingDelivery(jar, cartId) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, context: Context) {
  const { action } = await context.params;
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ message: "Invalid request origin." }, 403);

  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE)?.value;
  const token = jar.get(SESSION_COOKIE)?.value;
  const body: unknown = await request.json().catch(() => null);

  try {
    if (action === "login" || action === "register") {
      const credentials = action === "login" ? validate(loginSchema, body) : validate(registerSchema, body);
      const customer = await authenticate(action, credentials);
      const expiry = Date.parse(customer.expiresAt ?? "");
      jar.set(SESSION_COOKIE, customer.accessToken, {
        ...COOKIE_OPTIONS,
        expires: Number.isFinite(expiry) ? new Date(expiry) : undefined,
      });
      return json({ authenticated: true });
    }

    if (action === "logout") {
      jar.delete(SESSION_COOKIE);
      clearDelivery(jar);
      return json({ authenticated: false });
    }

    if (action === "add") {
      const item = validate(addItemSchema, body);
      const result = cartId
        ? await upstream("/cart-line-add", { body: { ...item, cartId } })
        : await upstream("/createCart", { body: item });
      const updated = readCart(result);
      rememberCart(jar, updated.id);
      return json({ cart: updated.cart });
    }

    if (action !== "edit" && action !== "remove" && action !== "checkout") return json({ message: "Not found." }, 404);
    if (!cartId) return json({ message: "Your cart is empty. Add a cake to continue.", code: "EMPTY_CART" }, 409);

    if (action === "edit") {
      const item = validate(editItemSchema, body);
      const result = updatedCart(await upstream("/update-cart-line", { body: { ...item, cartId } }));
      rememberCart(jar, result.id);
      return json({ cart: result.cart });
    }

    if (action === "remove") {
      const { lineId } = validate(removeItemSchema, body);
      const result = readCart(await upstream("/remove-cart-item", { body: { cartId, lineIds: lineId } }));
      if (result.cart.items.length === 0) {
        jar.delete(CART_COOKIE);
        clearDelivery(jar);
      } else {
        rememberCart(jar, result.id);
      }
      return json({ cart: result.cart });
    }

    const checkout = validate(checkoutSchema, body);
    const delivery = "resume" in checkout ? getPendingDelivery(jar, cartId) : checkout;
    if (!delivery) return json({ message: "Choose your delivery details again to continue.", code: "DELIVERY_REQUIRED" }, 409);
    rememberDelivery(jar, cartId, delivery);
    if (!token) return json({ message: "Sign in to finish checkout.", code: "AUTH_REQUIRED" }, 401);

    const current = await getCart(cartId);
    if (!current?.cart.items.length) return json({ message: "Your cart is empty. Add a cake to continue.", code: "EMPTY_CART" }, 409);
    if (current.cart.items.some((item) => !item.available)) {
      return json({ message: "A cake in your cart is no longer available. Remove it before checkout.", code: "OUT_OF_STOCK" }, 409);
    }

    await upstream("/update-cart-buyer-identity", { body: { cartId }, token });
    await upstream("/checkout", { body: { ...delivery, cartId }, token });
    jar.delete(CART_COOKIE);
    clearDelivery(jar);
    return json({ cart: null });
  } catch (error) {
    if (error instanceof StoreApiError && error.status === 401) jar.delete(SESSION_COOKIE);
    return errorResponse(error);
  }
}
