'use strict';
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Tipos de casa e layout (35 casas) ---------- */
const TYPES = {
  N: ['CASA NORMAL', '', '#b79c3a'], Q: ['QUIZ', 'Q', '#2f6fb0'], C: ['COMPLETE', 'C', '#2e8b57'],
  T: ['TRANSLATION', 'T', '#8e44ad'], H: ['CHALLENGE', '!', '#c0392b'], B: ['BONUS', '+2', '#d4a017'],
  P: ['PENALTY', '−2', '#555'], X: ['EXTRA TURN', '★', '#e67e22'], F: ['FINAL', '⚑', '#000']
};
const LAY = 'NNNNNNB' + 'NNPNNXN' + 'NNNBNNP' + 'NNNNXNN' + 'NPNNNBF';
const LAST = LAY.length - 1;
const PTS = [];
for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
  const col = r % 2 ? 6 - c : c;
  PTS.push([90 + col * 136, 95 + r * 130 + Math.sin(c * 1.3 + r) * 28]);
}

/* ---------- Banco de perguntas (42) — formato: enunciado|opções...|índice correto|explicação ---------- */
const BANK = {
  Q: [
    'Qual é a estrutura do Past Continuous?|Subject + was/were + verb-ing|Subject + did + verb|Subject + am/is/are + verb-ing|Subject + have + verb-ed|0|Past Continuous = was/were + verbo com -ing.',
    'She ___ cooking dinner.|Was|Were|Is|Are|0|Com she/he/it/I usa-se WAS no passado.',
    'They ___ playing outside.|was|were|is|are|1|Com we/you/they usa-se WERE.',
    'I ___ studying at 8 pm.|was|were|am|are|0|Com I usa-se WAS.',
    'We ___ watching TV.|was|were|is|did|1|We pede WERE.',
    'He ___ sleeping.|were|are|was|be|2|He pede WAS.',
    'You ___ talking loudly.|was|were|is|am|1|You pede WERE, mesmo no singular.',
    'They were ___ football.|play|played|playing|plays|2|Depois de was/were usa-se o verbo + -ing.',
    'She was ___ a book.|read|reading|reads|to read|1|was + reading (verbo + -ing).',
    'Qual é o -ing de "run"?|runing|running|runeing|runned|1|Verbos curtos terminados em consoante dobram a última letra: running.',
    'Qual é o -ing de "make"?|makeing|making|makking|maked|1|Retira-se o -e final: making.',
    'It ___ raining at noon.|was|were|are|do|0|It pede WAS.'
  ],
  C: [
    'I ___ watching television.|was|were|did|am|0|I + was + verbo-ing.',
    'They ___ studying English.|was|were|is|does|1|They + were + verbo-ing.',
    'My brother was ___ the guitar.|play|playing|played|plays|1|Após was, o verbo termina em -ing.',
    'We were ___ lunch.|eat|ate|eating|eats|2|were + eating.',
    'The dog ___ barking.|was|were|are|do|0|Sujeito singular (the dog) usa WAS.',
    'You and I ___ dancing.|was|were|is|are|1|You and I = we, então WERE.',
    'The students were ___ notes.|take|took|taking|takes|2|were + taking (tira-se o -e).',
    'Mary ___ writing a letter.|were|was|are|is|1|Mary = she, então WAS.',
    'I was ___ my homework.|doing|do|did|does|0|was + doing.',
    'The children ___ swimming.|was|were|is|am|1|Plural (children) usa WERE.'
  ],
  T: [
    'Eu estava estudando.|I was studying.|I were studying.|I am studying.|I studied.|0|Eu estava = I was; estudando = studying.',
    'Eles estavam jogando futebol.|They was playing football.|They were playing football.|They are playing football.|They played football.|1|Eles estavam = They were.',
    'Ela estava dormindo.|She were sleeping.|She was sleep.|She was sleeping.|She sleeps.|2|Ela estava = She was + sleeping.',
    'Nós estávamos assistindo televisão.|We were watching television.|We was watching television.|We watched television.|We are watching television.|0|Nós estávamos = We were.',
    'Ele estava cozinhando.|He were cooking.|He was cooking.|He is cooking.|He cooked.|1|Ele estava = He was.',
    'Vocês estavam cantando.|You was singing.|You sang.|You were singing.|You are singing.|2|Vocês estavam = You were.',
    'Eu não estava dormindo.|I wasn\'t sleeping.|I weren\'t sleeping.|I don\'t sleeping.|I wasn\'t sleep.|0|Negativa: was + not = wasn\'t, seguido de -ing.',
    'Ela estava lendo um livro.|She was reading a book.|She is reading a book.|She were reading a book.|She read a book.|0|Ela estava lendo = She was reading.'
  ],
  H: [
    'A frase está correta? "She were sleeping."|Correta|Incorreta|1|She exige WAS: "She was sleeping."',
    'Em "I was sleeping when the phone rang", qual ação estava em andamento?|was sleeping|rang|phone|when|0|O Past Continuous mostra a ação longa; o Simple Past (rang) a interrompe.',
    'She was studying when her mother ___.|arrived|was arriving|arrive|arriving|0|A ação curta que interrompe usa Simple Past.',
    'While I ___ TV, the lights went out.|watched|was watching|watch|am watching|1|While + ação longa = Past Continuous.',
    'A frase está correta? "They was playing."|Correta|Incorreta|1|They exige WERE: "They were playing."',
    'A frase está correta? "We were watching a movie."|Correta|Incorreta|0|Estrutura correta: were + verbo-ing.',
    'A frase está correta? "He was play football."|Correta|Incorreta|1|Falta o -ing: "He was playing football."',
    'When he called, I ___ dinner.|was cooking|cooked|cook|am cooking|0|Ação em andamento quando outra aconteceu.',
    'Forma negativa de "She was singing":|She wasn\'t singing|She didn\'t singing|She not was singing|She weren\'t singing|0|was + not = wasn\'t.',
    'Qual é a pergunta correta?|Was she working?|Did she working?|She was working?|Were she working?|0|Na pergunta, was/were vem antes do sujeito.',
    'A frase está correta? "You was running."|Correta|Incorreta|1|You exige WERE: "You were running."',
    'It started to rain while we ___ football.|played|were playing|play|was playing|1|We + were + verbo-ing para a ação longa.'
  ],
  V: [
    'True or false: Past Continuous uses was/were + verb-ing.|True|False|0|Essa é a estrutura do Past Continuous.',
    'True or false: "I were reading" is correct.|True|False|1|I pede WAS: "I was reading."',
    'True or false: "They were eating pizza" is correct.|True|False|0|They + were + verbo-ing.',
    'True or false: We use WAS with "you".|True|False|1|You sempre usa WERE.',
    'True or false: "She was dance" is correct.|True|False|1|Falta o -ing: "She was dancing."',
    'True or false: the negative of "He was sleeping" is "He wasn\'t sleeping".|True|False|0|was + not = wasn\'t.'
  ],
  I: [
    'At 9 pm yesterday, Ana was reading in her room. What was Ana doing at 9 pm?|Reading|Sleeping|Cooking|Running|0|O Past Continuous diz o que estava acontecendo naquele momento.',
    'Tom was playing video games when his mom came home. Who came home?|Tom|His mom|His friend|His dog|1|"came home" é a ação curta que interrompeu.',
    '"While Sara was cooking, Leo was washing the dishes." The two actions happened...|at the same time|one after the other|never|tomorrow|0|While liga duas ações simultâneas no passado.',
    'Which sentence says the rain was in progress when we arrived?|It was raining when we arrived.|It rained when we arrived.|It is raining when we arrived.|It rains when we arrived.|0|Ação em andamento + ação curta em Simple Past.',
    'What were they doing? "They were having lunch at noon."|Eating|Sleeping|Swimming|Studying|0|"having lunch" = almoçando.',
    'Which question asks about an action in progress yesterday at 5 pm?|What were you doing at 5 pm yesterday?|What did you do at 5 pm yesterday?|What are you doing at 5 pm?|What do you do at 5 pm?|0|Estrutura: What + were/was + sujeito + verbo-ing.'
  ],
  S: [
    'Choose the correct spelling: They were ___ in the lake.|swiming|swimming|swimmming|swimeing|1|Dobra-se o m: swimming.',
    'Correct the sentence: "She were watching TV when I arrive."|She was watching TV when I arrived.|She were watching TV when I arrived.|She was watching TV when I arrive.|She is watching TV when I arrived.|0|Was com she; Simple Past (arrived) para a ação curta.',
    'Complete: "What ___ you doing when the lights went out?"|was|were|did|are|1|You pede WERE.',
    'Which sentence is correct?|I was talking when he came in.|I was talk when he came in.|I were talking when he came in.|I talking when he came in.|0|was + verbo-ing e Simple Past.',
    'Complete: "He ___ driving when the accident happened."|were|was|did|is|1|He pede WAS.',
    'Complete: "They ___ listening to the teacher."|weren\'t|wasn\'t|didn\'t|aren\'t|0|They + weren\'t + verbo-ing (negativa).',
    'Which verb form is correct for "lie" in the Past Continuous?|lying|lieing|liing|lyeing|0|Verbos terminados em -ie trocam por -y: lying.',
    'Complete: "While we ___ dinner, the phone rang."|were having|had|was having|have|0|While + ação longa em Past Continuous; we pede were.'
  ]
};
const META = { Q: ['FORMAÇÃO', 'EASY'], V: ['TRUE OR FALSE', 'EASY'], C: ['COMPLETE', 'MEDIUM'], T: ['TRANSLATION', 'MEDIUM'], I: ['SITUAÇÃO', 'MEDIUM'], H: ['ERROS / PAST SIMPLE', 'HARD'], S: ['SPECIAL CHALLENGE', 'HARD'] };
const ALL = Object.keys(BANK).flatMap(k => BANK[k].map(q => ({ s: q, k, lv: META[k][1] })));
const used = new Set();
const levelOf = i => i < 12 ? 'EASY' : i < 24 ? 'MEDIUM' : 'HARD';
function draw(i) {
  const lv = levelOf(i);
  let c = ALL.filter(x => !used.has(x.s) && x.lv === lv);
  if (!c.length) c = ALL.filter(x => !used.has(x.s));
  if (!c.length) { used.clear(); c = ALL.filter(x => x.lv === lv); }
  const x = c[Math.random() * c.length | 0]; used.add(x.s); return x;
}

