import { useEffect, useState, type SyntheticEvent } from "react";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../layouts/DashboardLayout";
import { useBuildingFilter } from "../buildings/useBuildingFilter";

interface ApartmentRow {
  maCanHo: number;
  maToaNha: number;
  soCanHo: string;
  dienTich: number;
  tang: number | null;
  trangThai: string;
}

interface ResidentRow {
  maCuDan: number;
  hoTen: string;
  hoGiaDinh?: {
    maCanHo: number;
  };
}

export default function ApartmentsPage() {
  const [apartments, setApartments] = useState<ApartmentRow[]>([]);
  const [residents, setResidents] = useState<ResidentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const buildingFilter = useBuildingFilter();
  const {
    buildingId: building,
    setBuildingId: setBuilding,
    buildings,
    buildingName,
  } = buildingFilter;
  const [floor, setFloor] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [openModal, setOpenModal] = useState(false);
  const [modalTab, setModalTab] = useState<"apartment" | "account">(
    "apartment",
  );

  // State cho form Thêm căn hộ

  const [soCanHo, setSoCanHo] = useState("");
  const [maToaNha, setMaToaNha] = useState("");
  const activeFormBuilding = building || maToaNha;
  const [tang, setTang] = useState("1");
  const [dienTich, setDienTich] = useState("70");
  const [trangThaiCanHo, setTrangThaiCanHo] = useState("Dang su dung");
  const [savingApt, setSavingApt] = useState(false);

  // State cho form Cấp tài khoản
  const [maCuDan, setMaCuDan] = useState<number | "">("");
  const [tenDangNhap, setTenDangNhap] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [msg, setMsg] = useState("");
  const [isErrorMsg, setIsErrorMsg] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const [aptRes, resRes] = await Promise.all([
        axiosClient.get("/residents/apartments").catch(() => ({ data: [] })),
        axiosClient.get("/residents").catch(() => ({ data: [] })),
      ]);
      const aptList = Array.isArray(aptRes.data)
        ? aptRes.data
        : aptRes.data?.data || [];
      const resList = Array.isArray(resRes.data)
        ? resRes.data
        : resRes.data?.data || [];
      setApartments(aptList);
      setResidents(resList);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadAll();
  }, []);
  useEffect(() => {
    setPage(1);
    setFloor("");
    setMaToaNha("");
    setMaCuDan("");
  }, [building]);

  const scopedApartments = apartments.filter(
    (a) => !building || String(a.maToaNha) === building,
  );
  const floors = [
    ...new Set(
      scopedApartments.flatMap((a) => (a.tang == null ? [] : [a.tang])),
    ),
  ].sort((a, b) => a - b);
  const scopedIds = new Set(scopedApartments.map((a) => a.maCanHo));
  const scopedResidents = residents.filter(
    (r) => !building || (r.hoGiaDinh && scopedIds.has(r.hoGiaDinh.maCanHo)),
  );
  const filtered = scopedApartments.filter((a) => {
    const okSearch =
      a.soCanHo?.toLowerCase().includes(search.toLowerCase()) ||
      String(a.maCanHo).includes(search);
    const okBuilding = !building || String(a.maToaNha) === building;
    const okFloor = !floor || String(a.tang) === floor;
    const okStatus = !status || a.trangThai === status;
    return okSearch && okBuilding && okFloor && okStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const inUseCount = scopedApartments.filter(
    (a) => a.trangThai === "Dang su dung",
  ).length;
  const vacantCount = scopedApartments.filter(
    (a) => a.trangThai === "Trong",
  ).length;

  const formatStatusLabel = (st: string) => {
    if (st === "Dang su dung") return "Đang sử dụng";
    if (st === "Trong") return "Trống";
    return st || "—";
  };

  async function handleAddApartment(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    if (!buildings.some((b) => String(b.maToaNha) === activeFormBuilding))
      return;
    setIsErrorMsg(false);
    setSavingApt(true);
    try {
      await axiosClient.post("/residents/apartments", {
        soCanHo: soCanHo.trim(),
        maToaNha: Number(activeFormBuilding),
        tang: tang ? Number(tang) : null,
        dienTich: Number(dienTich),
        trangThai: trangThaiCanHo,
      });
      setMsg(`Đã thêm căn hộ ${soCanHo.trim()}.`);
      setSoCanHo("");
      setOpenModal(false);
      await loadAll();
    } catch (err: any) {
      setIsErrorMsg(true);
      setMsg(err?.response?.data?.message || "Không thể thêm căn hộ.");
    } finally {
      setSavingApt(false);
    }
  }

  async function handleAddSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (maCuDan !== "" && !scopedResidents.some((r) => r.maCuDan === maCuDan)) {
      setIsErrorMsg(true);
      setMsg("Hãy chọn cư dân thuộc tòa đang xem");
      return;
    }
    setSubmitting(true);
    try {
      await axiosClient.post("/residents/issue-account", {
        tenDangNhap,
        matKhau,
        maVaiTro: 3,
        maCuDan: maCuDan === "" ? null : Number(maCuDan),
      });
      setMsg("Đã cấp tài khoản cư dân thành công.");
      setTenDangNhap("");
      setMatKhau("");
      setMaCuDan("");
    } catch (err: any) {
      setIsErrorMsg(true);
      setMsg(err?.response?.data?.message || "Không thể thực hiện thao tác.");
    } finally {
      setSubmitting(false);
    }
  }

  const filterBoxStyle = {
    background: "#f8fafc",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    padding: "8px 12px",
  };

  const filterLabelStyle = {
    fontSize: 12,
    fontWeight: 600,
    color: "#334155",
    marginBottom: 4,
  };

  const filterControlStyle = {
    width: "100%",
    border: "none",
    background: "transparent",
    fontSize: 13,
    color: "#0f172a",
    outline: "none",
    boxSizing: "border-box" as const,
  };

  const modalInputStyle = {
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
      {/* Header trang */}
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
            Quản lý căn hộ
          </h2>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setMsg("");
            setIsErrorMsg(false);
            setModalTab("apartment");
            setOpenModal(true);
          }}
          style={{
            padding: "9px 16px",
            borderRadius: 8,
            border: "none",
            background: "#14b8a6",
            color: "#ffffff",
            fontWeight: 600,
            fontSize: 13.5,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(20, 184, 166, 0.25)",
          }}
        >
          + Thêm căn hộ / Cấp tài khoản
        </button>
      </div>

      {/* Thông báo trạng thái */}
      {msg && (
        <div
          style={{
            marginBottom: 16,
            padding: "10px 14px",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            background: isErrorMsg ? "#fef2f2" : "#ccfbf1",
            color: isErrorMsg ? "#dc2626" : "#0f766e",
            border: `1px solid ${isErrorMsg ? "#fecaca" : "#99f6e4"}`,
          }}
        >
          {msg}
        </div>
      )}

      {/* 3 thẻ tổng quan trạng thái căn hộ */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 14,
          marginBottom: 20,
        }}
      >
        {[
          {
            label: "Tổng số căn hộ",
            value: String(scopedApartments.length),
            color: "#0f172a",
          },
          {
            label: "Đang sử dụng",
            value: String(inUseCount),
            color: "#0f766e",
          },
          {
            label: "Căn hộ trống",
            value: String(vacantCount),
            color: "#b45309",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: 10,
              padding: "12px 16px",
              boxShadow: "0 4px 14px rgba(15, 23, 42, 0.04)",
            }}
          >
            <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
              {stat.label}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: stat.color }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Khung bộ lọc + bảng dữ liệu */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #cbd5e1",
          borderRadius: 10,
          padding: 18,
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
          <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
            Danh sách căn hộ
          </span>
          <span style={{ fontSize: 12.5, color: "#64748b" }}>
            Hiển thị {paged.length} / {filtered.length} căn hộ
          </span>
        </div>

        {/* Thanh tìm kiếm & bộ lọc */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr)) auto",
            gap: 12,
            alignItems: "stretch",
            marginBottom: 18,
          }}
        >
          <div style={filterBoxStyle}>
            <div style={filterLabelStyle}>Tìm kiếm</div>
            <input
              className="input-control"
              placeholder="Mã căn hộ, cư dân..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              style={filterControlStyle}
            />
          </div>

          <div style={filterBoxStyle}>
            <div style={filterLabelStyle}>Tòa nhà</div>
            <select
              className="input-control"
              value={building}
              onChange={(e) => {
                setBuilding(e.target.value);
                setPage(1);
              }}
              style={filterControlStyle}
            >
              <option value="">Tất cả tòa nhà</option>
              {building &&
                !buildings.some((b) => String(b.maToaNha) === building) && (
                  <option value={building}>Tòa #{building}</option>
                )}
              {buildings.map((b) => (
                <option key={b.maToaNha} value={String(b.maToaNha)}>
                  {b.tenToaNha}
                </option>
              ))}
            </select>
          </div>

          <div style={filterBoxStyle}>
            <div style={filterLabelStyle}>Tầng</div>
            <select
              className="input-control"
              value={floor}
              onChange={(e) => {
                setFloor(e.target.value);
                setPage(1);
              }}
              style={filterControlStyle}
            >
              <option value="">Tất cả các tầng</option>
              {floors.map((t) => (
                <option key={t} value={String(t)}>
                  Tầng {t}
                </option>
              ))}
            </select>
          </div>

          <div style={filterBoxStyle}>
            <div style={filterLabelStyle}>Tình trạng</div>
            <select
              className="input-control"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              style={filterControlStyle}
            >
              <option value="">Tất cả tình trạng</option>
              <option value="Dang su dung">Đang sử dụng</option>
              <option value="Trong">Trống</option>
            </select>
          </div>

          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              setSearch("");
              setBuilding("");
              setFloor("");
              setStatus("");
              setPage(1);
            }}
            style={{
              padding: "0 16px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              background: "#f0fdfa",
              color: "#0f766e",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Đặt lại
          </button>
        </div>

        {/* Bảng danh sách căn hộ */}
        <div
          style={{
            border: "1px solid #cbd5e1",
            borderRadius: 8,
            overflowX: "auto",
          }}
        >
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
                  Mã căn hộ
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Tòa / Tầng
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Chủ hộ / Cư dân
                </th>
                <th
                  style={{
                    textAlign: "center",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Tình trạng
                </th>
                <th
                  style={{
                    textAlign: "right",
                    padding: "12px 16px",
                    fontWeight: 700,
                  }}
                >
                  Diện tích
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      height: 130,
                      textAlign: "center",
                      color: "#64748b",
                      padding: 20,
                    }}
                  >
                    Đang tải danh sách căn hộ...
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      height: 130,
                      textAlign: "center",
                      color: "#94a3b8",
                      padding: 20,
                    }}
                  >
                    Chưa có dữ liệu căn hộ
                  </td>
                </tr>
              ) : (
                paged.map((apt, idx) => {
                  const owner = residents.find(
                    (r) => r.hoGiaDinh?.maCanHo === apt.maCanHo,
                  );
                  const isInUse = apt.trangThai === "Dang su dung";
                  return (
                    <tr
                      key={apt.maCanHo}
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
                        {apt.soCanHo}
                      </td>
                      <td style={{ padding: "12px 16px", color: "#334155" }}>
                        {buildingName(apt.maToaNha)} / Tầng {apt.tang ?? "-"}
                      </td>
                      <td style={{ padding: "12px 16px", fontWeight: 500 }}>
                        {owner ? owner.hoTen : "—"}
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "center" }}>
                        <span
                          className="badge badge-active"
                          style={{
                            display: "inline-block",
                            padding: "4px 11px",
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 600,
                            background: isInUse ? "#ccfbf1" : "#fef3c7",
                            color: isInUse ? "#0f766e" : "#b45309",
                          }}
                        >
                          {formatStatusLabel(apt.trangThai)}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          textAlign: "right",
                          fontWeight: 600,
                          color: "#0f172a",
                        }}
                      >
                        {apt.dienTich} m²
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Phân trang */}
          <div
            style={{
              padding: "10px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              background: "#f8fafc",
              borderTop: "1px solid #cbd5e1",
            }}
          >
            <span style={{ fontSize: 12.5, color: "#64748b" }}>
              Trang {page} / {totalPages}
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="btn-outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#0f172a",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: page <= 1 ? "not-allowed" : "pointer",
                  opacity: page <= 1 ? 0.5 : 1,
                }}
              >
                &lt; Trước
              </button>
              <button
                type="button"
                className="btn-outline"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#0f172a",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: page >= totalPages ? "not-allowed" : "pointer",
                  opacity: page >= totalPages ? 0.5 : 1,
                }}
              >
                Sau &gt;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Thêm căn hộ / Cấp tài khoản cư dân */}
      {openModal && (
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
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: 12,
              padding: 24,
              width: "100%",
              maxWidth: 430,
              boxShadow: "0 20px 45px rgba(15, 23, 42, 0.2)",
            }}
          >
            <h3
              style={{
                margin: "0 0 12px",
                fontSize: 18,
                fontWeight: 700,
                color: "#064e3b",
              }}
            >
              {modalTab === "apartment"
                ? "Thêm căn hộ mới"
                : "Cấp tài khoản cho cư dân"}
            </h3>

            {/* Thanh chuyển tab */}
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              <button
                type="submit"
                disabled={
                  savingApt ||
                  !buildings.some(
                    (b) => String(b.maToaNha) === activeFormBuilding,
                  )
                }
                className="btn-primary"
              >
                {savingApt ? "Đang lưu" : "Thêm căn hộ"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMsg("");
                  setIsErrorMsg(false);
                  setModalTab("account");
                }}
                style={{
                  flex: 1,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #14b8a6",
                  background: modalTab === "account" ? "#14b8a6" : "#ffffff",
                  color: modalTab === "account" ? "#ffffff" : "#0f766e",
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: "pointer",
                }}
              >
                Cấp tài khoản
              </button>
            </div>

            {msg && (
              <div
                style={{
                  marginBottom: 14,
                  padding: "8px 12px",
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 500,
                  background: isErrorMsg ? "#fef2f2" : "#ccfbf1",
                  color: isErrorMsg ? "#dc2626" : "#0f766e",
                  border: `1px solid ${isErrorMsg ? "#fecaca" : "#99f6e4"}`,
                }}
              >
                {msg}
              </div>
            )}

            {modalTab === "apartment" ? (
              <form onSubmit={handleAddApartment}>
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
                    Mã căn hộ
                  </label>
                  <input
                    className="input-control"
                    placeholder="VD: A103, B202"
                    value={soCanHo}
                    onChange={(e) => setSoCanHo(e.target.value)}
                    required
                    style={modalInputStyle}
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#334155",
                        marginBottom: 6,
                      }}
                    >
                      Tòa nhà
                    </label>
                    <select
                      className="input-control"
                      value={activeFormBuilding}
                      disabled={!!building}
                      required
                      onChange={(e) => setMaToaNha(e.target.value)}
                      style={modalInputStyle}
                    >
                      <option value="">Chọn tòa nhà</option>
                      {buildings.map((b) => (
                        <option key={b.maToaNha} value={String(b.maToaNha)}>
                          {b.tenToaNha}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#334155",
                        marginBottom: 6,
                      }}
                    >
                      Tầng
                    </label>
                    <input
                      type="number"
                      className="input-control"
                      value={tang}
                      onChange={(e) => setTang(e.target.value)}
                      style={modalInputStyle}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                    marginBottom: 18,
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#334155",
                        marginBottom: 6,
                      }}
                    >
                      Diện tích (m²)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="input-control"
                      value={dienTich}
                      onChange={(e) => setDienTich(e.target.value)}
                      required
                      style={modalInputStyle}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#334155",
                        marginBottom: 6,
                      }}
                    >
                      Tình trạng
                    </label>
                    <select
                      className="input-control"
                      value={trangThaiCanHo}
                      onChange={(e) => setTrangThaiCanHo(e.target.value)}
                      style={modalInputStyle}
                    >
                      <option value="Dang su dung">Đang sử dụng</option>
                      <option value="Trong">Trống</option>
                    </select>
                  </div>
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
                    className="btn-outline"
                    onClick={() => setOpenModal(false)}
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
                    disabled={savingApt}
                    className="btn-primary"
                    style={{
                      padding: "8px 16px",
                      borderRadius: 8,
                      border: "none",
                      background: "#14b8a6",
                      color: "#ffffff",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: savingApt ? "not-allowed" : "pointer",
                      opacity: savingApt ? 0.7 : 1,
                    }}
                  >
                    {savingApt ? "Đang lưu..." : "Thêm căn hộ"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleAddSubmit}>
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
                    Cư dân
                  </label>
                  <select
                    className="input-control"
                    value={maCuDan}
                    onChange={(e) =>
                      setMaCuDan(e.target.value ? Number(e.target.value) : "")
                    }
                    style={modalInputStyle}
                  >
                    <option value="">-- Chọn cư dân --</option>
                    {scopedResidents.map((r) => (
                      <option key={r.maCuDan} value={r.maCuDan}>
                        {r.hoTen} (#{r.maCuDan})
                      </option>
                    ))}
                  </select>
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
                    Tên đăng nhập
                  </label>
                  <input
                    className="input-control"
                    value={tenDangNhap}
                    onChange={(e) => setTenDangNhap(e.target.value)}
                    required
                    style={modalInputStyle}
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
                    Mật khẩu
                  </label>
                  <input
                    type="password"
                    className="input-control"
                    value={matKhau}
                    onChange={(e) => setMatKhau(e.target.value)}
                    required
                    style={modalInputStyle}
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
                    className="btn-outline"
                    onClick={() => setOpenModal(false)}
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
                    disabled={submitting}
                    className="btn-primary"
                    style={{
                      padding: "8px 16px",
                      borderRadius: 8,
                      border: "none",
                      background: "#14b8a6",
                      color: "#ffffff",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: submitting ? "not-allowed" : "pointer",
                      opacity: submitting ? 0.7 : 1,
                    }}
                  >
                    {submitting ? "Đang lưu..." : "Lưu"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
