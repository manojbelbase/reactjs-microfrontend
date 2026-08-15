import { lazy, Suspense } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import "./App.css";

const ProductsApp = lazy(() => import("remoteProducts/App"));
const CartApp = lazy(() => import("remoteCart/App"));

function Loading({ label }: { label: string }) {
  return <div className="mfe loading">{label}</div>;
}

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🛍️ Microfrontend Store</h1>
        <p>
          <span className="badge">host · :5000</span>
          <span className="badge">remote-products · :5001</span>
          <span className="badge">remote-cart · :5002</span>
        </p>
      </header>

      <main className="app-main">
        <ErrorBoundary>
          <Suspense fallback={<Loading label="Loading products remote…" />}>
            <ProductsApp />
          </Suspense>
        </ErrorBoundary>

        <ErrorBoundary>
          <Suspense fallback={<Loading label="Loading cart remote…" />}>
            <CartApp />
          </Suspense>
        </ErrorBoundary>
      </main>

      <footer className="app-footer">
        Each panel ships as a separately built and separately deployed Vite app,
        composed at runtime by Module Federation.
      </footer>
    </div>
  );
}