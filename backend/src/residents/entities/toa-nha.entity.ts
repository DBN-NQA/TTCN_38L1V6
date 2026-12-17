import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('TOANHA')
export class ToaNha {
  @PrimaryGeneratedColumn({ name: 'MaToaNha' })
  maToaNha: number;

  @Column({ name: 'TenToaNha', type: 'varchar', length: 100 })
  tenToaNha: string;
}
