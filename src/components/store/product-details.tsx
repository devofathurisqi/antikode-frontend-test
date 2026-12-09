"use client";

import { useState, ViewTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import type { Product, ProductImage } from "@/lib/store/types";
import { displaySize, MAX_QUANTITY } from "@/lib/store/format";
import { messageFor } from "@/lib/store/client";
import { useCart } from "./cart-provider";
import { CakeImage, FormError, Price } from "./shared";
import { blankPersonalization, PersonalizationFields, QuantityPicker } from "./personalization";

function Gallery({ photo, images, choose, title, slug, changed }: { photo?: ProductImage; images: ProductImage[]; choose: (index: number) => void; title: string; slug: string; changed: boolean }) {
  return (
    <div className="product-gallery">
      <ViewTransition name={"cake-" + slug} default="none" share="cake-share" enter="cake-arrive">
        <div className="product-gallery__large">
          <div key={photo?.url ?? title} className="gallery-photo" data-photo-change={changed || undefined}><CakeImage image={photo} sizes="(max-width: 767px) 100vw, 50vw" eager /></div>
        </div>
      </ViewTransition>
      {images.length > 1 && (
        <div aria-label={title + " photos"} className="product-gallery__thumbs">
          {images.map((image, index) => (
            <button key={image.url} type="button" aria-label={"Show product photo " + (index + 1)} aria-pressed={photo?.url === image.url} onClick={() => choose(index)}>
              <CakeImage image={{ ...image, alt: "" }} sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductDetails({ product, badge }: { product: Product; badge?: string }) {
  const [index, setIndex] = useState(0);
  const [galleryChanged, setGalleryChanged] = useState(false);
  const [variantId, setVariantId] = useState(product.variants.find((variant) => variant.available)?.id ?? product.variants[0]?.id);
  const [quantity, setQuantity] = useState(1);
  const [custom, setCustom] = useState(blankPersonalization);
  const [error, setError] = useState<string>();
  const { addItem, busy } = useCart();
  const variant = product.variants.find((item) => item.id === variantId);
  const maxQuantity = Math.min(variant?.quantityAvailable ?? MAX_QUANTITY, MAX_QUANTITY);
  const photo = product.images[index] ?? variant?.image ?? product.image;

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!variant?.available || busy) return;
    setError(undefined);
    try {
      await addItem({ variantId: variant.id, quantity, ...custom }, product.title);
    } catch (error) {
      setError(messageFor(error));
    }
  }

  return (
    <article className="product-grid">
      <Gallery photo={photo} images={product.images} choose={(next) => { setIndex(next); setGalleryChanged(true); }} title={product.title} slug={product.slug} changed={galleryChanged} />
      <form className="product-info" onSubmit={add}>
        <p className="eyebrow product-kicker">From the cake counter</p>
        {badge && <span className="ribbon product-info__badge">{badge}</span>}
        <div className="product-info__heading">
          <h1>{product.title}</h1>
          {variant && <Price price={variant.price} />}
        </div>
        {product.description && <p className="product-description">{product.description}</p>}
        <fieldset className="size-fieldset" disabled={busy}>
          <legend>Cake Size</legend>
          <div className="size-options">
            {product.variants.map((option) => (
              <label key={option.id} className="size-option" data-available={option.available}>
                <input type="radio" className="size-option__input" name="cake-size" value={option.id} checked={variantId === option.id}
                  aria-label={displaySize(option.title) + (option.available ? "" : ", sold out")}
                  onChange={() => { setVariantId(option.id); setQuantity(1); setError(undefined); }} />
                {/^[0-9]+$/.test(option.title) ? <><strong>{option.title}</strong><span>cm</span></> : <strong>{displaySize(option.title)}</strong>}
                {!option.available && <small>Sold out</small>}
              </label>
            ))}
          </div>
          {!variant?.available && <p className="stock-note" role="status">{product.variants.some((option) => option.available) ? "This size is currently sold out." : "This cake is currently sold out."}</p>}
        </fieldset>
        <PersonalizationFields value={custom} onChange={setCustom} disabled={busy} />
        <section className="cake-terms" aria-labelledby="cake-terms-title">
          <h2 id="cake-terms-title">Terms &amp; Conditions</h2>
          <ul>
            <li>Please allow up to 2 hours for preparation before dispatch.</li>
            <li>For delivery of cake slices, the minimum subtotal is IDR 350,000.</li>
            <li>Delivery fees vary by location.</li>
            <li>Our cakes may contain allergens such as nuts, dairy, and gluten.</li>
            <li>Cancellation requests may be accommodated before dispatch, depending on the delivery schedule.</li>
          </ul>
        </section>
        <div className="buybar">
          <FormError message={error} />
          <div className="buybar__controls">
            <div><p className="quantity-label">Quantity</p><QuantityPicker quantity={quantity} setQuantity={setQuantity} max={maxQuantity} disabled={busy || !variant?.available} /></div>
            <Button type="submit" className="store-button" disabled={!variant?.available || busy} aria-busy={busy}>
              {!variant?.available ? "Sold Out" : busy ? "Adding…" : "Add to Cart"}
            </Button>
          </div>
        </div>
      </form>
    </article>
  );
}
