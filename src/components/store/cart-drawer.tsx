"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ShoppingBag } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DELIVERY_TIMES, displaySize, inJakarta } from "@/lib/store/format";
import type { CartItem, Delivery } from "@/lib/store/types";
import { deliverySchema } from "@/lib/store/validation";
import { useCart } from "./cart-provider";
import { CakeImage, FormError, PRICE_NOTE, Price } from "./shared";
import { PersonalizationFields, QuantityPicker } from "./personalization";

export function CartDrawer() {
  const { open, stage, closeCart, editingId, cart } = useCart();
  const heading = useRef<HTMLHeadingElement>(null);
  const item = cart?.items.find((entry) => entry.id === editingId);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => heading.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open, stage]);

  return (
    <Sheet open={open} onOpenChange={(next) => { if (!next) closeCart(); }}>
      <SheetContent className="cart-sheet paper-surface" data-cart-drawer>
        <SheetDescription className="sr-only">Review your cakes and choose delivery details.</SheetDescription>
        {stage === "edit" && item ? <EditView key={item.id} item={item} heading={heading} /> : stage === "delivery" && cart?.items.length ? <DeliveryView heading={heading} /> : <CartView heading={heading} />}
      </SheetContent>
    </Sheet>
  );
}

type HeadingRef = React.RefObject<HTMLHeadingElement | null>;

function DrawerBack() {
  const { openCart, busy } = useCart();
  return <button type="button" className="drawer-back" disabled={busy} onClick={() => openCart()}><ArrowLeft size={16} aria-hidden="true" /> Back</button>;
}

