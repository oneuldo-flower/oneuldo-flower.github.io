/* 오늘도, 꽃집 홍보 사이트. 고칠 글은 settings.js, news.js, words.js에 있어요. */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], S = window.SETTINGS || {}, N = window.NEWS || { done: [], next: [] };
  const BUILD = {"mb":"1.6"};
  const mem = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const el = (t, o = {}, ...kids) => { const e = Object.assign(document.createElement(t), o); e.append(...kids); return e; };
  const link = u => typeof u === 'string' && /^https:\/\//.test(u.trim()) ? u.trim() : ''; // 주소 칸에는 https 주소만 받아요
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  /* ---- 언어 ---- */
  $$('[data-w]').forEach(e => { const k = e.dataset.w; if (!(k in WORDS.ko)) WORDS.ko[k] = e.textContent; });
  let lang = 'ko';
  const w = k => WORDS[lang][k] ?? WORDS.en[k] ?? WORDS.ko[k] ?? '', say = o => typeof o === 'string' ? o : o[lang] || o.en || o.ko;
  const FONT = { ja: 'family=Yusei+Magic&family=Zen+Maru+Gothic:wght@400;500;700', zh: 'family=ZCOOL+KuaiLe&family=Noto+Sans+SC:wght@400;500;600', es: 'family=Itim' }, loaded = {};
  function setLang(l) {
    lang = l; document.documentElement.lang = l; $('#lang').value = l;
    if (FONT[l] && !loaded[l]) { loaded[l] = 1; document.head.append(el('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?' + FONT[l] + '&display=swap' })); }
    $$('[data-w]').forEach(e => e.textContent = w(e.dataset.w)); document.title = w('title');
    $$('img[data-en]').forEach(e => { e.dataset.ko ||= e.getAttribute('src'); e.src = l === 'ko' ? e.dataset.ko : e.dataset.en; });
    news(); kinds(); account(); links(); film(); submitWord();
  }
  LANGS.forEach(([v, n]) => $('#lang').append(new Option(n, v)));
  $('#lang').addEventListener('change', e => { setLang(e.target.value); mem.set('ohflower-site-lang', lang); mem.set('ohflower-lang', lang === 'ko' ? 'ko' : 'en'); });

  /* ---- 맨 위 줄과 시작 버튼 ---- */
  const bar = $('#bar'), hero = $('.hero');
  const onbar = () => bar.classList.toggle('on', scrollY > 40); addEventListener('scroll', onbar, { passive: true });
  // 컴퓨터에서 이 파일을 그냥 열어 봤을 때는, 혼자서도 열리는 파일로 시작해요
  if (location.protocol === 'file:') $$('[data-play]').forEach(a => a.href = 'download/oneuldo-flower-shop.html');
  if (BUILD.mb) $('#dlsize').textContent = BUILD.mb + 'MB';

  /* ---- 배경 영상 ---- */
  const v = $('#film'), pb = $('#pause'); let stopped = calm.matches || !!navigator.connection?.saveData;
  const tall = matchMedia('(max-aspect-ratio:4/5)'), pickFilm = () => { const n = tall.matches ? 'media/hero-tall' : 'media/hero'; if (v.dataset.n === n) return; v.dataset.n = n; v.poster = n + '.webp'; hero.style.backgroundImage = `url(${n}.webp)`; if (stopped) { v.preload = 'none'; } setFilm(n + '.mp4'); };
  // 아이폰(사파리)은 영상을 나눠 보내 주지 않는 곳에서는 틀지 못해요. 그럴 때는 통째로 받은 다음에 틀어요
  const apple = /Apple/.test(navigator.vendor), go = () => { if (!stopped) v.play().catch(() => { }); }; let whole = '';
  const takeWhole = u => { if (whole === u || location.protocol === 'file:') return; whole = u; fetch(u).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { if (whole !== u) return; v.src = URL.createObjectURL(b.type.startsWith('video/') ? b : new Blob([b], { type: 'video/mp4' })); go(); }).catch(() => { }); };
  function setFilm(u) { whole = ''; if (apple && !stopped) takeWhole(u); else { v.src = u; go(); } }
  v.addEventListener('error', () => { if (v.getAttribute('src')?.endsWith('.mp4')) takeWhole(v.getAttribute('src')); });
  function film() { const t = w(stopped ? 'unpause' : 'pause'); pb.setAttribute('aria-label', t); pb.title = t; pb.querySelector('path').setAttribute('d', stopped ? 'M8 5v14l11-7z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'); }
  pb.addEventListener('click', () => { stopped = !stopped; stopped ? v.pause() : v.play().catch(() => { }); film(); });
  if (stopped) v.removeAttribute('autoplay'); tall.addEventListener('change', pickFilm); pickFilm();
  new IntersectionObserver(([e]) => { if (stopped) return; e.isIntersecting ? v.play().catch(() => { }) : v.pause(); }).observe(hero);

  /* ---- 하루: 스크롤한 만큼 시간이 흘러요 ---- */
  const day = $('.day'), hours = $$('.hours li'), sun = $('#sun'), clock = $('#clock');
  $('#rays').innerHTML = Array.from({ length: 10 }, (_, i) => `<path d="M0 -37V-46" transform="rotate(${i * 36})"/>`).join('');
  const SKY = [[4, 207, 216, 238], [7, 180, 221, 230], [9, 190, 228, 226], [14, 255, 233, 168], [18, 247, 190, 150], [21, 36, 54, 79]];
  const mix = t => { let i = 0; while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++; const a = SKY[i], b = SKY[i + 1], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(n => Math.round(a[n] + (b[n] - a[n]) * k)); };
  const T = hours.map(li => { const [h, m] = li.dataset.t.split(':'); return +h + m / 60; });
  function flow() {
    const y = innerHeight * .56, c = hours.map(li => { const r = li.getBoundingClientRect(); return r.top + r.height * .5; }); let t = T[0];
    for (let i = 0; i < c.length - 1; i++) if (y >= c[i]) t = T[i] + (T[i + 1] - T[i]) * Math.min(1, (y - c[i]) / (c[i + 1] - c[i]));
    const a = Math.PI * (1 - (t - 4) / 17), m = Math.floor(t * 60 / 5) * 5, rgb = mix(t);
    sun.setAttribute('transform', `translate(${(200 + 170 * Math.cos(a)).toFixed(1)} ${(220 - 170 * Math.sin(a)).toFixed(1)})`);
    clock.textContent = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    day.style.setProperty('--sky', `rgb(${rgb})`); day.classList.toggle('dark', rgb[0] + rgb[1] + rgb[2] < 400);
  }
  let wait = 0; const tick = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; flow(); }); };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); addEventListener('load', tick);

  /* ---- 고친 일 ---- */
  function news() {
    const f = d => new Date(d + 'T12:00').toLocaleDateString({ ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', es: 'es-ES' }[lang], { year: 'numeric', month: 'long', day: 'numeric' });
    $('#done').replaceChildren(...N.done.map(d => el('li', {}, el('time', { dateTime: d.date, textContent: f(d.date) }), el('ul', {}, ...d.items.map(x => el('li', { textContent: say(x) }))))));
    $('#next').replaceChildren(...N.next.map(x => el('li', { textContent: say(x) })));
  }

  /* ---- 피드백: 버튼을 누르면 글을 복사하거나 메일 앱을 열어요 ---- */
  const K = ['bug', 'wish', 'story', 'help', 'love']; let kind = 'wish';
  function kinds() { $('#kinds').replaceChildren(...K.map(k => { const i = el('input', { type: 'radio', name: 'kind', value: k, checked: k === kind }); i.addEventListener('change', () => kind = k); return el('label', {}, i, el('span', { textContent: w('k_' + k) })); })); }
  const FORM = link(S.form), MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((S.email || '').trim()) ? S.email.trim() : '', IG = link(S.instagram);
  function submitWord() { $('#saybtn').textContent = w(FORM ? 'b_form' : MAIL ? 'b_mail' : 'b_copy'); }
  $$('[data-ask]').forEach(b => b.addEventListener('click', () => { kind = b.dataset.ask; kinds(); $('#say').scrollIntoView(); setTimeout(() => $('#saytext').focus({ preventScroll: true }), 500); }));
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = el('textarea', { value: t }); a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } };
  $('#sayform').addEventListener('submit', async e => {
    e.preventDefault(); const back = $('#sayback').value.trim(), title = `[오늘도, 꽃집] ${w('k_' + kind)}`;
    const text = $('#saytext').value.trim() + (back ? `\n\n${w('say_back')}: ${back}` : '') + (kind === 'bug' ? `\n\n(${innerWidth}x${innerHeight}, ${navigator.userAgent})` : '');
    if (!$('#saytext').value.trim()) return $('#saytext').focus();
    if (FORM) { const p = copy(title + '\n' + text); open(FORM, '_blank', 'noopener'); await p; note('n_form'); }
    else if (MAIL) { location.href = `mailto:${MAIL}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`; note('n_mail'); }
    else { await copy(title + '\n' + text); note(IG ? 'n_sns' : 'n_copy'); }
  });
  const note = k => { $('#saynote').dataset.w = k; $('#saynote').textContent = w(k); };

  /* ---- 후원 ---- */
  function account() {
    const box = $('#account'), kofi = link(S.kofi), bank = [S.bank, S.account, S.holder].map(x => (x || '').trim()), out = [];
    if (bank.every(Boolean)) { const b = el('button', { type: 'button', className: 'btn small', textContent: w('g_copy') }); b.addEventListener('click', async () => { if (await copy(bank[1])) tip(w('g_copied')); }); out.push(el('div', { className: 'tagcard' }, el('span', { textContent: bank[0] }), el('b', { textContent: bank[1] }), el('span', { textContent: bank[2] }), b)); }
    if (kofi) out.push(el('a', { className: 'btn', href: kofi, target: '_blank', rel: 'noopener', textContent: w('g_kofi') }));
    box.replaceChildren(...(out.length ? out : [el('p', { className: 'waitnote', textContent: w('g_wait') })]));
  }

  function links() {
    const L = [['Instagram', S.instagram], ['YouTube', S.youtube], ['TikTok', S.tiktok], ['X', S.x]].filter(x => link(x[1]));
    $('#links').replaceChildren(...L.map(([n, u]) => el('li', {}, el('a', { href: link(u), target: '_blank', rel: 'noopener', textContent: n }))), el('li', {}, el('a', { href: 'press.html', textContent: w('press') })));
  }

  let tt; function tip(t) { const e = $('#tip'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 2600); }
  $('#share').addEventListener('click', async () => { const url = link(S.site) || location.href.split('#')[0], d = { title: w('title'), text: w('tag'), url }; if (navigator.share) { try { await navigator.share(d); } catch (e) { } } else if (await copy(`${d.title}. ${d.text}\n${url} ${lang === 'ko' ? '#오늘도꽃집' : '#AnotherBloomGame'}`)) tip(w('copied')); });

  /* ---- 꽃밭: 심은 꽃은 이 브라우저에만 남아요 ---- */
  const M = $('#meadow'), petals = (n, rx, ry, d, c) => Array.from({ length: n }, (_, i) => `<ellipse rx="${rx}" ry="${ry}" cy="${-d}" transform="rotate(${i * 360 / n})" fill="${c}"/>`).join('');
  const HEAD = { daisy: c => petals(10, 6.5, 17, 20, c) + '<circle r="11" fill="#f2b632"/>', poppy: c => petals(4, 19, 20, 13, c) + '<circle r="8" fill="#3a2a24"/>', tulip: c => `<path d="M-21 -26c-6 26 3 46 21 46s27-20 21-46c-7 4-11 9-13 14-1-9-4-15-8-21-4 6-7 12-8 21-2-5-6-10-13-14z" fill="${c}"/>`, cosmos: c => petals(8, 11, 17, 17, c) + '<circle r="7" fill="#f6d35c"/>', bell: c => [0, 1, 2, 3, 4].map(i => `<circle cx="${i % 2 ? 9 : -9}" cy="${i * 13 - 20}" r="10" fill="${c}"/>`).join('') };
  const KIND = [['poppy', '#e2483d'], ['daisy', '#fffdf6'], ['tulip', '#f08cb0'], ['cosmos', '#f08cb0'], ['bell', '#8a6cc4'], ['tulip', '#f2b632'], ['poppy', '#f0893c'], ['cosmos', '#fffdf6'], ['tulip', '#e2483d'], ['daisy', '#ffe08a']];
  const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function flower([x, y, k], isNew) { const [t, c] = KIND[k % 10], s = .42 + (y - 200) / 210 * .72, h = 74 * s + rnd(x) * 34 * s, side = rnd(y + x) < .5 ? -1 : 1; return `<g class="fl${isNew ? ' new' : ''}" style="--d:${(-rnd(x + k) * 5).toFixed(1)}s;transform-origin:${x}px ${y}px"><path d="M${x} ${y}q${(rnd(k + y) * 14 - 7).toFixed(0)} ${(-h / 2).toFixed(0)} 0 ${(-h).toFixed(0)}" fill="none" stroke="#2b6b45" stroke-width="${(5 * s).toFixed(1)}" stroke-linecap="round"/><path d="M${x} ${(y - h * .25).toFixed(0)}q${side * 26 * s | 0} -3 ${side * 30 * s | 0} ${-26 * s | 0}q${-side * 26 * s | 0} 2 ${-side * 30 * s | 0} ${26 * s | 0}z" fill="#2f7a4b"/><g transform="translate(${x} ${(y - h).toFixed(0)}) scale(${s.toFixed(2)})">${HEAD[t](c)}</g></g>`; }
  const wild = Array.from({ length: 64 }, (_, i) => { const row = i % 4; return [Math.round(16 + ((i >> 2) + .5 + (rnd(i) - .5) * .9 + row * .27) * 97 % 1575), Math.round([226, 282, 340, 404][row] + (rnd(i + 50) - .5) * 34), (i * 7 + row * 3) % 10]; });
  let mine = []; try { mine = JSON.parse(mem.get('ohflower-field') || '[]').filter(f => Array.isArray(f) && f.length === 3 && f.every(Number.isFinite)).slice(-240); } catch (e) { }
  function draw(fresh) { const all = [...wild, ...mine].map((f, i, a) => [f, fresh && i === a.length - 1]).sort((a, b) => a[0][1] - b[0][1]); M.innerHTML = '<path d="M0 196C260 130 520 176 800 190S1340 130 1600 182V420H0z" fill="#9ccd9c"/><path d="M0 262C300 214 620 256 900 250S1420 222 1600 256V420H0z" fill="#6fb07c"/><path d="M0 344C300 310 620 342 900 336S1420 316 1600 340V420H0z" fill="#3f8a55"/>' + all.map(([f, n]) => flower(f, n)).join(''); }
  function plant(x, y) { mine.push([Math.round(x), Math.round(Math.min(414, Math.max(214, y))), Math.floor(Math.random() * 10)]); mine = mine.slice(-240); mem.set('ohflower-field', JSON.stringify(mine)); draw(true); tip(w('planted')); }
  M.addEventListener('click', e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(M.getScreenCTM().inverse()); plant(p.x, p.y); });
  $('#plantbtn').addEventListener('click', () => { const r = M.getBoundingClientRect(), m = M.getScreenCTM().inverse(), a = new DOMPoint(Math.max(r.left, 0) + 30, 0).matrixTransform(m).x, b = new DOMPoint(Math.min(r.right, innerWidth) - 30, 0).matrixTransform(m).x; plant(a + Math.random() * (b - a), 250 + Math.random() * 150); });
  draw();

  /* ---- 시작: 한국어가 기본이고, 브라우저 언어가 다르면 그 언어로 보여 줘요 ---- */
  const want = [new URLSearchParams(location.search).get('lang'), mem.get('ohflower-site-lang'), ...(navigator.languages || []).map(l => l.slice(0, 2))].find(l => WORDS[l]);
  setLang(want || (navigator.language ? 'en' : 'ko')); if (!mem.get('ohflower-lang') && lang !== 'ko') mem.set('ohflower-lang', 'en');
  onbar(); flow();
})();
