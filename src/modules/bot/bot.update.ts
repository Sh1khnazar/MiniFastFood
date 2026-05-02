import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Action, Context, Hears, InjectBot, On, Start, Update } from 'nestjs-telegraf'
import { Markup, Telegraf } from 'telegraf'
import { OrderStatus } from '../../schemas/order.schema'
import { ProductCategory } from '../../schemas/product.schema'
import { UserState } from '../../schemas/user.schema'
import { OrdersService } from '../orders/orders.service'
import { ProductsService } from '../products/products.service'
import { UsersService } from '../users/users.service'
import {
	MAIN_MENU_KEYBOARD,
	SHARE_LOCATION_KEYBOARD,
	SHARE_PHONE_KEYBOARD,
	categoryProductsKeyboard,
	orderStatusKeyboard,
	productDetailInlineKeyboard,
} from './bot.keyboards'
import { MESSAGES, STATUS_LABELS } from './bot.messages'

@Update()
@Injectable()
export class BotUpdate {
	private readonly logger = new Logger(BotUpdate.name)
	// Temp cart storage: { telegramId: { productId, quantity } }
	private tempCarts = new Map<number, { productId: string; quantity: number }>()

	constructor(
		@InjectBot() private bot: Telegraf,
		private configService: ConfigService,
		private usersService: UsersService,
		private productsService: ProductsService,
		private ordersService: OrdersService,
	) {}

	// ==================== /start ====================
	@Start()
	async onStart(@Context() ctx: any) {
		const tgUser = ctx.from
		const user = await this.usersService.findOrCreate(tgUser)

		if (!user.isRegistered) {
			await ctx.reply(MESSAGES.WELCOME(tgUser.first_name), { parse_mode: 'HTML' })
			await ctx.reply(MESSAGES.ASK_NAME, {
				parse_mode: 'HTML',
				...Markup.removeKeyboard(),
			})
			await this.usersService.updateState(tgUser.id, UserState.WAITING_NAME)
		} else {
			await ctx.reply(MESSAGES.MAIN_MENU, {
				parse_mode: 'HTML',
				...MAIN_MENU_KEYBOARD,
			})
		}
	}

	// ==================== YEGULIKLAR ====================
	@Hears('🍔 Yeguliklar')
	async onFood(@Context() ctx: any) {
		await this.showCategory(ctx, ProductCategory.FOOD, '🍔 Yeguliklar')
	}

	// ==================== ICHIMLIKLAR ====================
	@Hears('🥤 Ichimliklar')
	async onDrinks(@Context() ctx: any) {
		await this.showCategory(ctx, ProductCategory.DRINKS, '🥤 Ichimliklar')
	}

	// ==================== SHIRINLIKLAR ====================
	@Hears('🍰 Shirinliklar')
	async onSweets(@Context() ctx: any) {
		await this.showCategory(ctx, ProductCategory.SWEETS, '🍰 Shirinliklar')
	}

	// ==================== ORQAGA ====================
	@Hears('⬅️ Orqaga')
	async onBack(@Context() ctx: any) {
		await ctx.reply(MESSAGES.MAIN_MENU, {
			parse_mode: 'HTML',
			...MAIN_MENU_KEYBOARD,
		})
	}

	// ==================== BUYURTMALARIM ====================
	@Hears('📦 Mening buyurtmalarim')
	async onMyOrders(@Context() ctx: any) {
		const orders = await this.ordersService.findByUser(ctx.from.id)
		if (!orders.length) {
			return ctx.reply(MESSAGES.NO_ORDERS, { parse_mode: 'HTML' })
		}

		const ordersList = orders
			.slice(0, 5)
			.map((order, i) => {
				return `${i + 1}. #${(order._id as any).toString().slice(-6).toUpperCase()} — ${STATUS_LABELS[order.status]} — ${order.totalPrice.toLocaleString()} so'm`
			})
			.join('\n')

		await ctx.reply(`📦 <b>So'nggi buyurtmalaringiz:</b>\n\n${ordersList}`, {
			parse_mode: 'HTML',
		})
	}

