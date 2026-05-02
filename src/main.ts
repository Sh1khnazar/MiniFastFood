import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

async function bootstrap() {
	const logger = new Logger('Bootstrap')
	const app = await NestFactory.create(AppModule)

	const port = process.env.PORT || 3000
	await app.listen(port)

	logger.log(`🚀 FastFood Bot ishga tushdi!`)
	logger.log(`🌐 Port: ${port}`)
	logger.log(`🤖 Bot faol va buyurtmalarni qabul qilishga tayyor`)
}

bootstrap()
