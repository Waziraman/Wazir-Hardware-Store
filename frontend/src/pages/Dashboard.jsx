import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Boxes, CircleAlert, CreditCard, PackageCheck, ShoppingBag, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";

const currency = (amount) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(Number(amount || 0));

export default function Dashboard() {
  const [data, setData] = useState({ products: [], orders: [], customers: [], purchases: [], payments: [] });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all(["products", "orders", "customers", "purchases", "payments"].map(async (resource) => {
      const { data: records } = await api.get(`/${resource}`);
      return [resource, records];
    })).then((entries) => setData(Object.fromEntries(entries)))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  const stockCount = data.products.reduce((sum, product) => sum + Number(product.stock || 0), 0);
  const lowStock = data.products.filter((product) => product.stock <= product.reorder_level).sort((a, b) => a.stock - b.stock);
  const sales = data.orders.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + Number(order.total || 0), 0);
  const stats = [
    { label: "Total products", value: data.products.length, note: `${stockCount} units in stock`, icon: Boxes, tone: "orange", to: "/admin/products" },
    { label: "Orders", value: data.orders.length, note: `${data.orders.filter((o) => o.status === "pending").length} awaiting action`, icon: ShoppingBag, tone: "blue", to: "/admin/orders" },
    { label: "Customers", value: data.customers.length, note: "In your directory", icon: UsersRound, tone: "green", to: "/admin/customers" },
    { label: "Sales recorded", value: currency(sales), note: `${data.payments.length} payments logged`, icon: CreditCard, tone: "violet", to: "/admin/payments" },
  ];

  return (
    <div className="page-content dashboard-page">
      <div className="welcome-panel"><div><span className="eyebrow">STORE OVERVIEW</span><h1>Good to see you.</h1><p>Here’s what’s happening at Wazir Hardware today.</p></div><div className="welcome-emblem"><PackageCheck size={48} strokeWidth={1.2} /></div></div>
      {error && <div className="inline-error" role="alert">{error}</div>}
      {loading ? <div className="dashboard-loading"><span className="loading loading-spinner loading-md text-primary" />Gathering your store data…</div> : <>
        <div className="stats-grid">{stats.map(({ label, value, note, icon: Icon, tone, to }) => <Link className="stat-card" to={to} key={label}>
          <div className="stat-top"><span className={`stat-icon stat-${tone}`}><Icon size={19} /></span><ArrowUpRight className="stat-arrow" size={17} /></div>
          <span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span>
        </Link>)}</div>
        <div className="dashboard-grid">
          <section className="content-card dashboard-section"><div className="section-heading"><div><h2>Recent orders</h2><p>Your latest customer orders</p></div><Link to="/admin/orders" className="text-link">View all <ArrowRight size={15} /></Link></div>
            {data.orders.length ? <div className="recent-list">{[...data.orders].sort((a, b) => new Date(b.order_date) - new Date(a.order_date)).slice(0, 5).map((order) => <div className="recent-row" key={order.id}><div className="recent-symbol"><ShoppingBag size={17} /></div><div className="recent-main"><strong>{order.order_number}</strong><span>{new Date(`${order.order_date}T00:00:00`).toLocaleDateString()}</span></div><span className={`status-badge status-${order.status}`}>{order.status}</span><strong className="recent-amount">{currency(order.total)}</strong></div>)}</div>
              : <div className="small-empty">No orders to show yet. <Link to="/admin/orders">Create an order</Link></div>}
          </section>
          <section className="content-card dashboard-section"><div className="section-heading"><div><h2>Stock attention</h2><p>Items at or below reorder level</p></div><Link to="/admin/inventory" className="text-link">Inventory <ArrowRight size={15} /></Link></div>
            {lowStock.length ? <div className="stock-list">{lowStock.slice(0, 5).map((product) => <div className="stock-row" key={product.id}><span className="stock-warning"><CircleAlert size={16} /></span><span className="stock-name">{product.name}<small>{product.sku || "No SKU"}</small></span><strong className="stock-count">{product.stock}<small>left</small></strong></div>)}</div>
              : <div className="stock-clear"><div><PackageCheck size={22} /></div><strong>Stock looks healthy</strong><span>No products need reordering right now.</span></div>}
          </section>
        </div>
        <div className="bottom-summary"><div><span className="summary-icon"><PackageCheck size={18} /></span><span><strong>{data.purchases.length} purchases</strong><small>Recorded in the system</small></span><ArrowDownRight size={16} className="summary-trail" /></div><Link to="/admin/purchases">Manage purchases <ArrowRight size={15} /></Link></div>
      </>}
    </div>
  );
}
