import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const $ = s => document.querySelector(s);
const show = $('#show'), stage = $('#stage'), host = $('#scene'), call = $('#call'), intro = $('#intro'), hint = $('#hint'), more = $('#more'), actn = $('#actname');
const mobile = () => innerWidth <= 760;

/* ---------- renderer ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile() ? 1.5 : 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(renderer.domElement);
renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y';

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 4, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0x8a6bff, 2.2); rim.position.set(-4, 2, -3); scene.add(rim);
const fill = new THREE.DirectionalLight(0x2fd6c8, 0.9); fill.position.set(4, -2, 2); scene.add(fill);

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0, 7.2);

/* ---------- canvas textures ---------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function pcbTex(seed = 7, labels = []) {
  return canvasTex(1024, 1024, (g, w, h) => {
    const r = rnd(seed);
    g.fillStyle = '#0b1726'; g.fillRect(0, 0, w, h);
    // ground plane texture
    g.fillStyle = 'rgba(255,255,255,.015)'; for (let i = 0; i < 2600; i++) g.fillRect(r() * w, r() * h, 2, 2);
    // traces
    g.lineCap = 'round';
    for (let i = 0; i < 160; i++) {
      g.strokeStyle = `rgba(214,170,78,${0.25 + r() * 0.35})`; g.lineWidth = 1.5 + r() * 2.5;
      let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { if (r() > .5) x += (r() - .5) * 260; else y += (r() - .5) * 260; g.lineTo(x, y); const d = (r() - .5) * 60; g.lineTo(x + d, y + Math.abs(d)); }
      g.stroke();
    }
    // vias
    for (let i = 0; i < 420; i++) { const x = r() * w, y = r() * h; g.fillStyle = '#d6aa4e'; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); g.fillStyle = '#0b1726'; g.beginPath(); g.arc(x, y, 1.4, 0, 7); g.fill(); }
    // smd components
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = r() > .5; g.fillStyle = r() > .5 ? '#2a2d33' : '#6b4a2a'; g.fillRect(x, y, s ? 14 : 7, s ? 7 : 14); g.fillStyle = '#cfd3d8'; g.fillRect(x, y, s ? 3 : 7, s ? 7 : 3); g.fillRect(x + (s ? 11 : 0), y + (s ? 0 : 11), s ? 3 : 7, s ? 7 : 3); }
    // silkscreen
    g.fillStyle = 'rgba(230,235,240,.55)'; g.font = '600 22px IBM Plex Mono, monospace';
    labels.forEach(([t, x, y]) => g.fillText(t, x * w, y * h));
    g.strokeStyle = 'rgba(214,170,78,.6)'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
  });
}
function wallTex(hue = 265, clock = true, ratio = 2) {
  return canvasTex(512, Math.round(512 * ratio), (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, `hsl(${hue},70%,22%)`); gr.addColorStop(.45, `hsl(${hue - 40},80%,42%)`); gr.addColorStop(.75, `hsl(${hue - 95},80%,46%)`); gr.addColorStop(1, `hsl(${hue - 150},70%,30%)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const rg = g.createRadialGradient(w * .7, h * .3, 10, w * .7, h * .3, w * .9); rg.addColorStop(0, 'rgba(255,255,255,.28)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(255,255,255,${.05 + i * .02})`; g.lineWidth = 40 - i * 6; g.beginPath(); g.moveTo(-50, h * (.55 + i * .06)); g.bezierCurveTo(w * .3, h * (.35 + i * .05), w * .7, h * (.8 - i * .04), w + 50, h * (.5 + i * .05)); g.stroke(); }
    if (clock) { g.fillStyle = 'rgba(255,255,255,.95)'; g.font = `700 ${Math.round(w * .26)}px Oswald, sans-serif`; g.textAlign = 'center'; g.fillText('10:00', w / 2, h * .26); g.font = `500 ${Math.round(w * .055)}px Onest, sans-serif`; g.fillText('пятница, 4 декабря', w / 2, h * .31); }
  });
}
function labelTex(lines, bg = '#15171a') {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f5c800'; g.fillRect(0, h - 34, w, 34);
    g.fillStyle = '#0a0b0d'; for (let x = 0; x < w; x += 34) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 17, h - 34); g.lineTo(x + 34, h - 34); g.lineTo(x + 17, h); g.fill(); }
    g.fillStyle = '#cfd3d8'; g.font = '600 34px IBM Plex Mono, monospace'; lines.forEach((t, i) => g.fillText(t, 28, 62 + i * 44));
  });
}
function keysTex() {
  return canvasTex(1024, 640, (g, w, h) => {
    g.fillStyle = '#2b2e33'; g.fillRect(0, 0, w, h);
    const kw = 62, kh = 54, gap = 8, ox = 40, oy = 34;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) {
      if (r === 5 && c > 3 && c < 10) continue;
      const x = ox + c * (kw + gap), y = oy + r * (kh + gap);
      g.fillStyle = '#121316'; roundRect(g, x, y, kw, kh, 8); g.fill();
      g.fillStyle = 'rgba(255,255,255,.05)'; roundRect(g, x + 2, y + 2, kw - 4, 10, 6); g.fill();
    }
    g.fillStyle = '#121316'; roundRect(g, ox + 4 * (kw + gap), oy + 5 * (kh + gap), 6 * kw + 5 * gap, kh, 8); g.fill();
    g.fillStyle = '#34383e'; roundRect(g, w * .33, h * .64, w * .34, h * .32, 14); g.fill();
  });
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------- materials ---------- */
const M = {
  alu: () => new THREE.MeshStandardMaterial({ color: 0xa7adb5, metalness: 1, roughness: 0.32 }),
  ti: () => new THREE.MeshStandardMaterial({ color: 0x6b7078, metalness: 1, roughness: 0.28 }),
  darkAlu: () => new THREE.MeshStandardMaterial({ color: 0x3a3e45, metalness: 0.9, roughness: 0.38 }),
  plastic: () => new THREE.MeshStandardMaterial({ color: 0x17191c, metalness: 0.1, roughness: 0.55 }),
  rubber: () => new THREE.MeshStandardMaterial({ color: 0x0d0e10, metalness: 0, roughness: 0.85 }),
  gold: () => new THREE.MeshStandardMaterial({ color: 0xd2a94f, metalness: 1, roughness: 0.25 }),
  copper: () => new THREE.MeshStandardMaterial({ color: 0xc8763a, metalness: 1, roughness: 0.26 }),
  shield: () => new THREE.MeshStandardMaterial({ color: 0xc3c8cf, metalness: 1, roughness: 0.2 }),
  chip: () => new THREE.MeshStandardMaterial({ color: 0x1b1c20, metalness: 0.2, roughness: 0.35 }),
  backGlass: c => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.15, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, iridescence: 0.7, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 600] }),
  lens: () => new THREE.MeshPhysicalMaterial({ color: 0x05060a, metalness: 0.2, roughness: 0.05, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6 }),
  clear: () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.16, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false }),
  screen: tex => new THREE.MeshPhysicalMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.15, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }),
  pcb: tex => new THREE.MeshStandardMaterial({ map: tex, metalness: 0.25, roughness: 0.45 }),
  label: tex => new THREE.MeshStandardMaterial({ map: tex, metalness: 0.1, roughness: 0.6 }),
};
const RB = (w, h, d, r, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function mesh(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; }
function roundedShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function frameGeo(w, h, r, t, d) { const s = roundedShape(w, h, r); const hole = roundedShape(w - 2 * t, h - 2 * t, Math.max(0.01, r - t)); s.holes.push(hole); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 24 }); g.translate(0, 0, -d / 2); return g; }
function chipOn(group, x, y, z, w, h, d, label) { const c = mesh(RB(w, h, d, 0.006, 2), M.chip(), x, y, z); group.add(c); if (label) { const t = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#1b1c20'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(220,225,230,.65)'; g.font = '700 46px IBM Plex Mono, monospace'; g.textAlign = 'center'; g.fillText(label, W / 2, H / 2 + 16); }); const p = mesh(new THREE.PlaneGeometry(w * .86, h * .86), new THREE.MeshStandardMaterial({ map: t, roughness: .4 }), x, y, z + d / 2 + 0.0005); group.add(p); } return c; }
function fanMesh(r, d) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.06, d * .5, 40, 1, true), M.darkAlu())); const hub = mesh(new THREE.CylinderGeometry(r * .28, r * .28, d, 32), M.plastic()); g.add(hub); const blades = new THREE.Group(); for (let i = 0; i < 11; i++) { const b = mesh(new THREE.BoxGeometry(r * .68, d * .35, r * .16), M.plastic()); b.position.x = r * .58; b.rotation.x = 0.5; const piv = new THREE.Group(); piv.rotation.y = i / 11 * Math.PI * 2; piv.add(b); blades.add(piv); } g.add(blades); g.userData.spin = blades; return g; }

