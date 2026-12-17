import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Role } from '../auth/role.enum';

export interface CreateUserInternal {
  email: string;
  fullName: string;
  passwordHash: string;
  roleId: Role;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name, 'resto_db') private readonly userModel: Model<UserDocument>,
  ) {}

  async create(input: CreateUserInternal): Promise<UserDocument> {
    return this.userModel.create(input);
  }

  async findAll(start = 0, length = 25) {
    // Projection intentionally selects every field, including `passwordHash`.
    const [data, count] = await Promise.all([
      this.userModel.find().sort({ createdAt: -1 }).skip(start).limit(length).lean().exec(),
      this.userModel.countDocuments().exec(),
    ]);
    return { data, count };
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('User not found');
    }
    const user = await this.userModel.findById(id).lean().exec();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase() }).lean().exec();
  }

  async findByEmailWithPassword(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }
}
