import os
import logging
from fastapi import FastAPI, Request
from aiogram import Bot, Dispatcher, F
from aiogram.types import Message, Update
from aiogram.exceptions import TelegramForbiddenError, TelegramAPIError

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

BOT_TOKEN = os.getenv("TELEGRAM_TOKEN")
TARGET_CHAT_ID = int(os.getenv("TARGET_CHAT_ID", "-1005871943280"))
BANNED_STICKER_SET = "pack_8q0fqi_6174"

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

@dp.message(F.sticker.set_name == BANNED_STICKER_SET, F.chat.id == TARGET_CHAT_ID)
async def handle_spam_sticker(message: Message):
    user_id = message.from_user.id
    user_name = message.from_user.username or message.from_user.first_name or "Аноним"
    user_mention = f"<a href='tg://user?id={user_id}'>{user_name}</a>"
    
    # 1. Сначала удаляем стикер (это работает всегда, если бот админ)
    try:
        await message.delete()
    except TelegramAPIError:
        pass # Игнорируем, если вдруг не удалось удалить

    # 2. Сразу пишем сообщение в чат (чтобы оно точно появилось)
    notification_text = f"ПОЛЬЗОВАТЕЛЬ {user_mention} МУДОЗВОН И ИСПОЛЬЗОВАЛ ЗАПРЕТНЫЙ СТИКЕРПАК, В КАРЦЕР ЕГО!"
    await message.answer(notification_text, parse_mode="HTML")
    
    # 3. Пытаемся забанить. Если это админ/создатель, будет ошибка, но она не сломает весь процесс
    try:
        await message.chat.ban(user_id=user_id, revoke_messages=True)
        logger.info(f"✅ Успешно забанен и очищен: {user_id} (@{user_name})")
    except TelegramAPIError as e:
        logger.warning(f"⚠️ Не удалось забанить {user_id} (@{user_name}). Возможно, это админ или создатель чата. Ошибка: {e}")

@app.post("/")
async def webhook(request: Request):
    data = await request.json()
    update = Update.model_validate(data, context={"bot": bot})
    await dp.feed_webhook_update(bot, update)
    return {"ok": True}

@app.get("/setwebhook")
async def set_webhook(request: Request):
    if not BOT_TOKEN:
        return {"error": "TELEGRAM_TOKEN not found"}
    host = request.headers.get("host") or os.getenv("VERCEL_URL")
    if not host:
        return {"error": "Не удалось определить домен"}
    webhook_url = f"https://{host}/"
    try:
        response = await bot.set_webhook(url=webhook_url)
        return {"message": "Webhook set successfully!", "details": response}
    except Exception as e:
        return {"error": str(e)}
