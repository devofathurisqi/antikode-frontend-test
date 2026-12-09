"use client";

import Image from "next/image";
import { plateArt } from "./plates";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import type { Product, ProductImage } from "@/lib/store/types";
import { displaySize, fullPrice, MAX_QUANTITY } from "@/lib/store/format";
import { messageFor } from "@/lib/store/client";
import { useCart } from "./cart-provider";
import { CakeImage, FormError } from "./shared";
import { blankPersonalization, PersonalizationFields, QuantityPicker } from "./personalization";

function Gallery({
  product,
  diameter,
  photo,
  index,
  choose,
  direction,
}: {
  product: Product;
  diameter: number;
  photo?: ProductImage;
  index: number;
  choose: (index: number) => void;
  direction: number;
}) {
  const art = plateArt(product.slug, true);
  const max = Math.max(...product.variants.map((v) => Number(v.title) || 0));
  const guide = diameter > 0 && max > 0;
  const scale = guide ? diameter / max : 1;
  const overhead = guide && index === -1;
  return (
    <div className="product-gallery">
      <div className="product-gallery__large" data-direction={direction}>
        {overhead ? (
          <div className="scale-stage">
            <div className="scale-plate porcelain" data-overhead={product.slug}>
              <div className="scale-cake" style={{ transform: "scale(" + scale + ")" }}>
                {art ? (
                  <Image src={art} alt="" fill unoptimized loading="eager" />
                ) : (
                  <span className="scale-diagram" />
                )}
              </div>
            </div>
            <div className="measure" style={{ width: scale * 54 + "%" }}>
              <span key={diameter}>Ø {diameter} cm</span>
            </div>
            <p>Scale illustration · See product photos below</p>
          </div>
        ) : (
          <div key={photo?.url} className="gallery-photo" data-photo-change={direction !== 0 || undefined}>
            <CakeImage image={photo} sizes="(max-width: 767px) 100vw, 50vw" eager />
          </div>
        )}
      </div>
      {(guide || product.images.length > 1) && (
        <div aria-label={product.title + " photos"} className="product-gallery__thumbs">
          {guide && (
            <button type="button" aria-pressed={overhead} onClick={() => choose(-1)}>
              Size
              <br />
              guide
            </button>
          )}
          {product.images.map((image, i) => (
            <button
              key={image.url}
              type="button"
              aria-label={"Show product photo " + (i + 1)}
              aria-pressed={index === i}
              onClick={() => choose(i)}
            >
              <CakeImage image={{ ...image, alt: "" }} sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductDetails({ product, badge }: { product: Product; badge?: string }) {
  const [index, setIndex] = useState(product.variants.every((v) => Number(v.title) > 0) ? -1 : 0);
  const [direction, setDirection] = useState(0);
  const [variantId, setVariantId] = useState(
    product.variants.find((variant) => variant.available)?.id ?? product.variants[0]?.id,
  );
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
      <Gallery
        product={product}
        photo={photo}
        diameter={Number(variant?.title)}
        index={index}
        direction={direction}
        choose={(next) => {
          setDirection(Math.sign(next - index));
          setIndex(next);
        }}
      />
      <form className="product-info" onSubmit={add}>
        <p className="eyebrow product-kicker">From the cake counter</p>
        {badge && <span className="ribbon product-info__badge">{badge}</span>}
        <div className="product-info__heading">
          <h1>{product.title}</h1>
          {variant && (
            <span className="variant-price" aria-live="polite">
              {fullPrice(variant.price.amount, variant.price.currency)}
            </span>
          )}
        </div>
        {product.description && <p className="product-description">{product.description}</p>}
        <fieldset className="size-fieldset" disabled={busy}>
          <legend>Cake Size</legend>
          {product.variants.length > 1 && Number(variant?.title) > 0 && (
            <div className="compact-scale" aria-hidden="true">
              <span className="porcelain">
                <span
                  style={{
                    transform:
                      "scale(" +
                      Number(variant?.title) / Math.max(...product.variants.map((v) => Number(v.title) || 0)) +
                      ")",
                    backgroundImage: plateArt(product.slug, true)
                      ? "url(" + plateArt(product.slug, true) + ")"
                      : undefined,
                  }}
                />
              </span>
              <span>Scale illustration · Ø {variant?.title} cm</span>
            </div>
          )}
          <div className="size-options">
            {product.variants.map((option) => (
              <label key={option.id} className="size-option" data-available={option.available}>
                <input
                  type="radio"
                  className="size-option__input"
                  name="cake-size"
                  value={option.id}
                  checked={variantId === option.id}
                  aria-label={displaySize(option.title) + (option.available ? "" : ", sold out")}
                  onChange={() => {
                    setVariantId(option.id);
                    if (Number(option.title) > 0) setIndex(-1);
                    setQuantity(1);
                    setError(undefined);
                  }}
                />
                {/^[0-9]+$/.test(option.title) ? (
                  <>
                    <strong>{option.title}</strong>
                    <span>cm</span>
                  </>
                ) : (
                  <strong>{displaySize(option.title)}</strong>
                )}
                {!option.available && <small>Sold out</small>}
              </label>
            ))}
          </div>
          {!variant?.available && (
            <p className="stock-note" role="status">
              {product.variants.some((option) => option.available)
                ? "This size is currently sold out."
                : "This cake is currently sold out."}
            </p>
          )}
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
            <div>
              <p className="quantity-label">Quantity</p>
              <QuantityPicker
                quantity={quantity}
                setQuantity={setQuantity}
                max={maxQuantity}
                disabled={busy || !variant?.available}
              />
            </div>
            <Button type="submit" className="store-button" disabled={!variant?.available || busy} aria-busy={busy}>
              {!variant?.available ? "Sold Out" : busy ? "Adding…" : "Add to Cart"}
            </Button>
          </div>
        </div>
      </form>
    </article>
  );
}
