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

  // ===== ПАЛИТРА (ТЗ v2) =====
  const BRICK_TOP = '#5D4037';      // верх стены светлее
  const BRICK_BOT = '#3E2723';      // низ стены темнее
  const BRICK_HILITE = '#6D4C41';   // блик/грань кирпича
  const MORTAR = '#2C1810';         // швы
  const LAMP = '#FFB74D';           // свет лампы
  const ORANGE = '#FF9800';         // аватар / LIVE-текст
  const ORANGE_BORDER = '#E65100';  // обводка аватара
  const CTA = '#FF6B35';            // кнопка
  const CTA_HILITE = '#FF8A65';     // блик кнопки
  const SUB_COLOR = '#FFB74D';      // подзаголовок
  const PAW = '#8D6E63';            // лапка
  const LIVE_RED = '#FF3B30';

  // ===== ШРИФТ: надёжный Noto Sans из репозитория (см. отчёт про Nunito) =====
  const [regular, bold] = await Promise.all([
    fetch('https://raw.githubusercontent.com/Karsich/tg-stream-proxy/main/fonts/NotoSans-Regular.ttf').then((r) => r.arrayBuffer()),
    fetch('https://raw.githubusercontent.com/Karsich/tg-stream-proxy/main/fonts/NotoSans-Bold.ttf').then((r) => r.arrayBuffer()),
  ]);
  const fonts = [
    { name: 'Noto Sans', data: regular, weight: 400 },
    { name: 'Noto Sans', data: bold, weight: 800 },
  ];
  const fontFamily = 'Noto Sans';

  // ===== MIX цвета для вертикальной градации стены =====
  const hex = (c) => [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)];
  const mix = (a, b, t) => {
    const A = hex(a), B = hex(b);
    const r = Math.round(A[0]+(B[0]-A[0])*t), g = Math.round(A[1]+(B[1]-A[1])*t), bl = Math.round(A[2]+(B[2]-A[2])*t);
    return `rgb(${r},${g},${bl})`;
  };

  // ===== КИРПИЧНАЯ СТЕНА: 17 рядов, вразбежку, градация сверху вниз =====
  const ROWS = 17;
  const wall = h(
    'div',
    {
      style: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: MORTAR, overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
      },
    },
    Array.from({ length: ROWS }).map((_, i) => {
      const t = i / (ROWS - 1);
      const base = mix(BRICK_TOP, BRICK_BOT, t);
      const offset = i % 2 === 1;
      const bricks = [];
      if (offset) bricks.push(h('div', { style: { width: '59px', height: '40px', marginRight: '2px', background: `linear-gradient(180deg, ${BRICK_HILITE} 0%, ${base} 70%, ${MORTAR} 100%)` } }));
      for (let k = 0; k < 12; k++) bricks.push(h('div', { style: { width: '120px', height: '40px', marginRight: '2px', background: `linear-gradient(180deg, ${BRICK_HILITE} 0%, ${base} 70%, ${MORTAR} 100%)` } }));
      return h('div', { style: { display: 'flex', marginTop: '2px' } }, bricks);
    })
  );

  // ===== CSS-ЛАПКА (точный цвет #8D6E63, как в ТЗ) =====
    const paw = h(
    'div',
    { style: { width: '32px', height: '32px', position: 'relative', marginRight: '8px', display: 'flex' } },
    [
      h('div', { style: { position: 'absolute', top: '0', left: '2px', width: '7px', height: '7px', background: PAW, borderRadius: '50%' } }),
      h('div', { style: { position: 'absolute', top: '0', left: '12px', width: '7px', height: '7px', background: PAW, borderRadius: '50%' } }),
      h('div', { style: { position: 'absolute', top: '0', left: '22px', width: '7px', height: '7px', background: PAW, borderRadius: '50%' } }),
      h('div', { style: { position: 'absolute', bottom: '0', left: '7px', width: '18px', height: '14px', background: PAW, borderRadius: '50%' } }),
    ]
  );

    const element = h(
    'div',
    { style: { width: '1280px', height: '720px', position: 'relative', overflow: 'hidden', fontFamily: fontFamily, color: '#FFFFFF', display: 'flex' } },
    [
      // 1.1 кирпичи
      wall,

      // 1.2 свет лампы (центр ~200,150) + виньетка
      h('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: `radial-gradient(circle at 200px 150px, rgba(255,183,77,0.25) 0%, transparent 45%)` } }),
      h('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: `radial-gradient(circle at 200px 150px, transparent 35%, rgba(26,15,10,0.7) 100%)` } }),

      // 3. световой след от аватара к заголовку (затухающий луч)
      h('div', { style: { position: 'absolute', top: '100px', left: '960px', width: '120px', height: '80px', background: `linear-gradient(90deg, transparent 0%, rgba(255,183,77,0.10) 100%)` } }),

      // 4. LIVE (x80 y80)
      h(
        'div',
        { style: { position: 'absolute', left: '80px', top: '80px', display: 'flex', alignItems: 'center', zIndex: 2 } },
        [
          h('div', { style: { width: '18px', height: '18px', background: LIVE_RED, borderRadius: '50%', marginRight: '12px', boxShadow: `0 0 8px rgba(255,59,48,0.7)` } }),
          h('div', { style: { fontSize: '32px', fontWeight: 800, letterSpacing: '4px', color: ORANGE } }, 'LIVE'),
        ]
      ),

      // 3. аватар котика (x1080 y60)
      h('div', {
        style: {
          position: 'absolute', left: '1080px', top: '60px', width: '160px', height: '160px',
          background: ORANGE, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '96px', zIndex: 2,
          boxShadow: `0 0 0 4px ${ORANGE_BORDER}, 0 0 25px rgba(255,183,77,0.6)`,
        },
      }, '🐱'),

      // 5.1 заголовок (x80 y280)
      h('div', {
        style: { position: 'absolute', left: '80px', top: '280px', fontSize: '72px', fontWeight: 800, lineHeight: 1.1, maxWidth: '880px', color: '#FFFFFF', textShadow: '0 2px 4px rgba(0,0,0,0.4)', zIndex: 2 },
      }, mainTitle),

      // 5.2 подзаголовок (x80 y380)
      h(
        'div',
        { style: { position: 'absolute', left: '80px', top: '380px', display: 'flex', alignItems: 'center', zIndex: 2 } },
        [paw, h('div', { style: { fontSize: '40px', fontWeight: 800, color: SUB_COLOR } }, game)]
      ),

      // 5.2 приглушённый хвост
      ...(subTitle ? [h('div', { style: { position: 'absolute', left: '80px', top: '436px', fontSize: '28px', color: 'rgba(255,255,255,0.8)', zIndex: 2 } }, subTitle)] : []),

      // 6. кнопка CTA (x880 y560)
      h(
        'div',
        {
          style: {
            position: 'absolute', left: '880px', top: '560px', background: CTA, borderRadius: '16px',
            padding: '18px 40px', boxShadow: '0 6px 12px rgba(0,0,0,0.4)', zIndex: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          },
        },
        [
          h('div', { style: { position: 'absolute', top: '0', left: '0', right: '0', height: '2px', background: 'rgba(255,138,101,0.5)', borderRadius: '16px' } }),
          h('div', { style: { fontSize: '28px', fontWeight: 800, color: '#FFFFFF' } }, 'Заходи смотреть!'),
        ]
      ),

      // 7. ссылка (x40 y660)
      h('div', {
        style: { position: 'absolute', left: '40px', top: '656px', fontSize: '20px', color: 'rgba(255,255,255,0.5)', textShadow: '0 1px 3px rgba(0,0,0,0.6)', zIndex: 2 },
      }, 'twitch.tv/' + twitchUser),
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
