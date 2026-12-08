import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { CanHo } from "./can-ho.entity";

@Entity("HOGIADINH")
export class HoGiaDinh {
  @PrimaryGeneratedColumn({ name: "MaHoGiaDinh" })
  maHoGiaDinh: number;

  @Column({ name: "MaCanHo", type: "int" })
  maCanHo: number;

  @Column({ name: "TenChuHo", type: "varchar", length: 100 })
  tenChuHo: string;

  @Column({ name: "SoDienThoai", type: "varchar", length: 20, nullable: true })
  soDienThoai: string | null;

  @Column({ name: "Email", type: "varchar", length: 100, nullable: true })
  email: string | null;

  @ManyToOne(() => CanHo)
  @JoinColumn({ name: "MaCanHo" })
  canHo: CanHo;
}
