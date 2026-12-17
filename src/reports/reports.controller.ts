import { Controller, DefaultValuePipe, Get, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../auth/role.enum';
import { ReportsService } from './reports.service';

@ApiBearerAuth()
@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('daily-sales')
  @Roles(Role.Admin, Role.Manager)
  dailySales() {
    return this.reportsService.dailySales();
  }

  @Get('top-items')
  @Roles(Role.Admin, Role.Manager)
  topItems(@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number) {
    return this.reportsService.topItems(limit);
  }

  @Get('revenue-by-waiter')
  @Roles(Role.Admin, Role.Manager)
  revenueByWaiter() {
    return this.reportsService.revenueByWaiter();
  }
}
