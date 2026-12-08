import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import * as bcrypt from "bcrypt";
import { CanHo } from "./entities/can-ho.entity";
import { HoGiaDinh } from "./entities/ho-gia-dinh.entity";
import { CuDan } from "./entities/cu-dan.entity";
import { TaiKhoan } from "../auth/entities/tai-khoan.entity";
import { VaiTro } from "../auth/entities/vai-tro.entity";

@Injectable()
export class ResidentsService {
  constructor(
    @InjectRepository(CanHo)
    private readonly canHoRepo: Repository<CanHo>,
    @InjectRepository(HoGiaDinh)
    private readonly hoGiaDinhRepo: Repository<HoGiaDinh>,
    @InjectRepository(CuDan)
    private readonly cuDanRepo: Repository<CuDan>,
    @InjectRepository(TaiKhoan)
    private readonly taiKhoanRepo: Repository<TaiKhoan>,
    @InjectRepository(VaiTro)
    private readonly vaiTroRepo: Repository<VaiTro>,
  ) {}

  findAllApartments() {
    return this.canHoRepo.find({ order: { maCanHo: "ASC" } });
  }

  findAllResidents() {
    return this.cuDanRepo.find({
      relations: {
        hoGiaDinh: {
          canHo: true,
        },
      },
      order: { maCuDan: "ASC" },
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
      throw new NotFoundException("Không tìm thấy hộ gia đình");
    }

    const resident = this.cuDanRepo.create({
      ...data,
      trangThaiDangKy: "Da xac thuc",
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
      throw new ConflictException("Tên đăng nhập đã tồn tại");
    }

    const role = await this.vaiTroRepo.findOne({
      where: { maVaiTro: dto.maVaiTro },
    });
    if (!role) {
      throw new BadRequestException("Mã vai trò không hợp lệ");
    }

    if (dto.maCuDan) {
      const cuDan = await this.cuDanRepo.findOne({
        where: { maCuDan: dto.maCuDan },
      });
      if (!cuDan) {
        throw new NotFoundException(
          "Không tìm thấy cư dân để liên kết tài khoản",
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
