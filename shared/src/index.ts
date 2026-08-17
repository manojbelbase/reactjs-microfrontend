export type Category = "Audio" | "Displays" | "Input" | "Accessories";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  rating: number;
  reviews: number;
  stock: number;
  emoji: string;
  accent: string;
}

export type CartItem = Product & { quantity: number };
export type CartProduct = Omit<CartItem, "quantity">;

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export const CART_STORAGE_KEY = "microfrontend-cart-v1";
export const CART_ADD_EVENT = "cart:add";
export const CART_CHANGED_EVENT = "cart:changed";

export const categories: Category[] = [
  "Audio",
  "Displays",
  "Input",
  "Accessories",
];

export function stockStatus(stock: number): StockStatus {
  if (stock === 0) return "out_of_stock";
  if (stock <= 20) return "low_stock";
  return "in_stock";
}

export function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function announceCart(items: CartItem[]): void {
  window.dispatchEvent(
    new CustomEvent(CART_CHANGED_EVENT, { detail: { count: cartCount(items) } })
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

export function dispatchAddToCart(product: Product): void {
  window.dispatchEvent(new CustomEvent(CART_ADD_EVENT, { detail: product }));
}

export const products: Product[] = [
  {
    id: "aurora-mouse",
    name: "Aurora Wireless Mouse",
    description: "Silent-click ergonomic mouse with a 120-hour battery and 4000 DPI sensor.",
    price: 29.99,
    category: "Input",
    rating: 4.5,
    reviews: 1240,
    stock: 42,
    emoji: "🖱️",
    accent: "#818cf8",
  },
  {
    id: "pulse-keyboard",
    name: "Pulse Mechanical Keyboard",
    description: "Hot-swappable switches, gasket-mounted plate and per-key RGB backlight.",
    price: 89.99,
    category: "Input",
    rating: 4.8,
    reviews: 2103,
    stock: 18,
    emoji: "⌨️",
    accent: "#38bdf8",
  },
  {
    id: "vision-monitor",
    name: "Vision 4K Monitor",
    description: '27" IPS panel, 99% sRGB coverage and a USB-C port that charges your laptop.',
    price: 349.0,
    category: "Displays",
    rating: 4.6,
    reviews: 986,
    stock: 7,
    emoji: "🖥️",
    accent: "#a78bfa",
  },
  {
    id: "link-hub",
    name: "Link USB-C Hub",
    description: "7-in-1 hub with 4K@60Hz HDMI, SD reader and 100W pass-through charging.",
    price: 49.5,
    category: "Accessories",
    rating: 4.2,
    reviews: 1567,
    stock: 63,
    emoji: "🔌",
    accent: "#fbbf24",
  },
  {
    id: "lattice-stand",
    name: "Lattice Laptop Stand",
    description: "Machined aluminum stand with 7 height positions for a better posture.",
    price: 39.9,
    category: "Accessories",
    rating: 4.4,
    reviews: 873,
    stock: 0,
    emoji: "💻",
    accent: "#94a3b8",
  },
  {
    id: "echo-headphones",
    name: "EchoHead Headphones",
    description: "Adaptive noise cancelling, 40-hour battery and Bluetooth multipoint.",
    price: 129.0,
    category: "Audio",
    rating: 4.7,
    reviews: 3412,
    stock: 25,
    emoji: "🎧",
    accent: "#34d399",
  },
  {
    id: "wave-speakers",
    name: "Wave Desktop Speakers",
    description: "Compact 2.0 speakers with USB-C input and surprisingly deep bass.",
    price: 59.0,
    category: "Audio",
    rating: 4.3,
    reviews: 1121,
    stock: 31,
    emoji: "🔊",
    accent: "#60a5fa",
  },
  {
    id: "slick-webcam",
    name: "Slick HD Webcam",
    description: "1080p60 video with auto light correction and a privacy shutter.",
    price: 79.0,
    category: "Accessories",
    rating: 4.1,
    reviews: 746,
    stock: 12,
    emoji: "📷",
    accent: "#f472b6",
  },
  {
    id: "fold-keyboard",
    name: "Fold Travel Keyboard",
    description: "Bluetooth keyboard that folds to pocket size with a full-day battery.",
    price: 45.0,
    category: "Input",
    rating: 4.0,
    reviews: 534,
    stock: 40,
    emoji: "🎹",
    accent: "#fb923c",
  },
  {
    id: "pillow-rest",
    name: "Pillow Gel Wrist Rest",
    description: "Memory-foam wrist rest with a cooling gel layer for long sessions.",
    price: 19.99,
    category: "Accessories",
    rating: 4.5,
    reviews: 2019,
    stock: 88,
    emoji: "🧽",
    accent: "#2dd4bf",
  },
  {
    id: "curve-monitor",
    name: "Curve Ultrawide Gaming Monitor",
    description: '34" 165Hz ultrawide with HDR600 and 1ms response for immersive play.',
    price: 499.0,
    category: "Displays",
    rating: 4.9,
    reviews: 1560,
    stock: 5,
    emoji: "🖥️",
    accent: "#c084fc",
  },
  {
    id: "clip-mic",
    name: "ClipMic Pro",
    description: "Cardioid lapel mic with noise reduction and a USB-C plug-and-play cable.",
    price: 34.99,
    category: "Audio",
    rating: 4.6,
    reviews: 895,
    stock: 54,
    emoji: "🎙️",
    accent: "#f87171",
  },
];