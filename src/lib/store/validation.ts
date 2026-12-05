import { z } from "zod";
import { CAKE_WORDING_LIMIT, DELIVERY_TIMES, GREETING_LIMIT, MAX_QUANTITY, inJakarta } from "./format";

const wording = {
  cakeWording: z.string().trim().max(CAKE_WORDING_LIMIT).default(""),
  greetingWording: z.string().trim().max(GREETING_LIMIT).default(""),
};

const quantity = z.number().int().min(1).max(MAX_QUANTITY);
const lineId = z.string().min(1).max(512).startsWith("gid://shopify/CartLine/");

export const addItemSchema = z.object({
  ...wording,
  variantId: z.string().max(128).startsWith("gid://shopify/ProductVariant/"),
  quantity,
});

export const editItemSchema = z.object({ ...wording, lineId, quantity });
export const removeItemSchema = z.object({ lineId });

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Enter your password.").max(128),
});

export const registerSchema = loginSchema.extend({
  password: z.string().min(8, "Use at least 8 characters for your password.").max(128)
    .regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/, "Use upper and lower case letters and a number."),
  first_name: z.string().trim().min(1, "Enter your first name.").max(70),
  last_name: z.string().trim().min(1, "Enter your last name.").max(70),
});

export const deliverySchema = z.object({
  deliveryDate: z.iso.date({ error: "Choose a delivery date." }),
  deliveryTime: z.enum(DELIVERY_TIMES, { error: "Choose a delivery time." }),
  phone: z.string().trim().transform((phone) => phone.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?[0-9]{8,15}$/, "Enter a valid phone number.")),
}).superRefine((delivery, ctx) => {
  const now = inJakarta();
  if (delivery.deliveryDate < now.date) {
    ctx.addIssue({ code: "custom", path: ["deliveryDate"], message: "Choose today or a future date." });
  } else if (delivery.deliveryDate === now.date && delivery.deliveryTime <= now.time) {
    ctx.addIssue({ code: "custom", path: ["deliveryTime"], message: "This time has passed. Choose another slot." });
  }
});

export const checkoutSchema = z.union([z.object({ resume: z.literal(true) }), deliverySchema]);
