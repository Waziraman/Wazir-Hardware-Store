import { ExternalLink, LogOut, Menu } from "lucide-react";
import { Link } from "react-router-dom";

export default function Navbar({ title, onMenuClick, onLogout, username }) {
  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={onMenuClick} aria-label="Open menu"><Menu size={21} /></button>
      <div className="topbar-title"><span>Store workspace</span><strong>{title}</strong></div>
      <div className="topbar-actions">
        <div className="topbar-date">{new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(new Date())}</div>
        <Link className="admin-store-link" to="/"><ExternalLink size={14} /> View shop</Link>
        <div className="account-label">{username}</div><div className="topbar-avatar" title={username}>{username.slice(0, 1).toUpperCase()}</div>
        <button className="logout-button" onClick={onLogout} aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>
      </div>
    </header>
  );
}
