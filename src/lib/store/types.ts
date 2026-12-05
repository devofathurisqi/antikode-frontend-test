export interface Money {
  amount: number;
  currency: string;
}

export interface ProductImage {
  url: string;
  alt: string;
}

export interface ProductSummary {
  id: string;
  slug: string;
  title: string;
  price: Money;
  image?: ProductImage;
}

export interface Variant {
  id: string;
  title: string;
  available: boolean;
  quantityAvailable?: number;
  price: Money;
  image?: ProductImage;
}

export interface Product extends ProductSummary {
  description: string;
  images: ProductImage[];
  variants: Variant[];
}

export interface Personalization {
  cakeWording: string;
  greetingWording: string;
}

export interface CartItem extends Personalization {
  id: string;
  title: string;
  variant: string;
  quantity: number;
  available: boolean;
  price: Money;
  image?: ProductImage;
}

export interface Cart {
  items: CartItem[];
  subtotal: Money;
}

export interface Delivery {
  deliveryDate: string;
  deliveryTime: string;
  phone: string;
}

export interface Customer {
  firstName: string;
  lastName: string;
  email: string;
}

export interface CartState {
  cart: Cart | null;
  delivery?: Delivery;
}
