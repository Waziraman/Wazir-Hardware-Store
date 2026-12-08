import { useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Inventory from "./pages/Inventory";
import Customers from "./pages/Customers";
import Suppliers from "./pages/Suppliers";
import Orders from "./pages/Orders";
import Purchases from "./pages/Purchases";
import Payments from "./pages/Payments";
import Login from "./pages/Login";
import Storefront from "./pages/Storefront";
import { useAuth } from "./context/AuthContext";

const pageTitles = {
  "/admin": "Overview", "/admin/products": "Products", "/admin/categories": "Categories",
  "/admin/inventory": "Inventory", "/admin/customers": "Customers", "/admin/suppliers": "Suppliers",
  "/admin/orders": "Orders", "/admin/purchases": "Purchases", "/admin/payments": "Payments",
};

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { user, loading, logout } = useAuth();
  if (location.pathname === "/") return <Storefront />;
  if (loading) return <div className="auth-loading"><span className="loading loading-spinner loading-md text-primary" /><span>Opening your store…</span></div>;
  if (!user || location.pathname === "/login") return <Login />;
  if (!location.pathname.startsWith("/admin")) return <Navigate to="/" replace />;
  return (
    <div className="app-shell" data-theme="wazir">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main-shell"><Navbar title={pageTitles[location.pathname] || "Store"} onMenuClick={() => setMenuOpen(true)} onLogout={logout} username={user.username} />
        <main><Routes>
          <Route path="/admin" element={<Dashboard />} /><Route path="/admin/products" element={<Products />} />
          <Route path="/admin/categories" element={<Categories />} /><Route path="/admin/inventory" element={<Inventory />} />
          <Route path="/admin/customers" element={<Customers />} /><Route path="/admin/suppliers" element={<Suppliers />} />
          <Route path="/admin/orders" element={<Orders />} /><Route path="/admin/purchases" element={<Purchases />} />
          <Route path="/admin/payments" element={<Payments />} /><Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes></main>
        <footer className="app-footer"><span>© {new Date().getFullYear()} Wazir Hardware Store</span><span>Inventory &amp; operations</span></footer>
      </div>
    </div>
  );
}