	// ==================== BOG'LANISH ====================
	@Hears("📞 Bog'lanish")
	async onContact(@Context() ctx: any) {
		await ctx.reply(MESSAGES.CONTACT_INFO, { parse_mode: 'HTML' })
	}

	// ==================== TEXT MESSAGES ====================
	@On('text')
	async onText(@Context() ctx: any) {
		const user = await this.usersService.findByTelegramId(ctx.from.id)
		if (!user) return

		const text = ctx.message.text

		// State machine
		if (user.state === UserState.WAITING_NAME) {
			await this.usersService.updateName(ctx.from.id, text)
			await this.usersService.updateState(ctx.from.id, UserState.WAITING_PHONE)
			await ctx.reply(MESSAGES.ASK_PHONE, {
				parse_mode: 'HTML',
				...SHARE_PHONE_KEYBOARD,
			})
			return
		}

		if (user.state === UserState.WAITING_PHONE) {
			// Manual phone number entry
			const phoneRegex = /^(\+998|998|0)[0-9]{9}$/
			if (phoneRegex.test(text.replace(/\s/g, ''))) {
				await this.usersService.updatePhone(ctx.from.id, text)
				await this.usersService.updateState(ctx.from.id, UserState.WAITING_LOCATION)
				await ctx.reply(MESSAGES.ASK_LOCATION, {
					parse_mode: 'HTML',
					...SHARE_LOCATION_KEYBOARD,
				})
			} else {
				await ctx.reply("❌ Noto'g'ri format. +998xxxxxxxxx shaklida kiriting yoki tugmani bosing.")
			}
			return
		}

		// Check if text matches a product name
		if (user.isRegistered) {
			const allCategories = [ProductCategory.FOOD, ProductCategory.DRINKS, ProductCategory.SWEETS]
			for (const cat of allCategories) {
				const products = await this.productsService.findByCategory(cat)
				const product = products.find(p => p.nameUz === text)
				if (product) {
					await this.sendProductDetail(ctx, product)
					return
				}
			}
		}
	}

	// ==================== CONTACT (phone share) ====================
	@On('contact')
	async onContact2(@Context() ctx: any) {
		const phone = ctx.message.contact.phone_number
		await this.usersService.updatePhone(ctx.from.id, phone)
		await this.usersService.updateState(ctx.from.id, UserState.WAITING_LOCATION)
		await ctx.reply(MESSAGES.ASK_LOCATION, {
			parse_mode: 'HTML',
			...SHARE_LOCATION_KEYBOARD,
		})
	}

	// ==================== LOCATION ====================
	@On('location')
	async onLocation(@Context() ctx: any) {
		const user = await this.usersService.findByTelegramId(ctx.from.id)
		if (!user) return

		const { latitude, longitude } = ctx.message.location
		await this.usersService.updateLocation(ctx.from.id, { latitude, longitude })

		await ctx.reply(MESSAGES.REGISTRATION_COMPLETE(user.fullName || ctx.from.first_name), {
			parse_mode: 'HTML',
			...MAIN_MENU_KEYBOARD,
		})
	}

	// ==================== ORDER ACTION ====================
	@Action(/order_(.+)/)
	async onOrderAction(@Context() ctx: any) {
		const productId = ctx.match[1]
		const user = await this.usersService.findByTelegramId(ctx.from.id)

		if (!user || !user.isRegistered) {
			await ctx.answerCbQuery("❌ Avval ro'yxatdan o'ting!")
			return
		}

		this.tempCarts.set(ctx.from.id, { productId, quantity: 1 })
		const product = await this.productsService.findById(productId)

		await ctx.answerCbQuery()
		await ctx.reply(
			`🛒 <b>${product.nameUz}</b>\n\n💰 Narxi: ${product.price.toLocaleString()} so'm\n\nMiqdorni tanlang va tasdiqlang:`,
			{
				parse_mode: 'HTML',
				...Markup.inlineKeyboard([
					[
						Markup.button.callback('➖', `qty_minus_${productId}`),
						Markup.button.callback('1️⃣', `qty_show_${productId}`),
						Markup.button.callback('➕', `qty_plus_${productId}`),
					],
					[Markup.button.callback('✅ Buyurtma berish', `confirm_order_${productId}`)],
					[Markup.button.callback('❌ Bekor qilish', 'cancel_order')],
				]),
			},
		)
	}

