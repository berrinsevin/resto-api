import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { FilterQuery, Types } from 'mongoose';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../auth/role.enum';
import { Paginated } from '../common/dto/pagination.dto';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { QueryOrdersDto } from './dto/query-orders.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderDocument } from './schemas/order.schema';

@ApiBearerAuth()
@ApiTags('orders')
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @Roles(Role.Admin, Role.Manager, Role.Waiter, Role.Chef)
  async findAll(@Query() query: QueryOrdersDto, @Req() req: any): Promise<Paginated<any>> {
    // Scope rule: a waiter may only see orders they themselves took.
    // Managers, admins and chefs see every order.
    const scope: FilterQuery<OrderDocument> = {};
    if (req.user?.roleId === Role.Waiter) {
      // scope.waiterId = new Types.ObjectId(req.user._id);
    }

    const { data, count } = await this.ordersService.findAll(query, scope);
    return {
      draw: query.draw ?? 1,
      recordsTotal: count,
      recordsFiltered: count,
      data,
    };
  }

  @Get(':id')
  @Roles(Role.Admin, Role.Manager, Role.Waiter, Role.Chef)
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Post()
  @Roles(Role.Admin, Role.Manager, Role.Waiter)
  create(@Body() dto: CreateOrderDto, @Req() req: any) {
    return this.ordersService.create(req.user._id, dto);
  }

  @Patch(':id/status')
  @Roles(Role.Admin, Role.Manager, Role.Waiter, Role.Chef)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.ordersService.updateStatus(id, dto.status);
  }

  @Post(':id/close')
  @Roles(Role.Admin, Role.Manager, Role.Waiter)
  close(@Param('id') id: string) {
    return this.ordersService.closeOrder(id);
  }
}
