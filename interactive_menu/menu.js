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
  custom: D.outfits.map(() => 0), beard: D.beards.map(() => 0),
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
  saved: [], savedPage: 0, savedConfirm: null,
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

// ---- actions ---------------------------------------------------------------
const ACTIONS = {
  clear_bounties: () => toast('Bounties cleared: $0.00'),
  wagon_action: () => toast('No wagon: drive or spawn one first'),
  money_add: () => toast(`Added ${D.money[V.g_cfg_money_idx] ?? ''}`),
  money_remove: () => toast(`Removed ${D.money[V.g_cfg_money_idx] ?? ''}`),
  teleport_waypoint: () => toast('No waypoint set'),
  stop_emote: () => toast('Emote stopped'),
  spawn_train: () => toast(`Spawned ${D.trains[V['train.c:s_choice']] ?? 'train'}`),
};

// ---- Settings: the UI / toast position apply to the preview right away ----
override('settings_page', () => {
  UI.title('Settings');
  UI.opt('UI Position', UI.state, 'position', ['Right', 'Left']);
  UI.opt('Toast Position', UI.state, 'toastPosition', ['Bottom', 'Top']);
  UI.separator();
  UI.action('Save Config', () => toast('Config saved'));
  UI.action('Load Config', () => toast('Config loaded'));
  UI.action('Delete Config', () => toast('Config deleted'));
});

// ---- Player ------------------------------------------------------------------
override('honor_page', () => {
  const limit = D.honorLimit;
  const set = v => { S.honorNow = Math.max(-limit, Math.min(limit, v)); toast(`Honor set to ${S.honorNow}`); };
  UI.title('Honor');
  UI.int(`Honor (now ${S.honorNow})`, S, 'honorValue', -limit, limit, 5);
  UI.action('Apply Honor', () => set(S.honorValue));
  UI.action('Honor Max', () => set(limit));
  UI.action('Honor Min', () => set(-limit));
  UI.action('Honor 0', () => set(0));
  UI.toggle('Lock Honor', S, 'honorLock');
});

override('custom_outfit_page', () => {
  UI.title('Custom Clothing');
  D.outfits.forEach((c, i) => {
    UI.opt(c.label, S.custom, i, c.names, { apply: true });
    UI.setRemove(() => toast(`${c.label} removed`));
  });
  UI.action('Apply All Clothing');
});

override('beard_page', () => {
  UI.title('Beard & Face Hair');
  D.beards.forEach((c, i) => {
    UI.opt(c.label, S.beard, i, c.names, { apply: true });
    UI.setRemove(() => toast(`${c.label} removed`));
  });
  UI.action('Apply all Facial Hair');
  UI.action('Shave Clean');
});

// ---- Inventory ---------------------------------------------------------------
function addOwned(name, count) {
  const o = S.owned.find(x => x.name === name);
  if (o) o.count = Math.min(99, o.count + count); else S.owned.push({ name, count: Math.min(99, count) });
}

override('manage_inventory', () => {
  UI.title('Manage Inventory');
  if (!S.owned.length) { UI.subtitle('No listed items in your satchel'); return; }
  const rows = D.pageRows, pages = Math.ceil(S.owned.length / rows);
  if (S.ownedPage < 1 || S.ownedPage > pages) S.ownedPage = 1;
  if (pages > 1) {
    UI.subtitle(`${S.owned.length} items | page ${S.ownedPage} of ${pages}`);
    UI.int('Page', S, 'ownedPage', 1, pages, 1);
    UI.separator();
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
    UI.int('Page', S.invPage, cat, 1, pages, 1);
    UI.separator();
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
  });
}

