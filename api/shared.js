// === ОБЩИЕ УТИЛИТЫ И КОМПОНЕНТЫ ===
    
const FONT_URLS = {
  800: 'https://fonts.gstatic.com/s/nunito/v32/XRXI3I6Li01BKofiOc5wtlZ2di8HDDsmRTM9jo7eTWk.ttf',
  700: 'https://fonts.gstatic.com/s/nunito/v32/XRXI3I6Li01BKofiOc5wtlZ2di8HDFwmRTM9jo7eTWk.ttf',
  400: 'https://fonts.gstatic.com/s/nunito/v32/XRXI3I6Li01BKofiOc5wtlZ2di8HDLshRTM9jo7eTWk.ttf',
};
    
// Загрузка шрифтов (один раз, кэшируется Vercel)
let fontsCache = null;
module.exports.loadFonts = async () => {
  if (fontsCache) return fontsCache;
  const [f800, f700, f400] = await Promise.all([
    fetch(FONT_URLS[800]).then(r => r.arrayBuffer()),
    fetch(FONT_URLS[700]).then(r => r.arrayBuffer()),
    fetch(FONT_URLS[400]).then(r => r.arrayBuffer()),
  ]);
  fontsCache = [
    { name: 'Nunito', data: f800, weight: 800 },
    { name: 'Nunito', data: f700, weight: 700 },
    { name: 'Nunito', data: f400, weight: 400 },
  ];
  return fontsCache;
};

// Перенос слов по ширине
module.exports.wrap = (text, fs, zoneW = 760, charW = 0.58) => {
  const maxChars = Math.floor(zoneW / (fs * charW));
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (test.length <= maxChars) cur = test;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
};

// === КИРПИЧИ (настраиваемые цвета) ===
module.exports.makeBricks = (h, opts = {}) => {
  const {
    base = '#3a2414',
    highlight = '#2e1a0e',
    mortar = '#251608',
    bw = 96, bh = 40, gp = 4,
  } = opts;
  const bricks = [];
  const cols = Math.ceil(1280 / (bw + gp)) + 1;
  const rows = Math.ceil(720 / (bh + gp)) + 1;
  const pal = [base, highlight, '#2E1A0E'];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw / 2);
    for (let c = 0; c < cols; c++) {
      bricks.push(h('rect', {
        x: c * (bw + gp) - off - gp,
        y: r * (bh + gp) - gp,
        width: bw, height: bh, rx: 2,
        fill: pal[(r * 7 + c * 13) % 3],
        stroke: mortar,
        strokeWidth: 1.5,
      }));
    }
  }
  return bricks;
};

// === ЛАПКА ===
module.exports.makePaw = (h, size, color = '#FFB74D') => {
  const shadow = '#FF9800';
  return h('svg', { viewBox: '0 0 36 36', width: size, height: size, style: { flexShrink: 0 } }, [
    h('ellipse', { cx: 18, cy: 25, rx: 9, ry: 7, fill: color }),
    h('ellipse', { cx: 18, cy: 27, rx: 6, ry: 3.5, fill: shadow, opacity: 0.35 }),
    h('ellipse', { cx: 8, cy: 13, rx: 3.5, ry: 4.5, fill: color }),
    h('ellipse', { cx: 18, cy: 9, rx: 3.5, ry: 4.5, fill: color }),
    h('ellipse', { cx: 28, cy: 13, rx: 3.5, ry: 4.5, fill: color }),
    h('ellipse', { cx: 8, cy: 15, rx: 2, ry: 2.5, fill: shadow, opacity: 0.35 }),
    h('ellipse', { cx: 18, cy: 11, rx: 2, ry: 2.5, fill: shadow, opacity: 0.35 }),
    h('ellipse', { cx: 28, cy: 15, rx: 2, ry: 2.5, fill: shadow, opacity: 0.35 }),
  ]);
};

