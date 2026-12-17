import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MenuItemDocument = HydratedDocument<MenuItem>;

@Schema({ collection: 'menu_items', timestamps: true })
export class MenuItem {
  _id: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Category' })
  categoryId: Types.ObjectId;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ default: true })
  available: boolean;

  @Prop({ type: [String], default: [] })
  allergens: string[];

  @Prop({ default: 10, min: 0 })
  prepTimeMinutes: number;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ default: null, type: String })
  description?: string;
}

export const MenuItemSchema = SchemaFactory.createForClass(MenuItem);
