import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("CANHO")
export class CanHo {
  @PrimaryGeneratedColumn({ name: "MaCanHo" })
  maCanHo: number;

  @Column({ name: "MaToaNha", type: "int" })
  maToaNha: number;

  @Column({ name: "SoCanHo", type: "varchar", length: 20 })
  soCanHo: string;

  @Column({ name: "DienTich", type: "decimal", precision: 8, scale: 2 })
  dienTich: number;

  @Column({ name: "Tang", type: "int", nullable: true })
  tang: number | null;

  @Column({
    name: "TrangThai",
    type: "varchar",
    length: 30,
    default: "Dang su dung",
  })
  trangThai: string;
}
