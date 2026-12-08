CREATE DATABASE IF NOT EXISTS TOPAP
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE TOPAP;

CREATE TABLE VAITRO (
    MaVaiTro INT AUTO_INCREMENT PRIMARY KEY,
    TenVaiTro VARCHAR(50) NOT NULL UNIQUE,
    MoTa VARCHAR(255)
);

CREATE TABLE TOANHA (
    MaToaNha INT AUTO_INCREMENT PRIMARY KEY,
    TenToaNha VARCHAR(100) NOT NULL,
    DiaChi VARCHAR(255),
    MoTa TEXT
);

CREATE TABLE CANHO (
    MaCanHo INT AUTO_INCREMENT PRIMARY KEY,
    MaToaNha INT NOT NULL,
    SoCanHo VARCHAR(20) NOT NULL,
    DienTich DECIMAL(8,2) NOT NULL,
    Tang INT,
    TrangThai VARCHAR(30) DEFAULT 'Dang su dung',
    UNIQUE (MaToaNha, SoCanHo),
    FOREIGN KEY (MaToaNha) REFERENCES TOANHA(MaToaNha)
);

CREATE TABLE HOGIADINH (
    MaHoGiaDinh INT AUTO_INCREMENT PRIMARY KEY,
    MaCanHo INT NOT NULL,
    TenChuHo VARCHAR(100) NOT NULL,
    SoDienThoai VARCHAR(20),
    Email VARCHAR(100),
    FOREIGN KEY (MaCanHo) REFERENCES CANHO(MaCanHo)
);

CREATE TABLE CUDAN (
    MaCuDan INT AUTO_INCREMENT PRIMARY KEY,
    MaHoGiaDinh INT NOT NULL,
    HoTen VARCHAR(100) NOT NULL,
    NgaySinh DATE,
    GioiTinh VARCHAR(10),
    SoCCCD VARCHAR(20),
    SoDienThoai VARCHAR(20),
    Email VARCHAR(100),
    QuanHeChuHo VARCHAR(30) DEFAULT 'Thanh vien',
    TrangThaiDangKy VARCHAR(30) DEFAULT 'Da xac thuc',
    NgayDangKy DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (MaHoGiaDinh) REFERENCES HOGIADINH(MaHoGiaDinh)
);

CREATE TABLE TAIKHOAN (
    MaTaiKhoan INT AUTO_INCREMENT PRIMARY KEY,
    TenDangNhap VARCHAR(50) NOT NULL UNIQUE,
    MatKhau VARCHAR(255) NOT NULL,
    MaVaiTro INT NOT NULL,
    MaCuDan INT NULL,
    MaNguoiCap INT NULL,
    TrangThai TINYINT DEFAULT 1,
    NgayCap DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (MaVaiTro) REFERENCES VAITRO(MaVaiTro),
    FOREIGN KEY (MaCuDan) REFERENCES CUDAN(MaCuDan),
    FOREIGN KEY (MaNguoiCap) REFERENCES TAIKHOAN(MaTaiKhoan)
);

CREATE TABLE PHUONGTIEN (
    MaPhuongTien INT AUTO_INCREMENT PRIMARY KEY,
    MaCuDan INT NOT NULL,
    LoaiPhuongTien VARCHAR(50),
    BienSo VARCHAR(20) NOT NULL UNIQUE,
    FOREIGN KEY (MaCuDan) REFERENCES CUDAN(MaCuDan)
);

CREATE TABLE LOAIPHI (
    MaLoaiPhi INT AUTO_INCREMENT PRIMARY KEY,
    TenLoaiPhi VARCHAR(100) NOT NULL,
    DonGia DECIMAL(12,2) NOT NULL,
    DonViTinh VARCHAR(30),
    MoTa TEXT
);

CREATE TABLE CHISODIEN (
    MaChiSoDien INT AUTO_INCREMENT PRIMARY KEY,
    MaCanHo INT NOT NULL,
    KyThang VARCHAR(10) NOT NULL,
    ChiSoCu DECIMAL(12,2) NOT NULL,
    ChiSoMoi DECIMAL(12,2) NOT NULL,
    NgayGhi DATE NOT NULL,
    UNIQUE (MaCanHo, KyThang),
    FOREIGN KEY (MaCanHo) REFERENCES CANHO(MaCanHo)
);

