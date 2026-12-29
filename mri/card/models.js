// Country card models. Loads before web/card.js: its helpers (el, seal, guilloche...) exist by the time a message arrives.
(() => {
  const TEXT = {
    brazil: {
      lastname: 'Sobrenome', firstname: 'Nome', birthdate: 'Nascimento', expires: 'Validade', issued: 'Expedição', sex: 'Sexo',
      nationality: 'Nacionalidade', class: 'Categoria', agency: 'Órgão expedidor', place: 'Local', signature: 'Assinatura do titular', control: 'Controle',
    },
    portugal: {
      lastname: 'Apelido', firstname: 'Nome', birthdate: 'Nascimento', expires: 'Validade', issued: 'Emissão', sex: 'Sexo',
      nationality: 'Nacionalidade', class: 'Categoria', agency: 'Entidade emissora', place: 'Local', signature: 'Assinatura do titular', control: 'Controlo',
    },
  };
  // the driving licence numbers its fields
  const DRIVER_CODES = { lastname: '1.', firstname: '2.', birthdate: '3.', issued: '4a.', expires: '4b.', class: '9.' };

  let current = null;

  const add = (parent, ...nodes) => {
    parent.append(...nodes.filter(Boolean));
    return parent;
  };

  const cell = (text, key, value, className) => {
    const node = el('div', `m-field ${className || ''}`);
    return add(node, el('label', '', text[key] || key), el('b', 'fit', value || '-'));
  };

  const logo = (card) => {
    const box = el('div', `m-logo ${card.logoBackground || 'color'}`);
    return add(box, card.emblem ? image('crest', card.emblem) : seal(card.state));
  };

  const portrait = (photo) => {
    const box = el('div', 'm-photo');
    return add(box, photo ? image('', photo) : el('div', 'm-silhouette'));
  };

  const signature = (card, text) => {
    const box = el('div', 'm-signature');
    return add(box, el('i', 'shrink', `${card.firstname || ''} ${card.lastname || ''}`.trim()), el('span', '', text.signature));
  };

  const qr = (rand) => {
    const size = 29;
    const canvas = el('canvas', 'm-qr');
    canvas.width = canvas.height = size * 8;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#16201b';
    const finder = (x, y) => (x < 8 && y < 8) || (x > size - 9 && y < 8) || (x < 8 && y > size - 9);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!finder(x, y) && rand() > 0.52) ctx.fillRect(x * 8, y * 8, 8, 8);
    for (const [x, y] of [[0, 0], [size - 7, 0], [0, size - 7]]) {
      ctx.fillRect(x * 8, y * 8, 56, 56);
      ctx.clearRect((x + 1) * 8, (y + 1) * 8, 40, 40);
      ctx.fillStyle = '#fff';
      ctx.fillRect((x + 1) * 8, (y + 1) * 8, 40, 40);
      ctx.fillStyle = '#16201b';
      ctx.fillRect((x + 2) * 8, (y + 2) * 8, 24, 24);
    }
    return canvas;
  };

  const chip = () => {
    const svg = svgEl('svg', { class: 'm-chip', viewBox: '0 0 120 96' });
    add(
      svg,
      svgEl('rect', { x: 1, y: 1, width: 118, height: 94, rx: 14, fill: '#d9b765', stroke: '#8d6f2c', 'stroke-width': 2 }),
      svgEl('path', { d: 'M40 1V95M80 1V95M1 33H40M1 63H40M80 33H119M80 63H119M40 48H80', fill: 'none', stroke: '#8d6f2c', 'stroke-width': 2.5 }),
      svgEl('rect', { x: 44, y: 26, width: 32, height: 44, rx: 8, fill: '#e6c97e', stroke: '#8d6f2c', 'stroke-width': 2.5 }),
    );
    return svg;
  };

  const dotRing = () => {
    const svg = svgEl('svg', { class: 'm-ring', viewBox: '0 0 100 100' });
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      svg.appendChild(svgEl('circle', { cx: 50 + Math.sin(a) * 42, cy: 50 - Math.cos(a) * 42, r: 3.6, fill: '#ffd84a' }));
    }
    return svg;
  };

  // [badge, machine text]; any other country name gives its first letters
  const COUNTRY_CODES = { PORTUGAL: ['PT', 'PRT'], BRASIL: ['BR', 'BRA'] };

  const codeOf = (country, long) => {
    const name = mrzText(country).replace(/</g, '');
    return (COUNTRY_CODES[name] || [name.slice(0, 2), name.padEnd(3, '<').slice(0, 3)])[long ? 1 : 0];
  };

  const machineText = (card) => {
    const plain = (value) => mrzText(String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    const pad = (value) => (value + '<'.repeat(36)).slice(0, 36);
    const code = codeOf(card.country, true);
    return [
      pad(`I<${code}${plain(card.number)}`),
      pad(`${mrzDate(card.birthdate)}${card.sex === 'F' ? 'F' : 'M'}${mrzDate(card.expires)}${code}`),
      pad(`${plain(card.lastname)}<<${plain(card.firstname)}`),
    ].join('\n');
  };

  const heading = (card) => {
    const node = el('div', 'm-heading');
    return add(node, el('small', '', `${card.country} · Estado de ${card.state}`), el('b', 'fit', card.title), el('span', 'fit', card.agency));
  };

  const brazilFront = (card, photo, text) => {
    const driver = card.theme === 'driver';
    add(front, el('div', 'm-paper'), guilloche(1024, 646, 30, 'security'), stateSeal(card, 'm-watermark'));
    add(front, add(el('div', 'm-header'), logo(card), heading(card), el('div', 'm-ribbon')));
    add(front, portrait(photo), signature(card, text));

    const fields = el('div', 'm-fields');
    add(
      fields,
      cell(text, 'firstname', `${card.firstname || ''} ${card.lastname || ''}`.trim(), 'wide'),
      cell({ number: card.numberLabel }, 'number', card.number, 'strong half'),
      card.class ? cell(text, 'class', card.class, 'strong') : cell(text, 'sex', card.sex),
      cell(text, 'birthdate', card.birthdate),
      cell(text, 'issued', card.issued),
      cell(text, 'expires', card.expires, 'alert'),
      cell(text, 'nationality', card.nationality, 'half'),
      card.class ? cell(text, 'sex', card.sex) : cell(text, 'control', card.dd),
    );
    add(front, fields, el('div', 'm-wave'));
    if (driver) add(front, el('div', 'm-side', card.number));
    if (photo) add(front, image('m-ghost', photo));
    add(front, add(el('div', 'm-foot'), el('span', '', card.subtitle || ''), el('span', '', `Nº ${card.number}`)), el('div', 'holo'));
  };

  const brazilBack = (card, text, rand) => {
    add(back, el('div', 'm-paper'), guilloche(1024, 646, 34, 'security'), stateSeal(card, 'm-stamp'));
    const info = el('div', 'm-info');
    add(info, el('h3', 'fit', card.title));
    const grid = el('div', 'm-grid');
    add(
      grid,
      cell(text, 'agency', card.agency, 'half'),
      cell(text, 'place', card.state),
      cell(text, 'issued', card.issued),
      cell(text, 'expires', card.expires),
      cell(text, 'control', card.dd),
    );
    add(info, grid, el('p', 'm-legal', card.legal || ''));
    add(back, info, add(el('div', 'm-qrbox'), qr(rand), el('span', '', card.number)));
    add(back, el('div', 'm-mrz', machineText(card)), el('div', 'holo'));
  };

  const portugalFront = (card, photo, text) => {
    const driver = card.theme === 'driver';
    const label = (key) => ({ [key]: driver && DRIVER_CODES[key] ? `${DRIVER_CODES[key]} ${text[key]}` : text[key] });
    add(front, el('div', 'm-paper'), guilloche(1024, 646, 36, 'security'), stateSeal(card, 'm-watermark'));

    const flag = el('div', 'm-flag');
    add(flag, dotRing(), el('b', '', codeOf(card.country)));
    const title = el('div', 'm-title');
    add(title, el('b', 'fit', card.title), el('span', 'fit', `${card.subtitle || ''} · ${card.country}`));
    add(front, add(el('div', 'm-header'), flag, title, logo(card)));

    add(front, portrait(photo), signature(card, text));
    const fields = el('div', 'm-fields');
    add(
      fields,
      cell(label('lastname'), 'lastname', card.lastname, 'wide'),
      cell(label('firstname'), 'firstname', card.firstname, 'wide'),
      cell(label('birthdate'), 'birthdate', card.birthdate),
      cell(label('sex'), 'sex', card.sex),
      cell(label('nationality'), 'nationality', card.nationality),
      cell(label('issued'), 'issued', card.issued),
      cell(label('expires'), 'expires', card.expires),
      card.class ? cell(label('class'), 'class', card.class, 'strong') : cell({ place: text.place }, 'place', card.state),
      cell({ number: driver ? `5. ${card.numberLabel}` : card.numberLabel }, 'number', card.number, 'strong wide'),
    );
    add(front, fields);
    if (photo) add(front, image('m-ghost', photo));
    add(front, el('div', 'holo'));
  };

  const portugalBack = (card, text, rand) => {
    add(back, el('div', 'm-paper'), guilloche(1024, 646, 36, 'security'), stateSeal(card, 'm-stamp'));
    const info = el('div', 'm-info');
    add(info, chip());
    const grid = el('div', 'm-grid');
    add(grid, cell(text, 'agency', card.agency, 'half'), cell(text, 'place', card.state), cell(text, 'issued', card.issued), cell(text, 'expires', card.expires), cell(text, 'control', card.dd));
    add(info, grid);
    add(back, info, el('p', 'm-legal', card.legal || ''));
    const bars = el('canvas', 'm-bars');
    linear(bars, rand);
    add(back, bars, el('div', 'm-mrz', machineText(card)), el('div', 'holo'));
  };

  const MODELS = { brazil: [brazilFront, brazilBack], portugal: [portugalFront, portugalBack] };

  const fit = (root) => {
    for (const node of root.querySelectorAll('.fit')) {
      let size = parseFloat(getComputedStyle(node).fontSize);
      while (node.scrollWidth > node.clientWidth + 1 && size > 12) node.style.fontSize = `${(size -= 1)}px`;
    }
    for (const node of root.querySelectorAll('.shrink')) {
      const scale = Math.min(1, node.parentElement.clientWidth / Math.max(1, node.scrollWidth));
      node.style.transform = `rotate(-3deg) scale(${scale.toFixed(3)})`;
    }
  };

  const draw = async (card, photo) => {
    const [drawFront, drawBack] = MODELS[card.model];
    const text = TEXT[card.model];
    texture.dataset.theme = card.theme || 'id';
    front.replaceChildren();
    back.replaceChildren();
    drawFront(card, photo, text);
    drawBack(card, text, seeded(`${card.number}:back`));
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
    if (event.target.classList?.contains('crest') && current) event.target.replaceWith(stateSeal(current, 'crest'));
  }, true);
})();
