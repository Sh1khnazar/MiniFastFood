import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

export type CartDocument = Cart & Document

export interface CartItem {
	productId: Types.ObjectId
	productName: string
	price: number
	quantity: number
}

@Schema({ timestamps: true })
export class Cart {
	@Prop({ required: true, unique: true })
	telegramId: number

	@Prop({ type: Array, default: [] })
	items: CartItem[]

	@Prop()
	currentProductId: string
}

export const CartSchema = SchemaFactory.createForClass(Cart)