override('inventory_menu', () => {
  UI.title('Inventory');
  UI.submenu('Manage Inventory', P('manage_inventory'));
  UI.toggle('Infinite Consumables', V, 'inventory.c:s_infinite');
  UI.int('Amount', V, 'inventory.c:s_amount', 1, 99, 1);
  UI.separator();
  D.inventory.forEach((c, i) => UI.submenu(c.name, page('inv' + i, () => inventoryCategory(i))));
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
    if (!list.length) { UI.action('Nothing spawned', null, false); return; }
    const order = (a, b) => (S.spawnedSort[kind] && a.dist - b.dist) || b.id - a.id;   // else newest first
    const rows = D.spawnedPageRows, pages = Math.ceil(list.length / rows);
    S.spawnedPage[kind] = Math.min(Math.max(S.spawnedPage[kind], 1), pages);
    if (pages > 1) {
      UI.int('Page', S.spawnedPage, kind, 1, pages, 1);
      UI.separator();
    }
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
  UI.opt('Model', V, 'spawner.c:s_wagon', D.wagons, { counter: true });
  UI.action('Spawn', () => spawn('wagon', D.wagons[V['spawner.c:s_wagon']]));
  UI.separator();
  UI.submenu('Spawned Wagons', P('spawned_wagons'));
});

