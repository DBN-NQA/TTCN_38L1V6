import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { HoaDon } from "./hoa-don.entity";
import { LoaiPhi } from "./loai-phi.entity";

@Entity("CHITIETHOADON")
export class ChiTietHoaDon {
  @PrimaryGeneratedColumn({ name: "MaChiTiet" })
  maChiTiet: number;

  @Column({ name: "MaHoaDon", type: "int" })
  maHoaDon: number;

  @Column({ name: "MaLoaiPhi", type: "int" })
  maLoaiPhi: number;

  @Column({
    name: "SoLuong",
    type: "decimal",
    precision: 12,
    scale: 2,
    default: 1,
  })
  soLuong: number;

  @Column({ name: "DonGia", type: "decimal", precision: 12, scale: 2 })
  donGia: number;

  @Column({ name: "ThanhTien", type: "decimal", precision: 12, scale: 2 })
  thanhTien: number;

  @ManyToOne(() => HoaDon, { onDelete: "CASCADE" })
  @JoinColumn({ name: "MaHoaDon" })
  hoaDon: HoaDon;

  @ManyToOne(() => LoaiPhi, { eager: true })
  @JoinColumn({ name: "MaLoaiPhi" })
  loaiPhi: LoaiPhi;
}
