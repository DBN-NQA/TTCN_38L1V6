import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { HoGiaDinh } from "./ho-gia-dinh.entity";

@Entity("CUDAN")
export class CuDan {
  @PrimaryGeneratedColumn({ name: "MaCuDan" })
  maCuDan: number;

  @Column({ name: "MaHoGiaDinh", type: "int" })
  maHoGiaDinh: number;

  @Column({ name: "HoTen", type: "varchar", length: 100 })
  hoTen: string;

  @Column({ name: "NgaySinh", type: "date", nullable: true })
  ngaySinh: string | null;

  @Column({ name: "GioiTinh", type: "varchar", length: 10, nullable: true })
  gioiTinh: string | null;

  @Column({ name: "SoCCCD", type: "varchar", length: 20, nullable: true })
  soCCCD: string | null;

  @Column({ name: "SoDienThoai", type: "varchar", length: 20, nullable: true })
  soDienThoai: string | null;

  @Column({ name: "Email", type: "varchar", length: 100, nullable: true })
  email: string | null;

  @Column({
    name: "QuanHeChuHo",
    type: "varchar",
    length: 30,
    default: "Thanh vien",
  })
  quanHeChuHo: string;

  @Column({
    name: "TrangThaiDangKy",
    type: "varchar",
    length: 30,
    default: "Da xac thuc",
  })
  trangThaiDangKy: string;

  @ManyToOne(() => HoGiaDinh)
  @JoinColumn({ name: "MaHoGiaDinh" })
  hoGiaDinh: HoGiaDinh;
}