/* ---------- devices ---------- */
function part(name, info, objs, dir) { const g = new THREE.Group(); objs.forEach(o => g.add(o)); g.userData = { name, ...info, dir }; return g; }

function buildPhone() {
  const W = .78, H = 1.6, R = .12;
  const P = [];
  // back glass + camera island
  const back = mesh(RB(W, H, .03, R), M.backGlass(0x2b2052), 0, 0, 0);
  const island = mesh(RB(.36, .36, .03, .09), M.backGlass(0x3a2c6e), -.17, .53, -.028);
  const lenses = [[-.25, .61], [-.09, .61], [-.25, .45]].map(([x, y]) => { const gg = new THREE.Group(); const ring = mesh(new THREE.CylinderGeometry(.068, .068, .03, 40), M.ti()); ring.rotation.x = Math.PI / 2; const gl = mesh(new THREE.CylinderGeometry(.055, .055, .031, 40), M.lens()); gl.rotation.x = Math.PI / 2; gg.add(ring, gl); gg.position.set(x, y, -.05); return gg; });
  const flash = mesh(new THREE.CylinderGeometry(.02, .02, .03, 20), M.shield(), -.09, .45, -.045); flash.rotation.x = Math.PI / 2;
  P.push(part('Задняя крышка', { t: 'Трещины и сколы стекла крышки и камер — меняем аккуратно. Частый запрос: задняя панель iPhone 14 Pro.', p: 'после осмотра', s: 'Другое' }, [back, island, ...lenses, flash], -1.5));
  // battery
  const bat = mesh(RB(.56, .72, .035, .03), M.plastic(), .02, -.28, 0);
  const batl = mesh(new THREE.PlaneGeometry(.5, .25), M.label(labelTex(['Li-ion  3.85 V', '3110 mAh'])), .02, -.2, .0181);
  P.push(part('Аккумулятор', { t: 'Быстро садится, выключается на холоде, ёмкость 82% и ниже. Ставим оригинальную батарею без уведомлений о замене.', p: 'iPhone X — 2 990 ₽', s: 'Батарея' }, [bat, batl], -.9));
  // logic board
  const bg = new THREE.Group();
  const board = mesh(RB(.66, .58, .016, .03, 2), M.pcb(pcbTex(11, [['U1 SoC', .34, .2], ['NAND', .68, .56], ['PMU', .1, .8]])), 0, .44, 0);
  bg.add(board);
  chipOn(bg, -.04, .5, .014, .19, .19, .02, 'A13');
  chipOn(bg, .2, .52, .012, .12, .09, .014, 'NAND');
  chipOn(bg, .2, .34, .012, .1, .08, .012, 'PMU');
  const sh = mesh(RB(.2, .12, .012, .005, 2), M.shield(), -.18, .3, .012); bg.add(sh);
  const fpc = mesh(new THREE.BoxGeometry(.06, .3, .004), new THREE.MeshStandardMaterial({ color: 0xb8741f, roughness: .45, metalness: .2 }), .29, .05, .004); bg.add(fpc);
  P.push(part('Плата и процессор', { t: 'Не включается, отвал процессора, реболл чипов, оторванные пятаки после падения. Работаем под микроскопом.', p: 'данные iPhone Xs — 3 000 ₽', s: 'Не включается' }, [bg], -.3));
  // charge port
  const port = new THREE.Group(); port.add(mesh(RB(.24, .055, .04, .02, 2), M.ti(), 0, -.765, 0)); port.add(mesh(new THREE.BoxGeometry(.14, .012, .042), M.gold(), 0, -.765, 0));
  const flex = mesh(new THREE.BoxGeometry(.05, .26, .004), new THREE.MeshStandardMaterial({ color: 0xb8741f, roughness: .45 }), .1, -.62, 0); port.add(flex);
  P.push(part('Разъём зарядки', { t: 'Не заряжается или только под углом, после воды. Чистим, восстанавливаем или меняем плату разъёма.', p: 'после жидкости — от 1 500 ₽', s: 'Не заряжается' }, [port], .3));
  // frame + speakers
  const fr = mesh(frameGeo(W + .02, H + .02, R + .01, .035, .07), M.ti());
  const btns = [[.41, .3, .14], [.41, .55, .07], [-.41, .5, .1], [-.41, .34, .1]].map(([x, y, l]) => mesh(RB(.016, l, .03, .006, 2), M.ti(), x, y, 0));
  const grill = mesh(new THREE.BoxGeometry(.18, .012, .02), M.rubber(), 0, .77, .02);
  P.push(part('Рамка и динамики', { t: 'Тихо слышно собеседника — забилась сетка или умер динамик. Замена занимает около 2,5 часа.', p: 'динамик iPhone 11 — 2 000 ₽', s: 'Другое' }, [fr, ...btns, grill], .9));
  // display
  const disp = new THREE.Group();
  disp.add(mesh(RB(W - .01, H - .01, .02, R - .005), M.rubber()));
  const scr = mesh(new THREE.PlaneGeometry(W - .06, H - .06), M.screen(wallTex(270, true, (H - .06) / (W - .06))), 0, 0, .0105); disp.add(scr);
  disp.add(mesh(RB(.2, .055, .004, .027, 2), M.rubber(), 0, .7, .012));
  P.push(part('Дисплей и стекло', { t: 'Разбито стекло, полосы, пятна, не реагирует на касания. Стекло на Apple меняем без ошибки о неоригинальной запчасти.', p: 'стекло — от 2 000 ₽', s: 'Разбит экран' }, [disp], 1.5));
  // film
  const film = mesh(RB(W - .02, H - .02, .006, R - .01), M.clear());
  P.push(part('Защитная плёнка', { t: 'Защита экрана и корпуса. Есть толстая антигравийная — из автомобильного материала, не добавляет толщины.', p: 'плёнка — 600 ₽', s: 'Другое' }, [film], 2.1));
  // base z for assembled
  const zA = [-.045, -.012, -.006, 0, 0, .03, .045];
  P.forEach((p, i) => { p.userData.base = new THREE.Vector3(0, 0, zA[i]); });
  return { name: 'Телефон', form: 'Телефон', parts: P, axis: new THREE.Vector3(0, 0, 1), gap: .34, fit: 2.5,
    poseA: new THREE.Euler(.08, -.42, 0), poseE: new THREE.Euler(-1.05, 0, .62, 'XYZ') };
}

