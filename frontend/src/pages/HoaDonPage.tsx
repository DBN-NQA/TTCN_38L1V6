import { useEffect, useState, type SyntheticEvent } from "react";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../layouts/DashboardLayout";
import { getAuthUser } from "../auth/authStorage";
import {
  filterByBuilding,
  useBuildingFilter,
} from "../buildings/useBuildingFilter";

interface InvoiceRow {
  maHoaDon: number;
  maCanHo: number;
  kyThang: string;
  tongTien: number;
  trangThai: string;
}

interface ApartmentOption {
  maCanHo: number;
  maToaNha: number;
  soCanHo: string;
  tang: number | null;
  trangThai: string;
}

interface ResidentOption {
  maCuDan: number;
  hoTen: string;
  hoGiaDinh?: { maCanHo: number };
}
interface InvoiceFeeDetail {
  maChiTiet?: number;
  tenLoaiPhi: string;
  soLuong?: number;
  donGia?: number;
  thanhTien: number;
}

export default function HoaDonPage() {
  const buildingFilter = useBuildingFilter();
  const { buildingId, buildingName } = buildingFilter;

  const user = getAuthUser();
  const isBQL = user?.vaiTro === "BanQuanLy";
  const [allRows, setRows] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [maCanHo, setMaCanHo] = useState("");
  const [apartmentStatus, setApartmentStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [kyThang, setKyThang] = useState("2026-12");
  const [elecOld, setElecOld] = useState("100");
  const [elecNew, setElecNew] = useState("140");
  const [waterOld, setWaterOld] = useState("15");
  const [waterNew, setWaterNew] = useState("25");
  const [apartments, setApartments] = useState<ApartmentOption[]>([]);
  const [residents, setResidents] = useState<ResidentOption[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRow | null>(
    null,
  );
  const [paymentMethod, setPaymentMethod] = useState("Chuyen khoan");
  const [paying, setPaying] = useState(false);
  const [invoiceDetails, setInvoiceDetails] = useState<InvoiceFeeDetail[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleDeleteInvoice(row: InvoiceRow) {
    if (!isBQL) return;
    const ok = window.confirm(
      `Bạn có chắc muốn xóa hóa đơn #${row.maHoaDon} (Kỳ ${row.kyThang}) không?`,
    );
    if (!ok) return;
    setMsg("");
    setIsError(false);
    setDeletingId(row.maHoaDon);
    try {
      await axiosClient.delete(`/billing/invoices/${row.maHoaDon}`);
      if (selectedInvoice?.maHoaDon === row.maHoaDon) {
        setSelectedInvoice(null);
      }
      await loadInvoices();
      setMsg(`Đã xóa hóa đơn #${row.maHoaDon}.`);
    } catch (err: any) {
      setIsError(true);
      setMsg(err?.response?.data?.message || "Không thể xóa hóa đơn.");
    } finally {
      setDeletingId(null);
    }
  }

  async function openPaymentModal(row: InvoiceRow) {
    setIsError(false);
    setPaymentMethod("Chuyen khoan");
    setSelectedInvoice(row);
    setInvoiceDetails([]);
    setLoadingDetails(true);
    try {
      const res = await axiosClient.get(
        `/billing/invoices/${row.maHoaDon}/details`,
      );
      const list = Array.isArray(res.data?.details) ? res.data.details : [];
      setInvoiceDetails(list);
    } catch {
      setInvoiceDetails([]);
    } finally {
      setLoadingDetails(false);
    }
  }
  async function handleConfirmPayment() {
    if (!visibleInvoice) return;
    setMsg("");
    setIsError(false);
    setPaying(true);
    try {
      await axiosClient.post(
        `/billing/invoices/${visibleInvoice.maHoaDon}/receipts`,
        { phuongThuc: paymentMethod },
      );
      setSelectedInvoice(null);
      await loadInvoices();
      setMsg(`Đã ghi nhận thanh toán hóa đơn #${visibleInvoice.maHoaDon}.`);
    } catch (err: any) {
      setIsError(true);
      setMsg(err?.response?.data?.message || "Không thể ghi nhận thanh toán.");
    } finally {
      setPaying(false);
    }
  }

  async function loadInvoices() {
    setLoading(true);
    try {
      const res = await axiosClient
        .get("/billing/invoices")
        .catch(() => ({ data: [] }));
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setRows(list);
    } finally {
      setLoading(false);
    }
  }

  async function loadMeta() {
    const [aptRes, resRes] = await Promise.all([
      axiosClient.get("/residents/apartments").catch(() => null),
      axiosClient.get("/residents").catch(() => ({ data: [] })),
    ]);

    const aptList: ApartmentOption[] = Array.isArray(aptRes?.data)
      ? aptRes!.data
      : aptRes?.data?.data || [];
    const resList: ResidentOption[] = Array.isArray(resRes.data)
      ? resRes.data
      : resRes.data?.data || [];

    setApartments(aptList);
    setApartmentStatus(aptRes ? "ready" : "error");
    setResidents(resList);
  }

  useEffect(() => {
    loadInvoices();
    loadMeta();
  }, []);

  const aptMap = new Map(apartments.map((a) => [a.maCanHo, a]));
  const rows = filterByBuilding(allRows, buildingId, apartments);
  const waiting = loading || (!!buildingId && apartmentStatus === "loading");
  const occupiedApartments = apartments.filter(
    (a) =>
      a.trangThai === "Dang su dung" &&
      (!buildingId || String(a.maToaNha) === buildingId),
  );
  const eligibleApartment = occupiedApartments.find(
    (a) => String(a.maCanHo) === maCanHo,
  );

  const visibleInvoice =
    selectedInvoice && rows.some((r) => r.maHoaDon === selectedInvoice.maHoaDon)
      ? selectedInvoice
      : null;
  useEffect(() => {
    setSelectedInvoice(null);
    setMaCanHo("");
  }, [buildingId]);

  async function handleCreate(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    setIsError(false);
    if (!eligibleApartment) return;
    setSubmitting(true);
    try {
      const id = eligibleApartment.maCanHo;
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
      await loadInvoices();
      setMsg(
        `Đã lập hóa đơn kỳ ${kyThang} cho căn hộ ${eligibleApartment.soCanHo}.`,
      );
    } catch (err: any) {
      setIsError(true);
      setMsg(err?.response?.data?.message || "Không thể lập hóa đơn.");
    } finally {
      setSubmitting(false);
    }
  }

  const isPaid = (status: string) =>
    status === "Da thanh toan" ||
    status === "Đã thanh toán" ||
    status?.toLowerCase() === "paid";

  const paidCount = rows.filter((r) => isPaid(r.trangThai)).length;
  const unpaidCount = rows.length - paidCount;
  const totalRevenue = rows.reduce(
    (sum, r) => sum + Number(r.tongTien || 0),
    0,
  );

  const fieldCardStyle = {
    background: "#f8fafc",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    padding: "8px 12px",
  };

  const fieldLabelStyle = {
    fontSize: 11.5,
    fontWeight: 600,
    color: "#334155",
    marginBottom: 4,
  };

  const fieldInputStyle = {
    width: "100%",
    border: "none",
    background: "transparent",
    fontSize: 13,
    fontWeight: 600,
    color: "#0f172a",
    outline: "none",
    boxSizing: "border-box" as const,
  };

  return (
    <DashboardLayout buildingFilter={buildingFilter}>
      {buildingId && apartmentStatus === "error" && (
        <p role="alert">Không tải được dữ liệu căn hộ</p>
      )}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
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
            Hóa đơn & phí dịch vụ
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
          Kỳ thu hiện tại: {kyThang}
        </div>
      </div>

      {/* 3 thẻ thống kê nhanh */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 14,
          marginBottom: 20,
        }}
      >
        {[
          {
            label: "Đã thanh toán",
            value: String(paidCount),
            color: "#0f766e",
          },
          {
            label: "Chưa thanh toán",
            value: String(unpaidCount),
            color: "#b45309",
          },
          {
            label: "Tổng tiền hóa đơn",
            value: `${totalRevenue.toLocaleString("vi-VN")} đ`,
            color: "#064e3b",
          },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: 10,
              padding: "12px 16px",
              boxShadow: "0 4px 14px rgba(15, 23, 42, 0.04)",
            }}
          >
            <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
              {item.label}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: item.color }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>
      {msg && (
        <div
          style={{
            marginBottom: 16,
            padding: "10px 14px",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            background: isError ? "#fef2f2" : "#ccfbf1",
            color: isError ? "#dc2626" : "#0f766e",
            border: `1px solid ${isError ? "#fecaca" : "#99f6e4"}`,
          }}
        >
          {msg}
        </div>
      )}

      {/* Form lập hóa đơn cho Ban Quản Lý */}
      {isBQL && (
        <form
          onSubmit={handleCreate}
          style={{
            background: "#ffffff",
            border: "1px solid #cbd5e1",
            borderRadius: 10,
            padding: 18,
            marginBottom: 20,
            boxShadow: "0 6px 20px rgba(15, 23, 42, 0.05)",
          }}
        >
          <div
            style={{
              fontSize: 14.5,
              fontWeight: 700,
              color: "#0f172a",
              marginBottom: 12,
            }}
          >
            Lập hóa đơn dịch vụ mới
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 12,
              marginBottom: 14,
            }}
          >
            <div style={fieldCardStyle}>
              <div style={fieldLabelStyle}>Căn hộ đang ở</div>
              <select
                value={maCanHo}
                onChange={(e) => setMaCanHo(e.target.value)}
                required
                style={fieldInputStyle}
              >
                <option value="">
                  {occupiedApartments.length === 0
                    ? "Không có căn hộ đang sử dụng"
                    : "Chọn căn hộ"}
                </option>
                {occupiedApartments.map((apt) => {
                  const resident = residents.find(
                    (r) => r.hoGiaDinh?.maCanHo === apt.maCanHo,
                  );
                  return (
                    <option key={apt.maCanHo} value={String(apt.maCanHo)}>
                      {apt.soCanHo} — {resident ? resident.hoTen : "Đang ở"} (
                      {buildingName(apt.maToaNha)})
                    </option>
                  );
                })}
              </select>
            </div>

            <div style={fieldCardStyle}>
              <div style={fieldLabelStyle}>Kỳ tháng</div>
              <input
                className="input-control"
                value={kyThang}
                onChange={(e) => setKyThang(e.target.value)}
                required
                style={fieldInputStyle}
              />
            </div>

            <div style={fieldCardStyle}>
              <div style={fieldLabelStyle}>Điện cũ</div>
              <input
                type="number"
                className="input-control"
                value={elecOld}
                onChange={(e) => setElecOld(e.target.value)}
                required
                style={fieldInputStyle}
              />
            </div>

            <div style={fieldCardStyle}>
              <div style={fieldLabelStyle}>Điện mới</div>
              <input
                type="number"
                className="input-control"
                value={elecNew}
                onChange={(e) => setElecNew(e.target.value)}
                required
                style={fieldInputStyle}
              />
            </div>

            <div style={fieldCardStyle}>
              <div style={fieldLabelStyle}>Nước cũ</div>
              <input
                type="number"
                className="input-control"
                value={waterOld}
                onChange={(e) => setWaterOld(e.target.value)}
                required
                style={fieldInputStyle}
              />
            </div>

            <div style={fieldCardStyle}>
              <div style={fieldLabelStyle}>Nước mới</div>
              <input
                type="number"
                className="input-control"
                value={waterNew}
                onChange={(e) => setWaterNew(e.target.value)}
                required
                style={fieldInputStyle}
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <button
              type="submit"
              disabled={submitting || !eligibleApartment}
              className="btn-primary"
              style={{
                width: "auto",
                padding: "10px 22px",
                borderRadius: 8,
                border: "none",
                background: "#14b8a6",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: 13.5,
                cursor: submitting ? "not-allowed" : "pointer",
                opacity: submitting ? 0.7 : 1,
                boxShadow: "0 4px 12px rgba(20, 184, 166, 0.25)",
              }}
            >
              {submitting ? "Đang lập .. " : "Lập hóa đơn"}
            </button>
          </div>
        </form>
      )}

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
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 14.5, fontWeight: 700, color: "#0f172a" }}>
            Danh sách hóa đơn
          </span>
          <span style={{ fontSize: 12.5, color: "#64748b" }}>
            {rows.length} hóa đơn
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
                  ID
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Chung cư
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
                  Chi tiết dịch vụ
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
                  Action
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
                    Đang tải danh sách hóa đơn...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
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
                rows.map((r, idx) => {
                  const paid = isPaid(r.trangThai);
                  const apt = aptMap.get(r.maCanHo);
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
                        {apt ? buildingName(apt.maToaNha) : "Chưa xác định tòa"}
                      </td>
                      <td style={{ padding: "12px 16px", color: "#334155" }}>
                        {apt ? apt.soCanHo : `Căn hộ #${r.maCanHo}`}
                      </td>
                      <td style={{ padding: "12px 16px", color: "#475569" }}>
                        Kỳ {r.kyThang} (Điện, Nước, Vệ sinh, VAT)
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
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                          }}
                        >
                          {paid ? (
                            <span
                              className="badge badge-paid"
                              style={{
                                display: "inline-block",
                                padding: "4px 11px",
                                borderRadius: 999,
                                fontSize: 12,
                                fontWeight: 600,
                                background: "#ccfbf1",
                                color: "#0f766e",
                              }}
                            >
                              Đã thanh toán
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn-primary"
                              style={{
                                padding: "6px 12px",
                                fontSize: 12,
                                fontWeight: 600,
                                borderRadius: 6,
                                border: "none",
                                background: "#14b8a6",
                                color: "#ffffff",
                                cursor: "pointer",
                              }}
                              onClick={() => openPaymentModal(r)}
                            >
                              {isBQL ? "Thu tiền" : "Thanh toán"}
                            </button>
                          )}

                          {isBQL && (
                            <button
                              type="button"
                              disabled={deletingId === r.maHoaDon}
                              onClick={() => handleDeleteInvoice(r)}
                              style={{
                                padding: "6px 10px",
                                fontSize: 12,
                                fontWeight: 600,
                                borderRadius: 6,
                                border: "1px solid #fecaca",
                                background: "#fef2f2",
                                color: "#dc2626",
                                cursor:
                                  deletingId === r.maHoaDon
                                    ? "not-allowed"
                                    : "pointer",
                                opacity: deletingId === r.maHoaDon ? 0.6 : 1,
                              }}
                            >
                              {deletingId === r.maHoaDon
                                ? "Đang xóa..."
                                : "Xóa"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal chi tiết hóa đơn & mã QR thanh toán */}
      {visibleInvoice &&
        (() => {
          const apt = aptMap.get(visibleInvoice.maCanHo);
          const resident = residents.find(
            (res) => res.hoGiaDinh?.maCanHo === visibleInvoice.maCanHo,
          );
          const aptCode = apt
            ? apt.soCanHo
            : `Căn hộ #${visibleInvoice.maCanHo}`;
          const buildingLabel = apt
            ? buildingName(apt.maToaNha)
            : "Chưa xác định tòa";
          const amount = Number(visibleInvoice.tongTien || 0);
          const transferNote = `TOPAP HD${visibleInvoice.maHoaDon} ${aptCode} ${visibleInvoice.kyThang}`;

          const bankId = "MB";
          const accountNo = "71066336868";
          const accountName = "BQL CHUNG CU TOPAP";
          const qrUrl = "/img/qr.jpg";

          return (
            <div
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(15, 23, 42, 0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
                zIndex: 60,
              }}
            >
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: 12,
                  padding: 22,
                  width: "100%",
                  maxWidth: 460,
                  maxHeight: "calc(100vh - 32px)",
                  overflowY: "auto",
                  boxShadow: "0 20px 50px rgba(15, 23, 42, 0.25)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 14,
                    paddingBottom: 10,
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  <div>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: 18,
                        fontWeight: 700,
                        color: "#064e3b",
                      }}
                    >
                      Chi tiết hóa đơn #{visibleInvoice.maHoaDon}
                    </h3>
                    <div
                      style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}
                    >
                      Quét mã QR để thanh toán phí dịch vụ
                    </div>
                  </div>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 600,
                      background: "#ccfbf1",
                      color: "#0f766e",
                    }}
                  >
                    Kỳ {visibleInvoice.kyThang}
                  </span>
                </div>

                {/* Thông tin chi tiết hóa đơn */}
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: 10,
                    padding: "12px 14px",
                    marginBottom: 14,
                    fontSize: 13,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span style={{ color: "#64748b" }}>Chung cư / Căn hộ:</span>
                    <strong style={{ color: "#0f172a" }}>
                      {buildingLabel} — {aptCode}
                    </strong>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span style={{ color: "#64748b" }}>Cư dân:</span>
                    <strong style={{ color: "#0f172a" }}>
                      {resident ? resident.hoTen : "Đang cập nhật"}
                    </strong>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span style={{ color: "#64748b" }}>Nội dung CK:</span>
                    <strong style={{ color: "#0f766e" }}>{transferNote}</strong>
                  </div>

                  {/* Danh sách từng khoản phí */}
                  <div
                    style={{
                      paddingTop: 8,
                      marginTop: 4,
                      borderTop: "1px dashed #cbd5e1",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#064e3b",
                        marginBottom: 6,
                      }}
                    >
                      Chi tiết các khoản phí:
                    </div>

                    {loadingDetails ? (
                      <div style={{ fontSize: 12.5, color: "#64748b" }}>
                        Đang tải chi tiết tiền điện, nước, phí dịch vụ...
                      </div>
                    ) : invoiceDetails.length > 0 ? (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 5,
                        }}
                      >
                        {invoiceDetails.map((item, idx) => (
                          <div
                            key={item.maChiTiet ?? idx}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 8,
                              fontSize: 12.5,
                              color: "#334155",
                            }}
                          >
                            <span>
                              • <strong>{item.tenLoaiPhi}</strong>
                              {typeof item.soLuong === "number" &&
                              item.soLuong > 0
                                ? ` (${item.soLuong} × ${Number(item.donGia || 0).toLocaleString("vi-VN")} đ)`
                                : ""}
                            </span>
                            <strong
                              style={{ color: "#0f172a", whiteSpace: "nowrap" }}
                            >
                              {Number(item.thanhTien || 0).toLocaleString(
                                "vi-VN",
                              )}{" "}
                              đ
                            </strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ fontSize: 12.5, color: "#475569" }}>
                        Chưa có dòng chi tiết cho hóa đơn này.
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      paddingTop: 8,
                      marginTop: 4,
                      borderTop: "1px dashed #cbd5e1",
                      fontSize: 14.5,
                    }}
                  >
                    <span style={{ fontWeight: 700, color: "#0f172a" }}>
                      Tổng thanh toán:
                    </span>
                    <strong style={{ color: "#0f766e", fontSize: 16 }}>
                      {amount.toLocaleString("vi-VN")} đ
                    </strong>
                  </div>
                </div>

                {/* Mã QR thanh toán */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    background: "#f0fdfa",
                    border: "1px solid #99f6e4",
                    borderRadius: 10,
                    padding: 12,
                    marginBottom: 14,
                  }}
                >
                  <img
                    src={qrUrl}
                    alt={`QR thanh toán hóa đơn #${visibleInvoice.maHoaDon}`}
                    style={{
                      width: 190,
                      height: 190,
                      objectFit: "contain",
                      borderRadius: 8,
                      background: "#ffffff",
                      padding: 6,
                    }}
                  />
                  <div
                    style={{ fontSize: 11.5, color: "#0f766e", marginTop: 6 }}
                  >
                    TK: {accountNo} ({bankId}) — {accountName}
                  </div>
                </div>

                {/* Phương thức thanh toán */}
                <div style={{ marginBottom: 16 }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#334155",
                      marginBottom: 6,
                    }}
                  >
                    Hình thức ghi nhận thu tiền
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                      background: "#f8fafc",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#0f172a",
                    }}
                  >
                    <option value="Chuyen khoan">Chuyển khoản QR</option>
                    <option value="Tien mat">Tiền mặt</option>
                  </select>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 10,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedInvoice(null)}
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
                    type="button"
                    disabled={paying}
                    onClick={handleConfirmPayment}
                    style={{
                      padding: "8px 16px",
                      borderRadius: 8,
                      border: "none",
                      background: "#14b8a6",
                      color: "#ffffff",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: paying ? "not-allowed" : "pointer",
                      opacity: paying ? 0.7 : 1,
                    }}
                  >
                    {paying ? "Đang xác nhận..." : "Xác nhận đã thanh toán"}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </DashboardLayout>
  );
}
