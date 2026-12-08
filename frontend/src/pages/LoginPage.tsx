import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { saveAuth } from "../auth/authStorage";

export default function LoginPage() {
  const navigate = useNavigate();
  const [tenDangNhap, setTenDangNhap] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axiosClient.post("/auth/login", {
        tenDangNhap,
        matKhau,
      });
      saveAuth(res.data.accessToken, res.data.user);
      navigate("/tong-quan");
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 960,
          background: "#e5e5e5",
          display: "grid",
          gridTemplateColumns: "42% 58%",
          minHeight: 420,
        }}
      >
        <div
          style={{
            background: "#bebebe",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#7a7a7a",
            fontSize: 14,
            padding: 20,
          }}
        >
          TOPAP HOME
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: "44px 48px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <h2
            style={{
              margin: "0 0 8px",
              fontSize: 28,
              fontWeight: 700,
              color: "#262626",
            }}
          >
            ĐĂNG NHẬP
          </h2>

          <div style={{ marginBottom: 24 }}>
            <button
              type="button"
              onClick={() =>
                alert(
                  "Vui lòng liên hệ Ban Quản Lý chung cư để được cấp lại mật khẩu.",
                )
              }
              style={{
                background: "none",
                border: "none",
                padding: 0,
                color: "#3b82f6",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Quên mật khẩu ?
            </button>
          </div>

          {error && (
            <div
              style={{
                background: "#fee2e2",
                color: "#991b1b",
                padding: "8px 12px",
                borderRadius: 4,
                fontSize: 13,
                marginBottom: 14,
                maxWidth: 360,
              }}
            >
              {error}
            </div>
          )}

          <div style={{ marginBottom: 14, maxWidth: 360 }}>
            <input
              type="text"
              placeholder="Mã căn hộ hoặc email"
              value={tenDangNhap}
              onChange={(e) => setTenDangNhap(e.target.value)}
              required
              style={{
                width: "100%",
                height: 44,
                background: "#bdbdbd",
                border: "1px solid #333333",
                color: "#111111",
                textAlign: "center",
                fontSize: 13,
                padding: "0 12px",
              }}
            />
          </div>

          <div
            style={{ marginBottom: 24, maxWidth: 360, position: "relative" }}
          >
            <input
              type={showPass ? "text" : "password"}
              placeholder="Mật khẩu"
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              required
              style={{
                width: "100%",
                height: 44,
                background: "#bdbdbd",
                border: "1px solid #333333",
                color: "#111111",
                textAlign: "center",
                fontSize: 13,
                padding: "0 40px 0 12px",
              }}
            />
            <button
              type="button"
              onClick={() => setShowPass((prev) => !prev)}
              title={showPass ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              style={{
                position: "absolute",
                right: 10,
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 15,
                color: "#222222",
              }}
            >
              {showPass ? "🙈" : "👁"}
            </button>
          </div>

          <div
            style={{ maxWidth: 360, display: "flex", justifyContent: "center" }}
          >
            <button
              type="submit"
              disabled={loading}
              style={{
                width: 160,
                height: 36,
                background: "#4676e5",
                color: "#111111",
                border: "1px solid #222222",
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {loading ? "Đang xử lý..." : "ĐĂNG NHẬP"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