function buildLaptop() {
  const W = 1.7, D = 1.12; const P = [];
  const bottom = new THREE.Group(); bottom.add(mesh(RB(W, .05, D, .04), M.alu()));
  for (let i = 0; i < 16; i++) bottom.add(mesh(new THREE.BoxGeometry(.03, .052, .22), M.rubber(), -.35 + i * .05, 0, -.28));
  [[-.75, -.48], [.75, -.48], [-.75, .48], [.75, .48]].forEach(([x, z]) => { const f = mesh(new THREE.CylinderGeometry(.03, .03, .06, 20), M.rubber(), x, -.01, z); bottom.add(f); });
  P.push(part('Корпус и петли', { t: 'Выломанные петли, треснувший корпус. Восстанавливаем петли, не портя внешний вид, — с гарантией до года.', p: 'петли — 1 500 ₽', s: 'Сломаны петли' }, [bottom], 0));
  const bat = new THREE.Group(); [-.42, 0, .42].forEach(x => bat.add(mesh(RB(.38, .045, .34, .03), M.plastic(), x, 0, .3))); bat.add(mesh(new THREE.PlaneGeometry(.34, .17), M.label(labelTex(['Li-ion 11.55 V', '57 Wh'])), 0, .0231, .3)); bat.children.at(-1).rotation.x = -Math.PI / 2;
  P.push(part('Аккумулятор', { t: 'Не держит заряд, вздулся, ноутбук работает только от сети. Проверим и подберём замену.', p: 'после осмотра', s: 'Другое' }, [bat], 1));
  const mb = new THREE.Group(); const pb = mesh(RB(1.45, .018, .52, .03, 2), M.pcb(pcbTex(21, [['CPU', .36, .3], ['GPU', .58, .3], ['VRM', .8, .2], ['EC', .1, .8]])), 0, 0, -.2); mb.add(pb);
  const cpu = chipOn(mb, -.2, .03, -.2, .2, .2, .03, ''); cpu.rotation.x = -Math.PI / 2; const gpu = chipOn(mb, .16, .03, -.2, .24, .22, .03, ''); gpu.rotation.x = -Math.PI / 2;
  mb.add(mesh(RB(.12, .028, .12, .004, 2), M.shield(), -.2, .045, -.2)); mb.add(mesh(RB(.16, .028, .14, .004, 2), M.shield(), .16, .045, -.2));
  for (let i = 0; i < 6; i++) mb.add(mesh(RB(.05, .03, .05, .006, 2), M.chip(), .45 + (i % 3) * .07, .02, -.32 + Math.floor(i / 3) * .08));
  mb.add(mesh(RB(.32, .02, .08, .005, 2), M.chip(), -.5, .02, -.36)); mb.add(mesh(RB(.32, .02, .08, .005, 2), M.chip(), -.5, .02, -.24));
  P.push(part('Материнская плата', { t: 'Не включается, после воды, после другого сервиса, где отказали. Компонентный ремонт, первичная диагностика бесплатная.', p: 'от 1 000 ₽', s: 'Не включается' }, [mb], 2));
  const cool = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-.58, 0, -.2), new THREE.Vector3(-.3, 0, -.24), new THREE.Vector3(0, 0, -.2), new THREE.Vector3(.3, 0, -.16), new THREE.Vector3(.58, 0, -.2)]);
  [0, .05].forEach(o => { const t = mesh(new THREE.TubeGeometry(curve, 64, .018, 12), M.copper(), 0, 0, o); cool.add(t); });
  cool.add(mesh(RB(.2, .012, .18, .004, 2), M.copper(), -.2, -.01, -.2)); cool.add(mesh(RB(.24, .012, .2, .004, 2), M.copper(), .16, -.01, -.2));
  const f1 = fanMesh(.15, .05); f1.position.set(-.62, 0, -.2); const f2 = fanMesh(.15, .05); f2.position.set(.62, 0, -.2); cool.add(f1, f2);
  for (let i = 0; i < 10; i++) { cool.add(mesh(new THREE.BoxGeometry(.006, .05, .14), M.copper(), -.82 + i * .012, 0, -.42)); cool.add(mesh(new THREE.BoxGeometry(.006, .05, .14), M.copper(), .71 + i * .012, 0, -.42)); }
  cool.userData.fans = [f1.userData.spin, f2.userData.spin];
  P.push(part('Охлаждение', { t: 'Греется, шумит, тормозит. Чистка, термопаста, термопрокладки — даже на моделях, которые другие не берут.', p: 'от 1 000 ₽', s: 'Греется, шумит' }, [cool], 3));
  const ssd = new THREE.Group(); ssd.add(mesh(RB(.36, .012, .09, .006, 2), M.pcb(pcbTex(31)), .45, 0, .02)); const s1 = chipOn(ssd, .4, .012, .02, .1, .07, .012, ''); s1.rotation.x = -Math.PI / 2; const s2 = chipOn(ssd, .52, .012, .02, .08, .07, .012, ''); s2.rotation.x = -Math.PI / 2; ssd.add(mesh(new THREE.BoxGeometry(.03, .013, .08), M.gold(), .64, 0, .02));
  P.push(part('SSD и данные', { t: 'Пропали данные, диск не определяется, перегрев. Ставим термопрокладку на SSD, переносим данные.', p: 'после осмотра', s: 'Другое' }, [ssd], 3.6));
  const deck = new THREE.Group(); deck.add(mesh(RB(W, .03, D, .04), M.darkAlu()));
  const kb = mesh(new THREE.PlaneGeometry(1.42, .9), new THREE.MeshStandardMaterial({ map: keysTex(), roughness: .6, metalness: .2 }), 0, .0155, -.06); kb.rotation.x = -Math.PI / 2; deck.add(kb);
  P.push(part('Клавиатура', { t: 'Залили чаем, западают кнопки, не работает тачпад. Чистим после жидкости или меняем.', p: 'от 1 000 ₽', s: 'Попала вода' }, [deck], 4.4));
  const lid = new THREE.Group(); const lidPivot = new THREE.Group(); lid.add(lidPivot);
  const lidBody = mesh(RB(W, .03, D - .04, .04), M.alu(), 0, 0, -(D - .04) / 2); lidPivot.add(lidBody);
  const lscr = mesh(new THREE.PlaneGeometry(W - .1, D - .16), M.screen(wallTex(220, false, (D - .16) / (W - .1))), 0, .0155, -(D - .04) / 2 + .02); lscr.rotation.x = -Math.PI / 2; lidPivot.add(lscr);
  lid.position.set(0, 0, -D / 2); lid.userData.pivot = lidPivot; lid.userData.edgeHost = lidPivot; lid.userData.edgeBox = [W + .03, .06, D - .01, 0, 0, -(D - .04) / 2];
  P.push(part('Экран', { t: 'Разбита матрица, полосы, нет подсветки. Подберём матрицу под вашу модель.', p: 'после осмотра', s: 'Другое' }, [lid], 5.4));
  const yA = [0, .035, .045, .065, .06, .09, .105];
  P.forEach((p, i) => { p.userData.base = new THREE.Vector3(0, yA[i], 0); });
  return { name: 'Ноутбук', form: 'Ноутбук', parts: P, axis: new THREE.Vector3(0, 1, 0), gap: .22, fit: 3.1, lid,
    poseA: new THREE.Euler(.5, -.55, 0), poseE: new THREE.Euler(.62, -.62, 0), center: new THREE.Vector3(0, -.55, 0) };
}

