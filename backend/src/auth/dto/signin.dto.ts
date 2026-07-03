import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class SigninDto {
  @ApiProperty({
    type: String,
    example: 'nandi@dusko.co.tz',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({
    minLength: 4,
    example: 'Password@123',
  })
  @IsNotEmpty()
  @MinLength(4)
  password: string;
}

export class MobileSigninDto {
  @ApiProperty({
    type: String,
    example: 'nandi@dusko.co.tz',
  })
  @IsNotEmpty()
  @IsNumberString()
  mobile: string;
}

export class VerifyOtpDto {
  @ApiProperty({
    type: String,
    example: 'cmldkitidhtihdfd',
  })
  @IsNotEmpty()
  @IsString()
  sessionToken: string;

  @ApiProperty({
    type: String,
    example: '123456',
  })
  @IsNotEmpty()
  @IsNumberString()
  otp: string;
}
