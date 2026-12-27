// ColtMenu interactive preview: an immediate-mode copy of src/ui.c running in the browser.
// Pages (menu.js) call the same item functions as the C pages; every frame the current page is
// rebuilt, input is applied to it and it is drawn with the layout and tints of ui_draw().
'use strict';

const D = window.COLT_DATA;
const UI = (() => {
  // ---- state -------------------------------------------------------------
  const st = {
    stack: [], saved: [], remembered: new Map(), cursor: 0,
    items: [], title: 'ColtMenu', subtitle: '', marks: [], iconLegend: null, anim: 0, hotY: -1, hotFirst: -1,
    first: 0, scrollPage: null, toast: null, open: null, back: false, position: 0 /* 0 right, 1 left */, toastPosition: 0,
  };

  // ---- item builders (mirror ui.h) ---------------------------------------
  const push = it => { st.items.push(it); return it; };
  const last = () => st.items[st.items.length - 1];
  const api = {
    title(s) { st.title = s; },
    subtitle(s) { st.subtitle = s || ''; },
    marks(list) { st.marks = list; },         // arrow colors the footer explains, indexes into D.marks
    cursorRow: () => st.cursor - st.items.length,   // from the next row on: 0 = that row
    toggle(label, obj, key) { push({ kind: 'toggle', label, get: () => !!obj[key], flip: () => { obj[key] = obj[key] ? 0 : 1; return obj[key]; } }); },
    check(label, checked, fn) { push({ kind: 'toggle', label, get: () => checked, apply: fn }); },
    submenu(label, page) { push({ kind: 'submenu', label, page }); },
    action(label, fn, enabled = true) { push({ kind: 'action', label, fn: fn || (() => {}), disabled: !enabled }); },
    text(label) { push({ kind: 'action', label, fn: null }); },
    int(label, obj, key, lo, hi, step = 1) { push({ kind: 'int', label, obj, key, lo, hi, step }); },
    toggleOpt(label, obj, key, obj2, key2, opts) { push({ kind: 'toggleOpt', label, obj, key, obj2, key2, opts }); },
    opt(label, obj, key, opts, o = {}) { push({ kind: 'opt', label, obj, key, opts, counter: !!o.counter, apply: o.apply || null }); },
    adjust(label, value, step, fn, intDisplay = false, apply = null) { push({ kind: 'adjust', label, value, step, fn, intDisplay, apply }); },
    info(text) { const it = last(); if (it) it.info = text; },   // footer line while the row is selected
    open(page) { st.open = page; }, back() { st.back = true; },  // both from the next frame on
    separator() { const it = last(); if (it) it.separator = true; },
    icon(dict, tex) { const it = last(); if (it) it.icon = img(`textures/${dict}/${tex}.png`); },
    iconLegend(text) { const it = last(); if (it && it.icon) st.iconLegend = { icon: it.icon, text }; },   // footer
    setRemove(fn) { const it = last(); if (it) it.remove = fn; },
    setRename(fn) { const it = last(); if (it) it.rename = fn; },
    notify(msg, col = 'E8D9B8') { st.toast = { msg, col, until: performance.now() + 2500 }; },
    cursor: () => st.cursor,
    setPosition(p) { st.position = p; }, setToastPosition(p) { st.toastPosition = p; },
  };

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
    if (narrow) { H = Math.min(H, vh - 175); W = H * 16 / 9; }   // keep the menu above the on-screen pad
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    document.body.classList.toggle('narrow', narrow);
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

  const L = { MW: 0.300, brandY: 0.111, brandH: 0.082, bannerY: 0.176, bannerH: 0.034, rowH: 0.041,
              helpGap: 0.003, helpH: 0.054, bodyTopPad: 0.040, bodyBottomPad: 0.035, bottomY: 0.950 };
  let hit = null;   // row geometry of the last frame, for the mouse

  function draw(now) {
    g.clearRect(0, 0, cv.width, cv.height);
    layoutOffset();
    const MX = st.position ? 0.185 : 0.815, { MW, brandY, brandH, bannerY, bannerH, rowH } = L;
    const bodyTop = bannerY + bannerH * 0.5, firstRowY = bodyTop + L.bodyTopPad + rowH * 0.5;
    const dx = (1 - st.anim) * (st.position ? -0.10 : 0.10), mx = MX + dx;
    const textL = mx - MW * 0.5 + 0.014, textR = mx + MW * 0.5 - 0.018;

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
    const n = st.items.length;
    if (n > 0) text(`${st.cursor + 1} / ${n}`, mx + 0.102, bannerY - 0.009, 18, false, 'D6BA8E');
    if (n <= 0) { drawToast(now); hit = null; return; }

    const hasIcons = st.items.some(i => ready(i.icon));
    const labelX = textL + (hasIcons ? 0.022 : 0);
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
    const bodyH = L.bodyTopPad + visible * rowH + L.bodyBottomPad, bodyY = bodyTop + bodyH * 0.5;
    sprite(ART.hud_menu_5a, mx, bodyY, MW, bodyH, 37, 25, 20, 245);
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
      if (ready(it.icon)) sprite(it.icon, textL + 0.008, cy, 0.016, 0.028, 255, 255, 255, 255);
      let label = it.label, scroller = false;
      if (it.kind === 'adjust') { label = it.intDisplay ? `${it.label}:  [ ${Math.round(it.value)} ]` : `${it.label}: [ ${it.value.toFixed(2)} ]`; scroller = true; }
      else if (it.kind === 'int') { label = `${it.label}:  [ ${it.obj[it.key]} ]`; scroller = true; }
      else if (it.kind === 'opt') {
        const idx = it.obj[it.key], v = it.opts[idx] ?? '';
        if (it.counter && it.opts.length === 0) label = `${it.label}: [NONE]`;
        else { label = it.counter ? `${it.label}: [${idx + 1}/${it.opts.length}] [ ${v} ]` : `${it.label}:  [ ${v} ]`; scroller = true; }
      }
      else if (it.kind === 'toggleOpt') label = `${it.label}:  [ ${it.opts[it.obj2[it.key2] | 0] ?? ''} ]`;
      const room = (it.kind === 'toggleOpt' ? textR - 0.052 : scroller ? textR - 0.03 : it.kind === 'action' ? textR + 0.01 : textR - 0.015) - labelX;
      text(label, labelX, ty, 22, false, hex, false, room);
      if (it.kind === 'toggle') {
        const on = it.get();
        sprite(on ? ART.star : ART.star_outline, textR - 0.004, cy, 0.014, 0.025, on ? 240 : 166, on ? 190 : 161, on ? 86 : 156, 255);
      } else if (it.kind === 'toggleOpt') {
        const on = !!it.obj[it.key];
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
    const renamable = sel && sel.rename && !inactive(sel);
    const hint = renamable ? (sel.remove ? 'Square: delete    Triangle: rename' : 'Triangle: rename')
                           : scroller ? 'D-Pad Left / Right: change' : 'D-Pad Up / Down: navigate';
    text(hint, textL, helpY + 0.003, 16, false, 'E2CDAA');
    let keys = inactive(sel) ? 'O: back' : sel.kind === 'toggleOpt' ? 'X: on / off    O: back' : scroller ? (sel.apply ? 'X: apply    O: back' : 'X: next value    O: back') : 'X: select    O: back';
    if (sel.remove && !inactive(sel) && !renamable) keys += '    Square: remove';
    text(keys, textL, helpY + 0.026, 16, false, 'E2CDAA');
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

  function enterPage(page) {
    st.saved.push(st.cursor); st.stack.push(page);
    st.cursor = st.remembered.get(page) || 0; st.hotY = -1;
  }
  function leavePage() {
    const page = st.stack[st.stack.length - 1];
    if (st.stack.length === 1) return;       // the preview stays open: Main is as far back as it goes
    st.remembered.set(page, st.cursor);
    st.stack.pop(); st.cursor = st.saved.pop() || 0; st.hotY = -1;
    if (page.leave) page.leave();
  }

  function apply(ev) {
    const { up, down, left, right, accept, cancel, remove, rename, multiplier = 1 } = ev;
    const n = st.items.length;
    if (cancel) { leavePage(); return; }
    if (n > 0) {
      if (st.cursor >= n) st.cursor = n - 1;
      if (up) st.cursor = (st.cursor + n - up % n) % n;
      if (down) st.cursor = (st.cursor + down) % n;
    } else st.cursor = 0;

    const it = st.items[st.cursor];
    if ((left || right) && it) {
      const sign = right ? 1 : -1;
      if (it.kind === 'adjust' && it.fn) {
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
    if (remove && it && it.remove && !inactive(it)) {
      if (typeof it.remove === 'function') it.remove(); else api.notify(`${it.label}: removed`);
    }
    if (rename && it && it.rename && !inactive(it)) it.rename();
    if (accept && it && !inactive(it)) {
      if (it.kind === 'toggleOpt') {
        it.obj[it.key] = it.obj[it.key] ? 0 : 1;
        api.notify(`${it.label}: ${it.obj[it.key] ? 'ENABLED' : 'DISABLED'}`, it.obj[it.key] ? 'E8C77B' : 'E2AA95');
      } else if (it.kind === 'toggle') {
        if (it.apply) it.apply();
        else { const on = it.flip(); api.notify(`${it.label}: ${on ? 'ENABLED' : 'DISABLED'}`, on ? 'E8C77B' : 'E2AA95'); }
      } else if (it.kind === 'action') {
        api.notify(it.label);
        it.fn();
      } else if (it.kind === 'submenu') {
        enterPage(it.page);
      } else if (it.kind === 'adjust') {
        if (it.apply) it.apply();
        else if (!it.intDisplay && it.fn && it.fn(it.step) !== false) it.value += it.step;
      } else if (it.kind === 'int') {
        it.obj[it.key] += it.step; if (it.obj[it.key] > it.hi) it.obj[it.key] = it.lo;
      } else if (it.kind === 'opt' && it.opts.length > 0) {
        if (!(it.obj[it.key] >= 0 && it.obj[it.key] < it.opts.length)) it.obj[it.key] = 0;
        if (it.apply) {             // apply rows confirm with X; the C fn usually toasts its result
          api.notify(`${it.label}: ${it.opts[it.obj[it.key]]}`);
          if (typeof it.apply === 'function') it.apply();
        } else it.obj[it.key] = (it.obj[it.key] + 1) % it.opts.length;
      }
    }
  }

  // Held buttons from keyboard, gamepad and the on-screen pad, with auto repeat for the D-Pad.
  const held = { key: new Set(), pad: new Set(), touch: new Set() };
  const presses = [];   // presses since the last frame, in order, even if already released
  const latch = b => presses.push(b);
  const repeatState = {};
  const queue = [];
  const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down',
                   a: 'left', d: 'right', Enter: 'accept', ' ': 'accept', x: 'accept', Backspace: 'cancel',
                   Escape: 'cancel', o: 'cancel', q: 'remove', Delete: 'remove', r: 'rename', F2: 'rename' };
  window.addEventListener('keydown', e => {
    const k = KEYMAP[e.key] || KEYMAP[e.key.toLowerCase()];
    if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (!e.repeat) { held.key.add(k); latch(k); }
  });
  window.addEventListener('keyup', e => { const k = KEYMAP[e.key] || KEYMAP[e.key.toLowerCase()]; if (k) held.key.delete(k); });
  window.addEventListener('blur', () => held.key.clear());
  api.press = (b, down) => { if (down) { held.touch.add(b); latch(b); } else held.touch.delete(b); };

  function pollPad() {
    held.pad.clear();
    for (const p of (navigator.getGamepads ? navigator.getGamepads() : [])) {
      if (!p) continue;
      const b = i => p.buttons[i] && p.buttons[i].pressed;
      if (b(12) || p.axes[1] < -0.6) held.pad.add('up');
      if (b(13) || p.axes[1] > 0.6) held.pad.add('down');
      if (b(14) || p.axes[0] < -0.6) held.pad.add('left');
      if (b(15) || p.axes[0] > 0.6) held.pad.add('right');
      if (b(0)) held.pad.add('accept');
      if (b(1)) held.pad.add('cancel');
      if (b(2)) held.pad.add('remove');
      if (b(3)) held.pad.add('rename');
    }
  }

  const DIRS = ['up', 'down', 'left', 'right'];
  // Returns this frame's events in order: fresh presses first, then D-Pad auto repeat.
  function collect(now) {
    const on = new Set([...held.key, ...held.pad, ...held.touch]);
    const fresh = presses.splice(0), events = [];
    const rs = b => repeatState[b] || (repeatState[b] = { down: false, since: 0, next: 0 });
    for (const b of fresh) {
      const r = rs(b); r.down = true; r.since = now; r.next = now + 380;
      events.push({ [b]: 1 });
    }
    for (const b of [...DIRS, 'accept', 'cancel', 'remove', 'rename']) {
      const r = rs(b);
      if (!on.has(b)) { r.down = false; continue; }
      if (fresh.includes(b)) continue;
      if (!r.down) { r.down = true; r.since = now; r.next = now + 380; events.push({ [b]: 1 }); continue; }  // gamepad
      if (DIRS.includes(b) && now >= r.next) {
        r.next = now + 70;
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
    if (st.open) { const page = st.open; st.open = null; enterPage(page); }
    st.items = []; st.title = 'ColtMenu'; st.subtitle = ''; st.marks = []; st.iconLegend = null;
    const page = st.stack[st.stack.length - 1];
    if (page) page();
    if (st.cursor >= st.items.length) st.cursor = Math.max(0, st.items.length - 1);   // rows went away
  }
  function frame(now) {
    pollPad();
    const events = [...collect(now), ...queue.splice(0)];
    build();
    for (const e of events) {
      apply(e);
      build();                  // a pushed or popped page is built right away
    }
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
