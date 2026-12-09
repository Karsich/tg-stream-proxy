module.exports = async function handler(req, res) {
  // Dynamic import для ESM-модуля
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

  const fontData = await fetch(
    'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2'
  ).then((r) => r.arrayBuffer());

  const element = h(
    'div',
    {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
        padding: '70px',
        boxSizing: 'border-box',
        fontFamily: 'Inter',
        color: 'white',
      },
    },
    [
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center', marginBottom: '50px' } },
        [
          h('div', {
            style: {
              width: '22px',
              height: '22px',
              background: '#ff0000',
              borderRadius: '50%',
              marginRight: '18px',
              boxShadow: '0 0 20px rgba(255,0,0,0.6)',
            },
          }),
          h('div', {
            style: { fontSize: '52px', fontWeight: 800, letterSpacing: '6px', color: '#ff4444' },
          }, 'LIVE'),
        ]
      ),
      h('div', {
        style: { fontSize: '76px', fontWeight: 800, marginBottom: '30px', lineHeight: 1.1, maxWidth: '1100px' },
      }, title),
      h('div', {
        style: { fontSize: '40px', color: '#a78bfa', marginBottom: 'auto', fontWeight: 600 },
      }, '🎮 ' + game),
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' } },
        [
          h('div', { style: { fontSize: '34px', color: '#9ca3af', fontWeight: 500 } }, 'twitch.tv/' + twitchUser),
          h('div', {
            style: {
              fontSize: '32px',
              color: '#ffffff',
              fontWeight: 700,
              background: 'linear-gradient(90deg, #a78bfa, #6366f1)',
              padding: '14px 32px',
              borderRadius: '50px',
            },
          }, 'Заходи смотреть!'),
        ]
      ),
    ]
  );

  const image = new ImageResponse(element, {
    width: 1280,
    height: 720,
    fonts: [{ name: 'Inter', data: fontData, weight: 400 }],
  });

  const arrayBuffer = await image.arrayBuffer();

  const formData = new FormData();
  formData.append('chat_id', CHAT_ID);
  formData.append('photo', new Blob([arrayBuffer], { type: 'image/png' }), 'preview.png');
  formData.append('caption', '🔴 Стрим начался!\n🎮 ' + game + '\n📺 ' + title + '\n\n🔗 twitch.tv/' + twitchUser);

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
