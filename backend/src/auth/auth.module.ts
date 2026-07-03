import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtModule } from "@nestjs/jwt";
import { JwtStratergy } from "./stratergy/jwt.stratergy";
import { AuthTokenService } from "./auth-token.service";

@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, AuthTokenService, JwtStratergy],
})
export class AuthModule {}
