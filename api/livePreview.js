export const runtime = 'edge';

import { ImageResponse } from '@vercel/og';

export default async function handler(req: Request) {
  const url = new URL(req.url);
  const game = url.searchParams.get('game') || 'Just Chatting';
  const title = url.searchParams.get('title') || 'Мой стрим';
  const twitchUser = url.searchParams.get('twitchUser') || 'streamer';

  // 👇 ЗАМЕНИ НА СВОИ ССЫЛКИ (как в рабочей v2)
  const BG_URL = 'https://.../bricks.png';
  const AVATAR_URL = 'https://.../cat.png';

  const fontData = await fetch(
    'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2'
  ).then((res) => res.arrayBuffer());

  const image = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundImage: 'url(' + BG_URL + ')',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: '70px',
          boxSizing: 'border-box',
          fontFamily: 'Inter',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* 5. Световой конус от котика к заголовку (SVG, имитация Screen) */}
        <svg
          width="1280"
          height="720"
          style={{ position: 'absolute', top: 0, left: 0 }}
        >
          <polygon
            points="1120,100 1200,180 700,420 500,220"
            fill="#FFB74D"
            opacity="0.09"
          />
        </svg>

        {/* 1. Аватар: glow-слой + круг с обводкой */}
        <div style={{ position: 'absolute', top: '40px', right: '60px', display: 'flex' }}>
          {/* 1.2 внешнее свечение */}
          <div
            style={{
              position: 'absolute',
              top: '-15px',
              left: '-15px',
              width: '170px',
              height: '170px',
              background: 'radial-gradient(circle, rgba(255,183,77,0.6) 0%, transparent 70%)',
              borderRadius: '50%',
            }}
          />
          {/* сам круг + 1.1 обводка + box-shadow glow */}
          <div
            style={{
              width: '140px',
              height: '140px',
              borderRadius: '50%',
              border: '4px solid #E65100',
              background: '#FF9800',
              boxShadow: '0 0 25px rgba(255,183,77,0.6)',
              display: 'flex',
              overflow: 'hidden',
            }}
          >
            <img src={AVATAR_URL} width="140" height="140" style={{ objectFit: 'cover' }} />
          </div>
        </div>

        {/* LIVE */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '40px' }}>
          <div
            style={{
              width: '22px',
              height: '22px',
              background: '#ff0000',
              borderRadius: '50%',
              marginRight: '16px',
              boxShadow: '0 0 18px rgba(255,0,0,0.7)',
            }}
          />
          <div style={{ fontSize: '48px', fontWeight: 800, letterSpacing: '5px', color: '#FFB74D' }}>
            LIVE
          </div>
        </div>

        {/* 4. Заголовок 84px */}
        <div
          style={{
            fontSize: '84px',
            fontWeight: 800,
            marginBottom: '20px',
            lineHeight: 1.1,
            maxWidth: '1100px',
            color: '#FFFFFF',
            textShadow: '0 2px 4px rgba(0,0,0,0.4)',
          }}
        >
          {title}
        </div>

        {/* 3. Лапка (SVG) + игра */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 'auto' }}>
          <svg width="36" height="36" style={{ marginRight: '10px' }}>
            <ellipse cx="18" cy="24" rx="11" ry="9" fill="#FFB74D" />
            <circle cx="6" cy="13" r="4.5" fill="#FFB74D" />
            <circle cx="14" cy="8" r="4.5" fill="#FFB74D" />
            <circle cx="22" cy="8" r="4.5" fill="#FFB74D" />
            <circle cx="30" cy="13" r="4.5" fill="#FFB74D" />
          </svg>
          <div style={{ fontSize: '42px', color: '#FFB74D', fontWeight: 600 }}>
            {game}
          </div>
        </div>

        {/* Низ: ник + кнопка CTA */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ fontSize: '30px', color: '#9ca3af', fontWeight: 500 }}>
            {'twitch.tv/' + twitchUser}
          </div>
          {/* 2. Кнопка с тенью и бликом */}
          <div
            style={{
              fontSize: '30px',
              color: '#ffffff',
              fontWeight: 700,
              background: 'linear-gradient(180deg, #FF8A65 0%, #E65100 100%)',
              border: '2px solid rgba(255,138,101,0.5)',
              padding: '16px 34px',
              borderRadius: '16px',
              boxShadow: '0 6px 12px rgba(0,0,0,0.4)',
            }}
          >
            Заходи смотреть!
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

  return image;
}
