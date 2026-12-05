"use client";

import dynamic from "next/dynamic";
import { useCart } from "./cart-provider";

const CartDrawer = dynamic(() => import("./cart-drawer").then((module) => module.CartDrawer), { ssr: false });

export function CartOverlay() {
  const { stage } = useCart();
  return stage ? <CartDrawer /> : null;
}
