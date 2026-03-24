import telebot
import os
from dotenv import load_dotenv

load_dotenv()

TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")

if TELEGRAM_BOT_TOKEN:
    bot = telebot.TeleBot(TELEGRAM_BOT_TOKEN)
else:
    bot = None

def send_alert(chat_id: str, animal_type: str, timestamp: str, location: str, image_path: str = None):
    if not bot:
        print("Telegram bot not configured.")
        return
    
    caption = f"⚠️ *ALERT: WILD ANIMAL DETECTED* ⚠️\n\n" \
              f"🐾 *Animal:* {animal_type.capitalize()}\n" \
              f"🕒 *Time:* {timestamp}\n" \
              f"📍 *Location:* {location}\n\n" \
              f"🚨 Please stay indoors and be cautious!"

    try:
        if image_path and os.path.exists(image_path):
            with open(image_path, 'rb') as photo:
                bot.send_photo(chat_id, photo, caption=caption, parse_mode='Markdown')
        else:
            bot.send_message(chat_id, caption, parse_mode='Markdown')
        print(f"Alert sent to {chat_id}")
    except Exception as e:
        print(f"Failed to send Telegram alert: {e}")
