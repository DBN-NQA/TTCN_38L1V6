import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { VaiTro } from "./vai-tro.entity";

@Entity("TAIKHOAN")
export class TaiKhoan {
  @PrimaryGeneratedColumn({ name: "MaTaiKhoan" })
  maTaiKhoan: number;

  @Column({ name: "TenDangNhap", type: "varchar", length: 50, unique: true })
  tenDangNhap: string;

  @Column({ name: "MatKhau", type: "varchar", length: 255 })
  matKhau: string;

  @Column({ name: "MaVaiTro", type: "int" })
  maVaiTro: number;

  @Column({ name: "MaCuDan", type: "int", nullable: true })
  maCuDan: number | null;

  @Column({ name: "TrangThai", type: "tinyint", default: 1 })
  trangThai: number;

  @ManyToOne(() => VaiTro, { eager: true })
  @JoinColumn({ name: "MaVaiTro" })
  vaiTro: VaiTro;
}
