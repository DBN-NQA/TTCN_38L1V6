import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CanHo } from './entities/can-ho.entity';
import { HoGiaDinh } from './entities/ho-gia-dinh.entity';
import { CuDan } from './entities/cu-dan.entity';
import { PhanAnh } from './entities/phan-anh.entity';
import { TaiKhoan } from '../auth/entities/tai-khoan.entity';
import { VaiTro } from '../auth/entities/vai-tro.entity';
import { ToaNha } from './entities/toa-nha.entity';

@Injectable()
export class ResidentsService {
  constructor(
    @InjectRepository(ToaNha)
    private readonly toaNhaRepo: Repository<ToaNha>,
    @InjectRepository(CanHo)
    private readonly canHoRepo: Repository<CanHo>,
    @InjectRepository(HoGiaDinh)
    private readonly hoGiaDinhRepo: Repository<HoGiaDinh>,
    @InjectRepository(CuDan)
    private readonly cuDanRepo: Repository<CuDan>,
    @InjectRepository(PhanAnh)
    private readonly phanAnhRepo: Repository<PhanAnh>,
    @InjectRepository(TaiKhoan)
    private readonly taiKhoanRepo: Repository<TaiKhoan>,
    @InjectRepository(VaiTro)
    private readonly vaiTroRepo: Repository<VaiTro>,
  ) {}

  findBuildings() {
    return this.toaNhaRepo.find({
      order: { tenToaNha: 'ASC', maToaNha: 'ASC' },
    });
  }
  findAllApartments() {
    return this.canHoRepo.find({ order: { maCanHo: 'ASC' } });
  }

  async createIncident(
    user: { vaiTro?: string; maCuDan?: number | null },
    dto: {
      maCanHo?: number | null;
      tieuDe: string;
      loaiSuCo?: string;
      moTa: string;
    },
  ) {
    let maCanHo = dto.maCanHo ?? null;

    if (user.maCuDan) {
      const cuDan = await this.cuDanRepo.findOne({
        where: { maCuDan: user.maCuDan },
        relations: { hoGiaDinh: true },
      });
      if (!maCanHo && cuDan?.hoGiaDinh?.maCanHo) {
        maCanHo = cuDan.hoGiaDinh.maCanHo;
      }
    }

    const item = this.phanAnhRepo.create({
      maCanHo,
      maCuDan: user.maCuDan ?? null,
      tieuDe: dto.tieuDe.trim(),
      loaiSuCo: dto.loaiSuCo || 'Khac',
      moTa: dto.moTa.trim(),
      trangThai: 'ChoXuLy',
      phanHoiBQL: null,
    });

    return this.phanAnhRepo.save(item);
  }

  async findIncidents(user: { vaiTro?: string; maCuDan?: number | null }) {
    if (user.vaiTro === 'BanQuanLy') {
      return this.phanAnhRepo.find({ order: { maPhanAnh: 'DESC' } });
    }

    if (user.maCuDan) {
      return this.phanAnhRepo.find({
        where: { maCuDan: user.maCuDan },
        order: { maPhanAnh: 'DESC' },
      });
    }

    return [];
  }

  async updateIncident(
    maPhanAnh: number,
    dto: { trangThai?: string; phanHoiBQL?: string },
  ) {
    const item = await this.phanAnhRepo.findOne({ where: { maPhanAnh } });
    if (!item) {
      throw new NotFoundException('Không tìm thấy phản ánh sự cố');
    }

    if (dto.trangThai) {
      item.trangThai = dto.trangThai;
    }
    if (typeof dto.phanHoiBQL === 'string') {
      item.phanHoiBQL = dto.phanHoiBQL.trim() || null;
    }

    return this.phanAnhRepo.save(item);
  }

  async createApartment(data: {
    soCanHo: string;
    maToaNha: number;
    tang?: number | null;
    dienTich: number;
    trangThai?: string;
  }) {
    const cleanCode = data.soCanHo.trim();
    const existed = await this.canHoRepo.findOne({
      where: { soCanHo: cleanCode, maToaNha: data.maToaNha },
    });
    if (existed) {
      throw new ConflictException(
        `Căn hộ ${cleanCode} đã tồn tại ở tòa #${data.maToaNha}`,
      );
    }

    const apt = this.canHoRepo.create({
      soCanHo: cleanCode,
      maToaNha: data.maToaNha,
      tang: data.tang ?? null,
      dienTich: data.dienTich,
      trangThai: data.trangThai || 'Dang su dung',
    });
    return this.canHoRepo.save(apt);
  }

  findAllResidents() {
    return this.cuDanRepo.find({
      relations: {
        hoGiaDinh: {
          canHo: true,
        },
      },
      order: { maCuDan: 'ASC' },
    });
  }

  async createResident(data: {
    maHoGiaDinh: number;
    hoTen: string;
    ngaySinh?: string;
    gioiTinh?: string;
    soCCCD?: string;
    soDienThoai?: string;
    email?: string;
    quanHeChuHo?: string;
  }) {
    const ho = await this.hoGiaDinhRepo.findOne({
      where: { maHoGiaDinh: data.maHoGiaDinh },
    });
    if (!ho) {
      throw new NotFoundException('Không tìm thấy hộ gia đình');
    }

    const resident = this.cuDanRepo.create({
      ...data,
      trangThaiDangKy: 'Da xac thuc',
    });
    return this.cuDanRepo.save(resident);
  }

  async issueAccount(
    dto: {
      tenDangNhap: string;
      matKhau: string;
      maVaiTro: number;
      maCuDan?: number | null;
    },
    maNguoiCap: number,
  ) {
    const existed = await this.taiKhoanRepo.findOne({
      where: { tenDangNhap: dto.tenDangNhap },
    });
    if (existed) {
      throw new ConflictException('Tên đăng nhập đã tồn tại');
    }

    const role = await this.vaiTroRepo.findOne({
      where: { maVaiTro: dto.maVaiTro },
    });
    if (!role) {
      throw new BadRequestException('Mã vai trò không hợp lệ');
    }

    if (dto.maCuDan) {
      const cuDan = await this.cuDanRepo.findOne({
        where: { maCuDan: dto.maCuDan },
      });
      if (!cuDan) {
        throw new NotFoundException(
          'Không tìm thấy cư dân để liên kết tài khoản',
        );
      }
    }

    const hashedPassword = await bcrypt.hash(dto.matKhau, 10);
    const account = this.taiKhoanRepo.create({
      tenDangNhap: dto.tenDangNhap,
      matKhau: hashedPassword,
      maVaiTro: dto.maVaiTro,
      maCuDan: dto.maCuDan ?? null,
      trangThai: 1,
    });

    const saved = await this.taiKhoanRepo.save(account);
    return {
      maTaiKhoan: saved.maTaiKhoan,
      tenDangNhap: saved.tenDangNhap,
      maVaiTro: saved.maVaiTro,
      vaiTro: role.tenVaiTro,
      maCuDan: saved.maCuDan,
      maNguoiCap,
      trangThai: saved.trangThai,
    };
  }
}
