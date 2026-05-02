import { registerAs } from '@nestjs/config'

export default registerAs('app', () => ({
	telegramToken: process.env.TELEGRAM_BOT_TOKEN,
	mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/fastfood_bot',
	adminChatId: process.env.ADMIN_CHAT_ID,
	port: parseInt(process.env.PORT, 10) || 3000,
}))
