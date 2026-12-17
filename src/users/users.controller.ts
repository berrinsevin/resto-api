import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../auth/role.enum';
import { PaginationDto, Paginated } from '../common/dto/pagination.dto';
import { UsersService } from './users.service';

@ApiBearerAuth()
@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(Role.Admin, Role.Manager)
  async findAll(@Query() pagination: PaginationDto): Promise<Paginated<any>> {
    const { data, count } = await this.usersService.findAll(pagination.start, pagination.length);
    return {
      draw: pagination.draw ?? 1,
      recordsTotal: count,
      recordsFiltered: count,
      data,
    };
  }

  @Get(':id')
  @Roles(Role.Admin, Role.Manager)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }
}
