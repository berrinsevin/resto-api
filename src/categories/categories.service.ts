import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name, 'resto_db') private readonly model: Model<CategoryDocument>,
  ) {}

  async create(dto: CreateCategoryDto) {
    return this.model.create(dto);
  }

  async findAll() {
    return this.model.find({ active: true }).sort({ sortOrder: 1, name: 1 }).lean().exec();
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Category not found');
    const cat = await this.model.findById(id).lean().exec();
    if (!cat) throw new NotFoundException('Category not found');
    return cat;
  }
}
