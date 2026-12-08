import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from "@nestjs/common";
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from "class-validator";
import { ResidentsService } from "./residents.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";

class CreateResidentDto {
  @IsInt()
  maHoGiaDinh: number;

  @IsString()
  @IsNotEmpty()
  hoTen: string;

  @IsOptional()
  @IsString()
  ngaySinh?: string;

  @IsOptional()
  @IsString()
  gioiTinh?: string;

  @IsOptional()
  @IsString()
  soCCCD?: string;

  @IsOptional()
  @IsString()
  soDienThoai?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  quanHeChuHo?: string;
}

class IssueAccountDto {
  @IsString()
  @IsNotEmpty()
  tenDangNhap: string;

  @IsString()
  @MinLength(6)
  matKhau: string;

  @IsInt()
  maVaiTro: number;

  @IsOptional()
  @IsInt()
  maCuDan?: number | null;
}

@Controller("residents")
@UseGuards(JwtAuthGuard, RolesGuard)
export class ResidentsController {
  constructor(private readonly residentsService: ResidentsService) {}

  @Get("apartments")
  @Roles("BanQuanLy", "KyThuatVien", "CuDan")
  getApartments() {
    return this.residentsService.findAllApartments();
  }

  @Get()
  @Roles("BanQuanLy")
  getResidents() {
    return this.residentsService.findAllResidents();
  }

  @Post()
  @Roles("BanQuanLy")
  createResident(@Body() dto: CreateResidentDto) {
    return this.residentsService.createResident(dto);
  }

  @Post("issue-account")
  @Roles("BanQuanLy")
  issueAccount(
    @Body() dto: IssueAccountDto,
    @Request() req: { user: { maTaiKhoan: number } },
  ) {
    return this.residentsService.issueAccount(dto, req.user.maTaiKhoan);
  }
}
