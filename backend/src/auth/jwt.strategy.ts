import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>("JWT_SECRET", "topap_secret_key_2026"),
    });
  }

  async validate(payload: any) {
    return {
      maTaiKhoan: payload.sub,
      tenDangNhap: payload.tenDangNhap,
      vaiTro: payload.vaiTro,
      maCuDan: payload.maCuDan,
    };
  }
}
