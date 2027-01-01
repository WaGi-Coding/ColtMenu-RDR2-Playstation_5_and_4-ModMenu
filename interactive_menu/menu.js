// Hand-written parts of the preview. Most pages come from pages.js, which build.py generates
// from the ui_* calls in src/*.c. This file only covers what cannot be read from the C code:
//   override('page', fn)  pages that build rows in loops or from run-time data
//   wrap('family', fn)    page families such as teleport_category("Towns", DEST_TOWNS)
//   OPTIONS               option lists the game fills at run time
//   ACTIONS               nicer toasts / pretend effects for some actions (default: the label)
// Actions never do anything real; they only change the preview's own pretend state.
'use strict';

const V = Object.assign({}, window.COLT_DEFAULTS);   // C variables, by name (statics as file:name)
const OVERRIDES = {}, WRAPS = {}, PAGE_CACHE = {};
const override = (name, fn) => { OVERRIDES[name] = fn; };
const wrap = (name, fn) => { WRAPS[name] = fn; };
const W = (name, ...args) => (WRAPS[name] || ((t) => { UI.title(String(t || name)); }))(...args);
const A = name => ACTIONS[name];
const O = name => (OPTIONS[name] ? OPTIONS[name]() : []);
function P(name) {
  if (!PAGE_CACHE[name]) {
    PAGE_CACHE[name] = OVERRIDES[name] || window.COLT_PAGES[name] ||
      (() => { UI.title(name); UI.action('(not in the preview)', null, false); });
  }
  return PAGE_CACHE[name];
}
const toast = UI.notify;
const { page } = UI;

// Pretend state for the hand-written pages.
const S = {
  honorNow: 0, honorValue: 0,
  // what the player wears: the choice of every row (0 = Off) and what it was before the changes
  worn: Object.fromEntries(['outfits', 'beards'].map(k => [k, D[k].map(c => {
    const on = ['Hats', 'Hair', 'Coats', 'Shirts', 'Pants', 'Boots', 'Suspenders', 'Gunbelts', 'Satchels', 'Holster R', 'Mustache'].includes(c.label) ? 1 : 0;
    return { option: on, before: on };
  })])),
  // sets: { name, members: [{ e, value }] }; the draft is what the Create Set page shows until it is saved
  favorites: [], hotkeys: [], sets: [], draft: { members: [] }, editing: null, openAt: -1, recording: null, jump: -1, confirm: null,
  clock: { minutes: 12 * 60, at: 0 },   // game clock: minutes since 1 Jan 1899 00:00
  applyAll: 0, radius: 30, filter: D.inspectorFilters.map((_, i) => (i === 0 || i === 7) ? 1 : 0),
  selected: new Set(),
  invPage: D.inventory.map(() => 1), grade: D.inventory.map(c => c.items.map(() => 0)),
  owned: [], ownedPage: 1,
  pedGroup: 0, pedModel: D.pedGroups.map(() => 0),
  spawned: { ped: [], wagon: [], object: [] }, sel: { wagon: 0 }, spawnedAll: { ped: 0, object: 0 }, spawnedSort: { ped: 0, object: 0 }, spawnedPage: { ped: 1, object: 1 }, moved: { key: '', by: [] },
  objectPage: D.objectGroups.map(() => 1),
  hand: null, held: { turn: [0, 0, 0], move: [0, 0, 0] },   // the objects placed by hand; how the last new one was held
  speechPage: D.speech.map(() => 1), lastSpeech: null,
  saved: [], savedPage: 1, savedConfirm: null,
  outfits: [], outfitPage: 1,
  // the buttons that open the menu: `on` works, the rest is what the row shows
  menuKeys: { name: 'Open Menu', path: 'Open Menu', menu: true, slots: 2, buttons: ['R3', 'Right', null, null], on: ['R3', 'Right'] },
  keptShortcuts: null, unsaved: false,   // what Save Config wrote; changed since then
  // favorites of the long lists (LISTS): an entry with its list, or { list, id, name, from } for a name of one
  picks: [], keptPicks: [], pickPage: {},
  search: null, found: [],               // the last search, and the rows of the menu on the page of results
  gender: 0, shownGender: 0, genderOf: null,
  remote: { on: 0, port: 8080, pin: 4711, start: 0 },
  camera: { view: -1, target: 0, before: false, points: [], numbers: D.cameraViews.map(v => ({ distance: v.distance, height: v.height })) },
};
// A few things already in the satchel, so Manage Inventory has rows to adjust.
for (const [cat, i, count] of [[0, 0, 3], [1, 0, 5], [5, 0, 2], [8, 0, 10]])
  if (D.inventory[cat] && D.inventory[cat].items[i]) S.owned.push({ name: D.inventory[cat].items[i].label, count });
// Pretend peds around the player, so the Inspector list has something to pick from.
const NEARBY = [[6, 'Valentine Townsfolk'], [11, 'Lawman'], [17, 'Horse'], [23, 'Valentine Townsfolk'], [28, 'Dog']];

// ---- option lists filled at run time --------------------------------------
const OPTIONS = {
  s_train_names: () => D.trains,
  jump_names: () => Array.from({ length: 100 }, (_, i) => `${i + 1} m`),
};

const CAMERA = 'camera.c:', EFFECTS = 'camera_fx.c:';   // whose variables
function effectsOff() {
  for (const k of ['s_filter', 's_effect', 's_mood', 's_brightness', 's_format', 's_lines', 's_time']) V[EFFECTS + k] = 0;
  for (const k of ['s_filter_strength', 's_effect_strength', 's_mood_strength', 's_contrast']) V[EFFECTS + k] = 100;
}

// ---- actions ---------------------------------------------------------------
const ACTIONS = {
  clear_bounties: () => toast('Bounties cleared: $0.00'),
  wagon_action: () => toast('No wagon: drive or spawn one first'),
  money_add: () => toast(`Added ${D.money[V.g_cfg_money_idx] ?? ''}`),
  money_remove: () => toast(`Removed ${D.money[V.g_cfg_money_idx] ?? ''}`),
  online_weapons_give_all: () => {
    const count = D.onlineWeapons.flat().length;
    V.g_online_weapons = 1;
    toast(`${count} of ${count} Online weapons given`);
  },
  teleport_waypoint: () => toast('No waypoint set'),
  anim_stop_emote: () => toast('Emote stopped'),
  lens_reset: () => Object.assign(V, { 'camera.c:s_fov': 50, 'camera.c:s_roll': 0, 'camera.c:s_dof': 0, 'camera.c:s_shake': 0, 'camera.c:s_blur': 0 }),
  effects_off: () => { effectsOff(); toast('All filters and effects are off'); },
  everything_off: () => {
    effectsOff();
    ACTIONS.lens_reset();
    for (const k of ['s_free', 's_walk', 's_own_view', 's_own_distance_on', 's_shoulder_on', 's_own_fov_on', 's_free_pitch', 's_no_shake', 's_hide_hud', 's_free_no_hud']) V[CAMERA + k] = 0;
    S.camera.view = -1;
    S.camera.target = 0;
    toast('The camera is back to normal');
  },
  spawn_train: () => toast(`Spawned ${D.trains[V['train.c:s_choice']] ?? 'train'}`),
};

// ---- Settings: the UI / toast position apply to the preview right away ----
override('settings_page', () => {
  UI.title('Settings');
  UI.opt('UI Position', UI.state, 'position', ['Right', 'Left']);
  UI.opt('Toast Position', UI.state, 'toastPosition', ['Bottom', 'Top']);
  UI.submenu('Hotkeys', P('hotkeys_page')); UI.icon('Social_Club', 'disconnected_controller_icon');
  UI.submenu('Remote Menu', P('remote_menu_page')); UI.icon('blips', 'blip_ambient_telegraph');
  UI.separator();
  const copy = list => list.map(e => ({ ...makeEntry(e.path), slots: e.slots, buttons: [...e.buttons] }));
  const copyPicks = picks => picks.map(p => (p.path ? { ...makeEntry(p.path), list: p.list } : { ...p }));
  const copySets = sets => sets.map(s => ({ name: s.name, members: s.members.map(x => ({ e: makeEntry(x.e.path), value: x.value })) }));
  UI.action('Save Config', () => {
    S.keptShortcuts = [copy(S.favorites), copy(S.hotkeys)];
    S.keptSets = copySets(S.sets);
    S.keptPicks = copyPicks(S.picks);
    S.keptMenuKeys = [...S.menuKeys.on];
    S.unsaved = false;
    toast('Saved config');
  });
  UI.action('Load Config', () => {      // never saved: the lists stay
    if (S.keptShortcuts) {
      [S.favorites, S.hotkeys] = S.keptShortcuts.map(copy);
      S.sets = copySets(S.keptSets);
      S.picks = copyPicks(S.keptPicks);
      setMenuKeys(S.keptMenuKeys);
      S.unsaved = false;
    }
    toast('Loaded config');
  });
  UI.action('Delete Config', () => {
    if (S.keptShortcuts) S.unsaved = true;
    S.keptShortcuts = null;
    toast('Deleted config');
  });
});

// In the game a server for a phone starts here; there is none in the preview.
override('remote_menu_page', () => {
  const on = !!S.remote.on, locked = 'Switch the Remote Menu off to change it';
  UI.title('Remote Menu');
  UI.subtitle('This menu on your phone, tablet or PC');
  UI.check('Remote Menu', on, () => {
    S.remote.on = !on;
    toast(on ? 'Remote Menu: DISABLED' : `Remote Menu started on port ${S.remote.port}`, on ? 'E2AA95' : 'E8C77B');
  });
  UI.info('For any browser in the same network');
  UI.adjust('Port', S.remote.port, 1, d => { S.remote.port = Math.min(65535, Math.max(1024, S.remote.port + d)); }, true, () => {
    const typed = window.prompt('Port', S.remote.port);
    if (typed === null) toast('Port not changed');
    else if (!/^\d+$/.test(typed) || +typed < 1024 || +typed > 65535) toast('The port is a number from 1024 to 65535');
    else S.remote.port = +typed;
  });
  UI.xText('type it');
  UI.info(on ? locked : 'Any number from 1024 to 65535');
  UI.setDisabled(on);
  UI.action('New PIN', () => { S.remote.pin = 1000 + Math.floor(Math.random() * 9000); toast('New PIN'); }, !on);
  UI.info(on ? locked : 'Old QR codes and bookmarks stop working');
  UI.toggle('Start With The Game', S.remote, 'start');
  UI.info('Settings > Save Config keeps this, the port and the PIN');
  UI.separator();
  if (UI.looseRows() || !on) return;
  UI.text(`http://192.168.1.50:${S.remote.port}`);
  UI.info('In the game: its real address, and a QR code to scan');
  UI.text(`PIN ${S.remote.pin}, connected: 0`);
});

// ---- Player ------------------------------------------------------------------
override('honor_page', () => {
  const limit = D.honorLimit;
  const set = v => { S.honorNow = Math.max(-limit, Math.min(limit, v)); toast(`Honor set to ${S.honorNow}`); };
  UI.title('Honor');
  UI.int(`Honor (now ${S.honorNow})`, S, 'honorValue', -limit, limit, 5);
  UI.name('Honor');
  UI.onX('apply', () => set(S.honorValue));
  UI.action('Apply Honor', () => set(S.honorValue));
  UI.action('Honor Max', () => set(limit));
  UI.action('Honor Min', () => set(-limit));
  UI.action('Honor 0', () => set(0));
  UI.toggle('Lock Honor', S, 'honorLock');
});

