module.exports = async function handler(req, res) {
  const { ImageResponse } = await import('@vercel/og');
  const React = await import('react');
  const h = React.createElement;
  const shared = await import('./shared.js'); // ← ДОБАВЛЕНО
    
  if (req.query.key !== process.env.SECRET_KEY) {
    return res.status(403).json({ error: 'Неверный ключ' });
  }

  const game = req.query.game || 'Just Chatting';
  const title = req.query.title || 'Мой стрим';
  const twitchUser = req.query.twitchUser || 'streamer';

  const TITLE_TOP = 280, CAT_TOP = 510, TWITCH_TOP = 590, CTA_BOTTOM = 120;
  const LINE_H = 1.08, LAMP_X = 640;

  const titleSizes = [84, 80, 76, 72, 68, 64, 60, 56, 52, 48, 44, 40, 36, 32];
  let titleSize = 52, titleLines = shared.wrap(title, 52);
  for (const s of titleSizes) {
    const lines = shared.wrap(title, s);
    if (lines.length <= 4 && TITLE_TOP + lines.length * s * LINE_H <= CAT_TOP - 40) {
      titleSize = s; titleLines = lines; break;
    }
  }
  if (titleLines.length > 4) {
    titleLines = titleLines.slice(0, 2);
    titleLines[1] = titleLines[1].replace(/\s+\S*$/, '') + ' …';
  }

  const catSizes = [52, 44, 36, 30, 26, 22];
  let catSize = 22, catLines = shared.wrap(game, 22);
  for (const s of catSizes) {
    const lines = shared.wrap(game, s);
    if (lines.length <= 2 && CAT_TOP + lines.length * s * LINE_H <= TWITCH_TOP - 12) {
      catSize = s; catLines = lines; break;
    }
  }
  if (catLines.length > 2) {
    catLines = catLines.slice(0, 2);
    catLines[1] = catLines[1].replace(/\s+\S*$/, '') + ' …';
  }

  const fonts = await shared.loadFonts();
  const bricks = shared.makeBricks(h);
  const pawIcon = shared.makePaw(h, catSize);

  const element = h('div', {
    style: { width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: '#0a0502', fontFamily: 'Nunito', color: '#fff', display: 'flex' },
  }, [
    h('svg', { width: 1280, height: 720, style: { position: 'absolute', top: 0, left: 0 } }, bricks),

    // Свет от лампы (конус + ореол)
    h('svg', { width: 1280, height: 720, style: { position: 'absolute', top: 0, left: 0, zIndex: 2 } }, [
      h('defs', null, [
        h('filter', { id: 'blur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, [
          h('feGaussianBlur', { stdDeviation: '40' }),
        ]),
        h('filter', { id: 'softBlur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, [
          h('feGaussianBlur', { stdDeviation: '20' }),
        ]),
        h('filter', { id: 'vigBlur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, [
          h('feGaussianBlur', { stdDeviation: '80' }),
        ]),
        h('linearGradient', { id: 'cone', gradientUnits: 'userSpaceOnUse', x1: LAMP_X, y1: 120, x2: LAMP_X, y2: 720 }, [
          h('stop', { offset: '0%', stopColor: '#FFD278', stopOpacity: 0.35 }),
          h('stop', { offset: '20%', stopColor: '#FFB450', stopOpacity: 0.22 }),
          h('stop', { offset: '50%', stopColor: '#FF963C', stopOpacity: 0.10 }),
          h('stop', { offset: '80%', stopColor: '#FF7828', stopOpacity: 0.03 }),
          h('stop', { offset: '100%', stopColor: '#FF7828', stopOpacity: 0 }),
        ]),
        h('radialGradient', { id: 'vig', gradientUnits: 'userSpaceOnUse', cx: LAMP_X, cy: 110, r: 800 }, [
          h('stop', { offset: '0%', stopColor: '#000', stopOpacity: 0 }),
          h('stop', { offset: '25%', stopColor: '#000', stopOpacity: 0.05 }),
          h('stop', { offset: '50%', stopColor: '#000', stopOpacity: 0.35 }),
          h('stop', { offset: '75%', stopColor: '#000', stopOpacity: 0.75 }),
          h('stop', { offset: '100%', stopColor: '#000', stopOpacity: 0.95 }),
        ]),
      ]),
      h('polygon', {
        points: `${LAMP_X - 60},120 ${LAMP_X + 60},120 ${LAMP_X + 500},720 ${LAMP_X - 500},720`,
        fill: 'url(#cone)', filter: 'url(#blur)',
      }),
      h('polygon', {
        points: `${LAMP_X - 100},120 ${LAMP_X + 100},120 ${LAMP_X + 600},720 ${LAMP_X - 600},720`,
        fill: 'url(#cone)', filter: 'url(#blur)', opacity: 0.4,
      }),
      h('ellipse', { cx: LAMP_X, cy: 110, rx: 280, ry: 140, fill: '#FFD278', opacity: 0.15, filter: 'url(#blur)' }),
      h('ellipse', { cx: LAMP_X, cy: 110, rx: 200, ry: 100, fill: '#FFE0A0', opacity: 0.25, filter: 'url(#softBlur)' }),
      h('circle', { cx: LAMP_X, cy: 100, r: 90, fill: '#FFF0C0', opacity: 0.35, filter: 'url(#softBlur)' }),
      h('circle', { cx: LAMP_X, cy: 100, r: 50, fill: '#FFF8E0', opacity: 0.5, filter: 'url(#softBlur)' }),
      h('rect', { x: 0, y: 0, width: 1280, height: 720, fill: 'url(#vig)', filter: 'url(#vigBlur)' }),
    ]),

    shared.makeLamp(h),

    // LIVE бейдж
    h('div', { style: { position: 'absolute', top: 60, left: 80, display: 'flex', alignItems: 'center', gap: 12, zIndex: 10 } }, [
    h('div', { style: { position: 'relative', width: 20, height: 20, display: 'flex' } }, [
    // Внешнее свечение (большое, слабое) — имитирует "волну"
    h('div', { style: { position: 'absolute', top: -8, left: -8, width: 36, height: 36,
      borderRadius: '50%', background: 'rgba(255,59,48,0.15)' } }),
    // Среднее свечение
    h('div', { style: { position: 'absolute', top: -4, left: -4, width: 28, height: 28,
      borderRadius: '50%', background: 'rgba(255,59,48,0.3)' } }),
    // Сама точка
    h('div', { style: { position: 'absolute', top: 0, left: 0, width: 20, height: 20,
      background: '#FF3B30', borderRadius: '50%',
      boxShadow: '0 0 8px rgba(255,59,48,0.8)' } }),
  ]),
  h('div', { style: { fontSize: 40, fontWeight: 800, letterSpacing: 4, color: '#FF9800',
    textShadow: '0 2px 4px rgba(0,0,0,0.9)' } }, 'LIVE'),
]),

    shared.makeCat(h),

    // Заголовок
    h('div', { style: { position: 'absolute', top: TITLE_TOP, left: 80, width: 760, zIndex: 10,
      fontSize: titleSize, fontWeight: 800, lineHeight: LINE_H, color: '#fff',
      textShadow: '0 4px 8px rgba(0,0,0,0.9)', letterSpacing: -1 } },
      titleLines.join('\n')),

    // Категория
    h('div', { style: { position: 'absolute', top: CAT_TOP, left: 80, width: 760, zIndex: 10,
      display: 'flex', alignItems: 'flex-start', gap: 10 } }, [
      pawIcon,
      h('div', { style: { fontSize: catSize, fontWeight: 700, color: '#FFB74D',
        textShadow: '0 3px 6px rgba(0,0,0,0.9)', lineHeight: LINE_H } },
        catLines.join('\n')),
    ]),

    // Twitch
    h('div', { style: { position: 'absolute', top: TWITCH_TOP, left: 80, zIndex: 10,
  display: 'flex', alignItems: 'center', gap: 8 } }, [
  h('svg', { viewBox: '0 0 24 24', width: 22, height: 22 }, [
    h('path', { d: 'M4 2 L4 19 L8 19 L8 22 L11 22 L11 19 L14 19 L14 16 L18 16 L22 12 L22 2 Z M20 11 L17 14 L13 14 L13 17 L10 17 L10 20 L8 20 L8 4 L20 4 Z M16 7 L16 12 L18 12 L18 7 Z M12 7 L12 12 L14 12 L14 7 Z',
            fill: '#9146FF' }),
  ]),
  h('div', { style: { fontFamily: 'Nunito', fontWeight: 400, fontSize: 26,
    color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 4px rgba(0,0,0,0.9)' } },
    'twitch.tv/' + twitchUser),
]),

    // CTA
    h('div', { style: { position: 'absolute', bottom: CTA_BOTTOM, right: 100, background: '#FF6B35', color: '#fff',
  padding: '22px 46px', borderRadius: 14, fontSize: 34, fontWeight: 800,
  letterSpacing: 0.5, whiteSpace: 'nowrap', zIndex: 10,
  boxShadow: '0 8px 24px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.4)' } }, 'Заходи смотреть!'),
  ]);

  const image = new ImageResponse(element, { width: 1280, height: 720, fonts });
  const imageBuffer = Buffer.from(await image.arrayBuffer());

  const caption = '🔴 <b>Стрим начался!</b>\n\n🎮 ' + game + '\n📺 ' + title + '\n\n🔗 twitch.tv/' + twitchUser;

  try {
    const tgData = await shared.sendToTelegram(imageBuffer, caption, twitchUser, '🔗 Открыть Twitch');
    return res.status(200).json({ ok: true, telegram: tgData });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
 
