
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("decordesk-token", data.token);
      localStorage.setItem(
        "decordesk-admin",
        JSON.stringify(data.admin)
      );

      router.push("/");
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background: "#F7F5EF",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "430px",
          background: "#ffffff",
          padding: "42px",
          borderRadius: "18px",
          border: "1px solid #e9e7df",
          boxShadow: "0 12px 35px rgba(38,59,50,0.08)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div
            style={{
              width: "55px",
              height: "55px",
              margin: "0 auto 18px",
              borderRadius: "14px",
              background: "#263B32",
              color: "#D9C6A5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "25px",
              fontWeight: "700",
            }}
          >
            D
          </div>

          <h1
            style={{
              color: "#263B32",
              fontSize: "27px",
              margin: "0 0 9px",
            }}
          >
            Welcome to DecorDesk
          </h1>

          <p style={{ color: "#7b817a", fontSize: "14px", margin: 0 }}>
            Sign in to your administrator account
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <label
            style={{
              display: "block",
              color: "#34483c",
              fontWeight: "600",
              fontSize: "14px",
              marginBottom: "8px",
            }}
          >
            Email Address
          </label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "13px",
              border: "1px solid #dedfd8",
              borderRadius: "9px",
              marginBottom: "20px",
              outlineColor: "#9BAA8C",
              boxSizing: "border-box",
              fontSize: "14px",
            }}
          />

          <label
            style={{
              display: "block",
              color: "#34483c",
              fontWeight: "600",
              fontSize: "14px",
              marginBottom: "8px",
            }}
          >
            Password
          </label>

          <div
            style={{
              position: "relative",
              marginBottom: "18px",
            }}
          >
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "13px 45px 13px 13px",
                border: "1px solid #dedfd8",
                borderRadius: "9px",
                outlineColor: "#9BAA8C",
                boxSizing: "border-box",
                fontSize: "14px",
              }}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={{
                position: "absolute",
                right: "13px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "#7b817a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "3px",
              }}
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          {error && (
            <p
              style={{
                color: "#b42318",
                background: "#fff0ee",
                padding: "11px",
                borderRadius: "8px",
                fontSize: "13px",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: loading ? "#718276" : "#263B32",
              color: "#ffffff",
              border: "none",
              borderRadius: "9px",
              fontWeight: "600",
              fontSize: "15px",
              cursor: loading ? "not-allowed" : "pointer",
              marginTop: "8px",
            }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            color: "#92978f",
            fontSize: "12px",
            marginTop: "25px",
            marginBottom: 0,
          }}
        >
          DecorDesk · Interior Design Management
        </p>
      </div>
    </main>
  );
}
