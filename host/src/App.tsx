import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes } from "react-router";
import ErrorBoundary from "./components/ErrorBoundary";
import {
  addProduct,
  cartCount,
  loadCart,
  type CartProduct,
} from "./cartStore";

const ProductsApp = lazy(() => import("products/App"));
const CartApp = lazy(() => import("cart/App"));

function Loading({ label }: { label: string }) {
  return <div className="py-12 text-center text-gray-500">{label}</div>;
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${
    isActive
      ? "bg-blue-50 text-blue-600"
      : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
  }`;

export default function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(cartCount(loadCart()));
  }, []);

  useEffect(() => {
    const onAdd = (event: Event) => {
      addProduct((event as CustomEvent<CartProduct>).detail);
    };
    window.addEventListener("cart:add", onAdd);
    return () => window.removeEventListener("cart:add", onAdd);
  }, []);

  useEffect(() => {
    const onChanged = (event: Event) => {
      const detail = (event as CustomEvent<{ count: number }>).detail;
      setCount(detail?.count ?? 0);
    };
    window.addEventListener("cart:changed", onChanged);
    return () => window.removeEventListener("cart:changed", onChanged);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-8">
      <nav className="mb-5 flex items-center justify-between gap-4 border-b border-gray-200 py-3">
        <span className="font-bold text-gray-900">🛍️ Microfrontend Store</span>
        <div className="flex gap-1">
          <NavLink to="/products" className={linkClass}>
            Products
          </NavLink>
          <NavLink to="/cart" className={linkClass}>
            Cart
            {count > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </NavLink>
        </div>
      </nav>

      <main className="min-h-[50vh]">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route
            path="/products"
            element={
              <ErrorBoundary>
                <Suspense fallback={<Loading label="Loading products remote…" />}>
                  <ProductsApp />
                </Suspense>
              </ErrorBoundary>
            }
          />
          <Route
            path="/cart"
            element={
              <ErrorBoundary>
                <Suspense fallback={<Loading label="Loading cart remote…" />}>
                  <CartApp />
                </Suspense>
              </ErrorBoundary>
            }
          />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </main>

      <footer className="py-4 text-center text-xs text-gray-400">
        host :5000 · products :5001 · cart :5002 — composed at
        runtime by Module Federation.
      </footer>
    </div>
  );
}