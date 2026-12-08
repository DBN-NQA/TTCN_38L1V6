import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("LOAIPHI")
export class LoaiPhi {
  @PrimaryGeneratedColumn({ name: "MaLoaiPhi" })
  maLoaiPhi: number;

  @Column({ name: "TenLoaiPhi", type: "varchar", length: 100 })
  tenLoaiPhi: string;

  @Column({ name: "DonGia", type: "decimal", precision: 12, scale: 2 })
  donGia: number;

  @Column({ name: "DonViTinh", type: "varchar", length: 30, nullable: true })
  donViTinh: string | null;
}
