import { ReactNode, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { clearAuth, getAuthUser } from "../auth/authStorage";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const user = getAuthUser();
  const [selectedBuilding, setSelectedBuilding] = useState("");

  const menu = [
    { label: "Tổng quan", to: "/tong-quan" },
    { label: "Quản lý căn hộ", to: "/quan-ly-can-ho" },
    { label: "Hóa đơn & phí", to: "/hoa-don" },
  ];

  function handleLogout() {
    clearAuth();
    navigate("/login");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <aside
        style={{
          width: 225,
          background: "#ffffff",
          borderRight: "1px solid #e5e7eb",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ padding: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 6,
                background: "#525252",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              🏢
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>
                Quản lý chung cư
              </div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>
                Quản lý & thanh toán
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 18 }}>
            <select
              value={selectedBuilding}
              onChange={(e) => setSelectedBuilding(e.target.value)}
              style={{
                width: "100%",
                height: 38,
                borderRadius: 8,
                border: "1px solid #d1d5db",
                padding: "0 10px",
                fontSize: 13,
                color: "#4b5563",
                background: "#ffffff",
              }}
            >
              <option value="">Chọn chung cư</option>
              <option value="TOPAP ELITE">TOPAP ELITE</option>
              <option value="TOPAP CITY">TOPAP CITY</option>
              <option value="TOPAP DRAGON">TOPAP DRAGON</option>
            </select>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {menu.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                style={({ isActive }) => ({
                  padding: "10px 12px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 400,
                  background: isActive ? "#eef4ff" : "transparent",
                  color: isActive ? "#2563eb" : "#4b5563",
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div style={{ borderTop: "1px solid #e5e7eb", padding: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 8,
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                border: "1px solid #d1d5db",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                color: "#4b5563",
              }}
            >
              👤
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#111827" }}>
                {user?.tenDangNhap || "Ban quản lý"}
              </div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>
                {user?.vaiTro === "CuDan"
                  ? "Tài khoản cư dân"
                  : "Tài khoản quản trị"}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              background: "none",
              border: "none",
              padding: "4px 0",
              textAlign: "left",
              fontSize: 11,
              color: "#dc2626",
              cursor: "pointer",
            }}
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: "24px 28px" }}>{children}</main>
    </div>
  );
}
