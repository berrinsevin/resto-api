import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { TableStatus } from '../schemas/table.schema';

export class CreateTableDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  number: number;

  @ApiProperty()
  @IsInt()
  @Min(1)
  capacity: number;

  @ApiPropertyOptional({ default: 'main' })
  @IsOptional()
  @IsString()
  floor?: string;

  @ApiPropertyOptional({ enum: TableStatus, default: TableStatus.Free })
  @IsOptional()
  @IsEnum(TableStatus)
  status?: TableStatus;
}
