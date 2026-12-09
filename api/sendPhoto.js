export default function handler(req, res) {
  const key = req.query.key;
  if (key !== process.env.SECRET_KEY) {
    return res.status(403).json({ error: 'Неверный ключ' });
  }

  const photo = req.query.photo;
  const text = req.query.text; // Это будет подписью к фото
  
  if (!photo) {
    return res.status(400).json({ error: 'Нет ссылки на фото' });
  }

  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.CHAT_ID;
  
  // Формируем запрос к Telegram API (метод sendPhoto)
  let url = `https://api.telegram.org/bot${token}/sendPhoto?chat_id=${chatId}&photo=${encodeURIComponent(photo)}`;
  
  // Если есть текст, добавляем его как подпись (caption)
  if (text) {
    url += `&caption=${encodeURIComponent(text)}`;
  }
  
  fetch(url)
    .then(r => r.json())
    .then(data => res.status(200).json(data))
    .catch(err => res.status(500).json({ error: err.message }));
}
