const APP = 'com.sagaworks.focus_challenge';
const NAMES = { classic: ['30초 챌린지', '30-Second Challenge'], daily: ['오늘의 챌린지', 'Daily Challenge'], mix: ['뒤섞기', 'Mix-Up'] };
const COLORS = [['#f4433c', '빨강', 'Red'], ['#2e93f5', '파랑', 'Blue'], ['#43b54a', '초록', 'Green'], ['#ffeb3b', '노랑', 'Yellow'], ['#b04cd0', '보라', 'Purple'], ['#ff8a00', '주황', 'Orange']];
const TIERS = [[26, 'owl', '부엉이급', 'Owl'], [20, 'eagle', '독수리급', 'Eagle'], [14, 'dolphin', '돌고래급', 'Dolphin'], [9, 'dog', '강아지급', 'Puppy'], [5, 'squirrel', '다람쥐급', 'Squirrel'], [0, 'goldfish', '금붕어급', 'Goldfish']];
const tier = (c, n) => { const v = n ? Math.floor((c * c) / n) : 0; return TIERS.find((x) => v >= x[0]); };
const acc = (c, n) => (n ? Math.round((c * 100) / n) : 0);
const k = int('k'), s = int('s'), n = int('n');
const rival = Object.hasOwn(NAMES, Q.get('m') || '') && k != null && k <= 0xffffffff && n >= 1 && n <= 99 && s != null && s <= n ? { s, n } : null;
const mode = rival ? Q.get('m') : 'classic', name = t(...NAMES[mode]);
let seed, below, q, correct, total, busy, end, tick;

function start() {
  seed = rival ? k : Math.floor(Math.random() * 0x7fffffff); below = seeded(seed); correct = total = 0; busy = false;
  const st = $('#stage'); st.className = 'on'; st.style.background = '#1a1a2e';
  let left = 3;
  const count = () => {
    if (left === 0) { end = performance.now() + 30000; tick = setInterval(time, 100); return ask(); }
    st.innerHTML = `<p>${mode === 'mix' ? t('위에 나온 대로 색이나 뜻을 골라요', 'Follow the rule on top') : t('뜻 말고 글자 색을 골라요', 'Pick the ink color, not the word')}</p><div class="big" style="font-size:110px;color:#ffd54f">${left--}</div>`;
    setTimeout(count, 700);
  };
  count();
}
function time() {
  const left = end - performance.now();
  if (left <= 0) { clearInterval(tick); return done(); }
  $('#bar').style.width = left / 300 + '%'; $('#sec').textContent = Math.ceil(left / 1000);
}
function ask() {
  q = draw(below, mode === 'mix'); busy = false;
  $('#stage').innerHTML = `<div id="bar"></div><p><b id="sec" style="font-size:40px;color:#fff"></b></p>
    <p>${t(`정답 ${correct}개`, `${correct} correct`)}${rival ? ' · ' + t(`친구 ${rival.s}개`, `Friend ${rival.s}`) : ''}</p>
    ${mode === 'mix' ? `<div id="rule" style="background:${q.ask ? '#fff;color:#1a1a2e' : '#5b3fd6;color:#fff'}">${q.ask ? t('글자 뜻은?', 'What does it SAY?') : t('글자 색은?', 'What COLOR is it?')}</div>` : ''}
    <div id="word" style="color:${COLORS[q.ink][0]}">${t(COLORS[q.word][1], COLORS[q.word][2])}</div>
    <div id="grid">${q.choices.map((c) => `<button data-c="${c}">${t(COLORS[c][1], COLORS[c][2])}</button>`).join('')}</div>`;
  time();
}
$('#stage').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('[data-c]'); if (!b || busy) return;
  e.preventDefault(); busy = true; total++;
  const right = +b.dataset.c === q.answer; if (right) correct++;
  b.className = right ? 'o' : 'x'; $(`[data-c="${q.answer}"]`).className = 'o';
  setTimeout(() => { if (performance.now() < end) ask(); }, right ? 160 : 800);
});
function done() {
  $('#stage').className = '';
  const tr = tier(correct, total), me = `m=${mode}&k=${seed}&s=${correct}&n=${total}`;
  const d = rival ? correct - rival.s || acc(correct, total) - acc(rival.s, rival.n) : 0;
  const head = !rival ? t('30초 결과', 'Your 30 seconds') : d > 0 ? t(`이겼어요! 친구는 ${rival.s}개`, `You win! They got ${rival.s}`)
    : d === 0 ? t('비겼어요!', 'A tie!') : t(`졌어요. 친구는 ${rival.s}개`, `So close! They got ${rival.s}`);
  $('#view').innerHTML = `<h1>${head}</h1><img src="dare/${tr[1]}.webp" alt=""><div class="big">${t(`${correct}개 정답`, `${correct} correct`)}</div>
    <p>${name} · ${t(tr[2], tr[3])} · ${t('정확도', 'accuracy')} ${acc(correct, total)}%</p>
    <button class="gold" id="again">${t('다시 도전', 'Try again')}</button>
    ${total ? `<button class="dim" id="share">${t('친구에게 도전장 보내기', 'Dare a friend')}</button>` : ''}
    <a class="btn" href="${appLinks(APP, 'sagaworks-focus', total ? me : '')}">${t('앱에서 오늘의 챌린지 하기', "Play today's challenge in the app")}</a>
    <p id="toast"></p><small>${t('앱에서는 세계 순위에 도전할 수 있어요.', 'The app has a world ranking too.')}</small>`;
  $('#again').onclick = start;
  if (total) $('#share').onclick = () => share(t(`30초에 ${correct}개 맞혔어요 (${name}, ${tr[2]})\n똑같은 문제로 겨뤄 봐요.`, `I got ${correct} right in 30 seconds (${name}, ${tr[3]}).\nTry the exact same questions.`), location.origin + location.pathname + '?' + me);
}
$('#view').innerHTML = `<h1>${t('집중력 챌린지', 'Focus Challenge')}</h1><img src="dare/${rival ? tier(rival.s, rival.n)[1] : 'owl'}.webp" alt="">
  ${rival ? `<div class="dare">${t('친구가 도전장을 보냈어요', 'A friend dares you')}<div class="big">${t(`${rival.s}개 정답`, `${rival.s} correct`)}</div>${name} · ${t('문제는 똑같아요', 'same questions')}</div>`
    : ''}<p>${mode === 'mix' ? t('색을 물을 때도, 뜻을 물을 때도 있어요.', 'Sometimes the color, sometimes the meaning.') : t('뜻 말고 글자 색을 골라요. 30초 동안!', 'Pick the ink color, not the word. 30 seconds!')}</p>
  <button class="gold" id="go">${t('바로 겨루기', 'Play now')}</button>
  <a class="btn dim" href="${appLinks(APP, 'sagaworks-focus', rival ? `m=${mode}&k=${k}&s=${rival.s}&n=${rival.n}` : '')}">${t('앱에서 하기', 'Play in the app')}</a>`;
$('#go').onclick = start;
