# Union Bakery · Antikode Frontend Developer Test

A responsive cake storefront built with the Next.js App Router, TypeScript, Tailwind CSS, and shadcn/ui. The storefront follows the supplied desktop and mobile Figma frames and uses the Antikode Natron test API for products, carts, customer sessions, and checkout.

[Live demo on Vercel](https://antikode-frontend-test.vercel.app)

## Creative edition · Every slice tells a story

- The homepage pairs masked typography with an image curtain, then uses a scroll-linked aperture and a sticky stage to move from a full-bleed cake photograph into an editorial layout.
- The Cake Counter showcases exactly four live API products with directional image transitions and keyboard-operable controls. Shop adds search and price sorting.
- Product customization includes a live greeting card preview. A cart receipt appears after a successful API response, alongside a cart count animation and quick transitions through edit and delivery.
- Motion uses CSS keyframes, clipping, native scroll timelines, and React View Transitions for supported product navigation. Browsers without scroll timeline support use a static editorial composition. Reduced-motion settings also keep the story static, with the same shopping features.

## Run locally

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `NATRON_API_URL` | `https://api-natron.antikode.dev/api` | Server-side base URL of the Antikode test API. |

The default configuration works without environment variables. To use another upstream environment, copy `.env.example` to `.env.local` and set the base URL there. Configure the same variable at hosting if you override the default. There are no client-side API secrets.

### Checks

```sh
npm run lint
npm run typecheck
npm run build
```

## Review the storefront

1. Browse the four API products on Home or the full catalog in Shop. Product pages show the available sizes and images from the API. For example, choose the 20 cm size of Classic Birthday Cake when that variant is sold out to see the purchase action disabled.
2. Add a cake, open Cart, and edit its quantity, cake wording, and greeting card. Removing the last item returns the cart to its empty state.
3. While signed out, choose a delivery date, time in WIB, and phone number, then proceed. Login or registration automatically resumes that checkout. On success, the cart clears and a toast confirms that delivery details were saved.

## Implementation notes

- Home merchandising, shop copy, and editorial sections are static. The four featured products use preferred product handles and fill any gaps from the current API catalog. Names, prices, images, and availability use the current upstream data. Photos, logos, and paper textures for the editorial sections were exported from the supplied Figma file.
- Next.js renders catalog pages on the server. The local `/api/store/*` route handlers validate customer and cart input and call the test API. Catalog requests use short revalidation windows to respect rate limits. Cart and authentication requests are uncached.
- The customer's Shopify token and cart ID are stored in HTTP-only cookies. A short-lived pending delivery cookie is bound to the current cart so checkout can continue after authentication, including after a page refresh. The server associates the cart with the signed-in customer before calling the checkout endpoint.
- Delivery uses hourly slots from 09:00 through 18:00 WIB. The test API records the delivery details and does not collect payment. The delivery drawer handles checkout within the storefront.
- The UI includes loading, empty, and recoverable error states, keyboard-accessible controls, visible focus, and reduced-motion styling.

## References

- [Antikode design brief](https://fcn.sg.larksuite.com/docx/WUeXdmjsbogSSqxfKoXllKlUgeg)
- [Antikode Figma design](https://www.figma.com/design/ARSbJW1evWQUBUXSnEasJc/AK---Developer-Test?node-id=61-7613)
- [Natron API documentation](https://api-natron.antikode.dev/docs)
- Union Bakery brand assets belong to their respective owners and are included for this recruitment exercise.
