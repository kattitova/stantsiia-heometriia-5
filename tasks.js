// Tasks of the station «Геометрія-5». Each task is data plus a small 3D scene; task.html runs it.
// x = a (gold, length), z = b (cyan, width), y = c (green, height). 1 unit of size = 1 world unit.
window.TASKS = {};
(function () {
const T = window.TASKS;
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// a glass box with dimension lines, labels, unit cubes and water
function boxScene(K, o) {
  const {a, b, c} = o, X = {a, b, c}, s = o.cell || 1;
  X.box = K.glassBox(K.root, a, c, b, o.box || {three: true});
  if (o.dims !== false) {
    X.dA = K.dimLine(K.root, K.C.a, [-a / 2, .25, b / 2 + 1.9], [a / 2, .25, b / 2 + 1.9], [0, 1, 0], o.ta || 0);
    X.dB = K.dimLine(K.root, K.C.b, [a / 2 + 1.9, .25, -b / 2], [a / 2 + 1.9, .25, b / 2], [0, 1, 0], o.tb || 0);
    X.dC = K.dimLine(K.root, K.C.c, [a / 2 + 1.3, 0, b / 2 + 1.3], [a / 2 + 1.3, c, b / 2 + 1.3], [1, 0, -1], o.tc || 0);
    X.lA = K.label('a', X.dA.mid.clone().add(K.V3(0, -.9, .9)), o.la || '', 'a');
    X.lB = K.label('b', X.dB.mid.clone().add(K.V3(1.4, -.6, 0)), o.lb || '', 'b');
    X.lC = K.label('c', X.dC.mid.clone().add(K.V3(1.5, 0, 1)), o.lc || '', 'c');
    X.ticks = v => { X.dA.marks.visible = X.dB.marks.visible = X.dC.marks.visible = v; };
  }
  if (o.cubes) {
    const na = Math.round(a / s), nb = Math.round(b / s), nc = Math.round(c / s), per = na * nb;
    X.per = per; X.total = per * nc;
    const cA = new K.THREE.Color(0x8fe3ff), cB = new K.THREE.Color(0x5cc0f5);
    X.cubes = K.cubeSet(K.root, X.total, s, i => [-a / 2 + s / 2 + s * (i % na), s / 2 + s * Math.floor(i / per), -b / 2 + s / 2 + s * Math.floor((i % per) / na)],
      i => { const lay = Math.floor(i / per), row = Math.floor((i % per) / na); return (lay % 2 ? cB : cA).clone().offsetHSL(0, 0, row % 2 ? -.04 : 0).getHex(); });
  }
  if (o.water) { X.water = K.water(K.root, a, b, c); X.lW = K.label('w', K.V3(0, c + 2.6, 0), ''); X.lW.show(false); }
  return X;
}
// one big highlighted cube (for "1 m³", "1 dm³" and similar)
function unitCube(K, size, color, pos) { const g = new K.THREE.Group(); K.root.add(g); K.solidBox(g, size, size, size, color, {line: .08}); g.position.set(...pos); g.visible = false; return g; }
// what a question points at blinks bright pink with a bright border, and shows through the shape; found answers are steady green
const HL = 0xff3d8b, OKC = 0x5be37f;
let pulseOn = false; const pulses = [];
function pulse(K, mat, base) {
  pulses.push({mat, base});
  if (!pulseOn) { pulseOn = true; K.tickers.push(now => { const k = .8 + .2 * Math.sin(now / 160); /* pulses but never fades out */ for (const p of pulses) p.mat.opacity = p.base * k; }); }
}
function hlMat(K, color, op, blink) { const m = new K.THREE.MeshBasicMaterial({color, transparent: true, opacity: op, depthTest: false, depthWrite: false, side: K.THREE.DoubleSide}); if (blink) pulse(K, m, op); return m; }
function hlRod(K, a, b, color, r, blink, parent) {
  const len = a.distanceTo(b), m = new K.THREE.Mesh(new K.THREE.CylinderGeometry(r, r, len, 12), hlMat(K, color, 1, blink)); m.renderOrder = 16;
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(K.V3(0, 1, 0), b.clone().sub(a).normalize()); (parent || K.root).add(m); m.visible = false; return m;
}
function hlFace(K, pts, color, blink) {
  const m = quad(K, pts, color, .38); m.material = hlMat(K, color, .38, blink); m.renderOrder = 14;
  for (let i = 0; i < 4; i++) { const r = hlRod(K, pts[i], pts[(i + 1) % 4], color, .26, blink, m); r.visible = true; }
  return m;
}
function hlDot(K, p, color) { const m = new K.THREE.Mesh(new K.THREE.SphereGeometry(.85, 18, 14), hlMat(K, color, 1, true)); m.renderOrder = 16; m.position.copy(p); K.root.add(m); m.visible = false; return m; }
function quad(K, pts, color, op = .5) {
  const g = new K.THREE.BufferGeometry(), v = [];
  for (const i of [0, 1, 2, 0, 2, 3]) v.push(pts[i].x, pts[i].y, pts[i].z);
  g.setAttribute('position', new K.THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  const m = new K.THREE.Mesh(g, new K.THREE.MeshBasicMaterial({color, transparent: true, opacity: op, side: K.THREE.DoubleSide, depthWrite: false}));
  K.root.add(m); m.visible = false; return m;
}
function rod(K, a, b, color, r = .32, parent) {
  const len = a.distanceTo(b), m = K.mesh(new K.THREE.CylinderGeometry(r, r, len, 12), K.toon(color), parent || K.root, 0, 0, 0, .06);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(K.V3(0, 1, 0), b.clone().sub(a).normalize()); m.visible = false; return m;
}
function dot(K, p, color, r = .6) { const m = K.mesh(new K.THREE.SphereGeometry(r, 16, 12), K.toon(color), K.root, p.x, p.y, p.z, .06); m.visible = false; return m; }
// the 8 corners of a box a (x) × c (y) × b (z), by letter
function corners(K, a, b, c, names) {
  const P = {}, x = a / 2, z = b / 2;
  const at = [[-x, 0, z], [x, 0, z], [x, c, z], [-x, c, z], [-x, 0, -z], [x, 0, -z], [x, c, -z], [-x, c, -z]];
  names.forEach((n, i) => { P[n] = K.V3(...at[i]); });
  return P;
}
// letters at the corners; a corner that the camera cannot see (all its faces turned away) gets a pale dashed label
function vLabels(K, P, cy) {
  const L = {};
  for (const n in P) { const d = P[n].clone(); d.x += Math.sign(d.x) * .9; d.z += Math.sign(d.z) * .6; d.y += d.y > cy ? .8 : -.5; L[n] = K.label('n vx', d, n); }
  const cam = K.V3(0, 0, 0);
  K.tickers.push(() => {
    cam.copy(K.camera.position);
    for (const n in P) {
      const p = P[n], seen = (cam.x - p.x) * Math.sign(p.x) > 0 || (cam.z - p.z) * Math.sign(p.z) > 0 || (cam.y - p.y) * Math.sign(p.y - cy) > 0;
      L[n].d.classList.toggle('far', !seen);
    }
  });
  return L;
}
// a box made of 6 coloured panels that unfolds into a net: fold(0) = box, fold(1) = net
function netBox(K, a, b, c, cols) {
  const T3 = K.THREE, th = .14, root = new T3.Group(); K.root.add(root);
  // flat colours without light: a panel lying face-up under the lamp would otherwise turn pale and lose its colour name
  const slab = (w, h, d, col, parent, x, y, z) => K.mesh(K.RB(w, h, d, .06, 2), new T3.MeshBasicMaterial({color: col}), parent, x, y, z, .05);
  const piv = (x, y, z, parent) => { const g = new T3.Group(); g.position.set(x, y, z); (parent || root).add(g); return g; };
  const bottom = slab(a, th, b, cols[0], root, 0, th / 2, 0);
  const pF = piv(0, 0, b / 2), pB = piv(0, 0, -b / 2), pR = piv(a / 2, 0, 0), pL = piv(-a / 2, 0, 0);
  const front = slab(a, c, th, cols[1], pF, 0, c / 2, -th / 2), back = slab(a, c, th, cols[1], pB, 0, c / 2, th / 2);
  const right = slab(th, c, b, cols[2], pR, -th / 2, c / 2, 0), left = slab(th, c, b, cols[2], pL, th / 2, c / 2, 0);
  const pT = piv(0, c, 0, pB); const top = slab(a, th, b, cols[0], pT, 0, -th / 2, b / 2);
  const o = {root, faces: {bottom, front, back, right, left, top}, t: 0,
    fold(t) { o.t = t; const q = Math.PI / 2 * t; pF.rotation.x = q; pB.rotation.x = -q; pR.rotation.z = -q; pL.rotation.z = q; pT.rotation.x = -q; },
    to(t, d = 1800, done) { const t0 = o.t; K.anim(d, k => o.fold(t0 + (t - t0) * K.ease(k)), done); }};
  // centres of the faces in the flat net (for labels)
  o.flat = {bottom: K.V3(0, .3, 0), front: K.V3(0, .3, b / 2 + c / 2), back: K.V3(0, .3, -b / 2 - c / 2), top: K.V3(0, .3, -b / 2 - c - b / 2), right: K.V3(a / 2 + c / 2, .3, 0), left: K.V3(-a / 2 - c / 2, .3, 0)};
  return o;
}
// edges hidden behind a solid shape: grey dashes drawn on top, like the dashed lines in the textbook
function dashedEdges(K, P, cy, pairs) {
  const T3 = K.THREE, mat = new T3.MeshBasicMaterial({color: 0xb7c3d6, depthTest: false, depthWrite: false, transparent: true, opacity: .95});
  const up = K.V3(0, 1, 0), list = pairs.map(([u, v]) => {
    const a = P[u], b = P[v], g = new T3.Group(), len = a.distanceTo(b), dir = b.clone().sub(a).normalize(), n = Math.max(2, Math.round(len / .75));
    for (let i = 0; i < n; i++) {
      const m = new T3.Mesh(new T3.CylinderGeometry(.09, .09, len / n * .55, 8), mat); m.renderOrder = 10;
      m.position.copy(a).addScaledVector(dir, (i + .5) * len / n); m.quaternion.setFromUnitVectors(up, dir); g.add(m);
    }
    K.root.add(g);
    // the two faces that meet at this edge: normals along the axes where the edge does not run
    const mid = a.clone().add(b).multiplyScalar(.5), c = K.V3(0, cy, 0), ns = [];
    for (const ax of ['x', 'y', 'z']) if (Math.abs(a[ax] - b[ax]) < 1e-6) { const nn = K.V3(0, 0, 0); nn[ax] = Math.sign(mid[ax] - c[ax]); ns.push(nn); }
    return {g, mid, ns};
  });
  const tmp = K.V3(0, 0, 0);
  K.tickers.push(() => { for (const e of list) { tmp.copy(K.camera.position).sub(e.mid); e.g.visible = e.ns.every(n => tmp.dot(n) <= 0); } });
}
function ladybug(K) {
  const T3 = K.THREE, g = new T3.Group(); K.root.add(g);
  const body = K.mesh(new T3.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), K.toon(0xff3b4e), g, 0, 0, 0, .05); body.scale.set(1, .7, 1.2);
  K.mesh(new T3.SphereGeometry(.5, 14, 10), K.toon(0x1a1a24), g, 0, .15, 1.15, .04);
  for (const [x, z] of [[.45, .35], [-.45, .35], [.5, -.45], [-.5, -.45], [0, -.05]]) K.mesh(new T3.SphereGeometry(.18, 10, 8), K.toon(0x1a1a24), g, x, .55, z, 0);
  // drawn after the grey dashes of hidden edges, so a dash never crosses the ladybug; the depth test still hides it behind the cube
  g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.renderOrder = 20; } });
  g.scale.setScalar(.9); g.visible = false;
  g.place = (p, n) => { g.position.copy(p); g.quaternion.setFromUnitVectors(K.V3(0, 1, 0), n.clone().normalize()); g.visible = true; };
  return g;
}
const F = (...rows) => rows.filter(Boolean).map((r, i) => i === 0 ? `<div class="f disp">${r}</div>` : r.startsWith('=') ? `<div class="tot disp">${r.slice(1)}</div>` : `<div class="r">${r}</div>`).join('');

// ---------------- 682: tons of water in a 6 × 4 × 5 m tank ----------------
T[682] = {
  mod: 6, modName: 'Резервуари води',
  cond: 'Резервуар для води має форму прямокутного паралелепіпеда, виміри якого дорівнюють <b class="ka">6 м</b>, <b class="kb">4 м</b> і <b class="kc">5 м</b>. Скільки тонн води вміщує цей резервуар, якщо маса 1 л води становить 1 кг?',
  steps: ['Розбираємось', 'Об\'єм', '1 м³ = 1 т', 'Відповідь'],
  planCards: [{t: 'Знайти об\'єм резервуара в м³', s: 'Об\'єм', need: []}, {t: 'З\'ясувати, скільки важить 1 м³ води', s: '1 м³ = 1 т', need: []},
    {t: 'Знайти масу всієї води в тоннах', s: 'Відповідь', need: [0, 1], h: 'Щоб знайти масу всієї води, треба знати, скільки в резервуарі м³ і скільки важить кожен 1 м³.'}],
  planExtra: {t: 'Знайти суму довжин усіх ребер резервуара', h: 'Довжина ребер не підкаже, скільки води вміщує резервуар. Ця дія тут зайва.'},
  build(K) {
    const X = boxScene(K, {a: 12, b: 8, c: 10, cell: 2, cubes: true, water: true, ta: 6, tb: 4, tc: 5, la: '6 м', lb: '4 м', lc: '5 м'});
    X.one = unitCube(K, 2, K.C.org, [-5, 9.4 + 1.2, 3]);
    X.lOne = K.label('o', K.V3(-5, 13.6, 3), '1 м³ = 1000 л = 1 т').show(false);
    return X;
  },
  state(K, X, i) {
    X.water.setNow(0); X.lW.show(false); X.one.visible = false; X.lOne.show(false); X.ticks(i >= 2);
    X.cubes.hide(); if (i >= 2 && i < 5) X.cubes.set(120, 0);
    if (i >= 3 && i < 5) { X.one.visible = true; X.lOne.show(); }
    K.formula(F('V = <span class="ka">a</span> · <span class="kb">b</span> · <span class="kc">c</span>', i >= 3 && '=V = 6 · 4 · 5 = 120 м³', i >= 4 && '<span style="color:#ff8a2b">1 м³ води = 1 т</span>', i >= 5 && '=Маса = 120 т'));
    if (i >= 5) { X.water.setNow(10); X.lW.set('120 т').show(); }
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Я Біт. Що треба знайти в задачі?', opts: [
      {t: 'Скільки тонн важить вода, якою заповнили весь резервуар.', ok: true},
      {t: 'Скільки літрів вміщує резервуар, і на цьому все.', h: 'Літри - це лише половина шляху. У задачі питають масу води в тоннах.'},
      {t: 'Яка площа дна резервуара.', h: 'Дно - лише низ резервуара. А питають, скільки важить уся вода в ньому.'}]},
    {step: 2, kind: 'action', say: s => s.count ? 'Шар лежить. Клади наступні шари до самого верху.' : 'Заповнимо резервуар кубами по 1 м³. Поклади перший шар на дно: 4 ряди по 6 кубів.',
      btn: 'Покласти шар', all: 'Заповнити до верху', n: 5, countText: n => `Шарів: ${n}`,
      run(K, X, n, all) { X.cubes.set(24 * n, all ? 8 : 30); }},
    {step: 2, kind: 'input', say: 'Резервуар повний кубів. Скільки кубів по 1 м³ у ньому?', okHint: 'Так! V = 6 · 4 · 5 = 120 м³.',
      fields: [{pre: 'V =', post: 'м³', want: 120, hints: {24: '24 куби - це лише один шар: 6 · 4. А шарів 5.', 15: '15 - це сума 6 + 4 + 5. Об\'єм рахуємо множенням.', 30: 'Ти помножив два виміри. Потрібні всі три: 6 · 4 · 5.'}, hint: 'Один шар - 6 · 4 = 24 куби. Шарів 5. Скільки це разом?'}],
      ok(K, X) { K.formula(F('V = <span class="ka">a</span> · <span class="kb">b</span> · <span class="kc">c</span>', '=V = 6 · 4 · 5 = 120 м³')); X.ticks(true); }},
    {step: 3, kind: 'choice', say: 'У 1 м³ вміщується 1000 л. Скільки важить 1 м³ води, якщо 1 л важить 1 кг?',
      enter(K, X) { X.one.visible = true; X.lOne.set('1 м³ = 1000 л').show(); },
      ok(K, X) { X.lOne.set('1 м³ = 1000 л = 1 т'); },
      opts: [{t: '1000 кг, тобто 1 т', ok: true}, {t: '1 кг', h: '1 кг важить лише 1 л. А в 1 м³ - 1000 л.'}, {t: '100 кг', h: 'В 1 м³ не 100 л, а 1000 л: 10 · 10 · 10 = 1000 дм³.'}]},
    {step: 4, kind: 'input', big: true, say: 'У резервуарі 120 м³ води, і кожен 1 м³ важить 1 т. Скільки тонн води він вміщує?', checkText: 'Налити воду',
      fields: [{pre: 'Маса =', post: 'т', want: 120, hints: {120000: '120 000 - це кілограми. А 1 т = 1000 кг, тож у тоннах число менше.', 1000: '1000 кг - це маса лише 1 м³ води. А таких кубів 120.'}, hint: 'Кожен 1 м³ води важить 1 т. Кубів 120.'}],
      enter(K, X) { K.formula(F('V = <span class="ka">a</span> · <span class="kb">b</span> · <span class="kc">c</span>', '=V = 6 · 4 · 5 = 120 м³', '<span style="color:#ff8a2b">1 м³ води = 1 т</span>')); }}
  ],
  finishSay: 'Наливаємо воду...',
  finish(K, X, done) {
    X.one.visible = false; X.lOne.show(false); X.cubes.fadeOut(); X.lW.show();
    X.water.to(10, 4200, () => { X.lW.set('120 т'); done(); }, l => X.lW.set(Math.round(l / 10 * 120) + ' т'));
  },
  done: 'Резервуар вміщує 120 т води. Модуль заправлено!',
  solution: '1) V = 6 · 4 · 5 = 120 (м³).<br>2) 1 м³ = 1000 л, а 1 л води важить 1 кг. Тож 1 м³ води важить 1000 кг = 1 т.<br>3) 120 · 1 = 120 (т).<br><b>Відповідь: 120 т.</b>',
  recap: {1: 'Треба знайти масу води в повному резервуарі, у тоннах.', 2: 'V = 6 · 4 · 5 = <b>120</b> м³', 3: '1 м³ = 1000 л, тож 1 м³ води важить <b>1 т</b>.', 4: '120 · 1 т = <b>120 т</b>'},
  ex: [
    {t: 'Резервуар - прямокутний паралелепіпед з вимірами 6 м, 4 м і 5 м.', show(K, X) { T[682].state(K, X, 0); }},
    {t: 'На дно вміщується 4 ряди по 6 кубів по 1 м³: 6 · 4 = 24 куби.', v: 'top', show(K, X) { T[682].state(K, X, 0); X.ticks(true); K.later(800, () => X.cubes.set(24, 40)); }},
    {t: 'Таких шарів 5: 24 · 5 = 120 кубів. Отже, V = 6 · 4 · 5 = 120 м³.', show(K, X) { T[682].state(K, X, 0); X.ticks(true); X.cubes.set(24, 0); K.later(800, () => X.cubes.set(120, 10)); }},
    {t: '1 м³ - це 1000 л. Кожен літр води важить 1 кг, тож 1 м³ води важить 1000 кг = 1 т.', show(K, X) { T[682].state(K, X, 4); }},
    {t: '120 м³ води важать 120 т. Стільки води вміщує резервуар.', show(K, X) { T[682].state(K, X, 4); X.one.visible = false; X.lOne.show(false); K.later(600, () => T[682].finish(K, X, () => {})); }}
  ]
};

// ---------------- 674: find the height from V = 560, a = 14, b = 8 ----------------
T[674] = {
  mod: 7, modName: 'Вантажний відсік',
  cond: 'Об\'єм прямокутного паралелепіпеда дорівнює <b>560 см³</b>, довжина - <b class="ka">14 см</b>, ширина - <b class="kb">8 см</b>. Знайдіть висоту даного паралелепіпеда.',
  steps: ['Розбираємось', 'Дно', 'Формула', 'Відповідь'],
  planCards: [{t: 'Знайти, скільки кубиків по 1 см³ лягає на дно', s: 'Дно'}, {t: 'Дізнатися, скільки таких шарів у 560 см³', s: 'Шари', h: 'Щоб знати, скільки шарів, спершу треба знати, скільки кубиків в одному шарі на дні.'},
    {t: 'Записати висоту: скільки шарів, стільки сантиметрів', s: 'Висота', h: 'Висоту дізнаємося, коли знатимемо, скільки шарів кубиків.'}],
  planExtra: {t: 'Знайти площу поверхні паралелепіпеда', h: 'Площа поверхні не допоможе знайти висоту. Ця дія тут зайва.'},
  build(K) {
    const X = boxScene(K, {a: 11.2, b: 6.4, c: 4, cell: .8, cubes: true, ta: 14, tb: 8, tc: 5, la: '14 см', lb: '8 см', lc: '?'});
    return X;
  },
  state(K, X, i) {
    X.cubes.hide(); X.ticks(false); X.lC.set(i >= 6 ? '5 см' : '?');
    if (i >= 3) X.cubes.set(112, 0);
    if (i >= 5) X.cubes.set(560, 0);
    K.formula(F('V = <span class="ka">a</span> · <span class="kb">b</span> · <span class="kc">h</span>', i >= 3 && 'Дно: 14 · 8 = 112 см²', i >= 4 && '=h = 560 : 112', i >= 6 && '=h = 5 см'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Що в цій задачі невідомо?', opts: [
      {t: 'Висота паралелепіпеда.', ok: true},
      {t: 'Об\'єм паралелепіпеда.', h: 'Об\'єм уже відомий: 560 см³. Він дано в умові.'},
      {t: 'Ширина паралелепіпеда.', h: 'Ширина дана: 8 см. Не вистачає третього виміру.'}]},
    {step: 2, kind: 'action', say: s => s.count ? 'Ряд лежить. Заповни все дно рядами по 14 кубиків.' : 'Заповнимо дно кубиками по 1 см³. Поклади перший ряд уздовж довжини 14 см.',
      btn: 'Покласти ряд', all: 'Заповнити дно', n: 8, countText: n => `Рядів: ${n}`,
      run(K, X, n, all) { X.cubes.set(14 * n, all ? 12 : 25); }},
    {step: 2, kind: 'input', say: 'Дно вкрите одним шаром. Скільки кубиків по 1 см³ на дні?', okHint: 'Так! На дні 14 · 8 = 112 кубиків. Це один шар.',
      fields: [{pre: 'На дні', post: 'кубиків', want: 112, hints: {22: 'Ти додав 14 + 8. А на дні 8 рядів по 14 кубиків.'}, hint: 'На дні 8 рядів, у кожному 14 кубиків. Яка це дія?'}]},
    {step: 3, kind: 'choice', say: 'Кожен шар - 112 кубиків. Як дізнатися, скільки таких шарів у 560 кубиках?',
      enter(K, X) { K.formula(F('V = <span class="ka">a</span> · <span class="kb">b</span> · <span class="kc">h</span>', 'Дно: 14 · 8 = 112 см²')); },
      opts: [{t: 'h = 560 : 112', ok: true}, {t: 'h = 560 − 112', h: 'Віднімання скаже, скільки кубиків лишилось після одного шару. А треба кількість шарів.'}, {t: 'h = 560 : (14 + 8)', h: 'На дні 14 · 8 кубиків, а не 14 + 8. Ділимо на площу дна.'}]},
    {step: 4, kind: 'action', say: s => s.count ? 'Клади шари далі, поки не буде 560 кубиків.' : 'Перевіримо: клади шари по 112 кубиків, поки їх не стане 560.',
      enter(K, X) { K.formula(F('V = <span class="ka">a</span> · <span class="kb">b</span> · <span class="kc">h</span>', 'Дно: 14 · 8 = 112 см²', '=h = 560 : 112')); },
      btn: 'Покласти шар', all: 'Покласти всі шари', n: 4, countText: n => `Кубиків: ${112 * (n + 1)}`,
      run(K, X, n, all) { X.cubes.set(112 * (n + 1), all ? 4 : 6); }},
    {step: 4, kind: 'input', big: true, say: '560 кубиків стоять. Яка висота паралелепіпеда?',
      fields: [{pre: 'h =', post: 'см', want: 5, hints: {448: '448 - це кубики над першим шаром. А питають, скільки шарів, тобто висоту.', 70: '560 : 8 = 70 - ти поділив лише на ширину. Ділимо на 112.', 40: '560 : 14 = 40 - поділено лише на довжину. Ділимо на 112.'}, hint: 'Порахуй шари: 560 : 112 = ?'}],
      ok(K, X) { X.lC.set('5 см'); X.ticks(true); }}
  ],
  done: 'Висота паралелепіпеда - 5 см. Вантаж упаковано!',
  solution: '1) 14 · 8 = 112 (см²) - площа дна.<br>2) 560 : 112 = 5 (см).<br><b>Відповідь: 5 см.</b>',
  recap: {1: 'Невідома висота.', 2: 'На дні 14 · 8 = <b>112</b> кубиків.', 3: 'h = 560 : 112', 4: 'h = <b>5 см</b>'},
  ex: [
    {t: 'Знаємо об\'єм 560 см³, довжину 14 см і ширину 8 см. Висота невідома.', show(K, X) { T[674].state(K, X, 0); }},
    {t: 'На дно вміщується 8 рядів по 14 кубиків по 1 см³: 14 · 8 = 112.', v: 'top', show(K, X) { T[674].state(K, X, 0); K.later(800, () => X.cubes.set(112, 12)); }},
    {t: 'Один шар - 112 кубиків. Скільки шарів у 560 кубиках? Ділимо: 560 : 112.', show(K, X) { T[674].state(K, X, 4); }},
    {t: 'Кладемо шари: 112, 224, 336, 448, 560. Шарів 5.', show(K, X) { T[674].state(K, X, 3); K.later(800, () => X.cubes.set(560, 6)); }},
    {t: 'Отже, висота h = 560 : 112 = 5 см.', show(K, X) { T[674].state(K, X, 6); X.ticks(true); }}
  ]
};

// ---------------- 669: V = S · h with S = 15, h = 6 ----------------
T[669] = {
  mod: 7, modName: 'Вантажний відсік',
  cond: 'Обчисліть об\'єм прямокутного паралелепіпеда, якщо <b class="ko" style="color:#ff8a2b">S = 15 см²</b>, <b class="kc">h = 6 см</b>, де S - площа основи паралелепіпеда, h - його висота.',
  steps: ['Розбираємось', 'Шари', 'Формула', 'Відповідь'],
  build(K) {
    const X = boxScene(K, {a: 8, b: 4.8, c: 9.6, cell: 1.6, cubes: true, dims: false});
    X.dC = K.dimLine(K.root, K.C.c, [4 + 1.3, 0, 2.4 + 1.3], [4 + 1.3, 9.6, 2.4 + 1.3], [1, 0, -1], 6);
    X.lC = K.label('c', X.dC.mid.clone().add(K.V3(1.5, 0, 1)), 'h = 6 см', 'h');
    X.base = quad(K, [K.V3(-4, .06, 2.4), K.V3(4, .06, 2.4), K.V3(4, .06, -2.4), K.V3(-4, .06, -2.4)], K.C.org, .55);
    X.lS = K.label('o', K.V3(0, .2, 4.2), 'S = 15 см²', 'S');
    return X;
  },
  state(K, X, i) {
    X.cubes.hide(); X.base.visible = i >= 1; X.dC.marks.visible = i >= 2;
    if (i >= 2) X.cubes.set(90, 0);
    K.formula(F(i >= 3 ? 'V = <span style="color:#ff8a2b">S</span> · <span class="kc">h</span>' : 'V = ?', i >= 4 && '=V = 15 · 6 = 90 см³'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Що означає S у цій задачі?', ok(K, X) { X.base.visible = true; }, opts: [
      {t: 'Площа основи, тобто дна паралелепіпеда.', ok: true},
      {t: 'Площа всієї поверхні паралелепіпеда.', h: 'Ні, в умові сказано: S - площа основи. Основа - це дно.'},
      {t: 'Довжина паралелепіпеда.', h: 'Довжину вимірюють у см, а S дано в см². S - це площа основи.'}]},
    {step: 2, kind: 'action', say: s => s.count ? 'Шар лежить. Клади шари до висоти 6 см.' : 'На основу площею 15 см² вміщується 15 кубиків по 1 см³. Поклади перший шар.',
      btn: 'Покласти шар', all: 'Заповнити до верху', n: 6, countText: n => `Шарів: ${n}`,
      run(K, X, n, all) { X.cubes.set(15 * n, all ? 12 : 30); }, ok(K, X) { X.dC.marks.visible = true; }},
    {step: 3, kind: 'choice', say: 'Висота 6 см - отже, шарів 6. У кожному 15 кубиків. Як записати об\'єм?',
      enter(K, X) { X.dC.marks.visible = true; },
      opts: [{t: 'V = S · h', ok: true}, {t: 'V = S + h', h: 'Шари однакові, тож кубики множимо: 15 кубиків у шарі, 6 шарів.'}, {t: 'V = S · h · 2', h: 'Двійка зайва: шарів рівно h = 6, кожен по S = 15 кубиків.'}],
      ok(K) { K.formula(F('V = <span style="color:#ff8a2b">S</span> · <span class="kc">h</span>')); }},
    {step: 4, kind: 'input', big: true, say: 'Обчисли об\'єм паралелепіпеда.',
      fields: [{pre: 'V = 15 {·} 6 =', post: 'см³', want: 90, hints: {21: 'Ти додав 15 + 6. А шарів 6, і в кожному 15 кубиків.', 60: 'Перевір множення: 15 · 6 = 10 · 6 + 5 · 6.'}, hint: 'Помнож 15 на 6.'}]}
  ],
  done: 'Об\'єм паралелепіпеда - 90 см³. Вантаж упаковано!',
  solution: 'V = S · h = 15 · 6 = 90 (см³).<br><b>Відповідь: 90 см³.</b>',
  recap: {1: 'S - площа основи (дна).', 2: '6 шарів по 15 кубиків.', 3: 'V = S · h', 4: 'V = 15 · 6 = <b>90 см³</b>'},
  ex: [
    {t: 'S - це площа основи: 15 см². На основу вміщується 15 кубиків по 1 см³.', v: 'top', show(K, X) { T[669].state(K, X, 1); K.later(700, () => X.cubes.set(15, 40)); }},
    {t: 'Це один шар кубиків заввишки 1 см.', show(K, X) { T[669].state(K, X, 1); X.cubes.set(15, 0); }},
    {t: 'Висота h = 6 см, тож шарів 6.', show(K, X) { T[669].state(K, X, 1); X.cubes.set(15, 0); X.dC.marks.visible = true; K.later(700, () => X.cubes.set(90, 20)); }},
    {t: 'Усього кубиків 15 · 6. Тому V = S · h.', show(K, X) { T[669].state(K, X, 3); }},
    {t: 'V = 15 · 6 = 90 см³.', show(K, X) { T[669].state(K, X, 4); }}
  ]
};

// ---------------- 667: which box holds more ----------------
T[667] = {
  mod: 7, modName: 'Вантажний відсік',
  cond: 'Ящик з якими вимірами є більш містким - із вимірами <b class="ka">15 см, 20 см і 30 см</b> чи з вимірами <b class="kb">45 см, 10 см, 18 см</b>?',
  steps: ['Розбираємось', 'Ящик 1', 'Ящик 2', 'Відповідь'], worldR: 12,
  planCards: [{t: 'Знайти об\'єм першого ящика', s: 'Ящик 1', need: []}, {t: 'Знайти об\'єм другого ящика', s: 'Ящик 2', need: []},
    {t: 'Порівняти об\'єми ящиків', s: 'Порівняти', need: [0, 1], h: 'Порівнювати можна, коли вже знаємо об\'єми обох ящиків.'}],
  planExtra: {t: 'Знайти площу дна кожного ящика', h: 'Місткість ящика - це його об\'єм, а не площа дна. Ця дія тут зайва.'},
  build(K) {
    const s = .26, X = {};
    const g1 = new K.THREE.Group(), g2 = new K.THREE.Group(); K.root.add(g1); K.root.add(g2);
    g1.position.set(-6.6, 0, 0); g2.position.set(3.6, 0, 0);
    X.b1 = K.glassBox(g1, 20 * s, 30 * s, 15 * s, {ca: K.C.a, cb: K.C.a, cc: K.C.a});
    X.b2 = K.glassBox(g2, 45 * s, 18 * s, 10 * s, {ca: K.C.b, cb: K.C.b, cc: K.C.b});
    X.w1 = K.water(g1, 20 * s, 15 * s, 30 * s); X.w2 = K.water(g2, 45 * s, 10 * s, 18 * s);
    X.l1 = K.label('a', K.V3(-6.6, 30 * s + 1.4, 0), '15, 20, 30 см', '1');
    X.l2 = K.label('b', K.V3(3.6, 18 * s + 1.4, 0), '45, 10, 18 см', '2');
    return X;
  },
  state(K, X, i) {
    X.w1.setNow(0); X.w2.setNow(0);
    X.l1.set(i >= 3 ? 'V = 9000 см³' : '15, 20, 30 см'); X.l2.set(i >= 4 ? 'V = 8100 см³' : '45, 10, 18 см');
    K.formula(F('Місткість = об\'єм', i >= 3 && '<span class="ka">V₁ = 9000 см³</span>', i >= 4 && '<span class="kb">V₂ = 8100 см³</span>'));
    if (i >= 5) { X.w1.setNow(30 * .26); X.w2.setNow(18 * .26); }
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Що означає «більш місткий ящик»?', opts: [
      {t: 'У нього більший об\'єм, у нього вміщується більше.', ok: true},
      {t: 'Він довший за інший.', h: 'Довгий ящик може бути вузьким і низьким. Місткість - це об\'єм.'},
      {t: 'У нього більше граней.', h: 'В обох ящиків по 6 граней. Порівнюємо об\'єми.'}]},
    {step: 2, kind: 'choice', say: 'Об\'єм ящика - добуток трьох вимірів. Як рахувати об\'єм першого ящика?',
      opts: [{t: 'V₁ = 15 · 20 · 30', ok: true}, {t: 'V₁ = 15 + 20 + 30', h: 'Сума вимірів - це не об\'єм. Об\'єм - добуток трьох вимірів.'}, {t: 'V₁ = 15 · 20', h: 'Це лише площа дна. Потрібна ще висота: помнож на 30.'}]},
    {step: 2, kind: 'input', big: true, say: 'Обчисли об\'єм першого ящика.',
      fields: [{pre: 'V₁ = 15 {·} 20 {·} 30 =', post: 'см³', want: 9000, hints: {65: 'Ти додав виміри. Об\'єм - це добуток.', 300: '300 - це лише 15 · 20. Помнож ще на 30.'}, hint: '15 · 20 = 300, а 300 · 30 = ?'}],
      ok(K, X) { X.l1.set('V = 9000 см³'); K.formula(F('Місткість = об\'єм', '<span class="ka">V₁ = 9000 см³</span>')); }},
    {step: 3, kind: 'input', big: true, say: 'Тепер другий ящик. Рахуй по черзі: спершу перші два числа.',
      fields: [{pre: 'V₂ = 45 {·} 10 {·} 18 =', post: 'см³', want: 8100, hints: {73: 'Ти додав виміри. Об\'єм - це добуток.', 450: '450 - це лише 45 · 10. Помнож ще на 18.'}, hint: '45 · 10 = 450, а 450 · 18 = ?'}],
      ok(K, X) { X.l2.set('V = 8100 см³'); K.formula(F('Місткість = об\'єм', '<span class="ka">V₁ = 9000 см³</span>', '<span class="kb">V₂ = 8100 см³</span>')); }},
    {step: 4, kind: 'choice', say: '9000 см³ чи 8100 см³: який ящик більш місткий?',
      opts: [{t: 'Перший: 15 см, 20 см і 30 см.', ok: true}, {t: 'Другий: 45 см, 10 см і 18 см.', h: 'Другий довший, але 8100 менше за 9000.'}, {t: 'Однаково місткі.', h: '9000 і 8100 - різні числа. Порівняй їх.'}]}
  ],
  finishSay: 'Наливаємо воду в обидва ящики...',
  finish(K, X, done) { X.w1.to(30 * .26, 3200); X.w2.to(18 * .26, 2900, () => done()); },
  done: 'Перший ящик більш місткий: 9000 см³ більше за 8100 см³.',
  solution: '1) V₁ = 15 · 20 · 30 = 9000 (см³).<br>2) V₂ = 45 · 10 · 18 = 8100 (см³).<br>3) 9000 > 8100.<br><b>Відповідь: ящик з вимірами 15 см, 20 см і 30 см.</b>',
  recap: {1: 'Місткість - це об\'єм.', 2: 'V₁ = 15 · 20 · 30 = <b>9000</b> см³', 3: 'V₂ = 45 · 10 · 18 = <b>8100</b> см³', 4: '9000 > 8100, перший ящик місткіший.'},
  ex: [
    {t: 'Більш місткий той ящик, у якого більший об\'єм.', show(K, X) { T[667].state(K, X, 0); }},
    {t: 'Об\'єм першого: V₁ = 15 · 20 · 30 = 300 · 30 = 9000 см³.', show(K, X) { T[667].state(K, X, 3); }},
    {t: 'Об\'єм другого: V₂ = 45 · 10 · 18 = 450 · 18 = 8100 см³.', show(K, X) { T[667].state(K, X, 4); }},
    {t: 'Порівнюємо: 9000 > 8100.', show(K, X) { T[667].state(K, X, 4); }},
    {t: 'Перший ящик вміщує більше, хоч другий і довший.', show(K, X) { T[667].state(K, X, 4); K.later(500, () => T[667].finish(K, X, () => {})); }}
  ]
};

// ---------------- 685: equal volumes, then the surface area ----------------
T[685] = {
  mod: 8, modName: 'Командний місток',
  cond: 'Прямокутний паралелепіпед і куб мають рівні об\'єми. Знайдіть площу поверхні паралелепіпеда, якщо два його виміри дорівнюють <b class="ka">8 см</b> і <b class="kb">25 см</b>, а ребро куба - <b class="kc">10 см</b>.',
  steps: ['Розбираємось', 'Об\'єм куба', 'Третій вимір', 'Поверхня'], worldR: 10.5, startPolar: 1.08,
  planCards: [{t: 'Знайти об\'єм куба', s: 'Об\'єм куба'}, {t: 'Знайти третій вимір паралелепіпеда', s: 'Третій вимір', h: 'Третій вимір знайдемо з об\'єму паралелепіпеда, а він дорівнює об\'єму куба. Тож спершу - об\'єм куба.'},
    {t: 'Знайти площу поверхні паралелепіпеда', s: 'Поверхня', h: 'Для площі поверхні потрібні всі три виміри, а третій вимір ще невідомий.'}],
  planExtra: {t: 'Знайти площу поверхні куба', h: 'Нас питають про поверхню паралелепіпеда, а не куба. Ця дія тут зайва.'},
  build(K) {
    const s = .4, X = {};
    const g1 = new K.THREE.Group(), g2 = new K.THREE.Group(); K.root.add(g1); K.root.add(g2);
    const gx = 1.2; g1.position.set(-7.6, 0, 0); g2.position.set(gx, 0, 0); X.g2 = g2;
    // the cube is drawn the same way as the parallelepiped: a glass frame with a filling inside
    K.glassBox(g1, 10 * s, 10 * s, 10 * s, {ca: 0x8d9bb3, cb: 0x8d9bb3, cc: 0x8d9bb3, opacity: .1, edge: .26});
    X.cube = K.solidBox(g1, 10 * s - .3, 10 * s - .3, 10 * s - .3, 0x5be37f, {y: .15, edges: false});
    X.lCube = K.label('c', K.V3(-7.6, 5.8, 0), 'куб: ребро 10 см');
    // the parallelepiped is a glass box from the start: its bottom is the known part, its height is the question,
    // and once the height is found it fills with orange from the bottom up (no flat plate lying on the floor)
    K.glassBox(g2, 25 * s, 5 * s, 8 * s, {three: true, opacity: .1, edge: .26});
    X.box = K.solidBox(g2, 25 * s - .3, 5 * s - .3, 8 * s - .3, 0xff9a3d, {y: .15, edges: false}); X.box.scale.y = .06;
    X.setH = k => { const h = Math.max(.06, k); X.box.scale.y = h; X.box.position.y = .15 + (5 * s - .3) / 2 * h; };
    // measured edges get dimension lines outside the box, as in the other box tasks, so no label sits on an edge
    const A = 25 * s, B = 8 * s, C = 5 * s, at = d => d.mid.clone().add(K.V3(gx, 0, 0));
    const dA = K.dimLine(g2, K.C.a, [-A / 2, .25, B / 2 + 1.9], [A / 2, .25, B / 2 + 1.9], [0, 1, 0], 0);
    const dB = K.dimLine(g2, K.C.b, [A / 2 + 1.9, .25, -B / 2], [A / 2 + 1.9, .25, B / 2], [0, 1, 0], 0);
    const dC = K.dimLine(g2, K.C.c, [A / 2 + 1.3, 0, B / 2 + 1.3], [A / 2 + 1.3, C, B / 2 + 1.3], [1, 0, -1], 0);
    X.lA = K.label('a', at(dA).add(K.V3(0, -.9, .9)), '25 см', 'a');
    X.lB = K.label('b', at(dB).add(K.V3(2.2, -.9, .6)), '8 см', 'b');
    X.lH = K.label('c', at(dC).add(K.V3(1.5, 0, 1)), '?', 'c');
    return X;
  },
  state(K, X, i) {
    X.setH(i >= 4 ? 1 : 0); X.lH.set(i >= 4 ? '5 см' : '?'); X.lCube.set(i >= 2 ? 'куб: V = 1000 см³' : 'куб: ребро 10 см');
    K.formula(F('V куба = V паралелепіпеда', i >= 2 && '=V = 10 · 10 · 10 = 1000 см³', i >= 4 && '=c = 1000 : (8 · 25) = 5 см', i >= 6 && '=S = 2 · (200 + 40 + 125) = 730 см²'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Що означає «рівні об\'єми»?', opts: [
      {t: 'У куба й паралелепіпеда вміщується однаково кубиків по 1 см³.', ok: true},
      {t: 'У них однакова площа поверхні.', h: 'Поверхня - це площа, а об\'єм - місткість. Рівні саме об\'єми.'},
      {t: 'У них однакові всі ребра.', h: 'Тоді паралелепіпед був би таким самим кубом. А в нього виміри 8 см і 25 см.'}]},
    {step: 2, kind: 'input', big: true, say: 'Спершу знайдемо об\'єм куба з ребром 10 см.',
      fields: [{pre: 'V = 10 {·} 10 {·} 10 =', post: 'см³', want: 1000, hints: {30: 'Ти додав. Об\'єм куба - це добуток трьох ребер.', 100: '100 - це площа однієї грані: 10 · 10. Помнож ще на 10.'}, hint: '10 · 10 = 100, а 100 · 10 = ?'}],
      ok(K, X) { X.lCube.set('куб: V = 1000 см³'); K.formula(F('V куба = V паралелепіпеда', '=V = 10 · 10 · 10 = 1000 см³')); }},
    {step: 3, kind: 'input', big: true, say: 'Об\'єм паралелепіпеда теж 1000 см³. Дно 8 · 25 = 200 см². Знайди третій вимір.',
      fields: [{pre: 'c = 1000 {:} 200 =', post: 'см', want: 5, hints: {800: 'Ти відняв. Об\'єм ділимо на площу дна.', 40: '1000 : 25 = 40 - поділено лише на один вимір. Ділимо на 200.', 125: '1000 : 8 = 125 - поділено лише на один вимір. Ділимо на 200.'}, hint: 'Скільки разів 200 вміщується в 1000?'}],
      ok(K, X) { K.anim(1400, k => X.setH(K.ease(k))); X.lH.set('5 см'); K.formula(F('V куба = V паралелепіпеда', '=V = 10 · 10 · 10 = 1000 см³', '=c = 1000 : (8 · 25) = 5 см')); }},
    {step: 4, kind: 'input', say: 'Площа поверхні - це 6 граней, по 2 однакові. Знайди площі трьох різних граней.',
      fields: [{pre: '8 {·} 25 =', post: 'см²', want: 200, hint: '8 · 25 = 8 · 20 + 8 · 5.'}, {pre: '8 {·} 5 =', post: 'см²', want: 40, hint: 'Помнож 8 на 5.'}, {pre: '25 {·} 5 =', post: 'см²', want: 125, hint: 'Помнож 25 на 5.'}]},
    {step: 4, kind: 'input', big: true, say: 'Кожна з цих граней має пару. Знайди площу всієї поверхні.',
      fields: [{pre: 'S = 2 {·} (200 + 40 + 125) =', post: 'см²', want: 730, hints: {365: '365 - це лише три грані. У кожної є пара, тож множимо на 2.', 600: '600 - це поверхня куба: 6 · 100. А питають про паралелепіпед.'}, hint: '200 + 40 + 125 = 365. А тепер помнож на 2.'}]}
  ],
  done: 'Площа поверхні паралелепіпеда - 730 см².',
  solution: '1) V = 10 · 10 · 10 = 1000 (см³) - об\'єм куба і паралелепіпеда.<br>2) 1000 : (8 · 25) = 5 (см) - третій вимір.<br>3) S = 2 · (8 · 25 + 8 · 5 + 25 · 5) = 2 · 365 = 730 (см²).<br><b>Відповідь: 730 см².</b>',
  recap: {1: 'Об\'єми куба і паралелепіпеда однакові.', 2: 'V = 10 · 10 · 10 = <b>1000</b> см³', 3: 'c = 1000 : 200 = <b>5</b> см', 4: 'S = 2 · (200 + 40 + 125) = <b>730</b> см²'},
  ex: [
    {t: 'Куб і паралелепіпед вміщують однаково: їхні об\'єми рівні.', show(K, X) { T[685].state(K, X, 0); }},
    {t: 'Об\'єм куба: 10 · 10 · 10 = 1000 см³. Такий самий об\'єм у паралелепіпеда.', show(K, X) { T[685].state(K, X, 2); }},
    {t: 'Дно паралелепіпеда 8 · 25 = 200 см². Висота: 1000 : 200 = 5 см.', show(K, X) { T[685].state(K, X, 2); X.lH.set('5 см'); K.anim(1400, k => X.setH(K.ease(k))); }},
    {t: 'Три різні грані: 8 · 25 = 200, 8 · 5 = 40, 25 · 5 = 125. Разом 365 см².', show(K, X) { T[685].state(K, X, 4); }},
    {t: 'Кожна грань має пару: S = 2 · 365 = 730 см².', show(K, X) { T[685].state(K, X, 6); }}
  ]
};

// ---------------- 660: 1 dm³, 1 m³ in smaller units ----------------
T[660] = {
  mod: 6, modName: 'Резервуари води',
  cond: '1) Скільки кубічних сантиметрів міститься в 1 дм³? 1 м³?<br>2) Скільки кубічних дециметрів міститься в 1 м³?',
  steps: ['Розбираємось', '1 дм³', '1 м³ у дм³', '1 м³ у см³'],
  build(K) {
    const X = {}, G = () => { const g = new K.THREE.Group(); K.root.add(g); return g; };
    X.gD = G(); X.gM = G();
    K.glassBox(X.gD, 8, 8, 8);
    X.cD = K.cubeSet(X.gD, 1000, .8, i => [-4 + .4 + .8 * (i % 10), .4 + .8 * Math.floor(i / 100), -4 + .4 + .8 * Math.floor((i % 100) / 10)], i => Math.floor(i / 100) % 2 ? 0x5cc0f5 : 0x8fe3ff);
    X.dD = K.dimLine(X.gD, K.C.a, [-4, .25, 5.9], [4, .25, 5.9], [0, 1, 0], 10);
    X.lD = K.label('a', K.V3(0, -.6, 6.8), '1 дм = 10 см', 'a');
    K.glassBox(X.gM, 10, 10, 10, {ca: K.C.c, cb: K.C.c, cc: K.C.c});
    X.cM = K.cubeSet(X.gM, 1000, 1, i => [-5 + .5 + (i % 10), .5 + Math.floor(i / 100), -5 + .5 + Math.floor((i % 100) / 10)], i => i === 0 ? 0xff8a2b : Math.floor(i / 100) % 2 ? 0x5cc0f5 : 0x8fe3ff);
    X.dM = K.dimLine(X.gM, K.C.c, [-5, .25, 6.9], [5, .25, 6.9], [0, 1, 0], 10);
    X.lM = K.label('c', K.V3(0, -.6, 7.8), '1 м = 10 дм', 'a');
    X.lOne = K.label('o', K.V3(-4.5, 1.4, 5.5), '1 дм³ = 1000 см³');
    X.scene = m => { X.gD.visible = m === 'd'; X.gM.visible = m === 'm'; X.lD.show(m === 'd'); X.lM.show(m === 'm'); X.lOne.show(m === 'm'); };
    return X;
  },
  state(K, X, i) {
    X.cD.hide(); X.cM.hide(); X.scene(i >= 3 ? 'm' : 'd');
    if (i === 2) X.cD.set(1000, 0);
    if (i >= 3) X.cM.set(1000, 0);
    K.formula(F('Одиниці об\'єму', i >= 3 && '=1 дм³ = 1000 см³', i >= 4 && '=1 м³ = 1000 дм³', i >= 5 && '=1 м³ = 1 000 000 см³'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Що таке 1 дм³?', opts: [
      {t: 'Кубик з ребром 1 дм, тобто 10 см.', ok: true},
      {t: 'Кубик з ребром 1 см.', h: 'Кубик з ребром 1 см - це 1 см³. А 1 дм³ має ребро 1 дм = 10 см.'},
      {t: 'Квадрат зі стороною 1 дм.', h: 'Квадрат плоский: у нього площа, а не об\'єм. 1 дм³ - це кубик.'}]},
    {step: 2, kind: 'action', say: s => s.count ? 'Шар лежить. Клади шари до самого верху.' : 'Заповнимо 1 дм³ кубиками по 1 см³. На дно лягає 10 рядів по 10 кубиків.',
      btn: 'Покласти шар', all: 'Заповнити до верху', n: 10, countText: n => `Шарів: ${n}`,
      run(K, X, n, all) { X.cD.set(100 * n, all ? 3 : 6); }},
    {step: 2, kind: 'input', say: 'Кубик 1 дм³ повний. Скільки в ньому кубиків по 1 см³?', okHint: 'Так! 10 · 10 · 10 = 1000. Отже, 1 дм³ = 1000 см³.',
      fields: [{pre: '1 дм³ =', post: 'см³', want: 1000, hints: {100: '100 - це лише один шар: 10 · 10. А шарів 10.', 30: 'Ти додав 10 + 10 + 10. Кубики рахуємо множенням.'}, hint: 'Один шар - 10 · 10 = 100 кубиків. Шарів 10.'}]},
    {step: 3, kind: 'input', say: '1 м³ - це куб з ребром 1 м = 10 дм. Скільки в ньому кубів по 1 дм³?',
      enter(K, X) { X.scene('m'); X.cD.hide(); X.cM.set(1000, 2); K.formula(F('Одиниці об\'єму', '=1 дм³ = 1000 см³')); },
      fields: [{pre: '1 м³ =', post: 'дм³', want: 1000, hints: {100: '100 - це лише один шар: 10 · 10. Шарів теж 10.', 30: 'Ти додав. Рахуємо множенням: 10 · 10 · 10.'}, hint: 'Ребро 10 дм: 10 · 10 · 10 = ?'}],
      ok(K) { K.formula(F('Одиниці об\'єму', '=1 дм³ = 1000 см³', '=1 м³ = 1000 дм³')); }},
    {step: 4, kind: 'input', big: true, say: 'У 1 м³ - 1000 кубів по 1 дм³, а в кожному 1000 см³. Скільки см³ в 1 м³?',
      fields: [{pre: '1 м³ =', post: 'см³', want: 1000000, max: 7, hints: {1000: '1000 см³ - лише в одному кубі 1 дм³. А таких кубів у 1 м³ - 1000.', 100000: 'Порахуй нулі: 1000 · 1000 = 1 000 000.', 10000: 'Порахуй нулі: 1000 · 1000 = 1 000 000.', 2000: 'Ти додав 1000 + 1000. А треба 1000 разів по 1000.'}, hint: 'Помнож 1000 на 1000.'}]}
  ],
  done: '1 дм³ = 1000 см³, 1 м³ = 1000 дм³ = 1 000 000 см³.',
  solution: '1) 1 дм³ = 10 · 10 · 10 = 1000 см³.<br>1 м³ = 100 · 100 · 100 = 1 000 000 см³.<br>2) 1 м³ = 10 · 10 · 10 = 1000 дм³.<br><b>Відповідь: 1000 см³; 1 000 000 см³; 1000 дм³.</b>',
  recap: {1: '1 дм³ - кубик з ребром 10 см.', 2: '1 дм³ = <b>1000</b> см³', 3: '1 м³ = <b>1000</b> дм³', 4: '1 м³ = <b>1 000 000</b> см³'},
  ex: [
    {t: '1 дм³ - це кубик з ребром 1 дм = 10 см.', show(K, X) { T[660].state(K, X, 0); }},
    {t: 'На дно лягає 10 рядів по 10 кубиків по 1 см³: 100 кубиків. Шарів 10: 100 · 10 = 1000 см³.', show(K, X) { T[660].state(K, X, 0); K.later(700, () => X.cD.set(1000, 3)); }},
    {t: '1 м³ - куб з ребром 1 м = 10 дм. У ньому 10 · 10 · 10 = 1000 кубів по 1 дм³.', show(K, X) { T[660].state(K, X, 3); X.cM.hide(); K.later(700, () => X.cM.set(1000, 2)); }},
    {t: 'Кожен такий куб (оранжевий) - це 1000 см³.', show(K, X) { T[660].state(K, X, 4); }},
    {t: '1 м³ = 1000 · 1000 = 1 000 000 см³.', show(K, X) { T[660].state(K, X, 5); }}
  ]
};

// ---------------- 671: express in cm³ ----------------
T[671] = {
  mod: 6, modName: 'Резервуари води',
  cond: 'Виразіть у кубічних сантиметрах: <b>62 дм³</b>; <b>520 000 мм³</b>; <b>78 дм³ 325 см³</b>; <b>56 дм³ 14 см³</b>.',
  steps: ['Розбираємось', '62 дм³', '520 000 мм³', 'Мішані'], worldR: 12,
  build(K) {
    const X = {}, gD = new K.THREE.Group(), gN = new K.THREE.Group(); K.root.add(gD); K.root.add(gN);
    gD.position.set(-5.5, 0, 0); gN.position.set(4, 0, 0);
    K.glassBox(gD, 6, 6, 6);
    X.cD = K.cubeSet(gD, 1000, .6, i => [-3 + .3 + .6 * (i % 10), .3 + .6 * Math.floor(i / 100), -3 + .3 + .6 * Math.floor((i % 100) / 10)], i => Math.floor(i / 100) % 2 ? 0x5cc0f5 : 0x8fe3ff);
    X.lD = K.label('a', K.V3(-5.5, 7.4, 0), '1 дм³ = 1000 см³', 'дм³');
    X.cN = K.cubeSet(gN, 62, 1.4, i => [-2.1 + 1.4 * (i % 4), .7 + 1.4 * Math.floor(i / 16), -2.1 + 1.4 * Math.floor((i % 16) / 4)], i => i % 2 ? 0xffb547 : 0xffd27a);
    X.lN = K.label('o', K.V3(4, 7.4, 0), '62 дм³', '');
    return X;
  },
  state(K, X, i) {
    X.cD.set(1000, 0); X.cN.hide(); X.lN.show(false);
    if (i >= 2) { X.cN.set(62, 0); X.lN.set('62 дм³ = 62 000 см³').show(); }
    K.formula(F('1 дм³ = 1000 см³', '1 см³ = 1000 мм³', i >= 2 && '=62 дм³ = 62 000 см³', i >= 4 && '=520 000 мм³ = 520 см³'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Скільки кубічних сантиметрів в 1 дм³?', opts: [
      {t: '1000 см³', ok: true}, {t: '100 см³', h: '100 - це лише один шар кубиків: 10 · 10. А шарів 10.'}, {t: '10 см³', h: '10 кубиків - це лише один ряд. У 1 дм³ 10 шарів по 10 рядів по 10 кубиків.'}]},
    {step: 2, kind: 'input', big: true, say: 'У кожному з 62 кубів по 1 дм³ - 1000 см³. Скільки це см³?',
      enter(K, X) { X.cN.set(62, 25); X.lN.set('62 дм³').show(); },
      fields: [{pre: '62 дм³ =', post: 'см³', want: 62000, hints: {620: '1 дм³ = 1000 см³, а не 100. Помнож 62 на 1000.', 6200: '1 дм³ = 1000 см³. Помнож 62 на 1000: допиши три нулі.', 1062: 'Ти додав. 62 рази по 1000 - це множення.'}, hint: 'Помнож 62 на 1000.'}],
      ok(K, X) { X.lN.set('62 дм³ = 62 000 см³'); }},
    {step: 3, kind: 'choice', say: '1 см = 10 мм. Скільки кубічних міліметрів в 1 см³?',
      opts: [{t: '1000 мм³: 10 · 10 · 10', ok: true}, {t: '100 мм³', h: 'Це лише один шар 10 · 10. У кубику 10 шарів.'}, {t: '10 мм³', h: '10 - це лише ряд. Рахуємо 10 · 10 · 10.'}]},
    {step: 3, kind: 'input', big: true, say: 'У кожному 1 см³ - 1000 мм³. Скільки см³ у 520 000 мм³?',
      fields: [{pre: '520 000 мм³ =', post: 'см³', want: 520, hints: {52000: 'Ділимо на 1000, а не на 10: прибери три нулі.', 5200: 'Ділимо на 1000, а не на 100: прибери три нулі.'}, hint: 'Сантиметри більші, тож число стане меншим. Поділи 520 000 на 1000.'}],
      ok(K) { K.formula(F('1 дм³ = 1000 см³', '1 см³ = 1000 мм³', '=62 дм³ = 62 000 см³', '=520 000 мм³ = 520 см³')); }},
    {step: 4, kind: 'input', say: 'Переведи дм³ у см³ і додай решту см³.',
      fields: [{pre: '78 дм³ 325 см³ =', post: 'см³', want: 78325, hints: {403: 'Ти додав 78 і 325. Спершу 78 дм³ = 78 000 см³.', 7825: '78 дм³ = 78 000 см³. А 78 000 + 325 = ?'}, hint: '78 дм³ = 78 000 см³. Додай 325.'},
               {pre: '56 дм³ 14 см³ =', post: 'см³', want: 56014, hints: {5614: '56 дм³ = 56 000 см³. 56 000 + 14 = 56 014: нулі не губимо.', 70: 'Ти додав 56 і 14. Спершу 56 дм³ = 56 000 см³.', 56140: '56 000 + 14 = 56 014, а не 56 140.'}, hint: '56 дм³ = 56 000 см³. Додай 14.'}]}
  ],
  done: 'Усе переведено в кубічні сантиметри!',
  solution: '62 дм³ = 62 000 см³;<br>520 000 мм³ = 520 см³;<br>78 дм³ 325 см³ = 78 325 см³;<br>56 дм³ 14 см³ = 56 014 см³.',
  recap: {1: '1 дм³ = <b>1000</b> см³', 2: '62 дм³ = <b>62 000</b> см³', 3: '520 000 мм³ = <b>520</b> см³', 4: '78 325 см³ і 56 014 см³'},
  ex: [
    {t: '1 дм³ - кубик 10 × 10 × 10 см. У ньому 1000 кубиків по 1 см³.', show(K, X) { T[671].state(K, X, 0); X.cD.hide(); K.later(600, () => X.cD.set(1000, 3)); }},
    {t: '62 дм³ - це 62 такі кубики: 62 · 1000 = 62 000 см³.', show(K, X) { T[671].state(K, X, 1); K.later(500, () => { X.cN.set(62, 25); X.lN.set('62 дм³ = 62 000 см³').show(); }); }},
    {t: '1 см³ = 10 · 10 · 10 = 1000 мм³. Тож 520 000 мм³ = 520 000 : 1000 = 520 см³.', show(K, X) { T[671].state(K, X, 4); }},
    {t: '78 дм³ 325 см³ = 78 000 + 325 = 78 325 см³.', show(K, X) { T[671].state(K, X, 4); }},
    {t: '56 дм³ 14 см³ = 56 000 + 14 = 56 014 см³. Нулі між 56 і 14 не губимо.', show(K, X) { T[671].state(K, X, 4); }}
  ]
};

// ---------------- 645: sum of all edges 28 → a + b + c ----------------
T[645] = {
  mod: 4, modName: 'Кабельний відсік', startAz: .55,
  cond: 'Сума довжин усіх ребер прямокутного паралелепіпеда дорівнює <b>28 см</b>. Знайдіть суму довжин трьох його ребер, що мають спільну вершину.',
  steps: ['Розбираємось', 'Ребра', 'Формула', 'Відповідь'],
  planCards: [{t: 'Порахувати, скільки ребер кожної довжини', s: 'Ребра'}, {t: 'Записати суму всіх ребер через a, b і c', s: 'Формула', h: 'Щоб записати суму всіх ребер, спершу треба знати, скільки є ребер кожної довжини.'},
    {t: 'Знайти суму трьох ребер a + b + c', s: 'Відповідь', h: 'Суму a + b + c знайдемо із запису суми всіх ребер. Спершу запиши її.'}],
  planExtra: {t: 'Знайти довжину кожного ребра окремо', h: 'Окремо a, b і c тут не знайти, і це не потрібно: питають лише їхню суму.'},
  build(K) {
    const a = 11, b = 6, c = 7, X = {};
    K.glassBox(K.root, a, c, b, {ca: K.C.steel, cb: K.C.steel, cc: K.C.steel});
    const x = a / 2, z = b / 2, E = (p, q) => [K.V3(...p), K.V3(...q)];
    X.groups = [
      [E([-x, 0, z], [x, 0, z]), E([-x, 0, -z], [x, 0, -z]), E([-x, c, z], [x, c, z]), E([-x, c, -z], [x, c, -z])],
      [E([x, 0, -z], [x, 0, z]), E([-x, 0, -z], [-x, 0, z]), E([x, c, -z], [x, c, z]), E([-x, c, -z], [-x, c, z])],
      [E([x, 0, z], [x, c, z]), E([-x, 0, z], [-x, c, z]), E([x, 0, -z], [x, c, -z]), E([-x, 0, -z], [-x, c, -z])]
    ].map((g, k) => g.map(([p, q]) => rod(K, p, q, [K.C.a, K.C.b, K.C.c][k], .34)));
    X.lA = K.label('a', K.V3(0, -.7, z + 1.2), '?', 'a'); X.lB = K.label('b', K.V3(x + 1.5, -.7, 0), '?', 'b'); X.lC = K.label('c', K.V3(x + 1.4, c / 2, z + 1), '?', 'c');
    X.corner = hlDot(K, K.V3(x, 0, z), HL);
    X.lSum = K.label('o', K.V3(x + 2, -1.2, z + 2), 'a + b + c = 7 см'); X.lSum.show(false);
    X.light = n => X.groups.forEach((g, k) => g.forEach(r => { r.visible = k < n; })); 
    return X;
  },
  state(K, X, i) {
    X.light(i >= 2 ? 3 : 0); X.corner.visible = i >= 5; X.lSum.show(i >= 5);
    K.formula(F('Усі ребра: 28 см', i >= 4 && '=28 = 4 · (a + b + c)', i >= 5 && '=a + b + c = 7 см'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Скільки ребер у прямокутного паралелепіпеда?', opts: [
      {t: '12 ребер', ok: true}, {t: '8 ребер', h: '8 - це вершини, кутики. Ребер більше.'}, {t: '6 ребер', h: '6 - це грані. Ребра - це лінії між гранями.'}]},
    {step: 2, kind: 'action', say: s => ['Обмотаємо всі ребра кабелем. Спершу ребра довжиною a.', 'Тепер ребра довжиною b.', 'І ребра довжиною c.'][Math.min(s.count, 2)],
      btn: 'Прокласти кабель', n: 3, countText: n => `Кольорів: ${n} з 3`, run(K, X, n) { X.light(n); }},
    {step: 2, kind: 'input', say: 'Кабель на всіх 12 ребрах. Скільки ребер кожного кольору?',
      fields: [{pre: 'Ребер одного кольору:', post: '', want: 4, hints: {3: 'Порахуй жовті ребра ще раз: два знизу і два зверху.', 12: '12 - це всі ребра. А однакових за кольором - менше.'}, hint: 'Порахуй жовті ребра: два внизу, два вгорі.'}]},
    {step: 3, kind: 'choice', say: 'Ребер кожної довжини - по 4. Як записати суму всіх ребер?',
      opts: [{t: '28 = 4 · (a + b + c)', ok: true}, {t: '28 = 3 · (a + b + c)', h: 'Кожної довжини по 4 ребра, а не по 3.'}, {t: '28 = a · b · c', h: 'Добуток вимірів - це об\'єм. А 28 см - довжина кабелю.'}],
      ok(K) { K.formula(F('Усі ребра: 28 см', '=28 = 4 · (a + b + c)')); }},
    {step: 4, kind: 'input', big: true, say: 'Три ребра зі спільною вершиною - це a, b і c. Знайди їхню суму.',
      fields: [{pre: 'a + b + c = 28 {:} 4 =', post: 'см', want: 7, hints: {24: 'Ти відняв 4. А 28 - це 4 однакові частини: ділимо.', 112: 'Ти помножив. 28 ділимо на 4.', 14: '28 : 2 = 14. Але частин 4, а не 2.'}, hint: '28 см - це 4 рази по (a + b + c). Поділи 28 на 4.'}],
      ok(K, X) { X.corner.visible = true; X.lSum.show(); }}
  ],
  done: 'Сума трьох ребер зі спільною вершиною - 7 см. Кабель прокладено!',
  solution: '1) У паралелепіпеда по 4 ребра довжиною a, b і c.<br>2) 28 = 4 · (a + b + c), тож a + b + c = 28 : 4 = 7 (см).<br><b>Відповідь: 7 см.</b>',
  recap: {1: 'У паралелепіпеда <b>12</b> ребер.', 2: 'Ребер кожної довжини - по <b>4</b>.', 3: '28 = 4 · (a + b + c)', 4: 'a + b + c = <b>7 см</b>'},
  ex: [
    {t: 'У паралелепіпеда 12 ребер. Кабель обмотує всі, разом 28 см.', show(K, X) { T[645].state(K, X, 0); }},
    {t: 'Ребра бувають трьох довжин: a, b і c. Кожної довжини по 4 ребра.', show(K, X) { T[645].state(K, X, 0); X.light(1); K.later(900, () => X.light(2)); K.later(1800, () => X.light(3)); }},
    {t: 'Тож кабель - це 4 · (a + b + c) = 28 см.', show(K, X) { T[645].state(K, X, 4); }},
    {t: 'a + b + c = 28 : 4 = 7 см.', show(K, X) { T[645].state(K, X, 4); K.formula(F('Усі ребра: 28 см', '=28 = 4 · (a + b + c)', '=a + b + c = 7 см')); }},
    {t: 'Три ребра зі спільною вершиною - це саме a, b і c. Їхня сума 7 см.', show(K, X) { T[645].state(K, X, 5); }}
  ]
};

// ---------------- 629: is 5 t of peas enough for a 500 × 400 m field ----------------
// ---------------- plans: flat tasks drawn like the textbook picture (SVG on a drafting board) ----------------
const SVGNS = 'http://www.w3.org/2000/svg';
function plan(K, w, h) {
  const box = document.createElement('div'); box.className = 'planbox';
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  box.appendChild(svg); K.stage.appendChild(box);
  // the board is exactly as big as its drawing: under the formula plate, left of Bit, as large as that space allows
  // the board sits in the free middle of the stage (under the formula plate, left of Bit), centred, as large as fits;
  // the drawing is cropped to what is shown right now, so nothing is tiny and no empty band is left
  let vw = w, vh = h;
  const fit = () => {
    try { const b = svg.getBBox(); if (b.width > 10 && b.height > 10) { const p = 16; vw = b.width + 2 * p; vh = b.height + 2 * p; svg.setAttribute('viewBox', `${b.x - p} ${b.y - p} ${vw} ${vh}`); } } catch (e) {}
    lay();
  };
  const lay = () => {
    const st = K.stage, sw = st.clientWidth, sh = st.clientHeight, fp = st.querySelector('.formula'), bit = st.querySelector('.bit2');
    const top = (fp && fp.innerHTML ? fp.offsetTop + fp.offsetHeight : 0) + 12, right = bit && bit.offsetWidth ? bit.offsetLeft - 10 : sw - 12;
    const aw = Math.max(50, right - 12), ah = Math.max(50, sh - top - 12), sc = Math.min(aw / vw, ah / vh);
    box.style.left = 12 + (aw - vw * sc) / 2 + 'px'; box.style.top = top + (ah - vh * sc) / 2 + 'px';
    box.style.width = vw * sc + 'px'; box.style.height = vh * sc + 'px';
  };
  let pend = 0; const later = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; fit(); }); };
  if (window.MutationObserver) new MutationObserver(later).observe(svg, {subtree: true, childList: true, attributes: true, attributeFilter: ['style']}); // redrawn parts refit too; a tilting beam (transform) does not
  K.stage.planLay = lay; addEventListener('resize', lay); if (window.ResizeObserver) new ResizeObserver(lay).observe(K.stage); later();
  const P = {svg,
    el(tag, a, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in a) e.setAttribute(k, a[k]); (parent || svg).appendChild(e); return e; },
    g(parent) { return P.el('g', {}, parent); },
    text(x, y, t, a, parent) { const e = P.el('text', Object.assign({x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'pt'}, a || {}), parent); e.textContent = t; return e; },
    // a label on a dark plate with a coloured frame; lines is one string or several (stacked)
    pill(x, y, lines, col, parent, fs = 26) {
      const L = [].concat(lines), g = P.g(parent), r = P.el('rect', {rx: fs * .6, fill: 'rgba(8,14,30,.94)', stroke: col, 'stroke-width': 3}, g), tx = [];
      const lay = () => { const wd = Math.max(...L.map(s => s.length)) * fs * .58 + 26, ht = L.length * fs * 1.25 + fs * .55;
        r.setAttribute('x', x - wd / 2); r.setAttribute('y', y - ht / 2); r.setAttribute('width', wd); r.setAttribute('height', ht);
        L.forEach((s, i) => { tx[i] = tx[i] || P.text(x, 0, '', {'font-size': fs}, g); tx[i].textContent = s; tx[i].setAttribute('y', y + (i - (L.length - 1) / 2) * fs * 1.25); }); };
      lay(); g.set = s => { L.length = 0; L.push(...[].concat(s)); tx.forEach(t => { t.textContent = ''; }); lay(); }; return g;
    },
    // a measuring line with end ticks and an optional tick every `step`
    dim(x1, y1, x2, y2, col, every, parent) {
      const g = P.g(parent), v = x1 === x2, tk = 9;
      P.el('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round'}, g);
      for (const [x, y] of [[x1, y1], [x2, y2]]) P.el('line', v ? {x1: x - tk, y1: y, x2: x + tk, y2: y} : {x1: x, y1: y - tk, x2: x, y2: y + tk}, g).setAttribute('style', `stroke:${col};stroke-width:4;stroke-linecap:round`);
      g.marks = P.g(g);
      if (every) { const n = Math.round((v ? y2 - y1 : x2 - x1) / every); for (let i = 1; i < n; i++) { const x = v ? x1 : x1 + i * every, y = v ? y1 + i * every : y1; P.el('line', v ? {x1: x - 6, y1: y, x2: x + 6, y2: y} : {x1: x, y1: y - 6, x2: x, y2: y + 6}, g.marks).setAttribute('style', `stroke:${col};stroke-width:3`); } }
      return g;
    },
    show(e, v = true) { e.style.display = v ? '' : 'none'; }
  };
  return P;
}

// ---------------- 629: will 5 t of peas be enough for a 500 m × 400 m field (260 kg per hectare)? ----------------
T[629] = {
  mod: 5, modName: 'Обшивка станції', plan: true,
  cond: 'Чи вистачить фермерці Поліні Працелюб 5 т гороху, щоб засіяти ним поле, яке має форму прямокутника зі сторонами <b class="ka">500 м</b> і <b class="kb">400 м</b>, якщо на 1 га землі треба висіяти <b>260 кг</b> гороху?',
  steps: ['Розбираємось', 'Гектари', 'Горох', 'Відповідь'],
  planCards: [{t: 'Знайти площу поля в гектарах', s: 'Гектари'}, {t: 'Знайти, скільки гороху треба на все поле', s: 'Горох', h: 'Горох рахують на кожен гектар. Спершу дізнайся, скільки гектарів займає поле.'},
    {t: 'Порівняти, скільки гороху треба і скільки є', s: 'Порівняти', h: 'Порівнювати можна, коли знаємо, скільки гороху треба на все поле.'}],
  planExtra: {t: 'Знайти периметр поля', h: 'Периметр - це довжина межі поля, а горох сіють на всю площу. Ця дія тут зайва.'},
  build(K) {
    // field 500 × 400 m drawn 400 × 320: one hectare (100 m × 100 m) is an 80 px square
    const P = plan(K, 680, 580), X = {P}, x0 = 130, y0 = 70, cell = 80, A = '#ffc531', B = '#38d6ff';
    X.lHa = P.pill(330, 30, '1 клітинка = 1 га = 100 м × 100 м', '#c9d3df', null, 23);
    P.el('rect', {x: x0, y: y0, width: 400, height: 320, rx: 8, fill: '#8a5a3c', stroke: '#2a1a10', 'stroke-width': 4});
    X.tiles = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      const g = P.g();
      P.el('rect', {x: x0 + c * cell + 4, y: y0 + r * cell + 4, width: cell - 8, height: cell - 8, rx: 8, fill: (r + c) % 2 ? '#3f9c52' : '#58b86a', stroke: '#1f4f2a', 'stroke-width': 2}, g);
      g.num = P.text(x0 + c * cell + cell / 2, y0 + r * cell + cell / 2, String(r * 5 + c + 1), {'font-size': 30}, g);
      g.kg = P.g(g); P.text(x0 + c * cell + cell / 2, y0 + r * cell + cell / 2 - 8, '260', {'font-size': 24}, g.kg); P.text(x0 + c * cell + cell / 2, y0 + r * cell + cell / 2 + 16, 'кг', {'font-size': 16}, g.kg);
      X.tiles.push(g);
    }
    X.dA = P.dim(x0, 418, x0 + 400, 418, A, cell); X.lA = P.pill(330, 448, '500 м', A);
    X.dB = P.dim(560, y0, 560, y0 + 320, B, cell); X.lB = P.pill(624, 230, '400 м', B);
    X.lS = P.pill(330, 515, 'Є 5 т гороху', '#e9c46a');
    // comparison: what is needed against what there is (5200 kg is 400 px)
    X.bars = P.g(); const k = 400 / 5200;
    P.el('rect', {x: x0, y: 490, width: 5200 * k, height: 30, rx: 8, fill: '#ff6b6b'}, X.bars); P.text(x0 + 200, 505, 'треба 5200 кг', {'font-size': 21}, X.bars);
    P.el('rect', {x: x0, y: 530, width: 5000 * k, height: 30, rx: 8, fill: '#e9c46a'}, X.bars); P.text(x0 + 192, 545, 'є 5 т = 5000 кг', {'font-size': 21, style: 'fill:#2a1a00'}, X.bars);
    X.gap = P.g(X.bars); P.el('rect', {x: x0 + 5000 * k, y: 530, width: 200 * k, height: 30, fill: 'none', stroke: '#ff6b6b', 'stroke-width': 3, 'stroke-dasharray': '5 4'}, X.gap);
    P.pill(x0 + 400 + 66, 545, ['бракує', '200 кг'], '#ff6b6b', X.gap, 18);
    X.show = (n, kg) => X.tiles.forEach((t, i) => { P.show(t, i < n); P.show(t.num, !kg); P.show(t.kg, !!kg); });
    return X;
  },
  state(K, X, i) {
    const P = X.P;
    X.show(i >= 2 ? 20 : 0, i >= 4); P.show(X.lHa, i >= 1); P.show(X.dA.marks, i >= 1); P.show(X.dB.marks, i >= 1);
    P.show(X.lS, i < 4); P.show(X.bars, i >= 4); P.show(X.gap, i >= 5);
    K.formula(F('1 га = 10 000 м²', i >= 3 && '=Поле: 5 · 4 = 20 га', i >= 4 && '=Треба: 20 · 260 = 5200 кг'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Що треба з\'ясувати в задачі?', ok(K, X) { const P = X.P; P.show(X.lHa); P.show(X.dA.marks); P.show(X.dB.marks); }, opts: [
      {t: 'Чи вистачить 5 т гороху, щоб засіяти все поле.', ok: true},
      {t: 'Скільки гороху залишиться після сівби.', h: 'Може статися, що нічого не залишиться. Спершу треба дізнатися, чи гороху взагалі вистачить.'},
      {t: 'Лише площу поля.', h: 'Площа - тільки крок до відповіді. Питають, чи вистачить гороху.'}]},
    {step: 2, kind: 'action', say: s => s.count ? 'Ряд розмічено. Розміть усе поле.' : '1 га - це квадрат 100 м × 100 м. Розміть поле на гектари, ряд за рядом.',
      btn: 'Розмітити ряд', all: 'Розмітити все поле', n: 4, countText: n => `Рядів: ${n}`,
      run(K, X, n, all, from = n - 1) { for (let i = 5 * from; i < 5 * n; i++) { const t = X.tiles[i]; X.P.show(t, false); K.later(90 * (i - 5 * from), () => X.P.show(t)); } }},
    {step: 2, kind: 'input', say: 'Поле розмічено. Скільки гектарів займає поле?', okHint: 'Так! 500 м - це 5 разів по 100 м, 400 м - 4 рази. 5 · 4 = 20 га.',
      fields: [{pre: 'Площа поля:', post: 'га', want: 20, hints: {9: 'Ти додав 5 + 4. На полі 4 ряди по 5 гектарів.', 200000: 'Це квадратні метри: 500 · 400. В 1 га - 10 000 м², тож поділи на 10 000.', 2000: 'В 1 га - 10 000 м². 200 000 : 10 000 = ?'}, hint: 'Порахуй зелені квадрати: 4 ряди по 5.'}]},
    {step: 3, kind: 'input', big: true, say: 'На кожен гектар - 260 кг гороху. Скільки гороху треба на все поле?', enter(K, X) { X.show(20, true); },
      fields: [{pre: '20 {·} 260 =', post: 'кг', want: 5200, hints: {280: 'Ти додав. На кожен з 20 гектарів - по 260 кг: множимо.', 520: '260 · 2 = 520. А гектарів 20: помнож ще на 10.'}, hint: '260 · 2 = 520, а 260 · 20 = 520 · 10.'}],
      ok(K, X) { X.P.show(X.lS, false); X.P.show(X.bars); K.formula(F('1 га = 10 000 м²', '=Поле: 5 · 4 = 20 га', '=Треба: 20 · 260 = 5200 кг')); }},
    {step: 4, kind: 'choice', say: 'Є 5 т = 5000 кг гороху, а треба 5200 кг. Чи вистачить?', ok(K, X) { X.P.show(X.gap); },
      opts: [{t: 'Не вистачить: бракує 200 кг.', ok: true}, {t: 'Вистачить, і ще залишиться 200 кг.', h: 'Треба 5200 кг, а є лише 5000 кг. Порівняй смужки на кресленні.'}, {t: 'Вистачить рівно.', h: '5000 і 5200 - різні числа. Порівняй смужки на кресленні.'}]}
  ],
  done: 'Не вистачить: треба 5200 кг гороху, а є 5000 кг.',
  solution: '1) 500 м = 5 · 100 м, 400 м = 4 · 100 м, тож площа поля 5 · 4 = 20 (га).<br>2) 260 · 20 = 5200 (кг) - стільки гороху треба.<br>3) 5 т = 5000 кг, 5000 < 5200.<br><b>Відповідь: не вистачить.</b>',
  recap: {1: 'Чи вистачить 5 т гороху на все поле.', 2: 'Поле - <b>20 га</b>.', 3: 'Треба 20 · 260 = <b>5200 кг</b>.', 4: '5000 кг < 5200 кг: не вистачить.'},
  ex: [
    {t: '1 га - квадрат 100 м × 100 м, тобто 10 000 м².', show(K, X) { T[629].state(K, X, 1); X.show(1); }},
    {t: 'Уздовж 500 м вміщується 5 таких квадратів, уздовж 400 м - 4. Поле: 5 · 4 = 20 га.', show(K, X) { T[629].state(K, X, 1); K.anim(1600, k => X.show(Math.round(20 * k))); }},
    {t: 'На кожен гектар - 260 кг: 260 · 20 = 5200 кг гороху.', show(K, X) { T[629].state(K, X, 3); X.show(20, true); }},
    {t: 'У фермерки 5 т = 5000 кг гороху.', show(K, X) { T[629].state(K, X, 4); }},
    {t: '5000 < 5200, тож гороху не вистачить: бракує 200 кг.', show(K, X) { T[629].state(K, X, 5); }}
  ]
};

// ---------------- 630: tiles 15 cm for a wall 4 m 50 cm × 3 m: are 15 boxes of 40 enough? ----------------
T[630] = {
  mod: 5, modName: 'Обшивка станції', plan: true,
  cond: 'Батько вирішив обкласти кахлем стіну кухні, довжина якої дорівнює <b class="ka">4 м 50 см</b>, а висота - <b class="kc">3 м</b>. Чи вистачить йому 15 ящиків кахлю, якщо одна плитка має форму квадрата зі стороною <b>15 см</b>, а в одному ящику міститься <b>40 плиток</b>?',
  steps: ['Розбираємось', 'Ряди', 'Усього', 'Відповідь'],
  planCards: [{t: 'Знайти, скільки плиток у ряду і скільки рядів', s: 'Ряди'}, {t: 'Знайти, скільки плиток треба на всю стіну', s: 'Усього', h: 'Щоб знайти всі плитки, треба знати, скільки їх у ряду і скільки рядів.'},
    {t: 'Порахувати плитки в ящиках і порівняти', s: 'Порівняти', h: 'Порівнювати можна, коли знаємо, скільки плиток треба на стіну.'}],
  planExtra: {t: 'Знайти периметр стіни', h: 'Периметр - це довжина краю стіни, а плитку кладуть на всю площу. Ця дія тут зайва.'},
  build(K) {
    // wall 450 × 300 cm drawn at 0.8 px per cm: one tile (15 cm) is 12 px; rows are laid from the floor up
    const P = plan(K, 680, 515), X = {P}, x0 = 150, y0 = 50, s = 12, A = '#ffc531', Cc = '#5be37f';
    X.lT = P.pill(330, 22, 'плитка - квадрат 15 см × 15 см', '#8fd3ff', null, 22);
    P.el('rect', {x: x0, y: y0, width: 360, height: 240, fill: '#cfd8e6', stroke: '#5d6b80', 'stroke-width': 4});
    X.tiles = []; const tg = P.g();
    for (let i = 0; i < 600; i++) { const c = i % 30, r = Math.floor(i / 30); X.tiles.push(P.el('rect', {x: x0 + c * s + .8, y: y0 + 240 - (r + 1) * s + .8, width: s - 1.6, height: s - 1.6, rx: 2, fill: (c + r) % 2 ? '#2f86e8' : '#8fd3ff'}, tg)); }
    X.dA = P.dim(x0, 312, x0 + 360, 312, A); X.lA = P.pill(330, 340, '4 м 50 см = 450 см', A, null, 23);
    X.dC = P.dim(530, y0, 530, y0 + 240, Cc); X.lC = P.pill(602, 170, ['3 м =', '300 см'], Cc, null, 22);
    X.lRow = P.pill(330, y0 + 240 - s - 22, '30 плиток у ряду', '#8fd3ff', null, 20);
    X.lRows = P.pill(80, 170, ['20', 'рядів'], '#8fd3ff', null, 22);
    // 15 boxes of 40 tiles
    X.crates = P.g();
    for (let k = 0; k < 15; k++) { const x = 30 + k * 40; P.el('rect', {x, y: 378, width: 34, height: 34, rx: 6, fill: '#c8915a', stroke: '#5a3a1a', 'stroke-width': 2}, X.crates); P.text(x + 17, 395, '40', {'font-size': 18, style: 'fill:#2a1500'}, X.crates); }
    X.lBox = P.pill(330, 445, '15 ящиків по 40 плиток', '#e9c46a', null, 22);
    X.lNeed = P.pill(330, 488, 'треба 600 = є 600: вистачить', '#5be37f', null, 22);
    X.set = (n, dly) => X.tiles.forEach((t, i) => { if (i >= n) { t.style.display = 'none'; return; } if (!dly || t.style.display !== 'none') { t.style.display = ''; return; }
      K.later(dly * (n > 30 ? Math.floor(i / 30) : i), () => { t.style.display = ''; }); });
    return X;
  },
  state(K, X, i) {
    const P = X.P;
    X.set(i === 2 ? 30 : i >= 3 ? 600 : 0); P.show(X.lRow, i === 2); P.show(X.lRows, i >= 3); X.lBox.set(i >= 5 ? 'є 15 · 40 = 600 плиток' : '15 ящиків по 40 плиток'); P.show(X.lNeed, i >= 6);
    K.formula(F('Плитка: 15 см × 15 см', i >= 2 && '=У ряду: 450 : 15 = 30', i >= 3 && '=Рядів: 300 : 15 = 20', i >= 4 && '=Треба: 30 · 20 = 600', i >= 5 && '=Є: 15 · 40 = 600'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Що треба з\'ясувати в задачі?', opts: [
      {t: 'Чи вистачить 15 ящиків кахлю на всю стіну.', ok: true},
      {t: 'Скільки ящиків залишиться.', h: 'Може, нічого не залишиться. Спершу дізнаймося, чи плиток вистачить.'},
      {t: 'Яка площа однієї плитки.', h: 'Плитку ми знаємо: 15 см на 15 см. Питають, чи вистачить ящиків на стіну.'}]},
    {step: 2, kind: 'input', big: true, say: 'Стіна завдовжки 4 м 50 см = 450 см. Скільки плиток по 15 см ляже в один ряд?',
      fields: [{pre: '450 {:} 15 =', post: 'плиток', want: 30, hints: {3: '4 м 50 см - це 450 см. 450 : 15 - більше, ніж 3.', 435: 'Ти відняв. Плитки кладемо одна за одною: ділимо 450 на 15.', 6750: 'Ти помножив. Треба дізнатися, скільки разів 15 см вміщується в 450 см: ділимо.'}, hint: '15 · 3 = 45, тож 15 · 30 = 450.'}],
      ok(K, X) { X.set(30, 40); X.P.show(X.lRow); }},
    {step: 2, kind: 'input', big: true, say: 'Ряд готовий. Стіна заввишки 3 м = 300 см. Скільки рядів до стелі?',
      fields: [{pre: '300 {:} 15 =', post: 'рядів', want: 20, hints: {2: '3 м - це 300 см, а не 30 см. 300 : 15 = ?', 285: 'Ти відняв. Ряди кладемо один на одного: ділимо 300 на 15.', 4500: 'Ти помножив. Скільки разів 15 см вміщується в 300 см? Ділимо.'}, hint: '15 · 2 = 30, тож 15 · 20 = 300.'}],
      ok(K, X) { X.set(600, 90); X.P.show(X.lRow, false); X.P.show(X.lRows); }},
    {step: 3, kind: 'input', big: true, say: 'Уся стіна в плитці. Скільки плиток треба?',
      fields: [{pre: '30 {·} 20 =', post: 'плиток', want: 600, hints: {50: 'Ти додав 30 + 20. 20 рядів по 30 плиток - це множення.', 60: 'Перевір нулі: 30 · 20 = 3 · 2 · 100.'}, hint: '3 · 2 = 6, а тепер допиши два нулі.'}]},
    {step: 4, kind: 'input', big: true, say: 'У 15 ящиках по 40 плиток. Скільки плиток у всіх ящиках?',
      fields: [{pre: '15 {·} 40 =', post: 'плиток', want: 600, hints: {55: 'Ти додав. 15 ящиків по 40 плиток - це множення.'}, hint: '15 · 4 = 60. А 15 · 40 у 10 разів більше.'}],
      ok(K, X) { X.lBox.set('є 15 · 40 = 600 плиток'); K.formula(F('Плитка: 15 см × 15 см', '=У ряду: 450 : 15 = 30', '=Рядів: 300 : 15 = 20', '=Треба: 30 · 20 = 600', '=Є: 15 · 40 = 600')); }},
    {step: 4, kind: 'choice', say: 'Треба 600 плиток, у ящиках теж 600. Чи вистачить кахлю?', ok(K, X) { X.P.show(X.lNeed); },
      opts: [{t: 'Вистачить: плиток рівно стільки, скільки треба.', ok: true}, {t: 'Не вистачить.', h: 'Треба 600 плиток, і в ящиках 600. Порівняй ці числа.'}, {t: 'Вистачить, і ще залишиться 5 ящиків.', h: 'Усі 600 плиток підуть на стіну, зайвих не буде.'}]}
  ],
  done: 'Вистачить: треба 600 плиток, і в ящиках рівно 600.',
  solution: '1) 4 м 50 см = 450 см, 450 : 15 = 30 (плиток) - в одному ряду.<br>2) 3 м = 300 см, 300 : 15 = 20 (рядів).<br>3) 30 · 20 = 600 (плиток) - треба.<br>4) 15 · 40 = 600 (плиток) - є.<br><b>Відповідь: вистачить.</b>',
  recap: {1: 'Чи вистачить 15 ящиків на стіну.', 2: '<b>30</b> плиток у ряду, <b>20</b> рядів.', 3: 'Треба 30 · 20 = <b>600</b> плиток.', 4: 'Є 15 · 40 = 600: вистачить.'},
  ex: [
    {t: 'Стіна 450 см на 300 см. Плитка - квадрат 15 см на 15 см.', show(K, X) { T[630].state(K, X, 0); }},
    {t: 'В один ряд лягає 450 : 15 = 30 плиток.', show(K, X) { T[630].state(K, X, 0); X.P.show(X.lRow); K.later(600, () => X.set(30, 40)); }},
    {t: 'Рядів до стелі 300 : 15 = 20. Разом 30 · 20 = 600 плиток.', show(K, X) { T[630].state(K, X, 2); K.later(600, () => { X.P.show(X.lRow, false); X.P.show(X.lRows); X.set(600, 90); }); }},
    {t: 'У 15 ящиках по 40 плиток: 15 · 40 = 600 плиток.', show(K, X) { T[630].state(K, X, 5); }},
    {t: '600 = 600, тож кахлю вистачить рівно на всю стіну.', show(K, X) { T[630].state(K, X, 6); }}
  ]
};

// ---------------- the box MNKPEFST of fig. 178 (9 × 5 × 6 cm), for 633 and 635 ----------------
function box178(K) {
  const k = 1.3, X = boxScene(K, {a: 9 * k, b: 5 * k, c: 6 * k, la: '9 см', lb: '5 см', lc: '6 см', box: {opacity: .18, ca: 0x9fb0c8, cb: 0x9fb0c8, cc: 0x9fb0c8}});
  X.P = corners(K, 9 * k, 5 * k, 6 * k, ['M', 'P', 'T', 'E', 'N', 'K', 'S', 'F']);
  X.V = vLabels(K, X.P, 3 * k);
  const faces = {}, rods = {}, cols = {o: K.C.org};
  X.face = (name, col = HL) => { const key = name + col; if (!faces[key]) faces[key] = hlFace(K, name.split('').map(n => X.P[n]), col, col === HL); faces[key].visible = true; return faces[key]; };
  X.edge = (name, col = HL) => { const key = name + col; if (!rods[key]) rods[key] = hlRod(K, X.P[name[0]], X.P[name[1]], col, col === HL ? .42 : .3, col === HL); if (col === HL) { const glow = hlRod(K, X.P[name[0]], X.P[name[1]], col, .8, true, rods[key]); glow.material.opacity = .3; pulses[pulses.length - 1].base = .3; glow.position.set(0, 0, 0); glow.quaternion.identity(); glow.visible = true; } rods[key].visible = true; return rods[key]; };
  X.vtx = hlDot(K, X.P.K, HL);
  X.clear = () => { for (const f of Object.values(faces)) f.visible = false; for (const r of Object.values(rods)) r.visible = false; X.vtx.visible = false; };
  X.centre = name => name.split('').reduce((s, n) => s.add(X.P[n]), K.V3(0, 0, 0)).multiplyScalar(.25);
  return X;
}

// ---------------- 633: name edges and faces of MNKPEFST ----------------
T[633] = {
  mod: 2, modName: 'Лабораторія деталей', startAz: .42, startPolar: 1.15,
  cond: 'На рисунку зображено прямокутний паралелепіпед MNKPEFST. Назвіть: 1) ребра, які є сторонами грані EFST; 2) грані, яким належить вершина K; 3) ребра, які дорівнюють ребру NK; 4) грані, які мають спільне ребро ME; 5) грань, яка дорівнює грані PTSK.',
  steps: ['Грань EFST', 'Вершина K', 'Ребра', 'Рівні грані'],
  build: K => box178(K),
  state(K, X) { X.clear(); K.formula(F('<span class="ltr">MNKPEFST</span>', 'Знизу: M, N, K, P', 'Зверху: E, F, S, T')); },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Знайди верхню грань EFST - вона блимає рожевим. Які ребра є її сторонами?',
      enter(K, X) { X.clear(); X.face('EFST'); }, ok(K, X) { ['EF', 'FS', 'ST', 'TE'].forEach(e => X.edge(e, OKC)); },
      opts: [{t: 'EF, FS, ST, TE', ok: true}, {t: 'EM, FN, SK, TP', h: 'Ці ребра йдуть від грані EFST униз. Вони не лежать на ній.'}, {t: 'MN, NK, KP, PM', h: 'Це сторони нижньої грані MNKP. А EFST - верхня.'}]},
    {step: 2, kind: 'choice', say: 'Знайди вершину K - вона блимає рожевим. Яким граням вона належить? Поверни паралелепіпед, щоб побачити.',
      enter(K, X) { X.clear(); X.vtx.visible = true; }, ok(K, X) { ['MNKP', 'NFSK', 'PTSK'].forEach(f => X.face(f, OKC)); },
      opts: [{t: 'MNKP, NFSK, PTSK', ok: true}, {t: 'MNKP, EFST, PTSK', h: 'EFST - верхня грань, вершини K у ній немає. K - внизу.'}, {t: 'NFSK, MEFN, PTSK', h: 'MEFN - ліва грань, вона далеко від K. Подивись на нижню грань.'}]},
    {step: 3, kind: 'choice', say: 'Знайди ребро NK - воно блимає рожевим, його довжина 9 см. Які ребра дорівнюють йому?',
      enter(K, X) { X.clear(); X.edge('NK'); }, ok(K, X) { ['MP', 'ET', 'FS'].forEach(e => X.edge(e, OKC)); },
      opts: [{t: 'MP, ET, FS', ok: true}, {t: 'NF, KS, PT', h: 'Це вертикальні ребра, вони по 6 см. А NK - 9 см.'}, {t: 'NM, KP, ST', h: 'Це ребра по 5 см. А NK - 9 см.'}]},
    {step: 3, kind: 'choice', say: 'Знайди ребро ME - воно блимає рожевим. Які грані мають спільне ребро ME?',
      enter(K, X) { X.clear(); X.edge('ME'); }, ok(K, X) { X.face('MPTE', OKC); X.face('MEFN', OKC); },
      opts: [{t: 'MPTE і MEFN', ok: true}, {t: 'MNKP і EFST', h: 'Це нижня і верхня грані. Ребро ME з\'єднує їх, але не лежить на них.'}, {t: 'PTSK і NFSK', h: 'Ці грані з іншого боку. На них немає ні M, ні E.'}]},
    {step: 4, kind: 'choice', say: 'Знайди праву грань PTSK - вона блимає рожевим. Яка грань дорівнює їй?',
      enter(K, X) { X.clear(); X.face('PTSK'); }, ok(K, X) { X.face('MEFN', OKC); },
      opts: [{t: 'MEFN', ok: true}, {t: 'MNKP', h: 'MNKP - нижня грань 9 × 5 см. А PTSK - бічна, 5 × 6 см.'}, {t: 'EFST', h: 'EFST - верхня грань 9 × 5 см. Рівна PTSK - протилежна їй, ліва грань.'}]}
  ],
  done: 'Усі ребра й грані названо правильно!',
  solution: '1) EF, FS, ST, TE.<br>2) MNKP, NFSK, PTSK.<br>3) MP, ET, FS.<br>4) MPTE і MEFN.<br>5) MEFN.',
  recap: {1: 'EF, FS, ST, TE', 2: 'MNKP, NFSK, PTSK', 3: 'MP, ET, FS; грані MPTE і MEFN', 4: 'MEFN'},
  ex: [
    {t: 'Нижня грань - MNKP, верхня - EFST. Ребра ME, PT, KS, NF з\'єднують їх.', show(K, X) { X.clear(); X.face('MNKP', OKC); X.face('EFST'); }},
    {t: 'Сторони грані EFST - ребра EF, FS, ST і TE.', show(K, X) { X.clear(); X.face('EFST'); ['EF', 'FS', 'ST', 'TE'].forEach(e => X.edge(e, OKC)); }},
    {t: 'Вершина K - кутик. У кутику сходяться три грані: MNKP, NFSK і PTSK.', show(K, X) { X.clear(); X.vtx.visible = true; ['MNKP', 'NFSK', 'PTSK'].forEach(f => X.face(f, OKC)); }},
    {t: 'Рівні ребра паралельні: NK = MP = ET = FS = 9 см. Ребро ME - спільне для MPTE і MEFN.', show(K, X) { X.clear(); X.edge('NK'); ['MP', 'ET', 'FS'].forEach(e => X.edge(e, OKC)); }},
    {t: 'Протилежні грані рівні: PTSK = MEFN.', show(K, X) { X.clear(); X.face('PTSK'); X.face('MEFN', OKC); }}
  ]
};

// ---------------- 635: face areas, surface, edges of the same box ----------------
T[635] = {
  mod: 5, modName: 'Обшивка станції', startAz: .42, startPolar: 1.15, worldR: 11,
  cond: 'Виміри прямокутного паралелепіпеда MNKPEFST дорівнюють <b class="ka">9 см</b>, <b class="kb">5 см</b> і <b class="kc">6 см</b>. Обчисліть: 1) площу грані MNKP; 2) площу грані NFSK; 3) площу поверхні паралелепіпеда; 4) суму довжин усіх його ребер.',
  steps: ['Грань MNKP', 'Грань NFSK', 'Поверхня', 'Ребра'],
  build(K) {
    const X = box178(K);
    X.aL = {MNKP: K.label('o', X.centre('MNKP').add(K.V3(0, .2, 0)), '45 см²'), NFSK: K.label('o', X.centre('NFSK'), '54 см²'), PTSK: K.label('o', X.centre('PTSK').add(K.V3(.4, 0, 0)), '30 см²')};
    return X;
  },
  state(K, X, i) {
    X.clear(); for (const k in X.aL) X.aL[k].show(false);
    if (i >= 1) { X.face('MNKP', OKC); X.aL.MNKP.show(); }
    if (i >= 2) { X.face('NFSK', OKC); X.aL.NFSK.show(); }
    if (i >= 3) { X.face('PTSK', OKC); X.aL.PTSK.show(); }
    K.formula(F('S = a · b', i >= 1 && 'MNKP: 9 · 5 = 45', i >= 2 && 'NFSK: 9 · 6 = 54', i >= 3 && 'PTSK: 5 · 6 = 30', i >= 4 && '=S = 258 см²', i >= 5 && '=Ребра: 80 см'));
  },
  flow: [
    {step: 1, kind: 'input', big: true, say: 'Привіт! Знайди нижню грань MNKP - вона блимає рожевим. Це прямокутник 9 см × 5 см. Яка її площа?', enter(K, X) { X.face('MNKP'); },
      fields: [{pre: 'S = 9 {·} 5 =', post: 'см²', want: 45, hints: {14: 'Ти додав. Площа прямокутника - добуток сторін.', 28: '28 см - це периметр. А площа - 9 · 5.'}, hint: 'Помнож 9 на 5.'}],
      ok(K, X) { T[635].state(K, X, 1); }},
    {step: 2, kind: 'input', big: true, say: 'Знайди задню грань NFSK - вона блимає рожевим. Це 9 см × 6 см. Яка її площа?', enter(K, X) { X.face('NFSK'); },
      fields: [{pre: 'S = 9 {·} 6 =', post: 'см²', want: 54, hints: {15: 'Ти додав. Площа - добуток сторін.', 30: '30 см - це периметр. А площа - 9 · 6.'}, hint: 'Помнож 9 на 6.'}],
      ok(K, X) { T[635].state(K, X, 2); }},
    {step: 3, kind: 'input', big: true, say: 'Знайди праву грань PTSK - вона блимає рожевим. Це 5 см × 6 см. Яка її площа?', enter(K, X) { X.face('PTSK'); K.goAngle(1.05, 1.12); },
      fields: [{pre: 'S = 5 {·} 6 =', post: 'см²', want: 30, hints: {11: 'Ти додав. Площа - добуток сторін.', 22: '22 см - це периметр. А площа - 5 · 6.'}, hint: 'Помнож 5 на 6.'}],
      ok(K, X) { T[635].state(K, X, 3); }},
    {step: 3, kind: 'input', big: true, say: 'Граней 6, і кожна має рівну протилежну. Знайди площу поверхні.', enter(K) { K.goView('start'); },
      fields: [{pre: 'S = 2 {·} (45 + 54 + 30) =', post: 'см²', want: 258, hints: {129: '129 - це лише три грані. У кожної є рівна пара: множимо на 2.'}, hint: '45 + 54 + 30 = 129. А тепер помнож на 2.'}]},
    {step: 4, kind: 'input', big: true, say: 'Ребер 12: по 4 довжиною 9 см, 5 см і 6 см. Знайди суму довжин усіх ребер.',
      enter(K, X) { X.clear(); for (const k in X.aL) X.aL[k].show(false); ['MP', 'NK', 'ET', 'FS'].forEach(e => X.edge(e, K.C.a)); ['PK', 'MN', 'TS', 'EF'].forEach(e => X.edge(e, K.C.b)); ['ME', 'PT', 'KS', 'NF'].forEach(e => X.edge(e, K.C.c)); },
      fields: [{pre: '4 {·} (9 + 5 + 6) =', post: 'см', want: 80, hints: {20: '20 см - лише три ребра. Кожної довжини по 4 ребра.', 60: 'Ребер кожної довжини 4, а не 3.'}, hint: '9 + 5 + 6 = 20. А тепер помнож на 4.'}]}
  ],
  done: 'Паралелепіпед обшито: S = 258 см², ребра - 80 см.',
  solution: '1) S(MNKP) = 9 · 5 = 45 (см²).<br>2) S(NFSK) = 9 · 6 = 54 (см²).<br>3) S = 2 · (45 + 54 + 5 · 6) = 2 · 129 = 258 (см²).<br>4) 4 · (9 + 5 + 6) = 80 (см).',
  recap: {1: 'S(MNKP) = <b>45 см²</b>', 2: 'S(NFSK) = <b>54 см²</b>', 3: 'S = 2 · 129 = <b>258 см²</b>', 4: 'Ребра: <b>80 см</b>'},
  ex: [
    {t: 'Нижня грань MNKP - прямокутник 9 × 5: її площа 45 см².', show(K, X) { T[635].state(K, X, 1); }},
    {t: 'Задня грань NFSK - 9 × 6 = 54 см². Права PTSK - 5 × 6 = 30 см².', show(K, X) { T[635].state(K, X, 3); }},
    {t: 'Протилежні грані рівні: верхня = нижня, передня = задня, ліва = права.', show(K, X) { T[635].state(K, X, 3); X.face('EFST'); X.face('MPTE'); X.face('MEFN'); }},
    {t: 'S = 2 · (45 + 54 + 30) = 2 · 129 = 258 см².', show(K, X) { T[635].state(K, X, 4); }},
    {t: 'Ребер 12: по 4 довжиною 9, 5 і 6 см. 4 · (9 + 5 + 6) = 80 см.', show(K, X) { T[635].state(K, X, 5); T[635].flow[4].enter(K, X); }}
  ]
};

// ---------------- 634: the ladybug on a face of cube ABCDMNKP ----------------
T[634] = {
  mod: 1, modName: 'Шлюз фігур', startAz: .42, startPolar: 1.15,
  cond: 'На грані куба сидить сонечко. Назвіть грань куба, на якій воно сидить, якщо ви: 1) бачите сонечко; 2) не бачите його.',
  steps: ['Розбираємось', 'Бачимо', 'Не бачимо', 'Відповідь'],
  build(K) {
    const e = 8, X = {};
    // the faces take no shadows, or the edge bars would throw dark stripes across them
    K.solidBox(K.root, e - .3, e - .3, e - .3, 0x5a82bf, {r: .05, y: .15, line: 0, edges: false}).receiveShadow = false;
    K.glassBox(K.root, e, e, e, {ca: 0x41526e, cb: 0x41526e, cc: 0x41526e, edge: .4, opacity: 0});
    X.P = corners(K, e, e, e, ['A', 'D', 'P', 'M', 'B', 'C', 'K', 'N']);
    X.V = vLabels(K, X.P, e / 2);
    dashedEdges(K, X.P, e / 2, [['A', 'D'], ['D', 'C'], ['C', 'B'], ['B', 'A'], ['M', 'P'], ['P', 'K'], ['K', 'N'], ['N', 'M'], ['A', 'M'], ['D', 'P'], ['C', 'K'], ['B', 'N']]);
    X.bug = ladybug(K);
    X.onTop = () => X.bug.place(K.V3(.5, e + .05, -.5), K.V3(0, 1, 0));
    X.onLeft = () => X.bug.place(K.V3(-e / 2 - .05, e / 2, .5), K.V3(-1, 0, 0));
    X.crawl = () => { const from = X.bug.position.clone(); K.anim(1400, k => { const e = K.ease(k); X.bug.position.set(from.x + (-4.05 - from.x) * e, from.y + (4 - from.y) * e + Math.sin(e * Math.PI) * 2, from.z + (.5 - from.z) * e); X.bug.quaternion.setFromUnitVectors(K.V3(0, 1, 0), k > .5 ? K.V3(-1, 0, 0) : K.V3(0, 1, 0)); }, () => X.onLeft()); };
    X.fTop = hlFace(K, ['M', 'N', 'K', 'P'].map(n => X.P[n].clone().add(K.V3(0, .03, 0))), OKC, false);
    X.fLeft = hlFace(K, ['A', 'M', 'N', 'B'].map(n => X.P[n].clone().add(K.V3(-.03, 0, 0))), OKC, false);
    X.lTop = K.label('o', K.V3(0, e + 1.2, 0), '1) MNKP - бачимо'); X.lTop.show(false);
    X.lLeft = K.label('o', K.V3(-e / 2 - 1.2, e / 2 - 1.5, 0), '2) ABNM - не бачимо'); X.lLeft.show(false);
    return X;
  },
  state(K, X, i) {
    X.fTop.visible = (i >= 2 && i < 3) || i >= 4; X.fLeft.visible = i >= 4; X.lTop.show(i >= 4); X.lLeft.show(i >= 4);
    if (i <= 2) X.onTop(); else X.onLeft();
    if (i === 0) X.bug.visible = false;
    K.formula(F('Куб <span class="ltr">ABCDMNKP</span>', 'Знизу: A, B, C, D', 'Зверху: M, N, K, P'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Як назвати грань куба?', opts: [
      {t: 'Чотирма буквами її вершин, наприклад ABCD.', ok: true}, {t: 'Однією буквою.', h: 'Одна буква - це вершина, кутик. У грані 4 вершини.'}, {t: 'Двома буквами.', h: 'Дві букви - це ребро. Грань - квадрат з 4 вершинами.'}]},
    {step: 2, kind: 'choice', say: 'Сонечко сидить на грані, яку ми бачимо. Що це за грань?', enter(K, X) { X.onTop(); }, ok(K, X) { X.fTop.visible = true; },
      opts: [{t: 'MNKP', ok: true}, {t: 'ABCD', h: 'ABCD - нижня грань, на ній куб стоїть. Сонечко зверху.'}, {t: 'AMPD', h: 'AMPD - передня грань. А сонечко сидить зверху.'}]},
    {step: 3, kind: 'action', say: 'Повертаю куб, як на початку. Тепер сонечко переповзе на грань, якої спереду не видно.', btn: 'Пересадити сонечко', n: 1, nextDelay: 2600,
      // the cube is turned back to the start view first, so the left face is hidden whatever the child did with it
      enter(K) { K.goView('start', 900); },
      run(K, X) { X.fTop.visible = false; K.goView('start', 700); K.later(800, () => X.crawl()); }},
    {step: 3, kind: 'choice', say: 'Сонечка не видно. Поверни куб пальцем і знайди його. На якій воно грані?', enter(K, X) { X.onLeft(); }, ok(K, X) { X.fLeft.visible = true; },
      opts: [{t: 'ABNM', ok: true}, {t: 'DCKP', h: 'DCKP - права грань, її й так видно. Поверни куб іншим боком.'}, {t: 'BCKN', h: 'BCKN - задня грань. Сонечко сидить зліва.'}]},
    {step: 4, kind: 'next', btn: 'Записати відповідь', say: 'Ось відповідь: 1) коли сонечко видно, воно на верхній грані MNKP; 2) коли не видно - на лівій грані ABNM.',
      enter(K, X) { K.goView('start', 900); X.fTop.visible = true; X.fLeft.visible = true; X.lTop.show(); X.lLeft.show(); }}
  ],
  done: 'Сонечко знайдено: MNKP, коли його видно, і ABNM, коли не видно.',
  solution: '1) Бачимо сонечко на верхній грані: <b>MNKP</b>.<br>2) Не бачимо - воно на лівій грані: <b>ABNM</b>.',
  recap: {1: 'Грань називають 4 буквами вершин.', 2: 'Сонечко видно: воно на верхній грані <b>MNKP</b>.', 3: 'Сонечка не видно: воно на лівій грані <b>ABNM</b>.', 4: '1) MNKP; 2) ABNM'},
  ex: [
    {t: 'Грань куба - квадрат. Її називають 4 буквами вершин: ABCD, MNKP...', show(K, X) { T[634].state(K, X, 0); }},
    {t: 'Знизу грань ABCD, зверху - MNKP. Вершина M над A, N над B, K над C, P над D.', show(K, X) { T[634].state(K, X, 0); X.fTop.visible = true; }},
    {t: 'Сонечко зверху ми бачимо: воно на грані MNKP.', show(K, X) { T[634].state(K, X, 2); }},
    {t: 'Ліва грань ABNM спереду не видна. Поверни куб - і сонечко там.', v: 'left', show(K, X) { T[634].state(K, X, 4); }},
    {t: 'Відповідь: 1) MNKP; 2) ABNM.', show(K, X) { T[634].state(K, X, 4); }}
  ]
};

// ---------------- 643: the net of a 10 × 7 × 3 cm box ----------------
const NETC = [0xff8a1f, 0x2f86e8, 0xe8508f];
function netScene(K, a, b, c, k, texts) {
  const X = {}, sh = (b / 2 + c + b / 2 - (b / 2 + c)) / 2;
  X.net = netBox(K, a * k, b * k, c * k, NETC);
  X.shift = (b * k + c * k) / 2 - (c * k) / 2; X.net.root.position.z = X.shift;
  X.aL = {};
  const put = (face, txt, cls) => { X.aL[face] = K.label(cls, X.net.flat[face].clone().add(K.V3(0, 0, X.shift)), txt); X.aL[face].show(false); };
  put('bottom', texts[0], 'o'); put('top', texts[0], 'o'); put('front', texts[1], 'b'); put('back', texts[1], 'b'); put('left', texts[2], 'n'); put('right', texts[2], 'n');
  X.areas = v => { for (const f in X.aL) X.aL[f].show(v); };
  // how far the open net reaches from the centre, so the top view can come close enough for it to fill the stage
  X.net.fold(1); X.net.root.updateMatrixWorld(true);
  const bb = new K.THREE.Box3().setFromObject(X.net.root);
  K.setTopFit({x: Math.max(-bb.min.x, bb.max.x), z: Math.max(-bb.min.z, bb.max.z)});
  return X;
}
T[643] = {
  mod: 3, modName: 'Майстерня розгорток', worldR: 12,
  cond: 'На рисунку зображено розгортку прямокутного паралелепіпеда. 1) Зі скількох прямокутників складається розгортка? 2) Скільки пар рівних прямокутників містить розгортка? 3) Яка площа цієї розгортки, якщо виміри паралелепіпеда дорівнюють <b class="ka">10 см</b>, <b class="kb">7 см</b> і <b class="kc">3 см</b>?',
  steps: ['Розгортка', 'Пари', 'Площі', 'Відповідь'],
  planCards: [{t: 'Знайти пари однакових прямокутників', s: 'Пари'}, {t: 'Знайти площу одного прямокутника з кожної пари', s: 'Площі', need: []},
    {t: 'Додати площі всіх шести прямокутників', s: 'Відповідь', need: [0, 1], h: 'Щоб додати всі площі, треба знати площі прямокутників і скільки кожного.'}],
  planExtra: {t: 'Знайти об\'єм коробки', h: 'Об\'єм показує, скільки вміщує коробка, а нам треба площу картону. Ця дія тут зайва.'},
  build(K) { return netScene(K, 10, 7, 3, .55, ['70', '30', '21']); },
  state(K, X, i) {
    X.net.fold(i >= 1 ? 1 : 0); X.areas(i >= 4);
    K.formula(F('Коробка 10 × 7 × 3 см', i >= 2 && '6 прямокутників', i >= 3 && '3 пари рівних', i >= 5 && '=S = 2 · (70 + 30 + 21) = 242 см²'));
  },
  flow: [
    {step: 1, kind: 'action', say: 'Привіт! Ось коробка 10 см × 7 см × 3 см. Розріжемо її по ребрах і розгорнемо.', btn: 'Розгорнути коробку', n: 1, nextDelay: 2200,
      run(K, X) { X.net.to(1, 1800); K.later(400, () => K.goView('top', 1400)); }},
    {step: 1, kind: 'input', say: 'Ось розгортка. Зі скількох прямокутників вона складається?',
      fields: [{pre: 'Прямокутників:', post: '', want: 6, hints: {4: 'Порахуй усі: дно, кришку і 4 бічні стінки.', 5: 'Не забудь кришку: вона прикріплена до задньої стінки.'}, hint: 'У коробки 6 граней: дно, кришка і 4 стінки.'}]},
    {step: 2, kind: 'input', say: 'Однакові прямокутники мають однаковий колір. Скільки пар рівних прямокутників?',
      fields: [{pre: 'Пар рівних:', post: '', want: 3, hints: {6: '6 - це всі прямокутники. Пара - це два однакові, тож пар удвічі менше.', 2: 'Кольорів три: оранжевий, синій і рожевий. Кожен колір - пара.'}, hint: 'Порахуй кольори: кожен колір - одна пара.'}]},
    {step: 3, kind: 'input', say: 'Знайди площу одного прямокутника з кожної пари.',
      fields: [{pre: 'Оранжевий: 10 {·} 7 =', post: 'см²', want: 70, hint: 'Помнож 10 на 7.'}, {pre: 'Синій: 10 {·} 3 =', post: 'см²', want: 30, hint: 'Помнож 10 на 3.'}, {pre: 'Рожевий: 7 {·} 3 =', post: 'см²', want: 21, hint: 'Помнож 7 на 3.'}],
      ok(K, X) { X.areas(true); }},
    {step: 4, kind: 'input', big: true, say: 'Кожен прямокутник має пару. Яка площа всієї розгортки?',
      fields: [{pre: 'S = 2 {·} (70 + 30 + 21) =', post: 'см²', want: 242, hints: {121: '121 - лише по одному прямокутнику з кожної пари. Множимо на 2.'}, hint: '70 + 30 + 21 = 121. А тепер помнож на 2.'}]}
  ],
  done: 'Розгортка готова: 6 прямокутників, 3 пари, 242 см².',
  solution: '1) 6 прямокутників.<br>2) 3 пари рівних прямокутників.<br>3) S = 2 · (10 · 7 + 10 · 3 + 7 · 3) = 2 · 121 = 242 (см²).',
  recap: {1: '<b>6</b> прямокутників.', 2: '<b>3</b> пари.', 3: '70, 30 і 21 см²', 4: 'S = <b>242 см²</b>'},
  ex: [
    {t: 'Коробку розрізають по ребрах і розгортають на стіл.', show(K, X) { T[643].state(K, X, 0); K.later(600, () => X.net.to(1, 1800)); }},
    {t: 'У розгортці 6 прямокутників - це 6 граней коробки.', v: 'top', show(K, X) { T[643].state(K, X, 2); }},
    {t: 'Протилежні грані однакові: дно і кришка, передня і задня, ліва і права. Це 3 пари.', v: 'top', show(K, X) { T[643].state(K, X, 3); }},
    {t: 'Площі: 10 · 7 = 70, 10 · 3 = 30, 7 · 3 = 21 см².', v: 'top', show(K, X) { T[643].state(K, X, 4); }},
    {t: 'S = 2 · (70 + 30 + 21) = 2 · 121 = 242 см².', v: 'top', show(K, X) { T[643].state(K, X, 5); }}
  ]
};

// ---------------- 644: surface area from the net of fig. 183 (6, 4, 2 cm) ----------------
T[644] = {
  mod: 3, modName: 'Майстерня розгорток', worldR: 12,
  cond: 'Обчисліть площу поверхні прямокутного паралелепіпеда, розгортку якого зображено на рисунку. Виміри: <b class="ka">6 см</b>, <b class="kb">4 см</b> і <b class="kc">2 см</b>.',
  steps: ['Розбираємось', 'Складаємо', 'Площі граней', 'Відповідь'],
  planCards: [{t: 'Скласти коробку і знайти пари однакових граней', s: 'Пари'}, {t: 'Знайти площу однієї грані з кожної пари', s: 'Площі', need: []},
    {t: 'Додати площі всіх шести граней', s: 'Відповідь', need: [0, 1], h: 'Щоб додати всі площі, треба знати площі граней і скільки кожної.'}],
  planExtra: {t: 'Знайти об\'єм коробки', h: 'Об\'єм показує, скільки вміщує коробка, а площа поверхні - скільки треба картону. Ця дія тут зайва.'},
  build(K) { return netScene(K, 6, 4, 2, 1, ['24', '12', '8']); },
  state(K, X, i) {
    X.net.fold(i === 2 ? 0 : 1); X.areas(i >= 4);
    K.formula(F('Розгортка 6 × 4 × 2 см', i >= 3 && '3 пари рівних граней', i >= 5 && '=S = 2 · (24 + 12 + 8) = 88 см²'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Що таке площа поверхні паралелепіпеда?', enter(K) { K.goView('top', 1200); }, opts: [
      {t: 'Сума площ усіх 6 граней.', ok: true}, {t: 'Площа однієї грані.', h: 'Поверхня - це всі 6 граней разом, а не одна.'}, {t: 'Його об\'єм.', h: 'Об\'єм - це місткість. Поверхня - це площа всіх граней.'}]},
    {step: 2, kind: 'action', say: 'Це розгортка коробки 6 × 4 × 2 см. Складемо з неї коробку.', btn: 'Скласти коробку', n: 1, nextDelay: 2200,
      run(K, X) { K.goView('start', 1000); X.net.to(0, 1800); }},
    {step: 2, kind: 'choice', say: 'Коробка складена. Скільки пар однакових граней у неї?', ok(K, X) { X.net.to(1, 1600); K.later(500, () => K.goView('top', 1400)); },
      opts: [{t: '3 пари', ok: true}, {t: '6 пар', h: 'Граней 6, а пара - це дві грані. Пар удвічі менше.'}, {t: '2 пари', h: 'Пари: дно і кришка, передня і задня, ліва і права. Їх три.'}]},
    {step: 3, kind: 'input', say: 'Знайди площу однієї грані з кожної пари.', enter(K) { K.goView('top', 800); },
      fields: [{pre: 'Оранжева: 6 {·} 4 =', post: 'см²', want: 24, hint: 'Помнож 6 на 4.'}, {pre: 'Синя: 6 {·} 2 =', post: 'см²', want: 12, hint: 'Помнож 6 на 2.'}, {pre: 'Рожева: 4 {·} 2 =', post: 'см²', want: 8, hint: 'Помнож 4 на 2.'}],
      ok(K, X) { X.areas(true); }},
    {step: 4, kind: 'input', big: true, say: 'Кожна грань має пару. Обчисли площу поверхні.',
      fields: [{pre: 'S = 2 {·} (24 + 12 + 8) =', post: 'см²', want: 88, hints: {44: '44 - лише по одній грані з кожної пари. Множимо на 2.'}, hint: '24 + 12 + 8 = 44. А тепер помнож на 2.'}]}
  ],
  done: 'Площа поверхні - 88 см².',
  solution: 'S = 2 · (6 · 4 + 6 · 2 + 4 · 2) = 2 · 44 = 88 (см²).<br><b>Відповідь: 88 см².</b>',
  recap: {1: 'Поверхня - сума площ 6 граней.', 2: '3 пари рівних граней.', 3: '24, 12 і 8 см²', 4: 'S = <b>88 см²</b>'},
  ex: [
    {t: 'Розгортка - це 6 граней коробки, розкладені на столі.', v: 'top', show(K, X) { T[644].state(K, X, 1); }},
    {t: 'Складаємо її - виходить коробка 6 × 4 × 2 см.', show(K, X) { T[644].state(K, X, 1); K.later(600, () => X.net.to(0, 1800)); }},
    {t: 'Однакові грані мають однаковий колір: 3 пари.', v: 'top', show(K, X) { T[644].state(K, X, 3); }},
    {t: 'Площі: 6 · 4 = 24, 6 · 2 = 12, 4 · 2 = 8 см².', v: 'top', show(K, X) { T[644].state(K, X, 4); }},
    {t: 'S = 2 · (24 + 12 + 8) = 88 см².', v: 'top', show(K, X) { T[644].state(K, X, 5); }}
  ]
};

// ---------------- 662: volumes of figures made of 1 cm cubes ----------------
T[662] = {
  mod: 7, modName: 'Вантажний відсік', worldR: 10.2,
  cond: 'Фігури, зображені на рисунку, складено з кубиків, ребра яких дорівнюють <b>1 см</b>. Знайдіть об\'єм кожної фігури.',
  steps: ['Розбираємось', 'Фігури а і б', 'Фігура в', 'Фігура г'],
  build(K) {
    const X = {}, s = 1.15;
    const figs = {
      a: {x: -9.2, v: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0]]},
      b: {x: -4.6, v: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [3, 1, 0]]},
      v: {x: .9, v: [[0, 0, -1], [1, 0, -1], [0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, -1], [1, 1, -1], [0, 1, 0], [1, 1, 0], [0, 2, -1], [1, 2, -1]]},
      g: {x: 4.6, v: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0]]}
    };
    X.figs = figs;
    for (const k in figs) {
      const f = figs[k], w = Math.max(...f.v.map(p => p[0])) + 1;
      f.set = K.cubeSet(K.root, f.v.length, s, i => [f.x + s / 2 + s * f.v[i][0], s / 2 + s * f.v[i][1], s * f.v[i][2]], i => i % 2 ? 0xffd23f : 0xffe27a);
      f.lbl = K.label('n', K.V3(f.x + s * w / 2, s * (Math.max(...f.v.map(p => p[1])) + 1) + 1.2, 0), ({a: 'а', b: 'б', v: 'в', g: 'г'})[k]);
    }
    X.all = (n = 0) => { for (const k in figs) figs[k].set.set(figs[k].v.length, n); };
    return X;
  },
  state(K, X, i) {
    X.all(0);
    const t = {a: 'а', b: 'б', v: 'в', g: 'г'}, done = {a: i >= 2, b: i >= 2, v: i >= 3, g: i >= 4};
    for (const k in X.figs) X.figs[k].lbl.set(t[k] + (done[k] ? ': ' + X.figs[k].v.length + ' см³' : ''));
    K.formula(F('1 кубик = 1 см³'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Кубик з ребром 1 см має об\'єм...', opts: [
      {t: '1 см³', ok: true}, {t: '1 см²', h: 'см² - це площа квадрата. Об\'єм кубика - у кубічних сантиметрах.'}, {t: '1 см', h: '1 см - це довжина ребра. Об\'єм - у кубічних сантиметрах.'}]},
    {step: 2, kind: 'input', say: 'Порахуй кубики у фігурах а і б. Кожен кубик - 1 см³.', enter(K, X) { X.figs.a.set.hide(); X.figs.b.set.hide(); X.figs.a.set.set(4, 300); X.figs.b.set.set(6, 300); },
      fields: [{pre: 'Фігура а:', post: 'см³', want: 4, hints: {3: 'Знизу 3 кубики, і ще 1 зверху.'}, hint: 'Знизу 3 кубики, і ще 1 зверху.'}, {pre: 'Фігура б:', post: 'см³', want: 6, hints: {4: 'Знизу 4 кубики, і ще 2 зверху.', 5: 'Зверху 2 кубики: зліва і справа.'}, hint: 'Знизу 4 кубики, і ще 2 зверху.'}],
      ok(K, X) { X.figs.a.lbl.set('а: 4 см³'); X.figs.b.lbl.set('б: 6 см³'); }},
    {step: 3, kind: 'input', say: 'Фігура в - сходинки, і в неї є глибина. Поверни її і порахуй кубики шарами.', enter(K, X) { X.figs.v.set.hide(); X.figs.v.set.set(12, 260); },
      fields: [{pre: 'Фігура в:', post: 'см³', want: 12, hints: {6: 'Це лише видимі передні кубики. Подивись збоку: ззаду є ще.', 9: 'Порахуй шарами: знизу 2 · 3 = 6, посередині 2 · 2 = 4, зверху 2.'}, hint: 'Знизу 2 · 3 = 6, посередині 2 · 2 = 4, зверху 2.'}],
      ok(K, X) { X.figs.v.lbl.set('в: 12 см³'); }},
    {step: 4, kind: 'input', say: 'Фігура г - рамка з дірою посередині. Скільки в ній кубиків?', enter(K, X) { X.figs.g.set.hide(); X.figs.g.set.set(10, 260); },
      fields: [{pre: 'Фігура г:', post: 'см³', want: 10, hints: {12: 'Посередині діра: там бракує 2 кубиків.', 11: 'У дірі бракує двох кубиків, а не одного.'}, hint: 'Було б 4 · 3 = 12, але в дірі бракує 2 кубиків.'}],
      ok(K, X) { X.figs.g.lbl.set('г: 10 см³'); }}
  ],
  done: 'Об\'єми: а - 4 см³, б - 6 см³, в - 12 см³, г - 10 см³.',
  solution: 'а) 4 см³; б) 6 см³; в) 6 + 4 + 2 = 12 см³; г) 12 − 2 = 10 см³.',
  recap: {1: 'Кубик з ребром 1 см - це 1 см³.', 2: 'а - <b>4</b> см³, б - <b>6</b> см³', 3: 'в - <b>12</b> см³', 4: 'г - <b>10</b> см³'},
  ex: [
    {t: 'Кожен кубик має ребро 1 см, тож його об\'єм 1 см³. Об\'єм фігури - це кількість кубиків.', show(K, X) { T[662].state(K, X, 1); }},
    {t: 'а: 3 кубики знизу і 1 зверху - 4 см³. б: 4 знизу і 2 зверху - 6 см³.', show(K, X) { T[662].state(K, X, 2); }},
    {t: 'в: сходинки мають глибину. Знизу 2 · 3 = 6, посередині 2 · 2 = 4, зверху 2. Разом 12 см³.', v: 'side', show(K, X) { T[662].state(K, X, 3); X.figs.v.set.hide(); K.later(500, () => X.figs.v.set.set(12, 250)); }},
    {t: 'г: рамка 4 · 3 = 12 кубиків, але в дірі бракує 2. Разом 10 см³.', show(K, X) { T[662].state(K, X, 4); }},
    {t: 'Відповідь: а - 4 см³, б - 6 см³, в - 12 см³, г - 10 см³.', show(K, X) { T[662].state(K, X, 4); }}
  ]
};

// ---------------- 678: a block with a slot (fig. 190) ----------------
T[678] = {
  mod: 7, modName: 'Вантажний відсік', startAz: .7, startPolar: 1.05,
  cond: 'Знайдіть об\'єм фігури, зображеної на рисунку (розміри дано в сантиметрах): брусок <b class="ka">30</b> × <b class="kb">20</b> × <b class="kc">25</b> з вирізом зверху завширшки <b style="color:#ff8a2b">15</b> і завглибшки <b style="color:#ff8a2b">5</b>.',
  steps: ['Розбираємось', 'Цілий брусок', 'Виріз', 'Відповідь'],
  planCards: [{t: 'Знайти об\'єм цілого бруска без вирізу', s: 'Брусок', need: []}, {t: 'Знайти об\'єм вирізу', s: 'Виріз', need: []},
    {t: 'Відняти об\'єм вирізу від об\'єму бруска', s: 'Відповідь', need: [0, 1], h: 'Віднімати можна, коли вже знаємо обидва об\'єми: бруска і вирізу.'}],
  planExtra: {t: 'Додати об\'єм вирізу до об\'єму бруска', h: 'Виріз забрали з бруска, тож його об\'єм не додаємо, а віднімаємо. Ця дія тут зайва.'},
  build(K) {
    const k = .4, X = {}, col = 0x35548a; // deep blue-grey: a light block turns white under the lamp and the cut-out disappears
    // the figure is three blocks with no seams: their own edges are off, and the real outline of the shape is drawn once
    const box = (w, h, d, x, y, cc, o) => K.solidBox(K.root, w * k, h * k, d * k, cc || col, Object.assign({x: x * k, y: y * k, r: .05}, o || {}));
    box(30, 20, 20, 0, 0, 0, {edges: false, line: 0}); box(7.5, 5, 20, -11.25, 20, 0, {edges: false, line: 0}); box(7.5, 5, 20, 11.25, 20, 0, {edges: false, line: 0});
    const em = new K.THREE.MeshBasicMaterial({color: new K.THREE.Color(col).lerp(new K.THREE.Color(0x0a1020), .6)}), zf = 10 * k;
    const rod = (p, q) => { const a3 = K.V3(...p), b3 = K.V3(...q), m = new K.THREE.Mesh(new K.THREE.CylinderGeometry(.08, .08, a3.distanceTo(b3), 8), em);
      m.position.copy(a3).add(b3).multiplyScalar(.5); m.quaternion.setFromUnitVectors(K.V3(0, 1, 0), b3.clone().sub(a3).normalize()); K.root.add(m); };
    const U = [[-15, 0], [15, 0], [15, 25], [7.5, 25], [7.5, 20], [-7.5, 20], [-7.5, 25], [-15, 25]].map(([x, y]) => [x * k, y * k]);
    U.forEach(([x, y], i) => { const [x2, y2] = U[(i + 1) % U.length]; for (const z of [-zf, zf]) rod([x, y, z], [x2, y2, z]); rod([x, y, -zf], [x, y, zf]); });
    // the cut-out: an orange block that is not part of the figure; it is put into the gap to make the whole block and taken out again
    X.slot = box(15 - .2, 5 - .1, 20 - .2, 0, 20, 0xe0570a, {line: 0});
    const sm = [X.slot.material, ...new Set(X.slot.children.map(c => c.material))]; sm.forEach(m => { m.transparent = true; });
    X.op = o => sm.forEach((m, j) => { m.opacity = j ? Math.min(1, o * 1.15) : o; }); // the piece and its edges fade together
    const yIn = 22.5 * k;
    X.setSlot = mode => { X.slot.visible = mode !== 'gone'; X.slot.position.y = yIn; X.op(.85); };
    X.dropIn = () => { X.slot.visible = true; K.anim(1300, q => { X.slot.position.y = yIn + 6 * (1 - K.ease(q)); X.op(.85 * q); }); };
    const a = 15 * k, c = 25 * k, b = 10 * k;
    X.dA = K.dimLine(K.root, K.C.a, [-a, .25, b + 1.4], [a, .25, b + 1.4]); K.label('a', K.V3(0, -.6, b + 2.2), '30', 'a');
    X.dB = K.dimLine(K.root, K.C.b, [a + 1.4, .25, -b], [a + 1.4, .25, b]); K.label('b', K.V3(a + 2.6, -.6, 0), '20', 'b');
    X.dC = K.dimLine(K.root, K.C.c, [a + 1, 0, b + 1], [a + 1, c, b + 1], [1, 0, -1]); K.label('c', K.V3(a + 2.3, c / 2, b + 1), '25', 'c');
    X.l15 = K.label('o', K.V3(0, 20 * k - .2, b + .6), '15'); X.l5 = K.label('o', K.V3(3 * k + .3, 22.5 * k, b + .8), '5');
    return X;
  },
  state(K, X, i) {
    X.setSlot(i >= 1 && i <= 3 ? 'cut' : 'gone'); // as in the textbook the figure starts with the gap empty
    K.formula(F('V = V бруска − V вирізу', i >= 2 && '=V бруска = 15 000 см³', i >= 3 && '=V вирізу = 1500 см³', i >= 5 && '=V = 13 500 см³'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Як знайти об\'єм такої фігури з вирізом?', opts: [
      {t: 'Знайти об\'єм цілого бруска і відняти об\'єм вирізу.', ok: true},
      {t: 'Перемножити всі числа з рисунка.', h: 'Так вийде дуже велике число, яке нічого не означає. Виріз - це частина, яку забрали.'},
      {t: 'Додати всі числа з рисунка.', h: 'Сума довжин - не об\'єм. Об\'єм рахують множенням вимірів.'}]},
    {step: 2, kind: 'input', big: true, say: 'Заповнимо виріз оранжевим бруском - вийде цілий брусок 30 × 20 × 25 см. Знайди його об\'єм.', enter(K, X) { X.dropIn(); },
      fields: [{pre: 'V = 30 {·} 20 {·} 25 =', post: 'см³', want: 15000, hints: {75: 'Ти додав. Об\'єм - добуток трьох вимірів.', 600: '600 - це лише дно: 30 · 20. Помнож ще на 25.'}, hint: '30 · 20 = 600, а 600 · 25 = ?'}],
      ok(K, X) { K.formula(F('V = V бруска − V вирізу', '=V бруска = 15 000 см³')); }},
    {step: 3, kind: 'input', big: true, say: 'Оранжевий брусок - це виріз: 15 × 5 см, і він іде на всю глибину 20 см. Знайди його об\'єм.', enter(K, X) { X.setSlot('cut'); },
      fields: [{pre: 'V = 15 {·} 20 {·} 5 =', post: 'см³', want: 1500, hints: {40: 'Ти додав. Об\'єм - добуток.', 75: '15 · 5 - лише передня стінка вирізу. Він іде на всю глибину 20 см.', 300: '300 - це лише дно вирізу: 15 · 20. Помнож ще на 5.'}, hint: '15 · 20 = 300, а 300 · 5 = ?'}],
      ok(K) { K.formula(F('V = V бруска − V вирізу', '=V бруска = 15 000 см³', '=V вирізу = 1500 см³')); }},
    {step: 4, kind: 'action', say: 'Виймемо виріз із бруска.', btn: 'Вийняти виріз', n: 1, nextDelay: 1800,
      run(K, X) { const y0 = X.slot.position.y; K.anim(1500, k => { X.slot.position.y = y0 + 6 * K.ease(k); X.op(.85 * (1 - k)); }, () => X.setSlot('gone')); }},
    {step: 4, kind: 'input', big: true, say: 'Що залишилось? Знайди об\'єм фігури.',
      fields: [{pre: 'V = 15 000 {−} 1500 =', post: 'см³', want: 13500, hints: {16500: 'Ти додав. Виріз забрали, тож віднімаємо.', 14500: 'Перевір віднімання: 15 000 − 1000 = 14 000, і ще − 500.'}, hint: '15 000 − 1000 = 14 000. А тепер ще − 500.'}]}
  ],
  done: 'Об\'єм фігури - 13 500 см³. Вантаж упаковано!',
  solution: '1) 30 · 20 · 25 = 15 000 (см³) - цілий брусок.<br>2) 15 · 20 · 5 = 1500 (см³) - виріз.<br>3) 15 000 − 1500 = 13 500 (см³).<br><b>Відповідь: 13 500 см³.</b>',
  recap: {1: 'V = V бруска − V вирізу', 2: 'V бруска = <b>15 000</b> см³', 3: 'V вирізу = <b>1500</b> см³', 4: 'V = <b>13 500</b> см³'},
  ex: [
    {t: 'Фігура - брусок 30 × 20 × 25 см з вирізом зверху.', show(K, X) { T[678].state(K, X, 0); }},
    {t: 'Заповнимо виріз - вийде цілий брусок: 30 · 20 · 25 = 15 000 см³.', show(K, X) { T[678].state(K, X, 0); X.dropIn(); K.formula(F('V = V бруска − V вирізу', '=V бруска = 15 000 см³')); }},
    {t: 'Виріз - брусок 15 × 20 × 5 см: 1500 см³.', show(K, X) { T[678].state(K, X, 3); }},
    {t: 'Виріз забрали з бруска.', show(K, X) { T[678].state(K, X, 3); T[678].flow[3].run(K, X); }},
    {t: 'Залишилось 15 000 − 1500 = 13 500 см³.', show(K, X) { T[678].state(K, X, 5); }}
  ]
};
// room backgrounds from Flow: every module has its own room, all with the same platform in the same place
// ---------------- 493: equations on a balance scale (19x = 95, x · 22 = 132, 38x − 16x = 1474, y + 27y = 952, x : 25 = 16, 324 : x = 27) ----------------
// the scale shows what an equation is: both sides weigh the same. Whatever is done, it is done to both pans, so the scale stays level
function scales(K) {
  const P = plan(K, 680, 560), X = {P}, cx = 340, top = 70, L = 230, H = 230, ORG = '#ff9a3d', DK = '#2a1a10';
  // the equation the child works on now stands big on the board, right above the scale; earlier lines stay in the formula plate
  X.title = P.pill(cx, top - 92, '19x = 95', '#d77bff', null, 34);
  const sc = X.sc = P.g();
  P.el('path', {d: `M${cx - 80} ${top + 330} L${cx + 80} ${top + 330} L${cx + 46} ${top + 298} L${cx - 46} ${top + 298} Z`, fill: '#5d6b80', stroke: '#0a1020', 'stroke-width': 3}, sc);
  P.el('rect', {x: cx - 9, y: top, width: 18, height: 300, rx: 6, fill: '#8d9bb3', stroke: '#0a1020', 'stroke-width': 3}, sc);
  const beam = P.g(sc); P.el('rect', {x: cx - L - 14, y: top - 8, width: 2 * L + 28, height: 16, rx: 8, fill: '#c9d3df', stroke: '#0a1020', 'stroke-width': 3}, beam);
  P.el('circle', {cx, cy: top, r: 13, fill: '#ffc531', stroke: '#0a1020', 'stroke-width': 3}, sc);
  // a pan: two strings and a tray; its contents sit on the tray
  const pan = () => { const g = P.g(sc), str = P.el('path', {d: `M0 0 L-112 ${H} M0 0 L112 ${H}`, stroke: '#c9d3df', 'stroke-width': 3, fill: 'none'}, g);
    P.el('path', {d: `M-128 ${H} L128 ${H} L112 ${H + 16} L-112 ${H + 16} Z`, fill: '#8d9bb3', stroke: '#0a1020', 'stroke-width': 3}, g); g.box = P.g(g); return g; };
  const pl = pan(), pr = pan();
  X.okMark = P.pill(cx + 250, top - 92, '✓ рівні', '#5be37f', sc, 22);
  let ang = 0;
  const place = a => { ang = a; const r = a * Math.PI / 180, dx = L * Math.cos(r), dy = L * Math.sin(r);
    beam.setAttribute('transform', `rotate(${a} ${cx} ${top})`);
    pl.setAttribute('transform', `translate(${cx - dx} ${top - dy})`); pr.setAttribute('transform', `translate(${cx + dx} ${top + dy})`); };
  place(0);
  X.tilt = (a, d = 500) => { const a0 = ang; K.anim(d, k => place(a0 + (a - a0) * K.ease(k))); };
  // a wrong move: the scale tips over and comes back, so the child sees why it is wrong
  X.wobble = (a = -12) => { X.tilt(a, 450); K.later(1300, () => X.tilt(0, 600)); };
  const clear = g => { while (g.box.firstChild) g.box.removeChild(g.box.firstChild); };
  // containers x: n boxes in rows on the left tray; lab = what is written in each (the letter or a found value); cross = the last k are crossed out
  X.left = (n, lab = 'x', o = {}) => {
    // o.groups: sizes of groups of like terms, each its own colour (14x + 4x); o.extra: a weight beside the boxes ({t: '96'}) or a balloon that pulls the pan up ({t: '48', neg: true})
    clear(pl); const ex = o.extra, wid = ex ? 150 : 232, cx0 = ex ? -48 : 0;
    const per = n <= 5 ? n : n <= 10 ? 5 : n <= 30 ? (ex ? 5 : 6) : 8, sz = Math.min(ex ? 40 : 50, Math.floor(wid / per) - 4);
    const GC = [ORG, '#ffc531', '#5be37f'], grp = i => { if (!o.groups) return o.one && i === 0 ? 1 : 0; let k = 0, s = 0; for (const g of o.groups) { s += g; if (i < s) return k; k++; } return k; };
    // each group of like terms starts on its own row, so boxes of one colour stay together
    const pos = []; { let r = 0, prev = -1, c = 0; for (let i = 0; i < n; i++) { const gi = grp(i); if (o.groups && gi !== prev && c) { r++; c = 0; } prev = gi; pos.push([c, r]); if (++c === per) { c = 0; r++; } } }
    for (let i = 0; i < n; i++) {
      const [c, r] = pos[i], x = cx0 - ((per - 1) * (sz + 3)) / 2 + c * (sz + 3) - sz / 2, y = H - 2 - (r + 1) * (sz + 3);
      const crossed = o.cross && i >= n - o.cross, g = P.g(pl.box);
      P.el('rect', {x, y, width: sz, height: sz, rx: sz * .18, fill: crossed ? '#5d3a2a' : GC[grp(i)], stroke: DK, 'stroke-width': 2}, g);
      P.text(x + sz / 2, y + sz / 2, lab, {'font-size': Math.max(11, sz * (String(lab).length > 1 ? .46 : .6)), style: 'fill:#2a1500'}, g);
      if (crossed) P.el('path', {d: `M${x + 3} ${y + 3} L${x + sz - 3} ${y + sz - 3} M${x + sz - 3} ${y + 3} L${x + 3} ${y + sz - 3}`, stroke: '#ff6b6b', 'stroke-width': 3}, g);
    }
    if (ex) {
      const g = P.g(pl.box), w = Math.max(64, String(ex.t).length * 16 + 26), x0 = 80;
      if (ex.neg) { // a balloon tied to the pan: it makes the left side lighter by its number
        P.el('path', {d: `M${x0} ${H - 2} C ${x0 - 14} ${H - 60}, ${x0 + 14} ${H - 90}, ${x0} ${H - 130}`, stroke: '#c9d3df', 'stroke-width': 2, fill: 'none'}, g);
        P.el('ellipse', {cx: x0, cy: H - 170, rx: 44, ry: 48, fill: '#ff6b8b', stroke: '#0a1020', 'stroke-width': 3}, g);
        P.text(x0, H - 172, '−' + ex.t, {'font-size': 24}, g);
      } else {
        P.el('path', {d: `M${x0 - w / 2} ${H - 4} L${x0 + w / 2} ${H - 4} L${x0 + w / 2 - 10} ${H - 54} L${x0 - w / 2 + 10} ${H - 54} Z`, fill: '#c9d3df', stroke: '#0a1020', 'stroke-width': 3}, g);
        P.text(x0, H - 28, ex.t, {'font-size': 24, style: 'fill:#13203a'}, g);
      }
    }
  };
  // one wide box with its own label (x : 25 is one of 25 equal parts of x; drawn as a thin slice)
  X.leftOne = (lab, wd = 120, ht = 46) => { clear(pl); const g = P.g(pl.box);
    P.el('rect', {x: -wd / 2, y: H - 4 - ht, width: wd, height: ht, rx: 9, fill: ORG, stroke: DK, 'stroke-width': 2}, g); P.text(0, H - 4 - ht / 2, lab, {'font-size': 24, style: 'fill:#2a1500'}, g); };
  // the weight on the right tray
  X.right = t => { clear(pr); const w = Math.max(96, String(t).length * 19 + 40), g = P.g(pr.box);
    P.el('path', {d: `M${-w / 2} ${H - 4} L${w / 2} ${H - 4} L${w / 2 - 14} ${H - 70} L${-w / 2 + 14} ${H - 70} Z`, fill: '#c9d3df', stroke: '#0a1020', 'stroke-width': 3}, g);
    P.el('rect', {x: -10, y: H - 84, width: 20, height: 16, rx: 4, fill: '#8d9bb3', stroke: '#0a1020', 'stroke-width': 2}, g);
    P.text(0, H - 36, t, {'font-size': 30, style: 'fill:#13203a'}, g); };
  // 324 : x = 27 - here x is the number of equal parts, so a bar cut into parts of 27 shows it better than a scale
  const bar = X.bar = P.g(), bx = 60, bw = 560, by = 190;
  P.el('rect', {x: bx, y: by, width: bw, height: 70, rx: 10, fill: '#2f86e8', stroke: '#0a1020', 'stroke-width': 3}, bar);
  P.pill(cx, by - 40, '324 - уся енергія', '#38d6ff', bar, 24);
  X.segs = []; for (let i = 0; i < 12; i++) { const g = P.g(bar), x = bx + i * bw / 12;
    P.el('rect', {x: x + 3, y: by + 4, width: bw / 12 - 6, height: 62, rx: 7, fill: i % 2 ? '#8fd3ff' : '#5cc0f5'}, g); P.text(x + bw / 24, by + 35, '27', {'font-size': 21, style: 'fill:#0b1a33'}, g); g.n = P.text(x + bw / 24, by + 92, String(i + 1), {'font-size': 22}, g); X.segs.push(g); }
  X.lParts = P.pill(cx, by + 140, 'частин по 27 - x = ?', '#d77bff', bar, 24);
  X.mode = m => { P.show(sc, m === 'scale'); P.show(bar, m === 'bar'); };
  X.parts = (n, nums) => X.segs.forEach((s, i) => { P.show(s, i < n); P.show(s.n, !!nums); });
  return X;
}
T[493] = {
  mod: 11, modName: 'Реактор', plan: true, bg: 'bg-m11.webp',
  cond: 'Розв\'яжіть рівняння: 1) 19x = 95; 2) x · 22 = 132; 3) 38x − 16x = 1474; 4) y + 27y = 952; 5) x : 25 = 16; 6) 324 : x = 27.',
  steps: ['Розбираємось', 'Множник', 'Подібні', 'Ділення'],
  build(K) {
    const X = scales(K);
    // what the board shows at the start of each stage
    const S = [
      () => { X.mode('scale'); X.title.set('19x = 95'); X.left(19); X.right('95'); },
      () => { X.mode('scale'); X.title.set('19x = 95'); X.left(19); X.right('95'); },
      () => { X.mode('scale'); X.title.set('x = 95 : 19'); X.left(1); X.right('95 : 19'); },
      () => { X.mode('scale'); X.title.set('Перевірка: x = 5'); X.left(19, '5'); X.right('95'); },
      () => { X.mode('scale'); X.title.set('x · 22 = 132'); X.left(22); X.right('132'); },
      () => { X.mode('scale'); X.title.set('Перевірка: x = 6'); X.left(22, '6'); X.right('132'); },
      () => { X.mode('scale'); X.title.set('38x − 16x = 1474'); X.left(38, 'x', {cross: 16}); X.right('1474'); },
      () => { X.mode('scale'); X.title.set('22x = 1474'); X.left(22); X.right('1474'); },
      () => { X.mode('scale'); X.title.set('Перевірка: x = 67'); X.left(22, '67'); X.right('1474'); },
      () => { X.mode('scale'); X.title.set('y + 27y = 952'); X.left(28, 'y', {one: true}); X.right('952'); },
      () => { X.mode('scale'); X.title.set('28y = 952'); X.left(28, 'y'); X.right('952'); },
      () => { X.mode('scale'); X.title.set('Перевірка: y = 34'); X.left(28, '34'); X.right('952'); },
      () => { X.mode('scale'); X.title.set('x : 25 = 16'); X.leftOne('x : 25', 74, 40); X.right('16'); },
      () => { X.mode('scale'); X.title.set('x = 16 · 25'); X.leftOne('x', 170, 84); X.right('16 · 25'); },
      () => { X.mode('scale'); X.title.set('Перевірка: x = 400'); X.leftOne('400 : 25', 120, 46); X.right('16'); },
      () => { X.mode('bar'); X.title.set('324 : x = 27'); X.parts(12, false); P.show(X.lParts); X.lParts.set('частин по 27 - x = ?'); },
      () => { X.mode('bar'); X.title.set('324 : x = 27'); X.parts(12, false); X.lParts.set('частин по 27 - x = ?'); },
      () => { X.mode('bar'); X.title.set('Перевірка: x = 12'); X.parts(12, true); X.lParts.set('12 частин по 27'); }
    ], P = X.P;
    X.scene = i => { X.tilt(0, 1); P.show(X.okMark, [3, 5, 8, 11, 14].includes(i)); S[Math.min(i, S.length - 1)](); };
    return X;
  },
  state(K, X, i) {
    X.scene(i);
    notebook(K, X, i, [
      {to: 3, lines: [['19x = 95', 0], ['x = 95 : 19', 2], ['x = 5', 3]]}, {to: 5, lines: [['x · 22 = 132', 0], ['x = 6', 5]]},
      {to: 8, lines: [['38x − 16x = 1474', 0], ['22x = 1474', 7], ['x = 67', 8]]}, {to: 11, lines: [['y + 27y = 952', 0], ['28y = 952', 10], ['y = 34', 11]]},
      {to: 14, lines: [['x : 25 = 16', 0], ['x = 16 · 25', 13], ['x = 400', 14]]}, {to: 17, lines: [['324 : x = 27', 0], ['x = 12', 17]]}], 18);
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! На вагах 19 однакових контейнерів x і гиря 95, ваги рівні. Що означає розв\'язати 19x = 95?', opts: [
      {t: 'Знайти, скільки важить один контейнер x, щоб ваги були рівні.', ok: true},
      {t: 'Помножити 19 на 95.', h: 'Це просто дія з числами. Усі 19 контейнерів разом важать 95, а невідомо, скільки важить один.'},
      {t: 'Знайти, скільки важать усі контейнери разом.', h: 'Усі разом важать 95 - це вже видно на вагах. Невідомо, скільки важить один контейнер x.'}]},
    {step: 2, kind: 'choice', say: 'Що зробити, щоб ліворуч лишився один x, а ваги не перехилилися?', enter(K, X) { T[493].state(K, X, 1); },
      ok(K, X) { X.scene(2); }, opts: [
      {t: 'Поділити обидві шальки на 19.', ok: true},
      {t: 'Поділити на 19 лише ліву шальку.', h: 'Ваги перехилилися! Що робимо з однією шалькою, те саме робимо з другою.', onBad(K, X) { X.left(1); X.wobble(14); K.later(1900, () => X.left(19)); }},
      {t: 'Відняти 19 від обох шальок.', h: '19x - це 19 однакових контейнерів, а не x + 19. Щоб лишився один, ділимо на 19 рівних частин.', onBad(K, X) { X.wobble(-8); }}]},
    {step: 2, kind: 'input', big: true, say: 'На кожну з 19 частин лівої шальки - один x. Скільки важить один x?', enter(K, X) { T[493].state(K, X, 2); }, okDelay: 900,
      fields: [{pre: 'x = 95 {:} 19 =', want: 5, hints: {114: 'Ти додав. Ділимо гирю на 19 рівних частин.', 76: 'Ти відняв. Ділимо гирю на 19 рівних частин.', 1805: 'Ти помножив. Ділимо гирю на 19 рівних частин.'}, hint: '19 · 5 = 95. Скільки разів 19 вміщується в 95?'}],
      ok(K, X) { X.right('5'); }},
    {step: 2, kind: 'input', big: true, say: 'Перевіримо! Підстав x = 5: скільки важать 19 контейнерів по 5?', enter(K, X) { T[493].state(K, X, 3); }, okHint: 'Ваги рівні - рівняння розв\'язано правильно!',
      fields: [{pre: '19 {·} 5 =', want: 95, hints: {24: 'Ти додав. 19 контейнерів по 5 - це множення.', 14: 'Ти відняв. 19 контейнерів по 5 - це множення.'}, hint: '19 · 5 = 10 · 5 + 9 · 5.'}]},
    {step: 2, kind: 'input', big: true, say: 'Друге рівняння: x · 22 = 132. Тут 22 контейнери x. Поділи обидві шальки на 22.', enter(K, X) { T[493].state(K, X, 4); }, okDelay: 900,
      fields: [{pre: 'x = 132 {:} 22 =', want: 6, hints: {154: 'Ти додав. Щоб лишився один x, ділимо на 22.', 110: 'Ти відняв. Щоб лишився один x, ділимо на 22.', 2904: 'Ти помножив. Щоб лишився один x, ділимо на 22.'}, hint: '22 · 6 = 132. Скільки разів 22 вміщується в 132?'}],
      ok(K, X) { X.left(1); X.right('6'); }},
    {step: 2, kind: 'input', big: true, say: 'Перевір: 22 контейнери по 6 - це скільки?', enter(K, X) { T[493].state(K, X, 5); }, okHint: 'Ваги рівні! x = 6.',
      fields: [{pre: '6 {·} 22 =', want: 132, hints: {28: 'Ти додав. 22 контейнери по 6 - це множення.', 16: 'Ти відняв. 22 контейнери по 6 - це множення.'}, hint: '6 · 20 = 120, і ще 6 · 2.'}]},
    {step: 3, kind: 'input', big: true, say: 'Третє рівняння: ліворуч 38 контейнерів x, а 16 з них забирають. Скільки контейнерів x залишиться?', enter(K, X) { T[493].state(K, X, 6); }, okDelay: 900,
      fields: [{pre: '38x − 16x = (38 {−} 16)x =', post: 'x', want: 22, signHints: {'+': 'Контейнери забирають, тож віднімаємо: 38 − 16.', '·': 'Контейнери забирають, тож віднімаємо: 38 − 16.', ':': 'Контейнери забирають, тож віднімаємо: 38 − 16.'}, hints: {54: 'Ти додав. 16 контейнерів забирають.'}, hint: '38 − 16 = 38 − 10 − 6.'}],
      ok(K, X) { X.left(22); }},
    {step: 3, kind: 'input', big: true, say: 'Тепер 22x = 1474. Поділи обидві шальки на 22.', enter(K, X) { T[493].state(K, X, 7); }, okDelay: 900,
      fields: [{pre: 'x = 1474 {:} 22 =', want: 67, hints: {1496: 'Ти додав. Щоб лишився один x, ділимо на 22.', 1452: 'Ти відняв. Щоб лишився один x, ділимо на 22.'}, hint: '22 · 60 = 1320, залишається 154. А 154 : 22 = ?'}],
      ok(K, X) { X.left(1); X.right('67'); }},
    {step: 3, kind: 'input', big: true, say: 'Перевір: 22 контейнери по 67.', enter(K, X) { T[493].state(K, X, 8); }, okHint: 'Ваги рівні! x = 67.',
      fields: [{pre: '22 {·} 67 =', want: 1474, hints: {89: 'Ти додав. 22 контейнери по 67 - це множення.', 45: 'Ти відняв. Тут множення.'}, hint: '67 · 20 = 1340, і ще 67 · 2 = 134.'}]},
    {step: 3, kind: 'input', big: true, say: 'Четверте: y + 27y = 952. Жовтий контейнер - це y, тобто 1y. Скільки всього контейнерів y?', enter(K, X) { T[493].state(K, X, 9); }, okDelay: 900,
      fields: [{pre: 'y + 27y = (1 {+} 27)y =', post: 'y', want: 28, signHints: {'−': 'Контейнери додаються: один y і ще 27.', '·': 'Контейнери додаються: один y і ще 27.', ':': 'Контейнери додаються: один y і ще 27.'}, hints: {27: 'Не забудь жовтий контейнер: y - це 1y.'}, hint: 'y - це 1y. 1 + 27 = ?'}],
      ok(K, X) { X.left(28); }},
    {step: 3, kind: 'input', big: true, say: 'Тепер 28y = 952. Поділи обидві шальки на 28.', enter(K, X) { T[493].state(K, X, 10); }, okDelay: 900,
      fields: [{pre: 'y = 952 {:} 28 =', want: 34, hints: {980: 'Ти додав. Ділимо на 28.', 924: 'Ти відняв. Ділимо на 28.', 952: '952 : 27 не ділиться націло. Контейнерів 28, не забудь y = 1y.'}, hint: '28 · 30 = 840, залишається 112. А 112 : 28 = ?'}],
      ok(K, X) { X.left(1, 'y'); X.right('34'); }},
    {step: 3, kind: 'input', big: true, say: 'Перевір: 28 контейнерів по 34.', enter(K, X) { T[493].state(K, X, 11); }, okHint: 'Ваги рівні! y = 34.',
      fields: [{pre: '28 {·} 34 =', want: 952, hints: {62: 'Ти додав. Тут множення.', 6: 'Ти відняв. Тут множення.'}, hint: '34 · 28 = 34 · 30 − 34 · 2.'}]},
    {step: 4, kind: 'choice', say: 'П\'яте: x : 25 = 16. Ліворуч лише одна з 25 рівних частин x. Як отримати цілий x?', enter(K, X) { T[493].state(K, X, 12); }, ok(K, X) { X.scene(13); }, opts: [
      {t: 'Помножити обидві шальки на 25.', ok: true},
      {t: 'Поділити обидві шальки на 25.', h: 'Тоді шматок стане ще меншим. Щоб скласти цілий x з 25 частин, множимо на 25.', onBad(K, X) { X.wobble(-8); }},
      {t: 'Помножити на 25 лише ліву шальку.', h: 'Ваги перехилилися! Що робимо з однією шалькою, те саме робимо з другою.', onBad(K, X) { X.leftOne('x', 170, 84); X.wobble(14); K.later(1900, () => X.leftOne('x : 25', 74, 40)); }}]},
    {step: 4, kind: 'input', big: true, say: 'Цілий x - це 25 частин по 16. Скільки важить x?', enter(K, X) { T[493].state(K, X, 13); }, okDelay: 900,
      fields: [{pre: 'x = 16 {·} 25 =', want: 400, hints: {41: 'Ти додав. 25 частин по 16 - це множення.', 9: 'Ти відняв. 25 частин по 16 - це множення.'}, hint: '16 · 25 = 4 · 4 · 25 = 4 · 100.'}],
      ok(K, X) { X.right('400'); }},
    {step: 4, kind: 'input', big: true, say: 'Перевір: поділи 400 на 25 рівних частин.', enter(K, X) { T[493].state(K, X, 14); }, okHint: 'Ваги рівні! x = 400.',
      fields: [{pre: '400 {:} 25 =', want: 16, hints: {425: 'Ти додав. Ділимо на 25 частин.', 375: 'Ти відняв. Ділимо на 25 частин.'}, hint: '25 · 4 = 100, а в 400 - чотири сотні.'}]},
    {step: 4, kind: 'choice', say: 'Шосте: 324 : x = 27. Тут x - дільник: 324 поділили на x рівних частин, і в кожній 27. Як знайти x?', enter(K, X) { T[493].state(K, X, 15); }, opts: [
      {t: 'x = 324 : 27 - скільки разів 27 вміщується в 324.', ok: true},
      {t: 'x = 324 · 27.', h: 'Частин не може бути більше, ніж 324. Шукаємо, скільки разів 27 вміщується в 324.'},
      {t: 'x = 27 : 324.', h: '27 менше за 324 і на 324 не ділиться. Шукаємо, скільки частин по 27 у 324.'}]},
    {step: 4, kind: 'input', big: true, say: 'Скільки частин по 27 вміщується в 324?', enter(K, X) { T[493].state(K, X, 16); }, okDelay: 900,
      fields: [{pre: 'x = 324 {:} 27 =', want: 12, hints: {351: 'Ти додав. Шукаємо, скільки разів 27 вміщується в 324: ділимо.', 297: 'Ти відняв. Шукаємо, скільки разів 27 вміщується в 324: ділимо.', 8748: 'Ти помножив. Шукаємо, скільки разів 27 вміщується в 324: ділимо.'}, hint: '27 · 10 = 270, залишається 54. А 54 : 27 = ?'}],
      ok(K, X) { X.parts(12, true); X.lParts.set('12 частин по 27'); }},
    {step: 4, kind: 'input', big: true, say: 'Перевір: поділи 324 на 12 частин - чи буде в кожній 27?', enter(K, X) { T[493].state(K, X, 17); }, okHint: 'Так! x = 12.',
      fields: [{pre: '324 {:} 12 =', want: 27, hints: {336: 'Ти додав. Ділимо 324 на 12 частин.', 312: 'Ти відняв. Ділимо 324 на 12 частин.'}, hint: '12 · 25 = 300, залишається 24. А 24 : 12 = ?'}]}
  ],
  done: 'Усі шість рівнянь розв\'язано! Реактор працює.',
  solution: '1) 19x = 95, x = 95 : 19, <b>x = 5</b>.<br>2) x · 22 = 132, x = 132 : 22, <b>x = 6</b>.<br>3) 38x − 16x = 1474, 22x = 1474, x = 1474 : 22, <b>x = 67</b>.<br>4) y + 27y = 952, 28y = 952, y = 952 : 28, <b>y = 34</b>.<br>5) x : 25 = 16, x = 16 · 25, <b>x = 400</b>.<br>6) 324 : x = 27, x = 324 : 27, <b>x = 12</b>.',
  recap: {1: 'Розв\'язати рівняння - знайти x, при якому ваги рівні.', 2: '19x = 95, <b>x = 5</b>; x · 22 = 132, <b>x = 6</b>', 3: '38x − 16x = 1474, <b>x = 67</b>; y + 27y = 952, <b>y = 34</b>', 4: 'x : 25 = 16, <b>x = 400</b>; 324 : x = 27, <b>x = 12</b>'},
  ex: [
    {t: 'Рівняння - це ваги в рівновазі: 19 контейнерів x важать стільки, скільки гиря 95.', show(K, X) { T[493].state(K, X, 0); }},
    {t: 'Ділимо обидві шальки на 19: ліворуч один x, праворуч 95 : 19 = 5. Отже, x = 5.', show(K, X) { T[493].state(K, X, 2); X.right('95 : 19 = 5'); }},
    {t: 'Перевірка: 19 · 5 = 95. Ваги рівні - відповідь правильна.', show(K, X) { T[493].state(K, X, 3); }},
    {t: 'Якщо контейнери забирають чи додають, спершу рахуємо, скільки їх лишилось: 38x − 16x = 22x.', show(K, X) { T[493].state(K, X, 6); }},
    {t: 'x : 25 - це одна з 25 рівних частин x. Множимо обидві шальки на 25: x = 16 · 25 = 400.', show(K, X) { T[493].state(K, X, 13); }},
    {t: 'У 324 : x = 27 x - кількість частин: x = 324 : 27 = 12.', show(K, X) { T[493].state(K, X, 17); }}
  ]
};

// the notebook record in the formula plate: recs = [{to: last stage of this equation, lines: [[text, from stage], ...]}]; '=' marks the answer line
function notebook(K, X, i, recs, n) {
  const r = recs.find(q => i <= q.to) || recs[recs.length - 1], fin = i >= n, L = r.lines.filter(([t, s]) => fin || i >= s).map(([t]) => t.replace(/^=/, ''));
  // the newest line is the big title on the board; the lines before it are the notebook in the formula plate
  if (!L.length) { K.formula(''); return; } // nothing written yet (the equation is still being composed)
  X.title.set(L[L.length - 1]); K.formula(L.length > 1 ? F(...L.slice(0, -1)) : '');
}
// ---------------- 520: like terms first, then the balloon or the weight, then division ----------------
T[520] = {
  mod: 11, modName: 'Реактор', plan: true, bg: 'bg-m11.webp',
  cond: 'Розв\'яжіть рівняння: 1) 14x + 4x − 48 = 240; 2) 25b − 7b − 9 = 279; 3) 16a − 7a + 96 = 222; 4) 20y + 5y + y + 19 = 227.',
  steps: ['Розбираємось', 'x', 'b і a', 'y'],
  build(K) {
    const X = scales(K), P = X.P, B = t => ({t, neg: true}), W = t => ({t});
    // [left boxes, letter, options, right] for each stage
    const T0 = [
      [18, 'x', {groups: [14, 4], extra: B(48)}, '240'], [18, 'x', {groups: [14, 4], extra: B(48)}, '240'], [18, 'x', {extra: B(48)}, '240'],
      [18, 'x', {}, '240 + 48'], [18, 'x', {}, '288'], [18, '16', {extra: B(48)}, '240'],
      [25, 'b', {cross: 7, extra: B(9)}, '279'], [18, 'b', {extra: B(9)}, '279'], [18, 'b', {}, '288'],
      [16, 'a', {cross: 7, extra: W(96)}, '222'], [9, 'a', {extra: W(96)}, '222'], [9, 'a', {}, '222 − 96'], [9, 'a', {}, '126'],
      [26, 'y', {groups: [20, 5, 1], extra: W(19)}, '227'], [26, 'y', {extra: W(19)}, '227'], [26, 'y', {}, '208'], [26, '8', {extra: W(19)}, '227']];
    X.scene = i => { const [n, l, o, r] = T0[Math.min(i, T0.length - 1)]; X.mode('scale'); X.tilt(0, 1); X.left(n, l, o); X.right(r); P.show(X.okMark, i === 5 || i === 16); };
    return X;
  },
  state(K, X, i) {
    X.scene(i);
    notebook(K, X, i, [
      {to: 5, lines: [['14x + 4x − 48 = 240', 0], ['18x − 48 = 240', 2], ['18x = 288', 4], ['=x = 16', 5]]},
      {to: 8, lines: [['25b − 7b − 9 = 279', 0], ['18b − 9 = 279', 7], ['18b = 288', 8]]},
      {to: 12, lines: [['16a − 7a + 96 = 222', 0], ['9a + 96 = 222', 10], ['9a = 126', 12]]},
      {to: 16, lines: [['20y + 5y + y + 19 = 227', 0], ['26y + 19 = 227', 14], ['26y = 208', 15], ['=y = 8', 16]]}], 17);
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Ліворуч 14 і ще 4 контейнери x та кулька −48, праворуч 240. З чого почати?', opts: [
      {t: 'Звести подібні: 14x + 4x - це одна купка контейнерів.', ok: true},
      {t: 'Поділити обидві частини на 14.', h: 'Ліворуч не лише 14x: є ще 4x і кулька −48. Спершу складемо однакові контейнери в одну купку.'},
      {t: 'Відняти 48 від 240.', h: 'Кулька −48 не додає, а забирає вагу. До неї дійдемо, але спершу складемо однакові контейнери.'}]},
    {step: 2, kind: 'input', big: true, say: 'Помаранчевих 14, жовтих 4, усі вони x. Скільки всього контейнерів x?', enter(K, X) { T[520].state(K, X, 1); }, okDelay: 700,
      fields: [{pre: '14x + 4x = (14 {+} 4)x =', post: 'x', want: 18, signHints: {'−': 'Контейнери складаємо в одну купку - додаємо.', '·': 'Контейнери складаємо в одну купку - додаємо.', ':': 'Контейнери складаємо в одну купку - додаємо.'}, hint: '14 + 4 = ?'}],
      ok(K, X) { X.left(18, 'x', {extra: {t: '48', neg: true}}); }},
    {step: 2, kind: 'choice', say: 'Кулька −48 робить ліву шальку легшою. Як її прибрати, щоб ваги не перехилилися?', enter(K, X) { T[520].state(K, X, 2); }, ok(K, X) { T[520].state(K, X, 3); }, opts: [
      {t: 'Додати 48 до обох шальок: кульку відв\'язуємо, а праворуч кладемо 48.', ok: true},
      {t: 'Відняти 48 від обох шальок.', h: 'Кулька вже забирає 48. Якщо ще відняти, ліва стане ще легшою. Щоб прибрати мінус, додаємо 48.', onBad(K, X) { X.wobble(12); }},
      {t: 'Відв\'язати кульку лише ліворуч.', h: 'Ваги перехилилися! Ліва шалька стала важчою на 48, тож і праворуч треба додати 48.', onBad(K, X) { X.left(18); X.wobble(-14); K.later(1900, () => X.left(18, 'x', {extra: {t: '48', neg: true}})); }}]},
    {step: 2, kind: 'input', big: true, say: 'Кульку відв\'язали, праворуч поклали ще 48. Скільки тепер праворуч?', enter(K, X) { T[520].state(K, X, 3); }, okDelay: 700,
      fields: [{pre: '18x = 240 {+} 48 =', want: 288, hints: {192: 'Ти відняв. Праворуч поклали ще 48 - додаємо.', 11520: 'Ти помножив. Праворуч поклали ще 48 - додаємо.', 5: 'Ти поділив. Праворуч поклали ще 48 - додаємо.'}, hint: '240 + 48 = ?'}],
      ok(K, X) { X.right('288'); }},
    {step: 2, kind: 'input', big: true, say: '18 контейнерів важать 288. Поділи обидві шальки на 18.', enter(K, X) { T[520].state(K, X, 4); }, okDelay: 900,
      fields: [{pre: 'x = 288 {:} 18 =', want: 16, hints: {306: 'Ти додав. Щоб лишився один x, ділимо на 18.', 270: 'Ти відняв. Щоб лишився один x, ділимо на 18.'}, hint: '18 · 10 = 180, залишається 108. А 108 : 18 = ?'}],
      ok(K, X) { X.left(1); X.right('16'); }},
    {step: 2, kind: 'input', big: true, say: 'Перевір: 18 контейнерів по 16 і кулька −48. Скільки вийде?', enter(K, X) { T[520].state(K, X, 5); }, okHint: 'Ваги рівні! x = 16.',
      fields: [{pre: '18 {·} 16 {−} 48 =', want: 240, signHints: {':': 'Тут 18 контейнерів по 16 - це множення.'}, hints: {336: 'Кулька −48 забирає вагу: віднімаємо.'}, hint: '18 · 16 = 288, а 288 − 48 = ?'}]},
    {step: 3, kind: 'input', big: true, say: 'Друге: 25b − 7b − 9 = 279. 7 контейнерів b забирають. Скільки b залишиться?', enter(K, X) { T[520].state(K, X, 6); }, okDelay: 700,
      fields: [{pre: '25b − 7b = (25 {−} 7)b =', post: 'b', want: 18, signHints: {'+': '7 контейнерів забирають - віднімаємо.', '·': '7 контейнерів забирають - віднімаємо.', ':': '7 контейнерів забирають - віднімаємо.'}, hint: '25 − 7 = ?'}]},
    {step: 3, kind: 'input', big: true, say: 'Прибери кульку −9: додай 9 до обох шальок. Скільки буде праворуч?', enter(K, X) { T[520].state(K, X, 7); }, okDelay: 700,
      fields: [{pre: '18b = 279 {+} 9 =', want: 288, hints: {270: 'Ти відняв. Кулька забирала 9, тож додаємо 9 до обох шальок.'}, hint: '279 + 9 = ?'}],
      ok(K, X) { X.left(18, 'b'); X.right('288'); }},
    {step: 3, kind: 'input', big: true, say: 'Поділи обидві шальки на 18.', enter(K, X) { T[520].state(K, X, 8); }, okDelay: 900, okHint: 'Так! b = 16.',
      fields: [{pre: 'b = 288 {:} 18 =', want: 16, hints: {306: 'Ти додав. Ділимо на 18.', 270: 'Ти відняв. Ділимо на 18.'}, hint: '18 · 16 = 288.'}],
      ok(K, X) { X.left(1, 'b'); X.right('16'); }},
    {step: 3, kind: 'input', big: true, say: 'Третє: 16a − 7a + 96 = 222. Скільки контейнерів a залишиться?', enter(K, X) { T[520].state(K, X, 9); }, okDelay: 700,
      fields: [{pre: '16a − 7a = (16 {−} 7)a =', post: 'a', want: 9, signHints: {'+': '7 контейнерів забирають - віднімаємо.', '·': '7 контейнерів забирають - віднімаємо.', ':': '7 контейнерів забирають - віднімаємо.'}, hint: '16 − 7 = ?'}]},
    {step: 3, kind: 'choice', say: 'Тепер ліворуч ще гиря 96. Як її прибрати, щоб ваги не перехилилися?', enter(K, X) { T[520].state(K, X, 10); }, ok(K, X) { T[520].state(K, X, 11); }, opts: [
      {t: 'Зняти 96 з обох шальок.', ok: true},
      {t: 'Додати 96 до обох шальок.', h: 'Гиря 96 додає ваги. Щоб її прибрати, знімаємо 96 з обох шальок.', onBad(K, X) { X.wobble(-8); }},
      {t: 'Зняти гирю 96 лише ліворуч.', h: 'Ваги перехилилися! Ліва стала легшою на 96, тож і праворуч знімаємо 96.', onBad(K, X) { X.left(9, 'a'); X.wobble(14); K.later(1900, () => X.left(9, 'a', {extra: {t: '96'}})); }}]},
    {step: 3, kind: 'input', big: true, say: 'Зняли 96 з обох шальок. Скільки лишилось праворуч?', enter(K, X) { T[520].state(K, X, 11); }, okDelay: 700,
      fields: [{pre: '9a = 222 {−} 96 =', want: 126, hints: {318: 'Ти додав. Гирю 96 знімаємо - віднімаємо.'}, hint: '222 − 100 = 122, а ми відняли на 4 більше.'}],
      ok(K, X) { X.right('126'); }},
    {step: 3, kind: 'input', big: true, say: 'Поділи обидві шальки на 9.', enter(K, X) { T[520].state(K, X, 12); }, okDelay: 900, okHint: 'Так! a = 14.',
      fields: [{pre: 'a = 126 {:} 9 =', want: 14, hints: {135: 'Ти додав. Ділимо на 9.', 117: 'Ти відняв. Ділимо на 9.'}, hint: '9 · 14 = 126.'}],
      ok(K, X) { X.left(1, 'a'); X.right('14'); }},
    {step: 4, kind: 'input', big: true, say: 'Четверте: 20y + 5y + y + 19 = 227. Зелений контейнер - це y, тобто 1y. Скільки всього y?', enter(K, X) { T[520].state(K, X, 13); }, okDelay: 700,
      fields: [{pre: '20y + 5y + y = (20 {+} 5 {+} 1)y =', post: 'y', want: 26, signHints: {'−': 'Усі контейнери складаємо - додаємо.', '·': 'Усі контейнери складаємо - додаємо.', ':': 'Усі контейнери складаємо - додаємо.'}, hints: {25: 'Не забудь зелений контейнер: y - це 1y.'}, hint: '20 + 5 + 1 = ?'}]},
    {step: 4, kind: 'input', big: true, say: 'Зніми гирю 19 з обох шальок. Скільки лишиться праворуч?', enter(K, X) { T[520].state(K, X, 14); }, okDelay: 700,
      fields: [{pre: '26y = 227 {−} 19 =', want: 208, hints: {246: 'Ти додав. Гирю знімаємо - віднімаємо.'}, hint: '227 − 20 = 207, а відняли на 1 більше.'}],
      ok(K, X) { X.left(26, 'y'); X.right('208'); }},
    {step: 4, kind: 'input', big: true, say: 'Поділи обидві шальки на 26.', enter(K, X) { T[520].state(K, X, 15); }, okDelay: 900,
      fields: [{pre: 'y = 208 {:} 26 =', want: 8, hints: {234: 'Ти додав. Ділимо на 26.', 182: 'Ти відняв. Ділимо на 26.'}, hint: '26 · 8 = 208.'}],
      ok(K, X) { X.left(1, 'y'); X.right('8'); }},
    {step: 4, kind: 'input', big: true, say: 'Перевір: 26 контейнерів по 8 і гиря 19.', enter(K, X) { T[520].state(K, X, 16); }, okHint: 'Ваги рівні! y = 8.',
      fields: [{pre: '26 {·} 8 {+} 19 =', want: 227, signHints: {':': '26 контейнерів по 8 - це множення.'}, hints: {189: 'Гиря 19 додає вагу - додаємо.'}, hint: '26 · 8 = 208, а 208 + 19 = ?'}]}
  ],
  done: 'Усі чотири рівняння розв\'язано! Реактор працює.',
  solution: '1) 14x + 4x − 48 = 240; 18x − 48 = 240; 18x = 288; <b>x = 16</b>.<br>2) 25b − 7b − 9 = 279; 18b − 9 = 279; 18b = 288; <b>b = 16</b>.<br>3) 16a − 7a + 96 = 222; 9a + 96 = 222; 9a = 126; <b>a = 14</b>.<br>4) 20y + 5y + y + 19 = 227; 26y + 19 = 227; 26y = 208; <b>y = 8</b>.',
  recap: {1: 'Спершу зводимо подібні доданки.', 2: '18x − 48 = 240, 18x = 288, <b>x = 16</b>', 3: '18b = 288, <b>b = 16</b>; 9a = 126, <b>a = 14</b>', 4: '26y = 208, <b>y = 8</b>'},
  ex: [
    {t: 'Спершу складаємо однакові контейнери: 14x + 4x = 18x.', show(K, X) { T[520].state(K, X, 1); }},
    {t: 'Кулька −48 полегшує ліву шальку. Відв\'язуємо її і праворуч кладемо 48: 18x = 288.', show(K, X) { T[520].state(K, X, 3); }},
    {t: 'Ділимо обидві шальки на 18: x = 16.', show(K, X) { T[520].state(K, X, 4); X.left(1); X.right('16'); }},
    {t: 'Гиря +96 обтяжує ліву шальку. Знімаємо 96 з обох шальок: 9a = 126.', show(K, X) { T[520].state(K, X, 11); }},
    {t: 'Перевірка: підставляємо відповідь, і ваги мають бути рівні.', show(K, X) { T[520].state(K, X, 16); }}
  ]
};

// ---------------- 522: equations with a bracket: the part with x goes under a lid "?", is found, then the lid comes off ----------------
function lids(K) {
  const P = plan(K, 560, 330), X = {P}, cx = 280, fs = 40, LID = '#d77bff', ORG = '#ff9a3d';
  // a fixed frame: the board keeps one size whatever the rows hold, so the equation is not blown up and nothing jumps
  P.el('rect', {x: 0, y: 0, width: 560, height: 330, fill: 'none'});
  const parse = s => s.split(/(x)/).filter(Boolean).map(t => t === 'x' ? {x: 1} : t); // every x becomes an orange box
  const rows = [0, 1, 2, 3].map(() => P.g()), RY = [45, 125, 205, 285];
  const tw = e => { try { const w = e.getComputedTextLength(); if (w > 0) return w; } catch (er) {} return [...e.textContent].reduce((a, c) => a + (c === ' ' ? .27 : '():'.includes(c) ? .34 : .6) * fs, 0); };
  const txt = (g, x, y, t) => P.text(x, y, t, {'font-size': fs, 'text-anchor': 'start', style: 'white-space:pre'}, g);
  const xbox = (g, x, y) => { const w = fs * .95; P.el('rect', {x: x + 2, y: y - fs * .48, width: w - 4, height: fs * .96, rx: 7, fill: ORG, stroke: '#2a1a10', 'stroke-width': 2}, g); P.text(x + w / 2, y, 'x', {'font-size': fs * .8, style: 'fill:#2a1500'}, g); return w; };
  // draws parts left to right, measuring each piece, then centres the row
  const draw = (g, y, parts) => {
    while (g.firstChild) g.removeChild(g.firstChild);
    if (!parts) return;
    const inner = P.g(g); let x = 0;
    const seq = (list, gg) => { for (const q of list) x += q.x ? xbox(gg, x, y) : tw(txt(gg, x, y, q)); };
    for (const p of parts.flatMap(p => typeof p === 'string' ? parse(p) : [p])) {
      if (typeof p === 'string' || p.x) { seq([p], inner); continue; }
      if (p.open) { // the part that will go under the lid, framed so the child sees which part it is
        const x0 = x; x += 8; seq(parse(p.lid), inner); x += 8;
        const r = P.el('rect', {x: x0, y: y - fs * .66, width: x - x0, height: fs * 1.32, rx: 12, fill: 'rgba(215,123,255,.14)', stroke: LID, 'stroke-width': 3, 'stroke-dasharray': '8 6'}, inner);
        inner.insertBefore(r, inner.firstChild);
      } else { // the lid: as wide as what it hides
        const probe = P.g(inner), x0 = x; seq(parse(p.lid || '?'), probe); const w = Math.max(fs * 1.4, x - x0); inner.removeChild(probe); x = x0;
        P.el('rect', {x, y: y - fs * .66, width: w, height: fs * 1.32, rx: 12, fill: LID, stroke: '#3a1050', 'stroke-width': 3}, inner);
        P.text(x + w / 2, y, '?', {'font-size': fs, style: 'fill:#2a0a3a'}, inner); x += w;
      }
      x += 4;
    }
    inner.setAttribute('transform', `translate(${cx - x / 2} 0)`);
  };
  X.rows = list => rows.forEach((g, k) => draw(g, RY[k], list[k]));
  return X;
}
T[522] = {
  mod: 11, modName: 'Реактор', plan: true, bg: 'bg-m11.webp',
  cond: 'Розв\'яжіть рівняння: 1) (x + 14) : 9 = 13; 2) 966 : (x + 17) = 23; 3) x : 8 − 6 = 49; 4) 52 + 72 : x = 56; 5) 56 : (x − 6) = 8; 6) 56 : x − 6 = 8.',
  steps: ['Розбираємось', 'Дужки', 'Без дужок', 'Порівняй'],
  build(K) {
    const X = lids(K);
    // each equation: the first line (part with x under the lid), the value of the lid, what is under the lid, the answer
    const E = [
      {a: [{lid: '(x + 14)'}, ' : 9 = 13'], q: '117', b: 'x + 14 = 117', x: '103'},
      {a: ['966 : ', {lid: '(x + 17)'}, ' = 23'], q: '42', b: 'x + 17 = 42', x: '25'},
      {a: [{lid: 'x : 8'}, ' − 6 = 49'], q: '55', b: 'x : 8 = 55', x: '440'},
      {a: ['52 + ', {lid: '72 : x'}, ' = 56'], q: '4', b: '72 : x = 4', x: '18'},
      {a: ['56 : ', {lid: '(x − 6)'}, ' = 8'], q: '7', b: 'x − 6 = 7', x: '13'},
      {a: [{lid: '56 : x'}, ' − 6 = 8'], q: '14', b: '56 : x = 14', x: '4'}];
    X.E = E; const open = e => e.a.map(p => p.lid ? {lid: p.lid, open: true} : p);
    // phase: 'see' - the part is framed; 'q' - under the lid; 'q2' - the lid's value found; 'x' - the lid comes off; 'x2' - x found
    X.show = (k, ph) => { const e = E[k], lid = [{lid: ''}, ' = ' + e.q];
      X.rows(ph === 'see' ? [open(e)] : ph === 'q' ? [e.a] : ph === 'q2' ? [e.a, lid] : ph === 'x' ? [e.a, lid, [e.b]] : [e.a, lid, [e.b], ['x = ' + e.x]]); };
    // [equation, phase] at the start of each stage
    X.ST = [[0, 'see'], [0, 'q'], [0, 'x'], [0, 'x2'], [1, 'q'], [1, 'x'], [2, 'see'], [2, 'q'], [2, 'x'], [3, 'see'], [3, 'q'], [3, 'x'], [4, 'q'], [4, 'x'], [5, 'see'], [5, 'q'], [5, 'x'], [5, 'x2']];
    return X;
  },
  state(K, X, i) {
    const [k, ph] = X.ST[Math.min(i, X.ST.length - 1)]; X.show(k, i >= X.ST.length ? 'x2' : ph);
    // the equation as it was given stays in sight in the plate above, so the child can always look back at its signs
    K.formula(F(X.E[k].a.map(p => p.lid || p).join(''), 'Частину з x закриваємо кришкою «?»'));
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! У рівнянні (x + 14) : 9 = 13 невідоме x сховане в дужці. Як до нього дістатися?', opts: [
      {t: 'Закрити дужку кришкою «?» і спершу знайти, чому дорівнює вся дужка.', ok: true},
      {t: 'Поділити 14 на 9.', h: '14 у дужці разом з x: їх спершу додають, а потім ділять на 9. Тож 14 окремо на 9 не ділиться.'},
      {t: 'Відняти 14 від 13.', h: 'Праворуч 13 - це результат ділення, а не суми. Закриємо дужку кришкою і подивимось, що ділили на 9.'}]},
    {step: 2, kind: 'input', big: true, say: 'Дужку закрили кришкою: ? : 9 = 13. Яке число поділили на 9 і отримали 13?', enter(K, X) { T[522].state(K, X, 1); }, okDelay: 800,
      fields: [{pre: '? = 13 {·} 9 =', want: 117, hints: {22: 'Ти додав. ? - ділене: щоб його знайти, частку множимо на дільник.', 4: 'Ти відняв. ? - ділене: частку множимо на дільник.'}, hint: 'Перевір: ? : 9 = 13, отже ? = 13 · 9.'}],
      ok(K, X) { X.show(0, 'q2'); }},
    {step: 2, kind: 'input', big: true, say: 'Під кришкою було x + 14, і це 117. Знайди x.', enter(K, X) { T[522].state(K, X, 2); }, okDelay: 800,
      fields: [{pre: 'x = 117 {−} 14 =', want: 103, hints: {131: 'Ти додав. x - невідомий доданок: від суми віднімаємо відомий доданок.'}, hint: '117 − 14 = ?'}],
      ok(K, X) { X.show(0, 'x2'); }},
    {step: 2, kind: 'input', big: true, say: 'Перевір: підстав x = 103 у рівняння (x + 14) : 9 = 13.', enter(K, X) { T[522].state(K, X, 3); }, okHint: 'Так! x = 103.',
      fields: [{pre: '(103 {+} 14) {:} 9 =', want: 13, hint: '103 + 14 = 117, а 117 : 9 = ?'}]},
    {step: 2, kind: 'input', big: true, say: 'Друге: закрий дужку - 966 : ? = 23. На яке число поділили 966?', enter(K, X) { T[522].state(K, X, 4); }, okDelay: 800,
      fields: [{pre: '? = 966 {:} 23 =', want: 42, hints: {989: 'Ти додав. ? - дільник: ділене ділимо на частку.', 943: 'Ти відняв. ? - дільник: ділене ділимо на частку.', 22218: 'Ти помножив. ? - дільник: ділене ділимо на частку.'}, hint: '23 · 40 = 920, залишається 46. А 46 : 23 = ?'}],
      ok(K, X) { X.show(1, 'q2'); }},
    {step: 2, kind: 'input', big: true, say: 'Під кришкою x + 17 = 42. Знайди x.', enter(K, X) { T[522].state(K, X, 5); }, okDelay: 800, okHint: 'Так! x = 25.',
      fields: [{pre: 'x = 42 {−} 17 =', want: 25, hints: {59: 'Ти додав. Від суми віднімаємо відомий доданок.'}, hint: '42 − 17 = ?'}],
      ok(K, X) { X.show(1, 'x2'); }},
    {step: 3, kind: 'choice', say: 'Третє: x : 8 − 6 = 49. Дужок немає. Яку частину закрити кришкою?', enter(K, X) { T[522].state(K, X, 6); }, opts: [
      {t: 'x : 8 - ділення робиться першим, і в ньому x.', ok: true},
      {t: '8 − 6', h: 'Спершу ділення x : 8, а потім від результату віднімають 6. Тож 8 − 6 ніхто не рахує.'},
      {t: '49', h: 'Праворуч x немає. Закриваємо частину, де захований x: x : 8.'}]},
    {step: 3, kind: 'input', big: true, say: 'Закрили: ? − 6 = 49. Від якого числа відняли 6 і отримали 49?', enter(K, X) { T[522].state(K, X, 7); }, okDelay: 800,
      fields: [{pre: '? = 49 {+} 6 =', want: 55, hints: {43: 'Ти відняв. ? - зменшуване: до різниці додаємо від\'ємник.'}, hint: '49 + 6 = ?'}],
      ok(K, X) { X.show(2, 'q2'); }},
    {step: 3, kind: 'input', big: true, say: 'Під кришкою x : 8 = 55. Знайди x.', enter(K, X) { T[522].state(K, X, 8); }, okDelay: 800, okHint: 'Так! x = 440.',
      fields: [{pre: 'x = 55 {·} 8 =', want: 440, hints: {63: 'Ти додав. x - ділене: частку множимо на дільник.', 47: 'Ти відняв. x - ділене: частку множимо на дільник.'}, hint: '55 · 8 = 50 · 8 + 5 · 8.'}],
      ok(K, X) { X.show(2, 'x2'); }},
    {step: 3, kind: 'choice', say: 'Четверте: 52 + 72 : x = 56. Яку частину закрити кришкою?', enter(K, X) { T[522].state(K, X, 9); }, opts: [
      {t: '72 : x - ділення робиться першим, і в ньому x.', ok: true},
      {t: '52 + 72', h: 'Спершу ділення 72 : x, а потім додавання. Тож 52 + 72 разом не рахуємо.'},
      {t: '52', h: 'У 52 немає x. Закриваємо частину з x: 72 : x.'}]},
    {step: 3, kind: 'input', big: true, say: 'Закрили: 52 + ? = 56. Що додали до 52?', enter(K, X) { T[522].state(K, X, 10); }, okDelay: 800,
      fields: [{pre: '? = 56 {−} 52 =', want: 4, hints: {108: 'Ти додав. ? - невідомий доданок: від суми віднімаємо відомий.'}, hint: '56 − 52 = ?'}],
      ok(K, X) { X.show(3, 'q2'); }},
    {step: 3, kind: 'input', big: true, say: 'Під кришкою 72 : x = 4. На яке число поділили 72?', enter(K, X) { T[522].state(K, X, 11); }, okDelay: 800, okHint: 'Так! x = 18.',
      fields: [{pre: 'x = 72 {:} 4 =', want: 18, hints: {288: 'x - дільник: 72 поділили на x і отримали 4. Тож ділимо 72 на 4.', 76: 'Ти додав. x - дільник: ділене ділимо на частку.', 68: 'Ти відняв. x - дільник: ділене ділимо на частку.'}, hint: '72 : 4 = 18, бо 4 · 18 = 72.'}],
      ok(K, X) { X.show(3, 'x2'); }},
    {step: 4, kind: 'input', big: true, say: 'П\'яте: 56 : (x − 6) = 8. Закрий дужку: 56 : ? = 8. Чому дорівнює ?', enter(K, X) { T[522].state(K, X, 12); }, okDelay: 800,
      fields: [{pre: '? = 56 {:} 8 =', want: 7, hints: {64: 'Ти додав. ? - дільник: ділене ділимо на частку.', 48: 'Ти відняв. ? - дільник: ділене ділимо на частку.', 448: 'Ти помножив. ? - дільник: ділене ділимо на частку.'}, hint: '8 · 7 = 56.'}],
      ok(K, X) { X.show(4, 'q2'); }},
    {step: 4, kind: 'input', big: true, say: 'Під кришкою x − 6 = 7. Знайди x.', enter(K, X) { T[522].state(K, X, 13); }, okDelay: 800, okHint: 'Так! x = 13.',
      fields: [{pre: 'x = 7 {+} 6 =', want: 13, hints: {1: 'Ти відняв. x - зменшуване: до різниці додаємо від\'ємник.'}, hint: '7 + 6 = ?'}],
      ok(K, X) { X.show(4, 'x2'); }},
    {step: 4, kind: 'choice', say: 'Шосте: 56 : x − 6 = 8. Воно схоже на п\'яте. Чим воно відрізняється?', enter(K, X) { T[522].state(K, X, 14); }, opts: [
      {t: 'Немає дужок: спершу 56 : x, тому кришкою закриваємо 56 : x.', ok: true},
      {t: 'Нічим, тут теж x = 13.', h: 'Без дужок спершу ділення 56 : x, а вже потім − 6. Тому кришкою закриваємо 56 : x, і відповідь інша.'},
      {t: 'Закриваємо x − 6, як у п\'ятому.', h: 'У п\'ятому x − 6 було в дужках. Тут дужок немає, тож спершу ділення 56 : x.'}]},
    {step: 4, kind: 'input', big: true, say: 'Закрили: ? − 6 = 8. Чому дорівнює ?', enter(K, X) { T[522].state(K, X, 15); }, okDelay: 800,
      fields: [{pre: '? = 8 {+} 6 =', want: 14, hints: {2: 'Ти відняв. ? - зменшуване: до різниці додаємо від\'ємник.'}, hint: '8 + 6 = ?'}],
      ok(K, X) { X.show(5, 'q2'); }},
    {step: 4, kind: 'input', big: true, say: 'Під кришкою 56 : x = 14. Знайди x.', enter(K, X) { T[522].state(K, X, 16); }, okDelay: 800,
      fields: [{pre: 'x = 56 {:} 14 =', want: 4, hints: {70: 'Ти додав. x - дільник: ділене ділимо на частку.', 42: 'Ти відняв. x - дільник: ділене ділимо на частку.', 784: 'Ти помножив. x - дільник: ділене ділимо на частку.'}, hint: '14 · 4 = 56.'}],
      ok(K, X) { X.show(5, 'x2'); }},
    {step: 4, kind: 'input', big: true, say: 'Перевір: підстав x = 4 у рівняння 56 : x − 6 = 8.', enter(K, X) { T[522].state(K, X, 17); }, okHint: 'Так! x = 4. Дужки змінюють порядок дій - і відповідь.',
      fields: [{pre: '56 {:} 4 {−} 6 =', want: 8, hint: '56 : 4 = 14, а 14 − 6 = ?'}]}
  ],
  done: 'Усі шість рівнянь розв\'язано! Реактор працює.',
  solution: '1) x + 14 = 13 · 9 = 117, <b>x = 103</b>.<br>2) x + 17 = 966 : 23 = 42, <b>x = 25</b>.<br>3) x : 8 = 49 + 6 = 55, <b>x = 440</b>.<br>4) 72 : x = 56 − 52 = 4, <b>x = 18</b>.<br>5) x − 6 = 56 : 8 = 7, <b>x = 13</b>.<br>6) 56 : x = 8 + 6 = 14, <b>x = 4</b>.',
  recap: {1: 'Частину з x закриваємо кришкою «?».', 2: '(x + 14) : 9 = 13, <b>x = 103</b>; 966 : (x + 17) = 23, <b>x = 25</b>', 3: 'x : 8 − 6 = 49, <b>x = 440</b>; 52 + 72 : x = 56, <b>x = 18</b>', 4: '56 : (x − 6) = 8, <b>x = 13</b>; 56 : x − 6 = 8, <b>x = 4</b>'},
  ex: [
    {t: 'Частину рівняння, де захований x, закриваємо кришкою «?».', show(K, X) { T[522].state(K, X, 0); }},
    {t: '? : 9 = 13, тож ? = 13 · 9 = 117.', show(K, X) { T[522].state(K, X, 1); X.show(0, 'q2'); }},
    {t: 'Знімаємо кришку: x + 14 = 117, отже x = 103.', show(K, X) { T[522].state(K, X, 3); }},
    {t: 'Без дужок спершу ділення: у x : 8 − 6 = 49 закриваємо x : 8.', show(K, X) { T[522].state(K, X, 6); }},
    {t: 'Дужки змінюють порядок дій: 56 : (x − 6) = 8 дає x = 13, а 56 : x − 6 = 8 дає x = 4.', show(K, X) { T[522].state(K, X, 17); }}
  ]
};

// ---------------- module 10: like terms as bars of identical containers, brackets as an area ----------------
// bars(K): a row is a list of items: {c, v, col} a bar of c containers v; {cross: c} - the last c of the previous bar are taken away; '+' a sign; {num: '30'} a plain number block
function bars(K) {
  const P = plan(K, 680, 330), X = {P}, cx = 340, BH = 58, COL = ['#ff9a3d', '#ffc531', '#5be37f', '#8fd3ff'];
  X.title = P.pill(cx, 26, '', '#e0a46a', null, 32);
  const rows = [P.g(), P.g(), P.g()], RY = [128, 262, 345];
  X.u = 20;
  const bw = it => Math.max(44, it.c * X.u);
  X.row = (k, items) => {
    const g = rows[k]; while (g.firstChild) g.removeChild(g.firstChild);
    if (!items) return;
    const wid = it => typeof it === 'string' ? 34 : it.num ? 70 : it.cross ? 0 : bw(it);
    let x = cx - items.reduce((a, it) => a + wid(it), 0) / 2, y = RY[k], last = null;
    for (const it of items) {
      if (typeof it === 'string') { P.text(x + 17, y, it, {'font-size': 34}, g); x += 34; continue; }
      if (it.num) { P.el('rect', {x: x + 4, y: y - BH / 2, width: 62, height: BH, rx: 10, fill: '#c9d3df', stroke: '#0a1020', 'stroke-width': 3}, g); P.text(x + 35, y, it.num, {'font-size': 26, style: 'fill:#13203a'}, g); x += 70; continue; }
      if (it.cross) { // the taken containers: dark, crossed, with their own label under them
        const w = Math.max(40, it.cross * X.u), x0 = last.x + last.w - w;
        P.el('rect', {x: x0, y: y - BH / 2, width: w, height: BH, rx: 8, fill: '#5d3a2a', stroke: '#ff6b6b', 'stroke-width': 3}, g);
        P.el('path', {d: `M${x0 + 4} ${y - BH / 2 + 4} L${x0 + w - 4} ${y + BH / 2 - 4} M${x0 + w - 4} ${y - BH / 2 + 4} L${x0 + 4} ${y + BH / 2 - 4}`, stroke: '#ff6b6b', 'stroke-width': 3}, g);
        P.pill(x0 + w / 2, y + BH / 2 + 26, '−' + (it.cross === 1 ? '' : it.cross) + it.v, '#ff6b6b', g, 20);
        continue;
      }
      const w = bw(it), col = COL[it.col || 0];
      P.el('rect', {x, y: y - BH / 2, width: w, height: BH, rx: 8, fill: col, stroke: '#2a1a10', 'stroke-width': 3}, g);
      // thin seams show that the bar is made of single containers (only where they are wide enough to see)
      if (X.u >= 6) for (let j = 1; j < it.c; j++) P.el('line', {x1: x + j * X.u, y1: y - BH / 2 + 3, x2: x + j * X.u, y2: y + BH / 2 - 3, stroke: 'rgba(42,26,16,.35)', 'stroke-width': 1.5}, g);
      P.text(x + w / 2, y - BH / 2 - 18, (it.c === 1 ? '' : it.c) + it.v, {'font-size': 24}, g);
      last = {x, w}; x += w;
    }
  };
  X.note = (k, t) => { const g = rows[k]; while (g.firstChild) g.removeChild(g.firstChild); if (t) P.pill(cx, RY[k], t, '#5be37f', g, 28); };
  return X;
}
const M10 = {mod: 10, modName: 'Склад контейнерів', plan: true, bg: 'bg-m10.webp'};
T[461] = Object.assign({}, M10, {
  cond: 'Спростіть вираз: 1) 13b + 19b; 2) 44d − 37d; 3) 34n + n; 4) 127q − q; 5) 36y − 19y + 23y; 6) 49a + 21a + 30.',
  steps: ['Розбираємось', 'Додаємо', 'Віднімаємо', 'Три доданки'],
  build(K) {
    const X = bars(K);
    // [title, unit, expression row, result row] for each stage
    X.ST = [
      ['13b + 19b', 15, [{c: 13, v: 'b'}, '+', {c: 19, v: 'b', col: 1}], [{c: 32, v: 'b'}]],
      ['13b + 19b', 15, [{c: 13, v: 'b'}, '+', {c: 19, v: 'b', col: 1}], [{c: 32, v: 'b'}]],
      ['34n + n', 14, [{c: 34, v: 'n'}, '+', {c: 1, v: 'n', col: 1}], [{c: 35, v: 'n'}]],
      ['44d − 37d', 11, [{c: 44, v: 'd'}, {cross: 37, v: 'd'}], [{c: 7, v: 'd'}]],
      ['127q − q', 4, [{c: 127, v: 'q'}, {cross: 1, v: 'q'}], [{c: 126, v: 'q'}]],
      ['36y − 19y + 23y', 8.5, [{c: 36, v: 'y'}, {cross: 19, v: 'y'}, '+', {c: 23, v: 'y', col: 1}], [{c: 40, v: 'y'}]],
      ['49a + 21a + 30', 6.5, [{c: 49, v: 'a'}, '+', {c: 21, v: 'a', col: 1}, '+', {num: '30'}], [{c: 70, v: 'a'}, '+', {num: '30'}]]];
    X.res = ['32b', '32b', '35n', '7d', '126q', '40y', '70a + 30'];
    X.scene = (i, done) => { const s = X.ST[Math.min(i, X.ST.length - 1)]; X.u = s[1]; X.title.set(s[0] + (done ? ' = ' + X.res[Math.min(i, 6)] : '')); X.row(0, s[2]); X.row(1, done ? s[3] : null); };
    return X;
  },
  state(K, X, i) { X.scene(i, i >= 7); K.formula(F('Однакові контейнери - в одну купку')); },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! На складі 13 контейнерів b і ще 19 таких самих. Як коротше записати 13b + 19b?', opts: [
      {t: '32b - разом 32 однакові контейнери b.', ok: true},
      {t: '32b² - бо b і b.', h: 'b не множимо на b: це просто однакові контейнери. 13 штук і 19 штук - разом 32 штуки.'},
      {t: 'Ніяк, b невідоме.', h: 'Ми не знаємо, скільки важить b, але знаємо, скільки контейнерів: 13 і ще 19.'}],
      ok(K, X) { X.scene(0, true); }},
    {step: 2, kind: 'input', big: true, say: 'Додай: скільки всього контейнерів b?', enter(K, X) { T[461].state(K, X, 1); }, okDelay: 800,
      fields: [{pre: '13b + 19b = (13 {+} 19)b =', post: 'b', want: 32, signHints: {'−': 'Контейнери складаємо в одну купку - додаємо.', '·': 'Контейнери складаємо в одну купку - додаємо.', ':': 'Контейнери складаємо в одну купку - додаємо.'}, hint: '13 + 19 = 13 + 20 − 1.'}],
      ok(K, X) { X.scene(1, true); }},
    {step: 2, kind: 'input', big: true, say: 'А тут n без числа. Пам\'ятай: n - це 1n, один контейнер.', enter(K, X) { T[461].state(K, X, 2); }, okDelay: 800,
      fields: [{pre: '34n + n = (34 {+} 1)n =', post: 'n', want: 35, signHints: {'−': 'Додаємо ще один контейнер.', '·': 'Додаємо ще один контейнер.', ':': 'Додаємо ще один контейнер.'}, hints: {34: 'Не забудь: n - це 1n, один контейнер.'}, hint: '34 + 1 = ?'}],
      ok(K, X) { X.scene(2, true); }},
    {step: 3, kind: 'input', big: true, say: 'З 44 контейнерів d забрали 37. Скільки залишилось?', enter(K, X) { T[461].state(K, X, 3); }, okDelay: 800,
      fields: [{pre: '44d − 37d = (44 {−} 37)d =', post: 'd', want: 7, signHints: {'+': '37 контейнерів забрали - віднімаємо.', '·': '37 контейнерів забрали - віднімаємо.', ':': '37 контейнерів забрали - віднімаємо.'}, hint: '44 − 37 = 44 − 40 + 3.'}],
      ok(K, X) { X.scene(3, true); }},
    {step: 3, kind: 'input', big: true, say: 'З 127 контейнерів q забрали один - q, тобто 1q.', enter(K, X) { T[461].state(K, X, 4); }, okDelay: 800,
      fields: [{pre: '127q − q = (127 {−} 1)q =', post: 'q', want: 126, signHints: {'+': 'Один контейнер забрали - віднімаємо.', '·': 'Один контейнер забрали - віднімаємо.', ':': 'Один контейнер забрали - віднімаємо.'}, hints: {127: 'Забрали q - це 1q. Залишилось на один менше.'}, hint: '127 − 1 = ?'}],
      ok(K, X) { X.scene(4, true); }},
    {step: 4, kind: 'input', big: true, say: 'Тут три купки: 36 контейнерів, з них забрали 19, і привезли ще 23.', enter(K, X) { T[461].state(K, X, 5); }, okDelay: 800,
      fields: [{pre: '36y − 19y + 23y = (36 {−} 19 {+} 23)y =', post: 'y', want: 40, hints: {78: 'Перший знак - мінус: 19 контейнерів забрали.', 32: 'Останній знак - плюс: 23 контейнери привезли.'}, hint: '36 − 19 = 17, а 17 + 23 = ?'}],
      ok(K, X) { X.scene(5, true); }},
    {step: 4, kind: 'choice', say: '49a + 21a + 30. Сіре 30 - це не контейнер a, а просто число. Що з ним буде?', enter(K, X) { T[461].state(K, X, 6); }, opts: [
      {t: '30 залишається окремо: 49a + 21a + 30 = 70a + 30.', ok: true},
      {t: 'Додаємо до всіх: 49 + 21 + 30 = 100a.', h: '30 - не контейнери a. Складаємо лише однакові: 49a + 21a = 70a, а 30 лишається окремо.'},
      {t: 'Відповідь 100.', h: 'Ми не знаємо, скільки важить a, тож a залишається. Однакові складаємо: 70a, а 30 окремо.'}],
      ok(K, X) { X.scene(6, true); }}
  ],
  done: 'Склад упорядковано: однакові контейнери в одній купці!',
  solution: '1) 13b + 19b = <b>32b</b>.<br>2) 44d − 37d = <b>7d</b>.<br>3) 34n + n = <b>35n</b>.<br>4) 127q − q = <b>126q</b>.<br>5) 36y − 19y + 23y = <b>40y</b>.<br>6) 49a + 21a + 30 = <b>70a + 30</b>.',
  recap: {1: '13b + 19b = <b>32b</b>', 2: '13b + 19b = 32b, 34n + n = <b>35n</b>', 3: '44d − 37d = <b>7d</b>, 127q − q = <b>126q</b>', 4: '36y − 19y + 23y = <b>40y</b>, 49a + 21a + 30 = <b>70a + 30</b>'},
  ex: [
    {t: '13b і 19b - однакові контейнери b. Разом їх 13 + 19 = 32: 32b.', show(K, X) { T[461].state(K, X, 1); X.scene(1, true); }},
    {t: 'n - це 1n, один контейнер: 34n + n = 35n.', show(K, X) { T[461].state(K, X, 2); X.scene(2, true); }},
    {t: 'Мінус забирає контейнери: 44d − 37d = 7d.', show(K, X) { T[461].state(K, X, 3); X.scene(3, true); }},
    {t: 'Число без букви не складається з контейнерами: 49a + 21a + 30 = 70a + 30.', show(K, X) { T[461].state(K, X, 6); X.scene(6, true); }}
  ]
});
T[465] = Object.assign({}, M10, {
  cond: 'Спростіть вираз і обчисліть його значення: 1) 54a − 39a, якщо a = 26; 2) 18m − 5m + 7m, якщо m = 394; 3) 19z − 12z + 33z − 14, якщо z = 82.',
  steps: ['Розбираємось', 'a = 26', 'm = 394', 'z = 82'],
  build(K) {
    const X = bars(K);
    X.ST = [
      ['54a − 39a', 9, [{c: 54, v: 'a'}, {cross: 39, v: 'a'}], [{c: 15, v: 'a'}], '15a = 15 · 26'],
      ['54a − 39a', 9, [{c: 54, v: 'a'}, {cross: 39, v: 'a'}], [{c: 15, v: 'a'}], '15a = 15 · 26'],
      ['54a − 39a', 9, [{c: 54, v: 'a'}, {cross: 39, v: 'a'}], [{c: 15, v: 'a'}], '15a = 15 · 26'],
      ['18m − 5m + 7m', 20, [{c: 18, v: 'm'}, {cross: 5, v: 'm'}, '+', {c: 7, v: 'm', col: 1}], [{c: 20, v: 'm'}], '20m = 20 · 394'],
      ['18m − 5m + 7m', 20, [{c: 18, v: 'm'}, {cross: 5, v: 'm'}, '+', {c: 7, v: 'm', col: 1}], [{c: 20, v: 'm'}], '20m = 20 · 394'],
      ['19z − 12z + 33z − 14', 8, [{c: 19, v: 'z'}, {cross: 12, v: 'z'}, '+', {c: 33, v: 'z', col: 1}, '−', {num: '14'}], [{c: 40, v: 'z'}, '−', {num: '14'}], '40z − 14 = 40 · 82 − 14'],
      ['19z − 12z + 33z − 14', 8, [{c: 19, v: 'z'}, {cross: 12, v: 'z'}, '+', {c: 33, v: 'z', col: 1}, '−', {num: '14'}], [{c: 40, v: 'z'}, '−', {num: '14'}], '40z − 14 = 40 · 82 − 14']];
    X.res = ['15a', '15a', '15a', '20m', '20m', '40z − 14', '40z − 14'];
    X.val = ['', '', '390', '', '7880', '', '3266'];
    // stages: 0 choice, 1 simplify, 2 value; 3 simplify, 4 value; 5 simplify, 6 value
    X.scene = (i, done, valDone) => { const k = Math.min(i, 6), s = X.ST[k], subst = [2, 4, 6].includes(k) || i >= 7;
      X.u = s[1]; X.title.set(s[0] + (done || subst ? ' = ' + X.res[k] : '')); X.row(0, s[2]); X.row(1, done || subst ? s[3] : null); X.note(2, subst ? s[4] + (valDone || i >= 7 ? ' = ' + X.val[[2, 4, 6].includes(k) ? k : 6] : '') : null); };
    return X;
  },
  state(K, X, i) { X.scene(i); K.formula(F('Спершу спрости, потім підстав')); },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Треба знайти 54a − 39a, якщо a = 26. Як зручніше?', opts: [
      {t: 'Спершу спростити: 54a − 39a = 15a, а потім підставити 26.', ok: true},
      {t: 'Порахувати 54 · 26 і 39 · 26, а потім відняти.', h: 'Так теж можна, але два великі множення. Спершу спростимо - і множення буде одне.'},
      {t: 'Відняти 54 − 39 − 26.', h: 'a - це 26 у кожному контейнері, тож множимо, а не віднімаємо. Спершу спростимо: 15a.'}]},
    {step: 2, kind: 'input', big: true, say: 'З 54 контейнерів a забрали 39. Скільки залишилось?', enter(K, X) { T[465].state(K, X, 1); }, okDelay: 800,
      fields: [{pre: '54a − 39a = (54 {−} 39)a =', post: 'a', want: 15, signHints: {'+': '39 контейнерів забрали - віднімаємо.', '·': '39 контейнерів забрали - віднімаємо.', ':': '39 контейнерів забрали - віднімаємо.'}, hint: '54 − 39 = 54 − 40 + 1.'}],
      ok(K, X) { X.scene(1, true); }},
    {step: 2, kind: 'input', big: true, say: 'Кожен контейнер a важить 26. Скільки важать 15 контейнерів?', enter(K, X) { T[465].state(K, X, 2); }, okDelay: 800,
      fields: [{pre: '15 {·} 26 =', want: 390, hints: {41: 'Ти додав. 15 контейнерів по 26 - множимо.', 11: 'Ти відняв. 15 контейнерів по 26 - множимо.'}, hint: '15 · 26 = 10 · 26 + 5 · 26.'}],
      ok(K, X) { X.scene(2, true, true); }},
    {step: 3, kind: 'input', big: true, say: '18m − 5m + 7m: забрали 5, привезли 7. Скільки контейнерів m?', enter(K, X) { T[465].state(K, X, 3); }, okDelay: 800,
      fields: [{pre: '18m − 5m + 7m = (18 {−} 5 {+} 7)m =', post: 'm', want: 20, hints: {30: 'Перший знак - мінус: 5 контейнерів забрали.', 6: 'Останній знак - плюс: 7 контейнерів привезли.'}, hint: '18 − 5 = 13, а 13 + 7 = ?'}],
      ok(K, X) { X.scene(3, true); }},
    {step: 3, kind: 'input', big: true, say: 'm = 394. Скільки важать 20 контейнерів?', enter(K, X) { T[465].state(K, X, 4); }, okDelay: 800,
      fields: [{pre: '20 {·} 394 =', want: 7880, hints: {414: 'Ти додав. 20 контейнерів по 394 - множимо.', 374: 'Ти відняв. 20 контейнерів по 394 - множимо.'}, hint: '394 · 2 = 788, а помножити на 20 - ще дописати 0.'}],
      ok(K, X) { X.scene(4, true, true); }},
    {step: 4, kind: 'input', big: true, say: 'Склади контейнери z. Сіре 14 - просто число, воно лишається окремо.', enter(K, X) { T[465].state(K, X, 5); }, okDelay: 800,
      fields: [{pre: '19z − 12z + 33z = (19 {−} 12 {+} 33)z =', post: 'z', want: 40, hints: {64: 'Перший знак - мінус: 12 контейнерів забрали.'}, hint: '19 − 12 = 7, а 7 + 33 = ?'}],
      ok(K, X) { X.scene(5, true); }},
    {step: 4, kind: 'input', big: true, say: 'z = 82. Обчисли 40z − 14: спершу множення, потім віднімання.', enter(K, X) { T[465].state(K, X, 6); }, okDelay: 800,
      fields: [{pre: '40 {·} 82 {−} 14 =', want: 3266, hints: {108: 'Між 40 і 82 множення: 40 контейнерів по 82.', 3294: 'Число 14 віднімаємо, а не додаємо.'}, hint: '40 · 82 = 3280, а 3280 − 14 = ?'}],
      ok(K, X) { X.scene(6, true, true); }}
  ],
  done: 'Готово: 390, 7880 і 3266!',
  solution: '1) 54a − 39a = 15a; 15 · 26 = <b>390</b>.<br>2) 18m − 5m + 7m = 20m; 20 · 394 = <b>7880</b>.<br>3) 19z − 12z + 33z − 14 = 40z − 14; 40 · 82 − 14 = <b>3266</b>.',
  recap: {1: 'Спершу спрощуємо, потім підставляємо.', 2: '15a = 15 · 26 = <b>390</b>', 3: '20m = 20 · 394 = <b>7880</b>', 4: '40z − 14 = 40 · 82 − 14 = <b>3266</b>'},
  ex: [
    {t: 'Спершу спрощуємо: 54a − 39a = 15a. Тепер лише одне множення.', show(K, X) { T[465].state(K, X, 2); }},
    {t: 'Кожен контейнер a важить 26: 15 · 26 = 390.', show(K, X) { T[465].state(K, X, 2); X.scene(2, true, true); }},
    {t: '18m − 5m + 7m = 20m, а 20 · 394 = 7880.', show(K, X) { T[465].state(K, X, 4); X.scene(4, true, true); }},
    {t: 'Число 14 лишається окремо: 40z − 14 = 40 · 82 − 14 = 3266.', show(K, X) { T[465].state(K, X, 6); X.scene(6, true, true); }}
  ]
});

// area(K): k rows of shelves; each part of the bracket is a block of the rectangle; area = k · part. A part with minus is a crossed block cut from the end
function area(K) {
  const P = plan(K, 680, 400), X = {P}, cx = 340, top = 132, HT = 170;
  X.title = P.pill(cx, 30, '', '#e0a46a', null, 32);
  const g = P.g(); X.g = g;
  // parts: [{t: 'a', w: 240, col}, {t: '2', w: 90, minus}], k: the multiplier on the left; ins: what is written inside each part once found
  X.draw = (k, parts, ins) => {
    while (g.firstChild) g.removeChild(g.firstChild);
    const W = parts.filter(p => !p.minus).reduce((a, p) => a + p.w, 0), x0 = cx - W / 2 + 20;
    P.el('line', {x1: x0 - 26, y1: top, x2: x0 - 26, y2: top + HT, stroke: '#c9d3df', 'stroke-width': 4}, g);
    P.pill(x0 - 58, top + HT / 2, String(k), '#d77bff', g, 30);
    let x = x0;
    parts.forEach((p, j) => {
      if (p.minus) { // cut from the end of the block before: dark, crossed
        const xm = x - p.w;
        P.el('rect', {x: xm, y: top, width: p.w, height: HT, fill: '#5d3a2a', stroke: '#ff6b6b', 'stroke-width': 3}, g);
        P.el('path', {d: `M${xm + 6} ${top + 6} L${xm + p.w - 6} ${top + HT - 6} M${xm + p.w - 6} ${top + 6} L${xm + 6} ${top + HT - 6}`, stroke: '#ff6b6b', 'stroke-width': 3}, g);
        P.pill(xm + p.w / 2, top + HT + 34, '−' + p.t, '#ff6b6b', g, 24);
        if (ins && ins[j]) P.pill(xm + p.w / 2, top + HT / 2, ins[j], '#ff6b6b', g, 24);
        return;
      }
      P.el('rect', {x, y: top, width: p.w, height: HT, fill: p.col || '#ff9a3d', stroke: '#2a1a10', 'stroke-width': 3}, g);
      P.pill(x + p.w / 2, top - 30 + (j ? 0 : 0), p.t, '#c9d3df', g, 24);
      if (ins && ins[j]) P.pill(x + (p.minusNext ? (p.w - parts[j + 1].w) / 2 : p.w / 2), top + HT / 2, ins[j], '#5be37f', g, 26);
      x += p.w;
    });
  };
  return X;
}
const V = (t, c) => `<span class="v" style="--c:${c}">${t}</span>`, VK = t => V(t, '#e0a8ff'), VA = t => V(t, '#ff9a3d'), VB = t => V(t, '#ffc531'), VM = t => V(t, '#ff8a8a');
T[459] = Object.assign({}, M10, {
  cond: 'Розкрийте дужки: 1) 4(a + 2); 2) 3(m − 5); 3) (p − q) · 9; 4) 12(a + b); 5) 5(2m − 1); 6) (3c + 5d) · 14.',
  steps: ['Розбираємось', 'Сума', 'Різниця', 'Складніші'],
  build(K) {
    const X = area(K), Y = '#ffc531';
    // [title, k, parts, inside when found] for each item; stages: 0 choice, then one per item
    X.IT = [
      ['4(a + 2)', 4, [{t: 'a', w: 260}, {t: '2', w: 100, col: Y}], ['4a', '8'], '4a + 8'],
      ['4(a + 2)', 4, [{t: 'a', w: 260}, {t: '2', w: 100, col: Y}], ['4a', '8'], '4a + 8'],
      ['12(a + b)', 12, [{t: 'a', w: 220}, {t: 'b', w: 160, col: Y}], ['12a', '12b'], '12a + 12b'],
      ['3(m − 5)', 3, [{t: 'm', w: 380, minusNext: true}, {t: '5', w: 110, minus: true}], ['3m', '−15'], '3m − 15'],
      ['(p − q) · 9', 9, [{t: 'p', w: 380, minusNext: true}, {t: 'q', w: 130, minus: true}], ['9p', '−9q'], '9p − 9q'],
      ['5(2m − 1)', 5, [{t: '2m', w: 380, minusNext: true}, {t: '1', w: 80, minus: true}], ['10m', '−5'], '10m − 5'],
      ['(3c + 5d) · 14', 14, [{t: '3c', w: 200}, {t: '5d', w: 200, col: Y}], ['42c', '70d'], '42c + 70d']];
    X.scene = (i, done) => { const it = X.IT[Math.min(i, 6)]; X.title.set(it[0] + (done ? ' = ' + it[4] : '')); X.draw(it[1], it[2], done ? it[3] : null); };
    return X;
  },
  state(K, X, i) { X.scene(i, i >= 7); K.formula(F('k(a + b) = ka + kb', 'k(a − b) = ka − kb')); },
  flow: [
    {step: 1, kind: 'choice', say: `Привіт! Тут ${VK('4')} полиці, на кожній ${VA('a')} контейнерів і ще ${VB('2')}. Скільки всього? Як розкрити 4(a + 2)?`, opts: [
      {t: '4a + 8 - множимо на 4 і a, і 2.', ok: true},
      {t: '4a + 2 - множимо лише a.', h: 'На кожній з 4 полиць є і a, і ще 2. Тож 2 теж множимо на 4: 4 · 2 = 8.'},
      {t: '6a - додаємо 4 і 2.', h: 'a і 2 - різні речі: a - контейнери, 2 - число. Множимо 4 на кожну частину: 4a + 8.'}],
      ok(K, X) { X.scene(0, true); }},
    {step: 2, kind: 'input', say: `Помнож ${VK('4')} на кожну частину дужки: на ${VA('a')} і на ${VB('2')}.`, enter(K, X) { T[459].state(K, X, 1); }, okDelay: 800,
      fields: [{pre: '4 {·} a =', post: 'a', want: 4, hint: '4 полиці по a - це 4a.', signHints: {'+': '4 полиці по a - множимо.', '−': '4 полиці по a - множимо.', ':': '4 полиці по a - множимо.'}}, {pre: '4 {·} 2 =', want: 8, hints: {6: 'Ти додав. 4 полиці по 2 - множимо.', 2: 'Ти відняв. 4 полиці по 2 - множимо.'}, hint: '4 · 2 = ?'}],
      ok(K, X) { X.scene(1, true); }},
    {step: 2, kind: 'input', say: `12(a + b): помнож ${VK('12')} і на ${VA('a')}, і на ${VB('b')}.`, enter(K, X) { T[459].state(K, X, 2); }, okDelay: 800,
      fields: [{pre: '12 {·} a =', post: 'a', want: 12, hint: '12 полиць по a - це 12a.', signHints: {'+': 'Множимо 12 на a.', '−': 'Множимо 12 на a.', ':': 'Множимо 12 на a.'}}, {pre: '12 {·} b =', post: 'b', want: 12, hint: '12 полиць по b - це 12b.', signHints: {'+': 'Множимо 12 на b.', '−': 'Множимо 12 на b.', ':': 'Множимо 12 на b.'}}],
      ok(K, X) { X.scene(2, true); }},
    {step: 3, kind: 'input', say: `3(m − 5): на кожній з ${VK('3')} полиць ${VA('m')}, але ${VM('5')} забрали. Помнож 3 на обидві частини.`, enter(K, X) { T[459].state(K, X, 3); }, okDelay: 800,
      fields: [{pre: '3 {·} m =', post: 'm', want: 3, hint: '3 полиці по m - це 3m.', signHints: {'+': 'Множимо 3 на m.', '−': 'Множимо 3 на m.', ':': 'Множимо 3 на m.'}}, {pre: '3 {·} 5 =', want: 15, hints: {8: 'Ти додав. З кожної з 3 полиць забрали по 5 - множимо.', 2: 'Ти відняв. З кожної з 3 полиць забрали по 5 - множимо.'}, hint: '3 · 5 = ?'}],
      ok(K, X) { X.scene(3, true); }},
    {step: 3, kind: 'input', say: `(p − q) · 9: дужка може стояти й першою. Помнож ${VK('9')} на ${VA('p')} і на ${VM('q')}.`, enter(K, X) { T[459].state(K, X, 4); }, okDelay: 800,
      fields: [{pre: '9 {·} p =', post: 'p', want: 9, hint: '9 полиць по p - це 9p.', signHints: {'+': 'Множимо 9 на p.', '−': 'Множимо 9 на p.', ':': 'Множимо 9 на p.'}}, {pre: '9 {·} q =', post: 'q', want: 9, hint: '9 полиць по q - це 9q.', signHints: {'+': 'Множимо 9 на q.', '−': 'Множимо 9 на q.', ':': 'Множимо 9 на q.'}}],
      ok(K, X) { X.scene(4, true); }},
    {step: 4, kind: 'input', say: `5(2m − 1): на кожній з ${VK('5')} полиць ${VA('2m')}, а ${VM('1')} забрали. 5 · 2m = 10m.`, enter(K, X) { T[459].state(K, X, 5); }, okDelay: 800,
      fields: [{pre: '5 {·} 2m =', post: 'm', want: 10, signHints: {'+': '5 полиць по 2m - множимо.', '−': '5 полиць по 2m - множимо.', ':': '5 полиць по 2m - множимо.'}, hints: {7: 'Ти додав 5 + 2. 5 полиць по 2m - множимо: 5 · 2 = 10.', 2: '5 · 2m - це не 2m. 5 полиць по 2m: 5 · 2 = 10.'}, hint: '5 · 2 = 10, тож 5 · 2m = 10m.'}, {pre: '5 {·} 1 =', want: 5, hints: {6: 'Ти додав. 5 полиць по 1 - множимо.', 4: 'Ти відняв. 5 полиць по 1 - множимо.'}, hint: '5 · 1 = ?'}],
      ok(K, X) { X.scene(5, true); }},
    {step: 4, kind: 'input', say: `(3c + 5d) · 14: помнож ${VK('14')} на ${VA('3c')} і на ${VB('5d')}.`, enter(K, X) { T[459].state(K, X, 6); }, okDelay: 800,
      fields: [{pre: '14 {·} 3c =', post: 'c', want: 42, signHints: {'+': 'Множимо 14 на 3c.', '−': 'Множимо 14 на 3c.', ':': 'Множимо 14 на 3c.'}, hints: {17: 'Ти додав. 14 · 3 = 42.'}, hint: '14 · 3 = 42, тож 14 · 3c = 42c.'}, {pre: '14 {·} 5d =', post: 'd', want: 70, signHints: {'+': 'Множимо 14 на 5d.', '−': 'Множимо 14 на 5d.', ':': 'Множимо 14 на 5d.'}, hints: {19: 'Ти додав. 14 · 5 = 70.'}, hint: '14 · 5 = 70.'}],
      ok(K, X) { X.scene(6, true); }}
  ],
  done: 'Дужки розкрито: на кожну частину множимо!',
  solution: '1) 4(a + 2) = <b>4a + 8</b>.<br>2) 3(m − 5) = <b>3m − 15</b>.<br>3) (p − q) · 9 = <b>9p − 9q</b>.<br>4) 12(a + b) = <b>12a + 12b</b>.<br>5) 5(2m − 1) = <b>10m − 5</b>.<br>6) (3c + 5d) · 14 = <b>42c + 70d</b>.',
  recap: {1: 'Число перед дужкою множимо на кожну частину.', 2: '4(a + 2) = <b>4a + 8</b>, 12(a + b) = <b>12a + 12b</b>', 3: '3(m − 5) = <b>3m − 15</b>, (p − q) · 9 = <b>9p − 9q</b>', 4: '5(2m − 1) = <b>10m − 5</b>, (3c + 5d) · 14 = <b>42c + 70d</b>'},
  ex: [
    {t: '4 полиці, на кожній a і ще 2. Разом: 4 · a + 4 · 2 = 4a + 8.', show(K, X) { T[459].state(K, X, 1); X.scene(1, true); }},
    {t: 'Мінус у дужці: з кожної полиці забрали по 5. 3(m − 5) = 3m − 15.', show(K, X) { T[459].state(K, X, 3); X.scene(3, true); }},
    {t: 'Дужка може стояти першою: (p − q) · 9 = 9p − 9q.', show(K, X) { T[459].state(K, X, 4); X.scene(4, true); }},
    {t: '5 · 2m = 10m, бо 5 полиць по 2m: 5(2m − 1) = 10m − 5.', show(K, X) { T[459].state(K, X, 5); X.scene(5, true); }}
  ]
});

// ---------------- 471: named quantities times a number: each part separately, then the extra small units go up into big ones ----------------
function units(K) {
  const P = plan(K, 680, 490), X = {P}, cx = 340, L = 170, R = 510;
  X.title = P.pill(cx, 28, '', '#e0a46a', null, 32);
  const g = P.g(); X.g = g;
  const cell = (x, y, t, col, fs = 30) => P.pill(x, y, t, col, g, fs);
  // ph: 'see' given; 'mul' products; 'carry' carried and total; 'carry2' a second carry (minutes into hours)
  X.draw = (d, ph) => {
    while (g.firstChild) g.removeChild(g.firstChild);
    X.title.set(`${d.a} ${d.bigT || d.big} ${d.b} ${d.small} · ${d.n}`);
    P.el('line', {x1: cx, y1: 75, x2: cx, y2: 285, stroke: 'rgba(201,211,223,.5)', 'stroke-width': 3, 'stroke-dasharray': '6 6'}, g);
    P.text(L, 92, d.big, {'font-size': 28, style: 'fill:#ffc531'}, g); P.text(R, 92, d.small, {'font-size': 28, style: 'fill:#38d6ff'}, g);
    cell(L, 145, String(d.a), '#ffc531'); cell(R, 145, String(d.b), '#38d6ff');
    P.text(cx, 200, '· ' + d.n, {'font-size': 30, style: 'fill:#d77bff'}, g);
    if (ph === 'see') return;
    cell(L, 255, String(d.A), '#ffc531'); cell(R, 255, String(d.B), '#38d6ff');
    if (ph === 'mul') return;
    // the carry: the small units that make whole big units move left
    P.el('path', {d: `M${R - 60} 300 C ${R - 120} 330, ${L + 120} 330, ${L + 60} 304`, stroke: '#5be37f', 'stroke-width': 4, fill: 'none'}, g);
    P.el('path', {d: `M${L + 60} 304 l 18 -2 M${L + 60} 304 l 8 14`, stroke: '#5be37f', 'stroke-width': 4, fill: 'none'}, g);
    P.text(cx, 352, `${d.B} ${d.small} = ${d.c} ${d.big} ${d.r} ${d.small}`, {'font-size': 22, style: 'fill:#5be37f'}, g);
    cell(L, 410, `${d.A} + ${d.c} = ${d.A + d.c}`, '#5be37f', 26); cell(R, 410, String(d.r), '#5be37f', 26);
    if (ph === 'carry2') P.pill(cx, 468, d.c2, '#5be37f', g, 26);
  };
  return X;
}
T[471] = Object.assign({}, M10, {
  cond: 'Виконайте множення: 1) 8 ц 26 кг · 27; 2) 14 грн 80 коп. · 40; 3) 6 т 45 кг · 82; 4) 5 м 8 см · 42; 5) 7 хв 5 с · 24; 6) 4 доби 6 год · 12.',
  steps: ['Розбираємось', 'ц і грн', 'т і м', 'Час'],
  build(K) {
    const X = units(K);
    X.D = [
      {a: 8, big: 'ц', b: 26, small: 'кг', n: 27, A: 216, B: 702, c: 7, r: 2, rel: '1 ц = 100 кг', ans: '223 ц 2 кг'},
      {a: 14, big: 'грн', b: 80, small: 'коп.', n: 40, A: 560, B: 3200, c: 32, r: 0, rel: '1 грн = 100 коп.', ans: '592 грн'},
      {a: 6, big: 'т', b: 45, small: 'кг', n: 82, A: 492, B: 3690, c: 3, r: 690, rel: '1 т = 1000 кг', ans: '495 т 690 кг'},
      {a: 5, big: 'м', b: 8, small: 'см', n: 42, A: 210, B: 336, c: 3, r: 36, rel: '1 м = 100 см', ans: '213 м 36 см'},
      {a: 7, big: 'хв', b: 5, small: 'с', n: 24, A: 168, B: 120, c: 2, r: 0, rel: '1 хв = 60 с, 1 год = 60 хв', ans: '2 год 50 хв', c2: '170 хв = 2 год 50 хв'},
      {a: 4, big: 'діб', bigT: 'доби', b: 6, small: 'год', n: 12, A: 48, B: 72, c: 3, r: 0, rel: '1 доба = 24 год', ans: '51 доба'}];
    // [item, phase] at the start of each stage
    X.ST = [[0, 'see'], [0, 'see'], [0, 'mul'], [1, 'see'], [1, 'mul'], [2, 'see'], [2, 'mul'], [3, 'see'], [3, 'mul'], [4, 'see'], [4, 'mul'], [4, 'carry'], [5, 'see'], [5, 'mul']];
    return X;
  },
  state(K, X, i) { const [k, ph] = i >= X.ST.length ? [5, 'carry'] : X.ST[i], d = X.D[k]; X.draw(d, ph); K.formula(F(d.rel)); },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Треба 27 разів по 8 ц 26 кг. Як це помножити?', opts: [
      {t: 'Помножити окремо центнери і кілограми на 27, а зайві кілограми перевести в центнери.', ok: true},
      {t: 'Помножити лише 8 ц на 27.', h: 'Кілограми теж множимо: кожна з 27 порцій має і 8 ц, і 26 кг.'},
      {t: 'Записати 826 · 27 центнерів.', h: '8 ц 26 кг - це не 826 ц. Множимо центнери і кілограми окремо.'}]},
    ...[0, 1, 2, 3, 4, 5].flatMap(k => {
      const st = [2, 2, 3, 3, 4, 4][k], base = [1, 3, 5, 7, 9, 12][k], d = () => T[471].build && null;
      const D = [
        {a: 8, big: 'ц', b: 26, small: 'кг', n: 27, A: 216, B: 702, c: 7, r: 2, per: 100},
        {a: 14, big: 'грн', b: 80, small: 'коп.', n: 40, A: 560, B: 3200, c: 32, r: 0, per: 100},
        {a: 6, big: 'т', b: 45, small: 'кг', n: 82, A: 492, B: 3690, c: 3, r: 690, per: 1000},
        {a: 5, big: 'м', b: 8, small: 'см', n: 42, A: 210, B: 336, c: 3, r: 36, per: 100},
        {a: 7, big: 'хв', b: 5, small: 'с', n: 24, A: 168, B: 120, c: 2, r: 0, per: 60},
        {a: 4, big: 'діб', b: 6, small: 'год', n: 12, A: 48, B: 72, c: 3, r: 0, per: 24}][k];
      const one = {'діб': 'доба'}[D.big] || D.big;
      const mul = (x, u) => ({pre: `${x} {·} ${D.n} =`, post: u, want: x * D.n, hints: {[x + D.n]: `Ти додав. Кожну частину множимо на ${D.n}.`, [Math.abs(x - D.n)]: `Ти відняв. Кожну частину множимо на ${D.n}.`}, hint: `${x} · ${D.n} = ?`});
      const out = [
        {step: st, kind: 'input', say: k ? `${k + 1}) ${D.a} ${k === 5 ? 'доби' : D.big} ${D.b} ${D.small} · ${D.n}. Помнож кожну частину на ${D.n}.` : 'Помнож окремо центнери і кілограми на 27.', enter(K, X) { T[471].state(K, X, base); }, okDelay: 800,
          fields: [mul(D.a, D.big), mul(D.b, D.small)], ok(K, X) { X.draw(X.D[k], 'mul'); }},
        {step: st, kind: 'input', say: `1 ${one} = ${D.per} ${D.small}: скільки цілих ${D.big} у ${D.B} ${D.small} і скільки ${D.small} залишиться?`, enter(K, X) { T[471].state(K, X, base + 1); }, okDelay: 1200,
          fields: [{pre: `${D.B} ${D.small} =`, post: D.big, want: D.c, hint: `Скільки разів по ${D.per} вміщується в ${D.B}?`}, {pre: 'і ще', post: D.small, want: D.r, hint: `${D.B} − ${D.c} · ${D.per} = ?`}],
          ok(K, X) { X.draw(X.D[k], 'carry'); }}];
      if (k === 4) out.push({step: 4, kind: 'input', say: 'Вийшло 170 хв. А в 1 год - 60 хв. Скільки це годин і хвилин?', enter(K, X) { T[471].state(K, X, 11); }, okDelay: 1200,
        fields: [{pre: '170 хв =', post: 'год', want: 2, hint: '60 · 2 = 120, а 60 · 3 = 180 - забагато.'}, {pre: 'і ще', post: 'хв', want: 50, hint: '170 − 120 = ?'}],
        ok(K, X) { X.draw(X.D[4], 'carry2'); }});
      return out;
    })
  ],
  done: 'Усі шість множень виконано!',
  solution: '1) 8 ц 26 кг · 27 = 216 ц 702 кг = <b>223 ц 2 кг</b>.<br>2) 14 грн 80 коп. · 40 = 560 грн 3200 коп. = <b>592 грн</b>.<br>3) 6 т 45 кг · 82 = 492 т 3690 кг = <b>495 т 690 кг</b>.<br>4) 5 м 8 см · 42 = 210 м 336 см = <b>213 м 36 см</b>.<br>5) 7 хв 5 с · 24 = 168 хв 120 с = 170 хв = <b>2 год 50 хв</b>.<br>6) 4 доби 6 год · 12 = 48 діб 72 год = <b>51 доба</b>.',
  recap: {1: 'Множимо кожну частину, зайві малі одиниці переводимо у великі.', 2: '<b>223 ц 2 кг</b>, <b>592 грн</b>', 3: '<b>495 т 690 кг</b>, <b>213 м 36 см</b>', 4: '<b>2 год 50 хв</b>, <b>51 доба</b>'},
  ex: [
    {t: 'Множимо окремо: 8 ц · 27 = 216 ц, 26 кг · 27 = 702 кг.', show(K, X) { X.draw(X.D[0], 'mul'); K.formula(F(X.D[0].rel)); }},
    {t: '702 кг - це 7 ц і ще 2 кг. Переносимо 7 ц: 216 + 7 = 223 ц. Відповідь: 223 ц 2 кг.', show(K, X) { X.draw(X.D[0], 'carry'); K.formula(F(X.D[0].rel)); }},
    {t: 'У годині 60 хв, а не 100: 170 хв = 2 год 50 хв.', show(K, X) { X.draw(X.D[4], 'carry2'); K.formula(F(X.D[4].rel)); }},
    {t: 'У добі 24 год: 72 год = 3 доби. 48 + 3 = 51 доба.', show(K, X) { X.draw(X.D[5], 'carry'); K.formula(F(X.D[5].rel)); }}
  ]
});

// ---------------- 495, 496, 501, 515: word problems: a table of what was and what is now, the ? cell is what we look for ----------------
function table(K) {
  const P = plan(K, 680, 400), X = {P}, g = P.g();
  X.title = {set() {}};
  // cols: headers; rows: [label, cells...]; a cell is text, '?' (looked for, purple) or {t, ok} (found, green) or {t, same} (equal to the row above)
  X.set = (cols, rows, notes) => {
    while (g.firstChild) g.removeChild(g.firstChild);
    const n = cols.length, cw = n > 2 ? 170 : 220, x0 = 340 - (n * cw) / 2 + 55;
    cols.forEach((c, j) => P.text(x0 + j * cw + cw / 2, 40, c, {'font-size': 24, style: 'fill:#c9d3df'}, g));
    rows.forEach((r, i) => {
      const y = 110 + i * 85;
      P.pill(x0 - 70, y, r[0], '#e0a46a', g, 22);
      r.slice(1).forEach((c, j) => {
        const x = x0 + j * cw + cw / 2;
        if (c === '?') P.pill(x, y, '?', '#d77bff', g, 30);
        else if (c && c.same) { P.pill(x, y, c.t, '#8fd3ff', g, 24); P.el('path', {d: `M${x} ${y - 52} L${x} ${y - 30}`, stroke: '#8fd3ff', 'stroke-width': 3, 'stroke-dasharray': '4 4'}, g); }
        else if (c && c.ok) P.pill(x, y, c.t, '#5be37f', g, 28);
        else if (c) P.pill(x, y, c, '#c9d3df', g, 28);
      });
    });
    (notes || []).forEach((t, k) => P.pill(340, 110 + rows.length * 85 + k * 62, t, '#5be37f', g, 26));
  };
  return X;
}
const M11 = {mod: 11, modName: 'Реактор', plan: true, bg: 'bg-m11.webp'};
// a word problem: D = {cols, rows by stage, notes by stage, flow, ...}
function wordTask(n, o) {
  T[n] = Object.assign({}, M11, o, {
    build(K) { const X = table(K); return X; },
    state(K, X, i) { const k = Math.min(i, o.ST.length - 1); X.set(o.cols, o.ST[k][0], o.ST[k][1]); K.formula(F(o.rule)); }
  });
  T[n].flow = o.flow.map((st, i) => Object.assign({enter(K, X) { T[n].state(K, X, i); }}, st));
}
wordTask(495, {
  cond: 'Вершниця долає відстань між двома селищами за 5 год, якщо рухається зі швидкістю 12 км/год. З якою швидкістю вона має рухатися, щоб подолати цю відстань за 4 год?',
  steps: ['Розбираємось', 'Відстань', 'Швидкість', 'Перевірка'], rule: 's = v · t',
  planCards: [{t: 'Знайти відстань між селищами', s: 'Відстань'}, {t: 'Знайти швидкість, щоб проїхати її за 4 год', s: 'Швидкість'}, {t: 'Перевірити: швидкість · 4 год', s: 'Перевірка'}],
  planExtra: {t: 'Знайти, на скільки годин менше', h: 'Різниця 5 − 4 = 1 год не допоможе: треба знати всю відстань між селищами.'},
  cols: ['Швидкість', 'Час', 'Відстань'],
  ST: [
    [[['Було', '12 км/год', '5 год', '?'], ['Треба', '?', '4 год', {t: 'та сама', same: true}]]],
    [[['Було', '12 км/год', '5 год', '?'], ['Треба', '?', '4 год', {t: 'та сама', same: true}]]],
    [[['Було', '12 км/год', '5 год', {t: '60 км', ok: true}], ['Треба', '?', '4 год', {t: '60 км', same: true}]]],
    [[['Було', '12 км/год', '5 год', {t: '60 км', ok: true}], ['Треба', {t: '15 км/год', ok: true}, '4 год', {t: '60 км', same: true}]]]],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Вершниця їде між тими самими селищами двічі. Що в обох поїздках однакове?', opts: [
      {t: 'Відстань між селищами.', ok: true},
      {t: 'Час у дорозі.', h: 'Час різний: спершу 5 год, а треба 4 год. Однакова відстань - селища ті самі.'},
      {t: 'Швидкість.', h: 'Щоб доїхати швидше, треба їхати швидше. Однакова відстань - селища ті самі.'}]},
    {step: 2, kind: 'input', big: true, say: '5 год по 12 км щогодини. Яка відстань між селищами?', okDelay: 700,
      fields: [{pre: 's = 12 {·} 5 =', post: 'км', want: 60, hints: {17: 'Ти додав. 5 год по 12 км - множимо.', 7: 'Ти відняв. 5 год по 12 км - множимо.'}, hint: '12 · 5 = ?'}]},
    {step: 3, kind: 'input', big: true, say: 'Ті самі 60 км треба проїхати за 4 год. Скільки кілометрів щогодини?', okDelay: 700,
      fields: [{pre: 'v = 60 {:} 4 =', post: 'км/год', want: 15, hints: {64: 'Ти додав. 60 км ділимо на 4 рівні години.', 56: 'Ти відняв. 60 км ділимо на 4 рівні години.', 240: 'Ти помножив. 60 км ділимо на 4 рівні години.'}, hint: '4 · 15 = 60.'}]},
    {step: 4, kind: 'input', big: true, say: 'Перевір: 4 год по 15 км - чи вийде 60 км?', okHint: 'Так! Треба їхати 15 км/год.',
      fields: [{pre: '15 {·} 4 =', post: 'км', want: 60, hints: {19: 'Ти додав. 4 год по 15 км - множимо.'}, hint: '15 · 4 = ?'}]}],
  done: 'Вершниця має їхати зі швидкістю 15 км/год.',
  solution: '1) 12 · 5 = 60 (км) - відстань між селищами.<br>2) 60 : 4 = 15 (км/год).<br><b>Відповідь: 15 км/год.</b>',
  recap: {1: 'Однакова відстань між селищами.', 2: 's = 12 · 5 = <b>60 км</b>', 3: 'v = 60 : 4 = <b>15 км/год</b>', 4: '15 · 4 = 60 км'},
  ex: [
    {t: 'Селища ті самі, тож відстань однакова.', show(K, X) { T[495].state(K, X, 0); }},
    {t: 'Відстань: 12 км/год · 5 год = 60 км.', show(K, X) { T[495].state(K, X, 2); }},
    {t: 'За 4 год ті самі 60 км: 60 : 4 = 15 км/год.', show(K, X) { T[495].state(K, X, 3); }}]
});
wordTask(496, {
  cond: 'Купили 8 кг печива за ціною 72 грн за кілограм. Скільки кілограмів печива за ціною 96 грн за кілограм можна купити за ці самі гроші?',
  steps: ['Розбираємось', 'Гроші', 'Печиво', 'Перевірка'], rule: 'Вартість = ціна · кількість',
  planCards: [{t: 'Знайти, скільки грошей заплатили', s: 'Гроші'}, {t: 'Знайти, скільки кілограмів дорожчого печива можна купити', s: 'Печиво'}, {t: 'Перевірити: ціна · кількість', s: 'Перевірка'}],
  planExtra: {t: 'Знайти, на скільки дорожче нове печиво', h: 'Різниця в ціні не допоможе: треба знати, скільки всього грошей.'},
  cols: ['Ціна', 'Кількість', 'Вартість'],
  ST: [
    [[['Було', '72 грн', '8 кг', '?'], ['Стало', '96 грн', '?', {t: 'ті самі', same: true}]]],
    [[['Було', '72 грн', '8 кг', '?'], ['Стало', '96 грн', '?', {t: 'ті самі', same: true}]]],
    [[['Було', '72 грн', '8 кг', {t: '576 грн', ok: true}], ['Стало', '96 грн', '?', {t: '576 грн', same: true}]]],
    [[['Було', '72 грн', '8 кг', {t: '576 грн', ok: true}], ['Стало', '96 грн', {t: '6 кг', ok: true}, {t: '576 грн', same: true}]]]],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Купують печиво двічі. Що однакове в обох покупках?', opts: [
      {t: 'Гроші, які заплатили.', ok: true},
      {t: 'Ціна печива.', h: 'Ціна різна: 72 грн і 96 грн. Однакові гроші - «за ці самі гроші».'},
      {t: 'Кількість печива.', h: 'Кількість якраз треба знайти. Однакові гроші - «за ці самі гроші».'}]},
    {step: 2, kind: 'input', big: true, say: '8 кг по 72 грн. Скільки грошей заплатили?', okDelay: 700,
      fields: [{pre: '72 {·} 8 =', post: 'грн', want: 576, hints: {80: 'Ти додав. 8 кг по 72 грн - множимо.', 64: 'Ти відняв. 8 кг по 72 грн - множимо.', 9: 'Ти поділив. 8 кг по 72 грн - множимо.'}, hint: '70 · 8 = 560, і ще 2 · 8.'}]},
    {step: 3, kind: 'input', big: true, say: 'За ті самі 576 грн купують печиво по 96 грн. Скільки кілограмів?', okDelay: 700,
      fields: [{pre: '576 {:} 96 =', post: 'кг', want: 6, hints: {672: 'Ти додав. Скільки разів по 96 грн уміщується в 576 грн - ділимо.', 480: 'Ти відняв. Ділимо гроші на ціну.'}, hint: '96 · 6 = 576.'}]},
    {step: 4, kind: 'input', big: true, say: 'Перевір: 6 кг по 96 грн.', okHint: 'Так! 6 кг печива.',
      fields: [{pre: '96 {·} 6 =', post: 'грн', want: 576, hints: {102: 'Ти додав. 6 кг по 96 грн - множимо.'}, hint: '100 · 6 = 600, а 4 · 6 = 24 зайві.'}]}],
  done: 'За ці гроші можна купити 6 кг печива.',
  solution: '1) 72 · 8 = 576 (грн) - заплатили.<br>2) 576 : 96 = 6 (кг).<br><b>Відповідь: 6 кг.</b>',
  recap: {1: 'Гроші однакові.', 2: '72 · 8 = <b>576 грн</b>', 3: '576 : 96 = <b>6 кг</b>', 4: '96 · 6 = 576 грн'},
  ex: [
    {t: 'Гроші ті самі - «за ці самі гроші».', show(K, X) { T[496].state(K, X, 0); }},
    {t: 'Заплатили: 72 · 8 = 576 грн.', show(K, X) { T[496].state(K, X, 2); }},
    {t: 'Дорожче печиво: 576 : 96 = 6 кг.', show(K, X) { T[496].state(K, X, 3); }}]
});
wordTask(501, {
  cond: 'Скільки кілограмів масла можна виготовити з 261 кг вершків, якщо з 9 кг вершків отримують 2 кг масла?',
  steps: ['Розбираємось', 'Порції', 'Масло', 'Перевірка'], rule: '9 кг вершків → 2 кг масла',
  planCards: [{t: 'Дізнатися, скільки разів по 9 кг у 261 кг вершків', s: 'Порції'}, {t: 'Знайти, скільки масла з усіх вершків', s: 'Масло'}, {t: 'Перевірити: порції · 9 кг', s: 'Перевірка'}],
  planExtra: {t: 'Відняти 9 кг від 261 кг', h: 'Віднімання скаже, скільки вершків лишиться після однієї порції. Треба знати, скільки всього порцій.'},
  cols: ['Вершки', 'Масло'],
  ST: [
    [[['Одна порція', '9 кг', '2 кг'], ['Усі вершки', '261 кг', '?']]],
    [[['Одна порція', '9 кг', '2 кг'], ['Усі вершки', '261 кг', '?']]],
    [[['Одна порція', '9 кг', '2 кг'], ['Усі вершки', '261 кг', '?']], ['29 порцій по 9 кг']],
    [[['Одна порція', '9 кг', '2 кг'], ['Усі вершки', '261 кг', {t: '58 кг', ok: true}]], ['29 порцій по 2 кг масла']]],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Що означає «з 9 кг вершків отримують 2 кг масла»?', opts: [
      {t: 'Кожні 9 кг вершків дають 2 кг масла.', ok: true},
      {t: 'З усіх вершків виходить 2 кг масла.', h: '2 кг масла - лише з 9 кг вершків. А вершків 261 кг, тож масла буде більше.'},
      {t: 'Масла на 7 кг менше, ніж вершків.', h: 'Тут не різниця, а порції: кожні 9 кг вершків дають 2 кг масла.'}]},
    {step: 2, kind: 'input', big: true, say: 'Скільки порцій по 9 кг у 261 кг вершків?', okDelay: 700,
      fields: [{pre: '261 {:} 9 =', post: 'порцій', want: 29, hints: {270: 'Ти додав. Скільки разів по 9 кг у 261 кг - ділимо.', 252: 'Ти відняв. Скільки разів по 9 кг у 261 кг - ділимо.', 2349: 'Ти помножив. Ділимо 261 на 9.'}, hint: '9 · 30 = 270 - забагато на 9.'}]},
    {step: 3, kind: 'input', big: true, say: 'Кожна з 29 порцій дає 2 кг масла. Скільки всього масла?', okDelay: 700,
      fields: [{pre: '29 {·} 2 =', post: 'кг', want: 58, hints: {31: 'Ти додав. 29 порцій по 2 кг - множимо.', 27: 'Ти відняв. 29 порцій по 2 кг - множимо.'}, hint: '29 · 2 = ?'}]},
    {step: 4, kind: 'input', big: true, say: 'Перевір: 29 порцій по 9 кг - чи вийде 261 кг?', okHint: 'Так! 58 кг масла.',
      fields: [{pre: '29 {·} 9 =', post: 'кг', want: 261, hints: {38: 'Ти додав. 29 порцій по 9 кг - множимо.'}, hint: '30 · 9 = 270, мінус 9.'}]}],
  done: 'З 261 кг вершків вийде 58 кг масла.',
  solution: '1) 261 : 9 = 29 (разів) - стільки порцій по 9 кг.<br>2) 2 · 29 = 58 (кг).<br><b>Відповідь: 58 кг.</b>',
  recap: {1: 'Кожні 9 кг вершків - 2 кг масла.', 2: '261 : 9 = <b>29 порцій</b>', 3: '29 · 2 = <b>58 кг</b>', 4: '29 · 9 = 261 кг'},
  ex: [
    {t: 'Кожні 9 кг вершків дають 2 кг масла.', show(K, X) { T[501].state(K, X, 0); }},
    {t: 'У 261 кг - 261 : 9 = 29 таких порцій.', show(K, X) { T[501].state(K, X, 2); }},
    {t: 'Кожна порція дає 2 кг: 29 · 2 = 58 кг масла.', show(K, X) { T[501].state(K, X, 3); }}]
});
wordTask(515, {
  cond: 'Для роботи 6 однакових двигунів протягом 8 год потрібно 672 л палива. На скільки годин роботи вистачить одному такому двигуну 98 л палива?',
  steps: ['Розбираємось', '1 двигун', '1 година', 'Відповідь'], rule: 'Двигуни однакові',
  planCards: [{t: 'Знайти, скільки палива треба одному двигуну на 8 год', s: '1 двигун'}, {t: 'Знайти, скільки палива один двигун витрачає за 1 год', s: '1 година'}, {t: 'Знайти, на скільки годин вистачить 98 л', s: 'Відповідь'}],
  planExtra: {t: 'Знайти, скільки палива на 6 двигунів за 1 год', h: 'Нам потрібен один двигун, а не шість. Спершу ділимо паливо на 6 двигунів.'},
  cols: ['Двигуни', 'Години', 'Паливо'],
  ST: [
    [[['Було', '6', '8 год', '672 л'], ['Треба', '1', '?', '98 л']]],
    [[['Було', '6', '8 год', '672 л'], ['Треба', '1', '?', '98 л']]],
    [[['Було', '6', '8 год', '672 л'], ['1 двигун', '1', '8 год', {t: '112 л', ok: true}], ['Треба', '1', '?', '98 л']]],
    [[['Було', '6', '8 год', '672 л'], ['1 двигун', '1', '8 год', {t: '112 л', ok: true}], ['За 1 год', '1', '1 год', {t: '14 л', ok: true}], ['Треба', '1', '?', '98 л']]],
    [[['Було', '6', '8 год', '672 л'], ['1 двигун', '1', '8 год', {t: '112 л', ok: true}], ['За 1 год', '1', '1 год', {t: '14 л', ok: true}], ['Треба', '1', {t: '7 год', ok: true}, '98 л']]]],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Двигуни однакові. Що треба знайти?', opts: [
      {t: 'На скільки годин одному двигуну вистачить 98 л.', ok: true},
      {t: 'Скільки палива треба 6 двигунам.', h: '6 двигунам на 8 год треба 672 л - це вже відомо. Питають про один двигун і 98 л.'},
      {t: 'Скільки двигунів працюватиме на 98 л.', h: 'Двигун один - так сказано в задачі. Шукаємо, скільки годин він працюватиме.'}]},
    {step: 2, kind: 'input', big: true, say: '672 л на 6 однакових двигунів за 8 год. Скільки палива одному двигуну на 8 год?', okDelay: 700,
      fields: [{pre: '672 {:} 6 =', post: 'л', want: 112, hints: {678: 'Ти додав. Паливо ділимо на 6 однакових двигунів.', 666: 'Ти відняв. Паливо ділимо на 6 однакових двигунів.', 4032: 'Ти помножив. Паливо ділимо на 6 однакових двигунів.'}, hint: '6 · 100 = 600, залишається 72. А 72 : 6 = ?'}]},
    {step: 3, kind: 'input', big: true, say: 'Один двигун за 8 год витрачає 112 л. А за 1 год?', okDelay: 700,
      fields: [{pre: '112 {:} 8 =', post: 'л', want: 14, hints: {120: 'Ти додав. 112 л ділимо на 8 рівних годин.', 104: 'Ти відняв. 112 л ділимо на 8 рівних годин.', 896: 'Ти помножив. 112 л ділимо на 8 рівних годин.'}, hint: '8 · 14 = 112.'}]},
    {step: 4, kind: 'input', big: true, say: 'Щогодини 14 л. На скільки годин вистачить 98 л?', okHint: 'Так! На 7 годин.',
      fields: [{pre: '98 {:} 14 =', post: 'год', want: 7, hints: {112: 'Ти додав. Скільки разів по 14 л у 98 л - ділимо.', 84: 'Ти відняв. Скільки разів по 14 л у 98 л - ділимо.'}, hint: '14 · 7 = 98.'}]}],
  done: 'Одному двигуну 98 л вистачить на 7 год.',
  solution: '1) 672 : 6 = 112 (л) - одному двигуну на 8 год.<br>2) 112 : 8 = 14 (л) - одному двигуну за 1 год.<br>3) 98 : 14 = 7 (год).<br><b>Відповідь: 7 год.</b>',
  recap: {1: 'Шукаємо години для одного двигуна і 98 л.', 2: '672 : 6 = <b>112 л</b>', 3: '112 : 8 = <b>14 л</b> за годину', 4: '98 : 14 = <b>7 год</b>'},
  ex: [
    {t: '6 однакових двигунів за 8 год - 672 л.', show(K, X) { T[515].state(K, X, 0); }},
    {t: 'Одному двигуну: 672 : 6 = 112 л на 8 год.', show(K, X) { T[515].state(K, X, 2); }},
    {t: 'За 1 год: 112 : 8 = 14 л.', show(K, X) { T[515].state(K, X, 3); }},
    {t: '98 л по 14 л щогодини: 98 : 14 = 7 год.', show(K, X) { T[515].state(K, X, 4); }}]
});

const ROOMS = {1: [634], 2: [633], 3: [643, 644], 4: [645], 5: [629, 630, 635], 7: [662, 667, 669, 674, 678], 8: [685]};
for (const [m, list] of Object.entries(ROOMS)) for (const n of list) if (T[n]) {
  T[n].bg = T[n].bg || `bg-m${m}.webp`;
  T[n].bgFit = {w: 2048, h: 1152, cx: .5, cy: .777, r: .25};
}
// ---------------- module 9: unknown addend, minuend, subtrahend on a part-whole bar ----------------
// the top bar is everything together, the bars under it are its parts. An unknown part = whole − the known part; an unknown whole = the sum of the parts.
// a part in a bracket can be covered by a lid «?», as in 522, and found first
const M9 = {mod: 9, modName: 'Енергоблок', plan: true, bg: 'bg-m9.webp'};
function wholeBar(K) {
  const P = plan(K, 680, 380), X = {P}, x0 = 60, W = 560, ORG = '#ff9a3d', LID = '#d77bff', KN = '#5cc0f5';
  P.el('rect', {x: 0, y: 0, width: 680, height: 318, fill: 'none'}); // a fixed frame, so nothing jumps between stages
  X.title = P.pill(340, 36, '', '#d77bff', null, 34);
  const g = P.g();
  const lab = (y, t) => P.text(x0 + 14, y, t, {'font-size': 20, 'text-anchor': 'start', style: 'fill:#9fb0cc'}, g);
  // s: {t, k: 'unk' | 'lid' | 'num'}; an unknown is orange like the containers x, a covered bracket is the purple lid
  const seg = (x, y, w, s) => {
    const col = s.k === 'unk' ? ORG : s.k === 'lid' ? LID : KN;
    P.el('rect', {x: x + 2, y, width: w - 4, height: 66, rx: 12, fill: col, stroke: '#0a1020', 'stroke-width': 3}, g);
    P.text(x + w / 2, y + 34, s.t, {'font-size': s.t.length > 9 ? 25 : 30, style: 'fill:#13203a'}, g);
  };
  // whole: {t, k}; parts: [{t, k, v}] where v is the real size, so the bar lengths are honest
  X.draw = (whole, parts) => {
    while (g.firstChild) g.removeChild(g.firstChild);
    if (!whole) return;
    lab(98, 'Усе разом'); seg(x0, 112, W, whole);
    lab(222, 'Частини');
    const sum = parts.reduce((a, p) => a + p.v, 0), MIN = 170;
    let ws = parts.map(p => W * p.v / sum); const lo = ws.map(w => w < MIN); // keep each part wide enough for its text
    if (lo.some(Boolean)) { const fix = lo.filter(Boolean).length * MIN, rest = ws.filter((w, i) => !lo[i]).reduce((a, w) => a + w, 0); ws = ws.map((w, i) => lo[i] ? MIN : w * (W - fix) / rest); }
    let x = x0; parts.forEach((p, i) => { seg(x, 236, ws[i], p); x += ws[i]; });
    for (const xx of [x0, x0 + W]) P.el('line', {x1: xx, y1: 182, x2: xx, y2: 234, stroke: '#c9d3df', 'stroke-width': 3, 'stroke-dasharray': '6 6'}, g);
  };
  return X;
}
// SC[i] = [whole, parts] for each stage; NB = notebook records as in 493
function barTask(n, o) {
  T[n] = Object.assign({}, M9, o, {
    build(K) { return wholeBar(K); },
    // a null scene: the child is still composing the equation, so the board shows nothing that would give it away
    state(K, X, i) { const s = o.SC[Math.min(i, o.SC.length - 1)]; notebook(K, X, i, o.NB, o.flow.length); if (s) X.draw(s[0], s[1]); else { X.draw(null); X.title.set('Склади рівняння'); } }
  });
  T[n].flow = o.flow.map((st, i) => Object.assign({enter(K, X) { T[n].state(K, X, i); }}, st));
}
const U = t => ({t, k: 'unk'}), N = (t, v) => ({t, k: 'num', v}), Lid = t => ({t, k: 'lid'});
const UV = (t, v) => ({t, k: 'unk', v}), LV = (t, v) => ({t, k: 'lid', v});

barTask(293, {
  cond: 'Розв\'яжіть рівняння: 1) 238 + y = 416; 2) a + 157 = 324; 3) 895 − a = 513; 4) m − 2092 = 1067.',
  steps: ['Розбираємось', 'Доданок', 'Від\'ємник', 'Зменшуване'],
  SC: [
    [N('416'), [N('238', 238), UV('y', 178)]],
    [N('416'), [N('238', 238), UV('y', 178)]],
    [N('416'), [N('238', 238), UV('y = 178', 178)]],
    [N('324'), [UV('a', 167), N('157', 157)]],
    [N('895'), [UV('a', 382), N('513', 513)]],
    [N('895'), [UV('a', 382), N('513', 513)]],
    [N('895'), [UV('a = 382', 382), N('513', 513)]],
    [U('m'), [N('2092', 2092), N('1067', 1067)]],
    [U('m'), [N('2092', 2092), N('1067', 1067)]],
    [U('m = 3159'), [N('2092', 2092), N('1067', 1067)]]],
  NB: [{to: 2, lines: [['238 + y = 416', 0], ['y = 416 − 238', 2], ['y = 178', 2]]}, {to: 3, lines: [['a + 157 = 324', 3]]},
    {to: 6, lines: [['895 − a = 513', 4], ['a = 895 − 513', 6], ['a = 382', 6]]}, {to: 9, lines: [['m − 2092 = 1067', 7], ['m = 2092 + 1067', 9], ['m = 3159', 9]]}],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Енергія 416 складається з двох частин: 238 і невідомої y. Як знайти y?', opts: [
      {t: 'Від 416 відняти 238.', ok: true},
      {t: 'До 416 додати 238.', h: 'y - лише частина від 416, тож вона менша за 416. Від усього забираємо відому частину: 416 − 238.'},
      {t: 'Від 238 відняти 416.', h: 'Від меншого більше не віднімеш. Усе разом - це 416, від нього й забираємо відому частину 238.'}]},
    {step: 2, kind: 'input', big: true, say: 'Невідомий доданок: від суми віднімаємо відомий доданок.', okDelay: 800,
      fields: [{pre: 'y = 416 {−} 238 =', want: 178, hints: {654: 'Ти додав. y - лише частина від 416: віднімаємо.'}, hint: '416 − 200 = 216, а 216 − 38 = ?'}]},
    {step: 2, kind: 'input', big: true, say: 'Перевір: склади частини 238 і 178 - чи вийде 416?', okHint: 'Так! y = 178.',
      fields: [{pre: '238 {+} 178 =', want: 416, hints: {60: 'Ти відняв. Частини складаємо.'}, hint: '238 + 178 = 238 + 162 + 16.'}]},
    {step: 2, kind: 'input', big: true, say: 'Друге: a + 157 = 324. Тут невідома перша частина. Знайди a.', okDelay: 800,
      fields: [{pre: 'a = 324 {−} 157 =', want: 167, hints: {481: 'Ти додав. a - лише частина від 324: віднімаємо.'}, hint: '324 − 157 = 324 − 160 + 3.'}],
      ok(K, X) { X.draw(N('324'), [UV('a = 167', 167), N('157', 157)]); }},
    {step: 3, kind: 'choice', say: 'Третє: 895 − a = 513. З 895 забрали a і залишилось 513. Тож 895 складається з a і 513. Як знайти a?', opts: [
      {t: 'Від 895 відняти 513.', ok: true},
      {t: 'До 895 додати 513.', h: 'a - частина від 895, тож вона менша за 895. Від усього забираємо відому частину 513.'},
      {t: 'Від 513 відняти 895.', h: 'Від меншого більше не віднімеш. Усе разом - 895, від нього забираємо 513.'}]},
    {step: 3, kind: 'input', big: true, say: 'Невідомий від\'ємник: від зменшуваного віднімаємо різницю.', okDelay: 800,
      fields: [{pre: 'a = 895 {−} 513 =', want: 382, hints: {1408: 'Ти додав. a - лише частина від 895: віднімаємо.'}, hint: '895 − 500 = 395, а 395 − 13 = ?'}]},
    {step: 3, kind: 'input', big: true, say: 'Перевір: забери 382 від 895 - чи залишиться 513?', okHint: 'Так! a = 382.',
      fields: [{pre: '895 {−} 382 =', want: 513, hints: {1277: 'Ти додав. Перевіряємо, що залишиться: віднімаємо.'}, hint: '895 − 382: 5 − 2, 9 − 8, 8 − 3.'}]},
    {step: 4, kind: 'choice', say: 'Четверте: m − 2092 = 1067. З m забрали 2092 і залишилось 1067. Тут m - усе разом. Як його знайти?', opts: [
      {t: 'Додати 2092 і 1067.', ok: true},
      {t: 'Від 2092 відняти 1067.', h: 'm - усе разом, воно більше за кожну частину. Усе разом знаходимо додаванням частин.'},
      {t: 'Від 1067 відняти 2092.', h: 'Від меншого більше не віднімеш. m - усе разом: складаємо обидві частини.'}]},
    {step: 4, kind: 'input', big: true, say: 'Невідоме зменшуване: до різниці додаємо від\'ємник.', okDelay: 800,
      fields: [{pre: 'm = 2092 {+} 1067 =', want: 3159, hints: {1025: 'Ти відняв. m - усе разом: складаємо частини.'}, hint: '2092 + 1000 = 3092, і ще 67.'}]},
    {step: 4, kind: 'input', big: true, say: 'Перевір: забери 2092 від 3159 - чи залишиться 1067?', okHint: 'Так! m = 3159.',
      fields: [{pre: '3159 {−} 2092 =', want: 1067, hints: {5251: 'Ти додав. Перевіряємо, що залишиться: віднімаємо.'}, hint: '3159 − 2000 = 1159, а 1159 − 92 = ?'}]}],
  done: 'Усі чотири рівняння розв\'язано! Енергоблок працює.',
  solution: '1) y = 416 − 238, <b>y = 178</b>.<br>2) a = 324 − 157, <b>a = 167</b>.<br>3) a = 895 − 513, <b>a = 382</b>.<br>4) m = 2092 + 1067, <b>m = 3159</b>.',
  recap: {1: 'Невідома частина = усе разом − відома частина.', 2: 'y = <b>178</b>, a = <b>167</b>', 3: '895 − a = 513, <b>a = 382</b>', 4: 'm − 2092 = 1067, <b>m = 3159</b>'},
  ex: [
    {t: 'Смуга зверху - усе разом, внизу - її частини. 416 складається з 238 і y.', show(K, X) { T[293].state(K, X, 0); }},
    {t: 'Невідома частина: від усього забираємо відому. y = 416 − 238 = 178.', show(K, X) { T[293].state(K, X, 2); }},
    {t: '895 − a = 513: 895 складається з a і 513. a = 895 − 513 = 382.', show(K, X) { T[293].state(K, X, 6); }},
    {t: 'm − 2092 = 1067: m - усе разом. Складаємо частини: m = 2092 + 1067 = 3159.', show(K, X) { T[293].state(K, X, 9); }}]
});

barTask(297, {
  cond: 'Розв\'яжіть за допомогою рівняння задачу: 1) Оленка задумала число. Якщо до цього числа додати 43 й отриману суму відняти від числа 96, то одержимо 25. Яке число задумала Оленка? 2) У Буратіно було 74 сольдо. Після того як він купив собі підручники для школи, тато Карло дав йому 25 сольдо. Тоді у Буратіно стало 68 сольдо. Скільки сольдо витратив Буратіно на підручники?',
  condAt: i => i < 4 ? 'Розв\'яжіть за допомогою рівняння задачу. 1) Оленка задумала число. Якщо до цього числа додати 43 й отриману суму відняти від числа 96, то одержимо 25. Яке число задумала Оленка?' : '2) У Буратіно було 74 сольдо. Після того як він купив собі підручники для школи, тато Карло дав йому 25 сольдо. Тоді у Буратіно стало 68 сольдо. Скільки сольдо витратив Буратіно на підручники?',
  steps: ['Розбираємось', 'Число Оленки', 'Рівняння Буратіно', 'Сольдо'],
  SC: [
    null,
    [N('96'), [LV('(x + 43)', 71), N('25', 25)]],
    [N('71'), [UV('x', 28), N('43', 43)]],
    [N('96'), [LV('28 + 43', 71), N('25', 25)]],
    null,
    [N('68'), [LV('(74 − x)', 43), N('25', 25)]],
    [N('74'), [UV('x', 31), N('43', 43)]],
    [N('68'), [LV('74 − 31', 43), N('25', 25)]]],
  NB: [{to: 3, lines: [['96 − (x + 43) = 25', 1], ['x + 43 = 96 − 25', 2], ['x + 43 = 71', 2], ['x = 71 − 43', 3], ['x = 28', 3]]},
    {to: 7, lines: [['74 − x + 25 = 68', 5], ['74 − x = 68 − 25', 6], ['74 − x = 43', 6], ['x = 74 − 43', 7], ['x = 31', 7]]}],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Число Оленки позначимо x. До x додали 43, а потім цю суму відняли від 96 і отримали 25. Яке рівняння підходить?', opts: [
      {t: '96 − (x + 43) = 25', ok: true},
      {t: '(x + 43) − 96 = 25', h: 'Суму віднімали ВІД 96, тож 96 стоїть першим: 96 − (x + 43).'},
      {t: 'x + 43 − 25 = 96', h: 'Від 96 відняли суму x + 43 і отримали 25: 96 − (x + 43) = 25.'}]},
    {step: 2, kind: 'input', big: true, say: 'Закрий дужку кришкою: 96 − ? = 25. Кришка - це частина від 96. Чому вона дорівнює?', okDelay: 800,
      fields: [{pre: 'x + 43 = 96 {−} 25 =', want: 71, hints: {121: 'Ти додав. Кришка - лише частина від 96: віднімаємо.'}, hint: '96 − 25 = ?'}],
      ok(K, X) { X.draw(N('96'), [LV('x + 43 = 71', 71), N('25', 25)]); }},
    {step: 2, kind: 'input', big: true, say: 'Під кришкою x + 43 = 71. Тепер 71 складається з x і 43. Знайди x.', okDelay: 800,
      fields: [{pre: 'x = 71 {−} 43 =', want: 28, hints: {114: 'Ти додав. x - лише частина від 71: віднімаємо.'}, hint: '71 − 43 = 71 − 40 − 3.'}],
      ok(K, X) { X.draw(N('71'), [UV('x = 28', 28), N('43', 43)]); }},
    {step: 2, kind: 'input', big: true, say: 'Перевір: підстав x = 28 в рівняння 96 − (x + 43) = 25.', okHint: 'Так! Оленка задумала число 28.',
      fields: [{pre: '28 {+} 43 =', want: 71, hints: {15: 'Ти відняв. У дужці додавання.'}}, {pre: '96 {−} 71 =', want: 25, hints: {167: 'Ти додав. Суму віднімаємо від 96.'}}]},
    {step: 3, kind: 'choice', say: 'Буратіно мав 74 сольдо, x витратив, потім отримав 25 і мав 68. Яке рівняння підходить?', opts: [
      {t: '74 − x + 25 = 68', ok: true},
      {t: '74 + x + 25 = 68', h: 'На підручники сольдо витратили - їх поменшало, тож x віднімаємо.'},
      {t: '74 − x − 25 = 68', h: 'Тато Карло дав 25 сольдо - їх стало більше, тож 25 додаємо.'}]},
    {step: 4, kind: 'input', big: true, say: 'Закрий кришкою те, що лишилось після покупки: ? + 25 = 68. Чому дорівнює кришка?', okDelay: 800,
      fields: [{pre: '74 − x = 68 {−} 25 =', want: 43, hints: {93: 'Ти додав. Кришка - лише частина від 68: віднімаємо.'}, hint: '68 − 25 = ?'}],
      ok(K, X) { X.draw(N('68'), [LV('74 − x = 43', 43), N('25', 25)]); }},
    {step: 4, kind: 'input', big: true, say: 'Під кришкою 74 − x = 43. Тож 74 складається з x і 43. Скільки сольдо витратив Буратіно?', okDelay: 800,
      fields: [{pre: 'x = 74 {−} 43 =', want: 31, hints: {117: 'Ти додав. x - лише частина від 74: віднімаємо.'}, hint: '74 − 43 = ?'}],
      ok(K, X) { X.draw(N('74'), [UV('x = 31', 31), N('43', 43)]); }},
    {step: 4, kind: 'input', big: true, say: 'Перевір: 74 сольдо, витратив 31, потім додали 25.', okHint: 'Так! Буратіно витратив 31 сольдо.',
      fields: [{pre: '74 {−} 31 =', want: 43, hints: {105: 'Ти додав. Сольдо витратив - віднімаємо.'}}, {pre: '43 {+} 25 =', want: 68, hints: {18: 'Ти відняв. Тато дав сольдо - додаємо.'}}]}],
  done: 'Оленка задумала 28, а Буратіно витратив 31 сольдо.',
  solution: '1) 96 − (x + 43) = 25; x + 43 = 96 − 25; x + 43 = 71; x = 71 − 43; <b>x = 28</b>.<br>Відповідь: число 28.<br>2) 74 − x + 25 = 68; 74 − x = 68 − 25; 74 − x = 43; x = 74 − 43; <b>x = 31</b>.<br>Відповідь: 31 сольдо.',
  recap: {1: '96 − (x + 43) = 25', 2: 'x + 43 = 71, <b>x = 28</b>', 3: '74 − x + 25 = 68', 4: '74 − x = 43, <b>x = 31</b>'},
  ex: [
    {t: 'Записуємо дії по черзі: до x додали 43, суму відняли від 96, вийшло 25. 96 − (x + 43) = 25.', show(K, X) { T[297].state(K, X, 1); }},
    {t: 'Дужку закриваємо кришкою: 96 складається з кришки і 25. Кришка = 96 − 25 = 71.', show(K, X) { T[297].state(K, X, 1); X.draw(N('96'), [LV('x + 43 = 71', 71), N('25', 25)]); }},
    {t: 'Під кришкою x + 43 = 71, тож x = 71 − 43 = 28.', show(K, X) { T[297].state(K, X, 3); X.draw(N('71'), [UV('x = 28', 28), N('43', 43)]); }},
    {t: 'Буратіно: 74 − x + 25 = 68. Кришка 74 − x = 68 − 25 = 43, тож x = 74 − 43 = 31.', show(K, X) { T[297].state(K, X, 7); X.draw(N('74'), [UV('x = 31', 31), N('43', 43)]); }}]
});

barTask(298, {
  cond: 'Розв\'яжіть за допомогою рівняння задачу: 1) Івасик задумав число. Якщо до цього числа додати 27 і від отриманої суми відняти 14, то одержимо число 36. Яке число задумав Івасик? 2) Бабуся спекла 60 пиріжків. Частину пиріжків вона віддала сусідам, а 20 пиріжків - онукам. Після цього в неї залишилось 28 пиріжків. Скільки пиріжків бабуся віддала сусідам?',
  condAt: i => i < 4 ? 'Розв\'яжіть за допомогою рівняння задачу. 1) Івасик задумав число. Якщо до цього числа додати 27 і від отриманої суми відняти 14, то одержимо число 36. Яке число задумав Івасик?' : '2) Бабуся спекла 60 пиріжків. Частину пиріжків вона віддала сусідам, а 20 пиріжків - онукам. Після цього в неї залишилось 28 пиріжків. Скільки пиріжків бабуся віддала сусідам?',
  steps: ['Розбираємось', 'Число Івасика', 'Рівняння бабусі', 'Пиріжки'],
  SC: [
    null,
    [Lid('(x + 27)'), [N('14', 14), N('36', 36)]],
    [N('50'), [UV('x', 23), N('27', 27)]],
    [Lid('23 + 27'), [N('14', 14), N('36', 36)]],
    null,
    [Lid('(60 − x)'), [N('20', 20), N('28', 28)]],
    [N('60'), [UV('x', 12), N('48', 48)]],
    [Lid('60 − 12'), [N('20', 20), N('28', 28)]]],
  NB: [{to: 3, lines: [['(x + 27) − 14 = 36', 1], ['x + 27 = 36 + 14', 2], ['x + 27 = 50', 2], ['x = 50 − 27', 3], ['x = 23', 3]]},
    {to: 7, lines: [['60 − x − 20 = 28', 5], ['60 − x = 28 + 20', 6], ['60 − x = 48', 6], ['x = 60 − 48', 7], ['x = 12', 7]]}],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Число Івасика позначимо x. До x додали 27, від суми відняли 14 і отримали 36. Яке рівняння підходить?', opts: [
      {t: '(x + 27) − 14 = 36', ok: true},
      {t: '(x − 27) + 14 = 36', h: 'До числа ДОДАЛИ 27, а потім ВІДНЯЛИ 14: (x + 27) − 14.'},
      {t: '14 − (x + 27) = 36', h: '14 віднімали від суми, тож сума стоїть першою: (x + 27) − 14.'}]},
    {step: 2, kind: 'input', big: true, say: 'Закрий дужку кришкою: ? − 14 = 36. Тут кришка - усе разом: з неї забрали 14 і лишилось 36. Чому вона дорівнює?', okDelay: 800,
      fields: [{pre: 'x + 27 = 36 {+} 14 =', want: 50, hints: {22: 'Ти відняв. Кришка - усе разом: складаємо частини 14 і 36.'}, hint: '36 + 14 = ?'}],
      ok(K, X) { X.draw(Lid('x + 27 = 50'), [N('14', 14), N('36', 36)]); }},
    {step: 2, kind: 'input', big: true, say: 'Під кришкою x + 27 = 50. Тепер 50 складається з x і 27. Знайди x.', okDelay: 800,
      fields: [{pre: 'x = 50 {−} 27 =', want: 23, hints: {77: 'Ти додав. x - лише частина від 50: віднімаємо.'}, hint: '50 − 27 = 50 − 30 + 3.'}],
      ok(K, X) { X.draw(N('50'), [UV('x = 23', 23), N('27', 27)]); }},
    {step: 2, kind: 'input', big: true, say: 'Перевір: підстав x = 23 в рівняння (x + 27) − 14 = 36.', okHint: 'Так! Івасик задумав число 23.',
      fields: [{pre: '23 {+} 27 =', want: 50, hints: {4: 'Ти відняв. У дужці додавання.'}}, {pre: '50 {−} 14 =', want: 36, hints: {64: 'Ти додав. Від суми віднімаємо 14.'}}]},
    {step: 3, kind: 'choice', say: 'Бабуся мала 60 пиріжків. x віддала сусідам, 20 - онукам, і лишилось 28. Яке рівняння підходить?', opts: [
      {t: '60 − x − 20 = 28', ok: true},
      {t: '60 − x + 20 = 28', h: 'Онукам пиріжки теж віддала, їх поменшало, тож 20 віднімаємо.'},
      {t: '60 + x − 20 = 28', h: 'Сусідам пиріжки віддала, їх поменшало, тож x віднімаємо.'}]},
    {step: 4, kind: 'input', big: true, say: 'Закрий кришкою те, що лишилось після сусідів: ? − 20 = 28. Кришка - усе разом. Чому вона дорівнює?', okDelay: 800,
      fields: [{pre: '60 − x = 28 {+} 20 =', want: 48, hints: {8: 'Ти відняв. Кришка - усе разом: складаємо частини 20 і 28.'}, hint: '28 + 20 = ?'}],
      ok(K, X) { X.draw(Lid('60 − x = 48'), [N('20', 20), N('28', 28)]); }},
    {step: 4, kind: 'input', big: true, say: 'Під кришкою 60 − x = 48. Тож 60 складається з x і 48. Скільки пиріжків бабуся віддала сусідам?', okDelay: 800,
      fields: [{pre: 'x = 60 {−} 48 =', want: 12, hints: {108: 'Ти додав. x - лише частина від 60: віднімаємо.'}, hint: '60 − 48 = ?'}],
      ok(K, X) { X.draw(N('60'), [UV('x = 12', 12), N('48', 48)]); }},
    {step: 4, kind: 'input', big: true, say: 'Перевір: 60 пиріжків, 12 сусідам, 20 онукам.', okHint: 'Так! Сусідам бабуся віддала 12 пиріжків.',
      fields: [{pre: '60 {−} 12 =', want: 48, hints: {72: 'Ти додав. Пиріжки віддала - віднімаємо.'}}, {pre: '48 {−} 20 =', want: 28, hints: {68: 'Ти додав. Онукам віддала - віднімаємо.'}}]}],
  done: 'Івасик задумав 23, а сусідам бабуся віддала 12 пиріжків.',
  solution: '1) (x + 27) − 14 = 36; x + 27 = 36 + 14; x + 27 = 50; x = 50 − 27; <b>x = 23</b>.<br>Відповідь: число 23.<br>2) 60 − x − 20 = 28; 60 − x = 28 + 20; 60 − x = 48; x = 60 − 48; <b>x = 12</b>.<br>Відповідь: 12 пиріжків.',
  recap: {1: '(x + 27) − 14 = 36', 2: 'x + 27 = 50, <b>x = 23</b>', 3: '60 − x − 20 = 28', 4: '60 − x = 48, <b>x = 12</b>'},
  ex: [
    {t: 'Записуємо дії по черзі: до x додали 27, від суми відняли 14, вийшло 36. (x + 27) − 14 = 36.', show(K, X) { T[298].state(K, X, 1); }},
    {t: 'Кришка тут - усе разом: з неї забрали 14 і лишилось 36. Кришка = 36 + 14 = 50.', show(K, X) { T[298].state(K, X, 1); X.draw(Lid('x + 27 = 50'), [N('14', 14), N('36', 36)]); }},
    {t: 'Під кришкою x + 27 = 50, тож x = 50 − 27 = 23.', show(K, X) { T[298].state(K, X, 3); X.draw(N('50'), [UV('x = 23', 23), N('27', 27)]); }},
    {t: 'Бабуся: 60 − x − 20 = 28. Кришка 60 − x = 28 + 20 = 48, тож x = 60 − 48 = 12.', show(K, X) { T[298].state(K, X, 7); X.draw(N('60'), [UV('x = 12', 12), N('48', 48)]); }}]
});

barTask(300, {
  cond: 'Яке число треба підставити замість a, щоб коренем рівняння: 1) (x − 7) + a = 23 було число 9; 2) (11 + x) + 101 = a було число 5?',
  steps: ['Розбираємось', 'Підстав x = 9', 'Знайди a', 'Друге рівняння'],
  SC: [
    [N('23'), [LV('(x − 7)', 2), UV('a', 21)]],
    [N('23'), [LV('(9 − 7)', 2), UV('a', 21)]],
    [N('23'), [N('2', 2), UV('a', 21)]],
    [N('23'), [N('2', 2), UV('a = 21', 21)]],
    [U('a'), [LV('(11 + 5)', 16), N('101', 101)]],
    [U('a'), [N('16', 16), N('101', 101)]]],
  NB: [{to: 3, lines: [['(x − 7) + a = 23', 0], ['(9 − 7) + a = 23', 1], ['2 + a = 23', 2], ['a = 23 − 2', 3], ['a = 21', 3]]},
    {to: 5, lines: [['(11 + x) + 101 = a', 4], ['(11 + 5) + 101 = a', 4], ['16 + 101 = a', 5], ['a = 117', 6]]}],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Рівняння (x − 7) + a = 23 має корінь 9. Що це означає?', opts: [
      {t: 'Якщо замість x підставити 9, рівність буде правильною.', ok: true},
      {t: 'Що a = 9.', h: 'Корінь - це значення x, а не a. Підставляємо x = 9 і тоді шукаємо a.'},
      {t: 'Що x + a = 9.', h: 'Корінь - це саме те число, яке стоїть замість x. Тож x = 9.'}]},
    {step: 2, kind: 'input', big: true, say: 'Підстав x = 9 у дужку (x − 7). Скільки вийде?', okDelay: 800,
      fields: [{pre: '9 {−} 7 =', want: 2, hints: {16: 'Ти додав. У дужці віднімання: 9 − 7.'}, hint: '9 − 7 = ?'}],
      ok(K, X) { X.draw(N('23'), [N('2', 2), UV('a', 21)]); }},
    {step: 3, kind: 'input', big: true, say: 'Тепер 2 + a = 23. Тут a - частина від 23. Знайди a.', okDelay: 800,
      fields: [{pre: 'a = 23 {−} 2 =', want: 21, hints: {25: 'Ти додав. a - лише частина від 23: віднімаємо.'}, hint: '23 − 2 = ?'}],
      ok(K, X) { X.draw(N('23'), [N('2', 2), UV('a = 21', 21)]); }},
    {step: 3, kind: 'input', big: true, say: 'Перевір: (9 − 7) + 21 - чи вийде 23?', okHint: 'Так! a = 21.',
      fields: [{pre: '2 {+} 21 =', want: 23, hints: {19: 'Ти відняв. У рівнянні додавання.'}}]},
    {step: 4, kind: 'input', big: true, say: 'Друге: (11 + x) + 101 = a, корінь 5. Підстав x = 5 у дужку.', okDelay: 800,
      fields: [{pre: '11 {+} 5 =', want: 16, hints: {6: 'Ти відняв. У дужці додавання: 11 + 5.'}, hint: '11 + 5 = ?'}],
      ok(K, X) { X.draw(U('a'), [N('16', 16), N('101', 101)]); }},
    {step: 4, kind: 'input', big: true, say: 'Тут a - усе разом: 16 + 101 = a. Чому дорівнює a?', okDelay: 800,
      fields: [{pre: 'a = 16 {+} 101 =', want: 117, hints: {85: 'Ти відняв. a - усе разом: складаємо частини.'}, hint: '16 + 101 = ?'}],
      ok(K, X) { X.draw(U('a = 117'), [N('16', 16), N('101', 101)]); }}],
  done: 'Перше рівняння: a = 21. Друге: a = 117.',
  solution: '1) (9 − 7) + a = 23; 2 + a = 23; a = 23 − 2; <b>a = 21</b>.<br>2) (11 + 5) + 101 = a; 16 + 101 = a; <b>a = 117</b>.',
  recap: {1: 'Корінь - це значення x, при якому рівність правильна.', 2: '9 − 7 = <b>2</b>', 3: '2 + a = 23, <b>a = 21</b>', 4: '16 + 101 = a, <b>a = 117</b>'},
  ex: [
    {t: 'Корінь 9 означає: підставимо x = 9, і рівність стане правильною.', show(K, X) { T[300].state(K, X, 0); }},
    {t: '(9 − 7) = 2, тож 2 + a = 23. a - частина від 23: a = 23 − 2 = 21.', show(K, X) { T[300].state(K, X, 3); X.draw(N('23'), [N('2', 2), UV('a = 21', 21)]); }},
    {t: 'У другому a - усе разом: a = (11 + 5) + 101 = 117.', show(K, X) { T[300].state(K, X, 6); X.draw(U('a = 117'), [N('16', 16), N('101', 101)]); }}]
});
// ---------------- area of a rectangle (module 5): a plan board with the rectangle, its sides and its area ----------------
const M5 = {mod: 5, modName: 'Обшивка станції', plan: true};
const KC = {num: '#8fd3ff', unk: '#ff9a3d', ok: '#5be37f'};
const rn = t => ({t, k: 'num'}), ru = t => ({t, k: 'unk'}), ro = t => ({t, k: 'ok'});
function rectBoard(K) {
  const P = plan(K, 680, 400), X = {P};
  P.el('rect', {x: 0, y: 0, width: 680, height: 400, fill: 'none'}); // a fixed frame, so the board keeps its size between stages
  X.title = P.pill(340, 34, '', '#d77bff', null, 32);
  const g = P.g();
  const lw = t => t.length * 24 * .58 + 26;
  // shapes: [{w, h, wl, hl, s, half, parts}]: w, h - real sizes; wl, hl - labels of the bottom and right sides; s - the label inside; half - a label for one length + one width; parts - equal parts along the length
  X.draw = shapes => {
    while (g.firstChild) g.removeChild(g.firstChild);
    const n = shapes.length, sumW = shapes.reduce((a, q) => a + q.w, 0), maxH = Math.max(...shapes.map(q => q.h));
    const sc = Math.min((600 - n * 120 - (n - 1) * 20) / sumW, 210 / maxH);
    const tot = shapes.reduce((a, q) => a + q.w * sc + 120, 0) + (n - 1) * 20;
    let x = 340 - tot / 2 + 10;
    shapes.forEach(q => {
      const pw = q.w * sc, ph = q.h * sc, y = 310 - ph;
      P.el('rect', {x, y, width: pw, height: ph, fill: '#1e3a5f', stroke: '#c9d3df', 'stroke-width': 4}, g);
      if (q.parts) for (let i = 1; i < q.parts; i++) P.el('line', {x1: x + pw * i / q.parts, y1: y, x2: x + pw * i / q.parts, y2: y + ph, stroke: '#8fd3ff', 'stroke-width': 3, 'stroke-dasharray': '8 7'}, g);
      if (q.half) { // one length and one width together: the top side and the right side in gold
        P.el('path', {d: `M${x} ${y} L${x + pw} ${y} L${x + pw} ${y + ph}`, stroke: '#ffc531', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g);
        P.pill(x + pw / 2, y - 26, q.half, '#ffc531', g, 22);
      }
      if (q.s) P.pill(x + pw / 2, y + ph / 2, q.s.t, KC[q.s.k], g, 24);
      if (q.wl) { P.dim(x, y + ph + 16, x + pw, y + ph + 16, KC[q.wl.k], 0, g); P.pill(x + pw / 2, y + ph + 46, q.wl.t, KC[q.wl.k], g, 24); }
      if (q.hl) { P.dim(x + pw + 16, y, x + pw + 16, y + ph, KC[q.hl.k], 0, g); P.pill(x + pw + 30 + lw(q.hl.t) / 2, y + ph / 2, q.hl.t, KC[q.hl.k], g, 24); }
      x += pw + 120 + 20;
    });
  };
  return X;
}
function rectTask(n, o) {
  T[n] = Object.assign({}, M5, o, {
    build(K) { return rectBoard(K); },
    state(K, X, i) { X.draw(o.SC[Math.min(i, o.SC.length - 1)]); notebook(K, X, i, o.NB, o.flow.length); }
  });
  T[n].flow = o.flow.map((st, i) => Object.assign({enter(K, X) { T[n].state(K, X, i); }}, st));
}

rectTask(602, {
  cond: 'Сторона прямокутника дорівнює <b class="kb">16 см</b>, а сусідня сторона на <b class="ka">6 см більша</b> за неї. Обчисліть площу прямокутника.',
  steps: ['Розбираємось', 'Сусідня сторона', 'Площа', 'Перевірка'],
  planCards: [{t: 'Знайти сусідню сторону', s: 'Сусідня сторона'}, {t: 'Знайти площу прямокутника', s: 'Площа', h: 'Щоб помножити сторони, спершу треба знати обидві.'}, {t: 'Перевірити: площу поділити на 16', s: 'Перевірка', h: 'Перевіряти можна, коли площу вже знайдено.'}],
  planExtra: {t: 'Знайти периметр', h: 'Периметр - це довжина краю, а питають площу. Ця дія тут зайва.'},
  SC: [
    [{w: 22, h: 16, wl: ru('?'), hl: rn('16 см'), s: ru('S = ?')}],
    [{w: 22, h: 16, wl: ru('?'), hl: rn('16 см'), s: ru('S = ?')}],
    [{w: 22, h: 16, wl: ro('22 см'), hl: rn('16 см'), s: ru('S = ?')}],
    [{w: 22, h: 16, wl: ro('22 см'), hl: rn('16 см'), s: ro('S = 352 см²')}]],
  NB: [{to: 4, lines: [['S = a · b', 0], ['b = 16 + 6 = 22 см', 2], ['S = 16 · 22 = 352 см²', 3]]}],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Площа прямокутника - це довжина, помножена на ширину. Що нам відомо?', opts: [
      {t: 'Лише одна сторона - 16 см. Другу треба знайти.', ok: true},
      {t: 'Обидві сторони: 16 см і 6 см.', h: '6 см - це не сторона, а на скільки сусідня сторона більша за 16 см.'},
      {t: 'Уже відома площа.', h: 'Площу якраз треба знайти. Відома лише одна сторона - 16 см.'}]},
    {step: 2, kind: 'input', big: true, say: 'Сусідня сторона на 6 см більша за 16 см. Яка вона?', okDelay: 700,
      fields: [{pre: 'b = 16 {+} 6 =', post: 'см', want: 22, hints: {10: 'Ти відняв. Сторона більша - додаємо.', 96: 'Ти помножив. «На 6 см більша» - це додавання.'}, hint: '16 + 6 = ?'}]},
    {step: 3, kind: 'input', big: true, say: 'Тепер обидві сторони відомі. Знайди площу.', okDelay: 700,
      fields: [{pre: 'S = 16 {·} 22 =', post: 'см²', want: 352, hints: {38: 'Ти додав. Площа - множимо сторони.', 76: 'Це периметр. Площа - множимо сторони.'}, hint: '16 · 22 = 16 · 20 + 16 · 2.'}]},
    {step: 4, kind: 'input', big: true, say: 'Перевір: поділи площу на 16 - чи вийде друга сторона 22?', okHint: 'Так! Площа 352 см².',
      fields: [{pre: '352 {:} 16 =', post: 'см', want: 22, hints: {336: 'Ти відняв. Площу ділимо на сторону.'}, hint: '16 · 22 = 352.'}]}],
  done: 'Площа прямокутника - 352 см².',
  solution: '1) 16 + 6 = 22 (см) - сусідня сторона.<br>2) 16 · 22 = 352 (см²).<br><b>Відповідь: 352 см².</b>',
  recap: {1: 'S = a · b', 2: 'b = 16 + 6 = <b>22</b> см', 3: 'S = 16 · 22 = <b>352</b> см²', 4: '352 : 16 = 22'},
  ex: [
    {t: 'Площа - довжина, помножена на ширину. Відома одна сторона - 16 см.', show(K, X) { T[602].state(K, X, 0); }},
    {t: 'Сусідня сторона на 6 см більша: 16 + 6 = 22 см.', show(K, X) { T[602].state(K, X, 2); }},
    {t: 'S = 16 · 22 = 352 см².', show(K, X) { T[602].state(K, X, 4); }}]
});

rectTask(604, {
  cond: 'Периметр прямокутника дорівнює <b class="kc">162 дм</b>, а одна зі сторін - <b class="ka">47 дм</b>. Знайдіть площу прямокутника.',
  steps: ['Розбираємось', 'Пів периметра', 'Друга сторона', 'Площа'],
  planCards: [{t: 'Знайти довжину і ширину разом - половину периметра', s: 'Пів периметра'}, {t: 'Знайти другу сторону', s: 'Друга сторона', h: 'Другу сторону знайдемо, коли знатимемо, скільки разом довжина і ширина.'}, {t: 'Знайти площу', s: 'Площа', h: 'Для площі треба знати обидві сторони.'}],
  planExtra: {t: 'Помножити периметр на 47', h: 'Периметр - це довжина рамки, його не множать на сторону. Ця дія тут зайва.'},
  SC: [
    [{w: 47, h: 34, wl: rn('47 дм'), hl: ru('?'), s: ru('S = ?')}],
    [{w: 47, h: 34, wl: rn('47 дм'), hl: ru('?'), s: ru('S = ?'), half: 'довжина + ширина = ?'}],
    [{w: 47, h: 34, wl: rn('47 дм'), hl: ru('?'), s: ru('S = ?'), half: 'довжина + ширина = 81 дм'}],
    [{w: 47, h: 34, wl: rn('47 дм'), hl: ro('34 дм'), s: ru('S = ?'), half: 'довжина + ширина = 81 дм'}],
    [{w: 47, h: 34, wl: rn('47 дм'), hl: ro('34 дм'), s: ro('S = 1598 дм²')}]],
  NB: [{to: 4, lines: [['P = 162 дм', 0], ['a + b = 162 : 2 = 81 дм', 2], ['b = 81 − 47 = 34 дм', 3], ['S = 47 · 34 = 1598 дм²', 4]]}],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Периметр 162 дм - це вся рамка: дві довжини і дві ширини. Скільки припадає на одну довжину й одну ширину разом?', opts: [
      {t: 'Половина периметра: 162 : 2.', ok: true},
      {t: '162 − 47.', h: 'У рамці дві сторони по 47 дм, а не одна. Спершу візьмемо половину рамки: одну довжину й одну ширину.'},
      {t: 'Чверть периметра: 162 : 4.', h: 'Так було б у квадраті, де всі сторони рівні. Тут довжина й ширина різні.'}]},
    {step: 2, kind: 'input', big: true, say: 'Золота лінія - половина рамки: одна довжина й одна ширина. Скільки це?', okDelay: 700,
      fields: [{pre: 'a + b = 162 {:} 2 =', post: 'дм', want: 81, hints: {160: 'Ти відняв 2. Рамку ділимо навпіл.', 324: 'Ти помножив. Рамку ділимо навпіл.', 164: 'Ти додав. Рамку ділимо навпіл.'}, hint: '160 : 2 = 80, і ще 2 : 2 = 1.'}]},
    {step: 3, kind: 'input', big: true, say: 'Довжина й ширина разом 81 дм, довжина 47 дм. Яка ширина?', okDelay: 700,
      fields: [{pre: 'b = 81 {−} 47 =', post: 'дм', want: 34, hints: {128: 'Ти додав. 81 - це обидві сторони разом, одну з них забираємо.'}, hint: '81 − 47 = 81 − 50 + 3.'}]},
    {step: 4, kind: 'input', big: true, say: 'Обидві сторони відомі. Знайди площу.', okDelay: 700,
      fields: [{pre: 'S = 47 {·} 34 =', post: 'дм²', want: 1598, hints: {81: 'Ти додав. Площа - множимо сторони.'}, hint: '47 · 34 = 47 · 30 + 47 · 4.'}]}],
  done: 'Площа прямокутника - 1598 дм².',
  solution: '1) 162 : 2 = 81 (дм) - довжина й ширина разом.<br>2) 81 − 47 = 34 (дм) - друга сторона.<br>3) 47 · 34 = 1598 (дм²).<br><b>Відповідь: 1598 дм².</b>',
  recap: {1: 'P = 2 · (a + b)', 2: 'a + b = <b>81</b> дм', 3: 'b = <b>34</b> дм', 4: 'S = <b>1598</b> дм²'},
  ex: [
    {t: 'Периметр - уся рамка: дві довжини і дві ширини. Половина рамки - одна довжина й одна ширина.', show(K, X) { T[604].state(K, X, 1); }},
    {t: '162 : 2 = 81 дм, тож ширина 81 − 47 = 34 дм.', show(K, X) { T[604].state(K, X, 3); }},
    {t: 'S = 47 · 34 = 1598 дм².', show(K, X) { T[604].state(K, X, 4); }}]
});

rectTask(605, {
  cond: 'Периметр прямокутника дорівнює <b class="kc">96 м</b>, і він <b class="ka">у 8 разів більший</b> за одну зі сторін прямокутника. Знайдіть площу прямокутника.',
  steps: ['Розбираємось', 'Перша сторона', 'Друга сторона', 'Площа'],
  planCards: [{t: 'Знайти сторону, яка у 8 разів менша за периметр', s: 'Перша сторона'}, {t: 'Знайти сусідню сторону через половину периметра', s: 'Друга сторона', h: 'Спершу треба знати першу сторону.'}, {t: 'Знайти площу', s: 'Площа', h: 'Для площі треба знати обидві сторони.'}],
  planExtra: {t: 'Помножити 96 на 8', h: 'Сторона менша за периметр, тож 96 ділимо на 8, а не множимо.'},
  SC: [
    [{w: 36, h: 12, wl: ru('?'), hl: ru('?'), s: ru('S = ?')}],
    [{w: 36, h: 12, wl: ru('?'), hl: ru('?'), s: ru('S = ?')}],
    [{w: 36, h: 12, wl: ru('?'), hl: ro('12 м'), s: ru('S = ?'), half: 'довжина + ширина = ?'}],
    [{w: 36, h: 12, wl: ro('36 м'), hl: ro('12 м'), s: ru('S = ?'), half: 'довжина + ширина = 48 м'}],
    [{w: 36, h: 12, wl: ro('36 м'), hl: ro('12 м'), s: ro('S = 432 м²')}]],
  NB: [{to: 4, lines: [['P = 96 м', 0], ['a = 96 : 8 = 12 м', 2], ['a + b = 96 : 2 = 48 м', 3], ['b = 48 − 12 = 36 м', 3], ['S = 12 · 36 = 432 м²', 4]]}],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Периметр 96 м у 8 разів більший за одну сторону. Як знайти цю сторону?', opts: [
      {t: 'Поділити 96 на 8: сторона у 8 разів менша.', ok: true},
      {t: 'Помножити 96 на 8.', h: 'Сторона менша за всю рамку. Якщо периметр у 8 разів більший, сторона у 8 разів менша: ділимо.'},
      {t: 'Відняти від 96 число 8.', h: '«У 8 разів» - це множення або ділення, а не віднімання 8.'}]},
    {step: 2, kind: 'input', big: true, say: 'Сторона у 8 разів менша за 96 м. Яка вона?', okDelay: 700,
      fields: [{pre: 'a = 96 {:} 8 =', post: 'м', want: 12, hints: {88: 'Ти відняв. «У 8 разів менша» - ділимо.', 768: 'Ти помножив. Сторона менша за периметр - ділимо.'}, hint: '8 · 12 = 96.'}]},
    {step: 3, kind: 'input', big: true, say: 'Золота лінія - половина рамки. Знайди її, а потім другу сторону.', okDelay: 700,
      fields: [{pre: 'a + b = 96 {:} 2 =', post: 'м', want: 48, hints: {94: 'Ти відняв 2. Рамку ділимо навпіл.'}, hint: '96 : 2 = ?'}, {pre: 'b = 48 {−} 12 =', post: 'м', want: 36, hints: {60: 'Ти додав. 48 - обидві сторони разом, одну забираємо.'}, hint: '48 − 12 = ?'}]},
    {step: 4, kind: 'input', big: true, say: 'Обидві сторони відомі. Знайди площу.', okDelay: 700,
      fields: [{pre: 'S = 12 {·} 36 =', post: 'м²', want: 432, hints: {48: 'Ти додав. Площа - множимо сторони.'}, hint: '12 · 36 = 10 · 36 + 2 · 36.'}]}],
  done: 'Площа прямокутника - 432 м².',
  solution: '1) 96 : 8 = 12 (м) - одна сторона.<br>2) 96 : 2 = 48 (м) - довжина й ширина разом.<br>3) 48 − 12 = 36 (м) - друга сторона.<br>4) 12 · 36 = 432 (м²).<br><b>Відповідь: 432 м².</b>',
  recap: {1: 'Сторона у 8 разів менша за периметр.', 2: 'a = <b>12</b> м', 3: 'b = <b>36</b> м', 4: 'S = <b>432</b> м²'},
  ex: [
    {t: 'Периметр у 8 разів більший за сторону, тож сторона 96 : 8 = 12 м.', show(K, X) { T[605].state(K, X, 2); }},
    {t: 'Половина рамки - 48 м, тож друга сторона 48 − 12 = 36 м.', show(K, X) { T[605].state(K, X, 3); }},
    {t: 'S = 12 · 36 = 432 м².', show(K, X) { T[605].state(K, X, 4); }}]
});

rectTask(607, {
  cond: 'Периметр прямокутника дорівнює <b class="kc">4 м 8 дм</b>, одна з його сторін <b class="ka">у 5 разів більша</b> за сусідню сторону. Знайдіть площу прямокутника.',
  steps: ['Розбираємось', 'Периметр у дм', 'Сторони', 'Площа'],
  planCards: [{t: 'Записати периметр у дециметрах', s: 'Периметр у дм'}, {t: 'Знайти обидві сторони', s: 'Сторони', h: 'Ділити зручно, коли периметр записаний одним числом.'}, {t: 'Знайти площу', s: 'Площа', h: 'Для площі треба знати обидві сторони.'}],
  planExtra: {t: 'Поділити периметр на 5', h: 'У половині периметра 6 однакових частин, а не 5. Ця дія тут зайва.'},
  SC: [
    [{w: 20, h: 4, parts: 5, wl: ru('5 частин'), hl: ru('1 частина')}],
    [{w: 20, h: 4, parts: 5, wl: ru('5 частин'), hl: ru('1 частина')}],
    [{w: 20, h: 4, parts: 5, wl: ru('5 частин'), hl: ru('1 частина'), half: 'довжина + ширина = ?'}],
    [{w: 20, h: 4, parts: 5, wl: ru('5 частин'), hl: ru('1 частина'), half: '24 дм = 6 частин'}],
    [{w: 20, h: 4, parts: 5, wl: ru('5 частин'), hl: ro('4 дм'), half: '24 дм = 6 частин'}],
    [{w: 20, h: 4, parts: 5, wl: ro('20 дм'), hl: ro('4 дм'), s: ru('S = ?')}],
    [{w: 20, h: 4, parts: 5, wl: ro('20 дм'), hl: ro('4 дм'), s: ro('S = 80 дм²')}]],
  NB: [{to: 6, lines: [['P = 4 м 8 дм', 0], ['P = 48 дм', 2], ['a + b = 48 : 2 = 24 дм', 3], ['a = 24 : 6 = 4 дм', 4], ['b = 4 · 5 = 20 дм', 5], ['S = 4 · 20 = 80 дм²', 6]]}],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Коротка сторона - 1 частина, довга - 5 таких частин. Скільки частин у довжині й ширині разом?', opts: [
      {t: '6 частин: 1 + 5.', ok: true},
      {t: '5 частин.', h: 'Не забудь саму коротку сторону: 1 + 5 = 6 частин.'},
      {t: '12 частин.', h: '12 частин - уся рамка. Довжина й ширина разом - це 1 + 5 = 6 частин.'}]},
    {step: 2, kind: 'input', big: true, say: 'Запишемо периметр одним числом: 4 м 8 дм - скільки це дециметрів?', okDelay: 700,
      fields: [{pre: '4 м 8 дм = 4 {·} 10 + 8 =', post: 'дм', want: 48, hints: {22: 'Ти додав 4 + 10 + 8. В 1 м - 10 дм, тож 4 м = 4 · 10 дм.', 12: 'Не забудь 8 дм: 40 + 8.'}, hint: '1 м = 10 дм, тож 4 м = 40 дм.'}]},
    {step: 3, kind: 'input', big: true, say: 'Золота лінія - половина рамки. Скільки це дециметрів?', okDelay: 700,
      fields: [{pre: 'a + b = 48 {:} 2 =', post: 'дм', want: 24, hints: {46: 'Ти відняв 2. Рамку ділимо навпіл.', 96: 'Ти помножив. Рамку ділимо навпіл.'}, hint: '48 : 2 = ?'}]},
    {step: 3, kind: 'input', big: true, say: '24 дм - це 6 однакових частин. Скільки в одній частині, тобто в короткій стороні?', okDelay: 700,
      fields: [{pre: 'a = 24 {:} 6 =', post: 'дм', want: 4, hints: {18: 'Ти відняв. 24 ділимо на 6 рівних частин.', 30: 'Ти додав. 24 ділимо на 6 рівних частин.'}, hint: '6 · 4 = 24.'}]},
    {step: 3, kind: 'input', big: true, say: 'Довга сторона - 5 таких частин. Яка вона?', okDelay: 700,
      fields: [{pre: 'b = 4 {·} 5 =', post: 'дм', want: 20, hints: {9: 'Ти додав. 5 частин по 4 дм - множимо.'}, hint: '4 · 5 = ?'}]},
    {step: 4, kind: 'input', big: true, say: 'Обидві сторони відомі. Знайди площу.', okDelay: 700,
      fields: [{pre: 'S = 4 {·} 20 =', post: 'дм²', want: 80, hints: {24: 'Ти додав. Площа - множимо сторони.'}, hint: '4 · 20 = ?'}]}],
  done: 'Площа прямокутника - 80 дм².',
  solution: '1) 4 м 8 дм = 48 дм.<br>2) 48 : 2 = 24 (дм) - довжина й ширина разом.<br>3) 1 + 5 = 6 (частин); 24 : 6 = 4 (дм) - коротка сторона.<br>4) 4 · 5 = 20 (дм) - довга сторона.<br>5) 4 · 20 = 80 (дм²).<br><b>Відповідь: 80 дм².</b>',
  recap: {1: 'Довжина й ширина разом - 6 частин.', 2: 'P = <b>48</b> дм', 3: 'a = <b>4</b> дм, b = <b>20</b> дм', 4: 'S = <b>80</b> дм²'},
  ex: [
    {t: 'Коротка сторона - 1 частина, довга - 5 частин. Разом 6 частин.', show(K, X) { T[607].state(K, X, 0); }},
    {t: 'P = 48 дм, половина рамки 24 дм. Одна частина 24 : 6 = 4 дм, довга сторона 20 дм.', show(K, X) { T[607].state(K, X, 5); }},
    {t: 'S = 4 · 20 = 80 дм².', show(K, X) { T[607].state(K, X, 6); }}]
});

rectTask(616, {
  cond: 'Квадрат зі стороною <b class="ka">12 см</b> і прямокутник, довжина якого дорівнює <b class="kb">18 см</b>, мають однакові площі. Знайдіть периметр прямокутника.',
  steps: ['Розбираємось', 'Площа квадрата', 'Ширина', 'Периметр'],
  planCards: [{t: 'Знайти площу квадрата', s: 'Площа квадрата'}, {t: 'Знайти ширину прямокутника', s: 'Ширина', h: 'Ширину знайдемо, коли знатимемо площу: вона така сама, як у квадрата.'}, {t: 'Знайти периметр прямокутника', s: 'Периметр', h: 'Для периметра треба знати обидві сторони.'}],
  planExtra: {t: 'Знайти периметр квадрата', h: 'У квадрата й прямокутника однакові площі, а не периметри. Ця дія тут зайва.'},
  SC: [
    [{w: 12, h: 12, wl: rn('12 см'), hl: rn('12 см'), s: ru('S = ?')}, {w: 18, h: 8, wl: rn('18 см'), hl: ru('?'), s: ru('S = ?')}],
    [{w: 12, h: 12, wl: rn('12 см'), hl: rn('12 см'), s: ru('S = ?')}, {w: 18, h: 8, wl: rn('18 см'), hl: ru('?'), s: ru('S = ?')}],
    [{w: 12, h: 12, wl: rn('12 см'), hl: rn('12 см'), s: ro('144 см²')}, {w: 18, h: 8, wl: rn('18 см'), hl: ru('?'), s: ro('144 см²')}],
    [{w: 12, h: 12, wl: rn('12 см'), hl: rn('12 см'), s: ro('144 см²')}, {w: 18, h: 8, wl: rn('18 см'), hl: ro('8 см'), s: ro('144 см²'), half: '18 + 8 = ?'}],
    [{w: 12, h: 12, wl: rn('12 см'), hl: rn('12 см'), s: ro('144 см²')}, {w: 18, h: 8, wl: rn('18 см'), hl: ro('8 см'), s: ro('P = 52 см')}]],
  NB: [{to: 4, lines: [['S квадрата = S прямокутника', 0], ['S = 12 · 12 = 144 см²', 2], ['b = 144 : 18 = 8 см', 3], ['P = (18 + 8) · 2 = 52 см', 4]]}],
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Квадрат і прямокутник мають однакові площі. Що знайдемо спершу?', opts: [
      {t: 'Площу квадрата: 12 · 12.', ok: true},
      {t: 'Периметр квадрата.', h: 'Однакові в них площі, а не периметри. Спершу знайдемо площу квадрата.'},
      {t: 'Ширину прямокутника: 18 − 12.', h: 'Сторони тут не віднімають. Однакові площі, тож спершу знайдемо площу квадрата.'}]},
    {step: 2, kind: 'input', big: true, say: 'Площа квадрата - сторона, помножена на сторону.', okDelay: 700,
      fields: [{pre: 'S = 12 {·} 12 =', post: 'см²', want: 144, hints: {24: 'Ти додав. Площа - множимо сторони.', 48: 'Це периметр квадрата. Площа - 12 · 12.'}, hint: '12 · 12 = 12 · 10 + 12 · 2.'}]},
    {step: 3, kind: 'input', big: true, say: 'У прямокутника теж 144 см², довжина 18 см. Яка ширина?', okDelay: 700,
      fields: [{pre: 'b = 144 {:} 18 =', post: 'см', want: 8, hints: {126: 'Ти відняв. Площу ділимо на довжину.', 162: 'Ти додав. Площу ділимо на довжину.'}, hint: '18 · 8 = 144.'}]},
    {step: 4, kind: 'input', big: true, say: 'Периметр - уся рамка: дві довжини і дві ширини.', okDelay: 700,
      fields: [{pre: 'a + b = 18 {+} 8 =', post: 'см', want: 26, hints: {10: 'Ти відняв. Довжину й ширину складаємо.'}, hint: '18 + 8 = ?'}, {pre: 'P = 26 {·} 2 =', post: 'см', want: 52, hints: {28: 'Ти додав 2. Таких пар у рамці дві - множимо на 2.', 13: 'Ти поділив. Таких пар у рамці дві - множимо на 2.'}, hint: '26 · 2 = ?'}]}],
  done: 'Периметр прямокутника - 52 см.',
  solution: '1) 12 · 12 = 144 (см²) - площа квадрата і прямокутника.<br>2) 144 : 18 = 8 (см) - ширина прямокутника.<br>3) (18 + 8) · 2 = 52 (см).<br><b>Відповідь: 52 см.</b>',
  recap: {1: 'S квадрата = S прямокутника', 2: 'S = <b>144</b> см²', 3: 'b = <b>8</b> см', 4: 'P = <b>52</b> см'},
  ex: [
    {t: 'Площі однакові, тож спершу площа квадрата: 12 · 12 = 144 см².', show(K, X) { T[616].state(K, X, 2); }},
    {t: 'Ширина прямокутника: 144 : 18 = 8 см.', show(K, X) { T[616].state(K, X, 3); }},
    {t: 'P = (18 + 8) · 2 = 52 см.', show(K, X) { T[616].state(K, X, 4); }}]
});

// ---------------- figures on squared paper: 1 cell = 1 cm² ----------------
function gridBoard(K, C, R, sz) {
  const W = C * sz, H = R * sz, ox = 10, oy = 86, P = plan(K, W + 20, H + 110), X = {P, sz, ox, oy};
  P.el('rect', {x: 0, y: 0, width: W + 20, height: H + 110, fill: 'none'});
  X.title = P.pill((W + 20) / 2, 32, '', '#d77bff', null, 28);
  for (let c = 0; c <= C; c++) P.el('line', {x1: ox + c * sz, y1: oy, x2: ox + c * sz, y2: oy + H, stroke: 'rgba(143,211,255,.32)', 'stroke-width': 1.5});
  for (let r = 0; r <= R; r++) P.el('line', {x1: ox, y1: oy + r * sz, x2: ox + W, y2: oy + r * sz, stroke: 'rgba(143,211,255,.32)', 'stroke-width': 1.5});
  const g = P.g(); X.g = g;
  X.clear = () => { while (g.firstChild) g.removeChild(g.firstChild); };
  X.px = (x, y) => [ox + x * sz, oy + y * sz];
  // a filled cell; num writes its number in it
  X.cell = (c, r, fill, num) => { const [x, y] = X.px(c, r); P.el('rect', {x, y, width: sz, height: sz, fill, stroke: '#0a1020', 'stroke-width': 2.5}, g); if (num) P.text(x + sz / 2, y + sz / 2, String(num), {'font-size': sz * .5, style: fill === '#2f4a73' ? 'fill:#e6edf7' : 'fill:#13203a'}, g); };
  X.poly = (pts, a) => P.el('polygon', Object.assign({points: pts.map(([x, y]) => X.px(x, y).join(',')).join(' '), 'stroke-linejoin': 'round'}, a), g);
  X.tag = (x, y, t, col, fs = 20) => P.pill(...X.px(x, y), t, col, g, fs);
  return X;
}
const NEU = '#2f4a73', CUR = '#ff9a3d', DONE = '#5be37f', HALF = '#ffc531';
// cells of the figures of Рис. 157 and 158, as [column, row] inside each figure
const F157 = [
  {dx: 1, dy: 1, h: 3, c: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], w: 3},
  {dx: 6, dy: 1, h: 2, c: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [3, 1]], w: 4},
  {dx: 1, dy: 7, h: 3, c: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], w: 4},
  {dx: 6, dy: 7, h: 2, c: [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1]], w: 5}];
T[598] = Object.assign({}, M5, {
  cond: 'На рисунку 157 укажіть номери фігур, які мають рівні площі. Чи є ці фігури рівними?',
  steps: ['Розбираємось', 'Площі', 'Рівні площі', 'Рівні фігури'],
  build(K) {
    const X = gridBoard(K, 12, 11, 30);
    // i: stage; the area under each figure appears once it is counted; at the end figure 2 is laid over figure 3 to show they do not match
    X.scene = i => {
      X.clear();
      F157.forEach((f, k) => {
        const hot = i >= 2 && (k === 1 || k === 2);
        f.c.forEach(([c, r], j) => X.cell(f.dx + c, f.dy + r, i >= 2 ? (hot ? CUR : NEU) : i === 1 ? '#8fd3ff' : NEU, i >= 2 ? j + 1 : 0));
        X.tag(f.dx + f.w / 2, f.dy - .9, 'фігура ' + (k + 1), '#c9d3df', 17);
        if (i >= 2) X.tag(f.dx + f.w / 2, f.dy + f.h + .85, f.c.length + ' клітинок', hot ? CUR : '#c9d3df', 17);
      });
      if (i >= 4) X.poly([[1, 7], [5, 7], [5, 9], [4, 9], [4, 8], [2, 8], [2, 9], [1, 9]], {fill: 'none', stroke: '#ff6b6b', 'stroke-width': 5, 'stroke-dasharray': '10 7'});
    };
    return X;
  },
  state(K, X, i) {
    X.scene(i);
    notebook(K, X, i, [{to: 4, lines: [['Площа - скільки клітинок', 0], ['8, 6, 6 і 7 клітинок', 2], ['2 і 3: по 6 клітинок', 3], ['Площі рівні, фігури - ні', 4]]}], 4);
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Як порівняти площі фігур на папері в клітинку?', opts: [
      {t: 'Порахувати, зі скількох клітинок складається кожна.', ok: true},
      {t: 'Порівняти, яка фігура довша.', h: 'Довга фігура може бути вузькою. Площа - це скільки клітинок займає фігура.'},
      {t: 'Порахувати кути фігур.', h: 'Кути не кажуть, скільки місця займає фігура. Рахуємо клітинки.'}]},
    {step: 2, kind: 'input', say: 'Порахуй клітинки в кожній фігурі. Зручно рахувати по рядах.', okDelay: 900,
      fields: [{pre: 'Фігура 1:', post: 'кл.', want: 8, hint: 'Зверху 2, далі 3 і 3.'}, {pre: 'Фігура 2:', post: 'кл.', want: 6, hint: 'Зверху 4, знизу 2.'}, {pre: 'Фігура 3:', post: 'кл.', want: 6, hint: '1 зверху, 4 посередині, 1 знизу.'}, {pre: 'Фігура 4:', post: 'кл.', want: 7, hint: '2 зверху, 5 знизу.'}]},
    {step: 3, kind: 'choice', say: 'Які фігури мають рівні площі?', opts: [
      {t: 'Фігури 2 і 3.', ok: true},
      {t: 'Фігури 1 і 4.', h: 'У фігури 1 вісім клітинок, а у фігури 4 - сім. Площі різні.'},
      {t: 'Фігури 1 і 2.', h: 'У фігури 1 вісім клітинок, а у фігури 2 - шість. Площі різні.'}]},
    {step: 4, kind: 'choice', say: 'Фігури 2 і 3 мають по 6 клітинок. Чи рівні самі фігури?', opts: [
      {t: 'Ні: площі рівні, але при накладанні фігури не збігаються.', ok: true},
      {t: 'Так, бо в них рівні площі.', h: 'Рівні фігури збігаються при накладанні. Поклади фігуру 2 на фігуру 3 - вони не збігаються.', onBad(K, X) { X.scene(4); }},
      {t: 'Так, бо обидві з клітинок.', h: 'Усі фігури тут з клітинок. Рівні фігури мають збігатися при накладанні, а ці - ні.', onBad(K, X) { X.scene(4); }}]}
  ],
  done: 'Фігури 2 і 3 мають рівні площі, але не є рівними.',
  solution: 'Фігура 1 - 8 клітинок, фігура 2 - 6, фігура 3 - 6, фігура 4 - 7.<br><b>Рівні площі мають фігури 2 і 3.</b> Рівними вони не є: при накладанні не збігаються.',
  recap: {1: 'Площа - кількість клітинок.', 2: '8, 6, 6 і 7 клітинок', 3: 'Рівні площі: <b>2 і 3</b>', 4: 'Фігури 2 і 3 <b>не рівні</b>'},
  ex: [
    {t: 'Площа фігури на клітинках - це кількість клітинок, з яких вона складається.', show(K, X) { T[598].state(K, X, 0); }},
    {t: 'У фігурах 2 і 3 по 6 клітинок: площі рівні.', show(K, X) { T[598].state(K, X, 3); }},
    {t: 'Накладемо фігуру 2 на фігуру 3 - вони не збігаються. Тож фігури не рівні, хоча площі рівні.', show(K, X) { T[598].state(K, X, 4); }}]
});
T[598].flow.forEach((st, i) => { st.enter = (K, X) => T[598].state(K, X, i); });

const F158 = [
  {dx: 1, dy: 1, h: 3, n: 'а', c: [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1], [3, 0], [3, 1], [3, 2]], w: 4},
  {dx: 7, dy: 1, h: 4, n: 'б', c: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [2, 3], [3, 3]], w: 4},
  {dx: 1, dy: 8, h: 4, n: 'в', c: [[0, 0], [0, 1], [1, 1], [0, 2], [1, 2], [2, 2], [0, 3], [1, 3], [2, 3], [3, 3]], w: 4},
  {dx: 7, dy: 8, h: 3, n: 'г', c: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [3, 1], [0, 2], [3, 2], [4, 2]], w: 5}];
T[599] = Object.assign({}, M5, {
  cond: 'Вважаючи, що довжина сторони клітинки дорівнює 1 см, знайдіть площі фігур, зображених на рисунку 158.',
  steps: ['Розбираємось', 'Фігура а', 'Фігури б і в', 'Фігура г'],
  build(K) {
    const X = gridBoard(K, 13, 13, 30);
    // the figure being counted is orange; counted ones are green with numbers and their area under them
    X.scene = i => {
      X.clear();
      F158.forEach((f, k) => {
        const done = i > k + 1, cur = i === k + 1;
        f.c.forEach(([c, r], j) => X.cell(f.dx + c, f.dy + r, done ? DONE : cur ? CUR : NEU, done ? j + 1 : 0));
        X.tag(f.dx + f.w / 2, f.dy - .9, f.n, '#c9d3df', 18);
        if (done) X.tag(f.dx + f.w / 2, f.dy + f.h + .85, f.c.length + ' см²', DONE, 18);
      });
    };
    return X;
  },
  state(K, X, i) {
    X.scene(i);
    notebook(K, X, i, [{to: 1, lines: [['1 клітинка = 1 см²', 0]]}, {to: 5, lines: [['а: 8 см²', 2], ['б: 7 см²', 3], ['в: 10 см²', 4], ['г: 9 см²', 5]]}], 5);
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Клітинка - квадрат зі стороною 1 см, тобто 1 см². Як знайти площу фігури?', opts: [
      {t: 'Порахувати, скільки в ній клітинок.', ok: true},
      {t: 'Виміряти довжину її краю.', h: 'Довжина краю - це периметр. Площа - скільки клітинок по 1 см² займає фігура.'},
      {t: 'Порахувати, скільки в ній рядів.', h: 'У рядах може бути різна кількість клітинок. Рахуємо всі клітинки.'}]},
    {step: 2, kind: 'input', big: true, say: 'Порахуй клітинки помаранчевої фігури а.', okDelay: 800,
      fields: [{pre: 'S(а) =', post: 'см²', want: 8, hint: 'Два стовпчики по 3 і ще 2 клітинки посередині.'}]},
    {step: 3, kind: 'input', big: true, say: 'Тепер фігура б.', okDelay: 800,
      fields: [{pre: 'S(б) =', post: 'см²', want: 7, hint: 'Рахуй по рядах: 1, 3, 1 і 2.'}]},
    {step: 3, kind: 'input', big: true, say: 'Фігура в схожа на сходинки.', okDelay: 800,
      fields: [{pre: 'S(в) =', post: 'см²', want: 10, hint: 'Рахуй по стовпчиках: 4 + 3 + 2 + 1.'}]},
    {step: 4, kind: 'input', big: true, say: 'І остання - фігура г.', okDelay: 800,
      fields: [{pre: 'S(г) =', post: 'см²', want: 9, hint: 'Рахуй по рядах: 3 + 3 + 3.'}]}
  ],
  done: 'Площі фігур: а - 8 см², б - 7 см², в - 10 см², г - 9 см².',
  solution: 'а) <b>8 см²</b>; б) <b>7 см²</b>; в) <b>10 см²</b>; г) <b>9 см²</b>.',
  recap: {1: '1 клітинка = 1 см²', 2: 'а) <b>8</b> см²', 3: 'б) <b>7</b> см², в) <b>10</b> см²', 4: 'г) <b>9</b> см²'},
  ex: [
    {t: 'Кожна клітинка - квадрат 1 см на 1 см, тобто 1 см².', show(K, X) { T[599].state(K, X, 0); }},
    {t: 'Рахуємо клітинки по рядах чи по стовпчиках: а - 8, б - 7, в - 10, г - 9.', show(K, X) { T[599].state(K, X, 5); }}]
});
T[599].flow.forEach((st, i) => { st.enter = (K, X) => T[599].state(K, X, i); });

// Рис. 161: polygons; full cells and half cells (triangles) for counting, in cell units inside each figure
const tri = (c, r, k) => [[[c, r], [c + 1, r], [c + 1, r + 1]], [[c, r], [c, r + 1], [c + 1, r + 1]], [[c, r + 1], [c + 1, r], [c + 1, r + 1]], [[c, r], [c + 1, r], [c, r + 1]]][k];
const F161 = [
  {dx: 1, dy: 1, n: 'а', w: 3, p: [[0, 0], [0, 3], [3, 3]], full: [[0, 1], [0, 2], [1, 2]], half: [tri(0, 0, 1), tri(1, 1, 1), tri(2, 2, 1)]},
  {dx: 6, dy: 1, n: 'б', w: 3, p: [[0, 0], [3, 0], [2, 1], [2, 2], [3, 3], [0, 3], [1, 2], [1, 1]], full: [[1, 0], [1, 1], [1, 2]],
    half: [[[0, 0], [1, 0], [1, 1]], [[2, 0], [3, 0], [2, 1]], [[1, 2], [1, 3], [0, 3]], [[2, 2], [3, 3], [2, 3]]]},
  {dx: 1, dy: 7, n: 'в', w: 5, p: [[1, 0], [4, 0], [5, 1], [5, 2], [4, 3], [3, 2], [2, 2], [1, 3], [0, 2], [0, 1]], full: [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1]],
    half: [[[1, 0], [1, 1], [0, 1]], [[4, 0], [5, 1], [4, 1]], [[0, 2], [1, 2], [1, 3]], [[1, 2], [2, 2], [1, 3]], [[3, 2], [4, 2], [4, 3]], [[4, 2], [5, 2], [4, 3]]]},
  {dx: 8, dy: 7, n: 'г', w: 6, p: [[0, 0], [3, 1], [6, 0], [6, 3], [3, 2], [0, 3]]}];
T[622] = Object.assign({}, M5, {
  cond: 'Вважаючи, що довжина сторони клітинки дорівнює 1 см, знайдіть площі фігур, зображених на рисунку 161.',
  steps: ['Розбираємось', 'Фігура а', 'Фігури б і в', 'Фігура г'],
  build(K) {
    const X = gridBoard(K, 15, 11, 30);
    const sh = (f, pts) => pts.map(([x, y]) => [f.dx + x, f.dy + y]);
    // cur: which figure is worked on; mode: 'count' colours full cells green and halves yellow, 'cut' shows the rectangle around г and its two triangles
    X.scene = (cur, mode, found) => {
      X.clear();
      F161.forEach((f, k) => {
        X.poly(sh(f, f.p), {fill: k === cur ? '#3a2c1c' : NEU, stroke: 'none'});
        if (k === cur && mode === 'count') {
          f.full.forEach(([c, r]) => X.poly(sh(f, [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]]), {fill: DONE, stroke: '#0a1020', 'stroke-width': 1.5}));
          f.half.forEach(t => X.poly(sh(f, t), {fill: HALF, stroke: '#0a1020', 'stroke-width': 1.5}));
        }
        if (k === cur && mode === 'cut') {
          X.poly(sh(f, [[0, 0], [6, 0], [6, 3], [0, 3]]), {fill: 'none', stroke: HALF, 'stroke-width': 4, 'stroke-dasharray': '10 7'});
          X.poly(sh(f, [[0, 0], [6, 0], [3, 1]]), {fill: 'rgba(255,107,107,.55)', stroke: '#ff6b6b', 'stroke-width': 2});
          X.poly(sh(f, [[0, 3], [3, 2], [6, 3]]), {fill: 'rgba(255,107,107,.55)', stroke: '#ff6b6b', 'stroke-width': 2});
        }
        X.poly(sh(f, f.p), {fill: 'none', stroke: k === cur ? CUR : '#c9d3df', 'stroke-width': 4});
        X.tag(f.dx + f.w / 2, f.dy - .9, f.n, '#c9d3df', 18);
        if (found && found[k]) X.tag(f.dx + f.w / 2, f.dy + 3.85, found[k], DONE, 17);
      });
    };
    return X;
  },
  state(K, X, i) {
    const A = ['4 і пів см²', '5 см²', '11 см²', '12 см²'], fd = n => A.map((a, k) => k < n ? a : '');
    const S = [[-1, '', 0], [0, 'count', 0], [0, 'count', 0], [1, 'count', 1], [1, 'count', 1], [2, 'count', 2], [2, 'count', 2], [3, '', 3], [3, 'cut', 3], [3, 'cut', 3], [3, 'cut', 3], [-1, '', 4]][Math.min(i, 11)];
    X.scene(S[0], S[1], fd(S[2]));
    notebook(K, X, i, [{to: 2, lines: [['Дві половинки = 1 клітинка', 0], ['а: 3 цілі і 3 половинки', 2]]}, {to: 4, lines: [['а: 4 і пів см²', 3]]}, {to: 6, lines: [['б: 3 + 2 = 5 см²', 5]]}, {to: 10, lines: [['в: 8 + 3 = 11 см²', 7], ['г: 6 · 3 = 18 см²', 9], ['трикутник: 6 : 2 = 3 см²', 10]]}, {to: 11, lines: [['г: 18 − 3 − 3 = 12 см²', 11]]}], 11);
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Тут деякі клітинки розрізані навпіл по діагоналі. Як їх рахувати?', opts: [
      {t: 'Дві половинки складають одну цілу клітинку.', ok: true},
      {t: 'Кожну половинку рахувати як цілу клітинку.', h: 'Половинка - лише пів клітинки. Дві половинки разом дають одну клітинку.'},
      {t: 'Половинки не рахувати.', h: 'Половинки теж частина фігури. Дві половинки дають одну клітинку.'}]},
    {step: 2, kind: 'input', say: 'Фігура а: зелені - цілі клітинки, жовті - половинки. Порахуй їх.', okDelay: 700,
      fields: [{pre: 'Цілих:', want: 3, hint: 'Зелених клітинок три.'}, {pre: 'Половинок:', want: 3, hint: 'Жовтих трикутників три.'}]},
    {step: 2, kind: 'choice', say: '3 цілі і 3 половинки. Дві половинки - одна клітинка, і ще одна половинка лишається. Яка площа а?', opts: [
      {t: '4 см² і ще пів клітинки.', ok: true},
      {t: '6 см².', h: 'Половинку не можна рахувати як цілу клітинку. 3 половинки - це 1 клітинка і ще пів.'},
      {t: '3 см².', h: 'Половинки теж частина фігури: 3 половинки - це 1 клітинка і ще пів.'}]},
    {step: 3, kind: 'input', say: 'Фігура б: порахуй цілі клітинки і половинки.', okDelay: 700,
      fields: [{pre: 'Цілих:', want: 3, hint: 'Зелений стовпчик посередині - 3 клітинки.'}, {pre: 'Половинок:', want: 4, hint: 'Жовтих трикутників чотири, по одному в кожному куті.'}]},
    {step: 3, kind: 'input', big: true, say: '4 половинки - це 2 цілі клітинки. Яка площа б?', okDelay: 700,
      fields: [{pre: 'S(б) = 3 {+} 2 =', post: 'см²', want: 5, hints: {7: 'Ти додав 4 половинки як цілі. 4 половинки - це 2 клітинки.', 1: 'Ти відняв. Цілі клітинки й половинки складаємо.'}, hint: '3 + 2 = ?'}]},
    {step: 3, kind: 'input', say: 'Фігура в: порахуй цілі клітинки і половинки.', okDelay: 700,
      fields: [{pre: 'Цілих:', want: 8, hint: 'Зверху 3 зелені, посередині 5.'}, {pre: 'Половинок:', want: 6, hint: '2 вгорі по кутах і 4 внизу.'}]},
    {step: 3, kind: 'input', big: true, say: '6 половинок - це 3 цілі клітинки. Яка площа в?', okDelay: 700,
      fields: [{pre: 'S(в) = 8 {+} 3 =', post: 'см²', want: 11, hints: {5: 'Ти відняв. Цілі клітинки й половинки складаємо.'}, hint: '8 + 3 = ?'}]},
    {step: 4, kind: 'choice', say: 'Фігура г: її косі краї не йдуть по діагоналях клітинок. Як знайти площу?', opts: [
      {t: 'Добудувати прямокутник 6 × 3 і відняти два трикутники.', ok: true},
      {t: 'Рахувати половинки, як раніше.', h: 'Тут краї ріжуть клітинки не навпіл, а на нерівні шматки. Зручніше добудувати прямокутник.'},
      {t: 'Порахувати лише цілі клітинки.', h: 'Шматки клітинок теж частина фігури. Добудуємо прямокутник і віднімемо зайве.'}]},
    {step: 4, kind: 'input', big: true, say: 'Жовта рамка - прямокутник 6 × 3. Яка його площа?', okDelay: 700,
      fields: [{pre: 'S = 6 {·} 3 =', post: 'см²', want: 18, hints: {9: 'Ти додав. Площа прямокутника - множимо сторони.'}, hint: '6 · 3 = ?'}]},
    {step: 4, kind: 'input', big: true, say: 'Червоний трикутник - половина смужки 6 × 1. Яка його площа?', okDelay: 700,
      fields: [{pre: '6 {:} 2 =', post: 'см²', want: 3, hints: {12: 'Ти помножив. Трикутник - половина смужки: ділимо на 2.', 4: 'Ти відняв. Трикутник - половина смужки: ділимо на 2.'}, hint: 'Смужка 6 × 1 має 6 см², половина - ?'}]},
    {step: 4, kind: 'input', big: true, say: 'Таких трикутників два. Відніми обидва від прямокутника.', okDelay: 700,
      fields: [{pre: 'S(г) = 18 − 3 {−} 3 =', post: 'см²', want: 12, hints: {18: 'Ти додав. Трикутники забираємо від прямокутника.'}, hint: '18 − 6 = ?'}]}
  ],
  done: 'Площі фігур: а - 4 см² і пів клітинки, б - 5 см², в - 11 см², г - 12 см².',
  solution: 'а) 3 цілі клітинки і 3 половинки: <b>4 см² і ще пів</b>.<br>б) 3 + 2 = <b>5 см²</b>.<br>в) 8 + 3 = <b>11 см²</b>.<br>г) 6 · 3 − 3 − 3 = <b>12 см²</b>.',
  recap: {1: 'Дві половинки - одна клітинка.', 2: 'а) <b>4 і пів</b> см²', 3: 'б) <b>5</b> см², в) <b>11</b> см²', 4: 'г) <b>12</b> см²'},
  ex: [
    {t: 'Діагональ ділить клітинку навпіл. Дві половинки складають одну клітинку.', show(K, X) { T[622].state(K, X, 1); }},
    {t: 'У фігурі в 8 цілих клітинок і 6 половинок: 8 + 3 = 11 см².', show(K, X) { T[622].state(K, X, 5); }},
    {t: 'Фігура г: прямокутник 6 · 3 = 18 см² без двох трикутників по 3 см²: 12 см².', show(K, X) { T[622].state(K, X, 10); }}]
});
T[622].flow.forEach((st, i) => { st.enter = (K, X) => T[622].state(K, X, i); });

// ---------------- 614: a rectangle 30 × 18 with a notch 6 × 4 cut from the top ----------------
T[614] = Object.assign({}, M5, {
  cond: 'Обчисліть периметр і площу многокутника, зображеного на рисунку 160 (розміри дано в сантиметрах).',
  steps: ['Розбираємось', 'Рамка', 'Периметр', 'Площа'],
  build(K) {
    const P = plan(K, 680, 470), X = {P}, k = 14, x0 = 130, y0 = 128, A = '#8fd3ff';
    P.el('rect', {x: 0, y: 0, width: 680, height: 470, fill: 'none'});
    X.title = P.pill(340, 30, '', '#d77bff', null, 30);
    const px = (x, y) => [x0 + x * k, y0 + y * k], pts = [[0, 0], [12, 0], [12, 4], [18, 4], [18, 0], [30, 0], [30, 18], [0, 18]];
    X.fill = P.el('polygon', {points: pts.map(q => px(...q).join(',')).join(' '), fill: '#1e3a5f', stroke: 'none'});
    X.notch = P.el('rect', {x: px(12, 0)[0], y: y0, width: 6 * k, height: 4 * k, fill: 'rgba(255,154,61,.35)', stroke: '#ff9a3d', 'stroke-width': 3, 'stroke-dasharray': '8 6'});
    X.frame = P.el('rect', {x: x0, y: y0, width: 30 * k, height: 18 * k, fill: 'none', stroke: '#ffc531', 'stroke-width': 4, 'stroke-dasharray': '10 7'});
    X.edge = P.el('polygon', {points: pts.map(q => px(...q).join(',')).join(' '), fill: 'none', stroke: '#c9d3df', 'stroke-width': 4, 'stroke-linejoin': 'round'});
    X.walls = P.el('path', {d: `M${px(12, 0)} L${px(12, 4)} M${px(18, 4)} L${px(18, 0)}`, stroke: '#ff6b6b', 'stroke-width': 8, 'stroke-linecap': 'round'});
    P.dim(x0, y0 - 18, x0 + 12 * k, y0 - 18, A); P.pill(x0 + 6 * k, y0 - 44, '12', A, null, 22);
    P.dim(x0 + 18 * k, y0 - 18, x0 + 30 * k, y0 - 18, A); P.pill(x0 + 24 * k, y0 - 44, '12', A, null, 22);
    P.pill(x0 + 15 * k, y0 + 4 * k + 22, '6', A, null, 20); P.pill(x0 + 18 * k + 30, y0 + 2 * k, '4', A, null, 20);
    P.dim(x0 - 18, y0, x0 - 18, y0 + 18 * k, A); P.pill(x0 - 52, y0 + 9 * k, '18', A, null, 22);
    X.bottom = P.pill(x0 + 15 * k, y0 + 18 * k + 30, '?', '#ff9a3d', null, 22);
    X.sLab = P.pill(x0 + 15 * k, y0 + 11 * k, 'S = ?', '#ff9a3d', null, 24);
    return X;
  },
  state(K, X, i) {
    const P = X.P;
    X.bottom.set(i >= 1 ? '12 + 6 + 12 = 30' : '?');
    P.show(X.frame, i >= 1 && i < 3 || i === 4 || i === 5); P.show(X.notch, i >= 4); P.show(X.walls, i === 2 || i === 3);
    P.show(X.sLab, i >= 4); X.sLab.set(i >= 6 ? 'S = 516 см²' : 'S = ?');
    notebook(K, X, i, [{to: 6, lines: [['Многокутник з вирізом', 0], ['Рамка: 30 × 18', 1], ['P рамки = (30 + 18) · 2 = 96 см', 2], ['P = 96 + 4 + 4 = 104 см', 4], ['S рамки = 540, S вирізу = 24', 5], ['S = 540 − 24 = 516 см²', 6]]}], 6);
  },
  flow: [
    {step: 1, kind: 'choice', say: 'Привіт! Фігура - прямокутник з вирізом зверху. Яка ширина фігури знизу?', opts: [
      {t: '12 + 6 + 12 = 30 см.', ok: true},
      {t: '12 + 12 = 24 см.', h: 'Не забудь виріз посередині: його ширина 6 см. Знизу фігура суцільна.'},
      {t: '18 см.', h: '18 см - це висота фігури, ліва сторона. Ширина знизу - 12 + 6 + 12.'}]},
    {step: 2, kind: 'input', say: 'Жовта рамка - прямокутник 30 × 18 без вирізу. Знайди його периметр.', okDelay: 700,
      fields: [{pre: '30 {+} 18 =', want: 48, hints: {12: 'Ти відняв. Довжину й ширину складаємо.'}, hint: '30 + 18 = ?'}, {pre: 'P = 48 {·} 2 =', post: 'см', want: 96, hints: {50: 'Ти додав 2. У рамці дві такі пари сторін - множимо на 2.'}, hint: '48 · 2 = ?'}]},
    {step: 3, kind: 'choice', say: 'Виріз забрав 6 см зверху, але дав дно 6 см і дві червоні стінки по 4 см. Як змінився периметр?', opts: [
      {t: 'Став більшим на 4 + 4 = 8 см.', ok: true},
      {t: 'Став меншим на 6 см.', h: 'Зверху 6 см забрали, але дно вирізу теж 6 см. А ще з\'явились дві стінки по 4 см.'},
      {t: 'Не змінився.', h: 'Дві червоні стінки по 4 см - нові частини краю. Периметр став більшим.'}]},
    {step: 3, kind: 'input', big: true, say: 'Додай до периметра рамки дві стінки вирізу.', okDelay: 700,
      fields: [{pre: 'P = 96 {+} 8 =', post: 'см', want: 104, hints: {88: 'Ти відняв. Стінки вирізу - нові частини краю, додаємо.'}, hint: '96 + 8 = ?'}]},
    {step: 4, kind: 'input', say: 'Площа: спершу вся рамка 30 × 18, потім виріз 6 × 4.', okDelay: 700,
      fields: [{pre: 'S рамки = 30 {·} 18 =', post: 'см²', want: 540, hints: {48: 'Ти додав. Площа - множимо сторони.'}, hint: '30 · 18 = 3 · 18 · 10.'}, {pre: 'S вирізу = 6 {·} 4 =', post: 'см²', want: 24, hints: {10: 'Ти додав. Площа - множимо сторони.'}, hint: '6 · 4 = ?'}]},
    {step: 4, kind: 'input', big: true, say: 'Виріз - порожнє місце. Забери його площу від площі рамки.', okDelay: 700,
      fields: [{pre: 'S = 540 {−} 24 =', post: 'см²', want: 516, hints: {564: 'Ти додав. Виріз забираємо.'}, hint: '540 − 24 = 540 − 20 − 4.'}]}
  ],
  done: 'Периметр многокутника - 104 см, площа - 516 см².',
  solution: '1) 12 + 6 + 12 = 30 (см) - ширина.<br>2) (30 + 18) · 2 = 96 (см) - периметр рамки; P = 96 + 4 + 4 = <b>104 см</b>.<br>3) 30 · 18 = 540 (см²); 6 · 4 = 24 (см²); S = 540 − 24 = <b>516 см²</b>.',
  recap: {1: 'Ширина: 12 + 6 + 12 = <b>30</b> см', 2: 'P рамки = <b>96</b> см', 3: 'P = <b>104</b> см', 4: 'S = <b>516</b> см²'},
  ex: [
    {t: 'Фігура - прямокутник 30 × 18 з вирізом 6 × 4.', show(K, X) { T[614].state(K, X, 1); }},
    {t: 'Периметр рамки 96 см, і ще дві червоні стінки по 4 см: 104 см.', show(K, X) { T[614].state(K, X, 3); }},
    {t: 'Площа: 30 · 18 − 6 · 4 = 540 − 24 = 516 см².', show(K, X) { T[614].state(K, X, 6); }}]
});
T[614].flow.forEach((st, i) => { st.enter = (K, X) => T[614].state(K, X, i); });

})();

