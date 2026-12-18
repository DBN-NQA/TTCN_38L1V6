import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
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
import { DangKyTienIch } from './entities/dang-ky-tien-ich.entity';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(CanHo)
    private readonly canHoRepo: Repository<CanHo>,
    @InjectRepository(HoGiaDinh)
    private readonly hoGiaDinhRepo: Repository<HoGiaDinh>,
    @InjectRepository(CuDan)
    private readonly cuDanRepo: Repository<CuDan>,
    @InjectRepository(PhuongTien)
    private readonly phuongTienRepo: Repository<PhuongTien>,
    @InjectRepository(ChiSoDien)
    private readonly chiSoDienRepo: Repository<ChiSoDien>,
    @InjectRepository(ChiSoNuoc)
    private readonly chiSoNuocRepo: Repository<ChiSoNuoc>,
    @InjectRepository(LoaiPhi)
    private readonly loaiPhiRepo: Repository<LoaiPhi>,
    @InjectRepository(HoaDon)
    private readonly hoaDonRepo: Repository<HoaDon>,
    @InjectRepository(ChiTietHoaDon)
    private readonly chiTietRepo: Repository<ChiTietHoaDon>,
    @InjectRepository(PhieuThu)
    private readonly phieuThuRepo: Repository<PhieuThu>,
    @InjectRepository(DangKyTienIch)
    private readonly dangKyRepo: Repository<DangKyTienIch>,
  ) {}

  async recordElectricity(dto: {
    maCanHo: number;
    kyThang: string;
    chiSoCu: number;
    chiSoMoi: number;
    ngayGhi?: string;
  }) {
    if (dto.chiSoMoi < dto.chiSoCu) {
      throw new BadRequestException(
        'Chỉ số điện mới không được nhỏ hơn chỉ số cũ',
      );
    }

    const ngayGhi = dto.ngayGhi || new Date().toISOString().slice(0, 10);
    const existing = await this.chiSoDienRepo.findOne({
      where: { maCanHo: dto.maCanHo, kyThang: dto.kyThang },
    });

    if (existing) {
      existing.chiSoCu = dto.chiSoCu;
      existing.chiSoMoi = dto.chiSoMoi;
      existing.ngayGhi = ngayGhi;
      return this.chiSoDienRepo.save(existing);
    }

    const item = this.chiSoDienRepo.create({
      ...dto,
      ngayGhi,
    });
    return this.chiSoDienRepo.save(item);
  }

  async recordWater(dto: {
    maCanHo: number;
    kyThang: string;
    chiSoCu: number;
    chiSoMoi: number;
    ngayGhi?: string;
  }) {
    if (dto.chiSoMoi < dto.chiSoCu) {
      throw new BadRequestException(
        'Chỉ số nước mới không được nhỏ hơn chỉ số cũ',
      );
    }

    const ngayGhi = dto.ngayGhi || new Date().toISOString().slice(0, 10);
    const existing = await this.chiSoNuocRepo.findOne({
      where: { maCanHo: dto.maCanHo, kyThang: dto.kyThang },
    });

    if (existing) {
      existing.chiSoCu = dto.chiSoCu;
      existing.chiSoMoi = dto.chiSoMoi;
      existing.ngayGhi = ngayGhi;
      return this.chiSoNuocRepo.save(existing);
    }

    const item = this.chiSoNuocRepo.create({
      ...dto,
      ngayGhi,
    });
    return this.chiSoNuocRepo.save(item);
  }
  async generateInvoice(dto: {
    maCanHo: number;
    kyThang: string;
    hanThanhToan?: string;
  }) {
    const canHo = await this.canHoRepo.findOne({
      where: { maCanHo: dto.maCanHo },
    });
    if (!canHo) {
      throw new NotFoundException('Không tìm thấy căn hộ');
    }

    const hoGiaDinh = await this.hoGiaDinhRepo.findOne({
      where: { maCanHo: dto.maCanHo },
    });

    const fees = await this.loaiPhiRepo.find();
    const findFee = (namePart: string) =>
      fees.find((f) =>
        f.tenLoaiPhi.toLowerCase().includes(namePart.toLowerCase()),
      );

    const phiQuanLy = findFee('quan ly');
    const tienDien = findFee('dien');
    const tienNuoc = findFee('nuoc');
    const phiGuiXe = findFee('gui xe');
    const phiVeSinh = findFee('ve sinh');
    const phiVat = findFee('vat');

    const elec = await this.chiSoDienRepo.findOne({
      where: { maCanHo: dto.maCanHo, kyThang: dto.kyThang },
    });
    const water = await this.chiSoNuocRepo.findOne({
      where: { maCanHo: dto.maCanHo, kyThang: dto.kyThang },
    });

    const soKwh = elec
      ? Math.max(0, Number(elec.chiSoMoi) - Number(elec.chiSoCu))
      : 0;
    const soM3 = water
      ? Math.max(0, Number(water.chiSoMoi) - Number(water.chiSoCu))
      : 0;

    let soXe = 0;
    if (hoGiaDinh) {
      const residents = await this.cuDanRepo.find({
        where: { maHoGiaDinh: hoGiaDinh.maHoGiaDinh },
      });
      for (const r of residents) {
        const vehicles = await this.phuongTienRepo.find({
          where: { maCuDan: r.maCuDan },
        });
        soXe += vehicles.length;
      }
    }

    const detailsToCreate: {
      maLoaiPhi: number;
      soLuong: number;
      donGia: number;
      thanhTien: number;
    }[] = [];

    let tamTinh = 0;

    if (phiQuanLy) {
      const sl = Number(canHo.dienTich) || 1;
      const dg = Number(phiQuanLy.donGia);
      const tt = sl * dg;
      tamTinh += tt;
      detailsToCreate.push({
        maLoaiPhi: phiQuanLy.maLoaiPhi,
        soLuong: sl,
        donGia: dg,
        thanhTien: tt,
      });
    }

    if (tienDien && soKwh > 0) {
      const dg = Number(tienDien.donGia);
      const tt = soKwh * dg;
      tamTinh += tt;
      detailsToCreate.push({
        maLoaiPhi: tienDien.maLoaiPhi,
        soLuong: soKwh,
        donGia: dg,
        thanhTien: tt,
      });
    }

    if (tienNuoc && soM3 > 0) {
      const dg = Number(tienNuoc.donGia);
      const tt = soM3 * dg;
      tamTinh += tt;
      detailsToCreate.push({
        maLoaiPhi: tienNuoc.maLoaiPhi,
        soLuong: soM3,
        donGia: dg,
        thanhTien: tt,
      });
    }

    if (phiGuiXe && soXe > 0) {
      const dg = Number(phiGuiXe.donGia);
      const tt = soXe * dg;
      tamTinh += tt;
      detailsToCreate.push({
        maLoaiPhi: phiGuiXe.maLoaiPhi,
        soLuong: soXe,
        donGia: dg,
        thanhTien: tt,
      });
    }

    if (phiVeSinh) {
      const dg = Number(phiVeSinh.donGia);
      const tt = dg;
      tamTinh += tt;
      detailsToCreate.push({
        maLoaiPhi: phiVeSinh.maLoaiPhi,
        soLuong: 1,
        donGia: dg,
        thanhTien: tt,
      });
    }
    if (hoGiaDinh) {
      const ky = dto.kyThang;
      const dangKys = await this.dangKyRepo.find({
        where: [
          {
            maHoGiaDinh: hoGiaDinh.maHoGiaDinh,
            kyBatDau: LessThanOrEqual(ky),
            kyKetThuc: IsNull(),
          },
          {
            maHoGiaDinh: hoGiaDinh.maHoGiaDinh,
            kyBatDau: LessThanOrEqual(ky),
            kyKetThuc: MoreThanOrEqual(ky),
          },
        ],
      });
      for (const dk of dangKys) {
        const lp = dk.tienIch?.loaiPhi;
        if (!lp) continue;
        const dg = Number(lp.donGia);
        tamTinh += dg;
        detailsToCreate.push({
          maLoaiPhi: lp.maLoaiPhi,
          soLuong: 1,
          donGia: dg,
          thanhTien: dg,
        });
      }
    }

    let tongTien = tamTinh;
    if (phiVat) {
      const tyLeVat = Number(phiVat.donGia);
      const tienVat = Number(((tamTinh * tyLeVat) / 100).toFixed(2));
      tongTien = Number((tamTinh + tienVat).toFixed(2));
      detailsToCreate.push({
        maLoaiPhi: phiVat.maLoaiPhi,
        soLuong: 1,
        donGia: tienVat,
        thanhTien: tienVat,
      });
    }

    const invoice = await this.hoaDonRepo.save(
      this.hoaDonRepo.create({
        maCanHo: dto.maCanHo,
        maHoGiaDinh: hoGiaDinh ? hoGiaDinh.maHoGiaDinh : null,
        kyThang: dto.kyThang,
        ngayLap: new Date().toISOString().slice(0, 10),
        hanThanhToan: dto.hanThanhToan || null,
        tongTien,
        trangThai: 'Chua thanh toan',
      }),
    );

    const savedDetails = await this.chiTietRepo.save(
      detailsToCreate.map((d) =>
        this.chiTietRepo.create({
          maHoaDon: invoice.maHoaDon,
          ...d,
        }),
      ),
    );

    return {
      invoice,
      details: savedDetails,
    };
  }

  async findInvoices(user: { vaiTro: string; maCuDan: number | null }) {
    if (user.vaiTro === 'BanQuanLy') {
      return this.hoaDonRepo.find({ order: { maHoaDon: 'DESC' } });
    }

    if (user.maCuDan) {
      const cuDan = await this.cuDanRepo.findOne({
        where: { maCuDan: user.maCuDan },
        relations: {
          hoGiaDinh: true,
        },
      });
      if (cuDan?.hoGiaDinh?.maCanHo) {
        return this.hoaDonRepo.find({
          where: { maCanHo: cuDan.hoGiaDinh.maCanHo },
          order: { maHoaDon: 'DESC' },
        });
      }
    }

    return [];
  }

  async createReceipt(
    maHoaDon: number,
    dto: { soTienThu?: number; phuongThuc?: string; ghiChu?: string },
    maNguoiThu: number,
    user?: { vaiTro?: string; maCuDan?: number | null },
  ) {
    const invoice = await this.hoaDonRepo.findOne({ where: { maHoaDon } });
    if (!invoice) {
      throw new NotFoundException('Không tìm thấy hóa đơn');
    }

    if (user?.vaiTro === 'CuDan') {
      if (!user.maCuDan) {
        throw new BadRequestException(
          'Tài khoản chưa liên kết thông tin cư dân',
        );
      }
      const cuDan = await this.cuDanRepo.findOne({
        where: { maCuDan: user.maCuDan },
        relations: { hoGiaDinh: true },
      });
      if (
        !cuDan?.hoGiaDinh?.maCanHo ||
        cuDan.hoGiaDinh.maCanHo !== invoice.maCanHo
      ) {
        throw new BadRequestException(
          'Bạn chỉ có thể thanh toán hóa đơn thuộc căn hộ của mình',
        );
      }
    }

    const amount = dto.soTienThu ?? Number(invoice.tongTien);
    const receipt = await this.phieuThuRepo.save(
      this.phieuThuRepo.create({
        maHoaDon,
        soTienThu: amount,
        phuongThuc: dto.phuongThuc || 'Chuyen khoan',
        maNguoiThu: maNguoiThu ?? null,
        ghiChu: dto.ghiChu || `Thu tien hoa don #${maHoaDon}`,
      }),
    );

    invoice.trangThai = 'Da thanh toan';
    await this.hoaDonRepo.save(invoice);

    return {
      receipt,
      invoice,
    };
  }
  async getInvoiceDetails(maHoaDon: number) {
    const invoice = await this.hoaDonRepo.findOne({ where: { maHoaDon } });
    if (!invoice) {
      throw new NotFoundException('Không tìm thấy hóa đơn');
    }

    const details = await this.chiTietRepo.find({
      where: { maHoaDon },
      relations: { loaiPhi: true },
      order: { maChiTiet: 'ASC' },
    });

    return {
      invoice,
      details: details.map((d) => ({
        maChiTiet: d.maChiTiet,
        maLoaiPhi: d.maLoaiPhi,
        tenLoaiPhi: d.loaiPhi?.tenLoaiPhi || `Khoản phí #${d.maLoaiPhi}`,
        soLuong: Number(d.soLuong),
        donGia: Number(d.donGia),
        thanhTien: Number(d.thanhTien),
      })),
    };
  }
  async deleteInvoice(maHoaDon: number) {
    const invoice = await this.hoaDonRepo.findOne({ where: { maHoaDon } });
    if (!invoice) {
      throw new NotFoundException('Không tìm thấy hóa đơn');
    }

    await this.phieuThuRepo.delete({ maHoaDon });
    await this.chiTietRepo.delete({ maHoaDon });
    await this.hoaDonRepo.delete({ maHoaDon });

    return {
      deleted: true,
      maHoaDon,
    };
  }
}
