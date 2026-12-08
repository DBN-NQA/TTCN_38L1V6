import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("VAITRO")
export class VaiTro {
  @PrimaryGeneratedColumn({ name: "MaVaiTro" })
  maVaiTro: number;

  @Column({ name: "TenVaiTro", type: "varchar", length: 50, unique: true })
  tenVaiTro: string;

  @Column({ name: "MoTa", type: "varchar", length: 255, nullable: true })
  moTa: string | null;
}
