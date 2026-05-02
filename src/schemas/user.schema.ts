import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum UserState {
  IDLE = 'IDLE',
  WAITING_NAME = 'WAITING_NAME',
  WAITING_PHONE = 'WAITING_PHONE',
  WAITING_LOCATION = 'WAITING_LOCATION',
  ORDERING = 'ORDERING',
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  telegramId: number;

  @Prop()
  firstName: string;

  @Prop()
  lastName: string;

  @Prop()
  username: string;

  @Prop()
  fullName: string;

  @Prop()
  phoneNumber: string;

  @Prop({ type: Object })
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };

  @Prop({ default: UserState.IDLE })
  state: UserState;

  @Prop({ default: false })
  isRegistered: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
