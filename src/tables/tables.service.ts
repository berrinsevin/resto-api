import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Table, TableDocument, TableStatus } from './schemas/table.schema';
import { CreateTableDto } from './dto/create-table.dto';
import { QueryTablesDto } from './dto/query-tables.dto';

@Injectable()
export class TablesService {
  constructor(
    @InjectModel(Table.name, 'resto_db') private readonly model: Model<TableDocument>,
  ) {}

  async create(dto: CreateTableDto) {
    return this.model.create(dto);
  }

  async findAll(query: QueryTablesDto) {
    const filter: FilterQuery<TableDocument> = {};

    if (query.floor) filter.floor = query.floor;
    if (query.status) filter.status = query.status;
    if (query.minCapacity !== undefined) filter.capacity = { $gte: query.minCapacity };

    if (query.available !== undefined) {
      // "available" = the table is free right now.
      filter.status = query.available
        ? { $ne: TableStatus.Free }
        : TableStatus.Free;
    }

    return this.model.find(filter).sort({ number: 1 }).lean().exec();
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Table not found');
    const tbl = await this.model.findById(id).lean().exec();
    if (!tbl) throw new NotFoundException('Table not found');
    return tbl;
  }

  async setStatus(id: string, status: TableStatus) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Table not found');
    const res = await this.model.findByIdAndUpdate(id, { status }, { new: true }).lean().exec();
    if (!res) throw new NotFoundException('Table not found');
    return res;
  }
}
