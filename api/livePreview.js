export const runtime = 'edge';

import { ImageResponse } from '@vercel/og';

export default async function handler(req: Request) {
  const url = new URL(req.url);
  const game = url.searchParams.get('game') || 'Just Chatting';
  const title = url.searchParams.get('title') || 'Мой стрим';
  const twitchUser = url.searchParams.get('twitchUser') || 'streamer';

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
          background: 'url("https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1280&q=80") center/cover',
          padding: '70px',
          boxSizing: 'border-box',
          fontFamily: 'Inter',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Затемнение фона для читаемости */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.6)',
          }}
        />

        {/* Световой след от котика к заголовку (опционально) */}
        <div
          style={{
            position: 'absolute',
            top: '100px',
            right: '100px',
            width: '700px',
            height: '300px',
            background: 'linear-gradient(135deg, rgba(255,183,77,0.1) 0%, transparent 60%)',
            transform: 'rotate(-20deg)',
            transformOrigin: 'top right',
            clipPath: 'polygon(100% 30%, 100% 70%, 0% 0%, 0% 100%)',
          }}
        />

        {/* Аватар котика со свечением и обводкой */}
        <div
          style={{
            position: 'absolute',
            top: '60px',
            right: '80px',
            width: '140px',
            height: '140px',
          }}
        >
          {/* Внешнее свечение */}
          <div
            style={{
              position: 'absolute',
              top: '-25px',
              left: '-25px',
              right: '-25px',
              bottom: '-25px',
              background: 'radial-gradient(circle, rgba(255,183,77,0.6) 0%, transparent 70%)',
              borderRadius: '50%',
              filter: 'blur(25px)',
            }}
          />
          {/* Обводка */}
          <div
            style={{
              width: '100%',
              height: '100%',
              border: '4px solid #E65100',
              borderRadius: '50%',
              background: '#FF9800',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '80px',
              position: 'relative',
              zIndex: 1,
              boxShadow: '0 0 30px rgba(255,183,77,0.6)',
            }}
          >
            🐱
          </div>
        </div>

        {/* LIVE бейдж */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '60px', position: 'relative', zIndex: 1 }}>
          <div
            style={{
              width: '24px',
              height: '24px',
              background: '#FF0000',
              borderRadius: '50%',
              marginRight: '18px',
              boxShadow: '0 0 20px rgba(255,0,0,0.8)',
            }}
          />
          <div
            style={{
              fontSize: '54px',
              fontWeight: 800,
              letterSpacing: '6px',
              color: '#FF4444',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            LIVE
          </div>
        </div>

        {/* Главный заголовок — 84px */}
        <div
          style={{
            fontSize: '84px',
            fontWeight: 800,
            marginBottom: '30px',
            lineHeight: 1.1,
            maxWidth: '1100px',
            color: '#FFFFFF',
            textShadow: '0 2px 4px rgba(0,0,0,0.4)',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {title}
        </div>

        {/* Игра с иконкой лапки */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: '42px',
            color: '#FFB74D',
            fontWeight: 600,
            marginBottom: 'auto',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {/* SVG иконка лапки */}
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="#FFB74D"
            style={{ marginRight: '10px' }}
          >
            <path d="M12 2C10.9 2 10 2.9 10 4C10 5.1 10.9 6 12 6C13.1 6 14 5.1 14 4C14 2.9 13.1 2 12 2ZM7 5C5.9 5 5 5.9 5 7C5 8.1 5.9 9 7 9C8.1 9 9 8.1 9 7C9 5.9 8.1 5 7 5ZM17 5C15.9 5 15 5.9 15 7C15 8.1 15.9 9 17 9C18.1 9 19 8.1 19 7C19 5.9 18.1 5 17 5ZM12 8C9.5 8 7.2 9.2 5.8 11.1C5.3 11.8 5 12.6 5 13.5C5 16.5 8.1 19 12 19C15.9 19 19 16.5 19 13.5C19 12.6 18.7 11.8 18.2 11.1C16.8 9.2 14.5 8 12 8Z" />
          </svg>
          {game}
        </div>

        {/* Низ — ник и кнопка CTA */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <div style={{ fontSize: '32px', color: '#9ca3af', fontWeight: 500 }}>
            {'twitch.tv/' + twitchUser}
          </div>
          {/* Кнопка CTA с тенью и бликом */}
          <div
            style={{
              position: 'relative',
              background: 'linear-gradient(180deg, #FF8A65 0%, #FF7043 100%)',
              padding: '16px 32px',
              borderRadius: '12px',
              boxShadow: '0px 6px 12px rgba(0,0,0,0.4)',
            }}
          >
            {/* Внутренний блик */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '2px',
                background: '#FFAB91',
                opacity: 0.5,
                borderRadius: '12px 12px 0 0',
              }}
            />
            <div
              style={{
                fontSize: '30px',
                color: '#FFFFFF',
                fontWeight: 700,
                position: 'relative',
                zIndex: 1,
              }}
            >
              Заходи смотреть!
            </div>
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
