import { useEffect, useState, FormEvent } from "react";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../layouts/DashboardLayout";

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
  const [search, setSearch] = useState("");
  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [openModal, setOpenModal] = useState(false);
  const [maCuDan, setMaCuDan] = useState<number | "">("");
  const [tenDangNhap, setTenDangNhap] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [msg, setMsg] = useState("");

  async function loadAll() {
    const [aptRes, resRes] = await Promise.all([
      axiosClient.get("/residents/apartments").catch(() => ({ data: [] })),
      axiosClient.get("/residents").catch(() => ({ data: [] })),
    ]);
    setApartments(aptRes.data || []);
    setResidents(resRes.data || []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = apartments.filter((a) => {
    const okSearch =
      a.soCanHo.toLowerCase().includes(search.toLowerCase()) ||
      String(a.maCanHo).includes(search);
    const okBuilding = !building || String(a.maToaNha) === building;
    const okFloor = !floor || String(a.tang) === floor;
    const okStatus = !status || a.trangThai === status;
    return okSearch && okBuilding && okFloor && okStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function handleAddSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg("");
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
      setMsg(err?.response?.data?.message || "Không thể thực hiện thao tác.");
    }
  }

  return (
    <DashboardLayout>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h2
          style={{ margin: 0, fontSize: 22, fontWeight: 500, color: "#262626" }}
        >
          Quản lý căn hộ
        </h2>
        <button className="btn-primary" onClick={() => setOpenModal(true)}>
          + Thêm căn hộ
        </button>
      </div>

      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          padding: 18,
        }}
      >
        <div
          style={{
            fontSize: 15,
            fontWeight: 600,
            marginBottom: 14,
            color: "#111827",
          }}
        >
          Danh sách căn hộ
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
            gap: 12,
            alignItems: "end",
            marginBottom: 18,
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 6 }}>
              Tìm kiếm
            </div>
            <input
              className="input-control"
              placeholder="Tìm theo mã căn hộ, cư dân"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 6 }}>
              Tòa nhà
            </div>
            <select
              className="input-control"
              value={building}
              onChange={(e) => {
                setBuilding(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tất cả tòa nhà</option>
              <option value="1">Tòa #1</option>
              <option value="2">Tòa #2</option>
              <option value="3">Tòa #3</option>
            </select>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 6 }}>
              Tầng
            </div>
            <select
              className="input-control"
              value={floor}
              onChange={(e) => {
                setFloor(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tất cả các tầng</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15].map((t) => (
                <option key={t} value={String(t)}>
                  Tầng {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 6 }}>
              Tình trạng
            </div>
            <select
              className="input-control"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tất cả tình trạng</option>
              <option value="Dang su dung">Đang sử dụng</option>
              <option value="Trong">Trống</option>
            </select>
          </div>

          <button
            className="btn-outline"
            onClick={() => {
              setSearch("");
              setBuilding("");
              setFloor("");
              setStatus("");
              setPage(1);
            }}
          >
            Đặt lại
          </button>
        </div>

        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 8,
            overflow: "hidden",
          }}
        >
          <table className="topap-table">
            <thead>
              <tr>
                <th>Mã căn hộ</th>
                <th>Tòa / Tầng</th>
                <th>Chủ hộ / Cư dân</th>
                <th>Tình trạng</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ height: 140, color: "#9ca3af" }}>
                    Chưa có dữ liệu căn hộ
                  </td>
                </tr>
              ) : (
                paged.map((apt) => {
                  const owner = residents.find(
                    (r) => r.hoGiaDinh?.maCanHo === apt.maCanHo,
                  );
                  return (
                    <tr key={apt.maCanHo}>
                      <td>{apt.soCanHo}</td>
                      <td>
                        Tòa {apt.maToaNha} / Tầng {apt.tang ?? "—"}
                      </td>
                      <td>{owner ? owner.hoTen : "—"}</td>
                      <td>
                        <span className="badge badge-active">
                          {apt.trangThai}
                        </span>
                      </td>
                      <td>{apt.dienTich} m²</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div
            style={{
              padding: "10px 14px",
              display: "flex",
              gap: 8,
              background: "#ffffff",
              borderTop: "1px solid #e5e7eb",
            }}
          >
            <button
              className="btn-outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              &lt; Trước
            </button>
            <button
              className="btn-outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              &gt; Sau
            </button>
          </div>
        </div>
      </div>

      {openModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <form
            onSubmit={handleAddSubmit}
            style={{
              background: "#ffffff",
              borderRadius: 12,
              padding: 24,
              width: "100%",
              maxWidth: 420,
            }}
          >
            <h3 style={{ marginTop: 0 }}>Cấp tài khoản cho cư dân</h3>
            {msg && (
              <div style={{ marginBottom: 12, fontSize: 13, color: "#2563eb" }}>
                {msg}
              </div>
            )}
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Cư dân</label>
              <select
                className="input-control"
                value={maCuDan}
                onChange={(e) =>
                  setMaCuDan(e.target.value ? Number(e.target.value) : "")
                }
              >
                <option value="">-- Chọn cư dân --</option>
                {residents.map((r) => (
                  <option key={r.maCuDan} value={r.maCuDan}>
                    {r.hoTen} (#{r.maCuDan})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 600 }}>
                Tên đăng nhập
              </label>
              <input
                className="input-control"
                value={tenDangNhap}
                onChange={(e) => setTenDangNhap(e.target.value)}
                required
              />
            </div>
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Mật khẩu</label>
              <input
                type="password"
                className="input-control"
                value={matKhau}
                onChange={(e) => setMatKhau(e.target.value)}
                required
              />
            </div>
            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}
            >
              <button
                type="button"
                className="btn-outline"
                onClick={() => setOpenModal(false)}
              >
                Đóng
              </button>
              <button type="submit" className="btn-primary">
                Lưu
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
