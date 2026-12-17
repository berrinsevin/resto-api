import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { MenuItem, MenuItemDocument } from './schemas/menu-item.schema';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { QueryMenuItemsDto } from './dto/query-menu-items.dto';

@Injectable()
export class MenuItemsService {
  constructor(
    @InjectModel(MenuItem.name, 'resto_db') private readonly model: Model<MenuItemDocument>,
  ) {}

  async create(dto: CreateMenuItemDto) {
    return this.model.create({
      ...dto,
      categoryId: new Types.ObjectId(dto.categoryId),
    });
  }

  async findAll(query: QueryMenuItemsDto) {
    const filter: FilterQuery<MenuItemDocument> = {};

    if (query.q) {
      filter.name = { $regex: query.q, $options: 'i' };
    }
    if (query.categoryId) {
      filter.categoryId = new Types.ObjectId(query.categoryId);
    }
    if (query.available !== undefined) {
      filter.available = query.available;
    }

    const start = query.start ?? 0;
    const length = query.length ?? 25;

    const [data, count] = await Promise.all([
      this.model.find(filter).sort({ name: 1 }).skip(start).limit(length).lean().exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    return { data, count };
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Menu item not found');
    const item = await this.model.findById(id).lean().exec();
    if (!item) throw new NotFoundException('Menu item not found');
    return item;
  }

  async findByIds(ids: string[]) {
    const objectIds = ids.filter((id) => Types.ObjectId.isValid(id)).map((id) => new Types.ObjectId(id));
    return this.model.find({ _id: { $in: objectIds }, isDeleted: false }).lean().exec();
  }

  async softDelete(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Menu item not found');
    const res = await this.model.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).lean().exec();
    if (!res) throw new NotFoundException('Menu item not found');
    return res;
  }
}
