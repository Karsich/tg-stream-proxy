module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST only' });
  }

  const { key, photoBase64, caption } = req.body || {};
  if (key !== process.env.SECRET_KEY) {
    return res.status(403).json({ error: 'bad key' });
  }
  if (!photoBase64) {
    return res.status(400).json({ error: 'no photo' });
  }

  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.PERSONAL_CHAT_ID;
  if (!token || !chatId) {
    return res.status(500).json({ error: 'missing TELEGRAM_TOKEN or PERSONAL_CHAT_ID' });
  }

  // base64 → Buffer
  const imageBuffer = Buffer.from(photoBase64, 'base64');

  const form = new FormData();
  form.append('chat_id', chatId);
  form.append('photo', new Blob([imageBuffer], { type: 'image/png' }), 'peak.png');
  form.append('caption', caption || '📸 Момент пика зрителей');
  form.append('parse_mode', 'HTML');

  try {
    const r = await fetch('https://api.telegram.org/bot' + token + '/sendPhoto', {
      method: 'POST',
      body: form,
    });
    const data = await r.json();
    return res.status(200).json({ ok: data.ok, telegram: data });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
