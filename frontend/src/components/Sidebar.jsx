import { NavLink } from "react-router-dom";
import {
  Archive, Boxes, ChartNoAxesCombined, CreditCard, Handshake, LayoutDashboard,
  Layers3, PackageCheck, ShoppingBag, UsersRound, X,
} from "lucide-react";

const navigation = [
  { label: "Overview", path: "/admin", icon: LayoutDashboard },
  { label: "Products", path: "/admin/products", icon: Boxes },
  { label: "Categories", path: "/admin/categories", icon: Layers3 },
  { label: "Inventory", path: "/admin/inventory", icon: Archive },
  { label: "Customers", path: "/admin/customers", icon: UsersRound },
  { label: "Suppliers", path: "/admin/suppliers", icon: Handshake },
  { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { label: "Purchases", path: "/admin/purchases", icon: PackageCheck },
  { label: "Payments", path: "/admin/payments", icon: CreditCard },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <button className="sidebar-scrim" aria-label="Close menu" onClick={onClose} />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><ChartNoAxesCombined size={22} strokeWidth={2.2} /></div>
          <div><strong>Wazir<span>.</span></strong><small>HARDWARE STORE</small></div>
          <button className="mobile-close" onClick={onClose} aria-label="Close menu"><X size={19} /></button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === "/admin"} onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
              <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="store-status"><span className="status-dot" /><span>Store is open</span></div>
          <p>Wazir Hardware Store<br /><span>Management workspace</span></p>
        </div>
      </aside>
    </>
  );
}
