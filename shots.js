(() => {
const $ = s => document.querySelector(s);
const B = 'https://i';
const SH = [
 {u:'7.photo.2gis.com/photo-gallery/c2e1a487-5e19-41cf-a9e6-6079eb7dbf3e_1920x.jpg', o:'50% 40%', intro:true},
 {u:'0.photo.2gis.com/images/branch/0/30258560106828065_dffe_1920x.jpg', o:'50% 50%', tag:'Плата и процессор', n:'Отвал чипа, реболл, пятаки 0,5 мм', t:'Не включается после падения или воды — смотрим под микроскопом и восстанавливаем, а не меняем плату целиком.', p:'данные iPhone Xs — 3 000 ₽', d:'Телефон', s:'Не включается'},
 {u:'4.photo.2gis.com/images/branch/0/30258560106032420_37b7_1920x.jpg', o:'50% 50%', tag:'Разъём зарядки', n:'Не заряжается или только под углом', t:'Чистим, восстанавливаем контакты или меняем плату разъёма. Часто — за пару часов.', p:'после воды — от 1 500 ₽', d:'Телефон', s:'Не заряжается'},
 {u:'6.photo.2gis.com/images/branch/0/30258560106726521_3a01_1920x.jpg', o:'50% 55%', tag:'Телефоны', n:'Стекло, батарея, динамики', t:'Стекло Apple без ошибки о неоригинальной запчасти, оригинальные батареи без уведомлений.', p:'стекло — от 2 000 ₽', d:'Телефон', s:'Разбит экран'},
 {u:'6.photo.2gis.com/photo-gallery/4154048d-15ad-4d2d-8085-afdccbcabade_1920x.jpg', o:'50% 45%', tag:'Ноутбуки и ПК', n:'Видеокарты, платы, охлаждение', t:'Ремонт после воды и после других сервисов. Первичная диагностика ноутбуков бесплатная.', p:'от 1 000 ₽', d:'Ноутбук', s:'Не включается'},
 {u:'2.photo.2gis.com/images/branch/0/30258560106271344_353d_1920x.jpg', o:'50% 50%', tag:'Планшеты и приставки', n:'iPad, Steam Deck, геймпады', t:'Экраны, питание, стики. Планшеты — с гарантией до 90 дней.', p:'Steam Deck — от 2 490 ₽', d:'Приставка', s:'Steam Deck'}
];
const scene = $('#scene');
scene.innerHTML = SH.map((s, i) => `<div class="shot" data-i="${i}"><img src="${B + s.u}" alt="" ${i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" style="object-position:${s.o}"></div>`).join('') + '<div class="vign"></div><svg class="reticle" viewBox="0 0 200 200" aria-hidden="true"><g stroke="rgba(245,200,0,.7)" stroke-width=".5" fill="none"><path d="M100 30v140M30 100h140"/><circle cx="100" cy="100" r="34"/></g><path d="M118 160h30" stroke="rgba(245,200,0,.85)" stroke-width="1"/><text x="120" y="156" fill="rgba(245,200,0,.9)" font-family="IBM Plex Mono,monospace" font-size="6">0,5 мм</text></svg>';
const shots = [...scene.querySelectorAll('.shot')], imgs = shots.map(s => s.firstChild), ret = scene.querySelector('.reticle');
const show = $('#show'), call = $('#call'), intro = $('#intro'), hint = $('#hint'), more = $('#more'), actn = $('#actname');
const N = SH.length - 1, PER = 1.05, LEAD = .9, TAIL = .8;
function size() { show.style.height = ((LEAD + N * PER + TAIL) * innerHeight + innerHeight) + 'px'; }
size(); addEventListener('resize', size);
$('#cdots').innerHTML = SH.slice(1).map(s => `<button type="button" aria-label="${s.tag}" aria-pressed="false"></button>`).join('');
const dots = [...$('#cdots').children];
dots.forEach((b, i) => b.onclick = () => scrollTo({ top: show.offsetTop + (LEAD + i * PER + .5) * innerHeight, behavior: 'smooth' }));
const cl = t => Math.max(0, Math.min(1, t)), ease = t => 1 - Math.pow(1 - t, 3);
let Ps = 0, last = performance.now(), act = -1, vis = true;
new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting), { rootMargin: '100px' }).observe(show);
function setAct(i) { if (i === act) return; act = i; dots.forEach((b, k) => b.setAttribute('aria-pressed', k === i - 1)); if (i < 1) return; const s = SH[i];
  $('#cdev').textContent = s.tag; $('#cname').textContent = s.n; $('#ctext').textContent = s.t; $('#cprice').textContent = s.p; $('#actt').textContent = s.tag; $('#actn').textContent = i + ' / ' + N;
  $('#cbtn').onclick = () => window.drfixPick && window.drfixPick(s.d, s.s); }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!vis) return;
  const target = Math.max(0, (scrollY - show.offsetTop) / innerHeight); Ps += (target - Ps) * (1 - Math.pow(.002, dt));
  const P = Ps, mob = innerWidth <= 760;
  // intro: zoom into the workbench
  const z = ease(cl(P / LEAD));
  imgs[0].style.transform = `scale(${1 + z * .9}) translate3d(0,${z * 4}%,0)`;
  shots[0].style.opacity = 1;
  let a = 0;
  for (let i = 1; i <= N; i++) {
    const start = LEAD + (i - 1) * PER - .35, q = (P - start) / .45;        // circle reveal window
    const r = ease(cl(q)) * 150;                                           // radius in %
    const sh = shots[i];
    sh.style.clipPath = r <= 0 ? 'circle(0% at 50% 50%)' : r >= 149 ? 'none' : `circle(${r}% at 50% 50%)`;
    sh.style.visibility = r <= 0 ? 'hidden' : 'visible';
    const life = cl((P - start) / (PER + .45));
    imgs[i].style.transform = `scale(${1.25 - life * .2})`;
    if (q > .5) a = i;
  }
  ret.style.opacity = cl((P - LEAD + .5) / .3) * (1 - cl((P - (LEAD + N * PER)) / .3)) * .9;
  setAct(a);
  call.classList.toggle('on', a > 0 && P < LEAD + N * PER + .1);
  actn.classList.toggle('on', a > 0 && !mob && P < LEAD + N * PER);
  intro.classList.toggle('out', P > .25); hint.classList.toggle('out', P > .05);
  more.classList.toggle('on', P > LEAD + N * PER + .3);
  scene.style.opacity = 1 - cl((P - (LEAD + N * PER + .1)) / .4) * .75;
}
requestAnimationFrame(frame);
})();
