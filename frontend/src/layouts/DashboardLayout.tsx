import {
  useEffect,
  useState,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { getAuthUser } from "../auth/authStorage";
import { type BuildingFilter } from "../buildings/useBuildingFilter";

interface DashboardLayoutProps {
  children: ReactNode;
  buildingFilter: BuildingFilter;
}

export default function DashboardLayout({
  children,
  buildingFilter,
}: DashboardLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getAuthUser();
  const { buildingId, setBuildingId, buildings, status } = buildingFilter;
  const buildingQuery = buildingId
    ? `?${new URLSearchParams({ maToaNha: buildingId })}`
    : "";

  const [openChangePass, setOpenChangePass] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [passError, setPassError] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const isBQL = user?.vaiTro === "BanQuanLy";

  useEffect(() => {
    if (!isBQL && location.pathname.startsWith("/quan-ly-can-ho")) {
      navigate("/tong-quan", { replace: true });
    }
  }, [isBQL, location.pathname, navigate]);

  const isTech = user?.vaiTro === "KyThuatVien";

  useEffect(() => {
    if (isTech && !location.pathname.startsWith("/phan-anh")) {
      navigate("/phan-anh", { replace: true });
    }
  }, [isTech, location.pathname, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("topap_token");
    localStorage.removeItem("topap_user");
    navigate("/login");
  };

  const handleChangePassword = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPassMsg("");
    setPassError(false);

    if (newPassword.length < 6) {
      setPassError(true);
      setPassMsg("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassError(true);
      setPassMsg("Mật khẩu mới không khớp");
      return;
    }

    setSavingPass(true);
    try {
      await axiosClient.post("/auth/change-password", {
        matKhauCu: oldPassword,
        matKhauMoi: newPassword,
      });
      setPassMsg("Đổi mật khẩu thành công");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPassError(true);
      setPassMsg(err?.response?.data?.message || "Không thể đổi mật khẩu");
    } finally {
      setSavingPass(false);
    }
  };

  const navItems = isBQL
    ? [
        { path: "/tong-quan", label: "Tổng quan" },
        { path: "/quan-ly-can-ho", label: "Quản lý căn hộ" },
        { path: "/hoa-don", label: "Hóa đơn & phí" },
        { path: "/tien-ich", label: "Quản lý tiện ích" },
        { path: "/phan-anh", label: "Phản ánh sự cố" },
      ]
    : isTech
      ? [{ path: "/phan-anh", label: "Xử lý sự cố" }]
      : [
          { path: "/tong-quan", label: "Tổng quan & Thông báo" },
          { path: "/tien-ich", label: "Tiện ích" },
          { path: "/hoa-don", label: "Hóa đơn & Thanh toán" },
          { path: "/phan-anh", label: "Phản ánh sự cố" },
        ];
  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#f8fafc" }}>
      <aside
        style={{
          width: 220,
          flexShrink: 0,
          background: "#ffffff",
          borderRight: "1px solid #e2e8f0",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          height: "100vh",
          boxSizing: "border-box",
        }}
      >
        {/* Phần trên của sidebar */}
        <div style={{ padding: "16px 14px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: "#0f766e",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              🏢
            </div>
            <div>
              <div
                style={{ fontSize: 13.5, fontWeight: 700, color: "#0f172a" }}
              >
                Quản lý chung cư
              </div>
              <div style={{ fontSize: 11, color: "#64748b" }}>
                Quản lý & thanh toán
              </div>
            </div>
          </div>

          <select
            aria-label="Chọn chung cư"
            value={buildingId}
            onChange={(e) => setBuildingId(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 12.5,
              background: "#ffffff",
              marginBottom: 16,
            }}
          >
            <option value="">Tất cả chung cư</option>
            {buildingId &&
              !buildings.some((b) => String(b.maToaNha) === buildingId) && (
                <option value={buildingId}>Mã tòa: {buildingId}</option>
              )}
            {buildings.map((b) => (
              <option key={b.maToaNha} value={String(b.maToaNha)}>
                {b.tenToaNha}
              </option>
            ))}
          </select>
          {status === "loading" && (
            <p role="status">Đang tải danh sách chung cư...</p>
          )}
          {status === "error" && (
            <p role="alert">
              Không tải được danh sách chung cư. Hãy kiểm tra backend rồi tải
              lại trang.
            </p>
          )}
          {status === "ready" && buildings.length === 0 && (
            <p role="status">Chưa có chung cư trong hệ thống.</p>
          )}
          {status === "ready" &&
            buildingId &&
            !buildings.some((b) => String(b.maToaNha) === buildingId) && (
              <p role="alert">
                Mã tòa trong đường dẫn không còn hợp lệ. Hãy chọn lại chung cư.
              </p>
            )}

          <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path + buildingQuery}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 8,
                    textDecoration: "none",
                    fontSize: 13,
                    fontWeight: active ? 700 : 500,
                    background: active ? "#ccfbf1" : "transparent",
                    color: active ? "#0f766e" : "#334155",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Phần chân sidebar: Tài khoản + Đăng xuất + Đổi mật khẩu */}
        <div
          style={{
            padding: "14px",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "#ccfbf1",
                color: "#0f766e",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              👤
            </div>
            <div>
              <div
                style={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a" }}
              >
                {user?.tenDangNhap || "admin_topap"}
              </div>
              <div style={{ fontSize: 11, color: "#64748b" }}>
                {isBQL
                  ? "Tài khoản quản trị"
                  : isTech
                    ? "Tài khoản kỹ thuật viên"
                    : user?.vaiTro === "CuDan"
                      ? "Tài khoản cư dân"
                      : "Tài khoản"}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              marginTop: 4,
              padding: "4px 0",
              border: "none",
              background: "transparent",
              color: "#dc2626",
              fontSize: 12.5,
              fontWeight: 600,
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            Đăng xuất
          </button>

          <button
            type="button"
            onClick={() => {
              setPassMsg("");
              setPassError(false);
              setOpenChangePass(true);
            }}
            style={{
              padding: "4px 0",
              border: "none",
              background: "transparent",
              color: "#0f766e",
              fontSize: 12.5,
              fontWeight: 600,
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            Đổi mật khẩu
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: "24px 28px", minWidth: 0 }}>
        {children}
      </main>

      {/* Modal Đổi mật khẩu */}
      {openChangePass && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 50,
          }}
        >
          <form
            onSubmit={handleChangePassword}
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: 12,
              padding: 24,
              width: "100%",
              maxWidth: 400,
              boxShadow: "0 20px 45px rgba(15, 23, 42, 0.2)",
            }}
          >
            <h3
              style={{
                margin: "0 0 14px",
                fontSize: 18,
                fontWeight: 700,
                color: "#064e3b",
              }}
            >
              Đổi mật khẩu
            </h3>

            {passMsg && (
              <div
                style={{
                  marginBottom: 14,
                  padding: "8px 12px",
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 500,
                  background: passError ? "#fef2f2" : "#ccfbf1",
                  color: passError ? "#dc2626" : "#0f766e",
                  border: `1px solid ${passError ? "#fecaca" : "#99f6e4"}`,
                }}
              >
                {passMsg}
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#334155",
                  marginBottom: 6,
                }}
              >
                Mật khẩu hiện tại
              </label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  background: "#f8fafc",
                  fontSize: 13,
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#334155",
                  marginBottom: 6,
                }}
              >
                Mật khẩu mới
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  background: "#f8fafc",
                  fontSize: 13,
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#334155",
                  marginBottom: 6,
                }}
              >
                Nhập lại mật khẩu mới
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  background: "#f8fafc",
                  fontSize: 13,
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}
            >
              <button
                type="button"
                onClick={() => setOpenChangePass(false)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#334155",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={savingPass}
                style={{
                  padding: "8px 16px",
                  borderRadius: 8,
                  border: "none",
                  background: "#14b8a6",
                  color: "#ffffff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: savingPass ? "not-allowed" : "pointer",
                  opacity: savingPass ? 0.7 : 1,
                }}
              >
                {savingPass ? "Đang lưu..." : "Cập nhật"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
