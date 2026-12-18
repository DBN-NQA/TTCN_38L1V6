import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TienIch } from './tien-ich.entity';

@Entity('DANGKYTIENICH')
export class DangKyTienIch {
  @PrimaryGeneratedColumn({ name: 'MaDangKy' })
  maDangKy: number;

  @Column({ name: 'MaHoGiaDinh', type: 'int' })
  maHoGiaDinh: number;

  @Column({ name: 'MaTienIch', type: 'int' })
  maTienIch: number;

  @Column({ name: 'MaCuDan', type: 'int' })
  maCuDan: number;

  @Column({ name: 'KyBatDau', type: 'varchar', length: 10 })
  kyBatDau: string;

  @Column({ name: 'KyKetThuc', type: 'varchar', length: 10, nullable: true })
  kyKetThuc: string | null;

  @ManyToOne(() => TienIch, { eager: true })
  @JoinColumn({ name: 'MaTienIch' })
  tienIch: TienIch;
}
