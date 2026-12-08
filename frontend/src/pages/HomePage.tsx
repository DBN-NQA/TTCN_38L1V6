import { Link } from "react-router-dom";

export default function HomePage() {
  const services = [
    {
      title: "Quản lý vận hành tòa nhà chung cư chuyên nghiệp",
      desc: "Đội ngũ giàu kinh nghiệm ....",
    },
    {
      title: "Quản lý vận hành tòa nhà chung cư chuyên nghiệp",
      desc: "Đội ngũ giàu kinh nghiệm ....",
    },
    {
      title: "Quản lý vận hành tòa nhà chung cư chuyên nghiệp",
      desc: "Đội ngũ giàu kinh nghiệm ....",
    },
  ];

  const buildings = [
    { name: "TOPAP ELITE", bg: "#d6d6d6" },
    { name: "TOPAP CITY", bg: "#d6d6d6" },
    { name: "TOPAP DRAGON", bg: "#d6d6d6" },
  ];

  return (
    <div
      style={{ minHeight: "100vh", background: "#ffffff", color: "#1e293b" }}
    >
      <header
        style={{
          height: 60,
          background: "#",
          padding: "0 6%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            fontWeight: 500,
            fontSize: 16,
            letterSpacing: 1,
            color: "#333333",
          }}
        >
          TOPAP.HOME
        </div>
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
            fontSize: 12,
            color: "#333333",
          }}
        >
          <a href="#top">TRANG CHỦ</a>
          <a href="#contact">LIÊN HỆ</a>
          <a href="#services">TIỆN ÍCH</a>
          <Link to="/login">ĐĂNG NHẬP</Link>
        </nav>
      </header>

      <section
        id="top"
        style={{
          padding: "48px 6%",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          alignItems: "center",
          gap: 32,
        }}
      >
        <h1
          style={{
            fontSize: 42,
            lineHeight: 1.5,
            fontWeight: 800,
            margin: 0,
            color: "#0f172a",
            textAlign: "center",
          }}
        >
          <span style={{ display: "block" }}>Sống Hiện Đại</span>
          <span style={{ display: "block", paddingLeft: 48 }}>Trọn An Tâm</span>
        </h1>

        <div
          style={{
            background: "#bebebe",
            position: "relative",
            overflow: "hidden",
            minHeight: 420,
          }}
        >
          <img
            src="/img/toa-nha-topaz-city-cao-lo-quan-8.jpg"
            alt="TOPAP HOME"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>
      </section>

      <section id="services" style={{ padding: "32px 6% 48px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 20,
            marginBottom: 28,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: 22,
              fontWeight: 500,
              color: "#222222",
            }}
          >
            Dịch vụ của TOPAP
          </h2>
          <p
            style={{
              margin: 0,
              maxWidth: 420,
              fontSize: 13,
              color: "#4b5563",
              lineHeight: 1.5,
            }}
          >
            Với nhiều năm kinh nghiệm trong quản trị dịch vụ và chất lượng chung
            cư , cung cấp các tiện ích cho cư dân trong khu vực TP.Hồ chí Minh
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 24,
          }}
        >
          {services.map((s, idx) => (
            <div
              key={idx}
              style={{
                background: "#dcdcdc",
                padding: "28px 20px 24px",
                textAlign: "center",
                minHeight: 280,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  height: 120,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#8e8e8e",
                  fontSize: 13,
                }}
              >
                Ảnh dịch vụ #{idx + 1}
              </div>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    color: "#333333",
                    lineHeight: 1.45,
                    marginBottom: 14,
                  }}
                >
                  {s.title}
                </div>
                <div style={{ fontSize: 11, color: "#555555" }}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="buildings" style={{ padding: "24px 6% 56px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 20,
            marginBottom: 28,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: 22,
              fontWeight: 500,
              color: "#222222",
            }}
          >
            DANH SÁCH TÒA NHÀ
          </h2>
          <p
            style={{
              margin: 0,
              maxWidth: 420,
              fontSize: 13,
              color: "#4b5563",
              lineHeight: 1.5,
            }}
          >
            Danh sách những tòa nhà hiện tại đang được quản lý bởi TOPAP HOME
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 24,
          }}
        >
          {buildings.map((b) => (
            <div
              key={b.name}
              style={{
                background: b.bg,
                minHeight: 300,
                padding: "24px 16px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  flex: 1,
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#888888",
                  fontSize: 13,
                }}
              >
                Ảnh {b.name}
              </div>
              <div
                style={{
                  fontSize: 13,
                  letterSpacing: 1,
                  color: "#333333",
                  fontWeight: 500,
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
          height: 160,
          background: "#dcdcdc",
          padding: "24px 6%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#333333",
          fontSize: 13,
        }}
      >
        <div>TOPAP.HOME — Hệ thống quản lý chung cư</div>
        <div> Hotline : 1234567890 </div>

        <div>Liên hệ Ban Quản Lý: topap.home@gmail.com</div>
      </footer>
    </div>
  );
}
