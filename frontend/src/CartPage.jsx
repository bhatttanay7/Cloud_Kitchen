import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { api } from "./api";

export default function CartPage({ user, cart, setCart, notify, onCheckout }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/menu")
      .then(setMenuItems)
      .catch((error) => notify(error.message))
      .finally(() => setLoading(false));
  }, [notify]);

  const itemById = useMemo(
    () => new Map(menuItems.map((item) => [item.id, item])),
    [menuItems],
  );
  const cartEntries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  const availableItems = cartEntries
    .map(([id, quantity]) => ({ item: itemById.get(Number(id)), quantity, id }))
    .filter(({ item }) => item);
  const unavailableItems = cartEntries.filter(([id]) => !itemById.has(Number(id)));
  const total = availableItems.reduce(
    (sum, { item, quantity }) => sum + Number(item.price) * quantity,
    0,
  );

  function updateQuantity(id, quantity) {
    setCart((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[id];
      else next[id] = Math.min(quantity, 20);
      return next;
    });
  }

  const canPlaceOrder = user?.role === "user" && availableItems.length > 0 && unavailableItems.length === 0;

  return (
    <section className="page-section cart-page">
      <div className="page-intro compact">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR LITTLE BAG</div>
        <h1>Good things, <em>gathered.</em></h1>
        <p>Take one last look. We’ll make everything fresh when you order.</p>
      </div>

      <div className="payment-notice" role="note">
        <span className="payment-notice-icon"><ShoppingBag size={18} /></span>
        <div>
          <strong>Pay at delivery</strong>
          <p>Online payment isn’t available just yet. For now, please pay for your order when it arrives.</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state"><span className="loader" /> Gathering your good things...</div>
      ) : cartEntries.length === 0 ? (
        <div className="cart-empty">
          <span className="state-icon"><ShoppingBag size={22} /></span>
          <h2>Your bag is taking a little breather.</h2>
          <p>Find something lovely on the menu and it’ll be waiting here.</p>
          <Link className="button button-primary" to="/menu">Explore the menu <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {availableItems.map(({ item, quantity }) => (
              <article className="cart-item" key={item.id}>
                <img src={item.image_url || "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=88"} alt={item.name} />
                <div className="cart-item-info">
                  <span>{item.category}</span>
                  <h2>{item.name}</h2>
                  <p>${Number(item.price).toFixed(2)} each</p>
                </div>
                <div className="quantity-control" aria-label={`Quantity of ${item.name}`}>
                  <button type="button" aria-label="Remove one" onClick={() => updateQuantity(item.id, quantity - 1)}><Minus size={14} /></button>
                  <span>{quantity}</span>
                  <button type="button" aria-label="Add one" disabled={quantity >= 20} onClick={() => updateQuantity(item.id, quantity + 1)}><Plus size={14} /></button>
                </div>
                <strong className="cart-item-total">${(Number(item.price) * quantity).toFixed(2)}</strong>
                <button className="remove-cart-item" type="button" aria-label={`Remove ${item.name}`} onClick={() => updateQuantity(item.id, 0)}><Trash2 size={16} /></button>
              </article>
            ))}

            {unavailableItems.map(([id]) => (
              <article className="cart-item unavailable-item" key={id}>
                <div className="cart-item-info">
                  <span>NO LONGER AVAILABLE</span>
                  <h2>This dish has left the menu</h2>
                  <p>Please remove it to continue.</p>
                </div>
                <button className="remove-cart-item" type="button" aria-label="Remove unavailable dish" onClick={() => updateQuantity(Number(id), 0)}><Trash2 size={16} /></button>
              </article>
            ))}

            <Link className="back-to-menu" to="/menu"><ArrowLeft size={15} /> Keep browsing the menu</Link>
          </div>

          <aside className="cart-summary-panel">
            <h2>A little order summary</h2>
            <div className="cart-summary-line"><span>Items ({availableItems.reduce((sum, entry) => sum + entry.quantity, 0)})</span><strong>${total.toFixed(2)}</strong></div>
            <div className="cart-summary-line"><span>Payment</span><strong>At delivery</strong></div>
            <div className="cart-total-line"><span>Total</span><strong>${total.toFixed(2)}</strong></div>

            {!user ? (
              <div className="cart-auth-prompt">
                <p>Sign in or create an account to place your order.</p>
                <Link className="button button-primary" to="/login">Sign in to order <ArrowRight size={15} /></Link>
                <Link className="cart-register-link" to="/register">New here? Create an account</Link>
              </div>
            ) : user.role !== "user" ? (
              <p className="cart-auth-prompt">Ordering is available with a customer account.</p>
            ) : (
              <button className="button button-primary cart-place-order" type="button" disabled={!canPlaceOrder} onClick={onCheckout}>
                Place my order <ArrowRight size={16} />
              </button>
            )}
            <small className="cart-reassurance">Freshly prepared, with a little extra care.</small>
          </aside>
        </div>
      )}
    </section>
  );
}
