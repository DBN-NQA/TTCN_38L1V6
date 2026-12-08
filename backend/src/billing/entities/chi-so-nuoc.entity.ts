import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("CHISONUOC")
export class ChiSoNuoc {
  @PrimaryGeneratedColumn({ name: "MaChiSoNuoc" })
  maChiSoNuoc: number;

  @Column({ name: "MaCanHo", type: "int" })
  maCanHo: number;

  @Column({ name: "KyThang", type: "varchar", length: 10 })
  kyThang: string;

  @Column({ name: "ChiSoCu", type: "decimal", precision: 12, scale: 2 })
  chiSoCu: number;

  @Column({ name: "ChiSoMoi", type: "decimal", precision: 12, scale: 2 })
  chiSoMoi: number;

  @Column({ name: "NgayGhi", type: "date" })
  ngayGhi: string;
}
