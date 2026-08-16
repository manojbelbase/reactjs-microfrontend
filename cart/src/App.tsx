import { useEffect, useState } from "react";
import "./index.css";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  accent: string;
}

interface CartItem extends Product {
  quantity: number;
}

const KEY = "microfrontend-cart-v1";
const FREE_SHIPPING_THRESHOLD = 50;
const SHIPPING_FEE = 5.99;
const TAX_RATE = 0.08;

function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
}

function announce(items: CartItem[]) {
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  window.dispatchEvent(new CustomEvent("cart:changed", { detail: { count } }));
}

export default function CartApp() {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [checkedOut, setCheckedOut] = useState(false);

  // Re-sync whenever anything changes the cart (adds are handled by the host).
  useEffect(() => {
    const onChanged = () => setItems(loadCart());
    window.addEventListener("cart:changed", onChanged);
    return () => window.removeEventListener("cart:changed", onChanged);
  }, []);

  // Persist + broadcast; JSON guard stops event loops.
  useEffect(() => {
    const serialized = JSON.stringify(items);
    if (serialized !== window.localStorage.getItem(KEY)) {
      saveCart(items);
      announce(items);
    }
  }, [items]);

  const changeQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const remove = (id: string) =>
    setItems((prev) => prev.filter((item) => item.id !== id));

  const clear = () => setItems([]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping =
    items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + shipping + tax;

  const checkout = () => {
    setCheckedOut(true);
    setItems([]);
    window.setTimeout(() => setCheckedOut(false), 4000);
  };

  if (checkedOut) {
    return (
      <section className="mx-auto max-w-4xl">
        <div className="rounded-lg border border-dashed border-gray-300 bg-white py-12 text-center">
          <span className="mb-2 block text-4xl">🎉</span>
          <h2 className="mb-1 font-bold">Order placed!</h2>
          <p className="text-sm text-gray-500">
            Thanks for shopping — this demo just cleared your cart.
          </p>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-4xl">
        <header className="mb-5 flex items-center gap-3">
          <h2 className="text-xl font-bold">Cart</h2>
          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
            cart · :5002
          </span>
        </header>
        <div className="rounded-lg border border-dashed border-gray-300 bg-white py-12 text-center">
          <span className="mb-2 block text-4xl">🛒</span>
          <h3 className="mb-1 font-semibold">Your cart is empty</h3>
          <p className="mx-auto mb-4 max-w-80 text-sm text-gray-500">
            Add something from the catalog and it will show up here.
          </p>
          <a
            href="/products"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Browse products →
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl">
      <header className="mb-5 flex items-center gap-3">
        <h2 className="text-xl font-bold">Cart</h2>
        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
          cart · :5002
        </span>
        <button
          className="ml-auto text-sm text-gray-400 hover:text-red-700"
          onClick={clear}
        >
          Clear cart
        </button>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_300px]">
        <ul className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 border-b border-gray-100 p-3 last:border-b-0"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-gray-100 bg-gray-50 text-2xl">
                {item.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold">{item.name}</h3>
                <span className="text-xs text-gray-500">
                  ${item.price.toFixed(2)} each
                </span>
              </div>
              <div className="inline-flex items-center gap-1 rounded-lg border border-gray-200 p-0.5">
                <button
                  className="h-6 w-6 hover:bg-gray-100"
                  onClick={() => changeQty(item.id, -1)}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="min-w-5 text-center text-sm font-semibold">
                  {item.quantity}
                </span>
                <button
                  className="h-6 w-6 hover:bg-gray-100"
                  onClick={() => changeQty(item.id, 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <span className="min-w-16 text-right text-sm font-semibold">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
              <button
                className="grid h-7 w-7 place-items-center rounded-lg bg-gray-100 text-gray-500 hover:bg-red-100 hover:text-red-700"
                onClick={() => remove(item.id)}
                aria-label={`Remove ${item.name}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>

        <aside className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="mb-2 text-base font-semibold">Order summary</h3>
          <div className="flex justify-between py-1 text-sm text-gray-600">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1 text-sm text-gray-600">
            <span>Shipping</span>
            {shipping === 0 ? (
              <span className="font-semibold text-green-700">FREE</span>
            ) : (
              <span>${shipping.toFixed(2)}</span>
            )}
          </div>
          <div className="flex justify-between py-1 text-sm text-gray-600">
            <span>Estimated tax</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          {shipping > 0 && (
            <p className="mt-2 rounded-md bg-amber-50 px-2 py-1 text-xs text-gray-600">
              Add ${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)} more for
              free shipping.
            </p>
          )}
          <div className="mt-1 flex justify-between border-t border-gray-100 py-2 text-base font-bold">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <button
            className="mt-3 w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700"
            onClick={checkout}
          >
            Checkout · ${total.toFixed(2)}
          </button>
          <p className="mt-3 text-center text-xs text-gray-400">
            The cart lives in <strong>localStorage</strong>, so it survives a
            page refresh.
          </p>
        </aside>
      </div>
    </section>
  );
}