// Left/Right puts a piece on right away; X undoes the row, Reset All everything (src/wardrobe.c).
function wardrobe(kind, title, what) {
  const rows = S.worn[kind], changed = rows.filter(r => r.option !== r.before).length;
  UI.title(title);
  if (UI.looseRows()) return;
  if (V['features.c:s_naked']) UI.subtitle('Turn off Naked first');
  else if (changed) UI.subtitle(`${changed} changed`);
  D[kind].forEach((c, i) => {
    const r = rows[i], names = ['Off', ...c.names], hidden = c.label === 'Satchels' && V['g_feat.no_satchel'];
    UI.opt(c.label, r, 'option', names, { apply: () => { r.option = r.before; } });
    UI.setRemove(() => { r.option = 0; });
    UI.xText('undo');
    UI.setDisabled(V['features.c:s_naked'] || hidden);
    if (hidden) UI.info('Hide Satchel is on');
    else if (!V['features.c:s_naked']) UI.info(r.option !== r.before ? `Before: ${names[r.before]}` : r.option ? 'You wear this' : 'You wear nothing here');
  });
  UI.separator();
  UI.action('Reset All', () => { rows.forEach(r => { r.option = r.before; }); toast(`${what} reset`); }, changed > 0);
  UI.info('Back to what you wore before the changes');
  UI.action('Apply All', () => {
    for (const r of [...S.worn.outfits, ...S.worn.beards]) r.before = r.option;
    toast(`${what} applied`);
  }, changed > 0);
  UI.info('Keep everything as it is shown');
}
override('clothes_page', () => {
  wardrobe('outfits', 'Custom Clothing', 'Clothing');
  UI.separator();
  savedOutfitRows();
});
override('beard_page', () => {
  wardrobe('beards', 'Beard & Face Hair', 'Facial hair');
  UI.action('Shave Clean', () => { S.worn.beards.forEach(r => { r.option = 0; }); toast('Shaved clean'); }, !V['features.c:s_naked']);
});

