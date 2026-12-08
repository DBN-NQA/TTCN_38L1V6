import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("PHUONGTIEN")
export class PhuongTien {
  @PrimaryGeneratedColumn({ name: "MaPhuongTien" })
  maPhuongTien: number;

  @Column({ name: "MaCuDan", type: "int" })
  maCuDan: number;

  @Column({
    name: "LoaiPhuongTien",
    type: "varchar",
    length: 50,
    nullable: true,
  })
  loaiPhuongTien: string | null;

  @Column({ name: "BienSo", type: "varchar", length: 20, unique: true })
  bienSo: string;
}
