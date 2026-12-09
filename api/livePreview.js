module.exports = async function handler(req, res) {
  const { ImageResponse } = await import('@vercel/og');
  const React = await import('react');
  const { createElement: h } = React.default;

  const key = req.query.key;
  const game = req.query.game || 'Just Chatting';
  const title = req.query.title || 'Стрим';
  const twitchUser = req.query.twitchUser || 'streamer';

  const SECRET_KEY = process.env.SECRET_KEY || '';
  const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN || '';
  const CHAT_ID = process.env.CHAT_ID || '';

  if (key !== SECRET_KEY) {
    return res.status(403).json({ error: 'Неверный ключ' });
  }

  // ===== ПАЛИТРА ПОДВАЛА (меняй тут) =====
  const ORANGE = '#ff8c1a';        // основной оранжевый (котик, акценты)
  const ORANGE_DARK = '#e0650a';   // тёмно-оранжевый для кнопки
  const BRICK = '#5c3a2e';         // цвет кирпича
  const BRICK_DARK = '#3a241c';    // тёмный кирпич (чередование)
  const MORTAR = '#241612';        // цвет шва/фона подвала
  const GLOW = 'rgba(255,140,26,0.35)'; // свет от лампочки
  const WHITE = '#fff5ec';         // тёплый белый текст
  const MUTED = '#c9a184';         // приглушённый для ника

  // ===== РЯД КИРПИЧЕЙ (имитация кладки у основания) =====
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
          height: '46px',
          background: i % 2 === 0 ? BRICK : BRICK_DARK,
          borderRadius: '6px',
          marginRight: '10px',
          boxShadow: 'inset 0 -6px 0 rgba(0,0,0,0.25)',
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
        background: `linear-gradient(180deg, ${MORTAR} 0%, #1a0f0b 100%)`,
        fontFamily: '"Noto Sans"',
        color: WHITE,
        position: 'relative',
        overflow: 'hidden',
      },
    },
    [
      // Свет от лампочки в углу подвала
      h('div', {
        style: {
          position: 'absolute',
          top: '-180px',
          left: '-180px',
          width: '600px',
          height: '600px',
          background: `radial-gradient(circle, ${GLOW} 0%, transparent 70%)`,
          borderRadius: '50%',
        },
      }),

      // Кирпичная кладка у основания (два ряда со смещением)
      h(
        'div',
        {
          style: {
            position: 'absolute',
            bottom: '0',
            left: '0',
            right: '0',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            padding: '0 0 0 0',
            opacity: '0.55',
          },
        },
        [brickRow(false), brickRow(true)]
      ),

      // Верхняя часть: LIVE + котик
      h(
        'div',
        {
          style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '70px 70px 0 70px',
            position: 'relative',
            zIndex: 2,
          },
        },
        [
          // Бейдж LIVE
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center' } },
            [
              h('div', {
                style: {
                  width: '24px',
                  height: '24px',
                  background: '#ff3b30',
                  borderRadius: '50%',
                  marginRight: '20px',
                  boxShadow: '0 0 24px rgba(255,59,48,0.7)',
                },
              }),
              h('div', {
                style: {
                  fontSize: '54px',
                  fontWeight: 800,
                  letterSpacing: '8px',
                  color: ORANGE,
                  textShadow: '0 0 30px rgba(255,140,26,0.5)',
                },
              }, 'LIVE'),
            ]
          ),

          // Котик-аватар в оранжевом круге с "меховой" тенью
          h('div', {
            style: {
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${ORANGE} 0%, ${ORANGE_DARK} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '90px',
              boxShadow: `0 0 0 8px rgba(255,140,26,0.25), 0 0 40px rgba(255,140,26,0.5)`,
            },
          }, '🐱'),
        ]
      ),

      // Название стрима
      h('div', {
        style: {
          fontSize: '82px',
          fontWeight: 800,
          lineHeight: 1.1,
          padding: '40px 70px 20px 70px',
          maxWidth: '1140px',
          position: 'relative',
          zIndex: 2,
        },
      }, title),

      // Игра
      h('div', {
        style: {
          fontSize: '44px',
          color: ORANGE,
          fontWeight: 600,
          padding: '0 70px',
          marginBottom: 'auto',
          position: 'relative',
          zIndex: 2,
        },
      }, '🎮 ' + game),

      // Нижняя строка: ник + кнопка
      h(
        'div',
        {
          style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0 70px 90px 70px',
            position: 'relative',
            zIndex: 2,
          },
        },
        [
          h('div', {
            style: { fontSize: '36px', color: MUTED, fontWeight: 500 },
          }, 'twitch.tv/' + twitchUser),
          h('div', {
            style: {
              fontSize: '34px',
              color: '#1a0f0b',
              fontWeight: 800,
              background: `linear-gradient(90deg, ${ORANGE} 0%, ${ORANGE_DARK} 100%)`,
              padding: '16px 38px',
              borderRadius: '50px',
              boxShadow: '0 0 30px rgba(255,140,26,0.5)',
            },
          }, 'Заходи смотреть!'),
        ]
      ),
    ]
  );

  const image = new ImageResponse(element, {
    width: 1280,
    height: 720,
  });

  const arrayBuffer = await image.arrayBuffer();

  const formData = new FormData();
  formData.append('chat_id', CHAT_ID);
  formData.append('photo', new Blob([arrayBuffer], { type: 'image/png' }), 'preview.png');
  formData.append(
    'caption',
    '🔴 Стрим начался!\n🎮 ' + game + '\n📺 ' + title + '\n\n🔗 twitch.tv/' + twitchUser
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
