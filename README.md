# React Microfrontends with Vite — Learning Project

A step-by-step, working example of **microfrontends** built with **React 19 + Vite 8 + Module Federation** (`@module-federation/vite`), using **pnpm** as the package manager.

```
┌───────────────────────────────────────────────────────────────┐
│                         host  :5000                           │
│     shell app · React Router · navbar (Products / Cart)       │
│     lazy-loads remotes per route + cart-count badge           │
└───────────────┬───────────────────────────┬───────────────────┘
                │ Module Federation          │
                │ remoteEntry.js             │
                ▼                            ▼
┌──────────────────────────┐   ┌──────────────────────────┐
│ products         :5001   │   │ cart             :5002   │
│ catalog: search, filters,│   │ quantities, totals,      │
│ sorting, real cards      │   │ localStorage, event bus  │
└──────────────────────────┘   └──────────────────────────┘
```

All three apps are **separate Vite applications** inside a pnpm workspace. Each can be
developed, built, and deployed on its own. At runtime the host loads the other two and
composes them into one experience.

---

## 1. What you will learn

- What a microfrontend is and when it makes sense.
- Core Module Federation concepts: **host**, **remote**, **exposes**, **remoteEntry.js**, **shared**.
- How to configure Vite apps with `@module-federation/vite`.
- How the host lazy-loads remotes **per route** (`React.lazy` + `Suspense` + React Router).
- How remotes talk to each other and to the host over a `window` **event bus** (`cart:add`, `cart:changed`).
- A **working cart** that survives refreshes: the host (always running) merges `cart:add`
  into **localStorage**, the cart remote renders that data, and a `cart:changed` event
  keeps the navbar badge in sync.
- Styling everything with **Tailwind CSS v4** (no hand-written CSS files).
- How to build and preview a production version.

---

## 2. Quick start

Prerequisites: Node 18+ and **pnpm** installed.

```bash
pnpm install        # install everything in all 3 workspaces
pnpm dev            # start host :5000, products :5001, cart :5002
```

Open <http://localhost:5000> and click **Products** in the navbar, then **Add to cart**.
The cart badge in the navbar updates instantly, even though the cart lives in a completely
different app. Visit the **Cart** page to see quantities, totals and free-shipping logic.

> ⚠️ **You must run all three apps.** If only the host is running, the remotes' pages fail
> with `RUNTIME-008: Failed to load script resources`. The command is **`pnpm dev` from the
> project root** (or run each in its own terminal):
> `pnpm --filter products dev`, `pnpm --filter cart dev`, `pnpm --filter host dev`.

Each remote also runs standalone: <http://localhost:5001> and <http://localhost:5002>.
That is the point of microfrontends: **independent apps, composed at runtime.**

---

## 3. Project layout

```
.
├── pnpm-workspace.yaml        # workspace: host + 2 remotes + shared
├── package.json               # root scripts (dev / build / preview)
├── shared/                    # @store/shared — shared source package
│   └── src/index.ts           #   Product/CartItem types, cart localStorage
│                              #   utilities (addProduct, loadCart, …), event
│                              #   bus helpers, and the product catalog
├── host/                      # shell app        :5000
│   ├── vite.config.ts         #   configures 2 remotes + shared react
│   └── src/
│       ├── main.tsx           #   <BrowserRouter> + render
│       ├── App.tsx            #   navbar, routes, lazy remotes, cart badge
│       ├── remote.d.ts        #   ambient types for remote imports
│       └── components/ErrorBoundary.tsx
├── products/               # catalog app      :5001  (exposes ./App)
│   ├── vite.config.ts
│   └── src/App.tsx            #   imports data + helpers from @store/shared
└── cart/                   # cart app         :5002  (exposes ./App)
    ├── vite.config.ts
    └── src/App.tsx            #   imports cart store utilities from @store/shared

All UI is styled with Tailwind CSS v4 utility classes (@tailwindcss/vite) —
no custom CSS files.
```

