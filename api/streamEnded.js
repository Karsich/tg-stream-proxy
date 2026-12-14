const shared = require('./shared');

module.exports = async function handler(req, res) {
  const { ImageResponse } = await import('@vercel/og');
  const React = await import('react');
  const h = React.createElement;

  if (req.query.key !== process.env.SECRET_KEY) {
    return res.status(403).json({ error: 'Неверный ключ' });
  }

  const twitchUser = req.query.twitchUser || 'streamer';
  const duration = req.query.duration || '—';
  const topChatter = req.query.topChatter || '—';
  const topCount = req.query.topCount || '0';
  const peakViewersRaw = req.query.peakViewers || '—';
  const chatCountsRaw = req.query.chatCounts || '{}';

  // Парсим полный счётчик чата
  let chatCountsObj = {};
  try { chatCountsObj = JSON.parse(chatCountsRaw); } catch {}
  
  const totalMessages = Object.values(chatCountsObj).reduce((sum, n) => sum + n, 0);
  const uniqueChatters = Object.keys(chatCountsObj).length;
  
  // Топ-3 чаттера (для красоты)
  const top3 = Object.entries(chatCountsObj)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, count]) => `${name} (${count})`)
    .join(', ');

  // Склонение "зритель/зрителя/зрителей"
    function pluralize(n, one, few, many) {
    n = Math.abs(parseInt(n)) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }
  const peakNum = parseInt(peakViewersRaw);
  const peakLabel = !isNaN(peakNum)
    ? peakNum + ' ' + pluralize(peakNum, 'котёнок', 'котёнка', 'котят')
    : peakViewersRaw;

  const CAT_X = 1180, CAT_Y = 120;

  const fonts = await shared.loadFonts();
  const bricks = shared.makeBricks(h);

  const element = h('div', {
    style: { width: '100%', height: '100%', position: 'relative', overflow: 'hidden',
      background: '#0a0502', fontFamily: 'Nunito', color: '#fff', display: 'flex' },
  }, [
    h('svg', { width: 1280, height: 720, style: { position: 'absolute', top: 0, left: 0 } }, bricks),

    // Свет: тлеющая лампа (центр) + котик-ночник (справа)
    h('svg', { width: 1280, height: 720, style: { position: 'absolute', top: 0, left: 0, zIndex: 2 } }, [
      h('defs', null, [
        h('filter', { id: 'glowBlur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, [
          h('feGaussianBlur', { stdDeviation: '15' }),
        ]),
        h('filter', { id: 'catBlur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, [
          h('feGaussianBlur', { stdDeviation: '10' }),
        ]),
        h('radialGradient', { id: 'lampGlow', gradientUnits: 'userSpaceOnUse', cx: 640, cy: 80, r: 140 }, [
          h('stop', { offset: '0%', stopColor: '#FFD278', stopOpacity: 0.12 }),
          h('stop', { offset: '50%', stopColor: '#FFB450', stopOpacity: 0.06 }),
          h('stop', { offset: '100%', stopColor: '#FF963C', stopOpacity: 0 }),
        ]),
        h('radialGradient', { id: 'catGlow', gradientUnits: 'userSpaceOnUse', cx: CAT_X, cy: CAT_Y, r: 80 }, [
          h('stop', { offset: '0%', stopColor: '#FFB74D', stopOpacity: 0.08 }),
          h('stop', { offset: '100%', stopColor: '#FFB74D', stopOpacity: 0 }),
        ]),
        h('radialGradient', { id: 'vig', gradientUnits: 'userSpaceOnUse', cx: 640, cy: 360, r: 500 }, [
          h('stop', { offset: '0%', stopColor: '#000', stopOpacity: 0 }),
          h('stop', { offset: '30%', stopColor: '#000', stopOpacity: 0.20 }),
          h('stop', { offset: '60%', stopColor: '#000', stopOpacity: 0.65 }),
          h('stop', { offset: '100%', stopColor: '#000', stopOpacity: 0.92 }),
        ]),
      ]),
      h('rect', { x: 0, y: 0, width: 1280, height: 720, fill: 'url(#lampGlow)', filter: 'url(#glowBlur)' }),
      h('rect', { x: 0, y: 0, width: 1280, height: 720, fill: 'url(#catGlow)', filter: 'url(#catBlur)' }),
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

    // Котик с обводкой и свечением
    shared.makeCat(h, {
      glowBlur: 25,
      glowOpacity: 0.5,
      glowSpread: 8,
      border: '#E65100',
      borderWidth: 4,
    }),

        // Контент: прощание + статистика
    h('div', { style: { position: 'absolute', top: 240, left: 80, width: 760, zIndex: 10,
      display: 'flex', flexDirection: 'column' } }, [
      h('div', { style: { fontSize: 84, fontWeight: 800, lineHeight: 1.08, color: '#fff',
        textShadow: '0 2px 4px rgba(0,0,0,0.4)', letterSpacing: -1, marginBottom: 20 } },
        'Спасибо за просмотр!'),
      h('div', { style: { fontSize: 48, fontWeight: 700, color: '#FFB74D',
        textShadow: '0 2px 4px rgba(0,0,0,0.4)', marginBottom: 8 } },
        'До новых встреч!'),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 } }, [
  h('svg', { viewBox: '0 0 24 24', width: 22, height: 22 }, [
    h('path', { d: 'M4 2 L4 19 L8 19 L8 22 L11 22 L11 19 L14 19 L14 16 L18 16 L22 12 L22 2 Z M20 11 L17 14 L13 14 L13 17 L10 17 L10 20 L8 20 L8 4 L20 4 Z M16 7 L16 12 L18 12 L18 7 Z M12 7 L12 12 L14 12 L14 7 Z',
            fill: '#9146FF' }),
  ]),
  h('div', { style: { fontFamily: 'Nunito', fontWeight: 400, fontSize: 26,
    color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 4px rgba(0,0,0,0.9)' } },
    'twitch.tv/' + twitchUser),
]),

      // Статистика: одна строка с переносом топ-чаттера
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } }, [
        // Первая строка: длительность + пик зрителей
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 40 } }, [
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } }, [
            h('svg', { viewBox: '0 0 24 24', width: 28, height: 28 }, [
              h('circle', { cx: 12, cy: 12, r: 10, fill: 'none', stroke: '#FFB74D', strokeWidth: 2 }),
              h('path', { d: 'M12 6 L12 12 L16 14', stroke: '#FFB74D', strokeWidth: 2, fill: 'none', strokeLinecap: 'round' }),
            ]),
            h('div', { style: { fontFamily: 'Nunito', fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.9)' } }, duration),
          ]),
          h('div', { style: { width: 1, height: 30, background: '#FFB74D', opacity: 0.3 } }),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } }, [
            h('svg', { viewBox: '0 0 24 24', width: 28, height: 28 }, [
              h('path', { d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z',
                fill: 'none', stroke: '#FFB74D', strokeWidth: 2 }),
              h('circle', { cx: 12, cy: 12, r: 3, fill: 'none', stroke: '#FFB74D', strokeWidth: 2 }),
            ]),
            h('div', { style: { fontFamily: 'Nunito', fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.9)' } }, peakLabel),
          ]),
        ]),
        // Вторая строка: топ-чаттер (отдельно, чтобы влез длинный ник)
               h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } }, [
          h('svg', { viewBox: '0 0 24 24', width: 28, height: 28 }, [
            h('path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
              fill: 'none', stroke: '#FFB74D', strokeWidth: 2 }),
          ]),
          h('div', { style: { fontFamily: 'Nunito', fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.9)',
  whiteSpace: 'nowrap' } },
  topChatter !== '—' && topCount !== '0'
    ? 'Самый активный котёнок: ' + topChatter + ' (' + topCount + ' сообщ.)'
    : 'Самый активный котёнок: Ты! 💛'),
        ]),
      ]),
    ]),

    h('div', { style: { position: 'absolute', top: 510, right: 100, background: '#FF6B35', color: '#fff',
  padding: '22px 46px', borderRadius: 14, fontSize: 34, fontWeight: 800,
  letterSpacing: 0.5, whiteSpace: 'nowrap', zIndex: 10,
  border: '2px solid #E65100',
  boxShadow: '0 8px 24px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.4)' } }, 'Подпишись на канал!'),
  ]);

  const image = new ImageResponse(element, { width: 1280, height: 720, fonts });
  const imageBuffer = Buffer.from(await image.arrayBuffer());

    // Формируем красивую подпись для топ-чаттера
    const topChatterLine = topChatter !== '—' && topCount !== '0'
    ? '💬 Самый активный котёнок: ' + topChatter + ' (' + topCount + ' сообщ.)\n'
    : '';

  const caption = '🌙 <b>Стрим завершён</b>\n\n'
    + 'Спасибо всем котятам, кто был с нами! 💛\n\n'
    + '⏱ Длительность: ' + duration + '\n'
    + '👁 Пик: ' + peakLabel + '\n'
    + '💬 Сообщений в чате: ' + totalMessages + '\n'
    + '👥 Уникальных котят: ' + uniqueChatters + '\n'
    + topChatterLine
    + '\n🔗 twitch.tv/' + twitchUser;

    // === Детальная статистика для личного чата ===
  const chatCountsObj = (() => {
    try { return JSON.parse(chatCounts); } catch { return {}; }
  })();
  const totalMessages = Object.values(chatCountsObj).reduce((sum, count) => sum + count, 0);
  const uniqueChatters = Object.keys(chatCountsObj).length;

   const topChatterDetail = topChatter !== '—' && topCount !== '0'
    ? '🏆 Топ-чаттер: ' + topChatter + ' (' + topCount + ' сообщ.)\n'
    : '🏆 Все котята молчали — ты был самым активным! 💛\n';

  const top3Line = top3 ? '🥇 Топ-3: ' + top3 + '\n' : '';

  const personalCaption = '📊 <b>Детальная статистика стрима</b>\n\n'
    + '⏱ Длительность: ' + duration + '\n'
    + '👁 Пик зрителей: ' + peakLabel + '\n'
    + '💬 Всего сообщений: ' + totalMessages + '\n'
    + '👥 Уникальных котят в чате: ' + uniqueChatters + '\n'
    + (uniqueChatters > 0 && totalMessages > 0
      ? '📈 Среднее на котёнка: ' + Math.round(totalMessages / uniqueChatters) + ' сообщ.\n'
      : '')
    + top3Line
    + '\n' + topChatterDetail
    + '\nСпасибо за стрим! 🐱';

  try {
    // Отправка в канал (картинка)
    const tgData = await shared.sendToTelegram(imageBuffer, caption, twitchUser, '🔗 Мой Twitch');
    
    // Отправка в личный чат (текст)
    const personalChatId = process.env.PERSONAL_CHAT_ID;
    if (personalChatId) {
      const personalTgData = await shared.sendToTelegram(
        null, // без картинки
        personalCaption,
        twitchUser,
        null, // без кнопки
        personalChatId
      );
      return res.status(200).json({ ok: true, telegram: tgData, personal: personalTgData });
    }
    
    return res.status(200).json({ ok: true, telegram: tgData });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
