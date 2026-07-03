import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class ResetPasswordDto {
  @ApiProperty({
    type: String,
  })
  @IsString()
  token: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  @MinLength(6)
  newPassword: string;
}
