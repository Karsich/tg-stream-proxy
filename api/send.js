export default function handler(req, res) {
  // Проверяем секретный ключ (защита от посторонних)
  const key = req.query.key;
  if (key !== process.env.SECRET_KEY) {
    return res.status(403).json({ error: 'Неверный ключ' });
  } 

  const text = req.query.text;
  if (!text) {
    return res.status(400).json({ error: 'Нет текста' });
  }

  // Токен и chat_id берутся из переменных окружения Vercel
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.CHAT_ID;
  
  const url = `https://api.telegram.org/bot${token}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(text)}`;
  
  fetch(url)
    .then(r => r.json())
    .then(data => res.status(200).json(data))
    .catch(err => res.status(500).json({ error: err.message }));
}