/* ---------- Mapa ilustrado (SVG procedural) ---------- */
function mapSVG() {
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const road = [];
  for (let i = 0; i < PTS.length - 1; i++) for (let k = 0; k < 8; k++)
    road.push([PTS[i][0] + (PTS[i + 1][0] - PTS[i][0]) * k / 8, PTS[i][1] + (PTS[i + 1][1] - PTS[i][1]) * k / 8]);
  const free = (x, y, d) => road.every(p => Math.hypot(p[0] - x, p[1] - y) > d) && PTS.every(p => Math.hypot(p[0] - x, p[1] - y) > d);
  let rocks = '', trees = '';
  for (let i = 0; i < 18; i++) { const x = rnd() * 960 + 20, y = rnd() * 660 + 20;
    if (free(x, y, 40)) rocks += `<path transform="translate(${x},${y}) scale(${1 + rnd()})" d="M-18,4 L-8,-12 L6,-8 L18,2 L8,10Z" fill="#a3a39b" stroke="#6d6d68" stroke-width="1.5"/>`; }
  const ts = [];
  for (let i = 0; i < 90; i++) { const x = rnd() * 980 + 10, y = rnd() * 670 + 25; if (free(x, y, 36)) ts.push([x, y, .8 + rnd() * .5]); }
  ts.sort((a, b) => a[1] - b[1]).forEach(([x, y, k]) => trees += `<g transform="translate(${x},${y}) scale(${k})"><ellipse cx="5" cy="3" rx="16" ry="6" fill="#0004"/><path d="M0,-36 C13,-22 17,-6 15,2 L-15,2 C-17,-6 -13,-22 0,-36Z" fill="url(#tg)" stroke="#1f4a22" stroke-width="1"/></g>`);
  const line = 'M' + PTS.map(p => p.join(',')).join(' L');
  const cells = PTS.map((p, i) => {
    const t = LAY[i], tp = TYPES[t];
    return `<g><circle cx="${p[0]}" cy="${p[1]}" r="17" fill="#f7e589" stroke="${tp[2]}" stroke-width="${t === 'N' ? 2 : 3.5}"/>` +
      `<text x="${p[0]}" y="${p[1] + 5}" text-anchor="middle" font-size="${t === 'B' || t === 'P' ? 12 : 15}" font-weight="bold" fill="${tp[2]}" font-family="Georgia">${i === 0 ? 'S' : tp[1] || i + 1}</text></g>`;
  }).join('');
  return `<svg id="board" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="tg" cx=".35" cy=".4"><stop offset="0" stop-color="#4fa056"/><stop offset="1" stop-color="#1f6a2b"/></radialGradient>
  <radialGradient id="bg" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#8bbf5a"/><stop offset="1" stop-color="#4b8a3a"/></radialGradient>
  <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3"/><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .1  0 0 0 .35 0"/></filter></defs>
  <rect width="1000" height="700" fill="url(#bg)"/>
  <path d="M-10,330 C200,250 300,430 520,350 S800,250 1010,380" stroke="#3f7fa8" stroke-width="34" fill="none"/>
  <path d="M-10,330 C200,250 300,430 520,350 S800,250 1010,380" stroke="#74b8dc" stroke-width="24" fill="none"/>
  ${rocks}
  <path d="${line}" stroke="#7a5a2c" stroke-width="40" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>
  <path d="${line}" stroke="#e8d79c" stroke-width="32" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  ${cells}${trees}
  <rect width="1000" height="700" filter="url(#paper)" opacity=".6" pointer-events="none"/>
  <g id="pawns"></g></svg>`;
}

