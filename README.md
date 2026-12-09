# Union Bakery · Antikode Frontend Developer Test

A responsive cake storefront built with the Next.js App Router, TypeScript, Tailwind CSS, and shadcn/ui. The storefront builds on the supplied desktop and mobile Figma direction and uses the Antikode Natron test API for products, carts, customer sessions, and checkout.

[Live demo on Vercel](https://antikode-frontend-test.vercel.app)

## The Cake Counter

The visit moves from a walnut pastry counter to a single slice, then out to a celebration table. The four featured cakes share a camera and a pool of light. The menu, measuring plate and wrapping sequence carry that idea through checkout.

- Drag slowly across the counter to pull the next cake into focus. Release early to return, tap a rear plate, use the arrows, or press Left and Right with a control focused. Vertical touch scrolling stays native.
- Scroll forward and backward through Red Velvet Pie to separate the slice and inspect the layers. Group Orders pulls back from one cake to the whole table.
- Turn the pages in Shop. Search and price sorting cover the full catalog. Opening a featured cake zooms into its plate and reveals the overhead size guide. Direct links and products without paired artwork use a shorter reveal.
- Try Classic Birthday Cake at two diameters. The plate stays fixed as the cake and ruler change. Select a thumbnail to inspect the original product photography. The illustrated scale is relative to that product's largest listed diameter.
- Type a greeting and add the cake. The box closes only after Natron confirms the change. Reduced motion skips the wrapping and camera moves, keeps the final story frames visible and retains all shopping controls.

The counter uses pointer capture and a single continuous rotation value. Scroll scenes update CSS variables only while nearby. The Web Animations API handles the short route and packaging sequences. The route overlay has a timeout and does not block ordinary link navigation.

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

- Four preferred handles are filled from the current Natron catalog if needed. The catalog uses the lowest available variant price when details load and falls back to the list price otherwise. The selected variant determines the purchase price and availability.
- Logos and paper textures come from the supplied Figma file. The counter, overhead illustrations, cutaway, celebration table and packaging use AI-generated editorial artwork based on the supplied product photography. These scenes are illustrative. Original API photos remain in the product gallery and cart.
- Next.js renders catalog pages on the server. The local `/api/store/*` route handlers validate customer and cart input and call the test API. Catalog requests use short revalidation windows to respect rate limits. Cart and authentication requests are uncached.
- The customer's Shopify token and cart ID are stored in HTTP-only cookies. A short-lived pending delivery cookie is bound to the current cart so checkout can continue after authentication, including after a page refresh. The server associates the cart with the signed-in customer before calling the checkout endpoint.
- Delivery uses hourly slots from 09:00 through 18:00 WIB. The test API records the delivery details and does not collect payment. The delivery drawer handles checkout within the storefront.
- The UI includes loading, empty, and recoverable error states, keyboard-accessible controls, visible focus, and reduced-motion styling.

## References

- [Antikode design brief](https://fcn.sg.larksuite.com/docx/WUeXdmjsbogSSqxfKoXllKlUgeg)
- [Antikode Figma design](https://www.figma.com/design/ARSbJW1evWQUBUXSnEasJc/AK---Developer-Test?node-id=61-7613)
- [Natron API documentation](https://api-natron.antikode.dev/docs)
- Union Bakery brand assets belong to their respective owners and are included for this recruitment exercise.
