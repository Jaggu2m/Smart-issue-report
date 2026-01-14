import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/config";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "var(--bg-body)" }}>
      <div className="card fade-in" style={{ width: "100%", maxWidth: "400px" }}>
        <h2 style={{ textAlign: "center", marginBottom: "24px" }}>Create Account</h2>
        <p style={{ textAlign: "center", color: "var(--text-secondary)", marginBottom: "32px", marginTop: "-16px" }}>
          Join your team on Smart Issue Board
        </p>

        <form onSubmit={handleSignup} className="flex-col" style={{ gap: "16px" }}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="name@company.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ marginBottom: 0 }}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Create a strong password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ marginBottom: 0 }}
            />
          </div>

          <button type="submit" style={{ width: "100%", marginTop: "8px" }}>Sign Up</button>
        </form>

        {error && <p style={{ color: "var(--danger-color)", marginTop: "16px", textAlign: "center" }}>{error}</p>}

        <p style={{ textAlign: "center", marginTop: "24px", color: "var(--text-secondary)" }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Log In</Link>
        </p>
      </div>
    </div>
  );
}
