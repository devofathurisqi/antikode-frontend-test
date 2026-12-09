"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CAKE_WORDING_LIMIT, GREETING_LIMIT, MAX_QUANTITY } from "@/lib/store/format";
import type { Personalization } from "@/lib/store/types";

export const blankPersonalization = { cakeWording: "", greetingWording: "" };

const options = [
  { name: "cakeWording", label: "Add Cake Wording", placeholder: "Happy Birthday!", limit: CAKE_WORDING_LIMIT },
  { name: "greetingWording", label: "Add Greeting Card", placeholder: "Write your message", limit: GREETING_LIMIT },
] as const;

export function PersonalizationFields({ value, onChange, disabled }: {
  value: Personalization;
  onChange: (value: Personalization) => void;
  disabled: boolean;
}) {
  const id = useId();
  const [included, setIncluded] = useState({ cakeWording: Boolean(value.cakeWording), greetingWording: Boolean(value.greetingWording) });
  return (
    <div className="personalizations">
      {options.map(({ name, label, placeholder, limit }) => (
        <div key={name} className="personalization">
          <label className="personalization-toggle">
            <span><strong>{label}</strong><small id={`${id}-${name}-help`}>Optional · max. {limit} characters</small></span>
            <input type="checkbox" checked={included[name]} disabled={disabled} aria-describedby={`${id}-${name}-help`} onChange={(event) => {
              const checked = event.target.checked;
              setIncluded({ ...included, [name]: checked });
              if (!checked) onChange({ ...value, [name]: "" });
            }} />
          </label>
          {included[name] && (name === "cakeWording" ? (
            <Input className="personalization-field" aria-label="Cake wording" placeholder={placeholder} disabled={disabled} maxLength={limit} value={value[name]} onChange={(event) => onChange({ ...value, [name]: event.target.value })} />
          ) : (
            <Textarea className="personalization-field" aria-label="Greeting card message" placeholder={placeholder} disabled={disabled} maxLength={limit} value={value[name]} onChange={(event) => onChange({ ...value, [name]: event.target.value })} />
          ))}
          {included[name] && <p aria-hidden="true" className="personalization-count">{value[name].length} / {limit}</p>}
          {name === "greetingWording" && included[name] && value[name].trim() && (
            <div className="greeting-preview" aria-hidden="true">
              <span className="eyebrow">Card preview</span>
              <span>{value[name]}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function QuantityPicker({ quantity, setQuantity, max = MAX_QUANTITY, disabled = false }: {
  quantity: number;
  setQuantity: (quantity: number) => void;
  max?: number;
  disabled?: boolean;
}) {
  return (
    <div className="quantity-picker" role="group" aria-label="Quantity">
      <button type="button" aria-label="Decrease quantity" disabled={disabled || quantity <= 1} onClick={() => setQuantity(quantity - 1)}><Minus size={18} strokeWidth={1.2} aria-hidden="true" /></button>
      <output aria-live="polite"><span className="quantity-value" key={quantity}>{quantity}</span></output>
      <button type="button" aria-label="Increase quantity" disabled={disabled || quantity >= max} onClick={() => setQuantity(quantity + 1)}><Plus size={18} strokeWidth={1.2} aria-hidden="true" /></button>
    </div>
  );
}
