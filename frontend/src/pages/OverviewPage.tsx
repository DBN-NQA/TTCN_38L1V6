import { useEffect, useState, type SyntheticEvent } from "react";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../layouts/DashboardLayout";
import { getAuthUser } from "../auth/authStorage";
import { useBuildingFilter } from "../buildings/useBuildingFilter";

interface InvoiceRow {
  maHoaDon: number;
  maCanHo: number;
  kyThang: string;
  hanThanhToan: string | null;
  tongTien: number;
  trangThai: string;
}

interface AnnouncementItem {
  id: number;
  title: string;
  content: string;
  date: string;
  tag: string;
}

const STORAGE_KEY = "topap_announcements";

const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 1,
    title: "Thông báo thanh toán phí dịch vụ & tiện ích kỳ 2026-12",
    content:
      "Quý cư dân vui lòng kiểm tra hóa đơn tại mục Hóa đơn & phí và quét mã QR thanh toán trước hạn để tránh gián đoạn tiện ích.",
    date: "08/12/2026",
    tag: "Phí & Hóa đơn",
  },
  {
    id: 2,
    title: "Lịch bảo trì hệ thống cấp nước & PCCC định kỳ",
    content:
      "Ban Quản Lý thực hiện kiểm tra, bảo trì định kỳ các cụm van và báo cháy khu vực hành lang; nước sinh hoạt vẫn duy trì ổn định.",
    date: "05/12/2026",
    tag: "Vận hành",
  },
  {
    id: 3,
    title: "Quy định giữ gìn vệ sinh & an ninh khu vực chung cư TOPAP",
    content:
      "Đề nghị cư dân phân loại rác đúng nơi quy định, quẹt thẻ ra vào thang máy và hầm xe đúng làn để đảm bảo an toàn chung.",
    date: "01/12/2026",
    tag: "Nội quy",
  },
];

