export const runtime = 'edge';

import { ImageResponse } from '@vercel/og';

export default async function handler(req: Request) {
  const url = new URL(req.url);
  const key = url.searchParams.get('key');
  const game = url.searchParams.get('game') || 'Just Chatting';
  const title = url.searchParams.get('title') || 'Стрим';
  const twitchUser = url.searchParams.get('twitchUser') || 'streamer';

  // Проверка секретного ключа
  if (key !== process.env.SECRET_KEY) {
    return new Response(JSON.stringify({ error: 'Неверный ключ' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Загружаем шрифт Inter с поддержкой кириллицы
  const fontData = await fetch(
    'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2'
  ).then((res) => res.arrayBuffer());

  // Генерируем картинку 1280x720
  const image = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
          padding: '70px',
          boxSizing: 'border-box',
          fontFamily: 'Inter',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Декоративный элемент — неоновое свечение */}
        <div
          style={{
            position: 'absolute',
            top: '-100px',
            right: '-100px',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(167,139,250,0.3) 0%, transparent 70%)',
            borderRadius: '50%',
          }}
        />

        {/* Бейдж LIVE */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '50px' }}>
          <div
            style={{
              width: '22px',
              height: '22px',
              background: '#ff0000',
              borderRadius: '50%',
              marginRight: '18px',
              boxShadow: '0 0 20px rgba(255,0,0,0.6)',
            }}
          />
          <div
            style={{
              fontSize: '52px',
              fontWeight: 800,
              letterSpacing: '6px',
              color: '#ff4444',
            }}
          >
            LIVE
          </div>
        </div>

        {/* Название стрима */}
        <div
          style={{
            fontSize: '76px',
            fontWeight: 800,
            marginBottom: '30px',
            lineHeight: 1.1,
            maxWidth: '1100px',
          }}
        >
          {title}
        </div>

        {/* Игра */}
        <div
          style={{
            fontSize: '40px',
            color: '#a78bfa',
            marginBottom: 'auto',
            fontWeight: 600,
          }}
        >
          🎮 {game}
        </div>

        {/* Низ — ник и призыв */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
          }}
        >
          <div style={{ fontSize: '34px', color: '#9ca3af', fontWeight: 500 }}>
            twitch.tv/{twitchUser}
          </div>
          <div
            style={{
              fontSize: '32px',
              color: '#ffffff',
              fontWeight: 700,
              background: 'linear-gradient(90deg, #a78bfa, #6366f1)',
              padding: '14px 32px',
              borderRadius: '50px',
            }}
          >
            Заходи смотреть! →
          </div>
        </div>
      </div>
    ),
    {
      width: 1280,
      height: 720,
      fonts: [{ name: 'Inter', data: fontData, weight: 400 }],
    }
  );

  // Конвертируем картинку в бинарные данные
  const arrayBuffer = await image.arrayBuffer();

  // Отправляем в Telegram как фото с подписью
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.CHAT_ID;

  const formData = new FormData();
  formData.append('chat_id', chatId);
  formData.append(
    'photo',
    new Blob([arrayBuffer], { type: 'image/png' }),
    'preview.png'
  );
  formData.append(
    'caption',
    `🔴 Стрим начался!\n🎮 ${game}\n📺 ${title}\n\n🔗 twitch.tv/${twitchUser}`
  );

  const tgResponse = await fetch(
    `https://api.telegram.org/bot${token}/sendPhoto`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const tgData = await tgResponse.json();

  return new Response(JSON.stringify(tgData), {
    headers: { 'Content-Type': 'application/json' },
  });
}
