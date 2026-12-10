module.exports = async function handler(req, res) {
  const { ImageResponse } = await import('@vercel/og');
  const React = await import('react');
  const h = React.createElement;

  if (req.query.key !== process.env.SECRET_KEY) {
    return res.status(403).json({ error: 'Неверный ключ' });
  }

  const twitchUser = req.query.twitchUser || 'streamer';
  const CAT_X = 1170;
  const CAT_Y = 118;

  const [f800, f700, f400] = await Promise.all([
    fetch('https://fonts.gstatic.com/s/nunito/v32/XRXI3I6Li01BKofiOc5wtlZ2di8HDDsmRTM9jo7eTWk.ttf').then(r => r.arrayBuffer()),
    fetch('https://fonts.gstatic.com/s/nunito/v32/XRXI3I6Li01BKofiOc5wtlZ2di8HDFwmRTM9jo7eTWk.ttf').then(r => r.arrayBuffer()),
    fetch('https://fonts.gstatic.com/s/nunito/v32/XRXI3I6Li01BKofiOc5wtlZ2di8HDLshRTM9jo7eTWk.ttf').then(r => r.arrayBuffer()),
  ]);

  const bricks = [];
  const bw = 96, bh = 40, gp = 4;
  const cols = Math.ceil(1280 / (bw + gp)) + 1;
  const rows = Math.ceil(720 / (bh + gp)) + 1;
  const pal = ['#3a2414', '#2e1a0e', '#251608'];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw / 2);
    for (let c = 0; c < cols; c++) {
      bricks.push(h('rect', {
        x: c * (bw + gp) - off - gp, y: r * (bh + gp) - gp,
        width: bw, height: bh, rx: 2, fill: pal[(r * 7 + c * 13) % 3],
      }));
    }
  }

  const element = h('div', {
    style: { width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: '#0a0502', fontFamily: 'Nunito', color: '#fff', display: 'flex' },
  }, [
    h('svg', { width: 1280, height: 720, style: { position: 'absolute', top: 0, left: 0 } }, bricks),

    h('svg', { width: 1280, height: 720, style: { position: 'absolute', top: 0, left: 0, zIndex: 2 } }, [
      h('defs', null, [
        h('filter', { id: 'softBlur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, [
          h('feGaussianBlur', { stdDeviation: '20' }),
        ]),
        h('filter', { id: 'vigBlur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, [
          h('feGaussianBlur', { stdDeviation: '80' }),
        ]),
        h('radialGradient', { id: 'vig', gradientUnits: 'userSpaceOnUse', cx: CAT_X, cy: CAT_Y, r: 620 }, [
          h('stop', { offset: '0%', stopColor: '#000', stopOpacity: 0 }),
          h('stop', { offset: '30%', stopColor: '#000', stopOpacity: 0.2 }),
          h('stop', { offset: '55%', stopColor: '#000', stopOpacity: 0.6 }),
          h('stop', { offset: '80%', stopColor: '#000', stopOpacity: 0.9 }),
          h('stop', { offset: '100%', stopColor: '#000', stopOpacity: 0.98 }),
        ]),
      ]),
      h('rect', { x: 0, y: 0, width: 1280, height: 720, fill: 'url(#vig)', filter: 'url(#vigBlur)' }),
    ]),

    // Погасшая лампа с тлеющей нитью
    h('svg', { viewBox: '0 0 200 260', width: 160, height: 200,
      style: { position: 'absolute', top: -36, left: 560, zIndex: 8 } }, [
      h('rect', { x: 85, y: 0, width: 30, height: 12, fill: '#2a1a0a', rx: 2 }),
      h('line', { x1: 100, y1: 12, x2: 100, y2: 130, stroke: '#1a0f06', strokeWidth: 3 }),
      h('line', { x1: 100, y1: 12, x2: 100, y2: 130, stroke: '#3a2414', strokeWidth: 1.5 }),
      h('path', { d: 'M85 130 L115 130 L112 155 L88 155 Z', fill: '#4a3020', stroke: '#2a1a0a', strokeWidth: 1.5 }),
      h('line', { x1: 87, y1: 138, x2: 113, y2: 138, stroke: '#2a1a0a', strokeWidth: 1 }),
      h('line', { x1: 87, y1: 146, x2: 113, y2: 146, stroke: '#2a1a0a', strokeWidth: 1 }),
      h('path', { d: 'M88 155 Q88 170 78 185 Q68 200 75 220 Q82 235 100 238 Q118 235 125 220 Q132 200 122 185 Q112 170 112 155 Z', fill: '#241a12', opacity: 0.95 }),
      h('path', { d: 'M92 160 Q92 172 84 185 Q76 198 82 215 Q88 228 100 230 Q112 228 118 215 Q124 198 116 185 Q108 172 108 160 Z', fill: '#2e2016', opacity: 0.8 }),
      h('circle', { cx: 100, cy: 195, r: 10, fill: '#ff8c2a', opacity: 0.2, filter: 'url(#softBlur)' }),
      h('path', { d: 'M95 175 Q98 185 100 195 Q102 185 105 175', stroke: '#c45210', strokeWidth: 1.5, fill: 'none', strokeLinecap: 'round' }),
      h('path', { d: 'M97 180 Q100 190 103 180', stroke: '#ff8c2a', strokeWidth: 1, fill: 'none', strokeLinecap: 'round' }),
      h('ellipse', { cx: 92, cy: 195, rx: 4, ry: 12, fill: '#fff', opacity: 0.12 }),
    ]),

    // Бейдж END
    h('div', { style: { position: 'absolute', top: 60, left: 80, display: 'flex', alignItems: 'center', gap: 12, zIndex: 10 } }, [
      h('div', { style: { fontSize: 38, fontWeight: 800, letterSpacing: 4, color: '#FFB74D', textShadow: '0 2px 4px rgba(0,0,0,0.9)' } }, '🌙 END'),
    ]),

    // Котик
    h('div', { style: { position: 'absolute', top: 48, right: 40, width: 140, height: 140, borderRadius: '50%',
      background: 'radial-gradient(circle at 50% 40%, #ffb347 0%, #ff8c2a 70%, #e06a15 100%)',
      border: '4px solid #c45210', boxShadow: '0 0 12px rgba(255,183,77,0.25)', zIndex: 10,
      display: 'flex', alignItems: 'center', justifyContent: 'center' } }, [
      h('svg', { viewBox: '0 0 200 200', width: 140, height: 140 }, [
        h('path', { d: 'M55 75 L70 35 L90 65 Z', fill: '#ff8c2a', stroke: '#c45210', strokeWidth: 3, strokeLinejoin: 'round' }),
        h('path', { d: 'M145 75 L130 35 L110 65 Z', fill: '#ff8c2a', stroke: '#c45210', strokeWidth: 3, strokeLinejoin: 'round' }),
        h('path', { d: 'M62 70 L72 45 L85 67 Z', fill: '#ffb347' }),
        h('path', { d: 'M138 70 L128 45 L115 67 Z', fill: '#ffb347' }),
        h('path', { d: 'M95 55 Q100 65 105 55', stroke: '#c45210', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' }),
        h('path', { d: 'M88 50 Q93 62 98 50', stroke: '#c45210', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' }),
        h('path', { d: 'M102 50 Q107 62 112 50', stroke: '#c45210', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' }),
        h('ellipse', { cx: 75, cy: 115, rx: 10, ry: 7, fill: '#ffb347', opacity: 0.5 }),
        h('ellipse', { cx: 125, cy: 115, rx: 10, ry: 7, fill: '#ffb347', opacity: 0.5 }),
        h('ellipse', { cx: 82, cy: 95, rx: 7, ry: 9, fill: '#1a0f06' }),
        h('ellipse', { cx: 118, cy: 95, rx: 7, ry: 9, fill: '#1a0f06' }),
        h('circle', { cx: 84, cy: 92, r: 2.5, fill: '#fff' }),
        h('circle', { cx: 120, cy: 92, r: 2.5, fill: '#fff' }),
        h('path', { d: 'M95 110 L105 110 L100 117 Z', fill: '#c45210' }),
        h('path', { d: 'M100 117 Q95 123 90 121', stroke: '#1a0f06', strokeWidth: 2, fill: 'none', strokeLinecap: 'round' }),
        h('path', { d: 'M100 117 Q105 123 110 121', stroke: '#1a0f06', strokeWidth: 2, fill: 'none', strokeLinecap: 'round' }),
        h('line', { x1: 60, y1: 115, x2: 85, y2: 118, stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' }),
        h('line', { x1: 60, y1: 125, x2: 85, y2: 125, stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' }),
        h('line', { x1: 140, y1: 115, x2: 115, y2: 118, stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' }),
        h('line', { x1: 140, y1: 125, x2: 115, y2: 125, stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' }),
      ]),
    ]),

    // Контент: прощание
    h('div', { style: { position: 'absolute', top: 300, left: 80, width: 760, zIndex: 10,
      display: 'flex', flexDirection: 'column' } }, [
      h('div', { style: { fontSize: 72, fontWeight: 800, lineHeight: 1.08, color: '#fff',
        textShadow: '0 4px 8px rgba(0,0,0,0.9)', letterSpacing: -1, marginBottom: 24 } },
        'Спасибо за просмотр!'),
      h('div', { style: { fontSize: 44, fontWeight: 700, color: '#FFB74D',
        textShadow: '0 3px 6px rgba(0,0,0,0.9)', marginBottom: 12 } },
        'До новых встреч!'),
      h('div', { style: { fontFamily: 'Nunito', fontWeight: 400, fontSize: 26,
        color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 4px rgba(0,0,0,0.9)' } },
        'twitch.tv/' + twitchUser),
    ]),

    // CTA
    h('div', { style: { position: 'absolute', bottom: 120, right: 100, background: '#FF6B35', color: '#fff',
      padding: '22px 46px', borderRadius: 14, fontSize: 34, fontWeight: 800,
      letterSpacing: 0.5, whiteSpace: 'nowrap', zIndex: 10 } }, 'Подпишись на канал!'),
  ]);

  const image = new ImageResponse(element, {
    width: 1280, height: 720,
    fonts: [
      { name: 'Nunito', data: f800, weight: 800 },
      { name: 'Nunito', data: f700, weight: 700 },
      { name: 'Nunito', data: f400, weight: 400 },
    ],
  });

  const imageBuffer = Buffer.from(await image.arrayBuffer());

  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.CHAT_ID;
  const caption = '🌙 <b>Стрим завершён</b>\n\nСпасибо за просмотр, до новых встреч!\n\n🔗 twitch.tv/' + twitchUser;

  const replyMarkup = JSON.stringify({
    inline_keyboard: [[{ text: '🔗 Мой Twitch', url: 'https://twitch.tv/' + twitchUser }]]
  });

  const formData = new FormData();
  formData.append('chat_id', chatId);
  formData.append('photo', new Blob([imageBuffer], { type: 'image/png' }), 'preview.png');
  formData.append('caption', caption);
  formData.append('parse_mode', 'HTML');
  formData.append('reply_markup', replyMarkup);

  try {
    const tgResponse = await fetch('https://api.telegram.org/bot' + token + '/sendPhoto', {
      method: 'POST', body: formData,
    });
    const tgData = await tgResponse.json();
    return res.status(200).json({ ok: true, telegram: tgData });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
