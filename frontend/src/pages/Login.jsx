import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChartNoAxesCombined, LockKeyhole, Store } from "lucide-react";
import { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { setupRequired, setupError, login, setup } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (setupRequired && password !== confirmPassword) { setError("Your passwords do not match."); return; }
    setBusy(true);
    try {
      if (setupRequired) await setup(username, password);
      else await login(username, password);
      navigate("/admin");
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setBusy(false); }
  };

  return (
    <div className="login-screen">
      <div className="login-brand"><span className="login-mark"><ChartNoAxesCombined size={25} /></span><span><strong>Wazir<span>.</span></strong><small>HARDWARE STORE</small></span></div>
      <div className="login-card">
        <div className="login-heading-icon">{setupRequired ? <Store size={21} /> : <LockKeyhole size={21} />}</div>
        <span className="eyebrow">{setupRequired ? "FIRST-TIME SETUP" : "STORE MANAGEMENT"}</span>
        <h1>{setupRequired ? "Set up your store" : "Welcome back"}</h1>
        <p>{setupRequired ? "Create the owner account to secure your store workspace." : "Sign in to continue to your store dashboard."}</p>
        {setupError && <div className="form-error login-error" role="alert">{setupError}</div>}
        <form onSubmit={submit}>
          <label className="form-control"><span className="form-label">Username</span><input className="input-control" autoComplete="username" required minLength="3" maxLength="80" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Your username" /></label>
          <label className="form-control"><span className="form-label">Password</span><input className="input-control" type="password" autoComplete={setupRequired ? "new-password" : "current-password"} required minLength="10" maxLength="128" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 10 characters" /></label>
          {setupRequired && <label className="form-control"><span className="form-label">Confirm password</span><input className="input-control" type="password" autoComplete="new-password" required minLength="10" maxLength="128" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Enter your password again" /></label>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary login-submit" disabled={busy || Boolean(setupError)}>{busy ? "Please wait…" : setupRequired ? "Create owner account" : "Sign in"}<ArrowRight size={16} /></button>
        </form>
        <div className="login-security"><LockKeyhole size={13} /><span>Your store data is protected with secure sign-in.</span></div>
      </div>
      <div className="login-footer"><Link to="/">Back to Wazir Hardware Store</Link> <span>·</span> Inventory &amp; operations</div>
    </div>
  );
}
