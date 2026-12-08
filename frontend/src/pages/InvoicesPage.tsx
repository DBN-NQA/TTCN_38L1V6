import { useEffect, useState, FormEvent } from "react";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../layouts/DashboardLayout";
import { getAuthUser } from "../auth/authStorage";

interface InvoiceRow {
  maHoaDon: number;
  maCanHo: number;
  kyThang: string;
  tongTien: number;
  trangThai: string;
}

export default function InvoicesPage() {
  const user = getAuthUser();
  const isBQL = user?.vaiTro === "BanQuanLy";
  const [rows, setRows] = useState<InvoiceRow[]>([]);
  const [maCanHo, setMaCanHo] = useState("1");
  const [kyThang, setKyThang] = useState("2026-12");
  const [elecOld, setElecOld] = useState("100");
  const [elecNew, setElecNew] = useState("140");
  const [waterOld, setWaterOld] = useState("15");
  const [waterNew, setWaterNew] = useState("25");
  const [message, setMessage] = useState("");

  async function loadInvoices() {
    const res = await axiosClient
      .get("/billing/invoices")
      .catch(() => ({ data: [] }));
    setRows(res.data || []);
  }

  useEffect(() => {
    loadInvoices();
  }, []);

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    try {
      const id = Number(maCanHo);
      await axiosClient.post("/billing/electricity", {
        maCanHo: id,
        kyThang,
        chiSoCu: Number(elecOld),
        chiSoMoi: Number(elecNew),
      });
      await axiosClient.post("/billing/water", {
        maCanHo: id,
        kyThang,
        chiSoCu: Number(waterOld),
        chiSoMoi: Number(waterNew),
      });
      await axiosClient.post("/billing/invoices/generate", {
        maCanHo: id,
        kyThang,
      });
      setMessage(`Đã lập hóa đơn kỳ ${kyThang} cho căn hộ #${id}.`);
      loadInvoices();
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Lỗi khi lập hóa đơn.");
    }
  }

  async function handlePay(id: number) {
    try {
      await axiosClient.post(`/billing/invoices/${id}/receipts`, {
        phuongThuc: "Chuyen khoan",
      });
      setMessage(`Đã thu tiền hóa đơn #${id}.`);
      loadInvoices();
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Không thể thu tiền.");
    }
  }

  return (
    <DashboardLayout>
      <h2
        style={{
          margin: "0 0 20px",
          fontSize: 22,
          fontWeight: 500,
          color: "#262626",
        }}
      >
        Hóa đơn & phí dịch vụ
      </h2>

      {message && (
        <div
          style={{
            background: "#eef4ff",
            color: "#1d4ed8",
            padding: "10px 14px",
            borderRadius: 8,
            marginBottom: 14,
            fontSize: 13,
          }}
        >
          {message}
        </div>
      )}

      {isBQL && (
        <form
          onSubmit={handleGenerate}
          style={{
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: 10,
            padding: 14,
            marginBottom: 18,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
            gap: 10,
            alignItems: "end",
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>
              Mã căn hộ
            </div>
            <input
              type="number"
              className="input-control"
              value={maCanHo}
              onChange={(e) => setMaCanHo(e.target.value)}
              required
            />
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>
              Kỳ tháng
            </div>
            <input
              className="input-control"
              value={kyThang}
              onChange={(e) => setKyThang(e.target.value)}
              required
            />
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>
              Điện cũ
            </div>
            <input
              type="number"
              className="input-control"
              value={elecOld}
              onChange={(e) => setElecOld(e.target.value)}
              required
            />
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>
              Điện mới
            </div>
            <input
              type="number"
              className="input-control"
              value={elecNew}
              onChange={(e) => setElecNew(e.target.value)}
              required
            />
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>
              Nước cũ
            </div>
            <input
              type="number"
              className="input-control"
              value={waterOld}
              onChange={(e) => setWaterOld(e.target.value)}
              required
            />
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>
              Nước mới
            </div>
            <input
              type="number"
              className="input-control"
              value={waterNew}
              onChange={(e) => setWaterNew(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary">
            Lập hóa đơn
          </button>
        </form>
      )}

      <div
        style={{
          background: "#ffffff",
          border: "1px solid #d1d5db",
          minHeight: 160,
          overflowX: "auto",
        }}
      >
        <table className="topap-table">
          <thead>
            <tr>
              <th>id</th>
              <th>Chung cư</th>
              <th>Tiền thuê</th>
              <th>Chi tiết dịch vụ</th>
              <th>Tổng tiền</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ height: 110, color: "#9ca3af" }}>
                  Chưa có dữ liệu hóa đơn
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.maHoaDon}>
                  <td>{r.maHoaDon}</td>
                  <td>TOPAP ELITE</td>
                  <td>Căn hộ #{r.maCanHo}</td>
                  <td>Kỳ {r.kyThang} (Điện, Nước, Vệ sinh, VAT)</td>
                  <td>{Number(r.tongTien).toLocaleString("vi-VN")} đ</td>
                  <td>
                    {r.trangThai === "Da thanh toan" ? (
                      <span className="badge badge-paid">Đã thanh toán</span>
                    ) : isBQL ? (
                      <button
                        className="btn-primary"
                        style={{ padding: "5px 10px", fontSize: 12 }}
                        onClick={() => handlePay(r.maHoaDon)}
                      >
                        Thu tiền
                      </button>
                    ) : (
                      <span className="badge badge-unpaid">
                        Chưa thanh toán
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