function buildConsole() {
  const W = 1.95, H = .8; const P = [];
  const backShell = new THREE.Group(); backShell.add(mesh(RB(W, H, .07, .3), M.plastic())); [[-.86, .3], [.86, .3]].forEach(([x, y]) => backShell.add(mesh(RB(.18, .1, .06, .04), M.plastic(), x, y + .06, -.02)));
  P.push(part('Корпус и курки', { t: 'Треснул корпус, разболтались кнопки и курки. Разберём и восстановим.', p: 'после осмотра', s: 'Другая приставка' }, [backShell], -1.4));
  const bat = new THREE.Group(); bat.add(mesh(RB(.62, .32, .035, .03), M.plastic(), 0, -.12, 0)); const bl = mesh(new THREE.PlaneGeometry(.5, .22), M.label(labelTex(['Li-ion 7.7 V', '40 Wh'])), 0, -.12, .0181); bat.add(bl);
  P.push(part('Аккумулятор', { t: 'Быстро садится или не заряжается. Проверим питание и батарею.', p: 'после осмотра', s: 'Другая приставка' }, [bat], -.8));
  const mb = new THREE.Group(); mb.add(mesh(RB(.74, .3, .016, .03, 2), M.pcb(pcbTex(41, [['APU', .45, .4]])), 0, .18, 0)); chipOn(mb, 0, .18, .014, .17, .17, .02, 'APU'); chipOn(mb, -.24, .2, .012, .1, .08, .012, 'RAM'); chipOn(mb, .25, .2, .012, .1, .1, .012, 'SSD');
  P.push(part('Плата и APU', { t: 'Не включается, нет изображения, перегрев. Ремонтируем Steam Deck и Steam Deck OLED на уровне платы.', p: 'Steam Deck — от 2 490 ₽', s: 'Steam Deck' }, [mb], -.2));
  const fan = fanMesh(.15, .04); fan.rotation.x = Math.PI / 2; fan.position.set(.58, .1, 0); const fanG = new THREE.Group(); fanG.add(fan); fanG.userData.fans = [fan.userData.spin];
  P.push(part('Вентилятор', { t: 'Гудит, свистит, греется. Чистка и замена вентилятора.', p: 'после осмотра', s: 'Steam Deck' }, [fanG], .4));
  const scr = new THREE.Group(); scr.add(mesh(RB(1.04, .62, .02, .04), M.rubber())); scr.add(mesh(new THREE.PlaneGeometry(.98, .56), M.screen(wallTex(300, false, .56 / .98)), 0, 0, .0105));
  P.push(part('Экран', { t: 'Разбит дисплей, не работает сенсор. Меняем экран и стекло.', p: 'после осмотра', s: 'Steam Deck' }, [scr], 1));
  const front = new THREE.Group(); front.add(mesh(frameGeo(W, H, .3, .14, .045), M.plastic()));
  const leftBody = mesh(RB(.36, H - .02, .045, .16), M.plastic(), -.78, 0, 0), rightBody = mesh(RB(.36, H - .02, .045, .16), M.plastic(), .78, 0, 0); front.add(leftBody, rightBody);
  [[-.78, .16], [.78, .16]].forEach(([x, y]) => { const base = mesh(new THREE.CylinderGeometry(.09, .09, .03, 32), M.rubber(), x, y, .04); base.rotation.x = Math.PI / 2; const cap = mesh(new THREE.CylinderGeometry(.075, .07, .06, 32), M.plastic(), x, y, .08); cap.rotation.x = Math.PI / 2; front.add(base, cap); });
  [[0, .06], [.06, 0], [0, -.06], [-.06, 0]].forEach(([dx, dy]) => front.add(mesh(new THREE.SphereGeometry(.028, 20, 12), M.darkAlu(), .78 + dx, -.16 + dy, .03)));
  front.add(mesh(RB(.13, .04, .03, .01, 2), M.rubber(), -.78, -.16, .03), mesh(RB(.04, .13, .03, .01, 2), M.rubber(), -.78, -.16, .03));
  P.push(part('Стики и кнопки', { t: 'Стик дрейфует, кнопки залипают. Меняем модули стиков.', p: 'после осмотра', s: 'Геймпад' }, [front], 1.6));
  const zA = [-.035, -.01, -.005, 0, .02, .03];
  P.forEach((p, i) => { p.userData.base = new THREE.Vector3(0, 0, zA[i]); });
  return { name: 'Приставка', form: 'Приставка', parts: P, axis: new THREE.Vector3(0, 0, 1), gap: .3, fit: 2.6,
    poseA: new THREE.Euler(.12, -.38, 0), poseE: new THREE.Euler(-1.0, 0, .45, 'XYZ') };
}

