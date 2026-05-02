import { ProductDocument } from '../../schemas/product.schema';
import { OrderDocument } from '../../schemas/order.schema';

export const MESSAGES = {
  WELCOME: (name: string) => `
👋 Salom, ${name}!

🍔 <b>FastFood Bot</b>ga xush kelibsiz!

Sizga tez va qulay yetkazib berish xizmatini taqdim etamiz.

Avval, iltimos, ro'yxatdan o'ting.
  `,

  ASK_NAME: `
📝 <b>Ismingizni kiriting:</b>

(To'liq ism va familiyangizni yozing)
  `,

  ASK_PHONE: `
📱 <b>Telefon raqamingizni ulashing:</b>

Tugmani bosing yoki +998xxxxxxxxx formatida yozing.
  `,

  ASK_LOCATION: `
📍 <b>Joylashuvingizni ulashing:</b>

Yetkazib berish manzilini aniqlash uchun joylashuvingizni yuboring.
  `,

  REGISTRATION_COMPLETE: (name: string) => `
✅ <b>Ro'yxatdan o'tdingiz!</b>

Salom, ${name}! Endi buyurtma bera olasiz.

Quyidagi menyu orqali mahsulotlarni tanlang:
  `,

  MAIN_MENU: `
🏠 <b>Asosiy Menyu</b>

Quyidagi kategoriyalardan birini tanlang:
  `,

  SELECT_CATEGORY: (category: string) => `
📋 <b>${category}</b>

Quyidagi mahsulotlardan birini tanlang:
  `,

  PRODUCT_DETAIL: (product: ProductDocument) => `
🍽️ <b>${product.nameUz}</b>

💰 <b>Narxi:</b> ${product.price.toLocaleString()} so'm

📝 <b>Tavsif:</b>
${product.description}

🧪 <b>Tarkibi:</b>
${product.ingredients}

Buyurtma berish uchun quyidagi tugmani bosing 👇
  `,

  ORDER_CONFIRMED: (orderNumber: string, total: number) => `
✅ <b>Buyurtmangiz qabul qilindi!</b>

📋 <b>Buyurtma raqami:</b> #${orderNumber}
💰 <b>Jami:</b> ${total.toLocaleString()} so'm

⏳ Buyurtmangiz ko'rib chiqilmoqda. Tez orada siz bilan bog'lanamiz!
  `,

  NEW_ORDER_ADMIN: (order: OrderDocument, username: string) => `
🆕 <b>YANGI BUYURTMA!</b>

👤 <b>Mijoz:</b> ${order.customerName}
📱 <b>Telefon:</b> ${order.phoneNumber}
🔗 <b>Username:</b> @${username || 'Yo\'q'}

🛒 <b>Buyurtma:</b>
${order.items.map(item => `  • ${item.productName} x${item.quantity} = ${(item.price * item.quantity).toLocaleString()} so'm`).join('\n')}

💰 <b>JAMI:</b> ${order.totalPrice.toLocaleString()} so'm

🆔 <b>Buyurtma ID:</b> ${order._id}
  `,

  ORDER_STATUS_UPDATED: (status: string) => `
📦 <b>Buyurtma holati yangilandi:</b> ${status}
  `,

  CONTACT_INFO: `
📞 <b>Bog'lanish</b>

📍 Manzil: Toshkent shahri
📱 Telefon: +998 90 000 00 00
💬 Telegram: @fastfood_support
🕐 Ish vaqti: 09:00 - 22:00
  `,

  NO_ORDERS: `
📦 Sizda hali buyurtmalar mavjud emas.

Buyurtma berish uchun mahsulot tanlang!
  `,
};

export const STATUS_LABELS: Record<string, string> = {
  pending: '⏳ Kutilmoqda',
  confirmed: '✅ Qabul qilindi',
  preparing: '🍳 Tayyorlanmoqda',
  delivering: '🚗 Yetkazilmoqda',
  delivered: '✅ Yetkazildi',
  cancelled: '❌ Bekor qilindi',
};
