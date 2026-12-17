import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from "@nestjs/common";
import { IsNotEmpty, IsString } from "class-validator";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { RolesGuard } from "./roles.guard";
import { Roles } from "./roles.decorator";
import { ChangePasswordDto } from "./dto/change-password.dto";

class LoginDto {
  @IsString()
  @IsNotEmpty()
  tenDangNhap: string;

  @IsString()
  @IsNotEmpty()
  matKhau: string;
}

interface AuthRequest {
  user: {
    maTaiKhoan?: number;
    sub?: number;
    id?: number;
    tenDangNhap: string;
    vaiTro: string;
    maCuDan: number | null;
  };
}

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto.tenDangNhap, dto.matKhau);
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  getProfile(@Request() req: AuthRequest) {
    return req.user;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("BanQuanLy")
  @Get("admin-check")
  adminOnly(@Request() req: AuthRequest) {
    return {
      message: "Xin chào Ban Quản Lý",
      user: req.user,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("change-password")
  changePassword(@Request() req: AuthRequest, @Body() dto: ChangePasswordDto) {
    const maTaiKhoan = Number(
      req.user?.maTaiKhoan ?? req.user?.sub ?? req.user?.id,
    );
    return this.authService.changePassword(
      maTaiKhoan,
      dto.matKhauCu,
      dto.matKhauMoi,
    );
  }
}
