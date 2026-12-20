import os
import logging
from fastapi import FastAPI, Request
from aiogram import Bot, Dispatcher, F
from aiogram.types import Message, Update

# Настройка логирования (чтобы видеть ошибки в логах Vercel)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

# Берем токен из переменных Vercel
BOT_TOKEN = os.getenv("TELEGRAM_TOKEN")
# ID чата из вашего запроса (можно также вынести в переменную окружения TARGET_CHAT_ID)
TARGET_CHAT_ID = int(os.getenv("TARGET_CHAT_ID", "-1005871943280"))
BANNED_STICKER_SET = "pack_8q0fqi_6174"

# Инициализация бота и диспетчера
bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

# === ЛОГИКА БАНА ===
@dp.message(F.sticker.set_name == BANNED_STICKER_SET, F.chat.id == TARGET_CHAT_ID)
async def handle_spam_sticker(message: Message):
    user_id = message.from_user.id
    user_name = message.from_user.username or message.from_user.first_name or "Аноним"
    user_mention = f"<a href='tg://user?id={user_id}'>{user_name}</a>"
    
    try:
        # 1. Удаляем стикер
        await message.delete()
        
        # 2. Баним и удаляем все прошлые сообщения спамера
        await message.chat.ban(user_id=user_id, revoke_messages=True)
        
        # 3. Пишем в чат требуемое сообщение
        notification_text = f"ПОЛЬЗОВАТЕЛЬ {user_mention} МУДОЗВОН И ИСПОЛЬЗОВАЛ ЗАПРЕТНЫЙ СТИКЕРПАК, В КАРЦЕР ЕГО!"
        await message.answer(notification_text, parse_mode="HTML")
        
        logger.info(f"✅ Успешно забанен: {user_id}")
    except Exception as e:
        logger.error(f"❌ Ошибка при бане {user_id}: {e}")

# === ОБРАБОТКА ВЕБХУКА ОТ TELEGRAM ===
@app.post("/")
async def webhook(request: Request):
    # Получаем JSON от Telegram
    data = await request.json()
    update = Update.model_validate(data, context={"bot": bot})
    
    # Передаем обновление в aiogram
    await dp.feed_webhook_update(bot, update)
    return {"ok": True}

# === УТИЛИТА ДЛЯ НАСТРОЙКИ ВЕБХУКА ===
@app.get("/setwebhook")
async def set_webhook():
    """
    Откройте этот адрес в браузере ПОСЛЕ деплоя, чтобы привязать Telegram к вашему сайту.
    """
    if not BOT_TOKEN:
        return {"error": "TELEGRAM_TOKEN not found in environment variables"}
    
    # Формируем URL вашего сайта на Vercel (замените YOUR_PROJECT_NAME на реальный)
    # Vercel автоматически подставит правильный URL, если использовать запрос, 
    # но для простоты мы возьмем его из заголовков или зададим вручную.
    host = request.headers.get("host")
    webhook_url = f"https://{host}/"
    
    response = await bot.set_webhook(url=webhook_url)
    return {"message": "Webhook set!", "details": response}
