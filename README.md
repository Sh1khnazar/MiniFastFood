# 🍔 FastFood Yetkazib Berish Telegram Boti

NestJS + MongoDB + TypeScript yordamida yaratilgan to'liq Telegram bot.

## 📁 Loyiha Tuzilmasi

```
src/
├── config/
│   └── app.config.ts          # Konfiguratsiya
├── schemas/
│   ├── user.schema.ts         # Foydalanuvchi modeli
│   ├── product.schema.ts      # Mahsulot modeli
│   └── order.schema.ts        # Buyurtma modeli
├── modules/
│   ├── bot/
│   │   ├── bot.update.ts      # Asosiy bot handler
│   │   ├── bot.keyboards.ts   # Klaviaturalar
│   │   ├── bot.messages.ts    # Xabar shablonlari
│   │   └── bot.module.ts
│   ├── users/
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   ├── products/
│   │   ├── products.service.ts
│   │   └── products.module.ts
│   └── orders/
│       ├── orders.service.ts
│       └── orders.module.ts
├── app.module.ts
└── main.ts
```

## 🚀 Ishga Tushirish

### 1. O'rnatish

```bash
npm install
```

### 2. .env fayl yaratish

```bash
cp .env.example .env
```

`.env` faylini to'ldiring:
```
TELEGRAM_BOT_TOKEN=your_bot_token
MONGODB_URI=mongodb://localhost:27017/fastfood_bot
ADMIN_CHAT_ID=your_telegram_chat_id
PORT=3000
```

### 3. Development rejimida ishga tushirish

```bash
npm run start:dev
```

### 4. Docker bilan ishga tushirish

```bash
docker-compose up -d
```

## 🤖 Bot Funksiyalari

### Foydalanuvchi uchun:

| Funksiya | Tavsif |
|----------|---------|
| `/start` | Botni boshlash, ro'yxatdan o'tish |
| 📱 Telefon | Telegram orqali avtomatik ulashish |
| 📍 Joylashuv | GPS orqali manzil ulashish |
| 🍔 Yeguliklar | Burger, pizza, hot dog va boshqalar |
| 🥤 Ichimliklar | Coca-Cola, limonad, smoothie |
| 🍰 Shirinliklar | Tort, muzqaymoq, donut |
| 📦 Buyurtmalarim | Oxirgi buyurtmalar ro'yxati |

### Har bir mahsulotda:
- ✅ Nomi va narxi
- 📸 Rasmi
- 📝 Tavsifi  
- 🧪 Tarkibi
- 🛒 Buyurtma berish tugmasi (inline keyboard)
- ➕➖ Miqdor tanlash

### Admin uchun:
- 🆕 Yangi buyurtma bildirishnomasi
- 📍 Mijoz joylashuvi (xarita)
- 🔘 Buyurtma holatini yangilash tugmalari:
  - ✅ Qabul qilish
  - 🍳 Tayyorlanmoqda
  - 🚗 Yetkazilmoqda
  - ✅ Yetkazildi
  - ❌ Bekor qilish

## 📦 Kategoriyalar

| Kategoriya | Mahsulotlar |
|-----------|-------------|
| 🍔 Yeguliklar | Classic Burger, Margherita Pizza, French Fries, Hot Dog |
| 🥤 Ichimliklar | Coca-Cola, Fresh Limonad, Mango Smoothie |
| 🍰 Shirinliklar | Chocolate Cake, Ice Cream, Donut |

## 🛠 Texnologiyalar

- **NestJS** — Backend framework
- **MongoDB + Mongoose** — Ma'lumotlar bazasi
- **TypeScript** — Type-safe kod
- **nestjs-telegraf** — Telegram bot integratsiyasi
- **Telegraf** — Telegram Bot API

## ➕ Yangi Mahsulot Qo'shish

`products.service.ts` faylidagi `seedProducts()` metodiga yangi mahsulot qo'shing:

```typescript
{
  name: 'Product Name',
  nameUz: 'Mahsulot Nomi',
  price: 25000,
  description: 'Tavsif',
  ingredients: 'Tarkibi',
  imageUrl: 'https://rasm-url.com/rasm.jpg',
  category: ProductCategory.FOOD, // FOOD | DRINKS | SWEETS
}
```

## 📱 Admin Chat ID Olish

1. [@userinfobot](https://t.me/userinfobot) ga `/start` yuboring
2. U sizning `Chat ID` ingizni ko'rsatadi
3. Bu ID ni `.env` faylidagi `ADMIN_CHAT_ID` ga kiriting