// === КОТИК (с настраиваемым свечением) ===
module.exports.makeCat = (h, opts = {}) => {
  const {
    top = 48, right = 40, size = 140,
    glowBlur = 25, glowOpacity = 0.5, glowSpread = 8,
    border = '#E65100', borderWidth = 4,
  } = opts;
  const glowColor = '#FFB74D';
  return h('div', {
    style: {
      position: 'absolute', top, right, width: size, height: size,
      borderRadius: '50%',
      background: 'radial-gradient(circle at 50% 40%, #ffb347 0%, #ff8c2a 70%, #e06a15 100%)',
      border: `${borderWidth}px solid ${border}`,
      boxShadow: `0 0 ${glowBlur}px rgba(255,183,77,${glowOpacity})`,
      zIndex: 10,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    },
  }, [
    h('svg', { viewBox: '0 0 200 200', width: size, height: size }, [
      h('path', { d: 'M55 75 L70 35 L90 65 Z', fill: '#ff8c2a', stroke: '#c45210', strokeWidth: 3, strokeLinejoin: 'round' }),
      h('path', { d: 'M145 75 L130 35 L110 65 Z', fill: '#ff8c2a', stroke: '#c45210', strokeWidth: 3, strokeLinejoin: 'round' }),
      h('path', { d: 'M62 70 L72 45 L85 67 Z', fill: '#ffb347' }),
      h('path', { d: 'M138 70 L128 45 L115 67 Z', fill: '#ffb347' }),
      h('path', { d: 'M95 55 Q100 65 105 55', stroke: '#c45210', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' }),
      h('path', { d: 'M88 50 Q93 62 98 50', stroke: '#c45210', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' }),
      h('path', { d: 'M102 50 Q107 62 112 50', stroke: '#c45210', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' }),
      h('ellipse', { cx: 75, cy: 115, rx: 10, ry: 7, fill: '#ffb347', opacity: 0.5 }),
      h('ellipse', { cx: 125, cy: 115, rx: 10, ry: 7, fill: '#ffb347', opacity: 0.5 }),
      h('ellipse', { cx: 82, cy: 95, rx: 7, ry: 9, fill: '#1a0f06' }),
      h('ellipse', { cx: 118, cy: 95, rx: 7, ry: 9, fill: '#1a0f06' }),
      h('circle', { cx: 84, cy: 92, r: 2.5, fill: '#fff' }),
      h('circle', { cx: 120, cy: 92, r: 2.5, fill: '#fff' }),
      h('path', { d: 'M95 110 L105 110 L100 117 Z', fill: '#c45210' }),
      h('path', { d: 'M100 117 Q95 123 90 121', stroke: '#1a0f06', strokeWidth: 2, fill: 'none', strokeLinecap: 'round' }),
      h('path', { d: 'M100 117 Q105 123 110 121', stroke: '#1a0f06', strokeWidth: 2, fill: 'none', strokeLinecap: 'round' }),
      h('line', { x1: 60, y1: 115, x2: 85, y2: 118, stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' }),
      h('line', { x1: 60, y1: 125, x2: 85, y2: 125, stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' }),
      h('line', { x1: 140, y1: 115, x2: 115, y2: 118, stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' }),
      h('line', { x1: 140, y1: 125, x2: 115, y2: 125, stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' }),
    ]),
  ]);
};

// === ЛАМПА (с настраиваемыми цветами для started/ended) ===
module.exports.makeLamp = (h, opts = {}) => {
  const {
    top = -36, left = 560, width = 160, height = 200,
    glassFill = '#fff4d6', innerFill = '#ffeb99',
    filamentStroke = '#ff8c2a', filamentGlow = '#ffb347',
    filamentGlowOpacity = 0.6,
    hasGlow = false, glowRadius = 14, glowOpacity = 0.45,
    outline = null, outlineWidth = 0,
  } = opts;
  const children = [
    h('rect', { x: 85, y: 0, width: 30, height: 12, fill: '#2a1a0a', rx: 2 }),
    h('line', { x1: 100, y1: 12, x2: 100, y2: 130, stroke: '#1a0f06', strokeWidth: 3 }),
    h('line', { x1: 100, y1: 12, x2: 100, y2: 130, stroke: '#3a2414', strokeWidth: 1.5 }),
    h('path', { d: 'M85 130 L115 130 L112 155 L88 155 Z', fill: '#4a3020', stroke: '#2a1a0a', strokeWidth: 1.5 }),
    h('line', { x1: 87, y1: 138, x2: 113, y2: 138, stroke: '#2a1a0a', strokeWidth: 1 }),
    h('line', { x1: 87, y1: 146, x2: 113, y2: 146, stroke: '#2a1a0a', strokeWidth: 1 }),
    h('path', { d: 'M88 155 Q88 170 78 185 Q68 200 75 220 Q82 235 100 238 Q118 235 125 220 Q132 200 122 185 Q112 170 112 155 Z', fill: glassFill, opacity: 0.95 }),
    h('path', { d: 'M92 160 Q92 172 84 185 Q76 198 82 215 Q88 228 100 230 Q112 228 118 215 Q124 198 116 185 Q108 172 108 160 Z', fill: innerFill, opacity: 0.8 }),
  ];
  if (hasGlow) {
    children.push(h('circle', { cx: 100, cy: 195, r: glowRadius, fill: filamentStroke, opacity: glowOpacity }));
  }
  children.push(
    h('path', { d: 'M95 175 Q98 185 100 195 Q102 185 105 175', stroke: filamentStroke, strokeWidth: 1.5, fill: 'none', strokeLinecap: 'round' }),
    h('path', { d: 'M97 180 Q100 190 103 180', stroke: filamentGlow, strokeWidth: 1, fill: 'none', strokeLinecap: 'round' }),
    h('ellipse', { cx: 92, cy: 195, rx: 4, ry: 12, fill: '#fff', opacity: filamentGlowOpacity })
  );
  if (outline) {
    children.push(h('path', {
      d: 'M88 155 Q88 170 78 185 Q68 200 75 220 Q82 235 100 238 Q118 235 125 220 Q132 200 122 185 Q112 170 112 155 Z',
      fill: 'none', stroke: outline, strokeWidth: outlineWidth,
    }));
  }
  return h('svg', { viewBox: '0 0 200 260', width, height,
    style: { position: 'absolute', top, left, zIndex: 8 } }, children);
};

// === ОТПРАВКА В TELEGRAM ===
module.exports.sendToTelegram = async (imageBuffer, caption, twitchUser, replyMarkupText, customChatId) => {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = customChatId || process.env.CHAT_ID;
  
  const formData = new FormData();
  formData.append('chat_id', chatId);
  formData.append('parse_mode', 'HTML');
  
  // Если есть картинка — отправляем как фото (поле caption)
  if (imageBuffer) {
    formData.append('photo', new Blob([imageBuffer], { type: 'image/png' }), 'preview.png');
    formData.append('caption', caption);
  } else {
    // Если только текст — отправляем как сообщение (поле text)
    formData.append('text', caption);
  }
  
  // Если есть кнопка — добавляем
  if (replyMarkupText) {
    const replyMarkup = JSON.stringify({
      inline_keyboard: [[{ text: replyMarkupText, url: 'https://twitch.tv/' + twitchUser }]]
    });
    formData.append('reply_markup', replyMarkup);
  }
  
  const endpoint = imageBuffer ? 'sendPhoto' : 'sendMessage';
  const tgResponse = await fetch('https://api.telegram.org/bot' + token + '/' + endpoint, {
    method: 'POST', body: formData,
  });
  return await tgResponse.json();
};
