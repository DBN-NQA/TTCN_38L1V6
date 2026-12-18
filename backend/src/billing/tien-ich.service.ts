import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { CuDan } from '../residents/entities/cu-dan.entity';
import { LoaiPhi } from './entities/loai-phi.entity';
import { TienIch } from './entities/tien-ich.entity';
import { DangKyTienIch } from './entities/dang-ky-tien-ich.entity';

@Injectable()
export class TienIchService {
  constructor(
    @InjectRepository(TienIch) private tienIchRepo: Repository<TienIch>,
    @InjectRepository(DangKyTienIch)
    private dangKyRepo: Repository<DangKyTienIch>,
    @InjectRepository(LoaiPhi) private loaiPhiRepo: Repository<LoaiPhi>,
    @InjectRepository(CuDan) private cuDanRepo: Repository<CuDan>,
  ) {}

  private currentKy() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  private async getCuDan(user: { maCuDan?: number | null }) {
    if (!user.maCuDan) {
      throw new BadRequestException('Tài khoản chưa gắn với cư dân');
    }
    const cuDan = await this.cuDanRepo.findOne({
      where: { maCuDan: user.maCuDan },
    });
    if (!cuDan) throw new NotFoundException('Không tìm thấy cư dân');
    return cuDan;
  }

  // ===== Cư dân =====
  async listForResident(user: { maCuDan?: number | null }) {
    const cuDan = await this.getCuDan(user);
    const tienIchs = await this.tienIchRepo.find({
      where: { trangThai: 'Hoat dong', maLoaiPhi: Not(IsNull()) },
      order: { maTienIch: 'ASC' },
    });
    const open = await this.dangKyRepo.find({
      where: { maHoGiaDinh: cuDan.maHoGiaDinh, kyKetThuc: IsNull() },
    });
    return tienIchs.map((t) => ({
      maTienIch: t.maTienIch,
      tenTienIch: t.tenTienIch,
      moTa: t.moTa,
      phiThang: Number(t.loaiPhi?.donGia ?? 0),
      daDangKy: open.some((o) => o.maTienIch === t.maTienIch),
    }));
  }

  async register(maTienIch: number, user: { maCuDan?: number | null }) {
    const cuDan = await this.getCuDan(user);
    const ti = await this.tienIchRepo.findOne({ where: { maTienIch } });
    if (!ti || ti.trangThai !== 'Hoat dong' || !ti.maLoaiPhi) {
      throw new NotFoundException('Tiện ích không khả dụng');
    }
    const maHoGiaDinh = cuDan.maHoGiaDinh;
    const ky = this.currentKy();

    const open = await this.dangKyRepo.findOne({
      where: { maHoGiaDinh, maTienIch, kyKetThuc: IsNull() },
    });
    if (open) throw new BadRequestException('Hộ đã đăng ký tiện ích này');

    // Hủy rồi đăng ký lại trong cùng tháng thì mở lại bản ghi cũ, tránh tính 2 lần
    const closedThisMonth = await this.dangKyRepo.findOne({
      where: { maHoGiaDinh, maTienIch, kyKetThuc: ky },
    });
    if (closedThisMonth) {
      closedThisMonth.kyKetThuc = null;
      return this.dangKyRepo.save(closedThisMonth);
    }
    return this.dangKyRepo.save(
      this.dangKyRepo.create({
        maHoGiaDinh,
        maTienIch,
        maCuDan: cuDan.maCuDan,
        kyBatDau: ky,
        kyKetThuc: null,
      }),
    );
  }

  async cancel(maTienIch: number, user: { maCuDan?: number | null }) {
    const cuDan = await this.getCuDan(user);
    const open = await this.dangKyRepo.findOne({
      where: { maHoGiaDinh: cuDan.maHoGiaDinh, maTienIch, kyKetThuc: IsNull() },
    });
    if (!open) throw new BadRequestException('Hộ chưa đăng ký tiện ích này');
    open.kyKetThuc = this.currentKy(); // vẫn tính phí tháng này, từ tháng sau thì thôi
    return this.dangKyRepo.save(open);
  }

  // ===== Ban quản lý =====
  async listForManager() {
    const list = await this.tienIchRepo.find({
      where: { maLoaiPhi: Not(IsNull()) },
      order: { maTienIch: 'ASC' },
    });
    const open = await this.dangKyRepo.find({ where: { kyKetThuc: IsNull() } });
    return list.map((t) => ({
      maTienIch: t.maTienIch,
      tenTienIch: t.tenTienIch,
      moTa: t.moTa,
      trangThai: t.trangThai,
      phiThang: Number(t.loaiPhi?.donGia ?? 0),
      soHo: open.filter((o) => o.maTienIch === t.maTienIch).length,
    }));
  }

  async createAmenity(dto: {
    tenTienIch: string;
    moTa?: string;
    phiThang: number;
  }) {
    const loaiPhi = await this.loaiPhiRepo.save(
      this.loaiPhiRepo.create({
        tenLoaiPhi: `Phi ${dto.tenTienIch}`,
        donGia: dto.phiThang,
        donViTinh: 'thang',
      }),
    );
    return this.tienIchRepo.save(
      this.tienIchRepo.create({
        tenTienIch: dto.tenTienIch,
        moTa: dto.moTa || null,
        maLoaiPhi: loaiPhi.maLoaiPhi,
        trangThai: 'Hoat dong',
      }),
    );
  }

  async updateAmenity(
    maTienIch: number,
    dto: {
      tenTienIch?: string;
      moTa?: string;
      phiThang?: number;
      trangThai?: string;
    },
  ) {
    const ti = await this.tienIchRepo.findOne({ where: { maTienIch } });
    if (!ti) throw new NotFoundException('Không tìm thấy tiện ích');
    if (dto.tenTienIch !== undefined) ti.tenTienIch = dto.tenTienIch;
    if (dto.moTa !== undefined) ti.moTa = dto.moTa;
    if (dto.trangThai !== undefined) ti.trangThai = dto.trangThai;
    if (dto.phiThang !== undefined && ti.maLoaiPhi) {
      // Chỉ ảnh hưởng hóa đơn lập sau này; hóa đơn cũ đã lưu đơn giá riêng
      await this.loaiPhiRepo.update(ti.maLoaiPhi, { donGia: dto.phiThang });
    }
    await this.tienIchRepo.save(ti);
    return { ok: true };
  }
}
