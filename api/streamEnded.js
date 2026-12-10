module.exports = async function handler(req, res) {
  const { ImageResponse } = await import('@vercel/og');
  const React = await import('react');
  const h = React.createElement;
  const shared = await import('./shared.js'); // ← ДОБАВЛЕНО

  if (req.query.key !== process.env.SECRET_KEY) {
    return res.status(403).json({ error: 'Неверный ключ' });
  }

  const twitchUser = req.query.twitchUser || 'streamer';
  const CAT_X = 1180, CAT_Y = 120; // центр котика — источник света

  const fonts = await shared.loadFonts();
  const bricks = shared.makeBricks(h);

  const element = h('div', {
    style: { width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: '#0a0502', fontFamily: 'Nunito', color: '#fff', display: 'flex' },
  }, [
    h('svg', { width: 1280, height: 720, style: { position: 'absolute', top: 0, left: 0 } }, bricks),

           // Свет: лампа — главный источник, котик — маленький ореол
    h('svg', { width: 1280, height: 720, style: { position: 'absolute', top: 0, left: 0, zIndex: 2 } }, [
      h('defs', null, [
        h('filter', { id: 'glowBlur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, [
          h('feGaussianBlur', { stdDeviation: '25' }),
        ]),
        h('filter', { id: 'catBlur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, [
          h('feGaussianBlur', { stdDeviation: '15' }),
        ]),
        // ГЛАВНЫЙ источник — тлеющая лампа, широкий мягкий ореол по центру
        h('radialGradient', { id: 'lampGlow', gradientUnits: 'userSpaceOnUse', cx: 640, cy: 170, r: 520 }, [
          h('stop', { offset: '0%', stopColor: '#FFD278', stopOpacity: 0.38 }),
          h('stop', { offset: '35%', stopColor: '#FFB450', stopOpacity: 0.20 }),
          h('stop', { offset: '70%', stopColor: '#FF963C', stopOpacity: 0.08 }),
          h('stop', { offset: '100%', stopColor: '#FF963C', stopOpacity: 0 }),
        ]),
        // Котик — только ореол вокруг себя, на несколько пикселей
        h('radialGradient', { id: 'catGlow', gradientUnits: 'userSpaceOnUse', cx: CAT_X, cy: CAT_Y, r: 190 }, [
          h('stop', { offset: '0%', stopColor: '#FFB74D', stopOpacity: 0.20 }),
          h('stop', { offset: '60%', stopColor: '#FFB74D', stopOpacity: 0.06 }),
          h('stop', { offset: '100%', stopColor: '#FFB74D', stopOpacity: 0 }),
        ]),
        // Виньетка: центр у лампы светлый, углы тёмные, но кирпичи читались
        h('radialGradient', { id: 'vig', gradientUnits: 'userSpaceOnUse', cx: 640, cy: 220, r: 820 }, [
          h('stop', { offset: '0%', stopColor: '#000', stopOpacity: 0 }),
          h('stop', { offset: '45%', stopColor: '#000', stopOpacity: 0.10 }),
          h('stop', { offset: '75%', stopColor: '#000', stopOpacity: 0.40 }),
          h('stop', { offset: '100%', stopColor: '#000', stopOpacity: 0.68 }),
        ]),
      ]),
      // Сначала ореол лампы (главный), потом маленький ореол котика
      h('rect', { x: 0, y: 0, width: 1280, height: 720, fill: 'url(#lampGlow)', filter: 'url(#glowBlur)' }),
      h('rect', { x: 0, y: 0, width: 1280, height: 720, fill: 'url(#catGlow)', filter: 'url(#catBlur)' }),
      // Виньетка поверх — но мягкая, чтобы кирпичи не провалились в чёрный
      h('rect', { x: 0, y: 0, width: 1280, height: 720, fill: 'url(#vig)', filter: 'url(#glowBlur)' }),
    ]),

    // Погасшая лампа с контуром и тлеющей нитью
    shared.makeLamp(h, {
      glassFill: '#241a12',
      innerFill: '#2e2016',
      filamentStroke: '#c45210',
      filamentGlow: '#ff8c2a',
      filamentGlowOpacity: 0.3,
      hasGlow: true,
      glowRadius: 10,
      glowOpacity: 0.2,
      outline: '#3E2723',
      outlineWidth: 1,
    }),

    // END бейдж
    h('div', { style: { position: 'absolute', top: 60, left: 80, display: 'flex', alignItems: 'center', gap: 12, zIndex: 10 } }, [
      h('div', { style: { fontSize: 38, fontWeight: 800, letterSpacing: 4, color: '#FFB74D', textShadow: '0 2px 4px rgba(0,0,0,0.9)' } }, '🌙 END'),
    ]),

    // Котик с обводкой и свечением (по ТЗ)
    shared.makeCat(h, {
      glowBlur: 25,
      glowOpacity: 0.5,
      glowSpread: 8,
      border: '#E65100',
      borderWidth: 4,
    }),

    // Контент: прощание (по ТЗ — увеличенные размеры)
    h('div', { style: { position: 'absolute', top: 300, left: 80, width: 760, zIndex: 10,
      display: 'flex', flexDirection: 'column' } }, [
      h('div', { style: { fontSize: 84, fontWeight: 800, lineHeight: 1.08, color: '#fff',
        textShadow: '0 2px 4px rgba(0,0,0,0.4)', letterSpacing: -1, marginBottom: 24 } },
        'Спасибо за просмотр!'),
      h('div', { style: { fontSize: 48, fontWeight: 700, color: '#FFB74D',
        textShadow: '0 2px 4px rgba(0,0,0,0.4)', marginBottom: 12 } },
        'До новых встреч!'),
      h('div', { style: { fontFamily: 'Nunito', fontWeight: 400, fontSize: 26,
        color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 4px rgba(0,0,0,0.9)' } },
        'twitch.tv/' + twitchUser),
    ]),

    // CTA поднята на Y=520 (bottom: 720-520-высота кнопки ≈ 140)
    h('div', { style: { position: 'absolute', top: 520, right: 100, background: '#FF6B35', color: '#fff',
      padding: '22px 46px', borderRadius: 14, fontSize: 34, fontWeight: 800,
      letterSpacing: 0.5, whiteSpace: 'nowrap', zIndex: 10,
      border: '2px solid #E65100' } }, 'Подпишись на канал!'),
  ]);

  const image = new ImageResponse(element, { width: 1280, height: 720, fonts });
  const imageBuffer = Buffer.from(await image.arrayBuffer());

  const caption = '🌙 <b>Стрим завершён</b>\n\nСпасибо за просмотр, до новых встреч!\n\n🔗 twitch.tv/' + twitchUser;

  try {
    const tgData = await shared.sendToTelegram(imageBuffer, caption, twitchUser, '🔗 Мой Twitch');
    return res.status(200).json({ ok: true, telegram: tgData });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
