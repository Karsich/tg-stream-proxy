module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

    const {
    key, photoBase64, title, game, duration,
    startTime, endTime, peakViewers, peakTime,
    totalMessages, uniqueChatters, followCount, topChatter, topCount, raidList
  } = req.body || {};

    let raidArr = [];
  try { raidArr = JSON.parse(raidList || '[]'); } catch {}
  const raidLines = raidArr.length > 0
    ? raidArr.map(r => '🔥 Рейд от ' + r.user + ': ' + r.viewers + ' котят').join('\n') + '\n'
    : '';

  if (key !== process.env.SECRET_KEY) return res.status(403).json({ error: 'bad key' });

  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.PERSONAL_CHAT_ID;
  if (!token || !chatId) return res.status(500).json({ error: 'missing TELEGRAM_TOKEN or PERSONAL_CHAT_ID' });

  // Склонение котят
  function pluralize(n, one, few, many) {
    n = Math.abs(parseInt(n)) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }
  const pk = parseInt(peakViewers);
  const peakLabel = !isNaN(pk) ? pk + ' ' + pluralize(pk, 'котёнок', 'котёнка', 'котят') : (peakViewers || '—');

  const avg = (uniqueChatters > 0 && totalMessages > 0)
    ? Math.round(totalMessages / uniqueChatters) : 0;

  const topLine = (topChatter && topChatter !== '—' && topCount !== '0')
    ? '🏆 Самый активный котёнок: ' + topChatter + ' (' + topCount + ' сообщ.)'
    : '🏆 Все котята молчали — ты был самым активным! 💛';

  const caption =
    '🌙 <b>Стрим завершён</b>\n' +
    '📺 ' + (title || '—') + '\n' +
    '🎮 ' + (game || '—') + '\n\n' +
    '🕐 ' + (startTime || '—') + ' → ' + (endTime || '—') + '  (' + (duration || '—') + ')\n' +
    '👁 Пик: ' + peakLabel + '  📈 ' + (peakTime || '—') + '\n' +
    '💬 Сообщений: ' + totalMessages + '  👥 Котят: ' + uniqueChatters +
    (avg > 0 ? '  📊 ~' + avg + ' на котёнка' : '') + '\n' +
    '🔔 Фолловеров: ' + followCount + '\n' +
    raidLines +
    topLine;

  const form = new FormData();
  form.append('chat_id', chatId);
  form.append('parse_mode', 'HTML');

  let endpoint;
  if (photoBase64) {
    const buf = Buffer.from(photoBase64, 'base64');
    form.append('photo', new Blob([buf], { type: 'image/png' }), 'peak.png');
    form.append('caption', caption);
    endpoint = 'sendPhoto';
  } else {
    form.append('text', caption);
    endpoint = 'sendMessage';
  }

    // === Экспорт в Google Sheets (fire-and-forget, не ломает ответ) ===
  if (process.env.GOOGLE_SCRIPT_URL) {
    const params = new URLSearchParams({
      secret: process.env.SECRET_KEY,
      date: new Date().toISOString().slice(0, 10),
      startTime: startTime || '',
      endTime: endTime || '',
      duration: duration || '',
      game: game || '',
      title: title || '',
      peakViewers: peakViewers || '',
      peakTime: peakTime || '',
      totalMessages: totalMessages || '',
      uniqueChatters: uniqueChatters || '',
      followCount: followCount || '',
      raidList: (function(){ try { return JSON.parse(raidList||'[]').map(r=>r.user+':'+r.viewers).join('; '); } catch(e){ return ''; } })(),
      topChatter: topChatter || '',
      topCount: topCount || ''
    });

    fetch(process.env.GOOGLE_SCRIPT_URL + '?' + params.toString(), { method: 'GET' })
      .then(r => r.json())
      .then(d => console.log('Sheets export:', JSON.stringify(d)))
      .catch(err => console.log('Sheets export failed:', err.message));
  }
  
  try {
    const r = await fetch('https://api.telegram.org/bot' + token + '/' + endpoint,
      { method: 'POST', body: form });
    const data = await r.json();
    return res.status(200).json({ ok: data.ok, telegram: data });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