---

## 4. Core concepts

### Module Federation

A mechanism that lets one app (**host**) load code from other apps (**remotes**) **at
runtime** — the remotes do not have to be installed as npm packages or rebuilt with the
host. The host requests each remote's `remoteEntry.js`, a small "manifest + loader" file
that the remote publishes when it builds.

### remote (a provider)

Declares what it **exposes**. Anything in `exposes` can be consumed by a host.

```ts
// products/vite.config.ts (simplified)
federation({
  name: "products", // unique id used by hosts
  filename: "remoteEntry.js", // the file hosts load
  exposes: {
    "./App": "./src/App.tsx", // public key -> local file
  },
  shared: { react: { singleton: true }, "react-dom": { singleton: true } },
});
```

### host (a consumer)

Declares the remotes it wants, as **URLs** to their `remoteEntry.js`.

```ts
// host/vite.config.ts (simplified)
federation({
  name: "host",
  remotes: {
    products: {
      type: "module",
      name: "products",
      entry: "http://localhost:5001/remoteEntry.js",
    },
    cart: {
      type: "module",
      name: "cart",
      entry: "http://localhost:5002/remoteEntry.js",
    },
  },
  shared: { react: { singleton: true }, "react-dom": { singleton: true } },
});
```

### The import path convention

Host imports a remote using `<remoteName>/<exposedKey>`:

```tsx
const ProductsApp = lazy(() => import("products/App"));
```

### shared — one React instance

If host and remotes each loaded their **own** copy of React, there would be two copies of
the React runtime on the page → hooks state and contexts break. Declaring `react` and
`react-dom` as `shared` (with `singleton: true`) makes Module Federation load **one**
instance, typically the host's, and hand it to every remote. That is why all three
`package.json`s pin the same React version.

---

## 5. Walkthrough of the key files

### host — shell + routing

- `src/App.tsx` defines a navbar and three routes. Remotes are lazy-loaded **only when
  their route is visited**:

```tsx
const ProductsApp = lazy(() => import("products/App"));
const CartApp = lazy(() => import("cart/App"));

<Route
  path="/products"
  element={
    <ErrorBoundary>
      <Suspense fallback={<Loading label="Loading products remote…" />}>
        <ProductsApp />
      </Suspense>
    </ErrorBoundary>
  }
/>;
```

`Suspense` shows a fallback while the remote module loads. `ErrorBoundary` catches
failures — e.g. if a remote is down — so one broken remote never takes down the shell
(it even tells you to run `pnpm dev`).

- **Why "Add to cart" works even on the products page:** the cart remote is only mounted
  on `/cart`, so it can't be the one listening while you're browsing. Instead the host —
  which is always running — listens for `cart:add` and merges the product into
  `localStorage` (`addProduct` from `@store/shared`), then broadcasts `cart:changed`. So
  the cart is **always** captured, even if you never open the cart page.

- The host also listens for `cart:changed` and shows a **count badge** on the Cart link.
  This is host ↔ remote communication over the event bus.

- `src/remote-types.d.ts` — since the remotes are not npm packages, TypeScript needs
  declarations for `products/App` and `cart/App`. (The plugin can also
  generate these automatically with `dts: true`; the manual file keeps the example
  explicit.)

### products — a real catalog

- `src/App.tsx` — search box, category + sort dropdowns, stock hints, and an "Add"
  button that gives instant "✓ Added" feedback. It never imports the cart; it only
  **broadcasts** (`dispatchAddToCart` from `@store/shared`):

```tsx
window.dispatchEvent(new CustomEvent("cart:add", { detail: product }));
```

### cart — a UI over the shared cart store

- `src/App.tsx` — reads the cart from `localStorage` (same key the host writes), renders
  quantity steppers, line totals, subtotal / shipping / tax / total, and an order
  summary. It re-syncs whenever a `cart:changed` event fires (JSON-compare guard stops
  event loops). Refresh the page — the cart survives.
