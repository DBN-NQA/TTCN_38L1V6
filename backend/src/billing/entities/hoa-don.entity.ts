import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("HOADON")
export class HoaDon {
  @PrimaryGeneratedColumn({ name: "MaHoaDon" })
  maHoaDon: number;

  @Column({ name: "MaCanHo", type: "int" })
  maCanHo: number;

  @Column({ name: "MaHoGiaDinh", type: "int", nullable: true })
  maHoGiaDinh: number | null;

  @Column({ name: "KyThang", type: "varchar", length: 10 })
  kyThang: string;

  @Column({ name: "NgayLap", type: "date" })
  ngayLap: string;

  @Column({ name: "HanThanhToan", type: "date", nullable: true })
  hanThanhToan: string | null;

  @Column({
    name: "TongTien",
    type: "decimal",
    precision: 12,
    scale: 2,
    default: 0,
  })
  tongTien: number;

  @Column({
    name: "TrangThai",
    type: "varchar",
    length: 30,
    default: "Chua thanh toan",
  })
  trangThai: string;
}