override('spawned_ped_actions', () => {
  UI.title('Spawned Ped Actions');
  arrows('ped', true);
  targetLine('ped');
  UI.submenu('Animations', P('spawned_animations'));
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
  if (!t.length) { UI.action('Nothing spawned', null, false); return; }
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

// ---- Teleport > Saved Positions (the list lives in SavedPositions.txt in game) ----
override('saved_positions_page', () => {
  const PER_PAGE = 50, list = S.saved;
  UI.title('Saved Positions');
  UI.action('Save Current Position', () => {
    let n = list.length + 1;
    while (list.some(p => p.name === `Position ${n}`)) n++;
    list.push({ name: `Position ${n}` });
    S.savedPage = Math.floor((list.length - 1) / PER_PAGE);
    toast(`Saved as Position ${n}`);
  });
  const pages = Math.ceil(list.length / PER_PAGE);
  S.savedPage = Math.max(0, Math.min(S.savedPage, pages - 1));
  if (pages > 1) UI.opt('Page', S, 'savedPage', Array.from({ length: pages }, (_, i) => `${i + 1}/${pages}`));
  UI.separator();
  if (!list.length) { UI.text('No saved positions yet'); return; }
  for (const p of list.slice(S.savedPage * PER_PAGE, (S.savedPage + 1) * PER_PAGE)) {
    UI.action(p.name, () => toast('Loading teleport destination...'));
    UI.setRemove(() => {
      const c = S.savedConfirm;
      if (!c || c.entry !== p || performance.now() - c.at > 2500) {
        S.savedConfirm = { entry: p, at: performance.now() };
        toast(`Press Square again to delete ${p.name}`);
        return;
      }
      S.savedConfirm = null;
      list.splice(list.indexOf(p), 1);
      toast(`Deleted ${p.name}`);
    });
    UI.setRename(() => {        // in game: the system keyboard
      const name = (window.prompt('New name', p.name) ?? '').trim().slice(0, 31);
      if (!name) { toast('Rename cancelled'); return; }
      p.name = name;
      toast(`Renamed to ${name}`);
    });
  }
});

function pedActions() {
  for (const a of D.pedActions) UI.action(a);
}

override('spawned_animations', () => {
  UI.title('Spawned Ped Animations');
  arrows('ped', true);
  targetLine('ped');
  animRows(false);
});

override('ped_menu', () => {
  const group = D.pedGroups[S.pedGroup];
  UI.title('Peds');
  arrows('ped');
  UI.opt('Group', S, 'pedGroup', D.pedGroups.map(g => g.name), { counter: true });
  UI.opt('Model', S.pedModel, S.pedGroup, group.labels, { counter: true });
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
  for (const l of D.legendaries) UI.action(l, () => spawn('ped', l));
});

function objectCategory(cat) {
  return page('objects' + cat, () => {
    const c = D.objectGroups[cat], rows = D.objectPageRows, pages = Math.ceil(c.labels.length / rows);
    UI.title(c.name);
    arrows('object');
    if (S.objectPage[cat] < 1 || S.objectPage[cat] > pages) S.objectPage[cat] = 1;
    if (pages > 1) {
      UI.subtitle(`${c.labels.length} objects | page ${S.objectPage[cat]} of ${pages}`);
      UI.int('Page', S.objectPage, cat, 1, pages, 1);
      UI.separator();
    } else UI.subtitle(`${c.labels.length} objects`);
    const first = (S.objectPage[cat] - 1) * rows;
    for (const l of c.labels.slice(first, first + rows)) {
      const physics = hasPhysics(c.name, l);
      UI.action(l, () => spawn('object', l, physics));
      if (V['spawner.c:s_by_hand']) UI.info('Follows where you look, X: turn it and put it down');
      if (physics) physicsIcon(true);
    }
  });
}

override('objects_menu', () => {
  UI.title('Objects');
  arrows('object');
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
  UI.opt('Model', S.pedModel, i, grp.labels, { counter: true });
  UI.action('Change Model', () => toast(`Model: ${grp.labels[S.pedModel[i]]}`));
});

// ---- Animations --------------------------------------------------------------
function animRows(player) {
  UI.action('Stop All Animations');
  UI.toggle('Loop Animations', V, 'anim.c:s_loop');
  UI.toggle('Play Sounds', V, 'anim.c:s_sound');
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

// ---- Speech ------------------------------------------------------------------
function speechCategory(cat) {
  return page('speech' + cat, () => {
    const c = D.speech[cat], rows = D.pageRows, pages = Math.ceil(c.lines.length / rows);
    UI.title(c.name);
    if (S.speechPage[cat] < 1 || S.speechPage[cat] > pages) S.speechPage[cat] = 1;
    if (pages > 1) {
      UI.subtitle(`${c.lines.length} lines | page ${S.speechPage[cat]} of ${pages}`);
      UI.int('Page', S.speechPage, cat, 1, pages, 1);
      UI.separator();
    } else UI.subtitle(`${c.lines.length} lines`);
    const first = (S.speechPage[cat] - 1) * rows;
    for (const l of c.lines.slice(first, first + rows)) UI.action(l, () => { S.lastSpeech = l; });
  });
}

override('speech_menu', () => {
  UI.title('Speech');
  if (S.lastSpeech) UI.subtitle(`${V['speech.c:s_loop'] ? 'Looping' : 'Last'}: ${S.lastSpeech}`);
  UI.action('Stop Speech', () => { S.lastSpeech = null; });
  UI.toggle('Loop Speech', V, 'speech.c:s_loop');
  UI.opt('Style', V, 'speech.c:s_style', D.speechStyles);
  UI.separator();
  D.speech.forEach((c, i) => UI.submenu(c.name, speechCategory(i)));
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
  UI.title('Weather & Time');
  UI.subtitle(`${wd[now.getUTCDay()]} ${now.getUTCDate()} ${mo[now.getUTCMonth()]} ${now.getUTCFullYear()}  ` +
              `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}`);
  const maxDay = daysIn(V.g_cfg_date_month, V.g_cfg_date_year);
  if (V.g_cfg_date_day > maxDay) V.g_cfg_date_day = maxDay;
  UI.toggle('Lock Weather', V, 'g_feat.lock_weather');
  UI.opt('Weather', V, 'g_cfg_weather_idx', D.weather);
  UI.action('Apply Weather', () => toast('Applied weather'));
  UI.separator();
  UI.toggle('Freeze Time', V, 'g_feat.freeze_time');
  UI.int('Hour', V, 'g_cfg_hour', 0, 23, 1);
  UI.int('Minute', V, 'g_cfg_minute', 0, 59, 1);
  UI.action('Apply Time', () => {
    setGameClock(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(), V.g_cfg_hour, V.g_cfg_minute);
    toast('Applied time');
  });
  UI.separator();
  UI.int('Day', V, 'g_cfg_date_day', 1, maxDay, 1);
  UI.int('Month', V, 'g_cfg_date_month', 1, 12, 1);
  UI.int('Year', V, 'g_cfg_date_year', 1890, 1920, 1);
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
  UI.action('Deselect All', () => S.selected.clear(), S.selected.size > 0);
  UI.separator();
  if (!rows.length) { UI.action('No peds in range', null, false); return; }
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
  pedActions();
});

override('animations_page', () => {
  UI.title('Inspector Animations');
  targetSubtitle();
  animRows(false);
});

UI.start(P(window.COLT_ROOT));
