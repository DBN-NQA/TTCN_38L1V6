import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CanHo } from './entities/can-ho.entity';
import { HoGiaDinh } from './entities/ho-gia-dinh.entity';
import { CuDan } from './entities/cu-dan.entity';
import { TaiKhoan } from '../auth/entities/tai-khoan.entity';
import { VaiTro } from '../auth/entities/vai-tro.entity';
import { ResidentsService } from './residents.service';
import { ResidentsController } from './residents.controller';
import { PhanAnh } from './entities/phan-anh.entity';
import { ToaNha } from './entities/toa-nha.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CanHo,
      HoGiaDinh,
      CuDan,
      TaiKhoan,
      VaiTro,
      PhanAnh,
      ToaNha,
    ]),
  ],
  controllers: [ResidentsController],
  providers: [ResidentsService],
  exports: [ResidentsService],
})
export class ResidentsModule {}
