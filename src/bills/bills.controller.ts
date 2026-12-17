import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../auth/role.enum';
import { BillsService } from './bills.service';
import { PaymentMethod } from './schemas/bill.schema';

@ApiBearerAuth()
@ApiTags('bills')
@Controller('bills')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BillsController {
  constructor(private readonly billsService: BillsService) {}

  @Get()
  @Roles(Role.Admin, Role.Manager, Role.Waiter)
  findAll() {
    return this.billsService.findAll();
  }

  @Get('by-order/:orderId')
  @Roles(Role.Admin, Role.Manager, Role.Waiter)
  findByOrder(@Param('orderId') orderId: string) {
    return this.billsService.findByOrder(orderId);
  }

  @Patch(':id/pay')
  @Roles(Role.Admin, Role.Manager, Role.Waiter)
  pay(@Param('id') id: string, @Body('method') method: PaymentMethod) {
    return this.billsService.markPaid(id, method);
  }
}
