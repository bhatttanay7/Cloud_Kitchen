import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "./api";

const emptyDetails = {
  orderForSomeoneElse: false,
  recipientName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
};

export default function CheckoutPage({ user, cart, setCart, notify }) {
  const [menuItems, setMenuItems] = useState([]);
  const [details, setDetails] = useState(emptyDetails);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api("/menu")
      .then(setMenuItems)
      .catch((exception) => setError(exception.message))
      .finally(() => setLoading(false));
  }, []);

  const itemById = useMemo(() => new Map(menuItems.map((item) => [item.id, item])), [menuItems]);
  const entries = Object.entries(cart)
    .filter(([, quantity]) => quantity > 0)
    .map(([id, quantity]) => ({ item: itemById.get(Number(id)), id: Number(id), quantity }));
  const unavailable = entries.some(({ item }) => !item);
  const total = entries.reduce((sum, { item, quantity }) => sum + (item ? Number(item.price) * quantity : 0), 0);

  function updateDetail(event) {
    const { name, value, checked, type } = event.target;
    setDetails((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const order = await api("/orders", {
        method: "POST",
        body: JSON.stringify({
          items: entries.map(({ id, quantity }) => ({ id, quantity })),
          deliveryDetails: {
            ...details,
            recipientName: details.orderForSomeoneElse ? details.recipientName : user.name,
          },
        }),
      });
      setCart({});
      notify("Order placed. Your bill is ready below.");
      navigate(`/order-confirmation/${order.id}`);
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : "Could not place your order.");
    } finally {
      setBusy(false);
    }
  }

  if (!user || user.role !== "user") {
    return (
      <section className="page-section">
        <div className="empty-state">
          <h1>Sign in to place your order</h1>
          <p>Customer accounts are needed to save delivery details and order history.</p>
          <Link className="button button-primary" to="/login">Sign in <ArrowRight size={16} /></Link>
        </div>
      </section>
    );
  }

  if (!loading && entries.length === 0) {
    return (
      <section className="page-section">
        <div className="empty-state">
          <h1>Your bag is empty.</h1>
          <p>Add something lovely to your cart before checking out.</p>
          <Link className="button button-primary" to="/menu">Explore the menu <ArrowRight size={16} /></Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section checkout-page">
      <div className="page-intro compact">
        <div className="eyebrow"><span className="eyebrow-line" /> A FEW DELIVERY DETAILS</div>
        <h1>Let’s get it <em>to your table.</em></h1>
        <p>Confirm where to deliver your order. Online payment is not available yet; please pay at delivery.</p>
      </div>
      {loading ? <p role="status">Preparing your checkout...</p> : (
        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={submit}>
            <label className="order-for-other">
              <input
                type="checkbox"
                name="orderForSomeoneElse"
                checked={details.orderForSomeoneElse}
                onChange={updateDetail}
              />
              I’m ordering for someone else
            </label>
            {details.orderForSomeoneElse && (
              <label>Recipient’s full name
                <input name="recipientName" autoComplete="name" value={details.recipientName} onChange={updateDetail} required maxLength={100} />
              </label>
            )}
            <label>{details.orderForSomeoneElse ? "Recipient’s mobile number" : "Your mobile number"}
              <input name="phone" type="tel" autoComplete="tel" value={details.phone} onChange={updateDetail} required minLength={7} maxLength={24} placeholder="+1 555 010 1234" />
            </label>
            <label>Street address
              <input name="address" autoComplete="street-address" value={details.address} onChange={updateDetail} required minLength={5} maxLength={240} placeholder="House number and street" />
            </label>
            <div className="checkout-field-row">
              <label>City<input name="city" autoComplete="address-level2" value={details.city} onChange={updateDetail} required maxLength={80} /></label>
              <label>State / province<input name="state" autoComplete="address-level1" value={details.state} onChange={updateDetail} required maxLength={80} /></label>
            </div>
            <div className="checkout-field-row">
              <label>Postal / PIN code<input name="postalCode" autoComplete="postal-code" value={details.postalCode} onChange={updateDetail} required minLength={3} maxLength={12} pattern="[A-Za-z0-9 -]{3,12}" /></label>
              <label>Country<input name="country" autoComplete="country-name" value={details.country} onChange={updateDetail} required maxLength={80} /></label>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary" disabled={busy || unavailable || entries.length === 0}>
              {busy ? "Placing your order..." : "Confirm and place order"} <ArrowRight size={16} />
            </button>
          </form>
          <aside className="checkout-summary">
            <h2>Your order</h2>
            {entries.map(({ item, id, quantity }) => item ? (
              <div className="checkout-line" key={id}>
                <span>{quantity} × {item.name}</span>
                <strong>${(Number(item.price) * quantity).toFixed(2)}</strong>
              </div>
            ) : (
              <p className="form-error" key={id}>A cart item is no longer available. Return to your cart and remove it.</p>
            ))}
            <div className="checkout-total"><span>Total · pay at delivery</span><strong>${total.toFixed(2)}</strong></div>
            <p><ShoppingBag size={15} /> Your in-app bill will be available after checkout.</p>
            <Link to="/cart">Back to cart</Link>
          </aside>
        </div>
      )}
    </section>
  );
}
