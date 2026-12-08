import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("PHIEUTHU")
export class PhieuThu {
  @PrimaryGeneratedColumn({ name: "MaPhieuThu" })
  maPhieuThu: number;

  @Column({ name: "MaHoaDon", type: "int" })
  maHoaDon: number;

  @Column({ name: "SoTienThu", type: "decimal", precision: 12, scale: 2 })
  soTienThu: number;

  @Column({
    name: "PhuongThuc",
    type: "varchar",
    length: 30,
    default: "Chuyen khoan",
  })
  phuongThuc: string;

  @Column({ name: "MaNguoiThu", type: "int", nullable: true })
  maNguoiThu: number | null;

  @Column({ name: "GhiChu", type: "varchar", length: 255, nullable: true })
  ghiChu: string | null;
}
