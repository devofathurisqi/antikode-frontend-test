import Image from "next/image";
import Link from "next/link";
import { CakeSlice } from "lucide-react";
import type { Money, ProductImage } from "@/lib/store/types";
import { fullPrice, shortPrice } from "@/lib/store/format";
import { cn } from "@/lib/utils";

export const BAKERY = "/bakery";
export const PRICE_NOTE = "All prices shown are in thousands of rupiah";

export const mainLinks = [
  { href: "/shop", label: "Shop" },
  { href: "/#group-order", label: "Group Order" },
  { href: "/faq", label: "FAQ" },
] as const;

export function Logo({ olive = false }: { olive?: boolean }) {
  return (
    <Link href="/" aria-label="Union Bakery home" className="site-logo">
      <Image src={`${BAKERY}/logo-${olive ? "olive" : "white"}.png`} width={130} height={40} alt="" preload />
    </Link>
  );
}

export function Price({ price, quantity = 1, className = "" }: { price: Money; quantity?: number; className?: string }) {
  const amount = price.amount * quantity;
  return (
    <span className={cn("price", className)}>
      <span aria-hidden="true">{price.currency === "IDR" ? shortPrice(amount) : fullPrice(amount, price.currency)}</span>
      <span className="sr-only">{fullPrice(amount, price.currency)}</span>
    </span>
  );
}

export function CakeImage({ image, sizes, eager = false }: { image?: ProductImage; sizes: string; eager?: boolean }) {
  return image ? (
    <Image src={image.url} alt={image.alt} fill sizes={sizes} preload={eager} className="cake-image" />
  ) : (
    <span aria-hidden="true" className="cake-placeholder"><CakeSlice size={38} strokeWidth={1.2} /></span>
  );
}

export function FormError({ id, message }: { id?: string; message?: string | null }) {
  return message ? <p id={id} className="form-error" role="alert">{message}</p> : null;
}
