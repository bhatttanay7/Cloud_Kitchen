import { useEffect, useState } from "react";
import { ArrowRight, Plus, Search, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "./api";
import Pagination from "./Pagination";

const pageSize = 6;
const fallbackImage = "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=88";

export default function MenuPage({ user, cart, setCart, notify }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api("/menu")
      .then(setItems)
      .catch((error) => notify(error.message))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => setPage(1), [category, query]);

  const categories = ["All", ...new Set(items.map((item) => item.category))];
  const visibleItems = items.filter((item) =>
    (category === "All" || item.category === category) &&
    item.name.toLowerCase().includes(query.toLowerCase())
  );
  const pageCount = Math.ceil(visibleItems.length / pageSize);
  const pageItems = visibleItems.slice((page - 1) * pageSize, page * pageSize);

  function addToCart(item) {
    if (!user) {
      notify("Create an account to order something delicious.");
      navigate("/register");
      return;
    }

    setCart((current) => ({ ...current, [item.id]: (current[item.id] ?? 0) + 1 }));
    notify(`${item.name} added to your bag.`);
  }

  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const cartTotal = items.reduce((sum, item) => sum + Number(item.price) * (cart[item.id] ?? 0), 0);

  return (
    <section className="page-section menu-page">
      <div className="page-intro">
        <div className="eyebrow"><span className="eyebrow-line" /> FRESH FROM OUR KITCHEN</div>
        <h1>Made with care.<br /><em>Made for you.</em></h1>
        <p>Seasonal favourites and little everyday luxuries, cooked fresh when you order.</p>
      </div>
      <div className="menu-toolbar">
        <div className="category-pills">
          {categories.map((name) => (
            <button key={name} className={category === name ? "pill active" : "pill"} onClick={() => setCategory(name)}>
              {name}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={16} />
          <input
            placeholder="Find something lovely..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {loading ? (
        <p role="status">Loading the menu...</p>
      ) : (
        <>
          {pageItems.length > 0 ? (
            <div className="menu-grid">
              {pageItems.map((item) => (
                <article className="menu-card" key={item.id}>
                  <div className="menu-card-image">
                    <img src={item.image_url || fallbackImage} alt={item.name} />
                    <span>{item.category}</span>
                  </div>
                  <div className="menu-card-content">
                    <div>
                      <h3>{item.name}</h3>
                      <b className="price">${Number(item.price).toFixed(2)}</b>
                    </div>
                    <p>{item.description}</p>
                    <button className="add-button" onClick={() => addToCart(item)}>
                      {cart[item.id] ? `Add another · ${cart[item.id]} in bag` : "Add to your bag"} <Plus size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>Nothing on this plate just yet.</h2>
              <p>Try another search or category.</p>
            </div>
          )}
          <Pagination page={page} pageCount={pageCount} onPageChange={setPage} label="Menu" />
        </>
      )}

      {cartCount > 0 && (
        <div className="cart-bar">
          <Link className="cart-bar-link" to="/cart" aria-label="Review your cart">
            <ShoppingBag size={18} />
            <span>Review your bag: {cartCount} {cartCount === 1 ? "item" : "items"}</span>
            <strong>${cartTotal.toFixed(2)}</strong>
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </section>
  );
}
