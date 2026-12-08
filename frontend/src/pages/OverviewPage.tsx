import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../layouts/DashboardLayout";

interface InvoiceRow {
  maHoaDon: number;
  maCanHo: number;
  kyThang: string;
  hanThanhToan: string | null;
  tongTien: number;
  trangThai: string;
}

export default function OverviewPage() {
  const [rows, setRows] = useState<InvoiceRow[]>([]);

  useEffect(() => {
    axiosClient
      .get("/billing/invoices")
      .then((res) => setRows(res.data || []))
      .catch(() => setRows([]));
  }, []);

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
        Thông tin cơ bản
      </h2>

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
              <th>Mã hóa đơn</th>
              <th>Căn hộ</th>
              <th>Kỳ thu phí</th>
              <th>Hạn thanh toán</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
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
                  <td>#{r.maHoaDon}</td>
                  <td>Căn hộ {r.maCanHo}</td>
                  <td>{r.kyThang}</td>
                  <td>{r.hanThanhToan || "—"}</td>
                  <td>{Number(r.tongTien).toLocaleString("vi-VN")} đ</td>
                  <td>
                    <span
                      className={`badge ${
                        r.trangThai === "Da thanh toan"
                          ? "badge-paid"
                          : "badge-unpaid"
                      }`}
                    >
                      {r.trangThai}
                    </span>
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
