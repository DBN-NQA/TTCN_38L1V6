import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LoaiPhi } from './loai-phi.entity';

@Entity('TIENICH')
export class TienIch {
  @PrimaryGeneratedColumn({ name: 'MaTienIch' })
  maTienIch: number;

  @Column({ name: 'TenTienIch', type: 'varchar', length: 100 })
  tenTienIch: string;

  @Column({ name: 'MoTa', type: 'text', nullable: true })
  moTa: string | null;

  @Column({ name: 'MaLoaiPhi', type: 'int', nullable: true })
  maLoaiPhi: number | null;

  @Column({
    name: 'TrangThai',
    type: 'varchar',
    length: 30,
    default: 'Hoat dong',
  })
  trangThai: string;

  @ManyToOne(() => LoaiPhi, { eager: true, nullable: true })
  @JoinColumn({ name: 'MaLoaiPhi' })
  loaiPhi: LoaiPhi | null;
}