- Every change it makes (qty, remove, clear, checkout) is persisted and announced:

```tsx
window.dispatchEvent(new CustomEvent("cart:changed", { detail: { count } }));
```

The two remotes never import each other's code — they are fully decoupled and only
communicate through browser events + a shared `localStorage` key. That shared
contract (`cart:add` / `cart:changed` / `microfrontend-cart-v1`) is the only thing
they agree on.

---

## 6. Production build & preview

```bash
pnpm build       # typecheck + build all three apps (tsc && vite build)
pnpm preview     # serve the built apps on :5000 :5001 :5002
```

Open <http://localhost:5000> again — this time the host and remotes are the
**production bundles** from each app's `dist/`, composed the same way. In a real
deployment each `dist/` would be served independently (CDN, S3, Nginx, a Docker
container…) and the host's `entry` URL would point at the deployed locations.

Inspect a build output: every remote's `dist/remoteEntry.js` is the contract other apps
rely on.

---

## 7. How dev mode works here

`@module-federation/vite` supports plain Vite dev servers (`remoteHmr: true` in the
config), so the remotes run in dev mode just like the host, and the host pulls
`remoteEntry.js` straight from each dev server (cross-origin requests are allowed by
Vite's dev server CORS). Restart the dev servers if you change a remote's **federation
config** (exposes, name, ports) — source edits hot-reload normally.

If you ever run into dev-mode edge cases, the alternative workflow is to serve the
remotes as production builds (`pnpm build` then `pnpm preview` in the remote folders)
while the host stays in dev — the host doesn't care how the `remoteEntry.js` is served.

---

## 8. Key configuration reference

| Option           | Where  | Meaning                                                       |
| ---------------- | ------ | ------------------------------------------------------------- |
| `name`           | both   | Unique app id; host references it when importing              |
| `exposes`        | remote | Map of public module names → local files                      |
| `remotes`        | host   | Remote name → URL of its `remoteEntry.js`                     |
| `filename`       | both   | Name of the entry file hosts load (`remoteEntry.js`)          |
| `shared`         | both   | Dependencies to dedupe at runtime (React here)                |
| `type: "module"` | host   | Remote entry is a native ES module (Vite default)             |
| `strictPort`     | both   | Fail fast if a port is taken (avoids random ports in configs) |
| `build.target`   | both   | `chrome89` keeps output compatible with federation runtime    |

---

## 9. Next steps / going deeper

- Drop shared React components into `@store/shared` (it's a source package, bundled
  into each app — no federation config needed).
- Add a **Zustand** store to `@store/shared` instead of the event bus for more complex state.
- Generate remote types automatically with `dts: true` in the federation config.
- Add **auth**, product detail routes, or a checkout flow inside the remotes.
- Deploy each app behind immutable-asset caching (content-hashed chunks + short-TTL
  `remoteEntry.js`).
- Compare with other compositions: native ESM via import maps, or Single-SPA for
  mixed-framework shells.

> Note: many older tutorials use `@originjs/vite-plugin-federation`, which is no longer
> actively maintained. This example uses the official
> [`@module-federation/vite`](https://github.com/module-federation/vite) plugin.

---

## 10. Troubleshooting

| Symptom                                               | Likely cause / fix                                                                                                                                                   |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RUNTIME-008: Failed to load script resources`        | A remote isn't running. Run **`pnpm dev` from the project root** so `:5001` and `:5002` are up, then Retry.                                                          |
| Blank panel + browser console 404 on `remoteEntry.js` | Remote server not started. Start it / check the port.                                                                                                                |
| "Two instances of React" / context not shared         | `react`/`react-dom` not in `shared` with `singleton: true` on every app.                                                                                             |
| Port already in use                                   | A previous `pnpm dev` left orphaned node processes (common on Windows when killing with Ctrl+C). Run **`pnpm stop`** to free `:5000`–`:5002`, then `pnpm dev` again. |

Happy hacking! 🚀
