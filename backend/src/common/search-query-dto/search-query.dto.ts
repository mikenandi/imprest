import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsOptional, IsString } from 'class-validator';

export class SearchQueryDto {
  @ApiPropertyOptional({
    description: 'The number of items per page',
    default: 10,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => Number(value) || 10)
  perPage?: number;

  @ApiPropertyOptional({
    description: 'The page number to retrieve',
    default: 1,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => Number(value) || 1)
  page?: number;

  @ApiPropertyOptional({
    description:
      "The start date to filter records from. format: 'YYYY-MM-DD'. Example: '2024-01-15'",
  })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({
    description:
      "The max date to filter records to. format: 'YYYY-MM-DD'. Example: '2024-12-15'",
  })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional({
    description: "The sort order of the results. Can be 'asc' or 'desc'.",
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  orderBy?: 'asc' | 'desc' = 'desc';

  @ApiPropertyOptional({
    description: 'The search term to filter results',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
