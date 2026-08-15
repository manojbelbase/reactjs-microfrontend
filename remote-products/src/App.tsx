import { products, type Product } from "./products";
import "./App.css";

export default function ProductsApp() {
  const addToCart = (product: Product) => {
    window.dispatchEvent(new CustomEvent("cart:add", { detail: product }));
  };

  return (
    <section className="mfe">
      <h2>
        Products <span className="badge">remote-products · :5001</span>
      </h2>
      <div className="grid">
        {products.map((p) => (
          <article key={p.id} className="card">
            <span className="emoji">{p.emoji}</span>
            <h3>{p.name}</h3>
            <p className="price">${p.price.toFixed(2)}</p>
            <button onClick={() => addToCart(p)}>Add to cart</button>
          </article>
        ))}
      </div>
    </section>
  );
}