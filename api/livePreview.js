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

  // Разбиваем заголовок по '|': главное + приглушённый хвост (пункт 5)
  const parts = rawTitle.split('|').map((s) => s.trim()).filter(Boolean);
  const mainTitle = parts[0] || rawTitle;
  const subTitle = parts.length > 1 ? parts.slice(1).join(' | ') : '';

  // ===== ПАЛИТРА ПОДВАЛА (пункт 1) =====
  const ORANGE = '#ff8c1a';
  const ORANGE_DARK = '#e0650a';
  const BRICK = '#3E2723';          // базовый тёмно-коричневый
  const BRICK_LIGHT = '#4E342E';    // второй оттенок
  const BRICK_HILITE = '#8D6E63';   // тёплый терракотовый блик
  const MORTAR = '#1a0f0b';         // фон-«подвал»
  const LAMP = 'rgba(255,183,77,0.35)'; // янтарный свет #FFB74D ~35%
  const WHITE = '#fff5ec';
  const MUTED = '#c9a184';
  const CTA = '#FF5722';            // фирменный акцент кнопки

  // ===== ЗАГРУЗКА ШРИФТА NUNITO (пункт 4) с fallback =====
  let fonts = [];
  let fontFamily = 'Noto Sans';
  try {
    const [regular, bold] = await Promise.all([
      fetch('https://cdn.jsdelivr.net/gh/googlefonts/nunito@main/fonts/ttf/Nunito-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('https://cdn.jsdelivr.net/gh/googlefonts/nunito@main/fonts/ttf/Nunito-ExtraBold.ttf').then((r) => r.arrayBuffer()),
    ]);
    fonts = [
      { name: 'Nunito', data: regular, weight: 400 },
      { name: 'Nunito', data: bold, weight: 800 },
    ];
    fontFamily = 'Nunito';
  } catch (e) {
    // если шрифт не загрузился — используем встроенный Noto Sans
  }

  // ===== РЯД КИРПИЧЕЙ С БЛИКОМ (пункт 1) =====
  const brickRow = (offset) => h(
    'div',
    {
      style: {
        display: 'flex',
        width: '100%',
        justifyContent: 'space-between',
        transform: offset ? 'translateX(38px)' : 'translateX(0px)',
      },
    },
    Array.from({ length: 9 }).map((_, i) =>
      h('div', {
        style: {
          width: '150px',
          height: '48px',
          background: `linear-gradient(180deg, ${BRICK_HILITE} 0%, ${i % 2 === 0 ? BRICK : BRICK_LIGHT} 55%, ${MORTAR} 100%)`,
          borderRadius: '6px',
          marginRight: '10px',
          boxShadow: 'inset 0 -6px 0 rgba(0,0,0,0.35)',
        },
      })
    )
  );

  const element = h(
    'div',
    {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: `linear-gradient(180deg, ${MORTAR} 0%, #241612 100%)`,
        fontFamily: fontFamily,
        color: WHITE,
        position: 'relative',
        overflow: 'hidden',
      },
    },
    [
      // Свет от «лампочки» в углу подвала (пункт 1)
      h('div', {
        style: {
          position: 'absolute',
          top: '-220px',
          left: '-220px',
          width: '720px',
          height: '720px',
          background: `radial-gradient(circle, ${LAMP} 0%, transparent 70%)`,
          borderRadius: '50%',
        },
      }),

      // Виньетка по краям (пункт 1)
      h('div', {
        style: {
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'radial-gradient(circle at 50% 40%, transparent 35%, rgba(0,0,0,0.5) 100%)',
        },
      }),

      // Кирпичная кладка у основания (пункт 1)
      h(
        'div',
        {
          style: {
            position: 'absolute',
            bottom: 0, left: 0, right: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            opacity: '0.8',
          },
        },
        [brickRow(false), brickRow(true)]
      ),

      // ===== ВЕРХ: LIVE (слева) + котик (справа, крупнее) — F-pattern =====
      h(
        'div',
        {
          style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '60px 70px 0 70px',
            position: 'relative',
            zIndex: 2,
          },
        },
        [
          // Индикатор LIVE (пункт 7)
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center' } },
            [
              h('div', {
                style: {
                  width: '28px',
                  height: '28px',
                  background: '#ff3b30',
                  borderRadius: '50%',
                  marginRight: '20px',
                  boxShadow: '0 0 18px rgba(255,59,48,0.8), 0 0 40px rgba(255,59,48,0.5)',
                },
              }),
              h('div', {
                style: {
                  fontSize: '50px',
                  fontWeight: 800,
                  letterSpacing: '8px',
                  color: ORANGE,
                  textShadow: '0 0 30px rgba(255,140,26,0.5)',
                },
              }, 'LIVE'),
            ]
          ),
          // Котик-аватар крупнее + outer glow (пункт 6)
          h('div', {
            style: {
              width: '170px',
              height: '170px',
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${ORANGE} 0%, ${ORANGE_DARK} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '100px',
              boxShadow: `0 0 0 10px rgba(255,140,26,0.2), 0 0 50px rgba(255,140,26,0.55)`,
            },
          }, '🐱'),
        ]
      ),

      // ===== ЦЕНТР: главный заголовок (пункт 6) =====
      h('div', {
        style: {
          fontSize: '80px',
          fontWeight: 800,
          lineHeight: 1.1,
          padding: '40px 70px 16px 70px',
          maxWidth: '1140px',
          position: 'relative',
          zIndex: 2,
        },
      }, mainTitle),

      // Тема стрима с лапкой (пункт 3)
      h('div', {
        style: {
          fontSize: '42px',
          color: ORANGE,
          fontWeight: 400,
          padding: '0 70px',
          position: 'relative',
          zIndex: 2,
        },
      }, '🐾 ' + game),

      // Приглушённый хвост «25/5 pomo» (пункт 5)
      ...(subTitle ? [
        h('div', {
          style: {
            fontSize: '30px',
            color: 'rgba(255,245,236,0.8)',
            fontWeight: 400,
            padding: '10px 70px 0 70px',
            position: 'relative',
            zIndex: 2,
          },
        }, subTitle),
      ] : []),

      // Растягиваем пространство, чтобы низ прижался к футеру
      h('div', { style: { flexGrow: 1 } }),

      // ===== НИЗ: кнопка CTA справа (пункт 2) =====
      h(
        'div',
        {
          style: {
            display: 'flex',
            justifyContent: 'flex-end',
            padding: '0 70px',
            position: 'relative',
            zIndex: 2,
          },
        },
        [
          h('div', {
            style: {
              fontSize: '34px',
              color: '#ffffff',
              fontWeight: 800,
              background: CTA,
              padding: '18px 40px',
              borderRadius: '14px',
              boxShadow: '0 10px 26px rgba(255,87,34,0.5)',
            },
          }, 'Заходи смотреть!'),
        ]
      ),

      // Ссылка на Twitch — самый низ, мелко, по центру, прозрачно (пункт 6)
      h('div', {
        style: {
          fontSize: '28px',
          color: 'rgba(255,245,236,0.55)',
          fontWeight: 400,
          textAlign: 'center',
          padding: '24px 0 36px 0',
          position: 'relative',
          zIndex: 2,
        },
      }, 'twitch.tv/' + twitchUser),
    ]
  );

  const image = new ImageResponse(element, {
    width: 1280,
    height: 720,
    fonts,
  });

  const arrayBuffer = await image.arrayBuffer();

  const formData = new FormData();
  formData.append('chat_id', CHAT_ID);
  formData.append('photo', new Blob([arrayBuffer], { type: 'image/png' }), 'preview.png');
  formData.append(
    'caption',
    '🔴 Стрим начался!\n🐾 ' + game + '\n📺 ' + rawTitle + '\n\n🔗 twitch.tv/' + twitchUser
  );

  try {
    const tgResponse = await fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/sendPhoto', {
      method: 'POST',
      body: formData,
    });
    const tgData = await tgResponse.json();
    return res.status(200).json(tgData);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
