// Country card models. Loads before web/card.js: its helpers (el, seal, linear...) exist by the time a message arrives.
(() => {
  const W = 1024;
  const H = 646;
  const SANS = "Arial, 'Helvetica Neue', sans-serif";
  const WIDE = 'Verdana, Tahoma, sans-serif';
  const DIN = "Bahnschrift, 'DIN Alternate', Arial, sans-serif";
  const SERIF = "'Palatino Linotype', Palatino, Georgia, serif";
  const MONO = "'Commit Mono', Consolas, monospace";

  // rough outline of Brazil in longitude, latitude
  const BRAZIL = [[-60.2, 5.2], [-59.9, 2.3], [-56.5, 1.9], [-52.6, 2.3], [-51.6, 4.2], [-50, 1.8], [-50, 0], [-48, -0.7], [-44.3, -2.5], [-41.5, -2.9], [-38.5, -3.7], [-35.3, -5.2], [-34.8, -7.5], [-35.3, -9.5], [-37.5, -11.7], [-39, -13.5], [-39.2, -17.5], [-40, -20], [-41.8, -22.7], [-44.5, -23.1], [-48, -25.3], [-48.7, -28.3], [-50.5, -30.5], [-52.3, -33], [-53.4, -33.7], [-53.5, -32.5], [-57.6, -30.2], [-55.8, -28.2], [-53.8, -27.1], [-54.6, -25.6], [-54.3, -24], [-55.5, -23.9], [-55.8, -22.3], [-57.9, -22.1], [-57.8, -18.5], [-58.4, -16.4], [-60.2, -16.2], [-60.5, -13.8], [-63, -12.6], [-65.3, -11], [-65.3, -9.8], [-68.7, -11.1], [-70.6, -11], [-70.5, -9.5], [-72.2, -10], [-73.2, -9.4], [-73.9, -7.4], [-72.9, -5.2], [-70, -4.3], [-69.4, -1], [-69.8, 1.7], [-67.3, 2], [-66.8, 1.2], [-64, 1.9], [-63.4, 3.9], [-60.8, 4.9]];

  let current = null;

  const add = (parent, ...nodes) => {
    parent.append(...nodes.filter(Boolean));
    return parent;
  };

  const upper = (value) => String(value || '').toUpperCase();
  const fullName = (card) => `${card.firstname || ''} ${card.lastname || ''}`.trim();
  const dotted = (date) => String(date || '-').replace(/\//g, '.');

  const place = (node, box) => {
    node.style.position = 'absolute';
    for (const key of ['left', 'top', 'width', 'height', 'right', 'bottom']) if (box[key] !== undefined) node.style[key] = `${box[key]}px`;
    return node;
  };

  // [x, y] is the top left corner; with a width the text shrinks to fit it
  const write = (face, text, x, y, size, style = {}, width) => {
    const node = place(el('div', width ? 'm-text fit' : 'm-text', text), { left: x, top: y, width });
    Object.assign(node.style, { fontSize: `${size}px`, ...style });
    face.appendChild(node);
    return node;
  };

  const paper = (face, draw) => {
    const canvas = place(el('canvas'), { left: 0, top: 0 });
    canvas.width = W;
    canvas.height = H;
    draw(canvas.getContext('2d'));
    face.appendChild(canvas);
  };

  // fine wavy lines inside a shape: what gives security paper its look
  const hatch = (ctx, shape, color, angle, gap, wave = 2, width = 0.9) => {
    ctx.save();
    if (shape) {
      ctx.beginPath();
      shape(ctx);
      ctx.clip();
    }
    ctx.translate(W / 2, H / 2);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let y = -700; y < 700; y += gap) {
      ctx.moveTo(-700, y);
      for (let x = -700; x <= 700; x += 7) ctx.lineTo(x, y + Math.sin(x / 9 + y / 40) * wave);
    }
    ctx.stroke();
    ctx.restore();
  };

  const microtext = (ctx, text, color, size, gap, angle = 0, shape) => {
    ctx.save();
    if (shape) {
      ctx.beginPath();
      shape(ctx);
      ctx.clip();
    }
    ctx.translate(W / 2, H / 2);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.fillStyle = color;
    ctx.font = `700 ${size}px ${SANS}`;
    const line = text.repeat(Math.ceil(2600 / Math.max(1, ctx.measureText(text).width)));
    for (let y = -700, i = 0; y < 700; y += gap, i++) ctx.fillText(line, -900 - ((i * 137) % 400), y);
    ctx.restore();
  };

  const rosette = (ctx, x, y, radius, color, petals = 12) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.8;
    for (let k = 0; k < 16; k++) {
      ctx.beginPath();
      for (let i = 0; i <= 360; i += 2) {
        const a = (i * Math.PI) / 180;
        const r = radius * (0.35 + k * 0.042) + Math.sin(a * petals + k * 0.5) * radius * 0.09;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  const starPath = (ctx, x, y, outer, inner) => {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? inner : outer;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
  };

  const mapPath = (ctx, x, y, size) => {
    for (const [lon, lat] of BRAZIL) ctx.lineTo(x + ((lon + 74) / 39.2) * size, y + ((5.2 - lat) / 39.2) * size);
    ctx.closePath();
  };

  const mapBadge = (face, x, y, size, from, to) => {
    const canvas = place(el('canvas'), { left: x, top: y });
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const fill = ctx.createLinearGradient(0, 0, size, size);
    fill.addColorStop(0, from);
    fill.addColorStop(1, to);
    ctx.fillStyle = fill;
    ctx.beginPath();
    mapPath(ctx, 0, 0, size);
    ctx.fill();
    face.appendChild(canvas);
  };

  const logo = (face, card, x, y, size) => {
    const box = place(el('div', `m-logo ${card.emblem ? card.logoBackground || 'color' : 'none'}`), { left: x, top: y, width: size, height: size });
    face.appendChild(add(box, card.emblem ? image('crest', card.emblem) : seal(card.state)));
  };

  const portrait = (face, photo, box, className) => {
    const node = place(el('div', `m-photo ${className || ''}`), box);
    face.appendChild(add(node, photo ? image('', photo) : el('div', 'm-silhouette')));
  };

  const ghost = (face, photo, box, opacity) => {
    const node = place(el('div', 'm-photo m-ghost'), box);
    node.style.opacity = opacity;
    if (photo) face.appendChild(add(node, image('', photo)));
  };

  const signature = (face, card, x, y, width, size = 42) => {
    const box = place(el('div', 'm-signature'), { left: x, top: y, width });
    const words = fullName(card).split(/\s+/);
    const name = el('i', 'shrink', words.length > 5 ? `${words[0]} ${words[words.length - 1]}` : words.join(' '));
    name.style.fontSize = `${size}px`;
    face.appendChild(add(box, name));
  };

  // the issuer signs with a scribble that is always the same for a card
  const scribble = (face, rand, x, y, width) => {
    const svg = place(svgEl('svg', { viewBox: '0 0 200 60', width, height: width * 0.3 }), { left: x, top: y });
    let d = 'M10 44C16 4 34 2 30 26S14 52 26 40';
    for (let i = 0; i < 6; i++) d += `S${46 + i * 22} ${16 + rand() * 26} ${56 + i * 22} ${30 + rand() * 12}`;
    svg.appendChild(svgEl('path', { d: `${d}L196 30`, fill: 'none', stroke: '#15181c', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
    face.appendChild(svg);
  };

  const qr = (rand, size = 57) => {
    const canvas = el('canvas');
    canvas.width = canvas.height = size * 4;
    const ctx = canvas.getContext('2d');
    const block = (x, y, side, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x * 4, y * 4, side * 4, side * 4);
    };
    block(0, 0, size, '#fff');
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (rand() > 0.5) block(x, y, 1, '#101312');
    const eye = (x, y, side) => {
      block(x, y, side, '#101312');
      block(x + 1, y + 1, side - 2, '#fff');
      block(x + 2, y + 2, side - 4, '#101312');
    };
    for (const [x, y] of [[0, 0], [size - 8, 0], [0, size - 8]]) block(x, y, 8, '#fff');
    for (const [x, y] of [[0, 0], [size - 7, 0], [0, size - 7]]) eye(x, y, 7);
    for (const x of [6, 28, 50]) for (const y of [28, 50]) if (x + y > 40 && !(x === 6 && y === 50)) eye(x - 2, y - 2, 5);
    return canvas;
  };

  const COUNTRY_CODES = { PORTUGAL: ['P', 'PRT'], BRASIL: ['BR', 'BRA'] };

  // [badge, machine text]; any other country name gives its first letters
  const codeOf = (country, long) => {
    const name = mrzText(country).replace(/</g, '');
    return (COUNTRY_CODES[name] || [name.slice(0, 2), name.padEnd(3, '<').slice(0, 3)])[long ? 1 : 0];
  };

  const stateCode = (card) => upper(card.state).split(/\s+/).map((word) => word[0]).join('').slice(0, 2);

  const machineText = (face, card, y, size, spacing, x = 60) => {
    const plain = (value) => mrzText(String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    const pad = (value) => (value + '<'.repeat(30)).slice(0, 30);
    const code = codeOf(card.country, true);
    const text = [
      pad(`I<${code}${plain(card.number)}`),
      pad(`${mrzDate(card.birthdate)}${card.sex === 'F' ? 'F' : 'M'}${mrzDate(card.expires)}${code}`),
      pad(`${plain(card.lastname)}<<${plain(card.firstname)}`),
    ].join('\n');
    write(face, text, x, y, size, { fontFamily: MONO, letterSpacing: `${spacing}px`, lineHeight: 1.5, color: '#101312' });
  };

  const vehicle = (kind) => {
    const svg = svgEl('svg', { viewBox: '0 0 64 26', width: 56, height: 23 });
    const box = (x, y, width, height, rx = 1) => svg.appendChild(svgEl('rect', { x, y, width, height, rx, fill: '#14181a' }));
    const glass = (x, y, width, height) => svg.appendChild(svgEl('rect', { x, y, width, height, fill: '#dfeee8' }));
    const wheel = (x, r = 3.6) => svg.appendChild(svgEl('circle', { cx: x, cy: 21, r, fill: '#14181a', stroke: '#e6f2ee', 'stroke-width': 0.8 }));
    const path = (d, fill = 'none') => svg.appendChild(svgEl('path', { d, fill, stroke: '#14181a', 'stroke-width': 2 }));
    if (kind === 'bike') {
      path('M14 19L22 9H34L40 19M34 9L38 4H43M20 11L30 18H38');
      for (const x of [13, 41]) svg.appendChild(svgEl('circle', { cx: x, cy: 19, r: 5, fill: 'none', stroke: '#14181a', 'stroke-width': 2 }));
    } else if (kind === 'car') {
      path('M6 20V14L16 12L22 6H38L46 12L56 14V20Z', '#14181a');
      glass(23, 8, 6, 4);
      glass(31, 8, 7, 4);
      wheel(17);
      wheel(45);
    } else if (kind === 'bus') {
      box(4, 5, 54, 15, 2);
      for (let x = 7; x < 52; x += 8) glass(x, 8, 6, 5);
      wheel(15);
      wheel(46);
    } else {
      const start = kind === 'trailer' ? 22 : 6;
      if (kind === 'trailer') {
        box(2, 6, 16, 13);
        box(18, 16, 5, 1.6);
        wheel(10, 3);
      }
      box(start, 4, 42 - start, 15);
      box(43, 8, 13, 11, 2);
      glass(50, 10, 4, 4);
      wheel(start + 7, 3.2);
      wheel(49, 3.2);
    }
    return svg;
  };

  // rows: [category, vehicle]; the ones the holder has get the dates
  const categoryTable = (face, card, rows, box, columns, rowHeight, font) => {
    const table = place(el('table', 'm-table'), box);
    table.style.fontFamily = font;
    const owned = upper(card.class);
    for (const [name, kind] of rows) {
      const has = name === owned || (name.length === 1 && /^[A-E]{1,2}$/.test(owned) && owned.includes(name));
      const row = el('tr');
      row.style.height = `${rowHeight}px`;
      const cells = [name, vehicle(kind), has ? dotted(card.issued) : '', has ? dotted(card.expires) : '', ''];
      cells.forEach((value, i) => {
        const cell = el('td', '', typeof value === 'string' ? value : null);
        cell.style.width = `${columns[i]}px`;
        if (typeof value !== 'string') cell.appendChild(value);
        row.appendChild(cell);
      });
      table.appendChild(row);
    }
    face.appendChild(table);
  };

  /* ---------- brazil ---------- */

  const BR_INK = '#17201c';
  const BR_TONE = { base: '#f6f9ea', a: '#4fc0e4', b: '#c3d97a', c: '#f0dc62', title: '#0b6b3a' };

  const brazilPaper = (tone, upside) => (ctx) => {
    ctx.fillStyle = tone.base;
    ctx.fillRect(0, 0, W, H);
    if (upside) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }
    const left = (c) => { c.moveTo(-10, 150); c.bezierCurveTo(260, 220, 330, 420, 270, 660); c.lineTo(-10, 660); c.closePath(); };
    const right = (c) => { c.moveTo(1034, 170); c.bezierCurveTo(820, 260, 700, 470, 800, 660); c.lineTo(1034, 660); c.closePath(); };
    const band = (c) => { c.moveTo(200, -10); c.bezierCurveTo(560, 160, 820, 120, 1034, 20); c.lineTo(1034, 240); c.bezierCurveTo(760, 330, 420, 300, 60, 40); c.closePath(); };
    const diamond = (c) => { c.moveTo(512, 60); c.lineTo(940, 380); c.lineTo(512, 700); c.lineTo(90, 380); c.closePath(); };
    hatch(ctx, null, `${tone.b}88`, 38, 5, 1.2);
    hatch(ctx, diamond, `${tone.c}bb`, -38, 5, 1.6);
    hatch(ctx, band, `${tone.b}aa`, -18, 4.5, 2.4, 1);
    hatch(ctx, left, `${tone.a}cc`, 52, 4, 2, 1.1);
    hatch(ctx, left, `${tone.a}77`, -40, 5, 2);
    hatch(ctx, right, `${tone.a}cc`, -52, 4, 2, 1.1);
    hatch(ctx, right, `${tone.a}77`, 40, 5, 2);
    for (let k = 0; k < 7; k++) {
      ctx.strokeStyle = `${tone.b}99`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(960, -120, 250 + k * 13, 0, Math.PI * 2);
      ctx.stroke();
    }
    microtext(ctx, 'Brasil Brasil ', `${tone.b}aa`, 9, 15, -18, band);
  };

  const pair = (face, label, value, x, y, width, size = 21) => {
    write(face, label, x, y, 17, { fontFamily: SANS, color: BR_INK }, width);
    write(face, upper(value) || '-', x, y + 20, size, { fontFamily: WIDE, fontWeight: 700, color: '#0d1110' }, width);
  };

  const brazilTitle = (card) => (upper(card.country) === 'BRASIL' ? 'REPÚBLICA FEDERATIVA DO BRASIL' : upper(card.country));

  const brazilFront = (card, photo) => {
    const tone = BR_TONE;
    paper(front, brazilPaper(tone));
    logo(front, card, 40, 24, 116);
    const middle = { textAlign: 'center' };
    write(front, brazilTitle(card), 176, 20, 33, { ...middle, fontFamily: WIDE, fontWeight: 700, color: tone.title }, 690);
    write(front, 'GOVERNO FEDERAL', 176, 62, 24, { ...middle, fontFamily: WIDE, fontWeight: 700, color: tone.title }, 690);
    write(front, `Estado de ${card.state}`, 176, 96, 20, { ...middle, fontFamily: SANS, color: BR_INK }, 690);
    write(front, card.agency, 176, 121, 20, { ...middle, fontFamily: SANS, color: BR_INK }, 690);
    mapBadge(front, 884, 26, 104, '#1c8f86', '#8a2a78');
    write(front, card.title, 314, 160, 28, { fontFamily: WIDE, fontWeight: 700, color: '#0d1110' }, 670);

    portrait(front, photo, { left: 40, top: 212, width: 236, height: 312 }, 'glow');
    pair(front, 'Nome / Name', fullName(card), 314, 214, 670, 24);
    pair(front, `${card.numberLabel} / Personal Number`, card.number, 314, 280, 340);
    pair(front, card.class ? 'Categoria / Category' : 'Sexo / Sex', card.class || card.sex, 674, 280, 310);
    pair(front, 'Data de Nascimento / Date of Birth', card.birthdate, 314, 342, 340);
    pair(front, 'Nacionalidade / Nationality', card.nationality, 674, 342, 310);
    pair(front, 'Local de Emissão / Place of Issue', card.state, 314, 404, 340);
    pair(front, 'Data de Validade / Date of Expiry', card.expires, 674, 404, 310);
    signature(front, card, 400, 480, 330, 46);
    write(front, 'Assinatura do Titular / Cardholder’s Signature', 340, 556, 18, { ...middle, fontFamily: SANS, color: BR_INK }, 450);
    write(front, card.subtitle, 40, 556, 18, { ...middle, fontFamily: WIDE, fontWeight: 700, color: tone.title }, 236);
  };

  const brazilBack = (card, photo, rand) => {
    const tone = BR_TONE;
    paper(back, brazilPaper(tone, true));
    const mark = place(stateSeal(card, 'm-mark'), { left: 372, top: 60, width: 330, height: 330 });
    mark.style.color = tone.title;
    back.appendChild(mark);
    const code = place(qr(rand), { left: 52, top: 44 });
    Object.assign(code.style, { width: '232px', height: '232px', border: '6px solid #fff' });
    back.appendChild(code);
    write(back, `${card.number}${card.dd || ''}`, 16, 50, 17, { fontFamily: SANS, writingMode: 'vertical-rl', transform: 'rotate(180deg)', height: '232px', textAlign: 'center' });
    pair(back, 'Filiação / Filiation', 'NÃO INFORMADA', 316, 38, 480);
    pair(back, 'Órgão Expedidor / Card Issuer', `${card.agency} - ${card.state}`, 316, 104, 480);
    pair(back, 'Local / Place of Issue', `${card.state} / ${stateCode(card)}`, 316, 170, 330);
    pair(back, 'Data de Emissão / Issue Date', card.issued, 700, 170, 290);
    pair(back, 'Controle / Control', card.dd, 316, 236, 330);
    scribble(back, rand, 420, 300, 220);
    write(back, 'Assinatura do Expedidor / Card Issuer Signature', 316, 366, 18, { textAlign: 'center', fontFamily: SANS, color: BR_INK }, 430);
    write(back, card.legal || '', 52, 306, 14, { fontFamily: SANS, color: BR_INK, whiteSpace: 'normal', width: '236px', lineHeight: 1.3 });
    ghost(back, photo, { left: 846, top: 236, width: 130, height: 166 }, 0.34);
    const strip = place(el('div', 'm-strip'), { left: 0, right: 0, bottom: 0, height: 226 });
    strip.style.borderTop = `4px solid ${tone.a}`;
    back.appendChild(strip);
    write(back, `VÁLIDA EM TODO O TERRITÓRIO DE ${upper(card.state)}`, 200, 430, 15, { fontFamily: SANS, letterSpacing: '1px', textAlign: 'center' }, 624);
    machineText(back, card, 464, 33, 10.6);
  };

  /* brazilian driving licence: one green sheet, every field in its own frame */
  const CNH = { ink: '#1b2a26', green: '#1f7a5a', deep: '#14543f' };

  const licencePaper = (flip) => (ctx) => {
    const fill = ctx.createLinearGradient(0, 0, W, H);
    fill.addColorStop(0, '#d3ebe6');
    fill.addColorStop(0.45, '#a5dccb');
    fill.addColorStop(1, '#c3e4ec');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, W, H);
    const cx = flip ? 440 : 725;
    const cy = flip ? 330 : 390;
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 330);
    glow.addColorStop(0, 'rgba(62,176,130,.6)');
    glow.addColorStop(1, 'rgba(62,176,130,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    hatch(ctx, null, 'rgba(38,140,130,.30)', 32, 4, 1.4, 0.8);
    hatch(ctx, null, 'rgba(255,255,255,.45)', -32, 6, 1.8, 0.8);
    ctx.lineWidth = 2;
    for (let k = 0; k < 9; k++) {
      ctx.strokeStyle = k % 3 ? 'rgba(255,255,255,.7)' : 'rgba(226,190,110,.55)';
      ctx.beginPath();
      for (let x = 0; x <= W; x += 8) ctx.lineTo(x, 90 + k * 70 + Math.sin(x / 90 + k) * 34);
      ctx.stroke();
    }
    ctx.font = `800 26px ${SANS}`;
    ctx.fillStyle = 'rgba(70,160,170,.30)';
    for (let i = 0; i < 26; i++) ctx.fillText(i % 2 ? 'BR' : 'CNH', 130 + ((i * 211) % 860), 90 + ((i * 97) % 540));
    ctx.fillStyle = 'rgba(80,165,190,.28)';
    for (const [x, y, size] of [[880, 470, 90], [170, 520, 80], [610, 110, 70]]) {
      ctx.beginPath();
      mapPath(ctx, x, y, size);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.lineWidth = 5;
    if (flip) {
      ctx.strokeStyle = 'rgba(40,130,95,.35)';
      for (const r of [270, 215]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(40,150,105,.32)';
      ctx.beginPath();
      mapPath(ctx, cx - 165, cy - 165, 330);
      ctx.fill();
    } else {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(30,140,95,.35)';
      ctx.lineWidth = 3;
      for (let a = 0; a < 72; a++) {
        ctx.rotate(Math.PI / 36);
        ctx.beginPath();
        ctx.moveTo(0, -120);
        ctx.lineTo(0, a % 2 ? -205 : -180);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      starPath(ctx, cx, cy, 165, 66);
      ctx.fillStyle = 'rgba(48,160,112,.35)';
      ctx.fill();
      ctx.stroke();
    }
  };

  const frame = (face, label, value, x, y, width, height, style = {}) => {
    const box = place(el('div', 'm-frame'), { left: x, top: y, width, height });
    const text = el('b', 'fit', value || '');
    Object.assign(text.style, { lineHeight: `${height - 4}px`, ...style });
    face.appendChild(add(box, el('span', '', label), text));
    return box;
  };

  const sideStrip = (face, text, y, height, gold) => {
    const node = place(el('div', `m-side ${gold ? 'gold' : ''}`, text), { left: 26, top: y, width: 48, height });
    face.appendChild(node);
  };

  const sideNumber = (face, card, y, height) =>
    write(face, card.number, 80, y, 30, { fontFamily: SANS, letterSpacing: '6px', writingMode: 'vertical-rl', transform: 'rotate(180deg)', height: `${height}px`, color: '#26332f' });

  const licenceFront = (card, photo) => {
    paper(front, licencePaper(false));
    front.appendChild(place(el('div', 'm-band'), { left: 150, top: 22, width: 850, height: 88 }));
    logo(front, card, 32, 18, 104);
    const outlined = { fontFamily: SANS, fontWeight: 800, color: '#e9f5ee', textShadow: '0 0 2px #0f3b2c, 0 0 2px #0f3b2c', letterSpacing: '1px' };
    write(front, brazilTitle(card), 168, 25, 32, outlined, 610);
    write(front, 'MINISTÉRIO DOS TRANSPORTES', 168, 60, 20, outlined, 610);
    write(front, `${upper(card.agency)} DE ${upper(card.state)}`, 168, 83, 20, outlined, 610);
    const oval = place(el('div', 'm-oval', codeOf(card.country)), { left: 800, top: 24, width: 134, height: 84 });
    front.appendChild(oval);
    const title = write(front, `${upper(card.title)} / DRIVER LICENSE / PERMISO DE CONDUCCIÓN`, 150, 116, 25, { fontFamily: SANS, fontWeight: 700, color: CNH.deep, letterSpacing: '-0.6px' }, 850);
    title.style.textAlign = 'center';
    mapBadge(front, 24, 134, 104, '#6d3a26', '#2f130c');
    sideStrip(front, `VÁLIDA EM ${upper(card.state)}`, 256, 366);
    sideNumber(front, card, 256, 366);

    const red = { color: '#cf1a26' };
    const right = 1000;
    frame(front, '2 e 1  NOME E SOBRENOME', upper(fullName(card)), 150, 162, 650, 44);
    frame(front, '1ª HABILITAÇÃO', card.issued, 812, 162, right - 812, 44, { textAlign: 'center' });
    portrait(front, photo, { left: 162, top: 232, width: 236, height: 296 }, 'licence');
    frame(front, '3  DATA, LOCAL E UF DE NASCIMENTO', `${card.birthdate || '-'}  ${upper(card.nationality)}`, 438, 226, right - 438, 42);
    frame(front, '4a  DATA EMISSÃO', card.issued, 438, 284, 170, 42, { textAlign: 'center' });
    frame(front, '4b  VALIDADE', card.expires, 620, 284, 170, 42, { ...red, textAlign: 'center', fontWeight: 700 });
    frame(front, 'ACC', '', 802, 284, 118, 42).classList.add('barred');
    write(front, 'D', 944, 278, 42, { fontFamily: SANS, fontWeight: 800, color: '#111' });
    frame(front, '4c  DOC. IDENTIDADE / ÓRG. EMISSOR / UF', `${card.dd || '-'}  SSP  ${stateCode(card)}`, 438, 342, right - 438, 42);
    frame(front, 'SEXO', card.sex, 438, 400, 120, 42, { textAlign: 'center' });
    frame(front, '5  Nº REGISTRO', card.number, 570, 400, 250, 42, { ...red, textAlign: 'center', fontWeight: 700, letterSpacing: '2px' });
    frame(front, '9  CAT. HAB.', card.class, 832, 400, right - 832, 42, { ...red, textAlign: 'center', fontWeight: 700 });
    frame(front, 'NACIONALIDADE', upper(card.nationality), 438, 458, right - 438, 42);
    frame(front, 'FILIAÇÃO', 'NÃO INFORMADA', 438, 516, right - 438, 104, { lineHeight: '44px' });
    signature(front, card, 170, 538, 220, 38);
    front.appendChild(place(el('div', 'm-line'), { left: 150, top: 590, width: 260 }));
    write(front, '7  ASSINATURA DO PORTADOR', 150, 598, 15, { fontFamily: SANS, fontWeight: 600, textAlign: 'center' }, 260);
  };

  const licenceBack = (card, photo, rand) => {
    paper(back, licencePaper(true));
    sideStrip(back, 'PROIBIDO PLASTIFICAR', 18, 610, true);
    sideNumber(back, card, 330, 296);
    const columns = [52, 76, 112, 112, 56];
    for (const [x, rows] of [
      [150, [['ACC', 'bike'], ['A', 'bike'], ['A1', 'bike'], ['B', 'car'], ['B1', 'car'], ['C', 'truck'], ['C1', 'truck']]],
      [586, [['D', 'bus'], ['D1', 'bus'], ['BE', 'trailer'], ['CE', 'trailer'], ['C1E', 'trailer'], ['DE', 'trailer'], ['D1E', 'trailer']]],
    ]) {
      [9, 10, 11, 12].forEach((n, i) => write(back, n, x + [6, 134, 246, 362][i], 14, 14, { fontFamily: SANS, fontWeight: 700 }));
      categoryTable(back, card, rows, { left: x, top: 32, width: 414 }, columns, 37, SANS);
    }
    const notes = frame(back, '12  OBSERVAÇÕES', '', 150, 316, 500, 178);
    notes.appendChild(el('p', '', upper(card.legal)));
    frame(back, 'LOCAL', `${upper(card.state)} - ${stateCode(card)}`, 150, 514, 500, 42);
    scribble(back, rand, 720, 392, 230);
    back.appendChild(place(el('div', 'm-line'), { left: 690, top: 464, width: 300 }));
    write(back, 'ASSINATURA DO EMISSOR', 690, 472, 15, { fontFamily: SANS, fontWeight: 600, textAlign: 'center' }, 300);
    write(back, `${card.number}\n${stateCode(card)} ${card.dd || ''}`, 690, 500, 19, { fontFamily: SANS, textAlign: 'center', width: '300px', lineHeight: 1.3 });
    write(back, upper(card.state), 150, 566, 30, { fontFamily: SANS, fontWeight: 800, color: CNH.green, textAlign: 'center', letterSpacing: '1px' }, 850);
    back.appendChild(place(el('div', 'm-foil', `${upper(card.agency)}  `.repeat(6)), { left: 150, top: 606, width: 850, height: 26 }));
    logo(back, card, 880, 318, 66);
    ghost(back, photo, { left: 742, top: 312, width: 74, height: 84 }, 0.35);
  };

  /* brazilian firearm permit: white sheet in a green border, no photo */
  const PORTE = { green: '#08663a', ink: '#12403a' };

  const porteSheet = (face, bottom) => {
    face.appendChild(place(el('div', 'm-sheet'), { left: 0, top: 0, width: W, height: H }));
    const bar = { fontFamily: SANS, fontWeight: 800, color: '#fff', textAlign: 'center', letterSpacing: '0.5px' };
    write(face, brazilTitle(current), 30, 3, 20, bar, 964);
    write(face, bottom, 30, 619, 20, bar, 964);
  };

  const cell = (face, label, value, x, y, width, height = 56) => {
    const box = frame(face, label, value, x, y, width, height, { textAlign: 'center' });
    box.classList.add('square');
  };

  const porteFront = (card, photo, rand) => {
    paper(front, (ctx) => {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      hatch(ctx, null, 'rgba(8,102,58,.10)', 32, 6, 1.4, 0.8);
      hatch(ctx, null, 'rgba(210,180,40,.12)', -32, 7, 1.8, 0.8);
      for (const [x, color] of [[812, '#fdf000'], [872, '#0b9a3c']]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 58, 0);
        ctx.lineTo(x + 58 + 260, 260);
        ctx.lineTo(x + 260, 260);
        ctx.fill();
      }
    });
    porteSheet(front, `VÁLIDO EM TODO O TERRITÓRIO DE ${upper(card.state)}`);
    logo(front, card, 62, 38, 100);
    write(front, `MJSP - ${upper(card.agency)} - SINARM`, 180, 44, 22, { fontFamily: SANS, color: PORTE.ink }, 600);
    write(front, card.title, 180, 82, 38, { fontFamily: SANS, fontWeight: 800, color: PORTE.ink }, 620);
    cell(front, 'CERTIFICADO Nº', card.number, 66, 160, 266);
    cell(front, 'EXPEDIÇÃO', `SINARM / ${stateCode(card)}`, 346, 160, 226);
    cell(front, 'CATEGORIA', card.class, 586, 160, 286);
    cell(front, 'VIA', '1', 886, 160, 74);
    cell(front, 'NOME', upper(fullName(card)), 66, 242, 894);
    cell(front, 'ABRANGÊNCIA', `ESTADO DE ${upper(card.state)}`, 66, 324, 894);
    cell(front, 'Nº DA ARMA', 'CONFORME REGISTRO', 66, 406, 318);
    cell(front, 'ESPÉCIE', '-', 398, 406, 140);
    cell(front, 'MARCA', '-', 552, 406, 156);
    cell(front, 'CALIBRE', '-', 722, 406, 106);
    cell(front, 'FABRIC.', '-', 842, 406, 118);
    cell(front, 'DATA EXPEDIÇÃO', card.issued, 66, 488, 228);
    cell(front, 'VALIDADE', card.expires, 308, 488, 252);
    cell(front, 'IDENTIDADE', card.dd, 574, 488, 386);
    scribble(front, rand, 440, 544, 130);
    write(front, 'A AUTENTICIDADE DESTE DOCUMENTO PODE SER VERIFICADA NA DELEGACIA MAIS PRÓXIMA', 66, 590, 14, { fontFamily: SANS, fontWeight: 800, color: '#e3202a', textAlign: 'center' }, 894);
  };

  const DUTIES = [
    'Art. 10, § 2º. A autorização de porte de arma de fogo perderá automaticamente sua eficácia caso o portador dela seja detido ou abordado em estado de embriaguez ou sob efeito de substâncias químicas ou alucinógenas.',
    'Art. 17. O porte de arma de fogo é pessoal, intransferível e revogável a qualquer tempo e será válido apenas em relação à arma nele especificada e com a apresentação do documento de identificação do portador.',
    'Art. 19. O titular do porte de arma de fogo deverá comunicar imediatamente a mudança de domicílio ao órgão expedidor e o extravio, o furto ou o roubo da arma de fogo à unidade policial mais próxima.',
    'Art. 20. O titular de porte de arma de fogo para defesa pessoal não poderá conduzi-la ostensivamente ou com ela adentrar ou permanecer em locais públicos, tais como igrejas, escolas, estádios desportivos, clubes, agências bancárias ou outros locais onde haja aglomeração de pessoas.',
    '§ 1º A inobservância ao disposto neste artigo implicará na cassação do porte de arma de fogo e na apreensão da arma, pela autoridade competente, que adotará as medidas legais pertinentes.',
  ];

  const porteBack = (card) => {
    paper(back, (ctx) => {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      hatch(ctx, null, 'rgba(8,102,58,.07)', 32, 6, 1.4, 0.8);
    });
    porteSheet(back, 'NÃO É VÁLIDO COMO IDENTIFICAÇÃO');
    write(back, 'DEVERES DO PORTADOR', 60, 42, 22, { fontFamily: SANS, fontWeight: 800, textAlign: 'center', textDecoration: 'underline' }, 904);
    const text = place(el('div', 'm-duties'), { left: 62, top: 80, width: 900 });
    add(text, ...DUTIES.map((line) => el('p', '', line)));
    back.appendChild(text);
    write(back, `Nº do Porte: ${card.number}`, 640, 566, 21, { fontFamily: SANS }, 320);
  };

  /* brazilian lawyer card: white, everything printed in red, the photo goes on the back */
  const RED = '#b3131f';

  const lawyerPaper = (ctx) => {
    ctx.fillStyle = '#fffdfc';
    ctx.fillRect(0, 0, W, H);
    hatch(ctx, null, 'rgba(190,30,45,.12)', 28, 6, 1.8, 0.8);
    hatch(ctx, null, 'rgba(190,30,45,.09)', -28, 6, 1.8, 0.8);
    rosette(ctx, 560, 360, 230, 'rgba(190,30,45,.16)', 16);
  };

  const red = (face, label, value, x, y, width, size = 23) => {
    write(face, label, x, y, 14, { fontFamily: SANS, fontWeight: 700, color: RED }, width);
    write(face, upper(value) || '-', x, y + 17, size, { fontFamily: SANS, fontWeight: 700, color: '#1a1414' }, width);
  };

  const lawyerFront = (card, photo, rand) => {
    paper(front, lawyerPaper);
    logo(front, card, 40, 26, 122);
    const middle = { fontFamily: SANS, color: RED, textAlign: 'center' };
    write(front, upper(card.agency), 190, 26, 36, { ...middle, fontWeight: 800 }, 794);
    write(front, `CONSELHO SECCIONAL DE ${upper(card.state)}`, 190, 70, 22, { ...middle, fontWeight: 700 }, 794);
    front.appendChild(place(el('div', 'm-ribbon'), { left: 190, top: 104, width: 794, height: 48 }));
    write(front, card.title, 190, 109, 32, { ...middle, fontWeight: 800, color: '#fff', letterSpacing: '2px' }, 794);
    front.appendChild(chip(40, 226));
    red(front, 'Nº DA INSCRIÇÃO', `${card.number} / ${stateCode(card)}`, 236, 172, 740, 32);
    red(front, 'NOME', fullName(card), 236, 236, 740, 27);
    red(front, 'FILIAÇÃO', 'NÃO INFORMADA', 236, 294, 740);
    red(front, 'NACIONALIDADE', card.nationality, 236, 348, 350);
    red(front, 'DATA DE NASCIMENTO', card.birthdate, 610, 348, 366);
    red(front, 'IDENTIDADE', card.dd, 236, 402, 350);
    red(front, 'DATA DE EXPEDIÇÃO', card.issued, 610, 402, 366);
    red(front, 'SEXO', card.sex, 236, 456, 350);
    red(front, 'VALIDADE', card.expires, 610, 456, 366);
    scribble(front, rand, 510, 508, 210);
    const line = place(el('div', 'm-line'), { left: 420, top: 578, width: 400 });
    line.style.background = RED;
    front.appendChild(line);
    write(front, 'PRESIDENTE DO CONSELHO SECCIONAL', 420, 586, 15, { ...middle, fontWeight: 700 }, 400);
  };

  const lawyerBack = (card, photo) => {
    paper(back, lawyerPaper);
    write(back, 'TEM FÉ PÚBLICA E VALE COMO DOCUMENTO DE IDENTIDADE', 40, 24, 21, { fontFamily: SANS, fontWeight: 800, color: RED, textAlign: 'center' }, 944);
    portrait(back, photo, { left: 52, top: 82, width: 262, height: 350 }, 'red');
    write(back, 'OBSERVAÇÕES', 360, 80, 16, { fontFamily: SANS, fontWeight: 700, color: RED });
    const notes = place(el('div', 'm-notes', card.legal || ''), { left: 360, top: 104, width: 612, height: 328 });
    back.appendChild(notes);
    signature(back, card, 300, 476, 420, 52);
    const line = place(el('div', 'm-line'), { left: 212, top: 556, width: 600 });
    line.style.background = RED;
    back.appendChild(line);
    write(back, 'ASSINATURA DO PORTADOR', 212, 564, 16, { fontFamily: SANS, fontWeight: 700, color: RED, textAlign: 'center' }, 600);
    logo(back, card, 880, 340, 78);
  };

  /* ---------- portugal ---------- */

  const PT_TONE = { base: '#e6eaf6', line: '#a9b7dd', text: '#8d9cc9', head: '#7f93c4' };
  const PT_INK = '#15171b';

  const portugalPaper = (tone) => (ctx) => {
    const fill = ctx.createLinearGradient(0, 0, W, H);
    fill.addColorStop(0, '#f3f5fb');
    fill.addColorStop(0.5, tone.base);
    fill.addColorStop(1, '#eef2f4');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, W, H);
    hatch(ctx, null, `${tone.line}66`, 0, 5, 1.6, 0.8);
    hatch(ctx, null, `${tone.line}33`, 62, 7, 2.6, 0.8);
    // armillary sphere bleeding off the left edge
    ctx.strokeStyle = `${tone.text}88`;
    ctx.lineWidth = 2;
    for (const r of [96, 104, 122]) {
      ctx.beginPath();
      ctx.arc(20, 350, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const k of [0.3, 0.62]) {
      ctx.beginPath();
      ctx.ellipse(20, 350, 104, 104 * k, 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 15; i++) {
      const a = -1.35 + i * 0.193;
      ctx.save();
      ctx.translate(20 + Math.cos(a) * 158, 350 + Math.sin(a) * 158);
      ctx.rotate(a + 0.9);
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 10, 0, 0, Math.PI * 2);
      ctx.moveTo(-32, 0);
      ctx.lineTo(32, 0);
      ctx.stroke();
      ctx.restore();
    }
    rosette(ctx, 690, 490, 120, 'rgba(110,190,170,.30)');
  };

  const chip = (x, y) => {
    const svg = place(svgEl('svg', { viewBox: '0 0 160 140', width: 156, height: 137 }), { left: x, top: y });
    return add(
      svg,
      svgEl('rect', { x: 2, y: 2, width: 156, height: 136, rx: 20, fill: '#efdc62', stroke: '#6d6232', 'stroke-width': 2.5 }),
      svgEl('path', { d: 'M52 2V138M108 42V138M108 42H158M2 42H52M2 72H52M2 102H52M108 72H158M108 102H158', fill: 'none', stroke: '#6d6232', 'stroke-width': 2.2 }),
    );
  };

  const ptPair = (face, tone, label, value, x, y, width, size = 26, lines = 1) => {
    write(face, label, x, y, 14.5, { fontFamily: DIN, color: tone.text, lineHeight: 1.1, whiteSpace: 'pre' });
    write(face, upper(value) || '-', x, y + 16 * lines + 5, size, { fontFamily: DIN, fontWeight: 600, color: PT_INK }, width);
  };

  const rule = (face, tone, x, y, width) => {
    const line = place(el('div'), { left: x, top: y, width, height: 1.5 });
    line.style.background = tone.line;
    face.appendChild(line);
  };

  const republic = (card) => (upper(card.country) === 'PORTUGAL' ? 'REPÚBLICA PORTUGUESA' : upper(card.country));

  const portugalFront = (card, photo) => {
    const tone = PT_TONE;
    paper(front, portugalPaper(tone));
    logo(front, card, 34, 28, 104);
    const gray = '#7b7f8a';
    write(front, card.title, 286, 26, 25, { fontFamily: DIN, fontWeight: 600, color: gray }, 330);
    write(front, card.subtitle, 286, 52, 25, { fontFamily: DIN, fontWeight: 600, color: gray }, 330);
    write(front, upper(card.country), 630, 14, 66, { fontFamily: SERIF, color: tone.head, letterSpacing: '1px', textAlign: 'right', lineHeight: 1.15 }, 360);
    write(front, `${republic(card)} | ESTADO DE ${upper(card.state)}`, 630, 90, 15, { fontFamily: DIN, fontWeight: 600, color: gray, textAlign: 'right' }, 360);
    front.appendChild(chip(106, 214));

    rule(front, tone, 286, 124, 704);
    ptPair(front, tone, 'APELIDO(S) | SURNAME', card.lastname, 286, 130, 700, 28);
    rule(front, tone, 286, 212, 704);
    ptPair(front, tone, 'NOME(S) | GIVEN NAME', card.firstname, 286, 218, 700, 28);
    rule(front, tone, 286, 300, 460);
    ptPair(front, tone, 'SEXO\nSEX', card.sex, 286, 306, 50, 25, 2);
    ptPair(front, tone, card.class ? 'CATEGORIA\nCATEGORY' : 'NACIONALIDADE\nNATIONALITY', card.class || card.nationality, 372, 306, 176, 25, 2);
    ptPair(front, tone, 'DATA DE NASCIMENTO\nDATE OF BIRTH', String(card.birthdate || '-').replace(/\//g, ' '), 566, 306, 176, 25, 2);
    rule(front, tone, 286, 386, 460);
    const plate = place(el('div'), { left: 286, top: 408, width: 262, height: 64 });
    plate.style.background = `${tone.line}66`;
    front.appendChild(plate);
    ptPair(front, tone, `${upper(card.numberLabel)}\nDOCUMENT No.`, card.number, 296, 392, 246, 28, 2);
    ptPair(front, tone, 'DATA DE VALIDADE\nEXPIRY DATE', String(card.expires || '-').replace(/\//g, ' '), 566, 392, 176, 25, 2);
    rule(front, tone, 286, 482, 460);
    write(front, 'ASSINATURA DO TITULAR | HOLDER’S SIGNATURE', 286, 487, 14.5, { fontFamily: DIN, color: tone.text });
    signature(front, card, 296, 520, 400, 50);
    rule(front, tone, 286, 606, 460);
    ghost(front, photo, { left: 118, top: 484, width: 92, height: 118 }, 0.6);
    portrait(front, photo, { left: 756, top: 300, width: 236, height: 308 }, 'gray');
  };

  const portugalBack = (card, photo, rand) => {
    const tone = PT_TONE;
    paper(back, portugalPaper(tone));
    const x = 286;
    rule(back, tone, x, 36, 704);
    ptPair(back, tone, 'ENTIDADE EMISSORA | ISSUING AUTHORITY', card.agency, x, 42, 700);
    rule(back, tone, x, 116, 704);
    ptPair(back, tone, 'LOCAL DE EMISSÃO | PLACE OF ISSUE', card.state, x, 122, 330);
    ptPair(back, tone, 'NACIONALIDADE | NATIONALITY', card.nationality, 650, 122, 336);
    rule(back, tone, x, 196, 704);
    ptPair(back, tone, 'DATA DE EMISSÃO | DATE OF ISSUE', String(card.issued || '-').replace(/\//g, ' '), x, 202, 330);
    ptPair(back, tone, 'N.º DE CONTROLO | CONTROL No.', card.dd, 650, 202, 336);
    rule(back, tone, x, 276, 704);
    write(back, card.legal || '', x, 288, 17, { fontFamily: DIN, color: '#5f6472', whiteSpace: 'normal', width: '700px', lineHeight: 1.35 });
    logo(back, card, 60, 40, 84);
    const bars = place(el('canvas'), { left: x, top: 356 });
    linear(bars, rand);
    Object.assign(bars.style, { width: '440px', height: '56px' });
    back.appendChild(bars);
    ghost(back, photo, { left: 872, top: 316, width: 92, height: 112 }, 0.4);
    back.appendChild(place(el('div', 'm-strip'), { left: 0, right: 0, bottom: 0, height: 206 }));
    machineText(back, card, 462, 33, 10.6);
  };

  /* european driving licence: pink, numbered lines */
  const cartaPaper = (ctx) => {
    ctx.fillStyle = '#ecd9e8';
    ctx.fillRect(0, 0, W, H);
    const fill = ctx.createLinearGradient(0, 0, W, 0);
    fill.addColorStop(0, 'rgba(226,214,238,.9)');
    fill.addColorStop(0.5, 'rgba(244,222,232,.2)');
    fill.addColorStop(1, 'rgba(228,214,236,.9)');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, W, H);
    microtext(ctx, 'CARTA DE CONDUÇÃO PERMIS DE CONDUIRE DRIVING LICENCE FÜHRERSCHEIN RIJBEWIJS KÖRKORT ', 'rgba(222,130,160,.24)', 15, 17);
    hatch(ctx, null, 'rgba(170,150,205,.28)', 90, 9, 2, 0.8);
  };

  const starRing = (box, radius, dot, color) => {
    const svg = place(svgEl('svg', { viewBox: '-50 -50 100 100', width: box.size, height: box.size }), { left: box.left, top: box.top });
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const points = [];
      for (let k = 0; k < 10; k++) {
        const r = k % 2 ? dot * 0.4 : dot;
        const b = -Math.PI / 2 + (k * Math.PI) / 5;
        points.push(`${(Math.sin(a) * radius + Math.cos(b) * r).toFixed(2)},${(-Math.cos(a) * radius + Math.sin(b) * r).toFixed(2)}`);
      }
      svg.appendChild(svgEl('polygon', { points: points.join(' '), fill: color }));
    }
    return svg;
  };

  const cartaFront = (card, photo) => {
    paper(front, cartaPaper);
    const flag = place(el('div', 'm-flag', codeOf(card.country)), { left: 28, top: 30, width: 236, height: 156 });
    front.appendChild(add(flag, starRing({ left: 48, top: 8, size: 140 }, 42, 5.4, '#f6d83c')));
    const blue = '#3b44a8';
    const title = write(front, '', 280, 32, 31, { fontFamily: DIN, color: blue }, 716);
    const strong = el('b', '', upper(card.title));
    add(title, strong, document.createTextNode(` | ${republic(card)}`));

    const ink = { fontFamily: DIN, color: '#2c2a35' };
    const line = (code, value, x, y, width) => {
      write(front, code, x, y, 27, ink);
      write(front, value || '-', x + 52, y, 29, ink, width);
    };
    line('1.', card.lastname, 276, 86, 524);
    line('2.', card.firstname, 276, 128, 524);
    line('3.', `${dotted(card.birthdate)} ${card.nationality || ''}`, 276, 170, 524);
    line('4a.', dotted(card.issued), 276, 212, 190);
    line('4c.', card.agency, 530, 212, 290);
    line('4b.', dotted(card.expires), 276, 254, 190);
    line('4d.', card.dd, 530, 254, 290);
    line('5.', card.number, 276, 296, 400);
    write(front, '7.', 276, 356, 27, ink);
    signature(front, card, 340, 344, 330, 46);
    line('8.', upper(card.state), 276, 416, 500);
    portrait(front, photo, { left: 18, top: 220, width: 236, height: 304 }, 'gray');
    write(front, '9.', 40, 584, 28, ink);
    write(front, upper(card.class).split('').join(', '), 84, 584, 30, ink, 300);
    ghost(front, photo, { left: 842, top: 396, width: 134, height: 170 }, 0.28);
    logo(front, card, 870, 96, 110);
  };

  const cartaBack = (card, photo, rand) => {
    paper(back, cartaPaper);
    const ink = { fontFamily: DIN, color: '#2c2a35' };
    write(back, '13.', 38, 22, 24, ink);
    write(back, '14.', 38, 110, 24, ink);
    [['9.', 268], ['10.', 426], ['11.', 564], ['12.', 702]].forEach(([text, x]) => write(back, text, x, 16, 23, ink));
    const rows = [['AM', 'bike'], ['A1', 'bike'], ['A2', 'bike'], ['A', 'bike'], ['B1', 'car'], ['B', 'car'], ['C1', 'truck'], ['C', 'truck'], ['D1', 'bus'], ['D', 'bus'], ['BE', 'trailer'], ['C1E', 'trailer'], ['CE', 'trailer'], ['D1E', 'trailer'], ['DE', 'trailer']];
    categoryTable(back, card, rows, { left: 262, top: 46, width: 656 }, [58, 96, 138, 138, 226], 37.4, DIN);
    back.appendChild(starRing({ left: 50, top: 366, size: 78 }, 42, 5, '#d8557f'));
    logo(back, card, 146, 366, 78);
    write(back, `12. ${dotted(card.issued)}`, 38, 592, 23, ink);
    const key = '1. Apelidos  2. Nome próprio  3. Data e local de nascimento  4a. Data de emissão  4b. Data de validade  4c. Entidade emissora  5. Número da carta de condução  10. Data de emissão  11. Data de validade  12. Códigos';
    write(back, key, 934, 24, 15, { ...ink, writingMode: 'vertical-rl', transform: 'rotate(180deg)', whiteSpace: 'normal', height: '598px', width: '64px', lineHeight: 1.4 });
  };

  /* portuguese firearm licence: castles, sphere and shield drawn in fine lines */
  const pspPaper = (flip) => (ctx) => {
    ctx.fillStyle = '#edf2f5';
    ctx.fillRect(0, 0, W, H);
    if (flip) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }
    const line = 'rgba(70,105,135,.42)';
    hatch(ctx, null, 'rgba(110,145,170,.22)', 12, 7, 2.4, 0.8);
    const castle = (x, y, size, color) => {
      const at = (dx, dy) => [x + dx * size, y + dy * size];
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const point of [[-0.5, 0.5], [-0.42, -0.08], [-0.5, -0.08], [-0.5, -0.3], [-0.3, -0.3], [-0.3, -0.2], [-0.2, -0.2], [-0.2, -0.55], [-0.08, -0.55], [-0.08, -0.45], [0.08, -0.45], [0.08, -0.55], [0.2, -0.55], [0.2, -0.2], [0.3, -0.2], [0.3, -0.3], [0.5, -0.3], [0.5, -0.08], [0.42, -0.08], [0.5, 0.5], [0.13, 0.5], [0.13, 0.22], [0, 0.1], [-0.13, 0.22], [-0.13, 0.5]]) ctx.lineTo(...at(...point));
      ctx.fill();
    };
    for (let row = 0; row < 24; row++) for (let i = 0; i < 40; i++) castle(i * 30 + (row % 2) * 15, 12 + row * 28 + Math.sin(i / 5) * 16, 16, 'rgba(80,120,150,.26)');
    const cx = 206;
    const cy = 326;
    ctx.fillStyle = 'rgba(237,242,245,.72)';
    ctx.beginPath();
    ctx.arc(cx, cy, 318, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.3;
    for (const r of [318, 312, 306, 300, 294, 288]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let k = -4; k <= 4; k++) {
      ctx.beginPath();
      ctx.moveTo(cx - 300, cy - 170 + k * 6);
      ctx.lineTo(cx + 300, cy + 110 + k * 6);
      ctx.moveTo(cx + k * 5, cy - 318);
      ctx.lineTo(cx + k * 5, cy + 318);
      ctx.stroke();
    }
    const shield = (s) => (c) => {
      c.moveTo(cx - s, cy - s * 1.05);
      c.lineTo(cx + s, cy - s * 1.05);
      c.lineTo(cx + s, cy + s * 0.2);
      c.arc(cx, cy + s * 0.2, s, 0, Math.PI);
      c.closePath();
    };
    const fillShield = (s, color) => {
      ctx.beginPath();
      shield(s)(ctx);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
    };
    fillShield(196, '#e2eaef');
    hatch(ctx, shield(196), 'rgba(70,105,135,.3)', 45, 6, 3, 0.8);
    fillShield(122, '#eef3f6');
    hatch(ctx, shield(122), 'rgba(70,105,135,.3)', 0, 5, 3, 0.8);
    for (const [x, y] of [[-158, -168], [0, -168], [158, -168], [-158, -20], [158, -20], [-112, 130], [112, 130]]) castle(cx + x, cy + y, 50, 'rgba(70,105,135,.42)');
    for (const [x, y] of [[0, -78], [-72, 0], [0, 0], [72, 0], [0, 78]]) {
      ctx.fillStyle = '#dbe5ec';
      ctx.fillRect(cx + x - 30, cy + y - 34, 60, 68);
      ctx.strokeRect(cx + x - 30, cy + y - 34, 60, 68);
      for (const [dx, dy] of [[-15, -18], [15, -18], [0, 0], [-15, 18], [15, 18]]) {
        ctx.beginPath();
        ctx.arc(cx + x + dx, cy + y + dy, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  const pspFront = (card, photo) => {
    paper(front, pspPaper(false));
    logo(front, card, 36, 32, 112);
    const middle = { fontFamily: SANS, color: '#10161b', textAlign: 'center' };
    write(front, 'Ministério da Administração Interna', 164, 34, 23, { ...middle, fontWeight: 700 }, 566);
    write(front, card.agency, 164, 66, 20, middle, 566);
    write(front, card.title, 164, 100, 32, { ...middle, fontWeight: 800 }, 566);
    const item = (label, value, x, y, width, size = 26) => {
      write(front, label, x, y, 18, { fontFamily: SANS, fontWeight: 600, color: '#27343e' }, width);
      write(front, value || '-', x, y + 22, size, { fontFamily: SANS, fontWeight: 700, color: '#0c1115' }, width);
    };
    item(card.numberLabel, card.number, 278, 196, 230);
    item('Validade', card.expires, 536, 196, 210);
    item('BI', card.dd, 278, 276, 230);
    item('Emissão', card.issued, 536, 276, 210);
    item('Nome', upper(fullName(card)), 72, 366, 672, 28);
    item('Residência', upper(card.state), 72, 456, 672);
    signature(front, card, 72, 548, 420, 46);
    portrait(front, photo, { left: 772, top: 44, width: 214, height: 286 }, 'glow gray');
    const foil = place(el('div', 'm-hologram'), { left: 780, top: 366, width: 196, height: 246 });
    foil.appendChild(place(stateSeal(card, 'm-foilmark'), { left: 23, top: 48, width: 150, height: 150 }));
    front.appendChild(foil);
  };

  const pspBack = (card, photo, rand) => {
    paper(back, pspPaper(true));
    const rows = ['B', 'B1', 'C', 'D', 'Especial', 'Tiro Desportivo', 'Colecionador'];
    // B1 is the self-defence class, what a city permit is unless it names another
    const owned = rows.find((name) => upper(name) === upper(card.class)) || 'B1';
    const table = place(el('table', 'm-table'), { left: 150, top: 84, width: 724 });
    const line = (values, head) => {
      const row = el('tr', head ? 'head' : '');
      row.style.height = '46px';
      values.forEach((value, i) => {
        const node = el('td', '', value);
        node.style.width = `${[204, 260, 260][i]}px`;
        row.appendChild(node);
      });
      table.appendChild(row);
    };
    line(['Tipo', 'Data de licença', 'Data de Validade'], true);
    for (const name of rows) line([name, name === owned ? card.issued : '', name === owned ? card.expires : '']);
    back.appendChild(table);
    signature(back, card, 150, 500, 300, 42);
    scribble(back, rand, 640, 500, 200);
    write(back, 'ASSINATURA DO TITULAR', 150, 474, 17, { fontFamily: SANS, fontWeight: 600 });
    write(back, 'O DIRETOR NACIONAL', 620, 474, 17, { fontFamily: SANS, fontWeight: 600, textAlign: 'right' }, 254);
  };

  /* portuguese lawyer card (2023): white side with the data, red silk side with the symbol */
  const CEDULA_LEGAL = 'Esta cédula é pessoal e intransmissível e só poderá ser utilizada pelo seu titular, que, sendo membro da Ordem dos Advogados, está habilitado a praticar atos próprios da profissão de advogado, podendo solicitar em qualquer tribunal ou repartição pública o exame de processos, livros ou documentos, bem como requerer a passagem de certidões, sem necessidade de exibir procuração, tendo, no exercício da sua profissão, direito de ingresso em secretarias judiciais e preferência no atendimento.';

  const silk = (ctx, x, width) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, 0, width, H);
    ctx.clip();
    ctx.fillStyle = '#e42313';
    ctx.fillRect(x, 0, width, H);
    const fold = (color, blur, size, points) => {
      ctx.filter = `blur(${blur}px)`;
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      ctx.bezierCurveTo(...points[1], ...points[2], ...points[3]);
      ctx.stroke();
    };
    fold('rgba(110,4,8,.75)', 34, 70, [[-80, 40], [300, -30], [700, -20], [1100, 60]]);
    fold('rgba(90,2,10,.85)', 26, 70, [[250, 60], [600, 110], [760, 330], [1100, 380]]);
    fold('rgba(90,2,10,.9)', 30, 84, [[-60, 560], [250, 520], [330, 290], [560, 330]]);
    fold('rgba(100,2,10,.8)', 30, 90, [[540, 340], [720, 400], [780, 560], [1100, 620]]);
    fold('#f0287e', 22, 62, [[-60, 470], [190, 460], [270, 240], [520, 235]]);
    fold('rgba(240,40,126,.7)', 20, 30, [[500, 236], [640, 250], [700, 370], [820, 430]]);
    ctx.restore();
  };

  const cedulaFront = (card, photo, rand) => {
    paper(front, (ctx) => {
      ctx.fillStyle = '#fffefb';
      ctx.fillRect(0, 0, W, H);
      const strip = ctx.createLinearGradient(0, 0, 0, H);
      [[0, '#7c0a10'], [0.28, '#e42313'], [0.45, '#e42313'], [0.68, '#f0287e'], [0.84, '#8c0a18'], [1, '#6d060e']].forEach(([at, color]) => strip.addColorStop(at, color));
      ctx.fillStyle = strip;
      ctx.fillRect(930, 0, W - 930, H);
    });
    front.appendChild(place(stateSeal(card, 'm-watermark'), { left: 200, top: -40, width: 726, height: 726 }));
    const ink = { fontFamily: SANS, color: '#0d0d0d' };
    const bold = { ...ink, fontWeight: 700 };
    const dashes = (date) => String(date || '-').replace(/\//g, '-');
    write(front, fullName(card), 32, 44, 38, bold, 560);
    write(front, 'CÉDULA', 32, 124, 21, ink);
    write(front, card.number, 152, 119, 27, bold, 400);

    const foil = place(el('div', 'm-stamp'), { left: 24, top: 206, width: 174, height: 258 });
    foil.appendChild(el('span', '', 'DOS ORDEM DOS ADVOGADOS ORDEM\n'.repeat(17)));
    foil.appendChild(place(stateSeal(card, 'm-pink'), { left: 12, top: 54, width: 150, height: 150 }));
    front.appendChild(foil);

    [['DATA DE INSCRIÇÃO', dashes(card.issued), 214], ['DATA VALIDADE', dashes(card.expires).replace(/^\d\d-(?=\d\d-)/, ''), 214], ['NIC', card.dd, 58], ['NASC.', dashes(card.birthdate), 76]].forEach(([label, value, gap], i) => {
      write(front, label, 226, 214 + i * 36, 20, ink);
      write(front, value, 226 + (i === 1 ? 168 : gap), 214 + i * 36, 20, bold, 170);
    });
    write(front, 'O BASTONÁRIO', 226, 376, 20, { ...bold, textAlign: 'center' }, 350);
    scribble(front, rand, 336, 402, 130);
    write(front, card.agency, 226, 446, 18, { ...bold, textAlign: 'center' }, 350);
    const legal = write(front, CEDULA_LEGAL, 28, 484, 14.6, { fontFamily: "'Times New Roman', serif", color: '#111', whiteSpace: 'normal', lineHeight: 1.24, textAlign: 'justify' });
    legal.style.width = '556px';

    portrait(front, photo, { left: 634, top: 28, width: 232, height: 292 }, 'plain');
    signature(front, card, 610, 342, 280, 40);
    write(front, 'ASSINATURA', 610, 404, 21, { ...bold, textAlign: 'center' }, 280);
    const code = place(qr(rand, 25), { left: 674, top: 452 });
    Object.assign(code.style, { width: '152px', height: '152px' });
    front.appendChild(code);
    write(front, upper(card.title), 1002, 24, 30, { fontFamily: SERIF, color: '#fff', letterSpacing: '1px', transform: 'rotate(-90deg)', transformOrigin: '0 0', left: '957px', top: '622px', textAlign: 'center' }, 598);
  };

  const cedulaBack = (card) => {
    paper(back, (ctx) => silk(ctx, 0, W));
    const waves = place(svgEl('svg', { viewBox: '0 0 60 100', width: 84, height: 140 }), { left: 62, top: 253 });
    [[14, 12], [28, 22], [42, 33]].forEach(([x, r]) => waves.appendChild(svgEl('path', { d: `M${x - 6} ${50 - r}A${r * 1.35} ${r * 1.35} 0 0 1 ${x - 6} ${50 + r}`, fill: 'none', stroke: 'rgba(110,4,30,.8)', 'stroke-width': 5, 'stroke-linecap': 'round' })));
    back.appendChild(waves);
    logo(back, card, 372, 222, 202);
    const words = { fontFamily: SERIF, color: '#fff', lineHeight: 1 };
    write(back, 'ORDEM', 602, 272, 54, words);
    write(back, 'DOS', 818, 294, 30, words);
    write(back, 'ADVOGADOS', 602, 328, 54, words, 380);
    const marks = place(el('div', 'm-marks'), { left: 838, top: 548, width: 132, height: 62 });
    back.appendChild(marks);
    marks.appendChild(place(stateSeal(card), { left: 70, top: 0, width: 62, height: 62 }));
    marks.appendChild(place(el('b', '', 'A LEI'), { left: 0, top: 6, width: 58, height: 50 }));
  };

  // a card with any other theme uses the identity layout
  const MODELS = {
    brazil: { id: [brazilFront, brazilBack], driver: [licenceFront, licenceBack], weapon: [porteFront, porteBack], lawyer: [lawyerFront, lawyerBack] },
    portugal: { id: [portugalFront, portugalBack], driver: [cartaFront, cartaBack], weapon: [pspFront, pspBack], lawyer: [cedulaFront, cedulaBack] },
  };

  const fit = (root) => {
    for (const node of root.querySelectorAll('.fit')) {
      let size = parseFloat(getComputedStyle(node).fontSize);
      while (node.scrollWidth > node.clientWidth + 1 && size > 10) node.style.fontSize = `${(size -= 0.5)}px`;
    }
    for (const node of root.querySelectorAll('.shrink')) {
      const scale = Math.min(1, node.parentElement.clientWidth / Math.max(1, node.scrollWidth));
      node.style.transform = `rotate(-2deg) scale(${scale.toFixed(3)})`;
    }
  };

  const draw = async (card, photo) => {
    const [drawFront, drawBack] = MODELS[card.model][card.theme] || MODELS[card.model].id;
    texture.dataset.theme = card.theme || 'id';
    front.replaceChildren();
    back.replaceChildren();
    drawFront(card, photo, seeded(`${card.number}:front`));
    drawBack(card, photo, seeded(`${card.number}:back`));
    front.appendChild(el('div', 'holo'));
    back.appendChild(el('div', 'holo'));
    await document.fonts.ready;
    fit(texture);
    await whenImagesLoad();
    requestAnimationFrame(() => requestAnimationFrame(() => post('cardRendered', { id: slot })));
  };

  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || data.action !== 'card' || !data.card) return;
    current = data.card;
    if (!MODELS[current.model]) return delete texture.dataset.model;
    texture.dataset.model = current.model;
    event.stopImmediatePropagation();
    draw(current, typeof data.photo === 'string' ? data.photo : null);
  });

  // a logo that does not load gives its place to the state seal
  document.addEventListener('error', (event) => {
    if (!event.target.classList?.contains('crest') || !current) return;
    event.target.parentElement.classList.replace('white', 'none');
    event.target.replaceWith(stateSeal(current, 'crest'));
  }, true);
})();