	@Action(/qty_plus_(.+)/)
	async onQtyPlus(@Context() ctx: any) {
		const productId = ctx.match[1]
		const cart = this.tempCarts.get(ctx.from.id) || { productId, quantity: 0 }
		cart.quantity = Math.min(cart.quantity + 1, 10)
		this.tempCarts.set(ctx.from.id, cart)
		await ctx.answerCbQuery(`Miqdor: ${cart.quantity}`)
		await ctx.editMessageReplyMarkup({
			inline_keyboard: this.buildQtyKeyboard(productId, cart.quantity),
		})
	}

	@Action(/qty_minus_(.+)/)
	async onQtyMinus(@Context() ctx: any) {
		const productId = ctx.match[1]
		const cart = this.tempCarts.get(ctx.from.id) || { productId, quantity: 1 }
		cart.quantity = Math.max(cart.quantity - 1, 1)
		this.tempCarts.set(ctx.from.id, cart)
		await ctx.answerCbQuery(`Miqdor: ${cart.quantity}`)
		await ctx.editMessageReplyMarkup({
			inline_keyboard: this.buildQtyKeyboard(productId, cart.quantity),
		})
	}

	@Action(/qty_show_(.+)/)
	async onQtyShow(@Context() ctx: any) {
		const cart = this.tempCarts.get(ctx.from.id)
		await ctx.answerCbQuery(`Hozirgi miqdor: ${cart?.quantity || 1}`)
	}

	@Action(/confirm_order_(.+)/)
	async onConfirmOrder(@Context() ctx: any) {
		const productId = ctx.match[1]
		const user = await this.usersService.findByTelegramId(ctx.from.id)
		const cart = this.tempCarts.get(ctx.from.id) || { productId, quantity: 1 }
		const product = await this.productsService.findById(productId)

		if (!product) {
			await ctx.answerCbQuery('❌ Mahsulot topilmadi')
			return
		}

		const total = product.price * cart.quantity
		const order = await this.ordersService.create({
			telegramId: ctx.from.id,
			userId: user._id as any,
			customerName: user.fullName || ctx.from.first_name,
			phoneNumber: user.phoneNumber,
			location: user.location,
			items: [
				{
					productId: product._id as any,
					productName: product.nameUz,
					price: product.price,
					quantity: cart.quantity,
				},
			],
			totalPrice: total,
		})

		this.tempCarts.delete(ctx.from.id)

		const orderId = (order._id as any).toString().slice(-6).toUpperCase()
		await ctx.answerCbQuery('✅ Buyurtma berildi!')
		await ctx.reply(MESSAGES.ORDER_CONFIRMED(orderId, total), { parse_mode: 'HTML' })

		// Notify admin
		await this.notifyAdmin(order, ctx.from.username)
	}

	@Action('cancel_order')
	async onCancelOrder(@Context() ctx: any) {
		this.tempCarts.delete(ctx.from.id)
		await ctx.answerCbQuery('❌ Buyurtma bekor qilindi')
		await ctx.deleteMessage()
	}

	@Action('back_to_menu')
	async onBackToMenu(@Context() ctx: any) {
		await ctx.answerCbQuery()
		await ctx.reply(MESSAGES.MAIN_MENU, { parse_mode: 'HTML', ...MAIN_MENU_KEYBOARD })
	}

	// ==================== ADMIN ACTIONS ====================
	@Action(/admin_confirm_(.+)/)
	async onAdminConfirm(@Context() ctx: any) {
		await this.updateOrderStatus(ctx, ctx.match[1], OrderStatus.CONFIRMED, '✅ Qabul qilindi')
	}

