import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum OrderStatus {
  Open = 'open',
  Preparing = 'preparing',
  Served = 'served',
  Closed = 'closed',
  Cancelled = 'cancelled',
}

export interface OrderLine {
  menuItemId: Types.ObjectId;
  name: string;
  unitPrice: number;
  quantity: number;
  note?: string;
}

export type OrderDocument = HydratedDocument<Order>;

@Schema({ collection: 'orders', timestamps: true })
export class Order {
  _id: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Table' })
  tableId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  waiterId: Types.ObjectId;

  @Prop({
    type: [
      {
        menuItemId: { type: Types.ObjectId, ref: 'MenuItem', required: true },
        name: { type: String, required: true },
        unitPrice: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
        note: { type: String, default: null },
      },
    ],
    default: [],
  })
  items: OrderLine[];

  /** Percentage discount applied to the order, e.g. 10 means 10% off. */
  @Prop({ default: 0, min: 0, max: 100 })
  discountPercent: number;

  /** Tax rate as a fraction (e.g. 0.08 for 8%). */
  @Prop({ required: true, min: 0 })
  taxRate: number;

  /** Tip amount, in the same currency as the order. */
  @Prop({ default: 0, min: 0 })
  tip: number;

  @Prop({ default: 0, min: 0 })
  subtotal: number;

  @Prop({ default: 0, min: 0 })
  total: number;

  @Prop({ required: true, enum: Object.values(OrderStatus), default: OrderStatus.Open })
  status: OrderStatus;

  @Prop({ default: null, type: Date })
  closedAt?: Date;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
