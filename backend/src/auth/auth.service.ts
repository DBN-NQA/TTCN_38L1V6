import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { JwtService } from "@nestjs/jwt";
import { Repository } from "typeorm";
import * as bcrypt from "bcrypt";
import { TaiKhoan } from "./entities/tai-khoan.entity";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(TaiKhoan)
    private readonly taiKhoanRepo: Repository<TaiKhoan>,
    private readonly jwtService: JwtService,
  ) {}

  async login(tenDangNhap: string, matKhau: string) {
    const user = await this.taiKhoanRepo.findOne({
      where: { tenDangNhap },
    });

    if (!user) {
      throw new UnauthorizedException("Sai tên đăng nhập hoặc mật khẩu");
    }

    if (user.trangThai !== 1) {
      throw new ForbiddenException(
        "Tài khoản đang bị khóa hoặc chưa kích hoạt",
      );
    }

    const isBcrypt =
      user.matKhau.startsWith("$2a$") || user.matKhau.startsWith("$2b$");
    const isValid = isBcrypt
      ? await bcrypt.compare(matKhau, user.matKhau)
      : matKhau === user.matKhau;

    if (!isValid) {
      throw new UnauthorizedException("Sai tên đăng nhập hoặc mật khẩu");
    }

    const vaiTro = user.vaiTro?.tenVaiTro || "CuDan";
    const payload = {
      sub: user.maTaiKhoan,
      tenDangNhap: user.tenDangNhap,
      vaiTro,
      maCuDan: user.maCuDan,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: {
        maTaiKhoan: user.maTaiKhoan,
        tenDangNhap: user.tenDangNhap,
        vaiTro,
        maCuDan: user.maCuDan,
      },
    };
  }

  async changePassword(
    maTaiKhoan: number,
    matKhauCu: string,
    matKhauMoi: string,
  ) {
    const user = await this.taiKhoanRepo.findOne({
      where: { maTaiKhoan },
    });

    if (!user) {
      throw new NotFoundException("Không tìm thấy tài khoản");
    }

    if (user.trangThai !== 1) {
      throw new ForbiddenException(
        "Tài khoản đang bị khóa hoặc chưa kích hoạt",
      );
    }

    const isBcrypt =
      user.matKhau.startsWith("$2a$") || user.matKhau.startsWith("$2b$");
    const isOldValid = isBcrypt
      ? await bcrypt.compare(matKhauCu, user.matKhau)
      : matKhauCu === user.matKhau;

    if (!isOldValid) {
      throw new UnauthorizedException("Mật khẩu hiện tại không đúng");
    }

    if (!matKhauMoi || matKhauMoi.length < 6) {
      throw new BadRequestException("Mật khẩu mới phải có ít nhất 6 ký tự");
    }

    user.matKhau = matKhauMoi;
    await this.taiKhoanRepo.save(user);

    return { message: "Đổi mật khẩu thành công" };
  }
}
