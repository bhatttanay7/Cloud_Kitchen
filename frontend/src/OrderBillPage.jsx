import { useEffect, useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { api } from "./api";

export default function OrderBillPage({ user, notify, confirmation = false }) {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api(`/orders/${id}`)
      .then(setOrder)
      .catch((exception) => {
        setError(exception.message);
        notify(exception.message);
      })
      .finally(() => setLoading(false));
  }, [id, user, notify]);

  if (!user) {
    return <section className="page-section"><div className="empty-state"><h1>Sign in to view this bill.</h1><Link to="/login">Sign in</Link></div></section>;
  }
  if (loading) return <section className="page-section"><p role="status">Loading your bill...</p></section>;
  if (!order) {
    return (
      <section className="page-section">
        <div className="empty-state"><h1>We couldn’t find this bill.</h1><p>{error}</p><Link className="button button-primary" to="/orders">Go to My Orders</Link></div>
      </section>
    );
  }

  const delivery = order.delivery_details || {};

  return (
    <section className="page-section bill-page">
      {confirmation && (
        <div className="order-success-banner" role="status">
          <span>Order placed</span>
          <p>Your kitchen is getting started. Keep this bill for your records.</p>
        </div>
      )}
      <article className="bill-card">
        <div className="bill-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> ORDER RECEIPT</div>
            <h1>Bill <em>#{order.id}</em></h1>
            <p>{new Date(order.created_at).toLocaleString()}</p>
          </div>
          <span className={`order-status status-${order.status}`}>{order.status}</span>
        </div>
        <div className="bill-delivery">
          <h2>Delivery details</h2>
          <p><b>{delivery.recipientName || order.customer_name}</b>{delivery.orderForSomeoneElse ? " · ordered for someone else" : ""}</p>
          <p>{delivery.phone}</p>
          <p>{[delivery.address, delivery.city, delivery.state, delivery.postalCode, delivery.country].filter(Boolean).join(", ") || "Delivery details unavailable for this older order."}</p>
        </div>
        <div className="bill-lines">
          {order.items.map((item) => (
            <div className="bill-line" key={item.id}>
              <span>{item.quantity} × {item.name}</span>
              <span>${(Number(item.price) * Number(item.quantity)).toFixed(2)}</span>
            </div>
          ))}
          <div className="bill-total"><strong>Total · pay at delivery</strong><strong>${Number(order.total).toFixed(2)}</strong></div>
        </div>
        <p className="bill-email-note">This bill is saved to your order history and available anytime.</p>
        <div className="bill-actions">
          <Link className="text-link" to="/orders"><ArrowLeft size={15} /> My Orders</Link>
          <button type="button" className="button button-primary" onClick={() => window.print()}><Printer size={15} /> Print bill</button>
        </div>
      </article>
    </section>
  );
}
