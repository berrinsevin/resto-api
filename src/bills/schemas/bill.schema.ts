import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum PaymentMethod {
  Cash = 'cash',
  Card = 'card',
  Online = 'online',
}

export type BillDocument = HydratedDocument<Bill>;

@Schema({ collection: 'bills', timestamps: true })
export class Bill {
  _id: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Order' })
  orderId: Types.ObjectId;

  @Prop({ required: true, min: 0 })
  amount: number;

  @Prop({ default: 0, min: 0 })
  tip: number;

  @Prop({
    required: true,
    enum: Object.values(PaymentMethod),
    default: PaymentMethod.Cash,
  })
  method: PaymentMethod;

  @Prop({ default: false })
  paid: boolean;
}

export const BillSchema = SchemaFactory.createForClass(Bill);