CREATE TABLE CHISONUOC (
    MaChiSoNuoc INT AUTO_INCREMENT PRIMARY KEY,
    MaCanHo INT NOT NULL,
    KyThang VARCHAR(10) NOT NULL,
    ChiSoCu DECIMAL(12,2) NOT NULL,
    ChiSoMoi DECIMAL(12,2) NOT NULL,
    NgayGhi DATE NOT NULL,
    UNIQUE (MaCanHo, KyThang),
    FOREIGN KEY (MaCanHo) REFERENCES CANHO(MaCanHo)
);

CREATE TABLE HOADON (
    MaHoaDon INT AUTO_INCREMENT PRIMARY KEY,
    MaCanHo INT NOT NULL,
    MaHoGiaDinh INT NULL,
    KyThang VARCHAR(10) NOT NULL,
    NgayLap DATE NOT NULL,
    HanThanhToan DATE,
    TongTien DECIMAL(12,2) DEFAULT 0,
    TrangThai VARCHAR(30) DEFAULT 'Chua thanh toan',
    FOREIGN KEY (MaCanHo) REFERENCES CANHO(MaCanHo),
    FOREIGN KEY (MaHoGiaDinh) REFERENCES HOGIADINH(MaHoGiaDinh)
);

CREATE TABLE CHITIETHOADON (
    MaChiTiet INT AUTO_INCREMENT PRIMARY KEY,
    MaHoaDon INT NOT NULL,
    MaLoaiPhi INT NOT NULL,
    SoLuong DECIMAL(12,2) DEFAULT 1,
    DonGia DECIMAL(12,2) NOT NULL,
    ThanhTien DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (MaHoaDon) REFERENCES HOADON(MaHoaDon) ON DELETE CASCADE,
    FOREIGN KEY (MaLoaiPhi) REFERENCES LOAIPHI(MaLoaiPhi)
);

CREATE TABLE PHIEUTHU (
    MaPhieuThu INT AUTO_INCREMENT PRIMARY KEY,
    MaHoaDon INT NOT NULL,
    NgayThu DATETIME DEFAULT CURRENT_TIMESTAMP,
    SoTienThu DECIMAL(12,2) NOT NULL,
    PhuongThuc VARCHAR(30) DEFAULT 'Chuyen khoan',
    MaNguoiThu INT NULL,
    GhiChu VARCHAR(255),
    FOREIGN KEY (MaHoaDon) REFERENCES HOADON(MaHoaDon),
    FOREIGN KEY (MaNguoiThu) REFERENCES TAIKHOAN(MaTaiKhoan)
);

CREATE TABLE KHACH (
    MaKhach INT AUTO_INCREMENT PRIMARY KEY,
    HoTen VARCHAR(100) NOT NULL,
    SoDienThoai VARCHAR(20),
    BienSoXe VARCHAR(20),
    NgayDen DATETIME,
    NgayDi DATETIME,
    MaCanHo INT,
    FOREIGN KEY (MaCanHo) REFERENCES CANHO(MaCanHo)
);

CREATE TABLE TIENICH (
    MaTienIch INT AUTO_INCREMENT PRIMARY KEY,
    TenTienIch VARCHAR(100) NOT NULL,
    MoTa TEXT,
    SucChua INT,
    PhiSuDung DECIMAL(12,2) DEFAULT 0,
    TrangThai VARCHAR(30) DEFAULT 'Hoat dong'
);

CREATE TABLE DATCHOTIENICH (
    MaDatCho INT AUTO_INCREMENT PRIMARY KEY,
    MaTienIch INT NOT NULL,
    MaCuDan INT NOT NULL,
    NgayDat DATE NOT NULL,
    GioBatDau TIME,
    GioKetThuc TIME,
    TrangThai VARCHAR(30) DEFAULT 'Cho xac nhan',
    FOREIGN KEY (MaTienIch) REFERENCES TIENICH(MaTienIch),
    FOREIGN KEY (MaCuDan) REFERENCES CUDAN(MaCuDan)
);

CREATE TABLE YEUCAUSUACHUA (
    MaYeuCau INT AUTO_INCREMENT PRIMARY KEY,
    MaCuDan INT NOT NULL,
    MaNhanVien INT,
    TieuDe VARCHAR(200) NOT NULL,
    MoTa TEXT,
    NgayGui DATETIME DEFAULT CURRENT_TIMESTAMP,
    TrangThai VARCHAR(30) DEFAULT 'Moi',
    FOREIGN KEY (MaCuDan) REFERENCES CUDAN(MaCuDan),
    FOREIGN KEY (MaNhanVien) REFERENCES TAIKHOAN(MaTaiKhoan)
);

