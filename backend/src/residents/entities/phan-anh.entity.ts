import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('PHANANH')
export class PhanAnh {
  @PrimaryGeneratedColumn({ name: 'MaPhanAnh' })
  maPhanAnh: number;

  @Column({ name: 'MaCanHo', type: 'int', nullable: true })
  maCanHo: number | null;

  @Column({ name: 'MaCuDan', type: 'int', nullable: true })
  maCuDan: number | null;

  @Column({ name: 'TieuDe', type: 'varchar', length: 200 })
  tieuDe: string;

  @Column({
    name: 'LoaiSuCo',
    type: 'varchar',
    length: 50,
    default: 'Khac',
  })
  loaiSuCo: string;

  @Column({ name: 'MoTa', type: 'text' })
  moTa: string;

  @Column({
    name: 'TrangThai',
    type: 'varchar',
    length: 30,
    default: 'ChoXuLy',
  })
  trangThai: string;

  @Column({ name: 'PhanHoiBQL', type: 'text', nullable: true })
  phanHoiBQL: string | null;

  @CreateDateColumn({ name: 'NgayTao' })
  ngayTao: Date;

  @UpdateDateColumn({ name: 'NgayCapNhat', nullable: true })
  ngayCapNhat: Date | null;
}
