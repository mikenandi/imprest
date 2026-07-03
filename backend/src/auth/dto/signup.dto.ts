import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';
import { GenderEnum } from 'prisma/generated/prisma/client';

export class CustomerSignupDto {
  @ApiProperty({
    type: String,
  })
  @IsNotEmpty()
  @IsString()
  fullName: string;

  @ApiProperty({
    type: String,
  })
  @IsNotEmpty()
  @IsString()
  phone: string;

  @ApiProperty({
    type: String,
  })
  @IsNotEmpty()
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({
    type: String,
  })
  @IsNotEmpty()
  @IsEnum(GenderEnum)
  gender: GenderEnum;

  @ApiProperty({
    type: String,
    minLength: 6,
  })
  @IsString()
  regionId: string;

  @ApiProperty({
    type: String,
    minLength: 6,
  })
  @IsString()
  districtId: string;
}
