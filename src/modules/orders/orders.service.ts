import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderStatus, OrderItem } from '../../schemas/order.schema';

export interface CreateOrderDto {
  telegramId: number;
  userId: Types.ObjectId;
  customerName: string;
  phoneNumber: string;
  location: { latitude: number; longitude: number };
  items: OrderItem[];
  totalPrice: number;
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async create(dto: CreateOrderDto): Promise<OrderDocument> {
    const order = new this.orderModel(dto);
    return order.save();
  }

  async findById(id: string): Promise<OrderDocument> {
    return this.orderModel.findById(id);
  }

  async updateStatus(id: string, status: OrderStatus): Promise<OrderDocument> {
    return this.orderModel.findByIdAndUpdate(id, { status }, { new: true });
  }

  async setAdminMessageId(id: string, messageId: number): Promise<void> {
    await this.orderModel.findByIdAndUpdate(id, { adminMessageId: messageId });
  }

  async findByUser(telegramId: number): Promise<OrderDocument[]> {
    return this.orderModel.find({ telegramId }).sort({ createdAt: -1 });
  }
}
