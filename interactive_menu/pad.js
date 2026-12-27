// The controller on the screen: every button a hotkey can have, and two sticks that are dragged.
'use strict';

(() => {
  const DOUBLE = 300;                      // ms between the two presses of a double click
  const buttons = [...document.querySelectorAll('#pad button')], sticks = [...document.querySelectorAll('#pad .stick')];
  const stay = document.getElementById('stay');

  // A double click keeps the button pressed, the next click lets go of it. Three and more quick ones
  // are just presses, like when someone hurries through a list.
  for (const b of buttons) {
    const name = b.dataset.b;
    let last = -DOUBLE, row = 0, keep = false;
    b.addEventListener('pointerdown', e => {
      if (e.button) return;
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      const now = performance.now(), quick = now - last < DOUBLE, locked = UI.locked.delete(name);
      row = quick ? row + 1 : 1;
      last = now;
      keep = row === 2;
      b.classList.add('on');
      if (!locked || quick) UI.press(name, true);
    });
    const up = () => {
      if (!b.classList.contains('on')) return;
      b.classList.remove('on');
      if (keep) UI.locked.add(name);
      else UI.press(name, false);
    };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
  }

  function put(stick, x, y) {              // -1 (left, up) to 1
    const far = Math.hypot(x, y);
    if (far > 1) { x /= far; y /= far; }
    stick.firstElementChild.style.transform = `translate(${x * 52}%, ${y * 52}%)`;
    stick.classList.toggle('on', far >= 0.7);
    UI.stick(+stick.dataset.stick, x, y);
    return far;
  }
  for (const stick of sticks) {
    let pointer = null, far = 0;
    const move = e => {
      if (e.pointerId !== pointer) return;
      const box = stick.getBoundingClientRect(), half = box.width / 2;
      far = put(stick, (e.clientX - box.left - half) / (half * 0.8), (e.clientY - box.top - half) / (half * 0.8));
    };
    const up = e => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      if (!stay.checked || far < 0.35) put(stick, 0, 0);
    };
    stick.addEventListener('pointerdown', e => {
      if (e.button || pointer !== null) return;
      e.preventDefault();
      stick.setPointerCapture(e.pointerId);
      pointer = e.pointerId;
      move(e);
    });
    stick.addEventListener('pointermove', move);
    stick.addEventListener('pointerup', up);
    stick.addEventListener('pointercancel', up);
  }
  stay.addEventListener('change', () => {
    if (!stay.checked) for (const stick of sticks) put(stick, 0, 0);
    stay.blur();                           // else the space bar would switch it too
  });
  document.getElementById('pad').addEventListener('contextmenu', e => e.preventDefault());

  (function show() {                       // the menu lets go of them once a hotkey is set
    for (const b of buttons) b.classList.toggle('held', UI.locked.has(b.dataset.b));
    requestAnimationFrame(show);
  })();
})();