CREATE TABLE HINHANH_YEUCAU (
    MaHinhAnh INT AUTO_INCREMENT PRIMARY KEY,
    MaYeuCau INT NOT NULL,
    DuongDan VARCHAR(255) NOT NULL,
    FOREIGN KEY (MaYeuCau) REFERENCES YEUCAUSUACHUA(MaYeuCau) ON DELETE CASCADE
);

CREATE TABLE THONGBAO (
    MaThongBao INT AUTO_INCREMENT PRIMARY KEY,
    MaTaiKhoan INT,
    TieuDe VARCHAR(200) NOT NULL,
    NoiDung TEXT NOT NULL,
    NgayTao DATETIME DEFAULT CURRENT_TIMESTAMP,
    DaDoc TINYINT DEFAULT 0,
    FOREIGN KEY (MaTaiKhoan) REFERENCES TAIKHOAN(MaTaiKhoan)
);
USE TOPAP;

INSERT INTO VAITRO (TenVaiTro, MoTa) VALUES
('BanQuanLy', 'Quan tri he thong, cap tai khoan, lap hoa don va phieu thu'),
('KyThuatVien', 'Tiep nhan va xu ly yeu cau sua chua'),
('CuDan', 'Xem hoa don/thong bao, dat tien ich, gui yeu cau sua chua');

INSERT INTO TOANHA (TenToaNha, DiaChi, MoTa) VALUES
('TOPAP A', 'Quan 8, TP. Ho Chi Minh', 'Toa nha A'),
('TOPAP B', 'Quan 8, TP. Ho Chi Minh', 'Toa nha B');

INSERT INTO CANHO (MaToaNha, SoCanHo, DienTich, Tang, TrangThai) VALUES
(1, 'A101', 65, 1, 'Dang su dung'),
(1, 'A102', 75, 1, 'Dang su dung'),
(2, 'B201', 80, 2, 'Dang su dung');

INSERT INTO HOGIADINH (MaCanHo, TenChuHo, SoDienThoai, Email) VALUES
(1, 'Nguyen Van An', '0901234567', 'an@gmail.com'),
(2, 'Tran Thi Binh', '0902345678', 'binh@gmail.com'),
(3, 'Le Van Cuong', '0903456789', 'cuong@gmail.com');

INSERT INTO CUDAN (MaHoGiaDinh, HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, QuanHeChuHo, TrangThaiDangKy) VALUES
(1, 'Nguyen Van An', '1995-05-10', 'Nam', '0901234567', 'an@gmail.com', 'Chu ho', 'Da xac thuc'),
(2, 'Tran Thi Binh', '1998-08-15', 'Nu', '0902345678', 'binh@gmail.com', 'Chu ho', 'Da xac thuc'),
(3, 'Le Van Cuong', '1990-03-20', 'Nam', '0903456789', 'cuong@gmail.com', 'Chu ho', 'Da xac thuc');

INSERT INTO TAIKHOAN (TenDangNhap, MatKhau, MaVaiTro, MaCuDan, MaNguoiCap, TrangThai) VALUES
('bql_topap', '$2b$10$samplehashadmin', 1, NULL, NULL, 1),
('ktv_topap', '$2b$10$samplehashktv', 2, NULL, 1, 1),
('cudan_a101', '$2b$10$samplehashcudan1', 3, 1, 1, 1);

INSERT INTO PHUONGTIEN (MaCuDan, LoaiPhuongTien, BienSo) VALUES
(1, 'Xe may', '59A1-12345'),
(2, 'Xe may', '59A2-23456');

INSERT INTO LOAIPHI (TenLoaiPhi, DonGia, DonViTinh, MoTa) VALUES
('Phi quan ly', 5000, 'm2', 'Phi quan ly hang thang theo dien tich'),
('Tien dien', 3500, 'kWh', 'Tien dien sinh hoat'),
('Tien nuoc', 15000, 'm3', 'Tien nuoc sinh hoat'),
('Phi gui xe', 100000, 'xe', 'Phi gui xe hang thang'),
('Phi ve sinh', 30000, 'ho/thang', 'Phi ve sinh moi truong hang thang'),
('Phi VAT', 8, '%', 'Thue gia tri gia tang VAT (8%)');

INSERT INTO TIENICH (TenTienIch, MoTa, SucChua, PhiSuDung, TrangThai) VALUES
('Phong sinh hoat chung', 'Khong gian sinh hoat cong dong', 30, 0, 'Hoat dong'),
('San the thao', 'Khu vuc tap luyen the thao', 20, 0, 'Hoat dong');