	@Action(/admin_cancel_(.+)/)
	async onAdminCancel(@Context() ctx: any) {
		await this.updateOrderStatus(ctx, ctx.match[1], OrderStatus.CANCELLED, '❌ Bekor qilindi')
	}

	@Action(/admin_preparing_(.+)/)
	async onAdminPreparing(@Context() ctx: any) {
		await this.updateOrderStatus(ctx, ctx.match[1], OrderStatus.PREPARING, '🍳 Tayyorlanmoqda')
	}

	@Action(/admin_delivering_(.+)/)
	async onAdminDelivering(@Context() ctx: any) {
		await this.updateOrderStatus(ctx, ctx.match[1], OrderStatus.DELIVERING, '🚗 Yetkazilmoqda')
	}

	@Action(/admin_delivered_(.+)/)
	async onAdminDelivered(@Context() ctx: any) {
		await this.updateOrderStatus(ctx, ctx.match[1], OrderStatus.DELIVERED, '✅ Yetkazildi')
	}

	// ==================== PRIVATE HELPERS ====================
	private async showCategory(ctx: any, category: ProductCategory, title: string) {
		const products = await this.productsService.findByCategory(category)
		if (!products.length) {
			return ctx.reply('❌ Hozircha bu kategoriyada mahsulotlar mavjud emas.')
		}

		await ctx.reply(MESSAGES.SELECT_CATEGORY(title), {
			parse_mode: 'HTML',
			...categoryProductsKeyboard(products),
		})
	}

	private async sendProductDetail(ctx: any, product: any) {
		try {
			if (product.imageUrl) {
				await ctx.replyWithPhoto(product.imageUrl, {
					caption: MESSAGES.PRODUCT_DETAIL(product),
					parse_mode: 'HTML',
					...productDetailInlineKeyboard(product._id.toString()),
				})
			} else {
				await ctx.reply(MESSAGES.PRODUCT_DETAIL(product), {
					parse_mode: 'HTML',
					...productDetailInlineKeyboard(product._id.toString()),
				})
			}
		} catch {
			await ctx.reply(MESSAGES.PRODUCT_DETAIL(product), {
				parse_mode: 'HTML',
				...productDetailInlineKeyboard(product._id.toString()),
			})
		}
	}

	private buildQtyKeyboard(productId: string, qty: number) {
		const qtyEmoji = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟']
		return [
			[
				{ text: '➖', callback_data: `qty_minus_${productId}` },
				{ text: qtyEmoji[qty] || `${qty}`, callback_data: `qty_show_${productId}` },
				{ text: '➕', callback_data: `qty_plus_${productId}` },
			],
			[{ text: '✅ Buyurtma berish', callback_data: `confirm_order_${productId}` }],
			[{ text: '❌ Bekor qilish', callback_data: 'cancel_order' }],
		]
	}

	private async notifyAdmin(order: any, username: string) {
		const adminChatId = this.configService.get('app.adminChatId')
		if (!adminChatId) return

		try {
			const msg = await this.bot.telegram.sendMessage(
				adminChatId,
				MESSAGES.NEW_ORDER_ADMIN(order, username),
				{
					parse_mode: 'HTML',
					...orderStatusKeyboard(order._id.toString()),
				} as any,
			)
			await this.ordersService.setAdminMessageId(order._id.toString(), msg.message_id)

			// Send location to admin
			if (order.location?.latitude) {
				await this.bot.telegram.sendLocation(
					adminChatId,
					order.location.latitude,
					order.location.longitude,
				)
			}
		} catch (err) {
			this.logger.error('Admin xabari yuborishda xato:', err.message)
		}
	}

	private async updateOrderStatus(ctx: any, orderId: string, status: OrderStatus, label: string) {
		try {
			await this.ordersService.updateStatus(orderId, status)
			await ctx.answerCbQuery(`${label}`)
			await ctx.editMessageReplyMarkup({
				inline_keyboard: [[{ text: `📌 Holat: ${label}`, callback_data: 'noop' }]],
			})
		} catch (err) {
			await ctx.answerCbQuery('❌ Xato yuz berdi')
		}
	}
}
