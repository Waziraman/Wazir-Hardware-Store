import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Archive, Minus, Plus, Search, X } from "lucide-react";
import api, { getErrorMessage } from "../services/api";

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [adjustment, setAdjustment] = useState({});
  const [busy, setBusy] = useState(null);
  const [notice, setNotice] = useState(null);
  const load = useCallback(async () => {
    setLoading(true);
    try { const { data } = await api.get("/inventory"); setProducts(data); }
    catch (error) { setNotice({ type: "error", text: getErrorMessage(error) }); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!notice) return undefined; const timer = setTimeout(() => setNotice(null), 4200); return () => clearTimeout(timer); }, [notice]);
  const updateStock = async (product) => {
    const change = Number(adjustment[product.id]);
    if (!Number.isInteger(change) || change === 0) { setNotice({ type: "error", text: "Enter a whole number other than zero." }); return; }
    setBusy(product.id);
    try {
      await api.post(`/inventory/${product.id}/adjust`, { change });
      setAdjustment((current) => ({ ...current, [product.id]: "" }));
      setNotice({ type: "success", text: `${product.name} stock updated.` });
      await load();
    } catch (error) { setNotice({ type: "error", text: getErrorMessage(error) }); }
    finally { setBusy(null); }
  };
  const visible = products.filter((p) => `${p.name} ${p.sku || ""}`.toLowerCase().includes(query.toLowerCase()));
  const lowCount = products.filter((p) => p.stock <= p.reorder_level).length;
  const units = products.reduce((sum, p) => sum + p.stock, 0);
  return (
    <div className="page-content">
      <div className="page-heading"><div><span className="eyebrow">STOCK CONTROL</span><h1>Inventory</h1><p>Monitor on-hand stock and record adjustments.</p></div><div className="inventory-quick-stats"><span><strong>{units}</strong> units on hand</span><span className={lowCount ? "quick-alert" : ""}><strong>{lowCount}</strong> low-stock items</span></div></div>
      <div className="content-card">
        <div className="card-toolbar"><div><h2>Stock levels</h2><span>{products.length} catalog items</span></div><label className="search-box"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" aria-label="Search products" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={14} /></button>}</label></div>
        {loading ? <div className="table-state"><span className="loading loading-spinner loading-md text-primary" /><span>Loading inventory…</span></div>
          : products.length === 0 ? <div className="table-state"><div className="empty-icon"><Archive size={20} /></div><strong>No products to track</strong><span>Add products before managing stock.</span></div>
            : <div className="table-scroll"><table className="data-table inventory-table"><thead><tr><th>PRODUCT</th><th>SKU</th><th>ON HAND</th><th>REORDER AT</th><th>STOCK STATUS</th><th>ADJUST STOCK</th></tr></thead><tbody>
              {visible.map((product) => { const low = product.stock <= product.reorder_level; return <tr key={product.id}>
                <td><strong className="table-product-name">{product.name}</strong></td><td>{product.sku || <span className="empty-value">—</span>}</td><td><strong>{product.stock}</strong> units</td><td>{product.reorder_level} units</td>
                <td><span className={`inventory-badge ${low ? "inventory-low" : "inventory-good"}`}>{low && <AlertTriangle size={13} />}{low ? "Low stock" : "In stock"}</span></td>
                <td><div className="stock-adjust"><button title="Decrease by one" aria-label="Decrease by one" disabled={product.stock === 0 || busy === product.id} onClick={() => setAdjustment((v) => ({ ...v, [product.id]: "-1" }))}><Minus size={14} /></button>
                  <input aria-label={`Stock adjustment for ${product.name}`} type="number" step="1" value={adjustment[product.id] ?? ""} placeholder="± qty" onChange={(e) => setAdjustment((v) => ({ ...v, [product.id]: e.target.value }))} />
                  <button title="Increase by one" aria-label="Increase by one" disabled={busy === product.id} onClick={() => setAdjustment((v) => ({ ...v, [product.id]: "1" }))}><Plus size={14} /></button>
                  <button className="adjust-submit" disabled={!adjustment[product.id] || busy === product.id} onClick={() => updateStock(product)}>{busy === product.id ? "…" : "Apply"}</button></div></td>
              </tr>; })}
              {visible.length === 0 && <tr><td colSpan="6" className="filtered-empty">No products match that search.</td></tr>}
            </tbody></table></div>}
      </div>
      {notice && <div className={`toast-message toast-${notice.type}`} role="status">{notice.text}<button onClick={() => setNotice(null)} aria-label="Dismiss"><X size={16} /></button></div>}
    </div>
  );
}
