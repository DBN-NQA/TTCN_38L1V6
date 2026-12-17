import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [building, setBuilding] = useState("");

  const services = [
    {
      code: "01 · VẬN HÀNH",
      title: "Quản lý vận hành tòa nhà chung cư chuyên nghiệp",
      desc: "Giám sát an ninh, kỹ thuật, vệ sinh và bảo trì định kỳ cho cư dân.",
      highlights: [
        "Kiểm soát ra vào, trực kỹ thuật & an ninh 24/7",
        "Lịch vệ sinh khu vực chung & bảo trì thiết bị định kỳ",
        "Tiếp nhận và xử lý sự cố căn hộ nhanh chóng",
      ],
      footerNote: "Chuẩn vận hành đồng bộ cho Ban Quản Lý",
      img: "/img/service-1.jpg",
    },
    {
      code: "02 · TÀI CHÍNH",
      title: "Hóa đơn điện, nước & phí dịch vụ minh bạch",
      desc: "Theo dõi chỉ số, phí vệ sinh, VAT và trạng thái thanh toán rõ ràng.",
      highlights: [
        "Ghi nhận chỉ số điện (kWh), nước (m³) theo từng kỳ tháng",
        "Tách bạch phí vệ sinh, phí dịch vụ và thuế VAT",
        "Đối soát nhanh hóa đơn đã thanh toán & còn dư nợ",
      ],
      footerNote: "Minh bạch số liệu · Dễ dàng tra cứu",
      img: "/img/service-2.png",
    },
    {
      code: "03 · KẾT NỐI",
      title: "Tiện ích & kết nối cư dân hiện đại",
      desc: "Không gian sống tiện nghi, hỗ trợ cư dân và ban quản lý nhanh chóng.",
      highlights: [
        "Quản lý thông tin cư dân, hộ gia đình & căn hộ tập trung",
        "Cầu nối thông báo, phản ánh và hỗ trợ trực tuyến",
        "Hướng tới cộng đồng sống xanh, an toàn và văn minh",
      ],
      footerNote: "Trải nghiệm sống hiện đại cho cư dân TOPAP",
      img: "/img/service-3.jpg",
    },
  ];

  const buildings = [
    { name: "TOPAP A", img: "/img/elite.jpg" },
    { name: "TOPAP B", img: "/img/dragon.jpg" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/login");
  };

  return (
    <div
      style={{ minHeight: "100vh", background: "#ffffff", color: "#0f172a" }}
    >
      <header
        style={{
          height: 68,
          background: "#ffffff",
          borderBottom: "1px solid #e2e8f0",
          padding: "0 6%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontWeight: 800,
            fontSize: 18,
            letterSpacing: 0.6,
            color: "#0f766e",
          }}
        >
          TOPAP.HOME
        </div>

        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <a href="#top">Trang chủ</a>
          <a href="#services">Tiện ích</a>
          <a href="#buildings">Tòa nhà</a>
          <a href="#contact">Liên hệ</a>
          <Link to="/login" className="btn-primary">
            Đăng nhập
          </Link>
        </nav>
      </header>

      <section
        id="top"
        style={{
          background: "linear-gradient(135deg, #c8f3d8 0%, #dcf7e7 100%)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
          alignItems: "stretch",
          minHeight: 440,
        }}
      >
        <div
          style={{
            padding: "44px 36px 24px 6%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <h1
              style={{
                fontSize: 60,
                lineHeight: 1.25,
                fontWeight: 800,
                margin: 0,
                color: "#064e3b",
                textAlign: "center",
              }}
            >
              <span style={{ display: "block" }}>Sống Hiện Đại</span>
              <span style={{ display: "block" }}>Trọn An Tâm</span>
            </h1>
          </div>

          <form
            onSubmit={handleSearch}
            style={{
              background: "#ffffff",
              padding: 10,
              borderRadius: 12,
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              boxShadow: "0 8px 24px rgba(15, 118, 110, 0.12)",
            }}
          >
            <input
              type="text"
              placeholder="Tìm căn hộ hoặc cư dân..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{
                flex: "1 1 170px",
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                padding: "9px 12px",
                fontSize: 13,
              }}
            />
            <select
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              style={{
                flex: "1 1 140px",
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                padding: "9px 12px",
                fontSize: 13,
                background: "#ffffff",
              }}
            >
              <option value="">Tất cả tòa nhà</option>
              <option value="TOPAP ELITE">TOPAP A</option>
              <option value="TOPAP DRAGON">TOPAP B</option>
            </select>
            <button type="submit" className="btn-primary">
              Tra cứu
            </button>
          </form>
        </div>

        <img
          src="/img/trangchu.jpg"
          alt="Chung cư TOPAP"
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            minHeight: 440,
            objectFit: "cover",
            maskImage: "linear-gradient(to right, transparent 0%, black 12%)",
          }}
        />
      </section>

      <section id="services" style={{ padding: "64px 6%" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 28,
          }}
        >
          <div>
            <h2
              style={{
                margin: "0 0 6px",
                fontSize: 26,
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              Dịch vụ của TOPAP
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
              Đồng hành cùng cư dân và ban quản lý trong toàn bộ vòng đời vận
              hành.
            </p>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 24,
          }}
        >
          {services.map((s) => (
            <div
              key={s.code}
              style={{
                background: "#ffffff",
                border: "1px solid #d1fae5",
                borderRadius: 14,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                boxShadow: "0 8px 24px rgba(15, 118, 110, 0.08)",
              }}
            >
              <img
                src={s.img}
                alt={s.title}
                style={{
                  display: "block",
                  width: "100%",
                  height: 260,
                  objectFit: "cover",
                }}
              />
              <div
                style={{
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                }}
              >
                <span
                  style={{
                    alignSelf: "flex-start",
                    background: "#ccfbf1",
                    color: "#0f766e",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: 0.4,
                    padding: "4px 10px",
                    borderRadius: 999,
                    marginBottom: 10,
                  }}
                >
                  {s.code}
                </span>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#0f172a",
                    lineHeight: 1.4,
                    marginBottom: 8,
                  }}
                >
                  {s.title}
                </div>
                <p
                  style={{
                    margin: "0 0 14px",
                    fontSize: 13,
                    color: "#475569",
                    lineHeight: 1.55,
                  }}
                >
                  {s.desc}
                </p>
                <ul
                  style={{
                    margin: "0 0 16px",
                    paddingLeft: 18,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    fontSize: 12.5,
                    color: "#334155",
                    lineHeight: 1.45,
                  }}
                >
                  {s.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div
                  style={{
                    marginTop: "auto",
                    paddingTop: 12,
                    borderTop: "1px solid #e2e8f0",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#0f766e",
                  }}
                >
                  {s.footerNote}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        id="buildings"
        style={{ padding: "44px 6% 56px", background: "#f4fbf8" }}
      >
        <h2
          style={{
            margin: "0 0 24px",
            fontSize: 26,
            fontWeight: 700,
            color: "#0f172a",
          }}
        >
          Danh sách tòa nhà
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 24,
          }}
        >
          {buildings.map((b) => (
            <div
              key={b.name}
              style={{
                background: "#ffffff",
                border: "1px solid #d1fae5",
                borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 6px 18px rgba(15, 118, 110, 0.06)",
              }}
            >
              <img
                src={b.img}
                alt={b.name}
                style={{
                  display: "block",
                  width: "100%",
                  aspectRatio: "4 / 3",
                  objectFit: "cover",
                  objectPosition: "center",
                }}
              />
              <div
                style={{
                  padding: 16,
                  fontWeight: 700,
                  fontSize: 15,
                  color: "#065f46",
                  textAlign: "center",
                }}
              >
                {b.name}
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer
        id="contact"
        style={{
          background: "#064e3b",
          color: "#ecfdf5",
          padding: "28px 6%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          fontSize: 13,
        }}
      >
        <div>TOPAP.HOME — Hệ thống quản lý chung cư</div>
        <div>Liên hệ Ban Quản Lý: topap.home@gmail.com</div>
      </footer>
    </div>
  );
}
