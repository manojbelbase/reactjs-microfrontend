# React Microfrontends with Vite — Learning Project

A step-by-step, working example of **microfrontends** built with **React 19 + Vite 8 + Module Federation** (`@module-federation/vite`), using **pnpm** as the package manager.

```
┌─────────────────────────────────────────────────────────────┐
│                         host  :5000                         │
│           (shell app that composes the remotes)             │
└───────────────┬───────────────────────────┬─────────────────┘
                │ Module Federation          │
                │ remoteEntry.js             │
                ▼                            ▼
┌──────────────────────────┐   ┌──────────────────────────┐
│ remote-products  :5001   │   │ remote-cart      :5002   │
│ (product grid)           │   │ (cart, listens to        │
│                          │   │  "cart:add" events)      │
└──────────────────────────┘   └──────────────────────────┘
```

All three apps are **separate Vite applications** inside a pnpm workspace. Each can be
developed, built, and deployed on its own. At runtime the host loads the other two and
composes them into one page.

---

## 1. What you will learn

- What a microfrontend is and when it makes sense.
- Core Module Federation concepts: **host**, **remote**, **exposes**, **remoteEntry.js**, **shared**.
- How to configure Vite apps with `@module-federation/vite`.
- How the host loads remotes asynchronously with `React.lazy` + `Suspense`.
- How two remotes communicate (a `CustomEvent` "event bus" on `window`).
- How to build and preview a production version.

---

## 2. Quick start

Prerequisites: Node 18+ and **pnpm** installed.

```bash
pnpm install        # install everything in all 3 workspaces
pnpm dev            # start host :5000, remote-products :5001, remote-cart :5002
```

Open <http://localhost:5000> and click **Add to cart** on any product. The cart updates —
even though it lives in a completely different app.

Try opening the remotes on their own: <http://localhost:5001> and
<http://localhost:5002>. Each one runs standalone. That is the point of microfrontends:
**independent apps, composed at runtime.**

> Tip: run each app in its own terminal if you prefer:
> `pnpm --filter remote-products dev`, `pnpm --filter remote-cart dev`, `pnpm --filter host dev`

---

## 3. Project layout

```
.
├── pnpm-workspace.yaml        # workspace: host + 2 remotes
├── package.json               # root scripts (dev / build / preview)
├── host/                      # shell app        :5000
│   ├── vite.config.ts         #   configures 2 remotes + shared react
│   └── src/
│       ├── App.tsx            #   lazy-loads both remotes
│       ├── remote-types.d.ts  #   ambient types for remote imports
│       └── components/ErrorBoundary.tsx
├── remote-products/           # products app     :5001  (exposes ./App)
│   └── vite.config.ts
└── remote-cart/               # cart app         :5002  (exposes ./App)
    └── vite.config.ts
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
// remote-products/vite.config.ts (simplified)
federation({
  name: "remoteProducts", // unique id used by hosts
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
    remoteProducts: {
      type: "module",
      name: "remoteProducts",
      entry: "http://localhost:5001/remoteEntry.js",
    },
    remoteCart: {
      type: "module",
      name: "remoteCart",
      entry: "http://localhost:5002/remoteEntry.js",
    },
  },
  shared: { react: { singleton: true }, "react-dom": { singleton: true } },
});
```

### The import path convention

Host imports a remote using `<remoteName>/<exposedKey>`:

```tsx
const ProductsApp = lazy(() => import("remoteProducts/App"));
```

### shared — one React instance

If host and remotes each loaded their **own** copy of React, there would be two copies of
the React runtime on the page → hooks state and contexts break. Declaring `react` and
`react-dom` as `shared` (with `singleton: true`) makes Module Federation load **one**
instance, typically the host's, and hand it to every remote. That is why all three
`package.json`s pin the same React version.

---

## 5. Walkthrough of the key files

### remote-products — exposes a product grid

- `src/products.ts` — static product data.
- `src/App.tsx` — the exposed component. Its **Add to cart** button does not know the
  cart exists; it only broadcasts an event:

```tsx
window.dispatchEvent(new CustomEvent("cart:add", { detail: product }));
```

### remote-cart — the other side of the event bus

- `src/App.tsx` — listens for `cart:add` on `window` and keeps its own local state.
  It never imports anything from `remote-products`; the two apps are fully decoupled.

```tsx
window.addEventListener("cart:add", (event) => {
  const product = (event as CustomEvent<Product>).detail;
  // add to items...
});
```

This "event bus" is the simplest way for microfrontends to communicate without a shared
state library (alternatives: a shared Zustand/Redux store, or a shared context).

### host — composes the page

- `src/App.tsx` — loads both remotes asynchronously:

```tsx
const ProductsApp = lazy(() => import("remoteProducts/App"));
const CartApp = lazy(() => import("remoteCart/App"));

<ErrorBoundary>
  <Suspense fallback={<Loading label="Loading products remote…" />}>
    <ProductsApp />
  </Suspense>
</ErrorBoundary>;
```

`React.lazy` only fetches the remote module when the component first renders (code
splitting across apps). `Suspense` shows a fallback while it loads. `ErrorBoundary`
catches failures — e.g. if a remote is down — so one broken remote never takes down
the whole shell.

- `src/remote-types.d.ts` — since the remotes are not npm packages, TypeScript needs
  declarations for `remoteProducts/App` and `remoteCart/App`. (The plugin can also
  generate these automatically with `dts: true`; the manual file keeps the example
  explicit.)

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
`remoteEntry.js` straight from each dev server. Restart the dev servers if you change a
remote's **federation config** (exposes, name, ports) — source edits hot-reload normally.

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

- Add **routing** to the host (React Router) and lazy-load remotes per route.
- Share state with a singleton **Zustand** store declared in `shared`.
- Generate remote types automatically with `dts: true` in the federation config.
- Deploy each app behind immutable-asset caching (content-hashed chunks + short-TTL
  `remoteEntry.js`).
- Compare with other compositions: native ESM via import maps, or Single-SPA for
  mixed-framework shells.

> Note: many older tutorials use `@originjs/vite-plugin-federation`, which is no longer
> actively maintained. This example uses the official
> [`@module-federation/vite`](https://github.com/module-federation/vite) plugin.

---

## 10. Troubleshooting

| Symptom                                               | Likely cause / fix                                                                                   |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| "Failed to get remoteEntry exports" in the console    | A remote isn't running, or its port changed. Start it / update the `entry` URL.                      |
| Blank panel + browser console 404 on `remoteEntry.js` | Remote server not started. Run `pnpm dev`.                                                           |
| "Two instances of React" / context not shared         | `react`/`react-dom` not in `shared` with `singleton: true` on every app.                             |
| Port already in use                                   | `strictPort` is on by design; change the port in that app's `vite.config.ts` and the host's `entry`. |

Happy hacking! 🚀
