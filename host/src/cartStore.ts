const KEY = "microfrontend-cart-v1";

export interface CartItem {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  accent: string;
  quantity: number;
}

export type CartProduct = Omit<CartItem, "quantity">;

export function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  window.localStorage.setItem(KEY, JSON.stringify(items));
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function announceCart(items: CartItem[]): void {
  window.dispatchEvent(
    new CustomEvent("cart:changed", { detail: { count: cartCount(items) } })
  );
}

export function addProduct(product: CartProduct): void {
  const items = loadCart();
  const existing = items.find((item) => item.id === product.id);
  const next = existing
    ? items.map((item) =>
      item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
    )
    : [...items, { ...product, quantity: 1 }];
  saveCart(next);
  announceCart(next);
}