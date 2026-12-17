import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsInt, IsMongoId, IsOptional, IsString, Min } from 'class-validator';

export class CreateReservationDto {
  @ApiProperty()
  @IsMongoId()
  customerId: string;

  @ApiProperty()
  @IsMongoId()
  tableId: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  partySize: number;

  @ApiProperty({ description: 'ISO datetime, inclusive start' })
  @Type(() => Date)
  @IsDate()
  startAt: Date;

  @ApiProperty({ description: 'ISO datetime, exclusive end' })
  @Type(() => Date)
  @IsDate()
  endAt: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}
