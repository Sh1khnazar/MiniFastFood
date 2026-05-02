import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserState } from '../../schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async findOrCreate(telegramUser: any): Promise<UserDocument> {
    let user = await this.userModel.findOne({ telegramId: telegramUser.id });

    if (!user) {
      user = new this.userModel({
        telegramId: telegramUser.id,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name,
        username: telegramUser.username,
        state: UserState.IDLE,
      });
      await user.save();
    }

    return user;
  }

  async findByTelegramId(telegramId: number): Promise<UserDocument> {
    return this.userModel.findOne({ telegramId });
  }

  async updateState(telegramId: number, state: UserState): Promise<void> {
    await this.userModel.updateOne({ telegramId }, { state });
  }

  async updateName(telegramId: number, fullName: string): Promise<void> {
    await this.userModel.updateOne({ telegramId }, { fullName });
  }

  async updatePhone(telegramId: number, phoneNumber: string): Promise<void> {
    await this.userModel.updateOne({ telegramId }, { phoneNumber });
  }

  async updateLocation(
    telegramId: number,
    location: { latitude: number; longitude: number },
  ): Promise<void> {
    await this.userModel.updateOne(
      { telegramId },
      { location, isRegistered: true, state: UserState.IDLE },
    );
  }
}
