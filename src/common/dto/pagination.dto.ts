import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationDto {
  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  start?: number = 0;

  @ApiPropertyOptional({ default: 25, minimum: 1, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  length?: number = 25;

  @ApiPropertyOptional({ description: 'DataTables draw counter, echoed back' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  draw?: number = 1;
}

export interface Paginated<T> {
  draw: number;
  recordsFiltered: number;
  recordsTotal: number;
  data: T[];
}
