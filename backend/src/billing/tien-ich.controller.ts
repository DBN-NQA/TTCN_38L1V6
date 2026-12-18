import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { TienIchService } from './tien-ich.service';

class CreateAmenityDto {
  @IsString()
  @IsNotEmpty()
  tenTienIch: string;

  @IsOptional()
  @IsString()
  moTa?: string;

  @IsNumber()
  @Min(0)
  phiThang: number;
}

class UpdateAmenityDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  tenTienIch?: string;

  @IsOptional()
  @IsString()
  moTa?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  phiThang?: number;

  @IsOptional()
  @IsIn(['Hoat dong', 'Tam ngung'])
  trangThai?: string;
}

@Controller('amenities')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TienIchController {
  constructor(private readonly service: TienIchService) {}

  @Get()
  @Roles('CuDan')
  listForResident(@Req() req: any) {
    return this.service.listForResident(req.user);
  }

  @Post(':id/register')
  @Roles('CuDan')
  register(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.service.register(id, req.user);
  }

  @Post(':id/cancel')
  @Roles('CuDan')
  cancel(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.service.cancel(id, req.user);
  }

  @Get('manage')
  @Roles('BanQuanLy')
  listForManager() {
    return this.service.listForManager();
  }

  @Post()
  @Roles('BanQuanLy')
  create(@Body() dto: CreateAmenityDto) {
    return this.service.createAmenity(dto);
  }

  @Patch(':id')
  @Roles('BanQuanLy')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAmenityDto) {
    return this.service.updateAmenity(id, dto);
  }
}
