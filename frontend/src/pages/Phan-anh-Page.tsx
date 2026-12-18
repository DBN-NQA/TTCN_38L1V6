import { useEffect, useState, type SyntheticEvent } from "react";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../layouts/DashboardLayout";
import { getAuthUser } from "../auth/authStorage";
import {
  filterByBuilding,
  useBuildingApartments,
  useBuildingFilter,
} from "../buildings/useBuildingFilter";

interface IncidentRow {
  maPhanAnh: number;
  maCanHo: number | null;
  maCuDan: number | null;
  tieuDe: string;
  loaiSuCo: string;
  moTa: string;
  trangThai: string;
  phanHoiBQL: string | null;
  ngayTao?: string;
  images?: number[];
}

function IncidentPhoto({ id }: { id: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let url = "";
    axiosClient
      .get(`/residents/incidents/photos/${id}`, { responseType: "blob" })
      .then((res) => {
        url = URL.createObjectURL(res.data);
        setSrc(url);
      })
      .catch(() => setSrc(""));
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);
  if (!src) return null;
  return (
    <a href={src} target="_blank" rel="noreferrer">
      <img
        src={src}
        alt="Ảnh sự cố"
        style={{
          width: 64,
          height: 64,
          objectFit: "cover",
          borderRadius: 6,
          border: "1px solid #cbd5e1",
        }}
      />
    </a>
  );
}

