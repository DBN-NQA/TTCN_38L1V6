import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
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

    // Hỗ trợ cả mật khẩu đã hash bcrypt lẫn mật khẩu plain text tạm thời nếu seed mẫu chưa hash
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
}
