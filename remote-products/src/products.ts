export interface Product {
  id: string;
  name: string;
  price: number;
  emoji: string;
}

export const products: Product[] = [
  { id: "p1", name: "Wireless Mouse", price: 29.99, emoji: "🖱️" },
  { id: "p2", name: "Mechanical Keyboard", price: 89.99, emoji: "⌨️" },
  { id: "p3", name: "4K Monitor", price: 349.0, emoji: "🖥️" },
  { id: "p4", name: "USB-C Hub", price: 49.5, emoji: "🔌" },
  { id: "p5", name: "Laptop Stand", price: 39.9, emoji: "💻" },
  { id: "p6", name: "Headphones", price: 129.0, emoji: "🎧" },
];