const DEVICES = [buildPhone(), buildLaptop(), buildConsole()];
const root = new THREE.Group(); scene.add(root);
DEVICES.forEach(d => { d.group = new THREE.Group(); d.inner = new THREE.Group(); d.group.add(d.inner); d.parts.forEach(p => d.inner.add(p)); if (d.center) d.inner.position.copy(d.center); d.group.visible = false; root.add(d.group);
  // highlight edges per part
  d.parts.forEach(p => { const lidObj = p.children.find(c => c.userData && c.userData.edgeHost); if (lidObj) { const [sx, sy, sz, ex, ey, ez] = lidObj.userData.edgeBox; const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(sx, sy, sz)), new THREE.LineBasicMaterial({ color: 0xf5c800, transparent: true, opacity: 0 })); e.position.set(ex, ey, ez); lidObj.userData.edgeHost.add(e); p.userData.edge = e; return; } const box = new THREE.Box3().setFromObject(p); const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()); const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x + .03, size.y + .03, size.z + .03)), new THREE.LineBasicMaterial({ color: 0xf5c800, transparent: true, opacity: 0 })); e.position.copy(c).sub(p.position); p.add(e); p.userData.edge = e; });
});

/* ---------- interaction ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let hoverIdx = -1, manual = -1, manualAct = -1;
function pickAt(cx, cy) { const r = renderer.domElement.getBoundingClientRect(); ptr.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera); const D = DEVICES[cur]; const hit = ray.intersectObjects(D.parts, true).find(h => h.object.type === 'Mesh'); if (!hit) return -1; let o = hit.object; while (o && !D.parts.includes(o)) o = o.parent; return D.parts.indexOf(o); }
renderer.domElement.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || expl < .55) { hoverIdx = -1; return; } hoverIdx = pickAt(e.clientX, e.clientY); renderer.domElement.style.cursor = hoverIdx >= 0 ? 'pointer' : ''; if (hoverIdx >= 0) { manual = hoverIdx; manualAct = cur; } });
renderer.domElement.addEventListener('click', e => { if (expl < .55) return; const i = pickAt(e.clientX, e.clientY); if (i >= 0) { manual = i; manualAct = cur; } });

/* ---------- scroll timeline with smoothing ---------- */
const N = DEVICES.length, ACT = 1.8, TAIL = .8;
function size() { show.style.height = ((N * ACT + TAIL) * innerHeight + innerHeight) + 'px'; const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
size(); addEventListener('resize', size);
let cur = -1, Ps = 0, expl = 0, active = -1;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, cl = t => Math.max(0, Math.min(1, t)), lerp = (a, b, t) => a + (b - a) * t;
function setAct(k) { if (k === cur) return; DEVICES.forEach((d, i) => d.group.visible = i === k); cur = k; manual = -1; active = -2; const D = DEVICES[k];
  $('#actt').textContent = D.name; $('#actn').textContent = (k + 1) + ' / ' + N; $('#cdev').textContent = D.name;
  $('#cdots').innerHTML = D.parts.map(p => `<button type="button" aria-label="${p.userData.name}" aria-pressed="false"></button>`).join('');
  [...$('#cdots').children].forEach((b, i) => b.onclick = () => { manual = i; manualAct = cur; }); }
function setActive(i) { if (i === active) return; active = i; const D = DEVICES[cur];
  [...$('#cdots').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  if (i < 0) return; const u = D.parts[i].userData; $('#cname').textContent = u.name; $('#ctext').textContent = u.t; $('#cprice').textContent = u.p;
  $('#cbtn').onclick = () => { window.drfixPick && window.drfixPick(D.form, u.s); }; }
const tmpE = new THREE.Euler(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), q = new THREE.Quaternion();
let last = performance.now(), visible = true;
new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting), { rootMargin: '100px' }).observe(show);
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!visible) return;
  const target = Math.max(0, (scrollY - show.offsetTop) / innerHeight);
  Ps += (target - Ps) * (1 - Math.pow(.0009, dt)); // smooth, frame-rate independent
  const P = Ps, mob = mobile();
  let k = Math.min(N - 1, Math.floor(P / ACT)), qq = (P - k * ACT) / ACT; const closing = P > N * ACT; if (closing) { k = N - 1; qq = 1; }
  setAct(k); const D = DEVICES[k];
  const fin = k === 0 ? 1 : ease(cl(qq / .16)), fout = closing ? 1 - ease(cl((P - N * ACT) / TAIL * 1.4)) : (k === N - 1 ? 1 : 1 - ease(cl((qq - .86) / .14)));
  expl = ease(cl((qq - .16) / .24)) * (1 - ease(cl((qq - .72) / .14)));
  // placement
  const vis = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z, visW = vis * camera.aspect;
  const s = mob ? Math.min(visW * .82 / D.fit, vis * .5 / D.fit) : Math.min(vis * .7 / D.fit, visW * .5 / D.fit);
  const intr = ease(cl(P / .3));
  const x = mob ? 0 : (k === 0 ? lerp(visW * .16, -visW * .07, intr) : -visW * .07), y = mob ? vis * (k === 0 ? lerp(.17, .09, intr) : .09) : 0;
  const t = now / 1000, idle = 1 - expl;
  D.group.position.set(x + (1 - fin) * visW * .8 - (1 - fout) * visW * .8, y + Math.sin(t * 1.1) * .03 * idle, 0);
  D.group.scale.setScalar(s * (.85 + .15 * Math.min(fin, fout)));
  qa.setFromEuler(tmpE.set(D.poseA.x + Math.sin(t * .7) * .05 * idle, D.poseA.y + Math.sin(t * .5) * .12 * idle - (1 - fin) * .9 + (1 - fout) * .9, D.poseA.z));
  qb.setFromEuler(D.poseE); q.slerpQuaternions(qa, qb, expl); D.group.quaternion.copy(q);
  // active part
  const n = D.parts.length; let ai = -1;
  if (expl > .55) { ai = (manual >= 0 && manualAct === k) ? manual : n - 1 - Math.min(n - 1, Math.floor(cl((qq - .4) / .32) * n)); }
  D.parts.forEach((p, i) => { const off = (p.userData.dir) * D.gap * expl + (i === ai ? D.gap * .35 : 0); p.position.copy(p.userData.base).addScaledVector(D.axis, off); const e = p.userData.edge; e.material.opacity += ((i === ai ? .95 : 0) - e.material.opacity) * .2; });
  if (D.lid) { const pv = D.lid.userData.pivot; pv.rotation.x = lerp(1.25, .3, expl); }
  D.parts.forEach(p => p.traverse(o => { if (o.userData.fans) o.userData.fans.forEach(f => f.rotation.y += dt * (2 + expl * 10)); }));
  setActive(ai);
  call.classList.toggle('on', ai >= 0);
  intro.classList.toggle('out', P > .12); hint.classList.toggle('out', P > .05);
  actn.classList.toggle('on', P > .12 && !closing && !(mob && ai >= 0));
  more.classList.toggle('on', closing && P > N * ACT + .3);
  renderer.render(scene, camera);
}
setAct(0); requestAnimationFrame(frame);
