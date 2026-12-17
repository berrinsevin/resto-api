import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Bill, BillDocument, PaymentMethod } from './schemas/bill.schema';

export interface CreateBillInput {
  orderId: Types.ObjectId;
  amount: number;
  tip?: number;
  method?: PaymentMethod;
}

@Injectable()
export class BillsService {
  constructor(
    @InjectModel(Bill.name, 'resto_db') private readonly model: Model<BillDocument>,
  ) {}

  async create(input: CreateBillInput) {
    return this.model.create({
      orderId: input.orderId,
      amount: input.amount,
      tip: input.tip ?? 0,
      method: input.method ?? PaymentMethod.Cash,
      paid: false,
    });
  }

  async findAll() {
    return this.model.find().sort({ createdAt: -1 }).lean().exec();
  }

  async findByOrder(orderId: string) {
    if (!Types.ObjectId.isValid(orderId)) return [];
    return this.model
      .find({ orderId: new Types.ObjectId(orderId) })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async markPaid(id: string, method: PaymentMethod) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Bill not found');
    const res = await this.model
      .findByIdAndUpdate(id, { paid: true, method }, { new: true })
      .lean()
      .exec();
    if (!res) throw new NotFoundException('Bill not found');
    return res;
  }
}
