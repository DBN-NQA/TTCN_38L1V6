import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CanHo } from '../residents/entities/can-ho.entity';
import { HoGiaDinh } from '../residents/entities/ho-gia-dinh.entity';
import { CuDan } from '../residents/entities/cu-dan.entity';
import { PhuongTien } from '../residents/entities/phuong-tien.entity';
import { ChiSoDien } from './entities/chi-so-dien.entity';
import { ChiSoNuoc } from './entities/chi-so-nuoc.entity';
import { LoaiPhi } from './entities/loai-phi.entity';
import { HoaDon } from './entities/hoa-don.entity';
import { ChiTietHoaDon } from './entities/chi-tiet-hoa-don.entity';
import { PhieuThu } from './entities/phieu-thu.entity';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';
import { TienIch } from './entities/tien-ich.entity';
import { DangKyTienIch } from './entities/dang-ky-tien-ich.entity';
import { TienIchService } from './tien-ich.service';
import { TienIchController } from './tien-ich.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CanHo,
      HoGiaDinh,
      CuDan,
      PhuongTien,
      ChiSoDien,
      ChiSoNuoc,
      LoaiPhi,
      HoaDon,
      ChiTietHoaDon,
      PhieuThu,
      TienIch,
      DangKyTienIch,
    ]),
  ],
  controllers: [BillingController, TienIchController],
  providers: [BillingService, TienIchService],
})
export class BillingModule {}
