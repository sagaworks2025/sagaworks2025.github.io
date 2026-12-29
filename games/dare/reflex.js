const APP = 'com.sagaworks.reflex_challenge', FOUL = 500, MODES = { single: 1, five: 5, trick: 3 };
const NAMES = { single: ['한 방', 'One Shot'], five: ['5판 평균', '5-Round Average'], trick: ['함정 색깔', 'Trick Colors'] };
const TIERS = [[200, 'fox', '번개 여우급', 'Lightning Fox'], [240, 'cheetah', '치타급', 'Cheetah'], [280, 'cat', '고양이급', 'Cat'],
  [330, 'rabbit', '토끼급', 'Rabbit'], [450, 'turtle', '거북이급', 'Turtle'], [Infinity, 'sloth', '나무늘보급', 'Sloth']];
const DECOYS = [['#ef6c00', '주황', 'Orange'], ['#1565c0', '파랑', 'Blue'], ['#f9a825', '노랑', 'Yellow'], ['#8e24aa', '보라', 'Purple']];
const tier = (ms) => TIERS.find((x) => ms < x[0]);
const okMode = Object.hasOwn(MODES, Q.get('m') || ''), s = int('s');
const rival = okMode && s >= 100 && s <= 5000 ? s : null, mode = rival ? Q.get('m') : 'five', total = MODES[mode];
const name = t(...NAMES[mode]);
let rounds = [], phase = '', timer, t0 = 0, decoys = 0, locked = 0;
const wait = (ms, f) => { clearTimeout(timer); timer = setTimeout(f, ms); };
const rnd = (a, b) => a + Math.random() * (b - a);

function show(p, bg, big, small) {
  phase = p;
  const st = $('#stage'); st.className = 'on'; st.style.background = bg;
  st.innerHTML = `<div class="dots">${total > 1 ? [...Array(total)].map((_, i) => `<b class="${i < rounds.length ? 'f' : ''}">${rounds[i] ?? ''}</b>`).join('') : ''}</div>
    <div class="big">${big}</div><p style="color:#fff">${small}</p>`;
}
function arm() {
  decoys = mode === 'trick' ? 1 + Math.floor(Math.random() * 3) : 0;
  show('wait', '#d32f2f', t('기다려요...', 'Wait...'), t('초록색이 되면 바로 눌러요', 'Tap the moment it turns green'));
  wait(rnd(1500, 4000), next);
}
function next() {
  if (decoys-- > 0) {
    const d = DECOYS[Math.floor(Math.random() * 4)];
    show('decoy', d[0], t(d[1], d[2]), t('초록이 아니에요!', "That's not green!"));
    return wait(rnd(550, 1300), () => { show('wait', '#d32f2f', t('기다려요...', 'Wait...'), ''); wait(rnd(350, 1250), next); });
  }
  show('go', '#00a35c', t('지금!', 'NOW!'), t('눌러요!', 'Tap!'));
  t0 = 0; requestAnimationFrame(() => requestAnimationFrame((now) => { t0 = now; }));
}
function foul() {
  clearTimeout(timer); if (mode !== 'single') rounds.push(FOUL); locked = performance.now() + 500;
  show('foul', '#a8500b', t('너무 빨랐어요!', 'Too soon!'), mode === 'single' ? t('눌러서 다시', 'Tap to retry')
    : t(`이 판은 ${FOUL} ms로 쳐요. 눌러서 계속`, `This round counts as ${FOUL} ms. Tap to go on`));
}
function tap(e) {
  e.preventDefault();
  if (performance.now() < locked) return;
  if (phase === 'wait' || phase === 'decoy') return foul();
  if (phase === 'go') {
    const ms = t0 ? Math.round(performance.now() - t0) : 0;
    if (ms < 100) return foul();
    rounds.push(Math.min(ms, 5000)); locked = performance.now() + 250;
    if (rounds.length >= total) return done();
    return show('mid', '#14588f', ms + ' ms', t('눌러서 다음 판', 'Tap for the next round'));
  }
  if (phase === 'mid' || phase === 'foul') return rounds.length >= total ? done() : arm();
}
function done() {
  phase = 'done'; $('#stage').className = '';
  const ms = Math.round(rounds.reduce((a, b) => a + b) / rounds.length), tr = tier(ms), q = `m=${mode}&s=${Math.min(5000, Math.max(100, ms))}`;
  const head = rival == null ? t('내 반응속도는', 'Your reaction time') : ms < rival ? t(`이겼어요! ${rival - ms} ms 더 빨라요`, `You win by ${rival - ms} ms!`)
    : ms === rival ? t('비겼어요!', 'A tie!') : t(`졌어요. ${ms - rival} ms 차이예요`, `So close: ${ms - rival} ms slower`);
  $('#view').innerHTML = `<h1>${head}</h1><img src="dare/${tr[1]}.webp" alt=""><div class="big">${ms} ms</div><p>${name} · ${t(tr[2], tr[3])}</p>
    <button class="gold" id="again">${t('다시 도전', 'Try again')}</button>
    <button class="dim" id="share">${t('친구에게 도전장 보내기', 'Dare a friend')}</button>
    <a class="btn" href="${appLinks(APP, 'sagaworks-reflex', q)}">${t('앱에서 세계 순위 도전하기', 'Go for the world ranking in the app')}</a>
    <p id="toast"></p><small>${t('앱에는 둘이서 대결과 기록 카드도 있어요. 측정값은 기기에 따라 달라요.', 'The app adds 2-player duels and share cards. Times vary by device.')}</small>`;
  $('#again').onclick = start;
  $('#share').onclick = () => share(t(`내 반응속도 ${ms} ms (${name}, ${tr[2]})\n나보다 빠를 수 있어요?`, `My reaction time: ${ms} ms (${name}, ${tr[3]}).\nThink you're faster?`), location.origin + location.pathname + '?' + q);
}
function start() { rounds = []; arm(); }
$('#stage').addEventListener('pointerdown', tap);
$('#view').innerHTML = `<h1>${t('반응속도 챌린지', 'Reaction Speed Challenge')}</h1><img src="dare/${tier(rival ?? 230)[1]}.webp" alt="">
  ${rival == null ? `<p>${t('초록색이 되면 바로 눌러요. 다섯 번의 평균을 재요.', 'Tap the moment it turns green. Average of five.')}</p>`
    : `<div class="dare">${t('친구가 도전장을 보냈어요', 'A friend dares you')}<div class="big">${rival} ms</div>${name}</div>`}
  <button class="gold" id="go">${t('바로 겨루기', 'Play now')}</button>
  <a class="btn dim" href="${appLinks(APP, 'sagaworks-reflex', rival == null ? '' : `m=${mode}&s=${rival}`)}">${t('앱에서 하기', 'Play in the app')}</a>`;
$('#go').onclick = start;
