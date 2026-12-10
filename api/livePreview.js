module.exports = async function handler(req, res) {
  const { ImageResponse } = await import('@vercel/og');
  const React = await import('react');
  const { createElement: h } = React.default;

  const key = req.query.key;
  const game = req.query.game || 'Just Chatting';
  const rawTitle = req.query.title || 'Стрим';
  const twitchUser = req.query.twitchUser || 'streamer';

  const SECRET_KEY = process.env.SECRET_KEY || '';
  const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN || '';
  const CHAT_ID = process.env.CHAT_ID || '';

  if (key !== SECRET_KEY) {
    return res.status(403).json({ error: 'Неверный ключ' });
  }

  const parts = rawTitle.split('|').map((s) => s.trim()).filter(Boolean);
  const mainTitle = parts[0] || rawTitle;
  const subTitle = parts.length > 1 ? parts.slice(1).join(' | ') : '';

  // ===== ПАЛИТРА (приглушённая, чтобы кирпичи не спорили с текстом) =====
  const BRICK_TOP = '#4E342E';
  const BRICK_BOT = '#2C1810';
  const BRICK_HILITE = '#5D4037';   // блик слабее, чем раньше
  const MORTAR = '#1A0F0A';         // швы темнее
  const LAMP = 'rgba(255,183,77,0.28)';
  const VIGNETTE = 'rgba(15,8,5,0.78)';
  const ORANGE = '#FF9800';
  const ORANGE_BORDER = '#E65100';
  const CTA = '#FF6B35';
  const CTA_HILITE = 'rgba(255,138,101,0.5)';
  const SUB_COLOR = '#FFB74D';
  const LIVE_RED = '#FF3B30';

  const [regular, bold] = await Promise.all([
    fetch('https://raw.githubusercontent.com/Karsich/tg-stream-proxy/main/fonts/NotoSans-Regular.ttf').then((r) => r.arrayBuffer()),
    fetch('https://raw.githubusercontent.com/Karsich/tg-stream-proxy/main/fonts/NotoSans-Bold.ttf').then((r) => r.arrayBuffer()),
  ]);
  const fonts = [
    { name: 'Noto Sans', data: regular, weight: 400 },
    { name: 'Noto Sans', data: bold, weight: 800 },
  ];
  const fontFamily = 'Noto Sans';

  const hex = (c) => [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)];
  const mix = (a, b, t) => {
    const A = hex(a), B = hex(b);
    const r = Math.round(A[0]+(B[0]-A[0])*t), g = Math.round(A[1]+(B[1]-A[1])*t), bl = Math.round(A[2]+(B[2]-A[2])*t);
    return `rgb(${r},${g},${bl})`;
  };

  // ===== КИРПИЧИ: тонкий блик только сверху, шов 2px =====
  const ROWS = 17;
  const wall = h(
    'div',
    { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: MORTAR, overflow: 'hidden', display: 'flex', flexDirection: 'column' } },
    Array.from({ length: ROWS }).map((_, i) => {
      const t = i / (ROWS - 1);
      const base = mix(BRICK_TOP, BRICK_BOT, t);
      const offset = i % 2 === 1;
      const bricks = [];
      if (offset) bricks.push(h('div', { style: { width: '59px', height: '40px', marginRight: '2px', background: `linear-gradient(180deg, ${BRICK_HILITE} 0%, ${base} 30%, ${base} 100%)` } }));
      for (let k = 0; k < 12; k++) bricks.push(h('div', { style: { width: '120px', height: '40px', marginRight: '2px', background: `linear-gradient(180deg, ${BRICK_HILITE} 0%, ${base} 30%, ${base} 100%)` } }));
      return h('div', { style: { display: 'flex', marginTop: '2px' } }, bricks);
    })
  );

  const element = h(
    'div',
    { style: { width: '1280px', height: '720px', position: 'relative', overflow: 'hidden', fontFamily: fontFamily, color: '#FFFFFF', display: 'flex' } },
    [
      wall,

      // Scrim — затемнение слева, чтобы текст читался на любой кладке
      h('div', { style: { position: 'absolute', top: 0, left: 0, bottom: 0, width: '920px', background: 'linear-gradient(90deg, rgba(15,8,5,0.82) 0%, rgba(15,8,5,0.55) 45%, transparent 100%)' } }),

      // Свет лампы (200,150)
      h('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: `radial-gradient(circle at 200px 150px, ${LAMP} 0%, transparent 45%)` } }),

      // Виньетка по краям (сильнее)
      h('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: `radial-gradient(circle at 30% 40%, transparent 30%, ${VIGNETTE} 100%)` } }),

      // Световой след от котика к заголовку (заметнее)
      h('div', { style: { position: 'absolute', top: '100px', left: '940px', width: '140px', height: '80px', background: 'linear-gradient(90deg, rgba(255,183,77,0.16) 0%, transparent 100%)' } }),

      // LIVE
      h(
        'div',
        { style: { position: 'absolute', left: '80px', top: '80px', display: 'flex', alignItems: 'center' } },
        [
          h('div', { style: { width: '18px', height: '18px', background: LIVE_RED, borderRadius: '50%', marginRight: '12px', boxShadow: '0 0 8px rgba(255,59,48,0.7)' } }),
          h('div', { style: { fontSize: '32px', fontWeight: 800, letterSpacing: '4px', color: ORANGE } }, 'LIVE'),
        ]
      ),

      // Аватар
      h('div', { style: { position: 'absolute', left: '1080px', top: '60px', width: '160px', height: '160px', background: ORANGE, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '96px', boxShadow: `0 0 0 4px ${ORANGE_BORDER}, 0 0 25px rgba(255,183,77,0.6)` } }, '🐱'),

      // Заголовок
      h('div', { style: { position: 'absolute', left: '80px', top: '280px', fontSize: '72px', fontWeight: 800, lineHeight: 1.1, maxWidth: '860px', color: '#FFFFFF', textShadow: '0 2px 6px rgba(0,0,0,0.6)' } }, mainTitle),

      // Подзаголовок (лапка = emoji, надёжно цветной)
      h('div', { style: { position: 'absolute', left: '80px', top: '380px', fontSize: '40px', fontWeight: 800, color: SUB_COLOR, textShadow: '0 2px 4px rgba(0,0,0,0.5)' } }, '🐾 ' + game),

      // Хвост
      ...(subTitle ? [h('div', { style: { position: 'absolute', left: '80px', top: '436px', fontSize: '28px', color: 'rgba(255,255,255,0.8)', textShadow: '0 1px 3px rgba(0,0,0,0.5)' } }, subTitle)] : []),

      // Кнопка CTA
      h(
        'div',
        { style: { position: 'absolute', left: '880px', top: '560px', background: CTA, borderRadius: '16px', padding: '18px 40px', boxShadow: '0 6px 12px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' } },
        [
          h('div', { style: { position: 'absolute', top: '0', left: '0', right: '0', height: '2px', background: CTA_HILITE, borderRadius: '16px' } }),
          h('div', { style: { fontSize: '28px', fontWeight: 800, color: '#FFFFFF' } }, 'Заходи смотреть!'),
        ]
      ),

      // Ссылка
      h('div', { style: { position: 'absolute', left: '40px', top: '656px', fontSize: '20px', color: 'rgba(255,255,255,0.6)', textShadow: '0 2px 4px rgba(0,0,0,0.8)' } }, 'twitch.tv/' + twitchUser),
    ]
  );

  const image = new ImageResponse(element, { width: 1280, height: 720, fonts });
  const arrayBuffer = await image.arrayBuffer();

  const formData = new FormData();
  formData.append('chat_id', CHAT_ID);
  formData.append('photo', new Blob([arrayBuffer], { type: 'image/png' }), 'preview.png');
  formData.append('caption', '🔴 Стрим начался!\n🐾 ' + game + '\n📺 ' + rawTitle + '\n\n🔗 twitch.tv/' + twitchUser);

  try {
    const tgResponse = await fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/sendPhoto', { method: 'POST', body: formData });
    const tgData = await tgResponse.json();
    return res.status(200).json(tgData);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
