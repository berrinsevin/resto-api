import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../auth/role.enum';
import { Paginated } from '../common/dto/pagination.dto';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { QueryReservationsDto } from './dto/query-reservations.dto';
import { ReservationStatus } from './schemas/reservation.schema';

@ApiBearerAuth()
@ApiTags('reservations')
@Controller('reservations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Get()
  @Roles(Role.Admin, Role.Manager, Role.Waiter)
  async findAll(@Query() query: QueryReservationsDto): Promise<Paginated<any>> {
    const { data, count } = await this.reservationsService.findAll(query);
    return {
      draw: query.draw ?? 1,
      recordsTotal: count,
      recordsFiltered: count,
      data,
    };
  }

  @Post()
  @Roles(Role.Admin, Role.Manager, Role.Waiter, Role.Customer)
  create(@Body() dto: CreateReservationDto) {
    return this.reservationsService.create(dto);
  }

  @Patch(':id/status')
  @Roles(Role.Admin, Role.Manager, Role.Waiter)
  setStatus(@Param('id') id: string, @Body('status') status: ReservationStatus) {
    return this.reservationsService.setStatus(id, status);
  }
}