function CartView({ heading }: { heading: HeadingRef }) {
  const { cart, count, loading, busy, error, openCart, closeCart, refreshCart, removeItem, addedTitle } = useCart();
  const items = cart?.items ?? [];
  const hasUnavailableItem = items.some((item) => !item.available);
  return (
    <>
      <div className="drawer-header">
        <SheetTitle ref={heading} tabIndex={-1} className="drawer-heading">Cart</SheetTitle>
        <p className="price-note">*{PRICE_NOTE}</p>
      </div>
      <div className="drawer-body">
        <FormError message={error} />
        {addedTitle && <div className="cart-receipt" role="status"><Check size={17} aria-hidden="true" /><span><strong>Added to your cart</strong><small>{addedTitle}</small></span></div>}
        {loading && !items.length ? (
          <div className="space-y-4" role="status" aria-label="Loading cart">
            <Skeleton className="h-20 rounded-none" /><Skeleton className="h-20 rounded-none" />
          </div>
        ) : items.length ? (
          <ul className="cart-items" aria-label="Cart items">
            {items.map((item) => (
              <li className="cart-item" data-line={item.id} key={item.id} data-just-added={addedTitle === item.title || undefined}>
                <div className="cart-item__image"><CakeImage image={item.image && { ...item.image, alt: "" }} sizes="80px" /></div>
                <div className="cart-item__info">
                  <div className="cart-item__name"><h3>{item.title}</h3><Price price={item.price} quantity={item.quantity} /></div>
                  <p>{displaySize(item.variant)}{item.cakeWording ? " with cake wording" : ""}{item.greetingWording ? " · greeting card" : ""}</p>
                  {!item.available && <p className="stock-note">Sold out</p>}
                  <div className="cart-item__actions">
                    <span key={item.quantity} className="cart-item__quantity quantity-value">{item.quantity}<span aria-hidden="true">×</span><span className="sr-only"> units</span></span>
                    <button type="button" disabled={busy} aria-label={"Edit " + item.title} onClick={() => openCart("edit", item.id)}>Edit</button>
                    <button type="button" disabled={busy} aria-label={"Remove " + item.title} onClick={() => void removeItem(item.id)}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : error ? (
          <Button variant="outline" onClick={() => void refreshCart()}>Try again</Button>
        ) : (
          <div className="cart-empty">
            <ShoppingBag size={44} strokeWidth={1.2} aria-hidden="true" />
            <h3>Your cart is empty</h3>
            <p>You haven&apos;t added any cakes yet.</p>
            <Link href="/shop" onClick={closeCart} className={buttonVariants({ className: "store-button" })}>Browse Shop</Link>
          </div>
        )}
      </div>
      {cart && count > 0 && (
        <div className="drawer-footer">
          {hasUnavailableItem && <p className="stock-note">Remove sold-out cakes to continue.</p>}
          <p className="cart-subtotal"><span>Subtotal</span><Price price={cart.subtotal} /></p>
          <Button className="store-button w-full" onClick={() => openCart("delivery")} disabled={busy || hasUnavailableItem}>Choose Delivery Time</Button>
        </div>
      )}
    </>
  );
}

function EditView({ item, heading }: { item: CartItem; heading: HeadingRef }) {
  const { editItem, busy, error } = useCart();
  const [quantity, setQuantity] = useState(item.quantity);
  const [custom, setCustom] = useState({ cakeWording: item.cakeWording, greetingWording: item.greetingWording });

  function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void editItem({ lineId: item.id, quantity, ...custom });
  }

  return (
    <div className="drawer-body drawer-step">
      <DrawerBack />
      <SheetTitle ref={heading} tabIndex={-1} className="drawer-heading edit-title">{item.title}</SheetTitle>
      <form onSubmit={update} className="drawer-edit-form">
        <PersonalizationFields value={custom} onChange={setCustom} disabled={busy} />
        <div className="drawer-edit-form__price"><QuantityPicker quantity={quantity} setQuantity={setQuantity} disabled={busy} /><Price price={item.price} quantity={quantity} /></div>
        <FormError message={error} />
        <Button className="store-button w-full" type="submit" disabled={busy}>{busy ? "Updating…" : "Update"}</Button>
      </form>
    </div>
  );
}

const blankDelivery: Delivery = { deliveryDate: "", deliveryTime: "", phone: "" };
const deliveryFields = { deliveryDate: "delivery-date", deliveryTime: "delivery-time", phone: "delivery-phone" } as const;

function DeliveryView({ heading }: { heading: HeadingRef }) {
  const { checkout, delivery, busy, error } = useCart();
  const [details, setDetails] = useState(delivery ?? blankDelivery);
  const [validationError, setValidationError] = useState<{ field: keyof Delivery; message: string }>();
  const router = useRouter();
  const now = inJakarta();
  const slots = DELIVERY_TIMES.filter((slot) => details.deliveryDate !== now.date || slot > now.time);

  function changeDetails(values: Partial<Delivery>) {
    setDetails((current) => ({ ...current, ...values }));
    setValidationError((current) => current && current.field in values ? undefined : current);
  }

  function fieldState(field: keyof Delivery) {
    const invalid = validationError?.field === field;
    return { "aria-invalid": invalid || undefined, "aria-describedby": invalid ? "delivery-validation" : undefined };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = deliverySchema.safeParse(details);
    if (!result.success) {
      const { path, message } = result.error.issues[0];
      const field = path[0] as keyof Delivery;
      setValidationError({ field, message });
      document.getElementById(deliveryFields[field])?.focus();
      return;
    }
    setValidationError(undefined);
    if (await checkout(result.data) === "login") router.push("/login?checkout=1");
  }

  return (
    <div className="drawer-body drawer-step">
      <DrawerBack />
      <SheetTitle ref={heading} tabIndex={-1} className="drawer-heading delivery-title">Delivery Details</SheetTitle>
      <form onSubmit={submit} className="delivery-form" noValidate>
        <div className="field">
          <Label htmlFor="delivery-date">Delivery Date</Label>
          <Input id={deliveryFields.deliveryDate} name="delivery-date" className="line-field" type="date" required min={now.date} disabled={busy} value={details.deliveryDate}
            {...fieldState("deliveryDate")} onChange={(event) => changeDetails({ deliveryDate: event.target.value, deliveryTime: "" })} />
        </div>
        <div className="field">
          <Label htmlFor="delivery-time">Delivery Time</Label>
          <Select value={details.deliveryTime || null} onValueChange={(value) => changeDetails({ deliveryTime: value ?? "" })} disabled={busy || slots.length === 0}>
            <SelectTrigger className="line-field" id={deliveryFields.deliveryTime} {...fieldState("deliveryTime")}>
              <SelectValue>{(time) => typeof time === "string" && time ? time + " WIB" : "Select a time (WIB)"}</SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>{slots.map((slot) => <SelectItem key={slot} value={slot}>{slot} WIB</SelectItem>)}</SelectContent>
          </Select>
          {slots.length === 0 && <p className="field-hint">No times remain today. Choose another date.</p>}
        </div>
        <div className="field">
          <Label htmlFor="delivery-phone">Phone Number</Label>
          <Input className="line-field" id={deliveryFields.phone} name="phone" type="tel" autoComplete="tel" placeholder="Enter phone number" required disabled={busy} value={details.phone}
            {...fieldState("phone")} onChange={(event) => changeDetails({ phone: event.target.value })} />
        </div>
        <FormError id={validationError ? "delivery-validation" : undefined} message={validationError?.message ?? error} />
        <Button type="submit" className="store-button w-full" disabled={busy} aria-busy={busy}>{busy ? "Checking out…" : "Proceed to Checkout"}</Button>
      </form>
    </div>
  );
}
