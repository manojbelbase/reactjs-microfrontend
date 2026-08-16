import { useMemo, useState } from "react";
import "./index.css";
import {
  categories,
  products,
  stockStatus,
  type Product,
} from "./products";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

export default function ProductsApp() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortKey>("featured");
  const [addedId, setAddedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchesQuery =
        q === "" ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const matchesCategory = category === "All" || p.category === category;
      return matchesQuery && matchesCategory;
    });

    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc")
      list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === "rating")
      list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [query, category, sort]);

  const addToCart = (product: Product) => {
    window.dispatchEvent(new CustomEvent("cart:add", { detail: product }));
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1500);
  };

  const selectClass =
    "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800";

  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="text-xl font-bold">Products</h2>
        <span className="inline-flex items-center gap-2 text-sm text-gray-500">
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            products · :5001
          </span>
          {visible.length} items
        </span>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <input
          type="search"
          placeholder="Search products…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-52 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={selectClass}
          aria-label="Category"
        >
          <option value="All">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className={selectClass}
          aria-label="Sort"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 py-12 text-center text-gray-500">
          No products match your search or filters.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((p) => {
            const status = stockStatus(p.stock);
            const soldOut = status === "out_of_stock";
            const added = addedId === p.id;
            return (
              <article
                key={p.id}
                className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white"
              >
                <div className="grid h-32 place-items-center border-b border-gray-100 bg-gray-50">
                  <span className="text-4xl">{p.emoji}</span>
                </div>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    {p.category}
                  </span>
                  <h3 className="truncate text-[15px] font-semibold">
                    {p.name}
                  </h3>
                  <span className="text-xs font-semibold text-amber-500">
                    ★ {p.rating.toFixed(1)}{" "}
                    <span className="font-normal text-gray-400">
                      ({p.reviews.toLocaleString()})
                    </span>
                  </span>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="text-[15px] font-bold">
                      ${p.price.toFixed(2)}
                    </span>
                    <button
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                      disabled={soldOut}
                      onClick={() => addToCart(p)}
                    >
                      {added ? "✓ Added" : soldOut ? "Sold out" : "Add"}
                    </button>
                  </div>
                  {status === "low_stock" && (
                    <span className="text-[11px] text-amber-700">
                      Only {p.stock} left
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}