import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

import { ResidentsService } from './residents.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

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

class CreateApartmentDto {
  @IsString()
  @IsNotEmpty()
  soCanHo: string;

  @IsInt()
  maToaNha: number;

  @IsOptional()
  @IsInt()
  tang?: number | null;

  @IsNumber()
  dienTich: number;

  @IsOptional()
  @IsString()
  trangThai?: string;
}

class CreateIncidentDto {
  @IsOptional()
  @IsInt()
  maCanHo?: number | null;

  @IsString()
  @IsNotEmpty()
  tieuDe: string;

  @IsOptional()
  @IsString()
  loaiSuCo?: string;

  @IsString()
  @IsNotEmpty()
  moTa: string;
}

class UpdateIncidentDto {
  @IsOptional()
  @IsString()
  trangThai?: string;

  @IsOptional()
  @IsString()
  phanHoiBQL?: string;
}

@Controller('residents')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ResidentsController {
  constructor(private readonly residentsService: ResidentsService) {}

  
  @Get('buildings')
  @Roles('BanQuanLy', 'KyThuatVien', 'CuDan')
  getBuildings() {
    return this.residentsService.findBuildings();
  }

  @Get('apartments')
  @Roles('BanQuanLy', 'KyThuatVien', 'CuDan')
  getApartments() {
    return this.residentsService.findAllApartments();
  }

  @Post('apartments')
  @Roles('BanQuanLy')
  createApartment(@Body() dto: CreateApartmentDto) {
    return this.residentsService.createApartment(dto);
  }

  @Get()
  @Roles('BanQuanLy')
  getResidents() {
    return this.residentsService.findAllResidents();
  }

  @Post()
  @Roles('BanQuanLy')
  createResident(@Body() dto: CreateResidentDto) {
    return this.residentsService.createResident(dto);
  }

  @Post('issue-account')
  @Roles('BanQuanLy')
  issueAccount(
    @Body() dto: IssueAccountDto,
    @Request() req: { user: { maTaiKhoan: number } },
  ) {
    return this.residentsService.issueAccount(dto, req.user.maTaiKhoan);
  }

  @Post('incidents')
  @Roles('BanQuanLy', 'CuDan')
  createIncident(@Req() req: any, @Body() dto: CreateIncidentDto) {
    return this.residentsService.createIncident(req.user, dto);
  }

  @Get('incidents')
  @Roles('BanQuanLy', 'CuDan')
  findIncidents(@Req() req: any) {
    return this.residentsService.findIncidents(req.user);
  }

  @Patch('incidents/:id')
  @Roles('BanQuanLy')
  updateIncident(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateIncidentDto,
  ) {
    return this.residentsService.updateIncident(id, dto);
  }
}