export default function OverviewPage() {
  const user = getAuthUser();
  const isBQL = user?.vaiTro === "BanQuanLy";

  const buildingFilter = useBuildingFilter();
  const [allRows, setRows] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // bỏ qua lỗi đọc localStorage
    }
    return DEFAULT_ANNOUNCEMENTS;
  });

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState("Thông báo chung");

  useEffect(() => {
    axiosClient
      .get("/billing/invoices")
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setRows(list);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  function handleAddAnnouncement(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const next: AnnouncementItem[] = [
      {
        id: Date.now(),
        title: title.trim(),
        content: content.trim(),
        date: new Date().toLocaleDateString("vi-VN"),
        tag,
      },
      ...announcements,
    ];
    setAnnouncements(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // bỏ qua lỗi ghi localStorage
    }
    setTitle("");
    setContent("");
  }
  const waiting = loading;
  const totalInvoices = allRows.length;
  const paidCount = allRows.filter(
    (r) =>
      r.trangThai === "Da thanh toan" ||
      r.trangThai === "Đã thanh toán" ||
      r.trangThai?.toLowerCase() === "paid",
  ).length;
  const unpaidCount = totalInvoices - paidCount;
  const totalAmount = allRows.reduce(
    (sum, r) => sum + Number(r.tongTien || 0),
    0,
  );

  const isPaid = (status: string) =>
    status === "Da thanh toan" ||
    status === "Đã thanh toán" ||
    status?.toLowerCase() === "paid";

  const formatStatusLabel = (status: string) => {
    if (isPaid(status)) return "Đã thanh toán";
    if (!status || status === "Chua thanh toan") return "Chưa thanh toán";
    return status;
  };

  return (
    <DashboardLayout buildingFilter={buildingFilter}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <h2
            style={{
              margin: "0 0 4px",
              fontSize: 22,
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            {isBQL ? "Thông tin cơ bản" : "Tổng quan & Thông báo chung cư"}
          </h2>
        </div>

        <div
          style={{
            padding: "6px 12px",
            borderRadius: 999,
            background: "#ccfbf1",
            color: "#0f766e",
            fontSize: 12.5,
            fontWeight: 600,
          }}
        >
          TOPAP · Tất cả chung cư
        </div>
      </div>

      {/* 4 thẻ thống kê nhanh đồng bộ tông xanh ngọc */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 14,
          marginBottom: 22,
        }}
      >
        {[
          {
            label: "Tổng số hóa đơn",
            value: String(totalInvoices),
            accent: "#0f766e",
          },
          {
            label: "Đã thanh toán",
            value: String(paidCount),
            accent: "#0d9488",
          },
          {
            label: "Chưa thanh toán",
            value: String(unpaidCount),
            accent: "#b45309",
          },
          {
            label: "Tổng giá trị hóa đơn",
            value: `${totalAmount.toLocaleString("vi-VN")} đ`,
            accent: "#064e3b",
          },
        ].map((card) => (
          <div
            key={card.label}
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: 10,
              padding: "14px 16px",
              boxShadow: "0 4px 14px rgba(15, 23, 42, 0.04)",
            }}
          >
            <div style={{ fontSize: 12.5, color: "#64748b", marginBottom: 6 }}>
              {card.label}
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: card.accent,
              }}
            >
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Thông báo chung của chung cư */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #cbd5e1",
          borderRadius: 10,
          padding: 18,
          marginBottom: 22,
          boxShadow: "0 6px 20px rgba(15, 23, 42, 0.05)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <span style={{ fontSize: 15, fontWeight: 700, color: "#064e3b" }}>
            Thông báo chung của chung cư
          </span>
          <span style={{ fontSize: 12.5, color: "#64748b" }}>
            {announcements.length} thông báo
          </span>
        </div>

        {isBQL && (
          <form
            onSubmit={handleAddAnnouncement}
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              padding: 12,
              marginBottom: 14,
              display: "grid",
              gridTemplateColumns: "1fr 160px auto",
              gap: 10,
              alignItems: "center",
            }}
          >
            <input
              placeholder="Tiêu đề thông báo mới..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{
                padding: "8px 10px",
                borderRadius: 6,
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                fontSize: 13,
              }}
            />
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              style={{
                padding: "8px 10px",
                borderRadius: 6,
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                fontSize: 13,
              }}
            >
              <option value="Thông báo chung">Thông báo chung</option>
              <option value="Phí & Hóa đơn">Phí & Hóa đơn</option>
              <option value="Vận hành">Vận hành</option>
              <option value="Nội quy">Nội quy</option>
            </select>
            <button
              type="submit"
              style={{
                padding: "8px 14px",
                borderRadius: 6,
                border: "none",
                background: "#14b8a6",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Đăng tin
            </button>
            <input
              placeholder="Nội dung chi tiết thông báo..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              style={{
                gridColumn: "1 / -1",
                padding: "8px 10px",
                borderRadius: 6,
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                fontSize: 13,
              }}
            />
          </form>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {announcements.map((item) => (
            <div
              key={item.id}
              style={{
                background: "#f0fdfa",
                border: "1px solid #99f6e4",
                borderRadius: 8,
                padding: "12px 14px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 4,
                  flexWrap: "wrap",
                }}
              >
                <strong style={{ fontSize: 14, color: "#064e3b" }}>
                  {item.title}
                </strong>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      padding: "2px 9px",
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 600,
                      background: "#ccfbf1",
                      color: "#0f766e",
                    }}
                  >
                    {item.tag}
                  </span>
                  <span style={{ fontSize: 12, color: "#64748b" }}>
                    {item.date}
                  </span>
                </div>
              </div>
              <div style={{ fontSize: 13, color: "#334155", lineHeight: 1.5 }}>
                {item.content}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bảng danh sách hóa đơn */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #cbd5e1",
          borderRadius: 10,
          overflow: "hidden",
          boxShadow: "0 6px 20px rgba(15, 23, 42, 0.05)",
        }}
      >
        <div
          style={{
            padding: "14px 18px",
            borderBottom: "1px solid #e2e8f0",
            background: "#f8fafc",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: 14.5, fontWeight: 700, color: "#0f172a" }}>
            {isBQL ? "Danh sách hóa đơn dịch vụ" : "Hóa đơn của căn hộ"}
          </span>
          <span style={{ fontSize: 12.5, color: "#64748b" }}>
            {allRows.length} bản ghi
          </span>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table
            className="topap-table"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 13.5,
            }}
          >
            <thead>
              <tr
                style={{
                  background: "#f0fdfa",
                  borderBottom: "1px solid #cbd5e1",
                  color: "#064e3b",
                }}
              >
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Mã hóa đơn
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Căn hộ
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Kỳ thu phí
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Hạn thanh toán
                </th>
                <th
                  style={{
                    textAlign: "right",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Tổng tiền
                </th>
                <th
                  style={{
                    textAlign: "center",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Trạng thái
                </th>
              </tr>
            </thead>
            <tbody>
              {waiting ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      height: 120,
                      textAlign: "center",
                      color: "#64748b",
                      padding: 20,
                    }}
                  >
                    Đang tải dữ liệu hóa đơn...
                  </td>
                </tr>
              ) : allRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      height: 120,
                      textAlign: "center",
                      color: "#94a3b8",
                      padding: 20,
                    }}
                  >
                    Chưa có dữ liệu hóa đơn
                  </td>
                </tr>
              ) : (
                allRows.map((r, idx) => {
                  const paid = isPaid(r.trangThai);
                  return (
                    <tr
                      key={r.maHoaDon}
                      style={{
                        borderBottom: "1px solid #e2e8f0",
                        background: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                      }}
                    >
                      <td
                        style={{
                          padding: "12px 16px",
                          fontWeight: 700,
                          color: "#0f766e",
                        }}
                      >
                        #{r.maHoaDon}
                      </td>
                      <td style={{ padding: "12px 16px", fontWeight: 600 }}>
                        Căn hộ {r.maCanHo}
                      </td>
                      <td style={{ padding: "12px 16px", color: "#334155" }}>
                        {r.kyThang}
                      </td>
                      <td style={{ padding: "12px 16px", color: "#475569" }}>
                        {r.hanThanhToan || "—"}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          textAlign: "right",
                          fontWeight: 700,
                          color: "#0f172a",
                        }}
                      >
                        {Number(r.tongTien).toLocaleString("vi-VN")} đ
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "center" }}>
                        <span
                          className={`badge ${paid ? "badge-paid" : "badge-unpaid"}`}
                          style={{
                            display: "inline-block",
                            padding: "4px 11px",
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 600,
                            background: paid ? "#ccfbf1" : "#fef3c7",
                            color: paid ? "#0f766e" : "#b45309",
                          }}
                        >
                          {formatStatusLabel(r.trangThai)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
