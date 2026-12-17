import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum ReservationStatus {
  Pending = 'pending',
  Confirmed = 'confirmed',
  Seated = 'seated',
  Cancelled = 'cancelled',
  NoShow = 'no_show',
}

export type ReservationDocument = HydratedDocument<Reservation>;

@Schema({ collection: 'reservations', timestamps: true })
export class Reservation {
  _id: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  customerId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Table' })
  tableId: Types.ObjectId;

  @Prop({ required: true, min: 1 })
  partySize: number;

  /** Reservation window start (inclusive) */
  @Prop({ required: true })
  startAt: Date;

  /** Reservation window end (exclusive) */
  @Prop({ required: true })
  endAt: Date;

  @Prop({
    required: true,
    enum: Object.values(ReservationStatus),
    default: ReservationStatus.Pending,
  })
  status: ReservationStatus;

  @Prop({ default: null, type: String })
  note?: string;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
