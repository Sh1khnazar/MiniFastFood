import { Markup } from 'telegraf';

export const MAIN_MENU_KEYBOARD = Markup.keyboard([
  ['🍔 Yeguliklar', '🥤 Ichimliklar'],
  ['🍰 Shirinliklar'],
  ['📦 Mening buyurtmalarim', '📞 Bog\'lanish'],
]).resize();

export const SHARE_PHONE_KEYBOARD = Markup.keyboard([
  [Markup.button.contactRequest('📱 Telefon raqamni ulashish')],
]).resize();

export const SHARE_LOCATION_KEYBOARD = Markup.keyboard([
  [Markup.button.locationRequest('📍 Joylashuvni ulashish')],
  ['⬅️ Orqaga'],
]).resize();

export function categoryProductsKeyboard(products: any[]) {
  const rows = [];
  for (let i = 0; i < products.length; i += 2) {
    const row = [products[i].nameUz];
    if (products[i + 1]) row.push(products[i + 1].nameUz);
    rows.push(row);
  }
  rows.push(['⬅️ Orqaga']);
  return Markup.keyboard(rows).resize();
}

export function productDetailInlineKeyboard(productId: string) {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🛒 Buyurtma berish', `order_${productId}`)],
    [Markup.button.callback('⬅️ Orqaga', 'back_to_menu')],
  ]);
}

export function cartKeyboard(productId: string) {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('➕', `qty_plus_${productId}`),
      Markup.button.callback('1️⃣', `qty_show_${productId}`),
      Markup.button.callback('➖', `qty_minus_${productId}`),
    ],
    [Markup.button.callback('✅ Tasdiqlash', `confirm_order_${productId}`)],
    [Markup.button.callback('❌ Bekor qilish', 'cancel_order')],
  ]);
}

export function orderStatusKeyboard(orderId: string) {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('✅ Qabul qilish', `admin_confirm_${orderId}`),
      Markup.button.callback('❌ Rad etish', `admin_cancel_${orderId}`),
    ],
    [
      Markup.button.callback('🍳 Tayyorlanmoqda', `admin_preparing_${orderId}`),
      Markup.button.callback('🚗 Yetkazilmoqda', `admin_delivering_${orderId}`),
    ],
    [Markup.button.callback('✅ Yetkazildi', `admin_delivered_${orderId}`)],
  ]);
}