/* ---------- Estado ---------- */
let pl = [], cur = 0, round = 1, busy = false, hist = [];
const screen = id => { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); };
const log = m => { hist.unshift(m); hist = hist.slice(0, 6); $('log').innerHTML = hist.map(h => `<li>${h}</li>`).join(''); };
const flash = m => { const f = $('flash'); f.textContent = m; f.classList.remove('hidden'); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; setTimeout(() => f.classList.add('hidden'), 1400); };

/* ---------- Menu e configuração ---------- */
$('menuBg').innerHTML = mapSVG().replace(/(id="|url\(#)(tg|bg|paper|board|pawns)/g, '$1m$2');
const info = (t, h) => { $('infoT').textContent = t; $('infoB').innerHTML = h; screen('info'); };
$('bHow').onclick = () => info('HOW TO PLAY', '<p><b>1.</b> Na sua vez, clique em <b>LANÇAR DADO</b>; o peão avança o número sorteado.</p><p><b>2.</b> Casas <b>Q, C, T e !</b> trazem um desafio de Past Continuous: escolha uma alternativa e clique em CONFIRMAR. Cada acerto vale <b>10 pontos</b>.</p><p><b>3.</b> <b>+2</b> avança duas casas, <b>−2</b> volta duas, <b>★</b> dá nova jogada.</p><p><b>4.</b> Quem chegar primeiro à casa final (⚑) vence. Se o dado passar da chegada, o peão para exatamente nela.</p><p><b>Lembrete:</b> Past Continuous = <i>was/were + verbo-ing</i>.</p>');
$('bAbout').onclick = () => info('ABOUT THE GAME', '<p><b>Past Continuous — The Adventure</b> é um jogo de tabuleiro digital criado para praticar o Past Continuous (passado contínuo) em inglês.</p><p>São 42 perguntas sobre formação, was/were, verbos com -ing, tradução, correção de erros e Past Continuous com Simple Past.</p>');
$('bBack').onclick = () => screen('menu');
$('bBack2').onclick = () => screen('menu');
$('bNew').onclick = () => { renderInputs(); screen('setup'); };
const COLORS = ['#c0392b', '#2471a3', '#27ae60', '#e1b812'];
function renderInputs() {
  const n = +$('nPl').value, old = [...document.querySelectorAll('.prow')].map(r => [r.children[0].value, r.children[1].value]);
  $('plInputs').innerHTML = Array.from({ length: n }, (_, i) =>
    `<div class="prow"><input type="text" maxlength="14" value="${old[i] ? old[i][0] : 'Jogador ' + (i + 1)}"><input type="color" value="${old[i] ? old[i][1] : COLORS[i]}"></div>`).join('');
}
$('nPl').onchange = renderInputs;
$('bStart').onclick = () => {
  const rows = [...document.querySelectorAll('.prow')];
  const cols = rows.map(r => r.children[1].value);
  if (new Set(cols).size < cols.length) { alert('Cada jogador precisa de uma cor diferente.'); return; }
  pl = rows.map((r, i) => ({ name: r.children[0].value.replace(/[<>&"]/g, '').trim() || 'Jogador ' + (i + 1), color: cols[i], pos: 0, score: 0, ok: 0, bad: 0 }));
  cur = 0; round = 1; busy = false; hist = []; used.clear();
  $('boardWrap').innerHTML = mapSVG();
  $('pawns').innerHTML = '<circle id="dest" class="dest" r="23" style="display:none"/>' + pl.map((p, i) => `<g class="pawn" id="pw${i}"><ellipse cy="3" rx="11" ry="4" fill="#0006"/><path d="M0,-26 C9,-13 11,-4 11,3 L-11,3 C-11,-4 -9,-13 0,-26Z" fill="${p.color}" stroke="#0007" stroke-width="1.5"/><circle cy="-28" r="7" fill="${p.color}" stroke="#0007" stroke-width="1.5"/><circle cx="-2" cy="-30" r="2" fill="#fff6"/><path class="mk" d="M0,-42 L-8,-56 L8,-56Z" fill="#ffd700" stroke="#000" stroke-width="1.5"/></g>`).join('');
  $('log').innerHTML = ''; $('rollBtn').disabled = false; screen('game'); fit(); placeAll(); ui(); log('Partida iniciada!');
};
$('bMenu').onclick = () => { if (confirm('Voltar ao menu? A partida atual será perdida.')) screen('menu'); };

/* ---------- Interface da partida ---------- */
function placeAll() {
  pl.forEach((p, i) => {
    const grp = pl.filter(q => q.pos === p.pos), same = grp.indexOf(p), c = PTS[p.pos], el = $('pw' + i);
    el.style.transform = `translate(${c[0] + (same - (grp.length - 1) / 2) * 15}px,${c[1] + 8}px)`;
    el.classList.toggle('cur', i === cur);
  });
}
function ui() {
  const p = pl[cur];
  $('turn').style.background = p.color; $('turn').innerHTML = `Vez de ${p.name}<br><small>Rodada ${round}</small>`;
  $('score').innerHTML = pl.map((q, i) => `<div class="pl ${i === cur ? 'on' : ''}"><span class="dot" style="background:${q.color}"></span><b>${q.name}</b><b>${q.score} pts</b><small>Casa ${q.pos + 1}/${LAST + 1} · ✔ ${q.ok} · ✘ ${q.bad}</small></div>`).join('');
  placeAll();
}
function follow(i) {
  const w = $('boardWrap'), b = $('board'), c = PTS[pl[i].pos], k = b.clientWidth / 1000;
  w.scrollTo({ left: c[0] * k - w.clientWidth / 2, top: c[1] * k - w.clientHeight / 2, behavior: 'smooth' });
}
async function go(target) {
  const p = pl[cur], d = $('dest'), c = PTS[target];
  d.setAttribute('cx', c[0]); d.setAttribute('cy', c[1]); d.style.display = '';
  while (p.pos !== target) { p.pos += target > p.pos ? 1 : -1; SFX.step(); placeAll(); follow(cur); await sleep(320); }
  d.style.display = 'none';
}

/* ---------- Dado e turnos ---------- */
$('rollBtn').onclick = async () => {
  if (busy) return; busy = true; $('rollBtn').disabled = true;
  const FACES = '⚀⚁⚂⚃⚄⚅', die = $('die'); die.textContent = ''; die.classList.add('roll');
  SFX.dice(); await sleep(1080);
  const d = 1 + Math.random() * 6 | 0;
  die.classList.remove('roll'); die.textContent = FACES[d - 1]; die.classList.add('land'); SFX.result();
  await sleep(450); die.classList.remove('land');
  const p = pl[cur]; log(`${p.name} tirou ${d}.`);
  await go(Math.min(p.pos + d, LAST));
  await land();
};
async function land() {
  const p = pl[cur], t = LAY[p.pos]; let extra = false;
  const right = await ask(p.pos);
  if (p.pos === LAST) { if (right) return win(); flash('Errou! Tente de novo na próxima jogada.'); }
  else if (t === 'B' && right) { flash('BONUS! +2 casas'); SFX.bonus(); fx('bon'); log(`${p.name} ganhou bônus.`); await sleep(800); await go(Math.min(p.pos + 2, LAST)); if (p.pos === LAST) return land(); }
  else if (t === 'P' && !right) { flash('PENALTY! −2 casas'); SFX.pen(); fx('pen'); log(`${p.name} caiu em penalidade.`); await sleep(800); await go(Math.max(p.pos - 2, 1)); }
  else if (t === 'X' && right) { flash('EXTRA TURN!'); SFX.bonus(); log(`${p.name} jogará de novo.`); extra = true; await sleep(800); }
  if (!extra) { cur = (cur + 1) % pl.length; if (cur === 0) round++; SFX.turn(); }
  busy = false; $('rollBtn').disabled = false; ui(); follow(cur);
}

/* ---------- Cartão de desafio ---------- */
function ask(i) {
  return new Promise(res => {
    const p = pl[cur], dq = draw(i), [q, ...r] = dq.s.split('|'), ex = r.pop(), ok = +r.pop(), [cat, lv] = META[dq.k], t = LAY[i];
    let opts = r.map((o, i) => ({ o, ok: i === ok })); if (opts.length > 2) shuffle(opts);
    const card = $('card'); card.className = ''; let sel = -1, done = false, ans = false;
    card.innerHTML = `<span class="tag" style="background:${LVC[lv]}">${lv}</span> <span class="tag" style="background:#6b4a24">${cat}</span> <small>${p.name} · casa ${i + 1}</small>${NOTE[t] ? `<div class="note">${NOTE[t]}</div>` : ''}<h2>${q}</h2>` +
      opts.map((o, i) => `<button class="opt" data-i="${i}">${o.o}</button>`).join('') +
      `<div id="fb"></div><button class="btn" id="conf" disabled>CONFIRMAR</button>`;
    $('modal').classList.remove('hidden');
    const bs = [...card.querySelectorAll('.opt')];
    bs.forEach(b => b.onclick = () => { if (done) return; sel = +b.dataset.i; bs.forEach(x => x.classList.toggle('sel', x === b)); $('conf').disabled = false; });
    $('conf').onclick = () => {
      if (done) { $('conf').disabled = true; card.classList.add('out'); setTimeout(() => { $('modal').classList.add('hidden'); res(ans); }, 230); return; }
      done = true; const right = ans = opts[sel].ok;
      bs.forEach((b, i) => { if (opts[i].ok) b.classList.add('ok'); else if (i === sel) b.classList.add('no'); });
      if (right) { p.score += 10; p.ok++; card.className = 'good'; SFX.ok(); log(`${p.name} acertou (+10).`); }
      else { p.bad++; card.className = 'bad'; SFX.bad(); log(`${p.name} errou.`); }
      $('fb').innerHTML = `<b>${right ? '✔ Muito bem! +10 pontos.' : '✘ Não foi dessa vez. Sem pontos.'}</b><br>${ex}`;
      $('conf').textContent = 'CONTINUAR'; ui();
    };
  });
}

/* ---------- Vitória ---------- */
function win() {
  const p = pl[cur]; log(`${p.name} venceu!`); SFX.win();
  $('winBox').innerHTML = `<h1 style="color:#2f4f2a;margin:0">CONGRATULATIONS!</h1><p class="sub">You reached the finish!</p>
  <div class="stat"><b style="color:${p.color}">${p.name}</b></div><div class="stat">Pontuação final: <b>${p.score}</b></div>
  <div class="stat">Respostas corretas: <b>${p.ok}</b> · Incorretas: <b>${p.bad}</b></div>
  <button class="btn" id="again">PLAY AGAIN</button><button class="btn alt" id="toMenu">BACK TO MENU</button>`;
  screen('win');
  for (let i = 0; i < 50; i++) { const c = document.createElement('div'); c.className = 'conf';
    c.style.cssText = `left:${Math.random() * 100}vw;background:${['#d4a017', '#3d6b34', '#c0392b', '#2471a3'][i % 4]};animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random()}s`;
    document.body.appendChild(c); setTimeout(() => c.remove(), 5000); }
  $('again').onclick = () => { renderInputs(); screen('setup'); };
  $('toMenu').onclick = () => screen('menu');
}

/* ---------- Upgrade: áudio, zoom, tela cheia e efeitos ---------- */
const LVC = { EASY: '#2e8b57', MEDIUM: '#c28a0a', HARD: '#c0392b' };
const NOTE = { B: 'Casa BONUS: acerte e avance 2 casas.', P: 'Casa PENALTY: errar faz voltar 2 casas.', X: 'Casa EXTRA TURN: acerte e jogue de novo.', F: 'Casa FINAL: acerte para vencer!' };
const fx = c => { const w = $('boardWrap'); w.classList.add(c); setTimeout(() => w.classList.remove(c), 900); };

let AC = null, vol = .6, muted = false, music = false, mt = null;
let MG = null;
function ac() {
  if (!AC) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (C) { AC = new C(); const k = AC.createDynamicsCompressor(); MG = AC.createGain(); MG.gain.value = 2.2; MG.connect(k); k.connect(AC.destination); }
  }
  if (AC && AC.state !== 'running') { try { AC.resume(); } catch (e) {} }
  return AC;
}
function tone(f, d = .12, type = 'sine', t0 = 0, v = .25, f2) {
  if (muted || !vol) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v * vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(MG); o.start(t); o.stop(t + d + .02);
}
function noise(d = .06, t0 = 0, v = .3) {
  if (muted || !vol) return; const a = ac(); if (!a) return;
  const n = a.sampleRate * d | 0, buf = a.createBuffer(1, n, a.sampleRate), x = buf.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = v * vol;
  s.connect(g).connect(MG); s.start(a.currentTime + t0);
}
function hit(t0, v, f) {
  if (muted || !vol) return; const a = ac(); if (!a) return;
  const n = a.sampleRate * .035 | 0, buf = a.createBuffer(1, n, a.sampleRate), x = buf.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.2; g.gain.value = v * vol;
  s.connect(bp).connect(g).connect(MG); s.start(a.currentTime + t0);
}
const SFX = {
  dice: () => { let t = 0; for (let i = 0; i < 16; i++) { const k = i / 16; hit(t, .9 * (1 - k * .6) * (.6 + Math.random() * .4), 1800 + Math.random() * 2800); if (i % 3 === 0) tone(300 + Math.random() * 120, .04, 'triangle', t, .3 * (1 - k)); t += .028 + k * .055 + Math.random() * .03; } },
  click: () => tone(760, .05, 'square', 0, .1),
  roll: () => noise(.05, 0, .4),
  result: () => { hit(0, 1, 2600); tone(330, .06, 'triangle', 0, .4); },
  step: () => tone(420, .07, 'triangle', 0, .35, 260),
  ok: () => [523, 659, 784].forEach((f, i) => tone(f, .18, 'triangle', i * .09)),
  bad: () => tone(330, .3, 'sawtooth', 0, .16, 200),
  bonus: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .15, 'square', i * .07, .12)),
  pen: () => { tone(440, .2, 'square', 0, .14, 300); tone(300, .25, 'square', .2, .14, 200); },
  turn: () => tone(880, .08, 'sine', 0, .15),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .25, 'triangle', i * .15))
};
const SCALE = [262, 294, 330, 392, 440, 523];
const musicOn = () => { clearInterval(mt); if (music) mt = setInterval(() => tone(SCALE[Math.random() * 6 | 0], .9, 'sine', 0, .07), 700); };
document.addEventListener('click', e => { if (e.target.closest('button')) { ac(); SFX.click(); } }, true);
const unlock = () => {
  const a = ac(); if (!a || unlock.done) return;
  const s = a.createBufferSource(); s.buffer = a.createBuffer(1, 1, 22050); s.connect(a.destination); s.start(0);
  if (a.state === 'running') unlock.done = true;
};
['touchstart', 'touchend', 'pointerdown', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, true));
$('bSnd').onclick = () => { muted = !muted; $('bSnd').textContent = muted ? '🔇' : '🔊'; if (!muted) SFX.turn(); };
$('vol').oninput = e => { vol = e.target.value / 100; };
$('bMus').onclick = () => { music = !music; $('bMus').classList.toggle('on', music); musicOn(); };

let z = 1;
function fit(nf) {
  const w = $('boardWrap'), b = $('board'); if (!b || !w.clientWidth) return;
  const k = Math.max(Math.min(w.clientWidth / 1000, w.clientHeight / 700), .7) * z;
  b.style.minWidth = '0'; b.style.width = 1000 * k + 'px'; b.style.height = 700 * k + 'px';
  if (pl.length && !nf) follow(cur);
}
const setZ = (k, nf) => { z = Math.min(2.5, Math.max(.7, k)); fit(nf); };
$('bZi').onclick = () => setZ(z * 1.25); $('bZo').onclick = () => setZ(z / 1.25);
let pd = 0; const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
$('boardWrap').addEventListener('touchstart', e => { if (e.touches.length === 2) pd = dist(e.touches); }, { passive: true });
$('boardWrap').addEventListener('touchmove', e => { if (e.touches.length === 2 && pd) { e.preventDefault(); const d = dist(e.touches); setZ(z * d / pd, true); pd = d; } }, { passive: false });
$('boardWrap').addEventListener('touchend', () => { pd = 0; });
window.addEventListener('resize', fit);

$('bFs').onclick = () => {
  const d = document, e = d.documentElement, on = d.fullscreenElement || d.webkitFullscreenElement;
  if (!on) { const f = e.requestFullscreen || e.webkitRequestFullscreen; if (f) f.call(e); else alert('Seu navegador não permite tela cheia (no iPhone, use "Adicionar à Tela de Início").'); }
  else (d.exitFullscreen || d.webkitExitFullscreen).call(d);
};
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => {
  document.body.classList.toggle('fs', !!(document.fullscreenElement || document.webkitFullscreenElement)); setTimeout(fit, 100);
}));
