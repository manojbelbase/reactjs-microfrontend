import { useEffect, useState } from "react";
import "./App.css";

interface Product {
  id: string;
  name: string;
  price: number;
  emoji: string;
}

interface CartItem extends Product {
  quantity: number;
}

export default function CartApp() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const onAdd = (event: Event) => {
      const product = (event as CustomEvent<Product>).detail;
      setItems((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return [...prev, { ...product, quantity: 1 }];
      });
    };

    window.addEventListener("cart:add", onAdd);
    return () => window.removeEventListener("cart:add", onAdd);
  }, []);

  const remove = (id: string) =>
    setItems((prev) => prev.filter((item) => item.id !== id));

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <section className="mfe">
      <h2>
        Cart <span className="badge">remote-cart · :5002</span>
      </h2>
      {items.length === 0 ? (
        <p className="empty">Cart is empty. Add something from Products!</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id} className="cart-item">
                <span>{item.emoji}</span>
                <span className="name">{item.name}</span>
                <span className="qty">x{item.quantity}</span>
                <span className="price">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
                <button onClick={() => remove(item.id)} title="Remove">
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <p className="total">Total: ${total.toFixed(2)}</p>
        </>
      )}
    </section>
  );
}