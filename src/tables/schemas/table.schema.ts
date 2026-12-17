import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum TableStatus {
  Free = 'free',
  Occupied = 'occupied',
  Cleaning = 'cleaning',
  Reserved = 'reserved',
}

export type TableDocument = HydratedDocument<Table>;

@Schema({ collection: 'tables', timestamps: true })
export class Table {
  _id: Types.ObjectId;

  @Prop({ required: true, unique: true })
  number: number;

  @Prop({ required: true, min: 1 })
  capacity: number;

  @Prop({ default: 'main' })
  floor: string;

  @Prop({ required: true, enum: Object.values(TableStatus), default: TableStatus.Free })
  status: TableStatus;
}

export const TableSchema = SchemaFactory.createForClass(Table);
