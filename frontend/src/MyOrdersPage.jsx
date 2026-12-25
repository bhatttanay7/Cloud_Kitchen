import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "./api";

export default function MyOrdersPage({ user, notify }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/orders")
      .then(setOrders)
      .catch((exception) => {
        setError(exception.message);
        notify(exception.message);
      })
      .finally(() => setLoading(false));
  }, [notify]);

  return (
    <section className="page-section">
      <div className="page-intro compact">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR LITTLE ORDER HISTORY</div>
        <h1>My Orders</h1>
        <p>Track each order and open its bill whenever you need it.</p>
      </div>
      {loading ? <p role="status">Loading your orders...</p> : error ? (
        <div className="empty-state"><h2>We couldn’t load your orders.</h2><p>{error}</p></div>
      ) : orders.length ? (
        <div className="orders-list">
          {orders.map((order) => {
            const delivery = order.delivery_details || {};
            return (
              <article className="order-card customer-order-card" key={order.id}>
                <div className="order-top">
                  <div>
                    <span className="eyebrow">ORDER #{order.id}</span>
                    <p>{new Date(order.created_at).toLocaleString()}</p>
                  </div>
                  <strong className="price">${Number(order.total).toFixed(2)}</strong>
                </div>
                <div className="order-items">
                  {order.items.map((item) => <span key={item.id}>{item.quantity} × {item.name}</span>)}
                </div>
                <p className="order-delivery-summary">
                  Delivered to {delivery.recipientName || user.name}
                  {delivery.orderForSomeoneElse ? " (for someone else)" : ""} · {delivery.postalCode || "Address on file"}
                </p>
                <div className="customer-order-footer">
                  <span className={`order-status status-${order.status}`}>{order.status}</span>
                  <Link className="text-link" to={`/orders/${order.id}/bill`}>View bill <ArrowRight size={15} /></Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No orders just yet.</h2>
          <p>When something lovely arrives, its progress and bill will be here.</p>
          <Link className="button button-primary" to="/menu">Explore the menu <ArrowRight size={16} /></Link>
        </div>
      )}
    </section>
  );
}