export default function PhanAnhPage() {
  const user = getAuthUser();
  const isBQL = user?.vaiTro === "BanQuanLy";
  const isTech = user?.vaiTro === "KyThuatVien";

  //Form chọn chung cư :
  const buildingFilter = useBuildingFilter();
  const { buildingId } = buildingFilter;
  const { apartments, apartmentStatus } = useBuildingApartments();

  const [allItems, setItems] = useState<IncidentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");

  // Form gửi phản ánh (cư dân / BQL đều có thể gửi)
  const [files, setFiles] = useState<File[]>([]);
  const [fileKey, setFileKey] = useState(0);
  const [tieuDe, setTieuDe] = useState("");
  const [loaiSuCo, setLoaiSuCo] = useState("Dien / Nuoc");
  const [moTa, setMoTa] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Form xử lý phản ánh của BQL
  const [selected, setSelected] = useState<IncidentRow | null>(null);
  const [trangThai, setTrangThai] = useState("DangXuLy");
  const [phanHoiBQL, setPhanHoiBQL] = useState("");
  const [saving, setSaving] = useState(false);

  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  async function loadIncidents() {
    setLoading(true);
    try {
      const res = await axiosClient
        .get("/residents/incidents")
        .catch(() => ({ data: [] }));
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setItems(list);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadIncidents();
  }, []);

  useEffect(() => {
    setSelected(null);
  }, [buildingId]);

  async function handleCreate(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    setIsError(false);
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append("tieuDe", tieuDe);
      form.append("loaiSuCo", loaiSuCo);
      form.append("moTa", moTa);
      files.forEach((f) => form.append("images", f));
      await axiosClient.post("/residents/incidents", form);
      setFiles([]);
      setFileKey((k) => k + 1);
      setTieuDe("");
      setMoTa("");
      setMsg("Đã gửi phản ánh sự cố đến Ban Quản Lý.");
      await loadIncidents();
    } catch (err: any) {
      setIsError(true);
      setMsg(err?.response?.data?.message || "Không thể gửi phản ánh.");
    } finally {
      setSubmitting(false);
    }
  }

  function openHandleModal(row: IncidentRow) {
    setSelected(row);
    setTrangThai(row.trangThai || "DangXuLy");
    setPhanHoiBQL(row.phanHoiBQL || "");
    setMsg("");
    setIsError(false);
  }

  async function handleSaveProcess(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setMsg("");
    setIsError(false);
    try {
      await axiosClient.patch(`/residents/incidents/${selected.maPhanAnh}`, {
        trangThai,
        phanHoiBQL,
      });
      setSelected(null);
      setMsg(`Đã cập nhật xử lý phản ánh #${selected.maPhanAnh}.`);
      await loadIncidents();
    } catch (err: any) {
      setIsError(true);
      setMsg(err?.response?.data?.message || "Không thể cập nhật phản ánh.");
    } finally {
      setSaving(false);
    }
  }

  const formatStatus = (st: string) => {
    if (st === "DaXuLy") return "Đã xử lý";
    if (st === "DangXuLy") return "Đang xử lý";
    return "Chờ xử lý";
  };

  const statusBadgeStyle = (st: string) => {
    if (st === "DaXuLy") {
      return { background: "#ccfbf1", color: "#0f766e" };
    }
    if (st === "DangXuLy") {
      return { background: "#fef3c7", color: "#b45309" };
    }
    return { background: "#f1f5f9", color: "#334155" };
  };

  const items = filterByBuilding(allItems, buildingId, apartments);
  const aptMap = new Map(apartments.map((a) => [a.maCanHo, a]));
  const waiting = loading || (!!buildingId && apartmentStatus === "loading");
  const filtered = items.filter(
    (x) => !filterStatus || x.trangThai === filterStatus,
  );

  const pendingCount = items.filter((x) => x.trangThai === "ChoXuLy").length;
  const processingCount = items.filter(
    (x) => x.trangThai === "DangXuLy",
  ).length;

  const inputStyle = {
    width: "100%",
    padding: "9px 12px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    background: "#f8fafc",
    fontSize: 13,
    boxSizing: "border-box" as const,
  };

  return (
    <DashboardLayout buildingFilter={buildingFilter}>
      {buildingId && apartmentStatus === "error" && (
        <p role="alert"> KHông tải được dữ liệu căn hộ để lọc theo tòa</p>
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
        <h2
          style={{
            margin: 0,
            fontSize: 22,
            fontWeight: 700,
            color: "#0f172a",
          }}
        >
          {isBQL || isTech ? "Danh sách phản ánh" : "Phản ánh của tôi"}{" "}
        </h2>
      </div>

      {/*  ĐÃ XỬ LÝ - CHỜ XỬ LÝ - ĐANG XỬ LÝ  */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 14,
          marginBottom: 20,
        }}
      >
        {[
          { label: "Chờ xử lý", value: String(pendingCount), color: "#334155" },
          {
            label: "Đang xử lý",
            value: String(processingCount),
            color: "#b45309",
          },
        ].map((c) => (
          <div
            key={c.label}
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: 10,
              padding: "12px 16px",
              boxShadow: "0 4px 14px rgba(15, 23, 42, 0.04)",
            }}
          >
            <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
              {c.label}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: c.color }}>
              {c.value}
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

      {/* Form gửi phản ánh */}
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
          Gửi phản ánh sự cố mới
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 220px",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <input
            id="incident-title"
            name="tieuDe"
            placeholder="Tiêu đề sự cố (VD: Rò rỉ nước hành lang tầng 3, Thẻ thang máy lỗi...)"
            value={tieuDe}
            onChange={(e) => setTieuDe(e.target.value)}
            required
            style={inputStyle}
          />
          <select
            id="incident-type"
            name="loaiSuCo"
            value={loaiSuCo}
            onChange={(e) => setLoaiSuCo(e.target.value)}
            style={inputStyle}
          >
            <option value="Dien / Nuoc">Điện / Nước</option>
            <option value="Thang may / Ha tang">Thang máy / Hạ tầng</option>
            <option value="An ninh / Ve sinh">An ninh / Vệ sinh</option>
            <option value="Khac">Khác</option>
          </select>
        </div>

        <textarea
          id="incident-desc"
          name="moTa"
          rows={3}
          placeholder="Mô tả chi tiết vị trí, thời điểm xảy ra sự cố..."
          value={moTa}
          onChange={(e) => setMoTa(e.target.value)}
          required
          style={{ ...inputStyle, marginBottom: 12, resize: "vertical" }}
        />
        <input
          key={fileKey}
          type="file"
          accept="image/*"
          multiple
          style={{ ...inputStyle, marginBottom: 12 }}
          onChange={(e) => {
            const list = Array.from(e.target.files ?? []);
            if (list.length > 3 || list.some((f) => f.size > 5 * 1024 * 1024)) {
              setIsError(true);
              setMsg("Tối đa 3 ảnh, mỗi ảnh không quá 5MB");
              setFiles([]);
              e.target.value = "";
              return;
            }
            setMsg("");
            setFiles(list);
          }}
        />

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: "9px 18px",
              borderRadius: 8,
              border: "none",
              background: "#14b8a6",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: 13,
              cursor: submitting ? "not-allowed" : "pointer",
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? "Đang gửi..." : "Gửi phản ánh"}
          </button>
        </div>
      </form>

      {/* Danh sách phản ánh */}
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
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 14.5, fontWeight: 700, color: "#0f172a" }}>
            {isBQL ? "Danh sách phản ánh cần xử lý" : "Phản ánh của tôi"}
          </span>

          <select
            aria-label="Lọc trạng thái phản ánh"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{
              padding: "6px 10px",
              borderRadius: 6,
              border: "1px solid #cbd5e1",
              background: "#ffffff",
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="ChoXuLy">Chờ xử lý</option>
            <option value="DangXuLy">Đang xử lý</option>
          </select>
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
                <th style={{ textAlign: "left", padding: "12px 16px" }}>Mã</th>
                <th style={{ textAlign: "left", padding: "12px 16px" }}>
                  Căn hộ
                </th>
                <th style={{ textAlign: "left", padding: "12px 16px" }}>
                  Loại & Nội dung sự cố
                </th>
                <th style={{ textAlign: "left", padding: "12px 16px" }}>
                  Phản hồi BQL
                </th>
                <th style={{ textAlign: "center", padding: "12px 16px" }}>
                  Trạng thái
                </th>
                {isTech && (
                  <th style={{ textAlign: "center", padding: "12px 16px" }}>
                    Xử lý
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {waiting ? (
                <tr>
                  <td
                    colSpan={isBQL ? 6 : 5}
                    style={{
                      padding: 24,
                      textAlign: "center",
                      color: "#64748b",
                    }}
                  >
                    Đang tải danh sách phản ánh...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={isTech ? 6 : 5}
                    style={{
                      padding: 24,
                      textAlign: "center",
                      color: "#94a3b8",
                    }}
                  >
                    Chưa có phản ánh sự cố nào
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => {
                  const badge = statusBadgeStyle(row.trangThai);
                  return (
                    <tr
                      key={row.maPhanAnh}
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
                        #{row.maPhanAnh}
                      </td>
                      <td style={{ padding: "12px 16px", fontWeight: 600 }}>
                        {row.maCanHo
                          ? (aptMap.get(row.maCanHo)?.soCanHo ??
                            `Căn hộ #${row.maCanHo}`)
                          : "—"}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ fontWeight: 700, color: "#0f172a" }}>
                          {row.tieuDe}
                        </div>
                        <div style={{ fontSize: 12, color: "#0f766e" }}>
                          {row.loaiSuCo}
                        </div>
                        <div
                          style={{
                            fontSize: 12.5,
                            color: "#475569",
                            marginTop: 2,
                          }}
                        >
                          {row.moTa}
                        </div>
                        {row.images && row.images.length > 0 && (
                          <div
                            style={{ display: "flex", gap: 6, marginTop: 6 }}
                          >
                            {row.images.map((id) => (
                              <IncidentPhoto key={id} id={id} />
                            ))}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: "12px 16px", color: "#334155" }}>
                        {row.phanHoiBQL || "—"}
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "center" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 10px",
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 600,
                            ...badge,
                          }}
                        >
                          {formatStatus(row.trangThai)}
                        </span>
                      </td>
                      {isTech && (
                        <td
                          style={{ padding: "12px 16px", textAlign: "center" }}
                        >
                          <button
                            type="button"
                            onClick={() => openHandleModal(row)}
                            style={{
                              padding: "6px 12px",
                              borderRadius: 6,
                              border: "none",
                              background: "#14b8a6",
                              color: "#ffffff",
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            Xử lý
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chỗ xử lý PHẢN ÁNH và PHẢN HỒI */}
      {selected &&
        items.some((item) => item.maPhanAnh === selected.maPhanAnh) &&
        isTech && (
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
            <form
              onSubmit={handleSaveProcess}
              style={{
                background: "#ffffff",
                border: "1px solid #cbd5e1",
                borderRadius: 12,
                padding: 22,
                width: "100%",
                maxWidth: 440,
                boxShadow: "0 20px 50px rgba(15, 23, 42, 0.25)",
              }}
            >
              <h3
                style={{
                  margin: "0 0 8px",
                  fontSize: 17,
                  fontWeight: 700,
                  color: "#064e3b",
                }}
              >
                Xử lý phản ánh #{selected.maPhanAnh}
              </h3>
              <div style={{ fontSize: 13, color: "#475569", marginBottom: 14 }}>
                <strong>{selected.tieuDe}</strong> — {selected.moTa}
              </div>

              <div style={{ marginBottom: 12 }}>
                <label
                  htmlFor="process-status"
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 600,
                    marginBottom: 6,
                  }}
                >
                  Trạng thái xử lý
                </label>
                <select
                  id="process-status"
                  value={trangThai}
                  onChange={(e) => setTrangThai(e.target.value)}
                  style={inputStyle}
                >
                  <option value="ChoXuLy">Chờ xử lý</option>
                  <option value="DangXuLy">Đang xử lý</option>
                  <option value="DaXuLy">Đã xử lý</option>
                </select>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="process-reply"
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 600,
                    marginBottom: 6,
                  }}
                >
                  Phản hồi / ghi chú của Ban Quản Lý
                </label>
                <textarea
                  id="process-reply"
                  rows={3}
                  placeholder="VD: Kỹ thuật đã kiểm tra và khắc phục xong..."
                  value={phanHoiBQL}
                  onChange={(e) => setPhanHoiBQL(e.target.value)}
                  style={{ ...inputStyle, resize: "vertical" }}
                />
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
                  onClick={() => setSelected(null)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 8,
                    border: "none",
                    background: "#14b8a6",
                    color: "#ffffff",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: saving ? "not-allowed" : "pointer",
                  }}
                >
                  {saving ? "Đang lưu..." : "Lưu xử lý"}
                </button>
              </div>
            </form>
          </div>
        )}
    </DashboardLayout>
  );
}
