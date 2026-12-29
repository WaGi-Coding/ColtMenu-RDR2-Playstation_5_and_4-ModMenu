// ColtMenu interactive preview: an immediate-mode copy of src/ui.c running in the browser.
// Pages (menu.js) call the same item functions as the C pages; every frame the current page is
// rebuilt, input is applied to it and it is drawn with the layout and tints of ui_draw().
'use strict';

const D = window.COLT_DATA;
// Buttons in texts are one character each and drawn as pictures, like the KEY_* of src/ui.h.
const KEY = { L2: '\x01', R2: '\x02', L1: '\x03', R1: '\x04', Triangle: '\x05', Circle: '\x06', Cross: '\x07', Square: '\x08', L3: '\x0a',
              R3: '\x0b', Up: '\x0d', Right: '\x0e', Down: '\x0f', Left: '\x10', Touchpad: '\x11', UpDown: '\x12', LeftRight: '\x13' };
// A pushed stick counts as a button of a hotkey: the left one from \x80 on, the right one from \x88 on.
const WAYS = ['Up', 'UpRight', 'Right', 'DownRight', 'Down', 'DownLeft', 'Left', 'UpLeft'];
WAYS.forEach((way, i) => { KEY['LS-' + way] = String.fromCharCode(0x80 + i); KEY['RS-' + way] = String.fromCharCode(0x88 + i); });
const UI = (() => {
  // ---- state -------------------------------------------------------------
  const st = {
    stack: [], saved: [], remembered: new Map(), cursor: 0,
    paths: [''],          // the rows that lead to each page of the stack ("Spawner > Peds"), null = no row did
    background: false,    // a page is made only for its rows (rowsOf): nothing else may happen
    loose: false, shortcuts: null /* menu.js: Favorites and Hotkeys */, search: null /* and what L3 does */, capture: null, wait: false,
    noStars: false,       // a page of favorites, the star would be on every row
    items: [], title: 'ColtMenu', subtitle: '', marks: [], iconLegend: null, anim: 0, hotY: -1, hotFirst: -1,
    pager: null, listRows: new WeakMap() /* the row each page of a long list was left on */,
    first: 0, scrollPage: null, toast: null, open: null, back: false, position: 0 /* 0 right, 1 left */, toastPosition: 0,
  };

  // ---- item builders (mirror ui.h) ---------------------------------------
  const push = it => { it.pageTitle = st.title; if (st.loose) it.loose = true; st.items.push(it); return it; };
  const last = () => st.items[st.items.length - 1];
  const api = {
    title(s) { st.title = s; },
    subtitle(s) { st.subtitle = s || ''; },
    marks(list) { st.marks = list; },         // arrow colors the footer explains, indexes into D.marks
    cursorRow: () => st.cursor - st.items.length,   // from the next row on: 0 = that row
    toggle(label, obj, key) { push({ kind: 'toggle', label, obj, key, get: () => !!obj[key], flip: () => { obj[key] = obj[key] ? 0 : 1; return obj[key]; } }); },
    check(label, checked, fn) { push({ kind: 'toggle', label, get: () => checked, apply: fn }); },
    submenu(label, page) { push({ kind: 'submenu', label, page }); },
    action(label, fn, enabled = true) { push({ kind: 'action', label, fn: fn || (() => {}), disabled: !enabled }); },
    text(label) { push({ kind: 'action', label, fn: null }); },
    int(label, obj, key, lo, hi, step = 1) { push({ kind: 'int', label, obj, key, lo, hi, step }); },
    // Right before the rows of a list with pages 1..count: a "Page" row. L1 / R1 turn the page as well.
    pages(obj, key, count) {
      if (count < 2) return;
      push({ kind: 'int', label: 'Page', obj, key, lo: 1, hi: count, step: 1, pager: true, separator: true });
      if (!st.background) st.pager = { obj, key, count, first: st.items.length };
    },
    toggleOpt(label, obj, key, obj2, key2, opts) { push({ kind: 'toggleOpt', label, obj, key, obj2, key2, opts }); },
    // An option of a set: X takes it out, left / right calls change(-1 or 1).
    chosen(label, value, fn, change) { push({ kind: 'toggleOpt', label, value, apply: fn, change }); },
    opt(label, obj, key, opts, o = {}) { push({ kind: 'opt', label, obj, key, opts, counter: !!o.counter, apply: o.apply || null }); },
    adjust(label, value, step, fn, intDisplay = false, apply = null) { push({ kind: 'adjust', label, value, step, fn, intDisplay, apply }); },
    info(text) { const it = last(); if (it) it.info = text; },   // footer line while the row is selected
    open(page) { if (!st.background) st.open = page; }, back() { if (!st.background) st.back = true; },  // both from the next frame on
    separator() { const it = last(); if (it) it.separator = true; },
    icon(dict, tex) { const it = last(); if (it) it.icon = img(`textures/${dict}/${tex}.png`); },
    iconLegend(text) { const it = last(); if (it && it.icon) st.iconLegend = { icon: it.icon, text }; },   // footer
    setRemove(fn) { const it = last(); if (it) it.remove = fn; },
    setEdit(fn) { const it = last(); if (it) it.edit = fn; },            // Square; the row can have a hotkey
    setRename(fn) { const it = last(); if (it) it.rename = fn; },
    xText(text) { const it = last(); if (it) it.xText = text; },         // footer: what X does instead of "apply"
    // On a row that picks a value: what X does with it, else X does nothing there. A tap on Square.
    onX(text, fn) { const it = last(); if (it) { it.xText = text; it.useValue = fn; } },
    onSquare(text, fn) { const it = last(); if (it) { it.squareText = text; it.square = fn; } },
    onCursor(marks) { const it = last(); if (it) it.look = marks; },     // arrow colors while the cursor is on this row
    setDisabled(off) { const it = last(); if (it) it.disabled = !!off; },
    name(text) { const it = last(); if (it) it.name = text; },           // fixed name of a row whose label changes
    shared(pages) { const it = last(); if (it) it.shared = pages; },     // titles of all pages with this setting
    // The long lists of menu.js (LISTS): a row of one, or a "Model" row that stands on this name of one.
    listed(list) { const it = last(); if (it) it.listed = list; },
    setList(list, id) { const it = last(); if (it) { it.list = list; it.listId = id; } },
    noStars() { if (!st.background) st.noStars = true; },
    looseRows() { st.loose = true; return st.background; },              // from here on rows come and go
    addRow(row) { st.items.push(row); },
    rowsOf, rowPath, rowName,
    notify(msg, col = 'E8D9B8') { if (!st.background) st.toast = { msg, col, until: performance.now() + 2500 }; },
    cursor: () => st.cursor,
    pressRow, notifySwitch, goTo,
    setPosition(p) { st.position = p; }, setToastPosition(p) { st.toastPosition = p; },
  };

  // ---- the way to a row, and rows of pages that are not open (Favorites, Hotkeys) ----
  function rowName(it) { return it.name || it.label; }
  function rowPath(it) {
    if (it.path) return it.path;
    const before = st.paths[st.paths.length - 1], at = st.items.indexOf(it);
    if (before === null || at < 0) return null;
    const nth = st.items.slice(0, at + 1).filter(x => rowName(x) === rowName(it)).length;
    return (before ? before + ' > ' : '') + rowName(it) + (nth > 1 ? `##${nth}` : '');
  }
  function rowsOf(page) {
    const { items, title, subtitle, marks, iconLegend, loose, cursor, background } = st;
    Object.assign(st, { items: [], loose: false, cursor: -1, background: true });
    try { page(); return st.items; }
    finally { Object.assign(st, { items, title, subtitle, marks, iconLegend, loose, cursor, background }); }
  }

  // Parameterised pages keep one function per key, so the cursor memory works per page.
  const memo = new Map();
  api.page = (key, fn) => { if (!memo.has(key)) memo.set(key, fn); return memo.get(key); };

  // ---- textures ----------------------------------------------------------
  const images = new Map();
  function img(src) {
    if (!images.has(src)) {
      const i = new Image(); i.src = src; i.onerror = () => { i.failed = true; };
      images.set(src, i);
    }
    return images.get(src);
  }
  const ready = i => i && i.complete && !i.failed && i.naturalWidth > 0;
  const ART = {};
  for (const n of ['hud_menu_4a', 'hud_menu_5a', 'menu_header_1a', 'selection_box_bg_1a', 'inkroller_1a',
                   'star', 'star_outline', 'selection_arrow_right'])
    ART[n] = img(`textures/generic_textures/${n}.png`);
  ART.revolver = img('textures/multiwheel_weapons/weapon_revolver_cattleman.png');
  ART.controller = img('textures/Social_Club/disconnected_controller_icon.png');
  ART.favorite = img('textures/Social_Club/star_icon_on.png');

  // Game sprites are multiplied by an RGBA tint: cache one tinted copy per image and colour.
  const tinted = new Map();
  function tint(i, r, g, b) {
    const key = i.src + '|' + r + ',' + g + ',' + b;
    let c = tinted.get(key);
    if (!c) {
      c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
      const q = c.getContext('2d');
      q.drawImage(i, 0, 0);
      q.globalCompositeOperation = 'multiply'; q.fillStyle = `rgb(${r},${g},${b})`; q.fillRect(0, 0, c.width, c.height);
      q.globalCompositeOperation = 'destination-in'; q.drawImage(i, 0, 0);
      tinted.set(key, c);
    }
    return c;
  }

  // ---- drawing -----------------------------------------------------------
  const cv = document.getElementById('screen'), g = cv.getContext('2d');
  let W = 1920, H = 1080, OX = 0, narrow = false;   // virtual 16:9 screen in CSS px, x offset
  const BODY = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
  let TITLE = 'Georgia, serif', titleFont = false;

  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight, dpr = window.devicePixelRatio || 1;
    // Height follows the window; on narrow screens the menu column (about a third of a 16:9
    // screen) is made to fit the width instead and the virtual screen is cropped around it.
    H = Math.min(vh, vw / (0.34 * 16 / 9)); W = H * 16 / 9;
    narrow = W > vw * 1.02;
    if (narrow) { H = Math.min(H, vh - 210); W = H * 16 / 9; }   // keep the menu above the on-screen pad
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    document.body.classList.toggle('narrow', narrow);
    document.body.classList.toggle('low', !narrow && vh < 660);
    layoutOffset();
  }
  function layoutOffset() {
    const vw = window.innerWidth;
    if (!narrow) { OX = (vw - W) / 2; return; }
    const mx = st.position ? 0.185 : 0.815;
    OX = vw / 2 - mx * W;
  }
  window.addEventListener('resize', resize);

  const X = x => OX + x * W, Y = y => y * H, PT = () => H / 1450;
  function sprite(i, cx, cy, w, h, r, gg, b, a) {
    if (!ready(i)) { rect(cx, cy, Math.abs(w), h, r, gg, b, a); return; }
    const pw = Math.abs(w) * W, ph = h * H;
    g.save(); g.globalAlpha = a / 255; g.translate(X(cx), Y(cy)); if (w < 0) g.scale(-1, 1);
    g.drawImage(tint(i, r, gg, b), -pw / 2, -ph / 2, pw, ph); g.restore();
  }
  function mark(i, x, y, w) {   // downward arrow
    if (!ready(ART.selection_arrow_right)) return;
    const s = w * W;
    g.save(); g.translate(X(x), Y(y)); g.rotate(Math.PI / 2);
    g.drawImage(tint(ART.selection_arrow_right, ...D.marks[i].rgb), -s / 2, -s / 2, s, s); g.restore();
  }
  function rect(cx, cy, w, h, r, gg, b, a) {
    g.fillStyle = `rgba(${r},${gg},${b},${a / 255})`;
    g.fillRect(X(cx - w / 2), Y(cy - h / 2), w * W, h * H);
  }
  // ui_draw_text: x is the left edge (or the centre), y the top of the text box.
  function text(s, x, y, size, title, hex, center, maxW) {
    const px = size * PT();
    if (/[\x01-\x13\x80-\x8f]/.test(s)) { line(s, x, y, size, hex, center, maxW); return; }
    g.font = `${title && !titleFont ? 'bold small-caps ' : ''}${px}px ${title ? TITLE : BODY}`;
    g.fillStyle = '#' + hex; g.textBaseline = 'top'; g.textAlign = center ? 'center' : 'left';
    g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 3; g.shadowOffsetY = 1;
    if (maxW && g.measureText(s).width > maxW * W) {
      while (s.length > 4 && g.measureText(s + '…').width > maxW * W) s = s.slice(0, -1);
      s += '…';
    }
    g.fillText(s, X(x), Y(y) + px * (title && titleFont ? 0.12 : 0.45));
    g.shadowColor = 'transparent';
  }

  // A text with buttons in it (KEY).
  const BUTTON_IDS = Object.fromEntries(Object.entries(KEY).map(([id, c]) => [c, id]));
  function line(s, x, y, size, hex, center, maxW) {
    const px = size * PT(), high = px * 1.9, wide = high * 1.08;
    const measure = part => { g.font = `${px}px ${BODY}`; return BUTTON_IDS[part] ? wide : g.measureText(part).width; };
    const parts = s.split(/([\x01-\x13\x80-\x8f])/).filter(Boolean);
    const total = parts.reduce((sum, part) => sum + measure(part), 0);
    const squeeze = maxW && total > maxW * W ? maxW * W / total : 1;   // the game scrolls instead
    let at = x - (center ? total * squeeze / W / 2 : 0);
    for (const part of parts) {
      const w = measure(part) * squeeze / W;
      if (BUTTON_IDS[part]) button(BUTTON_IDS[part], at + w / 2, y + px * 0.95 / H, false, high * squeeze / (BUTTON_H * H));
      else text(part, at, y + px * (1 - squeeze) * 0.7 / H, size * squeeze, false, hex);
      at += w;
    }
  }

  // The controller's buttons, put together from plain shapes like ui_draw_button() does.
  const BUTTON_H = 0.029, BUTTON_W = BUTTON_H * 0.5625, BUTTON_SPACE = 0.0195;
  function button(id, x, y, next, scale = 1) {
    const w = BUTTON_W * scale, h = BUTTON_H * scale, r = h * H / 2;
    const disc = (size, color) => { g.fillStyle = color; g.beginPath(); g.arc(X(x), Y(y), r * size, 0, 7); g.fill(); };
    const word = (s, size, hex) => {
      const px = size * (1 + scale) / 2 * PT();   // letters shrink less than the button they are on
      g.font = `600 ${px}px ${BODY}`; g.fillStyle = '#' + hex; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(s, X(x), Y(y) + px * 0.05);
    };
    if (!id) {                             // not set yet
      const s = r * 1.6; g.strokeStyle = next ? '#F4C860' : '#7A6454'; g.lineWidth = Math.max(1.5, r * 0.16);
      g.strokeRect(X(x) - s / 2, Y(y) - s / 2, s, s);
    } else if (/^[LR][12]$/.test(id)) { rect(x, y, w, h * 0.80, 226, 218, 204, 255); word(id, 17, '241814'); }
    else if (id === 'Touchpad') { rect(x, y, w, h * 0.70, 226, 218, 204, 255); rect(x, y, w * 0.84, h * 0.54, 36, 24, 20, 255); }
    else if (/^(Up|Down|Left|Right)+$/.test(id)) {     // the cross, the pressed ends are lit
      const across = /Left|Right/.test(id);
      rect(x, y, w * 0.34, h, 124, 114, 106, 255); rect(x, y, w, h * 0.34, 124, 114, 106, 255);
      for (const [end, side] of [['Up', -0.32], ['Down', 0.32], ['Left', -0.32], ['Right', 0.32]])
        if (id.includes(end)) rect(x + (across ? w * side : 0), y + (across ? 0 : h * side), w * (across ? 0.36 : 0.34), h * (across ? 0.34 : 0.36), 255, 244, 220, 255);
    } else {
      disc(1, 'rgb(24,19,18)');
      if (/^[LR]S-/.test(id)) {            // a pushed stick: its letter and an arrow at the edge
        const angle = WAYS.indexOf(id.slice(3)) * Math.PI / 4, across = Math.sin(angle), up = Math.cos(angle);
        g.fillStyle = 'rgb(255,214,120)'; g.beginPath();
        for (const [out, side] of [[0.96, 0], [0.48, -0.46], [0.48, 0.46]])
          g.lineTo(X(x) + r * (across * out + up * side), Y(y) + r * (across * side - up * out));
        g.fill();
        const px = 15 * (1 + scale) / 2 * PT();
        g.font = `600 ${px}px ${BODY}`; g.fillStyle = '#E2DACC'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(id[0], X(x) - r * 0.26 * across, Y(y) + r * 0.26 * up + px * 0.05);
      } else if (id === 'Cross') word('\u2715', 23, '8FB4F0');
      else if (id === 'Circle') { disc(0.62, 'rgb(236,96,96)'); disc(0.42, 'rgb(24,19,18)'); }
      else if (id === 'Square') { rect(x, y, w * 0.54, h * 0.54, 232, 146, 200, 255); rect(x, y, w * 0.36, h * 0.36, 24, 19, 18, 255); }
      else if (id === 'Triangle') {
        g.fillStyle = 'rgb(104,214,172)'; g.beginPath();
        g.moveTo(X(x), Y(y) - r * 0.60); g.lineTo(X(x) + r * 0.60, Y(y) + r * 0.40); g.lineTo(X(x) - r * 0.60, Y(y) + r * 0.40); g.fill();
      } else word(id, 15, 'E2DACC');        // L3, R3
    }
  }

  const L = { MW: 0.300, brandY: 0.111, brandH: 0.082, bannerY: 0.176, bannerH: 0.034, rowH: 0.041,
              helpGap: 0.003, helpH: 0.061, bodyTopPad: 0.040, bodyBottomPad: 0.035, bottomY: 0.950 };
  let hit = null;   // row geometry of the last frame, for the mouse

  function draw(now) {
    g.clearRect(0, 0, cv.width, cv.height);
    layoutOffset();
    const MX = st.position ? 0.185 : 0.815, { MW, brandY, brandH, bannerY, bannerH, rowH } = L;
    const bodyTop = bannerY + bannerH * 0.5, firstRowY = bodyTop + L.bodyTopPad + rowH * 0.5;
    const dx = (1 - st.anim) * (st.position ? -0.10 : 0.10), mx = MX + dx;
    const textL = mx - MW * 0.5 + 0.014, textR = mx + MW * 0.5 - 0.018;

    const n = st.items.length, head = () => {     // the title and the page's name, over the upper edge of the body
      sprite(ART.hud_menu_4a, mx, brandY, MW, brandH, 111, 32, 27, 255);
      if (ready(ART.revolver)) {
        sprite(ART.revolver, mx - 0.105, brandY, 0.084, 0.075, 255, 255, 255, 255);
        sprite(ART.revolver, mx + 0.105, brandY, -0.084, 0.075, 255, 255, 255, 255);
      }
      text('Colt Menu', mx, brandY - 0.024, 60, true, 'FFF1DB', true);
      text(D.version, mx + 0.112, brandY - 0.037, 14, false, 'E2CDAA');
  
      sprite(ART.hud_menu_5a, mx, bannerY, MW, bannerH, 83, 24, 21, 255);
      sprite(ART.menu_header_1a, mx, bannerY, MW, bannerH, 178, 140, 94, 210);
      text(st.title || 'Menu', textL, bannerY - 0.010, 20, false, 'F0DEC0', false, 0.19);
      if (n > 0) text(`${st.cursor + 1} / ${n}`, mx + 0.102, bannerY - 0.009, 18, false, 'D6BA8E');
    };
    if (n <= 0) { head(); drawToast(now); hit = null; return; }

    const hasIcons = st.items.some(i => ready(i.icon));
    // a star on the favorites and a controller on the rows with a hotkey, left of everything else
    const short = st.shortcuts, marks = st.items.map(it => {
      const path = short && it.kind !== 'hotkey' && rowPath(it);
      return { favorite: !st.noStars && (it.list ? short.marked(it) : path && short.has('favorite', it, path)), hotkey: path && short.ready(it, path) };
    });
    // the star comes and goes with the model that is chosen, the texts must not move with it
    const starred = marks.some(m => m.favorite) || (!st.noStars && st.items.some(it => it.list && it.kind === 'opt' && short.used(it.list)));
    const controllerX = textL + (starred ? 0.018 : 0);
    const iconX = controllerX + (marks.some(m => m.hotkey) ? 0.020 : 0);
    const labelX = iconX + (hasIcons ? 0.022 : 0);
    const infoH = st.items.some(i => i.info) ? 0.024 : 0;
    const helpH = L.helpH + (st.marks.length || st.iconLegend ? 0.023 : 0) + infoH;
    const maxVisible = Math.floor((L.bottomY - bodyTop - L.bodyTopPad - L.bodyBottomPad - L.helpGap - helpH) / rowH);
    const visible = Math.min(n, maxVisible);
    const page = st.stack[st.stack.length - 1];
    if (st.scrollPage !== page) { st.first = 0; st.scrollPage = page; }
    if (st.first > n - visible) st.first = n - visible;
    if (st.cursor < st.first) st.first = st.cursor;
    if (st.cursor >= st.first + visible) st.first = st.cursor - visible + 1;
    const first = st.first;
    const bodyH = L.bodyTopPad + visible * rowH + L.bodyBottomPad;
    const inkTop = bannerY - bannerH * 0.5, inkH = bodyTop + bodyH - inkTop;
    sprite(ART.inkroller_1a, mx, inkTop + inkH * 0.5, MW + 0.0146, inkH, 9, 7, 7, 238);
    head();
    if (st.subtitle) {
      text(st.subtitle, textL, bodyTop + 0.006, 18, false, 'E8C77B', false, MW - 0.03);
      rect(mx, bodyTop + L.bodyTopPad - 0.003, MW - 0.025, 0.001, 120, 87, 67, 180);
    }

    const targetY = firstRowY + (st.cursor - first) * rowH;
    if (st.hotY < 0 || st.hotFirst !== first) st.hotY = targetY;
    else st.hotY += (targetY - st.hotY) * 0.35;
    st.hotFirst = first;
    sprite(ART.selection_box_bg_1a, mx, st.hotY, MW - 0.012, rowH - 0.004, 111, 32, 27, 255);
    rect(mx - MW * 0.5 + 0.007, st.hotY, 0.003, rowH - 0.012, 214, 166, 87, 255);
    if (n > visible) {
      const trackX = mx + MW * 0.5 - 0.004, trackTop = firstRowY - rowH * 0.5, trackH = visible * rowH;
      const thumbH = trackH * visible / n, thumbY = trackTop + thumbH * 0.5 + (trackH - thumbH) * first / (n - visible);
      rect(trackX, trackTop + trackH * 0.5, 0.0015, trackH, 93, 67, 48, 180);
      rect(trackX, thumbY, 0.003, thumbH, 214, 166, 87, 255);
    }

    hit = { left: mx - MW * 0.5, right: mx + MW * 0.5, top: firstRowY - rowH * 0.5, rowH, first, visible,
            arrows: textR - 0.032 };
    for (let i = first; i < first + visible; i++) {
      const it = st.items[i], cy = firstRowY + (i - first) * rowH, hot = i === st.cursor;
      const hex = it.disabled ? '8E8783' : hot ? 'FFF1DB' : 'DECCAE', ty = cy - 0.012;
      const arrow = hot ? [244, 216, 193] : [166, 161, 156];
      if (marks[i].favorite && ready(ART.favorite)) sprite(ART.favorite, textL + 0.006, cy, 0.0135, 0.024, 255, 255, 255, 255);
      if (marks[i].hotkey && ready(ART.controller)) sprite(ART.controller, controllerX + 0.007, cy, 0.0150, 0.0267, 232, 199, 123, 255);
      if (ready(it.icon)) sprite(it.icon, iconX + 0.008, cy, 0.016, 0.028, 255, 255, 255, 255);
      const name = it.origin ? `${it.label} (${it.origin})` : it.label;
      let label = name, scroller = false;
      if (it.kind === 'adjust') { label = it.intDisplay ? `${name}:  [ ${Math.round(it.value)} ]` : `${name}: [ ${it.value.toFixed(2)} ]`; scroller = true; }
      else if (it.kind === 'int') { label = `${name}:  [ ${it.obj[it.key]}${it.pager ? ` / ${it.hi}` : ''} ]`; scroller = true; }
      else if (it.kind === 'opt') {
        const idx = it.obj[it.key], v = it.opts[idx] ?? '';
        if (it.counter && it.opts.length === 0) label = `${name}: [NONE]`;
        else { label = it.counter ? `${name}: [${idx + 1}/${it.opts.length}] [ ${v} ]` : `${name}:  [ ${v} ]`; scroller = true; }
      }
      else if (it.kind === 'toggleOpt') label = `${name}:  [ ${it.change ? it.value : it.opts[it.obj2[it.key2] | 0] ?? ''} ]`;
      const end = it.kind === 'hotkey' ? textR - BUTTON_SPACE * it.slots - 0.004 : it.kind === 'toggleOpt' ? textR - 0.052
        : scroller ? textR - 0.03 : it.kind === 'action' ? textR + 0.01 : textR - 0.015;
      if (it.kind === 'hotkey')
        for (let k = 0; k < it.slots; k++) button(it.buttons[k], textR - 0.005 - BUTTON_SPACE * (it.slots - 1 - k), cy, k === it.nextButton);
      const room = end - labelX;
      text(label, labelX, ty, 22, false, hex, false, room);
      if (it.kind === 'toggle') {
        const on = it.get();
        sprite(on ? ART.star : ART.star_outline, textR - 0.004, cy, 0.014, 0.025, on ? 240 : 166, on ? 190 : 161, on ? 86 : 156, 255);
      } else if (it.kind === 'toggleOpt') {
        const on = it.change ? true : !!it.obj[it.key];
        sprite(ART.selection_arrow_right, textR - 0.044, cy, -0.010, 0.020, ...arrow, 255);
        sprite(ART.selection_arrow_right, textR - 0.028, cy, 0.010, 0.020, ...arrow, 255);
        sprite(on ? ART.star : ART.star_outline, textR - 0.004, cy, 0.014, 0.025, on ? 240 : 166, on ? 190 : 161, on ? 86 : 156, 255);
      } else if (it.kind === 'submenu') {
        sprite(ART.selection_arrow_right, textR - 0.004, cy, 0.013, 0.023, ...arrow, 255);
      }
      if (scroller) {
        sprite(ART.selection_arrow_right, textR - 0.022, cy, -0.010, 0.020, ...arrow, 255);
        sprite(ART.selection_arrow_right, textR - 0.006, cy, 0.010, 0.020, ...arrow, 255);
      }
      if (it.separator && i + 1 < first + visible) rect(mx, cy + rowH * 0.5, MW - 0.025, 0.001, 120, 87, 67, 180);
    }

    const sel = st.items[st.cursor];
    const scroller = isScroller(sel);
    let helpY = bodyTop + bodyH + L.helpGap;
    sprite(ART.inkroller_1a, mx, helpY + helpH * 0.5, MW, helpH, 78, 25, 21, 255);
    if (sel && sel.info) text(sel.info, textL, helpY + 0.003, 16, false, 'E8C77B', false, textR - textL);
    helpY += infoH;
    const usable = !inactive(sel), keys = [], key = (buttons, does) => keys.push(`${buttons} ${does}`);
    key(KEY.UpDown, 'navigate');             // first line: moving around
    if (scroller) key(KEY.LeftRight, 'change');
    if (st.pager) key(KEY.L1 + KEY.R1, 'page');
    if (st.search) key(KEY.L3, 'search');
    text(sel.hint || keys.join('    '), textL, helpY + 0.005, 16, false, 'E2CDAA', false, textR - textL);
    keys.length = 0;                         // second line: what the buttons do here
    if (usable && xWorks(sel)) key(KEY.Cross, sel.xText || (sel.kind === 'toggleOpt' ? 'on / off' : scroller ? 'apply' : 'select'));
    key(KEY.Circle, 'back');
    if (sel.edit) key(KEY.Square, 'edit');
    if (usable && sel.remove) key(KEY.Square, sel.rename ? 'delete' : 'remove');
    if (usable && sel.rename) key(KEY.Triangle, 'rename');
    if (usable && sel.square) key(KEY.Square, sel.squareText);
    if (sel.list) key(KEY.Square, short.marked(sel) ? 'unfavorite (hold)' : 'favorite (hold)');
    const path = short && rowPath(sel);
    if (path && short.allowed(sel, 'favorite')) key(KEY.Square, short.has('favorite', sel, path) ? 'unfavorite (hold)' : 'favorite (hold)');
    if (path && short.allowed(sel, 'hotkey')) key(KEY.Triangle, short.has('hotkey', sel, path) ? 'edit hotkey (hold)' : 'hotkey (hold)');
    if (sel.path || sel.show) key(KEY.R3, 'show in menu');
    text(sel.keys || keys.join('    '), textL, helpY + 0.031, 16, false, 'E2CDAA', false, textR - textL);
    if (holdProgress > 0) {
      const wide = (textR - textL) * Math.min(1, holdProgress);
      rect(textL + wide * 0.5, helpY + 0.0555, wide, 0.003, 240, 190, 86, 255);
    }
    helpY += 0.007;
    let legendX = textL;   // what the icon and, in the game, the arrow colors mean
    if (st.iconLegend) {
      if (ready(st.iconLegend.icon)) sprite(st.iconLegend.icon, legendX + 0.006, helpY + 0.061, 0.012, 0.021, 255, 255, 255, 255);
      text(st.iconLegend.text, legendX + 0.014, helpY + 0.049, 16, false, 'E2CDAA');
      legendX += 0.014 + g.measureText(st.iconLegend.text).width / W + 0.014;
    }
    for (const i of st.marks) {
      mark(i, legendX + 0.005, helpY + 0.061, 0.012);
      text(D.marks[i].name, legendX + 0.013, helpY + 0.049, 16, false, 'E2CDAA');
      legendX += 0.013 + g.measureText(D.marks[i].name).width / W + 0.014;
    }
    drawToast(now);
  }

  function drawToast(now) {
    if (!st.toast || now > st.toast.until) return;
    const y = st.toastPosition ? 0.055 : 0.945, x = narrow ? (st.position ? 0.185 : 0.815) : 0.5;
    sprite(ART.hud_menu_5a, x, y, 0.30, 0.040, 55, 27, 21, 255);
    sprite(ART.menu_header_1a, x, y, 0.30, 0.040, 187, 146, 96, 235);
    text(st.toast.msg, x, y - 0.011, 20, false, st.toast.col, true, 0.28);
  }

  // ---- input (mirrors ui_tick) -------------------------------------------
  const inactive = it => !it || it.disabled || (it.kind === 'action' && !it.fn);
  const isScroller = it => !inactive(it) && (it.kind === 'adjust' || it.kind === 'int' || it.kind === 'toggleOpt' ||
                            (it.kind === 'opt' && !(it.counter && it.opts.length === 0)));

  function enterPage(page, from) {
    st.paths.push(from && !from.loose ? rowPath(from) : null);
    st.saved.push(st.cursor); st.stack.push(page);
    st.cursor = st.remembered.get(page) || 0; st.hotY = -1;
  }
  function leavePage() {
    const page = st.stack[st.stack.length - 1];
    if (st.stack.length === 1) return;       // the preview stays open: Main is as far back as it goes
    st.remembered.set(page, st.cursor);
    st.stack.pop(); st.paths.pop(); st.cursor = st.saved.pop() || 0; st.hotY = -1;
    if (page.leave) page.leave();
  }

  // A page that is open already, further down: closes what is on top of it.
  function backTo(page) {
    const at = st.stack.lastIndexOf(page);
    while (at >= 0 && st.stack.length > at + 1) leavePage();
    return at >= 0;
  }

  // R3 on a favorite, a hotkey or a search result: its page with that row selected. Back leads to where it was pressed.
  function goTo(page, path, row) {
    const before = path.split(' > ').slice(0, -1).join(' > ');
    if (backTo(page)) st.paths[st.paths.length - 1] = before;
    else { st.paths.push(before); st.saved.push(st.cursor); st.stack.push(page); }
    st.cursor = row; st.hotY = -1;
  }

  // Toasts of a favorite name the page it is from: "God Mode (Horse)".
  function told(it) {
    const parts = it.path ? it.path.split(' > ') : [];
    return parts.length > 1 ? `${it.label} (${parts[parts.length - 2]})` : it.label;
  }
  function notifySwitch(name, on) { api.notify(`${name}: ${on ? 'ENABLED' : 'DISABLED'}`, on ? 'E8C77B' : 'E2AA95'); }

  // Every page of a list keeps the row the cursor was on; one that was not seen yet starts at the top.
  function listRow(row) {
    const { obj, key, first } = st.pager, id = `${key}:${obj[key]}`;
    if (!st.listRows.has(obj)) st.listRows.set(obj, new Map());
    const rows = st.listRows.get(obj);
    if (row === undefined) return first + (rows.get(id) || 0);
    if (row >= first) rows.set(id, row - first);
    return row;
  }
  function turnPage(by, pressed) {         // from the last page on to the first one, but not while held
    const { obj, key, count } = st.pager;
    let n = obj[key] + by;
    if (n < 1 || n > count) {
      if (!pressed) return;
      n = n < 1 ? count : 1;
    }
    obj[key] = n;
    st.cursor = listRow(); st.hotY = -1; st.scrollPage = null;
  }

  function apply(ev, now) {
    if (ev.L1 || ev.R1) { if (st.pager) turnPage(ev.R1 ? 1 : -1, !ev.multiplier); return; }
    if (ev.L3) { if (st.search) st.search(); return; }
    const { up, down, left, right, accept, cancel, R3, multiplier = 1 } = ev;
    const n = st.items.length;
    if (cancel) { leavePage(); return; }
    if (n > 0) {
      if (st.cursor >= n) st.cursor = n - 1;
      if (up) st.cursor = (st.cursor + n - up % n) % n;
      if (down) st.cursor = (st.cursor + down) % n;
    } else st.cursor = 0;

    const it = st.items[st.cursor];
    if ((left || right) && it && !inactive(it)) {
      const sign = right ? 1 : -1;
      if (it.change) it.change(sign * multiplier);
      else if (it.kind === 'adjust' && it.fn) {
        const delta = it.step * sign;
        if (it.fn(delta) !== false) it.value += delta;
      } else if (it.kind === 'int') {
        let amount = 1;
        if (it.step > 0 && (it.hi - it.lo) / it.step > 40) amount *= multiplier;
        it.obj[it.key] = Math.max(it.lo, Math.min(it.hi, it.obj[it.key] + sign * it.step * amount));
      } else if (it.kind === 'toggleOpt' && it.opts.length > 0) {
        it.obj2[it.key2] = Math.max(0, Math.min(it.opts.length - 1, (it.obj2[it.key2] | 0) + sign));   // stops at the ends
      } else if (it.kind === 'opt' && it.opts.length > 0) {
        const m = it.opts.length;
        if (!(it.obj[it.key] >= 0 && it.obj[it.key] < m)) it.obj[it.key] = 0;
        const amount = m > 40 ? multiplier : 1;
        it.obj[it.key] = (((it.obj[it.key] + sign * amount) % m) + m) % m;
        if (it.onChange) it.onChange();
      }
    }
    if (R3) { if (it && it.path) st.shortcuts.go(it); else if (it && it.show) it.show(); return; }
    for (const b of ['remove', 'rename']) if (ev[b]) holds[b] = { since: now, row: st.cursor, page: currentPage(), just: true, done: false };
    if (accept && it && !inactive(it)) pressRow(it);
  }

  // Square and Triangle: a tap does what the row offers, holding them makes it a favorite or gives it a
  // hotkey. A tap waits until the button is let go of only if holding it means something else.
  const HOLD = 500, HOLD_SHOW = 100, holds = {};
  let holdProgress = 0;
  const currentPage = () => st.stack[st.stack.length - 1];
  function tapOf(it, b) {
    if (b === 'remove' && it.edit) return it.edit;
    if (inactive(it)) return null;
    if (b === 'rename') return it.rename;
    return it.remove ? (typeof it.remove === 'function' ? it.remove : () => api.notify(`${it.label}: removed`)) : it.square;
  }
  function holdOf(it, b) {
    if (!st.shortcuts) return null;
    if (b === 'remove' && it.list) return () => st.shortcuts.mark(it);
    const list = b === 'remove' ? 'favorite' : 'hotkey', path = rowPath(it);
    return path && st.shortcuts.allowed(it, list) ? () => st.shortcuts.press(list, it, path) : null;
  }
  function holdButtons(now) {
    holdProgress = 0;
    for (const b of ['remove', 'rename']) {
      const h = holds[b], it = st.items[st.cursor];
      if (!h || h.done) continue;
      const down = [held.key, held.pad, held.touch].some(x => x.has(b));
      if (!it || h.row !== st.cursor || h.page !== currentPage() || st.capture || st.wait) { h.done = true; continue; }
      const tap = tapOf(it, b), hold = holdOf(it, b);
      if (!down || (h.just && !hold)) { h.done = true; if (tap) tap(); continue; }
      h.just = false;
      if (!hold) continue;
      holdProgress = Math.max(0, (now - h.since - HOLD_SHOW) / (HOLD - HOLD_SHOW));
      if (now - h.since >= HOLD) { holdProgress = 0; h.done = true; hold(); }
    }
  }
  const isValue = it => ['adjust', 'int', 'opt'].includes(it.kind);
  const xWorks = it => isValue(it) ? !!(it.apply || it.useValue) : it.kind !== 'action' || !!it.fn;   // not on plain text

  function pressRow(it) {                   // what X does on a row
    if (it.kind === 'toggleOpt') {
      if (it.apply) it.apply();
      else { it.obj[it.key] = it.obj[it.key] ? 0 : 1; notifySwitch(told(it), it.obj[it.key]); }
    } else if (it.kind === 'toggle') {
      if (it.apply) it.apply();
      else notifySwitch(told(it), it.flip());
    } else if (it.kind === 'action') {
      api.notify(told(it));
      it.fn();
    } else if (it.kind === 'hotkey') {
      it.fn();
    } else if (it.kind === 'submenu') {
      enterPage(it.page, it);
    } else if (isValue(it) && xWorks(it)) {
      if (it.kind === 'opt' && !(it.obj[it.key] >= 0 && it.obj[it.key] < it.opts.length)) it.obj[it.key] = 0;
      if (it.useValue) it.useValue();
      else {                      // apply rows confirm with X; the C fn usually toasts its result
        if (it.kind === 'opt' && !it.xText) api.notify(`${told(it)}: ${it.opts[it.obj[it.key]]}`);
        if (typeof it.apply === 'function') it.apply();
      }
    }
  }

  // Held buttons from keyboard, gamepad and the on-screen pad (pad.js), with auto repeat for the D-Pad.
  const held = { key: new Set(), pad: new Set(), touch: new Set() };
  const presses = [];   // presses since the last frame, in order, even if already released
  const latch = b => presses.push(b);
  const repeatState = {};
  const queue = [];
  const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down',
                   a: 'left', d: 'right', Enter: 'accept', ' ': 'accept', x: 'accept', Backspace: 'cancel',
                   Escape: 'cancel', o: 'cancel', q: 'remove', Delete: 'remove', r: 'rename', F2: 'rename',
                   PageUp: 'L1', PageDown: 'R1', Home: 'L2', End: 'R2', f: 'L3', g: 'R3', t: 'Touchpad' };
  window.addEventListener('keydown', e => {
    const k = KEYMAP[e.key] || KEYMAP[e.key.toLowerCase()];
    if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (!e.repeat) { held.key.add(k); latch(k); }
  });
  window.addEventListener('keyup', e => { const k = KEYMAP[e.key] || KEYMAP[e.key.toLowerCase()]; if (k) held.key.delete(k); });
  window.addEventListener('blur', () => held.key.clear());
  api.press = (b, down) => { if (down) { held.touch.add(b); latch(b); } else held.touch.delete(b); };
  api.locked = new Set();                  // on-screen buttons that stay pressed after a double click

  // Both sticks as x and y from -1 (left, up) to 1. The way they are pushed only counts once they stayed
  // there for a moment, as in stick_ways() of src/shortcuts.c. mute: used for a hotkey and not back yet.
  const touchSticks = [[0, 0], [0, 0]];
  const sticks = ['LS-', 'RS-'].map(name => ({ name, x: 0, y: 0, way: -1, next: -1, since: 0, fresh: false, mute: false }));
  api.stick = (k, x, y) => { touchSticks[k] = [x, y]; };
  function pollSticks(now, pads) {
    sticks.forEach((s, k) => {
      [s.x, s.y] = touchSticks[k];
      for (const p of pads) {
        const x = p.axes[2 * k] || 0, y = p.axes[2 * k + 1] || 0;
        if (Math.hypot(x, y) > Math.hypot(s.x, s.y)) { s.x = x; s.y = y; }
      }
      const was = s.way;
      let next = -1, best = 0;
      if (Math.hypot(s.x, s.y) >= (s.way < 0 ? 0.7 : 0.5))
        for (let i = 0; i < 8; i++) {
          const angle = i * Math.PI / 4, fits = (s.x * Math.sin(angle) - s.y * Math.cos(angle)) * (i === s.way ? 1.1 : 1);
          if (fits > best) { best = fits; next = i; }
        }
      if (next !== s.next) { s.next = next; s.since = now; }
      if (next < 0 || now - s.since >= 90) s.way = next;
      s.fresh = s.way >= 0 && s.way !== was;
      if (s.way < 0) s.mute = false;
    });
  }

  function pollPad(now) {
    held.pad.clear();
    const pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
    pollSticks(now, pads);
    const { way, mute } = sticks[0];       // here the left stick moves through the menu too, but not at a slant
    if (way >= 0 && way % 2 === 0 && !mute && !st.capture) held.pad.add(['up', 'right', 'down', 'left'][way / 2]);
    for (const p of pads) {
      const b = i => p.buttons[i] && p.buttons[i].pressed;
      if (b(12)) held.pad.add('up');
      if (b(13)) held.pad.add('down');
      if (b(14)) held.pad.add('left');
      if (b(15)) held.pad.add('right');
      if (b(0)) held.pad.add('accept');
      if (b(1)) held.pad.add('cancel');
      if (b(2)) held.pad.add('remove');
      if (b(3)) held.pad.add('rename');
      for (const [i, id] of EXTRA) if (b(i)) held.pad.add(id);
    }
  }

  const DIRS = ['up', 'down', 'left', 'right'];
  // L1 and R1 turn pages, L3 searches, R3 shows a row in the menu, the rest only matters while a hotkey is set (the browser's numbers for them); the names of the others.
  const EXTRA = [[4, 'L1'], [5, 'R1'], [6, 'L2'], [7, 'R2'], [10, 'L3'], [11, 'R3'], [17, 'Touchpad']];
  const NAMES = { up: 'Up', down: 'Down', left: 'Left', right: 'Right', accept: 'Cross', cancel: 'Circle', remove: 'Square', rename: 'Triangle' };
  const anyHeld = () => held.key.size + held.pad.size + held.touch.size > 0;
  // Returns this frame's events in order: fresh presses first, then D-Pad auto repeat.
  function collect(now) {
    const on = new Set([...held.key, ...held.pad, ...held.touch]);
    const fresh = presses.splice(0), events = [];
    const rs = b => repeatState[b] || (repeatState[b] = { down: false, since: 0, next: 0 });
    for (const b of fresh) {
      const r = rs(b); r.down = true; r.since = now; r.next = now + 380;
      events.push({ [b]: 1 });
    }
    for (const b of [...DIRS, 'accept', 'cancel', 'remove', 'rename', ...EXTRA.map(x => x[1])]) {
      const r = rs(b);
      if (!on.has(b)) { r.down = false; continue; }
      if (fresh.includes(b)) continue;
      if (!r.down) { r.down = true; r.since = now; r.next = now + 380; events.push({ [b]: 1 }); continue; }  // gamepad
      if ((DIRS.includes(b) || b === 'L1' || b === 'R1') && now >= r.next) {
        r.next = now + (DIRS.includes(b) ? 70 : 120);
        const t = now - r.since;        // long lists speed up while held, like ui_repeat_multiplier
        events.push({ [b]: 1, multiplier: t > 3000 ? 20 : t > 1500 ? 5 : 1 });
      }
    }
    return events;
  }

  // ---- mouse -------------------------------------------------------------
  function rowAt(e) {
    if (!hit) return null;
    const x = (e.clientX - OX) / W, y = e.clientY / H;
    if (x < hit.left || x > hit.right) return null;
    const row = Math.floor((y - hit.top) / hit.rowH);
    if (row < 0 || row >= hit.visible) return null;
    return { index: hit.first + row, x };
  }
  cv.addEventListener('wheel', e => { e.preventDefault(); queue.push(e.deltaY > 0 ? { down: 1 } : { up: 1 }); }, { passive: false });
  cv.addEventListener('contextmenu', e => { e.preventDefault(); queue.push({ cancel: 1 }); });
  cv.addEventListener('click', e => {
    const r = rowAt(e);
    if (!r) return;
    const it = st.items[r.index];
    if (r.index !== st.cursor) { st.cursor = r.index; if (!isScroller(it)) return; }
    if (it.kind === 'toggleOpt' && !inactive(it)) {
      // arrows sit left of the star: textR-0.044 / -0.028, star at -0.004
      if (r.x > hit.arrows + 0.016) queue.push({ accept: 1 });
      else if (r.x > hit.arrows - 0.022) queue.push(r.x > hit.arrows - 0.004 ? { right: 1 } : { left: 1 });
      else if (r.index === st.cursor) queue.push({ accept: 1 });
    } else if (isScroller(it) && r.x > hit.arrows) queue.push(r.x > hit.arrows + 0.016 ? { right: 1 } : { left: 1 });
    else if (r.index === st.cursor) queue.push({ accept: 1 });
  });

  // ---- main loop ---------------------------------------------------------
  function build() {
    if (st.back) { st.back = false; leavePage(); }
    if (st.open) { const page = st.open; st.open = null; if (!backTo(page)) enterPage(page); }
    st.loose = false;
    st.items = []; st.title = 'ColtMenu'; st.subtitle = ''; st.marks = []; st.iconLegend = null; st.pager = null; st.noStars = false;
    const page = st.stack[st.stack.length - 1];
    if (page) page();
    if (st.cursor >= st.items.length) st.cursor = Math.max(0, st.items.length - 1);   // rows went away
    const look = st.items[st.cursor] && st.items[st.cursor].look;
    if (look) st.marks = [...new Set([...look, ...st.marks])].sort();
    if (st.pager) listRow(st.cursor);
  }
  let capturing = null;
  function frame(now) {
    pollPad(now);
    let events = [...collect(now), ...queue.splice(0)];
    build();
    if (st.capture || st.wait) {           // the buttons of a hotkey are being set: the menu does not react to them
      if (st.capture && st.capture !== capturing) {   // just started: what is held on the screen counts
        for (const b of api.locked) events.push({ [b]: 1 });
        for (const s of sticks) s.fresh = s.way >= 0;
      }
      capturing = st.capture;
      for (const s of sticks) s.mute = s.way >= 0;
      if (st.capture) for (const ev of events)
        for (const b in ev) if (st.capture && b !== 'multiplier') st.capture(NAMES[b] || b);
      for (const s of sticks) if (st.capture && s.fresh) st.capture(s.name + WAYS[s.way]);
      if (!st.capture) {                   // done: nothing stays pressed
        for (const b of api.locked) held.touch.delete(b);
        api.locked.clear();
      }
      if (!anyHeld()) st.wait = false;
      events = [];
      build();
    }
    for (const e of events) {
      apply(e, now);
      build();                  // a pushed or popped page is built right away
    }
    holdButtons(now);
    st.anim += (1 - st.anim) * 0.25;
    draw(now);
    requestAnimationFrame(frame);
  }

  api.start = async root => {
    st.stack = [root];
    if (D.titleFont) {
      try {
        const face = new FontFace('ColtTitle', `local("Chinese Rocks Rg"), local("Chinese Rocks"), url(${D.titleFont})`);
        document.fonts.add(await face.load());
        TITLE = 'ColtTitle, Georgia, serif'; titleFont = true;
      } catch (e) { /* Georgia small caps stand-in */ }
    }
    resize();
    requestAnimationFrame(frame);
  };
  api.state = st;
  return api;
})();
