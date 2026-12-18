import { useEffect, useState, type SyntheticEvent } from "react";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../layouts/DashboardLayout";
import { getAuthUser } from "../auth/authStorage";
import { useBuildingFilter } from "../buildings/useBuildingFilter";

interface ResidentAmenity {
  maTienIch: number;
  tenTienIch: string;
  moTa: string | null;
  phiThang: number;
  daDangKy: boolean;
}

interface ManagerAmenity {
  maTienIch: number;
  tenTienIch: string;
  moTa: string | null;
  trangThai: string;
  phiThang: number;
  soHo: number;
}

const formatMoney = (n: number) => `${n.toLocaleString("vi-VN")} đ`;

const inputStyle = {
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  fontSize: 13,
  background: "#ffffff",
} as const;

const primaryBtn = {
  padding: "8px 14px",
  borderRadius: 8,
  border: "none",
  background: "#0f766e",
  color: "#ffffff",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
} as const;

const lightBtn = {
  padding: "6px 12px",
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#0f172a",
  fontSize: 12.5,
  cursor: "pointer",
} as const;

function ResidentView() {
  const [items, setItems] = useState<ResidentAmenity[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await axiosClient.get("/amenities");
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      setIsError(true);
      setMsg(
        err?.response?.data?.message || "Không tải được danh sách tiện ích.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggle(item: ResidentAmenity) {
    setBusyId(item.maTienIch);
    setMsg("");
    setIsError(false);
    try {
      if (item.daDangKy) {
        await axiosClient.post(`/amenities/${item.maTienIch}/cancel`);
        setMsg(
          `Đã hủy ${item.tenTienIch}. Hộ bạn vẫn bị tính phí tháng này, từ tháng sau thì thôi.`,
        );
      } else {
        await axiosClient.post(`/amenities/${item.maTienIch}/register`);
        setMsg(`Đã đăng ký ${item.tenTienIch}. Phí sẽ được cộng vào hóa đơn.`);
      }
      await load();
    } catch (err: any) {
      setIsError(true);
      setMsg(err?.response?.data?.message || "Thao tác không thành công.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ margin: "0 0 4px", color: "#0f172a" }}>
        Tiện ích của chung cư
      </h2>
      <p style={{ margin: "0 0 16px", color: "#64748b", fontSize: 13 }}>
        Đăng ký tính cho cả hộ gia đình. Phí được cộng vào hóa đơn hằng tháng.
      </p>

      {msg && (
        <div
          style={{
            marginBottom: 14,
            padding: "10px 12px",
            borderRadius: 8,
            fontSize: 13,
            background: isError ? "#fef2f2" : "#f0fdf4",
            color: isError ? "#b91c1c" : "#15803d",
          }}
        >
          {msg}
        </div>
      )}

      {loading ? (
        <div style={{ color: "#64748b" }}>Đang tải...</div>
      ) : items.length === 0 ? (
        <div style={{ color: "#64748b" }}>Hiện chưa có tiện ích nào.</div>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {items.map((t) => (
            <div
              key={t.maTienIch}
              style={{
                width: 260,
                padding: 16,
                borderRadius: 12,
                background: "#ffffff",
                border: "1px solid #e2e8f0",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>
                {t.tenTienIch}
              </div>
              {t.moTa && (
                <div style={{ fontSize: 12.5, color: "#64748b", marginTop: 4 }}>
                  {t.moTa}
                </div>
              )}
              <div
                style={{ margin: "10px 0", fontWeight: 600, color: "#0f766e" }}
              >
                {formatMoney(t.phiThang)} / tháng
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  marginBottom: 10,
                  color: t.daDangKy ? "#15803d" : "#64748b",
                }}
              >
                {t.daDangKy ? "✔ Hộ bạn đang dùng" : "Chưa đăng ký"}
              </div>
              <button
                disabled={busyId === t.maTienIch}
                onClick={() => toggle(t)}
                style={t.daDangKy ? lightBtn : primaryBtn}
              >
                {busyId === t.maTienIch
                  ? "Đang xử lý..."
                  : t.daDangKy
                    ? "Hủy đăng ký"
                    : "Đăng ký"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ManagerView() {
  const [items, setItems] = useState<ManagerAmenity[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [ten, setTen] = useState("");
  const [moTa, setMoTa] = useState("");
  const [phi, setPhi] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await axiosClient.get("/amenities/manage");
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      setIsError(true);
      setMsg(
        err?.response?.data?.message || "Không tải được danh sách tiện ích.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTen("");
    setMoTa("");
    setPhi("");
  }

  function startEdit(t: ManagerAmenity) {
    setEditingId(t.maTienIch);
    setTen(t.tenTienIch);
    setMoTa(t.moTa || "");
    setPhi(String(t.phiThang));
    setMsg("");
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    setIsError(false);
    const phiThang = Number(phi);
    if (!ten.trim() || phi === "" || Number.isNaN(phiThang) || phiThang < 0) {
      setIsError(true);
      setMsg("Vui lòng nhập tên tiện ích và phí hợp lệ.");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await axiosClient.patch(`/amenities/${editingId}`, {
          tenTienIch: ten.trim(),
          moTa,
          phiThang,
        });
        setMsg(
          "Đã cập nhật tiện ích. Giá mới áp dụng cho hóa đơn lập sau này.",
        );
      } else {
        await axiosClient.post("/amenities", {
          tenTienIch: ten.trim(),
          moTa,
          phiThang,
        });
        setMsg("Đã thêm tiện ích mới.");
      }
      resetForm();
      await load();
    } catch (err: any) {
      setIsError(true);
      setMsg(err?.response?.data?.message || "Không thể lưu tiện ích.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(t: ManagerAmenity) {
    setMsg("");
    setIsError(false);
    try {
      await axiosClient.patch(`/amenities/${t.maTienIch}`, {
        trangThai: t.trangThai === "Hoat dong" ? "Tam ngung" : "Hoat dong",
      });
      await load();
    } catch (err: any) {
      setIsError(true);
      setMsg(err?.response?.data?.message || "Không thể đổi trạng thái.");
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ margin: "0 0 16px", color: "#0f172a" }}>Quản lý tiện ích</h2>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          alignItems: "center",
          padding: 14,
          marginBottom: 16,
          borderRadius: 12,
          background: "#ffffff",
          border: "1px solid #e2e8f0",
        }}
      >
        <input
          style={{ ...inputStyle, width: 180 }}
          placeholder="Tên tiện ích"
          value={ten}
          onChange={(e) => setTen(e.target.value)}
        />
        <input
          style={{ ...inputStyle, width: 240 }}
          placeholder="Mô tả (không bắt buộc)"
          value={moTa}
          onChange={(e) => setMoTa(e.target.value)}
        />
        <input
          style={{ ...inputStyle, width: 140 }}
          type="number"
          min={0}
          placeholder="Phí / tháng"
          value={phi}
          onChange={(e) => setPhi(e.target.value)}
        />
        <button type="submit" disabled={saving} style={primaryBtn}>
          {saving
            ? "Đang lưu..."
            : editingId
              ? "Lưu thay đổi"
              : "+ Thêm tiện ích"}
        </button>
        {editingId && (
          <button type="button" style={lightBtn} onClick={resetForm}>
            Hủy sửa
          </button>
        )}
      </form>

      {msg && (
        <div
          style={{
            marginBottom: 14,
            padding: "10px 12px",
            borderRadius: 8,
            fontSize: 13,
            background: isError ? "#fef2f2" : "#f0fdf4",
            color: isError ? "#b91c1c" : "#15803d",
          }}
        >
          {msg}
        </div>
      )}

      {loading ? (
        <div style={{ color: "#64748b" }}>Đang tải...</div>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            fontSize: 13,
          }}
        >
          <thead>
            <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
              <th style={{ padding: 10 }}>Tên tiện ích</th>
              <th style={{ padding: 10 }}>Phí / tháng</th>
              <th style={{ padding: 10 }}>Trạng thái</th>
              <th style={{ padding: 10 }}>Số hộ đăng ký</th>
              <th style={{ padding: 10 }}></th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: 14, color: "#64748b" }}>
                  Chưa có tiện ích nào.
                </td>
              </tr>
            )}
            {items.map((t) => (
              <tr key={t.maTienIch} style={{ borderTop: "1px solid #e2e8f0" }}>
                <td style={{ padding: 10 }}>{t.tenTienIch}</td>
                <td style={{ padding: 10 }}>{formatMoney(t.phiThang)}</td>
                <td style={{ padding: 10 }}>
                  {t.trangThai === "Hoat dong" ? "Hoạt động" : "Tạm ngừng"}
                </td>
                <td style={{ padding: 10 }}>{t.soHo}</td>
                <td style={{ padding: 10, display: "flex", gap: 8 }}>
                  <button style={lightBtn} onClick={() => startEdit(t)}>
                    Sửa
                  </button>
                  <button style={lightBtn} onClick={() => toggleStatus(t)}>
                    {t.trangThai === "Hoat dong" ? "Tạm ngừng" : "Kích hoạt"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default function TienIchPage() {
  const user = getAuthUser();
  const isBQL = user?.vaiTro === "BanQuanLy";
  const buildingFilter = useBuildingFilter();
  return (
    <DashboardLayout buildingFilter={buildingFilter}>
      {isBQL ? <ManagerView /> : <ResidentView />}
    </DashboardLayout>
  );
}
