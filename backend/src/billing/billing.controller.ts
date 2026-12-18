import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UseGuards,
  Delete,
} from '@nestjs/common';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

class MeterReadingDto {
  @IsInt()
  maCanHo: number;

  @IsString()
  @IsNotEmpty()
  kyThang: string;

  @IsNumber()
  @Min(0)
  chiSoCu: number;

  @IsNumber()
  @Min(0)
  chiSoMoi: number;

  @IsOptional()
  @IsString()
  ngayGhi?: string;
}

class GenerateInvoiceDto {
  @IsInt()
  maCanHo: number;

  @IsString()
  @IsNotEmpty()
  kyThang: string;

  @IsOptional()
  @IsString()
  hanThanhToan?: string;
}

class CreateReceiptDto {
  @IsOptional()
  @IsNumber()
  soTienThu?: number;

  @IsOptional()
  @IsString()
  phuongThuc?: string;

  @IsOptional()
  @IsString()
  ghiChu?: string;
}

@Controller('billing')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  // LẬP hóa đơn:
  @Post('electricity')
  @Roles('BanQuanLy', 'KyThuatVien')
  recordElectricity(@Body() dto: MeterReadingDto) {
    return this.billingService.recordElectricity(dto);
  }

  @Post('water')
  @Roles('BanQuanLy', 'KyThuatVien')
  recordWater(@Body() dto: MeterReadingDto) {
    return this.billingService.recordWater(dto);
  }

  @Post('invoices/generate')
  @Roles('BanQuanLy')
  generateInvoice(@Body() dto: GenerateInvoiceDto) {
    return this.billingService.generateInvoice(dto);
  }

  @Get('invoices')
  @Roles('BanQuanLy', 'CuDan')
  getInvoices(
    @Request() req: { user: { vaiTro: string; maCuDan: number | null } },
  ) {
    return this.billingService.findInvoices(req.user);
  }

  @Post('invoices/:id/receipts')
  @Roles('BanQuanLy', 'CuDan')
  createReceipt(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateReceiptDto,
    @Request()
    req: {
      user: { maTaiKhoan: number; vaiTro: string; maCuDan: number | null };
    },
  ) {
    return this.billingService.createReceipt(
      id,
      dto,
      req.user.maTaiKhoan,
      req.user,
    );
  }
  @Get('invoices/:id/details')
  @Roles('BanQuanLy', 'CuDan')
  getInvoiceDetails(@Param('id', ParseIntPipe) id: number) {
    return this.billingService.getInvoiceDetails(id);
  }

  @Delete('invoices/:id')
  @Roles('BanQuanLy')
  deleteInvoice(@Param('id', ParseIntPipe) id: number) {
    return this.billingService.deleteInvoice(id);
  }
}
