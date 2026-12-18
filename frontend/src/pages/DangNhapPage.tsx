import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function DangNhapPage() {
  const navigate = useNavigate();
  const [lang, setLang] = useState<"VN" | "EN">("VN");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenDangNhap: username,
          matKhau: password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          data.message ||
            (lang === "VN"
              ? "Tên đăng nhập hoặc mật khẩu không đúng."
              : "Invalid username or password."),
        );
        return;
      }

      const token =
        data.access_token ||
        data.accessToken ||
        data.token ||
        data.data?.access_token ||
        data.data?.accessToken ||
        data.data?.token;

      const userData = data.user || data.data?.user;

      if (token) {
        localStorage.setItem("topap_token", token);
      }
      if (userData) {
        localStorage.setItem("topap_user", JSON.stringify(userData));
      }

      navigate("/tong-quan");
    } catch {
      setError(
        lang === "VN"
          ? "Không thể kết nối máy chủ backend (http://localhost:3000)."
          : "Cannot connect to backend server (http://localhost:3000).",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #13b5a8 0%, #0d9488 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 880,
          minHeight: 430,
          background: "#ffffff",
          borderRadius: 16,
          overflow: "hidden",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          boxShadow: "0 24px 60px rgba(6, 78, 59, 0.28)",
        }}
      >
        {/* Cột trái: Ảnh chung cư + chữ nổi bật giống video */}
        <div
          style={{
            position: "relative",
            minHeight: 320,
            backgroundImage:
              "linear-gradient(rgba(15, 23, 42, 0.42), rgba(15, 23, 42, 0.52)), url('/img/trangchu.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            color: "#ffffff",
            padding: "36px 32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontSize: 44,
              lineHeight: 1.08,
              fontWeight: 800,
              marginBottom: 14,
              textShadow: "0 2px 12px rgba(0, 0, 0, 0.25)",
              textAlign: "center",
            }}
          >
            <div>TOPAP</div>
            <div>Home.</div>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 13.5,
              lineHeight: 1.55,
              color: "#f1f5f9",
              maxWidth: 310,
            }}
          >
            {lang === "VN"
              ? "Tiên phong trong việc xây dựng môi trường sống xanh và vận hành minh bạch cho mọi cư dân."
              : "Pioneering green living environments and transparent apartment operations."}
          </p>
        </div>

        {/* Cột phải: Form đăng nhập + nút đổi ngôn ngữ VN/EN */}
        <div
          style={{
            padding: "28px 36px 34px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "VN" ? "EN" : "VN"))}
            title="Đổi ngôn ngữ / Switch language"
            style={{
              position: "absolute",
              top: 22,
              right: 28,
              width: 38,
              height: 38,
              borderRadius: "50%",
              border: "none",
              background: "#2563eb",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: 12,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.28)",
            }}
          >
            {lang}
          </button>

          <h1
            style={{
              margin: "0 0 6px",
              fontSize: 28,
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            {lang === "VN" ? "Đăng nhập" : "Sign in"}
          </h1>

          <p
            style={{
              margin: "0 0 22px",
              fontSize: 12.5,
              color: "#64748b",
            }}
          >
            {lang === "VN" ? (
              <>
                Quên mật khẩu?{" "}
                <Link to="/" style={{ color: "#0f9d76", fontWeight: 600 }}>
                  Về trang chủ TOPAP
                </Link>
              </>
            ) : (
              <>
                Need help?{" "}
                <Link to="/" style={{ color: "#0f9d76", fontWeight: 600 }}>
                  Back to TOPAP Home
                </Link>
              </>
            )}
          </p>

          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
            <input
              type="text"
              placeholder={
                lang === "VN"
                  ? "Tên đăng nhập (vd: admin_topap)"
                  : "Username (e.g. admin_topap)"
              }
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "11px 14px",
                borderRadius: 6,
                border: "1px solid #cbd5e1",
                fontSize: 14,
                outline: "none",
              }}
            />

            <input
              type="password"
              placeholder={lang === "VN" ? "Mật khẩu" : "Password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "11px 14px",
                borderRadius: 6,
                border: "1px solid #cbd5e1",
                fontSize: 14,
                outline: "none",
              }}
            />

            {error && (
              <div
                style={{
                  fontSize: 12.5,
                  color: "#dc2626",
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  borderRadius: 6,
                  padding: "8px 12px",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{
                marginTop: 6,
                width: "100%",
                padding: "11px 18px",
                fontSize: 14,
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading
                ? lang === "VN"
                  ? "Đang đăng nhập..."
                  : "Signing in..."
                : lang === "VN"
                  ? "Đăng nhập"
                  : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
