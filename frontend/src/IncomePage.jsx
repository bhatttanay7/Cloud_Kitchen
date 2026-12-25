import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "./api";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function IncomePage({ user, notify }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== "admin") {
      setLoading(false);
      return;
    }
    api("/admin/income")
      .then(setReport)
      .catch((exception) => {
        setError(exception.message);
        notify(exception.message);
      })
      .finally(() => setLoading(false));
  }, [user, notify]);

  if (user?.role !== "admin") {
    return <section className="page-section"><div className="empty-state"><h1>Administrator access only</h1><Link className="button button-primary" to="/login">Sign in</Link></div></section>;
  }

  return (
    <section className="page-section income-page">
      <div className="page-intro compact">
        <div className="eyebrow"><span className="eyebrow-line" /> THE NUMBERS, AT A GLANCE</div>
        <h1>Order <em>income.</em></h1>
        <p>Totals include all orders except those marked cancelled.</p>
      </div>
      {loading ? <p role="status">Gathering your order totals...</p> : error ? (
        <div className="empty-state"><h2>We couldn’t load income.</h2><p>{error}</p></div>
      ) : (
        <>
          <div className="income-summary">
            <article><span>Total order income</span><strong>{currency.format(report.totalIncome)}</strong></article>
            <article><span>Counted orders</span><strong>{report.orderCount}</strong></article>
          </div>
          {report.orders.length ? (
            <div className="income-list">
              {report.orders.map((order) => (
                <article className="income-row" key={order.id}>
                  <div>
                    <b>Order #{order.id} · {order.customer_name}</b>
                    <small>{new Date(order.created_at).toLocaleString()} · {order.status}</small>
                  </div>
                  <strong>{currency.format(Number(order.total))}</strong>
                  <Link to={`/orders/${order.id}/bill`} aria-label={`View bill for order ${order.id}`}><ArrowRight size={17} /></Link>
                </article>
              ))}
            </div>
          ) : <div className="empty-state"><h2>No orders to report yet.</h2></div>}
        </>
      )}
    </section>
  );
}