// ---- Favorites and Settings > Hotkeys (src/shortcuts.c) ----------------------
// An entry is the way to a row ("Player > God Mode"). Its page is made in the background to show and press it.
const entries = list => (list === 'favorite' ? S.favorites : S.hotkeys);
const lastPart = path => path.split(' > ').at(-1).replace(/##\d+$/, '');
const parentOf = path => path.split(' > ').slice(0, -1);
const toldName = e => { const from = parentOf(e.path); return from.length ? `${e.name} (${from.at(-1)})` : e.name; };
const complete = (buttons, slots) => buttons.slice(0, slots).every(Boolean);
const isStick = b => /^[LR]S-/.test(b), onlySticks = (buttons, slots) => buttons.slice(0, slots).every(isStick);
const clash = (a, b) => a === b || (isStick(a) && isStick(b) && a[0] === b[0]);   // the same button, or two ways of one stick
const toldButtons = (buttons, slots) => buttons.slice(0, slots).map(b => KEY[b]).join(' + ');

function pick(from, part) {
  const nth = +(/##(\d+)$/.exec(part)?.[1] ?? 1), name = lastPart(part);
  return UI.rowsOf(from).filter(x => !x.loose && UI.rowName(x) === name)[nth - 1];
}
function refresh(e) {      // the row as its page has it right now
  const parts = e.path.split(' > '), part = parts.at(-1);
  let from = e.from;
  if (!from) {
    from = P(window.COLT_ROOT);
    for (const step of parts.slice(0, -1)) {
      const row = pick(from, step);
      if (row?.kind !== 'submenu') { e.row = null; return false; }
      from = row.page;
    }
  }
  const paged = (value, fn) => { const p = e.pager, was = p.obj[p.key]; p.obj[p.key] = value; const row = fn(); p.obj[p.key] = was; return row; };
  let row = e.pager && paged(e.pager.value, () => pick(from, part));
  if (!e.from) {           // long lists show one page at a time: look through all of them
    const pager = UI.rowsOf(from).find(x => x.pager);
    for (let v = pager?.lo; pager && v <= pager.hi && !row; v++) {
      e.pager = { obj: pager.obj, key: pager.key, value: v };
      row = paged(v, () => pick(from, part));
    }
    if (!row) e.pager = null;
  }
  row = row || (!e.pager && pick(from, part));
  if (row) e.from = from;
  e.row = row ? { ...row, label: row.name ? row.label : e.name, path: e.path, separator: false } : null;
  return !!row;
}
const makeEntry = path => ({ path, name: lastPart(path), row: null, from: null, pager: null, slots: 2, buttons: [null, null, null, null] });
// The same setting on several pages counts as one.
const findEntry = (list, it, path) => entries(list).findIndex(e => e.path === path ||
  (e.row && it.shared && e.row.shared && it.obj && it.obj === e.row.obj && it.key === e.row.key));

// ---- favorites of the long lists ----
const pickOfRow = (it, path) => S.picks.findIndex(p => p.path && p.path === (it.listed ? path : it.path) && (!it.listed || p.list === it.listed));
const pickOfName = it => S.picks.findIndex(p => p.list === it.list && p.id === it.listId);
function dropPick(i) {
  toast(`${S.picks[i].name} is no favorite any more`);
  S.picks.splice(i, 1);
  S.unsaved = true;
}
function addPick(pick) {
  if (S.picks.length === 300) { toast('300 are marked in all lists, remove one first'); return; }
  if (pick.path && !refresh(pick)) { toast('Not possible with this one'); return; }
  S.picks.push(pick);
  S.unsaved = true;
  toast(`${pick.name} added to ${LISTS[pick.list].favorites}`);
}

// Opens the page of a row with that row selected.
function goToRow(from, path) {
  const nth = +(/##(\d+)$/.exec(path)?.[1] ?? 1), rows = UI.rowsOf(from), name = lastPart(path);
  UI.goTo(from, path, rows.indexOf(rows.filter(x => !x.loose && UI.rowName(x) === name)[nth - 1]));
}

UI.state.shortcuts = {
  allowed(it, list) {
    if (it.kind === 'hotkey') return false;
    if (it.edit) return list === 'hotkey'; // a set
    if (it.list && list === 'favorite') return false;   // it has its own
    if (it.path && it.kind === 'action' && !it.fn) return this.has(list, it, it.path);   // gone: only to take it out
    if (it.loose || it.remove || it.rename || it.kind === 'adjust' || (it.kind === 'action' && !it.fn)) return false;
    if (it.pager) return false;
    return list !== 'favorite' || it.page !== P('favorites_page');
  },
  go(it) {                                 // R3 on a favorite, a hotkey or a search result
    const e = [...S.favorites, ...S.hotkeys, ...S.picks, ...S.found].find(x => x.path === it.path);
    if (!e || !refresh(e)) { toast('Not available right now'); return; }
    if (e.pager) e.pager.obj[e.pager.key] = e.pager.value;
    goToRow(e.from, e.path);
  },
  has: (list, it, path) => findEntry(list, it, path) >= 0 || (list === 'favorite' && pickOfRow(it, path) >= 0),
  used: list => S.picks.some(p => p.list === list),
  marked: it => pickOfName(it) >= 0,
  mark(it) {                               // Square held on a name of a long list
    const i = pickOfName(it), [from, labels] = LISTS[it.list].names()[Math.floor(it.listId / LIST_IDS)];
    if (i >= 0) dropPick(i); else addPick({ list: it.list, id: it.listId, name: labels[it.listId % LIST_IDS], from });
  },
  ready(it, path) {
    const e = path && S.hotkeys[findEntry('hotkey', it, path)];
    return !!e && complete(e.buttons, e.slots);
  },
  press(list, it, path) {
    const i = findEntry(list, it, path), all = entries(list);
    if (i >= 0 && list === 'hotkey') { S.jump = i; UI.open(P('hotkeys_page')); return; }
    if (i >= 0) { toast(`${toldName(all[i])} is no favorite any more`); all.splice(i, 1); S.unsaved = true; return; }
    if (list === 'favorite') {             // of the long lists
      const at = pickOfRow(it, path);
      if (at >= 0) { dropPick(at); return; }
      if (it.listed) { addPick({ ...makeEntry(path), list: it.listed }); return; }
    }
    if (all.length === 64) { toast(`${list === 'favorite' ? 'Favorites' : 'Hotkeys'} are full, remove one first`); return; }
    const e = makeEntry(path);
    if (!refresh(e)) { toast('Not possible with this one'); return; }
    all.push(e);
    S.unsaved = true;
    toast(list === 'favorite' ? `${toldName(e)} added to Favorites` : `${toldName(e)}: set its buttons in Settings > Hotkeys`);
  },
};

function originText(e) {
  const from = parentOf(e.path).join(' > ') || 'Main Menu';
  if (!e.row) return `From: ${from}  |  not available right now`;
  const others = (e.row.shared || '').split(', ').filter(t => t && t !== e.row.pageTitle);
  return `From: ${from}${others.length ? ` (shared with ${others.join(', ')})` : ''}`;
}

const UNSAVED = 'Not saved yet: Settings > Save Config';
// ---- sets: several favorites in one row ----
const isSwitch = row => row.kind === 'toggle' || row.kind === 'toggleOpt';
const isOption = row => row.kind === 'int' || row.kind === 'opt';
const isOn = row => (row.kind === 'toggle' ? row.get() : !!row.obj[row.key]);
const inRange = (row, v) => (row.kind === 'int' ? Math.max(row.lo, Math.min(row.hi, v)) : Math.max(0, Math.min(row.opts.length - 1, v)));
const canBeMember = e => e.row && e.row.kind !== 'submenu';
const switchesOf = set => set.members.filter(m => m.e.row && isSwitch(m.e.row));

function pressSet(set) {
  set.members.forEach(m => refresh(m.e));
  const switches = switchesOf(set), off = switches.length > 0 && switches.every(m => isOn(m.e.row));
  let missing = 0;
  const actions = set.members.filter(m => m.e.row?.kind === 'action');   // they come last, with the options already chosen
  for (const m of [...set.members.filter(x => !actions.includes(x)), ...actions]) {
    if (off && !(m.e.row && isSwitch(m.e.row))) continue;
    if (!refresh(m.e) || m.e.row.disabled) { missing++; continue; }
    const row = m.e.row;
    if (isSwitch(row) && isOn(row) === !off) continue;
    if (isOption(row)) row.obj[row.key] = inRange(row, m.value);
    if (!isOption(row) || row.apply) UI.pressRow(row);
  }
  const name = set.name + (missing ? ` (${missing} not available)` : '');
  if (missing === set.members.length) toast(set.members.length ? `${set.name}: not available right now` : `${set.name} is empty, ${KEY.Square} puts something in`);
  else if (switches.length) UI.notifySwitch(name, !off);
  else toast(`${name}: done`);
}

// No name twice, and nothing in it that has a meaning in a path.
function setName(typed, self) {
  const base = typed.trim().slice(0, 31).replace(/[>#]/g, '-');
  let name = base;
  for (let n = 2; S.sets.some(s => s !== self && s.name === name); n++) name = `${base} ${n}`;
  return name;
}

function memberRows(set) {
  const changed = () => { if (set !== S.draft) S.unsaved = true; };
  const row = (e, m) => {
    refresh(e);
    const out = () => { set.members.splice(set.members.indexOf(m), 1); changed(); };
    if (m && e.row && isOption(e.row))
      UI.chosen(toldName(e), e.row.kind === 'int' ? m.value : e.row.opts[m.value] ?? '', out,
        by => { m.value = inRange(e.row, m.value + by * (e.row.kind === 'int' ? e.row.step : 1)); changed(); });
    else UI.check(toldName(e), !!m, m ? out : () => {
      if (set.members.length === 20) { toast('A set can have 20 rows'); return; }
      set.members.push({ e: { ...e }, value: isOption(e.row) ? e.row.obj[e.row.key] : 0 });
      changed();
    });
    UI.xText(m ? 'take out' : 'add');
    UI.info(originText(e));
  };
  if (set.fresh && !UI.state.background) {
    UI.state.cursor = 0;
    set.fresh = false;
  }
  for (const e of S.favorites) {
    refresh(e);
    const m = set.members.find(x => x.e.path === e.path);
    if (m || canBeMember(e)) row(e, m);
  }
  for (const m of [...set.members]) if (!S.favorites.some(e => e.path === m.e.path)) row(m.e, m);
  UI.separator();
}

override('create_page', () => {
  UI.title('Create Set');
  UI.subtitle('What one press should do together');
  memberRows(S.draft);
  UI.action('Save Set', () => {
    let n = S.sets.length + 1;
    while (S.sets.some(s => s.name === `Set ${n}`)) n++;
    const typed = window.prompt('Name of the set', `Set ${n}`);
    if (typed === null) { toast('Set not saved'); return; }
    if (!typed.trim()) { toast('Not saved: a set needs a name'); return; }
    const name = setName(typed);
    S.openAt = S.sets.push({ name, members: S.draft.members }) - 1;
    S.draft = { members: [], fresh: true };
    S.unsaved = true;
    UI.back();
    toast(`${name} is ready, hold ${KEY.Triangle} to give it a hotkey`);
  }, S.draft.members.length > 0);
  UI.xText('name it');
  UI.info(S.draft.members.length ? 'Asks for its name, then it is on the Favorites page' : 'Choose at least one row first');
});

override('edit_page', () => {
  const set = S.editing, hotkey = () => S.hotkeys.find(e => e.path === `Favorites > ${set.name}`);
  if (!S.sets.includes(set)) { UI.back(); return; }
  UI.title(set.name);
  if (S.unsaved) UI.subtitle(UNSAVED);
  memberRows(set);
  UI.action('Rename', () => {
    const typed = window.prompt('Name of the set', set.name);
    if (typed === null) { toast('Name unchanged'); return; }
    if (!typed.trim()) { toast('Name unchanged: it cannot be empty'); return; }
    const e = hotkey();
    set.name = setName(typed, set);
    if (e) Object.assign(e, { path: `Favorites > ${set.name}`, name: set.name, row: null, from: null });
    S.unsaved = true;
    toast(`Renamed to ${set.name}`);
  });
  UI.action('Delete Set', () => {
    const c = S.confirm, e = hotkey();
    if (c?.e !== set || performance.now() - c.at > 2500) {
      S.confirm = { e: set, at: performance.now() };
      toast(`Press ${KEY.Cross} again to delete ${set.name}`);
      return;
    }
    S.confirm = null;
    S.sets.splice(S.sets.indexOf(set), 1);
    if (e) S.hotkeys.splice(S.hotkeys.indexOf(e), 1);
    S.unsaved = true;
    UI.back();
    toast(`${set.name} deleted`);
  });
  if (hotkey()) UI.info('Its hotkey goes with it');
});

override('favorites_page', () => {
  UI.title('Favorites');
  UI.noStars();
  for (const set of S.sets) {
    if (!UI.state.background) set.members.forEach(m => refresh(m.e));
    const switches = switchesOf(set), on = switches.filter(m => isOn(m.e.row)).length, all = on === switches.length;
    if (switches.length) UI.check(set.name, all, () => pressSet(set)); else UI.action(set.name, () => pressSet(set));
    UI.setEdit(() => { S.editing = set; set.fresh = true; UI.open(P('edit_page')); });
    UI.xText(!switches.length ? 'run' : all ? 'all off' : 'all on');
    UI.info(!set.members.length ? 'Nothing in it' : (switches.length ? `${on} of ${switches.length} on:  ` : '') + set.members.map(m => toldName(m.e)).join(', '));
  }
  if (UI.looseRows()) return;
  if (S.sets.length) UI.separator();
  if (S.unsaved) UI.subtitle(UNSAVED);
  if (S.openAt >= 0) UI.state.cursor = S.openAt;
  S.openAt = -1;
  if (!S.favorites.length) {
    UI.text(S.sets.length ? 'No favorites' : 'Nothing here yet');
    UI.info(`Hold ${KEY.Square} on any row of the menu to add it`);
    return;
  }
  for (const e of S.favorites) {
    refresh(e);
    UI.addRow(e.row || { kind: 'action', label: e.name, path: e.path, fn: null, disabled: true });
    UI.info(originText(e));
  }
  UI.separator();
  const usable = S.favorites.some(canBeMember), full = S.sets.length === 20;
  UI.submenu('Create Set', P('create_page'));
  UI.setDisabled(!usable || full);
  UI.info(full ? '20 sets are there, delete one first' : usable ? 'Several favorites with one press, like God Mode for you and the horse'
    : 'Needs a favorite that is a switch, an option or an action');
});

// Tells what these buttons would get in the way of.
function inTheWay(entry, buttons, slots) {
  if (!complete(buttons, slots)) return false;
  const mine = buttons.slice(0, slots), inside = (a, b) => a.every(x => b.includes(x));
  const menu = S.menuKeys.on;
  if (!entry.menu && (inside(menu, mine) || inside(mine, menu))) { toast(`${toldButtons(menu, 4)} opens the menu, take other buttons`); return true; }
  for (const e of S.hotkeys) {
    const other = e.buttons.slice(0, e.slots);
    if (e === entry || !complete(e.buttons, e.slots) || (!inside(mine, other) && !inside(other, mine))) continue;
    toast(`${mine.length === other.length ? 'Already used' : 'In the way of'}: ${toldName(e)} ${toldButtons(e.buttons, e.slots)}`);
    return true;
  }
  return false;
}

// Open Menu only takes over new buttons once all of them are set.
function takeMenuKeys() {
  const m = S.menuKeys;
  if (complete(m.buttons, m.slots)) m.on = m.buttons.slice(0, m.slots);
}
const menuIsDefault = () => S.menuKeys.slots === 2 && S.menuKeys.buttons[0] === 'R3' && S.menuKeys.buttons[1] === 'Right';
function setMenuKeys(buttons) {
  Object.assign(S.menuKeys, { slots: buttons.length, buttons: [...buttons, null, null].slice(0, 4) });
  takeMenuKeys();
}

// X: only the missing buttons are asked for; a full hotkey starts over. 5 seconds without one keep the old.
function record(e) {
  const buttons = complete(e.buttons, e.slots) ? [null, null, null, null] : [...e.buttons];
  const stop = () => { S.recording = null; UI.state.capture = null; UI.state.wait = true; };
  S.recording = { e, buttons, until: performance.now() + 5000, stop };
  UI.state.capture = id => {
    const taken = buttons.slice(0, e.slots).findIndex(b => clash(b, id)), at = taken < 0 ? buttons.indexOf(null) : taken;
    buttons[at] = id;
    S.recording.until = performance.now() + 5000;
    if (onlySticks(buttons, e.slots)) { buttons[at] = null; toast('One of them has to be a button'); return; }
    if (!complete(buttons, e.slots)) return;
    stop();
    if (inTheWay(e, buttons, e.slots)) return;
    S.unsaved = true;
    e.buttons = buttons.map((b, i) => (i >= e.slots && buttons.slice(0, e.slots).some(b => clash(b, e.buttons[i])) ? null : i < e.slots ? b : e.buttons[i]));
    if (e.menu) takeMenuKeys();
    toast(`${toldName(e)}: ${toldButtons(e.buttons, e.slots)}`);
  };
}

override('hotkeys_page', () => {
  UI.title('Hotkeys');
  if (UI.state.background) return;
  UI.subtitle(S.unsaved ? UNSAVED : 'Press them together while the menu is closed');
  if (S.jump >= 0) UI.state.cursor = S.jump + 1;     // below Open Menu
  S.jump = -1;
  if (S.recording && performance.now() >= S.recording.until) { S.recording.stop(); toast('Nothing changed'); }
  hotkeyRow(S.menuKeys);
  UI.info(complete(S.menuKeys.buttons, S.menuKeys.slots) ? 'Opens the menu and closes it again' : `${toldButtons(S.menuKeys.on, 4)} opens it until all are set`);
  UI.separator();
  if (!S.hotkeys.length) {
    UI.text('No other hotkeys yet');
    UI.info(`Hold ${KEY.Triangle} on any row of the menu to add one`);
    return;
  }
  for (const e of S.hotkeys) {
    refresh(e);
    hotkeyRow(e);
    UI.info(originText(e));
  }
});

function hotkeyRow(e) {
  const rec = S.recording?.e === e ? S.recording : null, buttons = rec ? rec.buttons : e.buttons;
  const next = rec ? buttons.indexOf(null) : -1;
  const more = !e.menu ? `    ${KEY.Square} remove    ${KEY.R3} show in menu` : menuIsDefault() ? '' : `    ${KEY.Square} reset`;
  UI.addRow({
    kind: 'hotkey', label: e.name, path: e.menu ? null : e.path, icon: e.row?.icon, slots: e.slots, buttons, nextButton: next,
    fn: () => record(e),
    change: by => {        // 2, 3 or 4 buttons; the ones that are set stay
      const slots = e.slots + by;
      if (slots < 2 || slots > 4 || inTheWay(e, e.buttons, slots)) return;
      if (onlySticks(e.buttons, slots)) { toast('One of them has to be a button'); return; }
      e.slots = slots;
      S.unsaved = true;
      if (e.menu) takeMenuKeys();
    },
    remove: () => {
      if (e.menu) {
        if (menuIsDefault() || inTheWay(e, ['R3', 'Right'], 2)) return;
        setMenuKeys(['R3', 'Right']);
        S.unsaved = true;
        toast(`Open Menu: ${KEY.R3} + ${KEY.Right} again`);
        return;
      }
      const c = S.confirm;
      if (e.buttons[0] && (c?.e !== e || performance.now() - c.at > 2500)) {
        S.confirm = { e, at: performance.now() };
        toast(`${KEY.Square} again removes the hotkey of ${toldName(e)}`);
        return;
      }
      S.confirm = null;
      S.hotkeys.splice(S.hotkeys.indexOf(e), 1);
      S.unsaved = true;
      toast(`${toldName(e)} has no hotkey any more`);
    },
    hint: rec ? `Press button ${next + 1} of ${e.slots} or push a stick` : `${KEY.UpDown} navigate    ${KEY.LeftRight} 2, 3 or 4 buttons`,
    keys: rec ? 'Wait 5 seconds to leave it as it was' : `${KEY.Cross} set the buttons    ${KEY.Circle} back${more}`,
  });
}

// ---- the long lists (src/lists.h) and the search (src/search.c) ----------------
// The search with L3 and the main Favorites leave these out, each has a search and favorites of its own: the
// first two rows of its page (LIST). What is in one are rows of the menu (UI.listed), from this page on, or
// only names like those a "Model" row goes through (UI.setList), or both.
const LIST_IDS = 4096;                   // id of a name: group * LIST_IDS + number in it
const pedNames = () => D.pedGroups.map(g => [g.name, g.labels]);
function choosePed(id) {
  const group = Math.floor(id / LIST_IDS);
  S.pedModel[group] = id % LIST_IDS;
  return group;
}
const changeModel = group => toast(`Model: ${D.pedGroups[group].labels[S.pedModel[group]]}`);
const MODEL_PAGES = ['models_story', 'models_horses', 'models_animals', 'models_unique', 'models_townsfolk', 'models_multiplayer', 'models_other', 'models_protagonists', 'models_online'];
const LISTS = {
  objects: { favorites: 'Favorite Objects', search: 'Search Objects', page: 'objects_menu', path: 'Spawner > Objects', look: () => arrows('object') },
  peds: {
    favorites: 'Favorite Peds', search: 'Search Peds', page: 'legendary_animals', path: 'Spawner > Peds > Legendary Animals', look: () => arrows('ped'),
    names: pedNames, xText: 'spawn',
    use(id) { S.pedGroup = choosePed(id); spawn('ped', D.pedGroups[S.pedGroup].labels[S.pedModel[S.pedGroup]]); },
    show(id) { S.pedGroup = choosePed(id); goToRow(P('ped_menu'), 'Spawner > Peds > Model'); },
  },
  wagons: {
    favorites: 'Favorite Wagons & Boats', search: 'Search Wagons & Boats', look: () => arrows('wagon'),
    names: () => [['Wagons & Boats', D.wagons]], xText: 'spawn',
    use(id) { V['spawner.c:s_wagon'] = id; spawn('wagon', D.wagons[id]); },
    show(id) { V['spawner.c:s_wagon'] = id; goToRow(P('wagon_menu'), 'Spawner > Wagons & Boats > Model'); },
  },
  models: {
    favorites: 'Favorite Models', search: 'Search Models', names: pedNames, xText: 'change model',
    use: id => changeModel(choosePed(id)),
    show(id) { const group = choosePed(id); goToRow(P(MODEL_PAGES[group]), `Model Changer > ${D.pedGroups[group].name} > Model`); },
  },
  items: { favorites: 'Favorite Items', search: 'Search Items', page: 'inventory_menu', path: 'Inventory' },
  speech: { favorites: 'Favorite Speech', search: 'Search Speech', page: 'speech_menu', path: 'Speech' },
};

function LIST(key) {
  const l = LISTS[key];
  UI.submenu(l.favorites, favoritesOf(key));
  UI.info(`Everything you marked with ${KEY.Square}`);
  UI.action(l.search, () => ask(key));
  UI.xText('search');
  UI.info('Type a part of the name');
  UI.separator();
}

function nameRow(key, id, label, from, origin = null) {
  const l = LISTS[key];
  UI.addRow({ kind: 'action', label, fn: () => l.use(id), xText: l.xText, show: () => l.show(id), list: key, listId: id, origin });
  UI.info(`From: ${from}`);
}
const entryRow = (e, origin = null) => {
  UI.addRow(e.row ? { ...e.row, origin } : { kind: 'action', label: e.name, path: e.path, fn: null, disabled: true, origin });
  UI.info(originText(e));
};

const favoritesOf = key => page('favorites of ' + key, () => {
  const l = LISTS[key], all = S.picks.filter(p => p.list === key), pages = Math.ceil(all.length / D.foundRows);
  UI.title(l.favorites);
  UI.noStars();
  if (S.unsaved) UI.subtitle(UNSAVED);
  if (!all.length) {
    UI.text('Nothing here yet');
    UI.info(`Hold ${KEY.Square} on ${l.names ? 'a Model row or a search result' : 'a row of the lists'} to add it`);
    return;
  }
  S.pickPage[key] = Math.max(1, Math.min(pages, S.pickPage[key] ?? 1));
  UI.pages(S.pickPage, key, pages);
  for (const p of all.slice((S.pickPage[key] - 1) * D.foundRows, S.pickPage[key] * D.foundRows)) {
    if (!p.path) nameRow(key, p.id, p.name, p.from);
    else if (UI.state.background) UI.addRow({ kind: 'action', label: p.name, loose: true });   // only keeps its place
    else { refresh(p); entryRow(p); }
  }
  if (l.look && !UI.state.background) l.look();
});

// Small letters and digits, one space between the words. "No-Clip" and "Noclip" become the same.
const fold = text => text.toLowerCase().replace(/['\u2018\u2019.-]/g, '').replace(/[^a-z0-9\u0080-\uffff]+/g, ' ').trim();
const EXACT = 1, BEGINS = 2, WORD_STARTS = 3, CONTAINS = 4, WITH_PATH = 5, HAS_VALUE = 6;   // the best ones come first
function comparer(text) {
  const words = text.split(' ').slice(0, 8), starts = (name, word) => (' ' + name).includes(' ' + word);
  const allStart = name => words.every(w => starts(name, w));
  // "godmode" is in "god mode": the same letters from the start of a word on, whatever the spaces
  const runs = name => name.split(' ').some((_, i, all) => all.slice(i).join('').startsWith(text.replaceAll(' ', '')));
  return {
    rank(label, path) {
      const name = fold(label), way = fold(path);
      if (name.startsWith(text)) return name === text ? EXACT : BEGINS;
      if (allStart(name)) return WORD_STARTS;
      if (words.every(w => (w.length > 1 ? name.includes(w) : starts(name, w))) || runs(name)) return CONTAINS;
      const inName = words.filter(w => starts(name, w)).length;   // at least one word has to be in the name itself
      return inName && words.every(w => starts(name, w) || starts(way, w)) ? WITH_PATH : 0;
    },
    value: row => (row.opts && !row.list && text.length > 2 ? row.opts.find(o => allStart(fold(o))) : undefined),
  };
}

function ask(scope) {                    // null = the whole menu
  UI.state.toast = null;
  const typed = window.prompt(scope ? LISTS[scope].search : 'Search the menu', '');
  if (typed === null) toast('Search cancelled'); else search(scope, typed.trim().slice(0, 40));
}
UI.state.search = () => ask(UI.state.stack.at(-1) === P('search_page') ? S.search.scope : null);   // on the results: the same again

function search(scope, typed) {
  const l = LISTS[scope], text = fold(typed), fits = comparer(text), hits = [], shared = [];
  if (!text) { toast('Nothing to search for'); return; }
  const take = (place, rows, number) => rows.forEach((it, i) => {
    if (it.loose || it.pager || it.kind === 'hotkey' || (it.kind === 'action' && !it.fn)) return;
    const nth = rows.slice(0, i + 1).filter(x => !x.loose && UI.rowName(x) === UI.rowName(it)).length;
    const name = UI.rowName(it) + (nth > 1 ? `##${nth}` : ''), path = (place.path ? place.path + ' > ' : '') + name;
    if (it.kind === 'submenu' && !places.some(p => p.page === it.page)) places.push({ page: it.page, path });
    if (scope && it.listed !== scope) return;
    const rank = fits.rank(UI.rowName(it), place.path), value = rank || scope ? undefined : fits.value(it);
    if (!rank && value === undefined) return;
    if (it.shared && it.obj) {           // the same setting is on several pages
      if (shared.some(x => x.obj === it.obj && x.key === it.key)) return;
      shared.push(it);
    }
    hits.push({ name, path, place, number, rank: rank || HAS_VALUE, value });
  });
  for (const [group, [title, labels]] of (l?.names?.() ?? []).entries())
    labels.forEach((name, i) => { const rank = fits.rank(name, title); if (rank) hits.push({ name, id: group * LIST_IDS + i, title, rank }); });
  const places = !l ? [{ page: P(window.COLT_ROOT), path: '' }] : l.page ? [{ page: P(l.page), path: l.path }] : [];
  for (const place of places) {          // grows on the way
    const rows = UI.rowsOf(place.page), pager = rows.find(x => x.pager);
    if (!scope && rows.some(x => x.listed || (x.list && x.kind === 'action'))) continue;   // a part of a long list
    if (!pager) { take(place, rows); continue; }
    const was = pager.obj[pager.key];
    place.pager = pager;
    for (let n = pager.lo; n <= pager.hi; n++) {
      pager.obj[pager.key] = n;
      take(place, UI.rowsOf(place.page), n);
    }
    pager.obj[pager.key] = was;
  }
  hits.sort((a, b) => a.rank - b.rank);
  S.search = { scope, typed, hits, page: 1, filled: 0, fresh: true };
  UI.open(P('search_page'));
}

// Where it is from, if another one on this page has the same name: "Player", or "Peds > Actions" if that is not enough.
function originOf(hit, shown) {
  const same = shown.filter(x => x !== hit && x.path && x.name === hit.name), from = hit.place.path.split(' > ');
  const more = same.some(x => x.place.path.split(' > ').at(-1) === from.at(-1));
  return same.length ? from.slice(more ? -2 : -1).join(' > ') || 'Main Menu' : null;
}

override('search_page', () => {
  const s = S.search, l = LISTS[s?.scope];
  UI.title(l ? l.search : 'Search');
  if (!s) return;
  const rows = D.foundRows, pages = Math.ceil(s.hits.length / rows), first = (s.page - 1) * rows, shown = s.hits.slice(first, first + rows);
  UI.subtitle(`"${s.typed}": ${s.hits.length} found`);
  if (s.fresh) UI.state.cursor = pages > 1 ? 1 : 0;   // the first one, below the Page row
  s.fresh = false;
  if (!s.hits.length) {
    UI.text('Nothing found');
    if (l) return;
    UI.info('Objects, peds and the other long lists are searched on their own');
    UI.separator();
    for (const key in LISTS) {
      UI.action(LISTS[key].search, () => { UI.state.toast = null; search(key, s.typed); });
      UI.xText('search there');
      UI.info(`Looks for "${s.typed}" there`);
    }
    return;
  }
  UI.pages(s, 'page', pages);
  if (s.filled !== s.page) {
    S.found = shown.filter(h => h.path).map(h => ({ ...makeEntry(h.path), from: h.place.page, hit: h,
      pager: h.number ? { obj: h.place.pager.obj, key: h.place.pager.key, value: h.number } : null }));
    s.filled = s.page;
  }
  for (const h of shown) {
    if (!h.path) { nameRow(s.scope, h.id, h.name, h.title, shown.some(x => x.title && x.title !== h.title && x.name === h.name) ? h.title : null); continue; }
    const e = S.found.find(x => x.hit === h);
    refresh(e);
    entryRow(e, originOf(h, shown));
    if (h.value !== undefined) UI.info(`${originText(e)}  |  has ${h.value}`);
  }
  if (l?.look) l.look();
});

// ---- Inventory ---------------------------------------------------------------
function addOwned(name, count) {
  const o = S.owned.find(x => x.name === name);
  if (o) o.count = Math.min(99, o.count + count); else S.owned.push({ name, count: Math.min(99, count) });
}

override('manage_inventory', () => {
  UI.title('Manage Inventory');
  if (UI.looseRows()) return;
  if (!S.owned.length) { UI.subtitle('No listed items in your satchel'); return; }
  const rows = D.pageRows, pages = Math.ceil(S.owned.length / rows);
  if (S.ownedPage < 1 || S.ownedPage > pages) S.ownedPage = 1;
  if (pages > 1) {
    UI.subtitle(`${S.owned.length} items | page ${S.ownedPage} of ${pages}`);
    UI.pages(S, 'ownedPage', pages);
  } else UI.subtitle(`${S.owned.length} items`);
  const first = (S.ownedPage - 1) * rows;
  S.owned.slice(first, first + rows).forEach(o => {
    UI.adjust(o.name, o.count, 1, d => {
      if (o.count + d >= 0 && o.count + d <= 99) o.count += d;
      return false;          // the row is rebuilt from o.count
    }, true);
    UI.setRemove(() => { S.owned.splice(S.owned.indexOf(o), 1); toast(`Removed ${o.name}`); });
  });
});

function inventoryCategory(cat) {
  const c = D.inventory[cat], rows = D.pageRows, pages = Math.ceil(c.items.length / rows);
  const amount = V['inventory.c:s_amount'];
  UI.title(c.name);
  if (S.invPage[cat] < 1 || S.invPage[cat] > pages) S.invPage[cat] = 1;
  if (pages > 1) {
    UI.subtitle(`Adds ${amount} | page ${S.invPage[cat]} of ${pages}`);
    UI.pages(S.invPage, cat, pages);
  } else UI.subtitle(`Adds ${amount} per press`);
  const first = (S.invPage[cat] - 1) * rows;
  c.items.slice(first, first + rows).forEach((item, k) => {
    const i = first + k;
    const give = () => {
      const name = item.graded && S.grade[cat][i] !== 1 ? `${item.label} (${D.gradeLabels[S.grade[cat][i]]})` : item.label;
      addOwned(name, amount);
      toast(`Added ${amount}x ${name}`);
    };
    if (item.graded) UI.opt(item.label, S.grade[cat], i, D.gradeLabels, { apply: give });
    else UI.action(item.label, give);
    UI.listed('items');
  });
}

override('inventory_menu', () => {
  UI.title('Inventory');
  LIST('items');
  UI.submenu('Manage Inventory', P('manage_inventory'));
  UI.toggle('Infinite Consumables', V, 'inventory.c:s_infinite');
  UI.int('Amount', V, 'inventory.c:s_amount', 1, 99, 1);
  UI.separator();
  D.inventory.forEach((c, i) => UI.submenu(c.name, page('inv' + i, () => inventoryCategory(i))));
});

// ---- Weapons -----------------------------------------------------------------
wrap('show_weapons', (title, kind) => {
  UI.title(title);
  for (const n of D.weapons[kind]) UI.action(n, () => toast('Weapon given'));
});
override('online_page', () => {
  UI.title('Online Weapons');
  UI.toggle('Use Online Weapons', V, 'g_online_weapons');
  UI.info(V.g_online_weapons ? 'Kept in your save. Off: gone after a restart' : 'Kept in your save. Giving a weapon turns it on');
  UI.action('Give All Online Weapons', A('online_weapons_give_all'));
  UI.separator();
  UI.submenu('Revolvers', P('online_revolvers_page'));
  UI.submenu('Rifles', P('online_rifles_page'));
  UI.submenu('Bows', P('online_bows_page'));
  UI.submenu('Thrown Weapons', P('online_thrown_page'));
  UI.submenu('Melee Weapons', P('online_melee_page'));
  UI.submenu('Tools', P('online_tools_page'));
});
// Giving one switches them on, in the game they are loaded first.
wrap('show_online', (title, kind) => {
  UI.title(title);
  for (const n of D.onlineWeapons[kind]) UI.action(n, () => { V.g_online_weapons = 1; toast(`${n} given`); });
});

// ---- Teleport ----------------------------------------------------------------
wrap('teleport_category', (title, cat) => {
  UI.title(title);
  for (const n of D.teleport[cat] || []) UI.action(n, () => toast(`Teleported to ${n}`));
});

// ---- Spawner -----------------------------------------------------------------
let spawnId = 0;
const room = kind => D.spawnLimits[kind] - S.spawned[kind].length;   // on the console the game's own room counts too
function spawn(kind, name, physics = false) {
  if (room(kind) <= 0) { toast(`Limit reached: ${D.spawnLimits[kind]} ${kindName(kind, D.spawnLimits[kind])}, delete one first`); return; }
  const id = ++spawnId;
  const x = { id, name, physics, picked: 0, dist: 2 + id % 4, frozen: V['spawner.c:s_object_freeze'] || (kind === 'object' && !physics ? 1 : 0),
    pos: [-304.97 + id, 789.30, 117.81], rot: [0, 0, 0] };
  S.spawned[kind].push(x);
  toast(`Spawned ${name}`);
  if (kind === 'object' && V['spawner.c:s_by_hand']) carry([x], true, S.held);
}

// The game knows which objects have physics; the preview only guesses by category and name.
const FIXED = /^(Trees|Rocks|Plants|Fences|Doors|Signs|Street|Graveyard|Beds|Harbor)/, FIXED_NAME = /anvil|cotton bale|stove|shelf/i;
const hasPhysics = (group, label) => !FIXED.test(group) && !FIXED_NAME.test(label);
function physicsIcon(explain) {
  UI.icon('blips', 'blip_rpg_underweight');
  if (explain) UI.iconLegend('Has physics');
}
const noPhysics = n => toast(n === 1 ? 'This object has no physics, it always stays in place'
  : 'These objects have no physics, they always stay in place');

const kindName = (kind, n) => kind + (n === 1 ? '' : 's');
const last = kind => S.spawned[kind].reduce((a, b) => (!a || (b.picked || b.id) > (a.picked || a.id) ? b : a), null);
// the ticked ones, all with Apply To All, or the one spawned last when nothing is ticked
const targets = kind => {
  const list = S.spawned[kind].filter(x => S.spawnedAll[kind] || x.picked);
  return list.length || !S.spawned[kind].length ? list : [last(kind)];
};
// Footer legend: 0 = the row under the cursor, 1 = spawned or ticked last, 2 = the other targets.
// Pages that act on the targets have arrows on those only.
function arrows(kind, onlyTargets = false, hover = null) {
  const t = targets(kind), l = last(kind), found = new Set();
  for (const x of S.spawned[kind]) {
    if (x === hover) found.add(0);
    else if (x === l && (!onlyTargets || t.includes(x))) found.add(1);
    else if (t.includes(x)) found.add(2);
  }
  UI.marks([...found].sort());
}

function targetLine(kind) {
  const t = targets(kind), all = S.spawnedAll[kind];
  UI.subtitle(t.length === 1 ? `Target: ${t[0].name}${all || t[0].picked ? '' : ' (last spawned)'}`
    : `Target: ${all ? 'all ' : ''}${t.length} ${all ? 'spawned' : 'selected'} ${kindName(kind, t.length)}`);
}

function spawnedList(kind, title, submenu, page) {
  return () => {
    const list = S.spawned[kind], picked = list.filter(x => x.picked);
    UI.title(title);
    UI.subtitle(`${list.length} spawned  |  room for ${room(kind)}  |  ${picked.length} selected`);
    UI.toggle('Apply To All', S.spawnedAll, kind);
    UI.opt('Sort By', S.spawnedSort, kind, ['Last Spawned', 'Distance']);
    UI.submenu(submenu, P(page));
    UI.action('Deselect All', () => { list.forEach(x => { x.picked = 0; }); toast('Selection cleared'); }, picked.length > 0);
    UI.action('Delete Selected', () => {
      S.spawned[kind] = list.filter(x => !x.picked);
      toast(`${picked.length} ${kindName(kind, picked.length)} deleted`);
    }, picked.length > 0);
    UI.action('Delete All Listed', () => { S.spawned[kind] = []; toast('Spawned entities deleted'); }, list.length > 0);
    UI.separator();
    if (UI.looseRows()) return;
    if (!list.length) { UI.text('Nothing spawned'); UI.setDisabled(true); return; }
    const order = (a, b) => (S.spawnedSort[kind] && a.dist - b.dist) || b.id - a.id;   // else newest first
    const rows = D.spawnedPageRows, pages = Math.ceil(list.length / rows);
    S.spawnedPage[kind] = Math.min(Math.max(S.spawnedPage[kind], 1), pages);
    UI.pages(S.spawnedPage, kind, pages);
    const shown = [...list].sort(order).slice((S.spawnedPage[kind] - 1) * rows, S.spawnedPage[kind] * rows);
    arrows(kind, false, shown[UI.cursorRow()]);
    for (const x of shown) {
      UI.check(`(${x.dist}m) ${x.name}`, !!x.picked, () => { x.picked = x.picked ? 0 : ++spawnId; });
      if (x.physics) physicsIcon(true);
    }
  };
}

override('spawned_peds', spawnedList('ped', 'Spawned Peds', 'Actions', 'spawned_ped_actions'));
override('spawned_objects', spawnedList('object', 'Spawned Objects', 'Edit', 'edit_objects'));
override('spawned_wagons', () => {
  const list = S.spawned.wagon, any = list.length > 0;
  if (S.sel.wagon >= list.length) S.sel.wagon = Math.max(0, list.length - 1);
  UI.title('Spawned Wagons');
  UI.subtitle(`${list.length} spawned  |  room for ${room('wagon')}`);
  arrows('wagon', false, list[S.sel.wagon]);
  UI.opt('Wagon', S.sel, 'wagon', list.map(x => x.name), { counter: true });
  UI.action('Delete Selected', () => { list.splice(S.sel.wagon, 1); }, any);
  UI.action('Delete All Listed', () => { list.length = 0; }, any);
});

override('wagon_menu', () => {
  UI.title('Wagons & Boats');
  arrows('wagon');
  LIST('wagons');
  UI.opt('Model', V, 'spawner.c:s_wagon', D.wagons, { counter: true }); UI.setList('wagons', V['spawner.c:s_wagon']);
  UI.onX('spawn', () => spawn('wagon', D.wagons[V['spawner.c:s_wagon']]));
  UI.action('Spawn', () => spawn('wagon', D.wagons[V['spawner.c:s_wagon']]));
  UI.separator();
  UI.submenu('Spawned Wagons', P('spawned_wagons'));
});

override('spawned_ped_actions', () => {
  UI.title('Spawned Ped Actions');
  arrows('ped', true);
  targetLine('ped');
  UI.submenu('Animations', P('spawned_animations'));
  UI.submenu('Outfits', P('spawned_outfits'));
  UI.action('Possess', () => { if (!targets('ped').length) toast('Nothing spawned'); });
  for (const a of D.pedActions) UI.action(a, () => {
    const n = targets('ped').length;
    toast(n ? `Applied to ${n} ${kindName('ped', n)}` : 'Nothing spawned');
  });
});

override('edit_objects', () => {
  const t = targets('object'), one = t.length === 1;
  UI.title('Edit Objects');
  arrows('object', true);
  targetLine('object');
  if (!t.length) { UI.text('Nothing spawned'); UI.setDisabled(true); return; }
  const key = t.map(x => x.id).join();
  if (S.moved.key !== key) S.moved = { key, by: [0, 0, 0, 0, 0, 0] };
  const origin = V['placing.c:s_origin'];
  if (S.moved.origin !== origin) { S.moved.origin = origin; S.moved.by.fill(0, 3); }   // another way of turning counts from 0
  if (!one && t.length && origin === 0) UI.marks([...UI.state.marks, 3]);
  UI.action('Place By Hand', () => carry(t));
  UI.info('They follow where you look until you put them down');
  UI.action('Duplicate', () => copy(t));
  UI.info('Makes copies and lets you place them');
  UI.action('Put On Ground', () => { toast(`${t.length} ${kindName('object', t.length)} put on the ground`); });
  UI.separator();
  const frozen = t.every(x => x.frozen);
  UI.check('Freeze', frozen, () => {
    const change = t.filter(x => !frozen || x.physics);
    if (!change.length) { noPhysics(t.length); return; }
    change.forEach(x => { x.frozen = !frozen; });
    toast(`${change.length} ${kindName('object', change.length)} ${frozen ? 'unfrozen' : 'frozen'}`);
  });
  if (t.some(x => x.physics)) {
    UI.action('Trigger Physics', () => {
      const n = t.filter(x => !x.frozen).length;
      if (!n) toast('Frozen: turn Freeze off first');
      else if (n === t.length) toast(`Physics triggered on ${n} ${kindName('object', n)}`);
      else toast(`Physics triggered on ${n} of ${t.length} objects (rest: frozen or no physics)`);
    });
    physicsIcon(false);
  }
  // one object: where it is; several: how far they were moved since they were selected
  ['X', 'Y', 'Z', 'X', 'Y', 'Z'].forEach((axis, i) => {
    const rot = i >= 3, part = rot ? 'rot' : 'pos';
    const step = +(rot ? D.rotateSteps[V['spawner.c:s_rotate_step']] : D.moveSteps[V['spawner.c:s_move_step']]);
    if (i % 3 === 0) UI.separator();
    if (i === 0) UI.opt('Move Step', V, 'spawner.c:s_move_step', D.moveSteps);
    if (i === 3) {
      UI.opt('Rotate Step', V, 'spawner.c:s_rotate_step', D.rotateSteps);
      if (!one) originRow(true);
    }
    UI.adjust(`${one ? (rot ? 'ROT' : 'POS') : (rot ? 'ROTATE' : 'MOVE')} ${axis}`,
      one ? t[0][part][i % 3] : S.moved.by[i], step, d => {
        t.forEach(x => { x[part][i % 3] = +(x[part][i % 3] + d).toFixed(3); });
        S.moved.by[i] = +(S.moved.by[i] + d).toFixed(3);
        return false;
      });
  });
});

// ---- Teleport > Saved Positions and Outfits > Load Outfit (files of their own in the game) ----
const SAVED_PER_PAGE = 50;
const askName = text => (window.prompt('Name', text) ?? '').trim().slice(0, 31);   // in game: the system keyboard
function savedList(list, pageKey, use, rename, row = () => {}) {
  const pages = Math.ceil(list.length / SAVED_PER_PAGE);
  S[pageKey] = Math.max(1, Math.min(S[pageKey], pages));
  UI.pages(S, pageKey, pages);
  return () => {
    for (const p of list.slice((S[pageKey] - 1) * SAVED_PER_PAGE, S[pageKey] * SAVED_PER_PAGE)) {
      UI.action(p.name, () => use(p));
      UI.setRemove(() => {
        const c = S.savedConfirm;
        if (!c || c.entry !== p || performance.now() - c.at > 2500) {
          S.savedConfirm = { entry: p, at: performance.now() };
          toast(`Press ${KEY.Square} again to delete ${p.name}`);
          return;
        }
        S.savedConfirm = null;
        list.splice(list.indexOf(p), 1);
        toast(`Deleted ${p.name}`);
      });
      UI.setRename(() => {
        const name = askName(p.name);
        if (!name) { toast('Rename cancelled'); return; }
        p.name = rename(name, p);
        toast(`Renamed to ${p.name}`);
      });
      row(p);
    }
  };
}
const nextName = (list, word) => { let n = list.length + 1; while (list.some(p => p.name === `${word} ${n}`)) n++; return `${word} ${n}`; };

override('saved_positions_page', () => {
  UI.title('Saved Positions');
  UI.action('Save Current Position', () => {
    const name = nextName(S.saved, 'Position');
    S.saved.push({ name });
    S.savedPage = Math.ceil(S.saved.length / SAVED_PER_PAGE);
    toast(`Saved as ${name}`);
  });
  const rows = savedList(S.saved, 'savedPage', () => toast('Loading teleport destination...'), name => name);
  UI.separator();
  if (!S.saved.length) { UI.text('No saved positions yet'); return; }
  rows();
});

const WORN = ['outfits', 'beards'];
function outfitName(name, self) {        // a name that is in use gets a number
  let free = name;
  for (let n = 2; S.outfits.some(o => o !== self && o.name === free); n++) free = `${name} ${n}`;
  return free;
}
ACTIONS.save_outfit = () => {
  if (S.outfits.length === 200) { toast('200 outfits are saved, delete one first'); return; }
  const name = askName(nextName(S.outfits, 'Outfit'));
  if (!name) { toast('Outfit not saved'); return; }
  S.outfits.push({ name: outfitName(name), worn: WORN.map(k => S.worn[k].map(r => r.option)) });
  S.outfitPage = Math.ceil(S.outfits.length / SAVED_PER_PAGE);
  toast(`Saved as ${S.outfits.at(-1).name}`);
};
function savedOutfitRows() {
  UI.action('Save Current Outfit', ACTIONS.save_outfit);
  UI.info('With hair and beard, under a name of your choice');
  UI.submenu('Load Outfit', P('load_page'));
  UI.info('Wear, rename or delete your saved outfits');
}
override('load_page', () => {
  UI.title('Load Outfit');
  if (!S.outfits.length) {
    UI.text('No saved outfits yet');
    UI.info('Save Current Outfit is on the page before this one');
    return;
  }
  savedList(S.outfits, 'outfitPage', o => {
    WORN.forEach((k, i) => S.worn[k].forEach((r, n) => { r.option = r.before = o.worn[i][n]; }));
    toast(`You wear ${o.name}`);
  }, outfitName, o => {
    const pieces = o.worn.flat().filter(Boolean).length;
    UI.xText('wear');
    UI.info(`${pieces} piece${pieces === 1 ? '' : 's'}`);
  })();
});
override('outfit_page', () => {
  UI.title('Outfits');
  UI.action('The Wittemore (High Honor)');
  UI.action('The Wittemore (Low Honor)');
  UI.submenu('Custom Clothing', P('clothes_page')); UI.icon('inventory_items', 'clothing_generic_outfit');
  UI.submenu('Beard & Face Hair', P('beard_page')); UI.icon('shaving_menu', 'preset_23');
  UI.submenu('Hairstyles', P('hairstyles_page'));
  UI.info("The hair of everybody in the game, also John's and women's");
  UI.separator();
  savedOutfitRows();
});

// Hairstyles and Change Breed (src/looks.c): the names of the models, 50 per page.
const lookPages = {};
function lookRows(key, labels, kind) {
  if (UI.looseRows()) return;
  const at = lookPages[key] ??= { page: 1 };
  UI.pages(at, 'page', Math.ceil(labels.length / 50));
  for (const l of labels.slice((at.page - 1) * 50, at.page * 50)) UI.action(l, () => toast(`${kind}: ${l}`));
}
for (const [page, title, group] of [['hair_protagonists', 'Protagonists', 7], ['hair_story', 'Story', 0], ['hair_unique', 'Unique', 3],
  ['hair_townsfolk', 'Townsfolk', 4], ['hair_other', 'Other', 6]])
  override(page, () => { UI.title(title); lookRows(page, D.pedGroups[group].labels, 'Hair'); });
override('gang_horses', () => {
  UI.title('Horses Of The Gang');
  if (UI.looseRows()) return;
  for (const l of D.gangHorses) UI.action(l, () => toast(`Horse: ${l}`));
});
override('horse_look_page', () => {
  UI.title('Change Breed');
  UI.action('Its Own Look');
  UI.info('Only the looks change: it keeps its bond, its saddle and what it can do');
  UI.submenu('Horses Of The Gang', P('gang_horses'));
  UI.separator();
  lookRows('horses', D.horses, 'Horse');
});

// Character outfits (src/character_outfits.c): the ones of Dutch as an example.
function characterOutfits(title) {
  UI.title(title);
  UI.subtitle('Dutch');
  if (UI.looseRows()) return;
  UI.action('Random Outfit', () => toast('Outfit changed'));
  UI.separator();
  for (const l of D.characterOutfits) UI.action(l, () => toast('Outfit changed'));
}
override('spawned_outfits', () => characterOutfits('Spawned Ped Outfits'));
override('outfits_page', () => characterOutfits('Inspector Outfits'));
override('character_outfits_player_page', () => characterOutfits('Character Outfits'));

function pedActions() {
  for (const a of D.pedActions) UI.action(a);
}

override('spawned_animations', () => {
  UI.title('Spawned Ped Animations');
  arrows('ped', true);
  targetLine('ped');
  animRows(false);
});

// Below Model in the horses and animals. For two models it goes to the other one in the list.
function genderRow(i) {
  const { genders, labels } = D.pedGroups[i], at = S.pedModel[i], names = ['Male', 'Female'], pages = 'Peds, Horses, Animals';
  if (!genders) return;
  if (Array.isArray(genders[at])) {
    if (S.genderOf === labels[at] && S.shownGender !== genders[at][0]) S.pedModel[i] = genders[at][1];   // changed on the row
    const now = S.pedModel[i], [gender, other] = genders[now];
    S.shownGender = gender;
    S.genderOf = labels[now];
    UI.opt('Gender', S, 'shownGender', names); UI.shared(pages);
    UI.info(`The ${gender ? 'male' : 'female'} one is ${labels[other]} in the list`);
  } else if (genders[at]) {
    UI.opt('Gender', S, 'gender', names); UI.shared(pages);
    UI.info('For all animals that come as both');
  } else {
    UI.text('Gender:  [ - ]'); UI.name('Gender');
    UI.setDisabled(true);
    UI.info('The game has only one look for this one');
  }
}

override('ped_menu', () => {
  const group = D.pedGroups[S.pedGroup];
  UI.title('Peds');
  arrows('ped');
  LIST('peds');
  UI.opt('Group', S, 'pedGroup', D.pedGroups.map(g => g.name), { counter: true });
  UI.opt('Model', S.pedModel, S.pedGroup, group.labels, { counter: true });
  UI.setList('peds', S.pedGroup * LIST_IDS + S.pedModel[S.pedGroup]);
  UI.onX('spawn', () => spawn('ped', group.labels[S.pedModel[S.pedGroup]]));
  genderRow(S.pedGroup);
  UI.toggle('Spawn As Enemy', V, 'spawner.c:s_enemy');
  UI.toggle('Freeze In Place', V, 'spawner.c:s_freeze');
  UI.action('Spawn', () => spawn('ped', group.labels[S.pedModel[S.pedGroup]]));
  UI.separator();
  UI.submenu('Legendary Animals', P('legendary_animals'));
  UI.submenu('Spawned Peds', P('spawned_peds'));
});

override('legendary_animals', () => {
  UI.title('Legendary Animals');
  arrows('ped');
  for (const l of D.legendaries) { UI.action(l, () => spawn('ped', l)); UI.listed('peds'); }
});

function objectCategory(cat) {
  return page('objects' + cat, () => {
    const c = D.objectGroups[cat], rows = D.objectPageRows, pages = Math.ceil(c.labels.length / rows);
    UI.title(c.name);
    arrows('object');
    if (S.objectPage[cat] < 1 || S.objectPage[cat] > pages) S.objectPage[cat] = 1;
    if (pages > 1) {
      UI.subtitle(`${c.labels.length} objects | page ${S.objectPage[cat]} of ${pages}`);
      UI.pages(S.objectPage, cat, pages);
    } else UI.subtitle(`${c.labels.length} objects`);
    const first = (S.objectPage[cat] - 1) * rows;
    for (const l of c.labels.slice(first, first + rows)) {
      const physics = hasPhysics(c.name, l);
      UI.action(l, () => spawn('object', l, physics)); UI.listed('objects');
      if (V['spawner.c:s_by_hand']) UI.info('Follows where you look, X: turn it and put it down');
      if (physics) physicsIcon(true);
    }
  });
}

override('objects_menu', () => {
  UI.title('Objects');
  arrows('object');
  LIST('objects');
  UI.check('Place By Hand', V['spawner.c:s_by_hand'], () => {
    const on = V['spawner.c:s_by_hand'] = V['spawner.c:s_by_hand'] ? 0 : 1;
    toast(on ? 'On: the object under the cursor follows where you look, X takes it' : 'Off: new objects are put down in front of you');
  });
  UI.info('See every object where you look while you scroll, X takes it');
  UI.check('Spawn Frozen', V['spawner.c:s_object_freeze'], () => {
    const on = V['spawner.c:s_object_freeze'] = V['spawner.c:s_object_freeze'] ? 0 : 1;
    toast(on ? 'On: new objects stay in place, even with physics' : 'Off: new objects with physics can be moved');
  });
  UI.check('Trigger Physics On Spawn', V['spawner.c:s_object_physics'], () => {
    const on = V['spawner.c:s_object_physics'] = V['spawner.c:s_object_physics'] ? 0 : 1;
    toast(!on ? 'Off: new objects are only placed on the ground'
      : V['spawner.c:s_object_freeze'] ? 'On, but Spawn Frozen keeps new objects in place'
        : 'On: new objects with physics drop at once, others stay in place');
  });
  physicsIcon(false);
  UI.submenu('Spawned Objects', P('spawned_objects'));
  UI.info(`${S.spawned.object.length} spawned  |  room for ${room('object')}`);
  UI.separator();
  D.objectGroups.forEach((c, i) => {
    UI.submenu(c.name, objectCategory(i));
    UI.info(`${c.labels.length} objects to choose from`);
  });
});

// ---- Placing by hand: in the game the objects follow the look, already while you scroll through a category;
// here only the rows do something. A new object is held like the last new one. ----
function carry(items, fresh = false, held = null, remember = !!held) {
  if (!items.length) { toast('Nothing to place'); return; }
  S.hand = { items, fresh, remember, turn: [...(held ? held.turn : [0, 0, 0])], move: [...(held ? held.move : [0, 0, 0])], drop: fresh ? V['spawner.c:s_object_physics'] : 0, froze: items.map(x => x.frozen) };
  const page = P('placing_page'), { remembered, stack } = UI.state;
  if (!remembered.has(page)) remembered.set(page, 1);   // the first time on ROTATE Z, later where it was
  if (stack.at(-1) !== page) UI.open(page);
}
function copy(items, held = null, remember = false) {
  if (items.length > room('object')) {
    toast(`${items.length} copies, but there is room for ${room('object')}: delete some first`);
    return false;
  }
  const made = items.map(x => ({ ...x, id: ++spawnId, picked: 0, pos: [...x.pos], rot: [...x.rot] }));
  S.spawned.object.push(...made);
  toast(`${made.length} ${made.length === 1 ? 'copy' : 'copies'}`);
  if (held) made.forEach(x => { x.rot = x.rot.map((v, i) => +(v - held.turn[i]).toFixed(3)); });   // turned already
  carry(made, true, held, remember);
  return true;
}
function putDown(again) {
  const h = S.hand, n = h.items.length;
  h.items.forEach(x => { x.rot = x.rot.map((v, i) => +(v + h.turn[i]).toFixed(3)); x.pos = x.pos.map((v, i) => +(v + h.move[i]).toFixed(3)); });
  S.hand = null;
  toast(`${n} ${kindName('object', n)} put down`);
  if (!again || !copy(h.items, { turn: n === 1 ? h.turn : [0, 0, 0], move: h.move }, h.remember)) UI.back();
}
// What several objects turn around. "Where I Stand" only makes sense on the Edit page.
const ORIGINS = ['Center Of Selection', 'Individual Origins', 'Last Selected', 'Where I Stand'];
function originRow(editing) {
  const key = 'placing.c:s_origin';
  if (editing) {
    UI.opt('Origin', V, key, ORIGINS);
    UI.info(['They turn as one around their middle', 'Every object turns on the spot', 'They turn around the one you selected last', 'They turn around you'][V[key]]);
    return;
  }
  const here = { get at() { return V[key] === 3 ? 0 : V[key]; }, set at(v) { V[key] = v; } };
  UI.opt('Origin', here, 'at', ORIGINS.slice(0, 3));
  UI.info(['They turn as one around their middle', 'Every object turns around its own middle', 'The one you selected last follows, the others turn around it'][here.at]);
}
function settleRows(h) {   // what happens when they are put down
  const fresh = h.fresh, can = h.items.filter(x => x.physics), frozen = h.items.every(x => !x.physics || x.frozen);
  const same = !can.length ? 'No physics here: always stays in place' : fresh ? 'The same setting as on the Objects page' : null;
  UI.check(fresh ? 'Spawn Frozen' : 'Freeze', frozen, () => {
    if (!can.length) { toast('No physics here: always stays in place'); return; }
    const on = frozen ? 0 : 1;
    can.forEach(x => { x.frozen = on; });
    if (fresh) V['spawner.c:s_object_freeze'] = on;
    toast(fresh ? (on ? 'On: new objects stay in place, even with physics' : 'Off: new objects with physics can be moved')
      : on ? 'Frozen: stays where you put it' : 'Not frozen: can be moved once you put it down');
  });
  UI.info(same || 'Stays where you put it');
  UI.check(fresh ? 'Trigger Physics On Spawn' : 'Trigger Physics', h.drop, () => {
    h.drop = h.drop ? 0 : 1;
    if (fresh) V['spawner.c:s_object_physics'] = h.drop;
    toast(!h.drop ? (fresh ? 'Off: new objects are only placed on the ground' : 'Off: stays where you put it until something moves it')
      : frozen ? (fresh ? 'On, but Spawn Frozen keeps new objects in place' : 'On, but Freeze keeps it in place')
        : fresh ? 'On: new objects with physics drop at once, others stay in place' : 'On: falls when you put it down');
  });
  UI.info(same || 'Falls when you put it down');
}
override('placing_page', () => {
  const h = S.hand;
  UI.title('Place Objects');
  if (!h) { UI.back(); return; }
  const help = h.fresh ? 'X puts it down, O cancels' : 'X puts it down, O puts it back';
  UI.subtitle(h.items.length === 1 ? h.items[0].name : `${h.items.length} objects`);
  const step = (list, key) => +list[V[key]];
  const change = (part, i, d) => { h[part][i] = +(h[part][i] + d).toFixed(3); if (h.remember) S.held[part][i] = h[part][i]; return false; };
  UI.opt('Rotate Step', V, 'spawner.c:s_rotate_step', D.rotateSteps);
  for (const i of [2, 0, 1]) {   // Z first: used the most
    UI.adjust(`ROTATE ${'XYZ'[i]}`, h.turn[i], step(D.rotateSteps, 'spawner.c:s_rotate_step'), d => change('turn', i, d), false, () => putDown(false));
    UI.info(help);
  }
  UI.separator();
  UI.opt('Move Step', V, 'spawner.c:s_move_step', D.moveSteps);
  for (const i of [0, 1, 2]) {
    UI.adjust(`MOVE ${'XYZ'[i]}`, h.move[i], step(D.moveSteps, 'spawner.c:s_move_step'), d => change('move', i, d), false, () => putDown(false));
    UI.info(V['placing.c:s_follow'] ? 'Away from the place in front of you, X puts it down' : 'Away from where you look, X puts it down');
  }
  UI.action('Reset Move And Rotate', () => { for (const part of [h, ...(h.remember ? [S.held] : [])]) { part.turn = [0, 0, 0]; part.move = [0, 0, 0]; } });
  UI.separator();
  UI.action('Put Down', () => putDown(false));
  UI.action('Put Down And Take A Copy', () => putDown(true));
  UI.info('For fences, chairs, a row of barrels...');
  UI.separator();
  settleRows(h);
  UI.separator();
  UI.opt('Follow', V, 'placing.c:s_follow', ['Where I Look', 'In Front Of Me']);
  if (V['placing.c:s_follow'] === 1) UI.adjust('Distance', S.distance ?? 4, 0.5, d => { S.distance = Math.min(50, Math.max(1, (S.distance ?? 4) + d)); return false; });
  if (h.items.length > 1) originRow(false);
});
P('placing_page').leave = () => {
  const h = S.hand;
  if (!h) return;
  S.hand = null;
  if (!h.fresh) h.items.forEach((x, i) => { x.frozen = h.froze[i]; });
  if (h.fresh) S.spawned.object = S.spawned.object.filter(x => !h.items.includes(x));
  toast(h.fresh ? 'Cancelled' : 'Put back');
};

wrap('model_group', i => {
  const grp = D.pedGroups[i];
  UI.title(grp.name);
  UI.opt('Model', S.pedModel, i, grp.labels, { counter: true }); UI.setList('models', i * LIST_IDS + S.pedModel[i]);
  UI.onX('change model', () => changeModel(i));
  genderRow(i);
  UI.action('Change Model', () => changeModel(i));
});

// ---- Animations --------------------------------------------------------------
function animRows(player) {
  UI.action('Stop All Animations');
  const pages = 'Animations, Spawned Ped Animations, Inspector Animations';
  UI.toggle('Loop Animations', V, 'anim.c:s_loop'); UI.shared(pages);
  UI.toggle('Play Sounds', V, 'anim.c:s_sound'); UI.shared(pages);
  if (player) UI.opt('Walk Style', V, 'anim.c:s_walk', D.walkStyles, { apply: () => toast(V['tuberculosis.c:s_on'] ? 'Walk style stays Weak in Tuberculosis Mode' : `Walk style: ${D.walkStyles[V['anim.c:s_walk']]}`) });
  UI.separator();
  if (player) { UI.submenu('Smoking', P('smoke_menu')); UI.icon('inventory_items', 'consumable_cigar'); }
  D.anims.forEach((a, i) => { UI.action(a); if (i === D.tbAnimCount - 1) UI.separator(); });
}

override('anim_menu', () => {
  UI.title('Animations');
  UI.submenu('Emotes', P('emotes_menu')); UI.icon('multiwheel_emotes', 'emote_action_boast');
  animRows(true);
});

wrap('emote_page', cat => {
  const c = D.emotes[cat];
  UI.title(c.name);
  for (const e of c.items) { UI.action(e.label); UI.icon('multiwheel_emotes', e.icon); }
});
wrap('online_emote_rows', (title, type) => {
  UI.title(title);
  for (const e of D.onlineEmotes[type]) { UI.action(e.label); UI.icon('multiwheel_emotes', e.icon); }
});
override('gun_spinning_page', () => {
  UI.title('Gun Spinning');
  UI.action('Stop Emote', A('anim_stop_emote'));
  UI.info('Draw a revolver or a pistol first, he spins it until you stop');
  UI.separator();
  for (const n of D.gunTricks) { UI.action(n); UI.icon('multiwheel_emotes', 'emote_gunspin_single'); }
});

// ---- Speech ------------------------------------------------------------------
function speechCategory(cat) {
  return page('speech' + cat, () => {
    const c = D.speech[cat], rows = D.pageRows, pages = Math.ceil(c.lines.length / rows);
    UI.title(c.name);
    if (S.speechPage[cat] < 1 || S.speechPage[cat] > pages) S.speechPage[cat] = 1;
    if (pages > 1) {
      UI.subtitle(`${c.lines.length} lines | page ${S.speechPage[cat]} of ${pages}`);
      UI.pages(S.speechPage, cat, pages);
    } else UI.subtitle(`${c.lines.length} lines`);
    const first = (S.speechPage[cat] - 1) * rows;
    for (const l of c.lines.slice(first, first + rows)) { UI.action(l, () => { S.lastSpeech = l; }); UI.listed('speech'); }
  });
}

override('speech_menu', () => {
  UI.title('Speech');
  if (S.lastSpeech) UI.subtitle(`${V['speech.c:s_loop'] ? 'Looping' : 'Last'}: ${S.lastSpeech}`);
  LIST('speech');
  UI.action('Stop Speech', () => { S.lastSpeech = null; });
  UI.toggle('Loop Speech', V, 'speech.c:s_loop');
  UI.opt('Style', V, 'speech.c:s_style', D.speechStyles);
  UI.separator();
  D.speech.forEach((c, i) => UI.submenu(c.name, speechCategory(i)));
});

// ---- Camera ------------------------------------------------------------------
const CAM = key => V[CAMERA + key];
const setCam = (key, v) => { V[CAMERA + key] = v; };
override('camera_free_page', () => {
  const c = S.camera, on = !!CAM('s_free');
  if (on && c.view >= 0) c.view = -1;   // one or the other
  UI.title('Free Cam');
  UI.toggleOpt('Free Cam', V, 'camera.c:s_free', V, 'camera.c:s_free_speed', D.cameraSpeeds);
  UI.info('Flies like No-Clip, you stay where you are. The sticks also work in here');
  UI.separator();
  const go = leave => () => { c.before = true; if (leave) setCam('s_free', 0); toast('Teleport complete'); };
  UI.action('Teleport Me Here', go(false), on);
  UI.info(`To the ground below the camera, which stays (${KEY.Triangle})`);
  UI.action('Teleport Me Here And Leave', go(true), on);
  UI.action('Back To Where I Was', () => toast('Teleport complete'), c.before);
  UI.info('Undoes the last teleport from here');
  UI.action('Bring The Camera To Me', null, on);
  UI.separator();
  UI.toggle('Camera Stays, I Walk', V, 'camera.c:s_walk');
  UI.shared('Free Cam, Camera Flight, Watch Someone');
  UI.info(`Play on in front of your own camera (${KEY.Right})`);
  UI.toggle('Hide HUD And Map', V, 'camera.c:s_free_no_hud');
  UI.info(`Only in the Free Cam, while the menu is closed (${KEY.Down})`);
  UI.toggle('Always Look At Me', V, 'camera.c:s_look_me');
  UI.toggle('Move Along With Me', V, 'camera.c:s_with_me');
  UI.info('Together with Camera Stays: your own angle for playing');
  UI.separator();
  UI.opt('Smooth Flying', V, 'camera.c:s_smooth', D.cameraSmooth);
  UI.int('Look Speed', V, 'camera.c:s_look_speed', 1, 10, 1);
  UI.toggle('Invert Up / Down', V, 'camera.c:s_invert');
  UI.toggle('Show The Buttons', V, 'camera.c:s_buttons');
});

override('camera_views_page', () => {
  const c = S.camera, own = c.numbers[c.view];
  if (CAM('s_free')) c.view = -1;
  UI.title('Views');
  D.cameraViews.forEach((v, i) => {
    UI.check(v.name, c.view === i, () => {
      c.view = c.view === i ? -1 : i;
      setCam('s_free', 0);
      if (c.view === i) toast(v.name);
    });
    UI.info(v.info);
  });
  if (c.view < 0) return;
  const name = D.cameraViews[c.view].name, has = (...names) => names.includes(name);
  if (!has('Through The Eyes', 'TV Broadcast')) UI.separator();
  const change = (key, low, high) => d => { own[key] = Math.min(high, Math.max(low, +(own[key] + d).toFixed(1))); return false; };
  if (has('Orbit', 'Top Down', 'Side View', 'Face To Face', 'Boot Cam')) UI.adjust('Distance (m)', own.distance, 0.5, change('distance', 0.5, 150));
  if (has('Orbit', 'Side View', 'Face To Face', 'Boot Cam')) UI.adjust('Height (m)', own.height, 0.1, change('height', -1, 50));
  if (has('Orbit')) UI.int('Speed (degrees / s)', V, 'camera.c:s_orbit_speed', -180, 180, 5);
  if (has('Top Down', 'Side View', 'Vertigo')) UI.int('Direction (degrees)', V, 'camera.c:s_view_yaw', 0, 345, 15);
});

override('camera_flight_page', () => {
  const c = S.camera;
  UI.title('Camera Flight');
  UI.action('Start The Flight', () => toast(c.points.length < 2 ? 'Add at least 2 points first' : 'Flight started'));
  UI.name('Start / Stop The Flight');
  UI.info('Flies smoothly through all points, with their angle and zoom');
  UI.action('Add This Picture As A Point', () => {
    if (c.points.length === 32) { toast('No more than 32 points'); return; }
    c.points.push(4 + 9 * c.points.length);
    toast(`Flight point ${c.points.length} added`);
  });
  UI.info(`What you see right now. In the Free Cam: ${KEY.Left}`);
  UI.int('Seconds Per Point', V, 'camera.c:s_point_seconds', 1, 60, 1);
  UI.opt('Repeat', V, 'camera.c:s_repeat', D.cameraRepeat);
  UI.toggle('Always Look At Me', V, 'camera.c:s_flight_me');
  UI.toggle('I Can Walk Meanwhile', V, 'camera.c:s_walk');
  UI.shared('Free Cam, Camera Flight, Watch Someone');
  UI.info('Stay near the flight then, the world is only loaded around you');
  UI.action('Remove All Points', () => { c.points.length = 0; toast('All flight points removed'); }, c.points.length > 0);
  UI.separator();
  c.points.forEach((m, i) => {
    UI.action(`Point ${i + 1} (${m} m away)`, () => { setCam('s_free', 1); toast('Free Cam'); });
    UI.info('X: go there with the Free Cam');
    UI.setRemove(() => { c.points.splice(i, 1); });
  });
});

override('camera_watch_page', () => {
  const c = S.camera, back = 'The camera is back with you';
  UI.title('Watch Someone');
  UI.subtitle(c.target ? 'Views and Free Cam are about them now' : 'The camera is with you');
  UI.check('Me', !c.target, () => { c.target = 0; toast(back); });
  UI.toggle('I Can Walk Meanwhile', V, 'camera.c:s_walk');
  UI.shared('Free Cam, Camera Flight, Watch Someone');
  UI.separator();
  if (UI.looseRows()) return;
  if (NEARBY[UI.cursorRow()]) UI.marks([0]);
  for (const [m, name] of NEARBY)
    UI.check(`(${m}m) ${name}`, c.target === m, () => { c.target = c.target === m ? 0 : m; toast(c.target ? 'The camera watches someone else now' : back); });
});

// ---- World -------------------------------------------------------------------
const daysIn = (m, y) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const EPOCH_1899 = Date.UTC(1899, 0, 1);
// The game clock runs like the game's: one minute every 2 real seconds (a 48-minute day),
// held while Freeze Time is on.
function gameClock() {
  const c = S.clock, now = performance.now();
  if (c.at && !V['g_feat.freeze_time']) c.minutes += (now - c.at) / 2000;
  c.at = now;
  return new Date(EPOCH_1899 + Math.floor(c.minutes) * 60000);
}
function setGameClock(year, month, day, hour, minute) {
  S.clock.minutes = (Date.UTC(year, month - 1, day, hour, minute) - EPOCH_1899) / 60000;
}
override('worldtime_page', () => {
  const now = gameClock(), wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = v => String(v).padStart(2, '0');
  // X on one of the rows: only this part of the time or date changes
  const setTime = (hour, minute) => {
    setGameClock(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(), hour, minute);
    toast(`Time set to ${pad(hour)}:${pad(minute)}`);
  };
  const setDate = (year, month, day) => {
    day = Math.min(day, daysIn(month, year));
    setGameClock(year, month, day, now.getUTCHours(), now.getUTCMinutes());
    toast(`Date set to ${day} ${mo[month - 1]} ${year}`);
  };
  UI.title('Weather & Time');
  UI.subtitle(`${wd[now.getUTCDay()]} ${now.getUTCDate()} ${mo[now.getUTCMonth()]} ${now.getUTCFullYear()}  ` +
              `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}`);
  const maxDay = daysIn(V.g_cfg_date_month, V.g_cfg_date_year);
  if (V.g_cfg_date_day > maxDay) V.g_cfg_date_day = maxDay;
  UI.toggle('Lock Weather', V, 'g_feat.lock_weather');
  UI.opt('Weather', V, 'g_cfg_weather_idx', D.weather);
  UI.onX('apply', () => toast('Applied weather'));
  UI.action('Apply Weather', () => toast('Applied weather'));
  UI.separator();
  UI.toggle('Freeze Time', V, 'g_feat.freeze_time');
  UI.int('Hour', V, 'g_cfg_hour', 0, 23, 1);
  UI.onX('apply hour', () => setTime(V.g_cfg_hour, now.getUTCMinutes()));
  UI.int('Minute', V, 'g_cfg_minute', 0, 59, 1);
  UI.onX('apply minute', () => setTime(now.getUTCHours(), V.g_cfg_minute));
  UI.action('Apply Time', () => {
    setGameClock(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(), V.g_cfg_hour, V.g_cfg_minute);
    toast('Applied time');
  });
  UI.separator();
  UI.int('Day', V, 'g_cfg_date_day', 1, maxDay, 1);
  UI.onX('apply day', () => setDate(now.getUTCFullYear(), now.getUTCMonth() + 1, V.g_cfg_date_day));
  UI.int('Month', V, 'g_cfg_date_month', 1, 12, 1);
  UI.onX('apply month', () => setDate(now.getUTCFullYear(), V.g_cfg_date_month, now.getUTCDate()));
  UI.int('Year', V, 'g_cfg_date_year', 1890, 1920, 1);
  UI.onX('apply year', () => setDate(V.g_cfg_date_year, now.getUTCMonth() + 1, now.getUTCDate()));
  UI.action('Apply Date', () => {
    setGameClock(V.g_cfg_date_year, V.g_cfg_date_month, V.g_cfg_date_day, now.getUTCHours(), now.getUTCMinutes());
    toast('Applied date');
  });
});

function nearby() { return NEARBY.filter(([m]) => m <= S.radius); }

override('inspector_menu', () => {
  const rows = nearby();
  for (const h of [...S.selected]) if (!rows.some(r => r[0] === h)) S.selected.delete(h);
  UI.title('Inspector');
  UI.subtitle(`${rows.length} in range  |  ${S.selected.size} selected`);
  UI.toggle('Apply To All', S, 'applyAll');
  UI.int('Radius (m)', S, 'radius', 1, 150, 1);
  UI.submenu('Filter', P('filter_page'));
  UI.submenu('Actions', P('actions_page'));
  UI.action('Possess Nearest Ped'); UI.shared('Model Changer, Inspector'); UI.onCursor([0]);
  UI.action('Hogtie Nearest Ped'); UI.onCursor([0]);
  UI.action('Deselect All', () => S.selected.clear(), S.selected.size > 0);
  UI.separator();
  if (UI.looseRows()) return;
  if (!rows.length) { UI.text('No peds in range'); UI.setDisabled(true); return; }
  const hover = rows[UI.cursorRow()], others = rows.some(r => r !== hover && (S.applyAll || S.selected.has(r[0])));
  UI.marks([...(hover ? [0] : []), ...(others ? [2] : [])]);
  for (const [m, name] of rows)
    UI.check(`(${m}m) ${name}`, S.selected.has(m), () => { S.selected.has(m) ? S.selected.delete(m) : S.selected.add(m); });
});

override('filter_page', () => {
  UI.title('Inspector Filter');
  D.inspectorFilters.forEach((l, i) => {
    UI.check(l, !!S.filter[i], () => { S.filter[i] = S.filter[i] ? 0 : 1; });
    if (i === 0 || i === 5) UI.separator();
  });
});

function targetSubtitle() {
  const n = S.applyAll ? nearby().length : S.selected.size;
  UI.marks(n ? [2] : []);
  UI.subtitle(`Target: ${S.applyAll ? 'all ' + n + ' listed' : n + ' selected'} ped${n === 1 ? '' : 's'}`);
}

override('actions_page', () => {
  UI.title('Inspector Actions');
  targetSubtitle();
  UI.submenu('Animations', P('animations_page'));
  UI.submenu('Outfits', P('outfits_page'));
  UI.action('Possess');
  pedActions();
});

override('animations_page', () => {
  UI.title('Inspector Animations');
  targetSubtitle();
  animRows(false);
});

UI.start(P(window.COLT_ROOT));
