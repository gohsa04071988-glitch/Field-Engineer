var APP_ROOT = 'appRoot';
var currentId = '';
var curDiff = 'newbie';
var lockMsg = '';
var lockTimer = null;
var radioTimer = null;

var prog = {
  rank: 1, magnet: false, wrench: false, phase: false, press: false, goldkey: false,
  sw: { n: 0, m: 0, e: 0 }, hr: { n: 0, m: 0, e: 0 }, vt: { n: 0, m: 0, e: 0 }, ml: { n: 0, m: 0, e: 0 }, st: { n: 0, m: 0, e: 0 }
};

function saveProg() { try { localStorage.setItem('vi_prog4', JSON.stringify(prog)); } catch (err) { } }
function loadFacStars(src, dst) {
  if (!src || typeof src !== 'object') { return; }
  if (typeof src.n === 'number' && src.n >= 0 && src.n <= 3) { dst.n = src.n; }
  if (typeof src.m === 'number' && src.m >= 0 && src.m <= 3) { dst.m = src.m; }
  if (typeof src.e === 'number' && src.e >= 0 && src.e <= 3) { dst.e = src.e; }
}
function loadProg() {
  try {
    var raw = localStorage.getItem('vi_prog4'); if (!raw) { return; }
    var p = JSON.parse(raw); if (!p || typeof p !== 'object') { return; }
    if (p.magnet === true) { prog.magnet = true; } if (p.wrench === true) { prog.wrench = true; }
    if (p.phase === true) { prog.phase = true; } if (p.press === true) { prog.press = true; }
    if (p.goldkey === true) { prog.goldkey = true; }
    if (typeof p.rank === 'number' && p.rank >= 1 && p.rank <= 6) { prog.rank = p.rank; }
    loadFacStars(p.sw, prog.sw); loadFacStars(p.hr, prog.hr); loadFacStars(p.vt, prog.vt); loadFacStars(p.ml, prog.ml); loadFacStars(p.st, prog.st);
  } catch (err) { }
}

function facProg(id) {
  if (id === 'sweet') return prog.sw; if (id === 'hronos') return prog.hr;
  if (id === 'volt') return prog.vt; if (id === 'milk') return prog.ml; if (id === 'steel') return prog.st; return prog.sw;
}
function lvKey(diff) { if (diff === 'master') return 'l4'; if (diff === 'engineer') return 'l7'; return 'l1'; }
function lvField(diff) { if (diff === 'master') return 'm'; if (diff === 'engineer') return 'e'; return 'n'; }
function diffTitle(diff) { if (diff === 'master') return 'МАСТЕР'; if (diff === 'engineer') return 'ИНЖЕНЕР'; return 'УЧЕНИК'; }
function facStars(id) { var p = facProg(id); return p.n + p.m + p.e; }
function totalStars() { return facStars('sweet') + facStars('hronos') + facStars('volt') + facStars('milk') + facStars('steel'); }
function countLv(id) { var p = facProg(id); var k = 0; if (p.n > 0) k++; if (p.m > 0) k++; if (p.e > 0) k++; return k; }
function countDone() { return countLv('sweet') + countLv('hronos') + countLv('volt') + countLv('milk') + countLv('steel'); }
function facDone(id) { var p = facProg(id); return p.n > 0 || p.m > 0 || p.e > 0; }
function factoryState(id) {
  if (id === 'sweet') return facDone('sweet') ? 'done' : 'open';
  if (id === 'hronos') return facDone('sweet') ? (facDone('hronos') ? 'done' : 'open') : 'locked';
  if (id === 'volt') return facDone('hronos') ? (facDone('volt') ? 'done' : 'open') : 'locked';
  if (id === 'milk') return facDone('volt') ? (facDone('milk') ? 'done' : 'open') : 'locked';
  if (id === 'steel') return facDone('milk') ? (facDone('steel') ? 'done' : 'open') : 'locked';
  return 'locked';
}
function getFactory(id) {
  if (id === 'sweet' && window.FACTORY_LIB && window.FACTORY_LIB.sweet) return window.FACTORY_LIB.sweet;
  if (id === 'hronos' && window.FACTORY_LIB && window.FACTORY_LIB.hronos) return window.FACTORY_LIB.hronos;
  if (id === 'volt' && window.FACTORY_LIB && window.FACTORY_LIB.volt) return window.FACTORY_LIB.volt;
  if (id === 'milk' && window.FACTORY_LIB && window.FACTORY_LIB.milk) return window.FACTORY_LIB.milk;
  if (id === 'steel' && window.FACTORY_LIB && window.FACTORY_LIB.steel) return window.FACTORY_LIB.steel;
  return null;
}
function toolMissing(diff) {
  var need = '';
  if (diff !== 'newbie') {
    if (!prog.magnet) need += 'магнитный захват; ';
    if (!prog.wrench) need += 'разводной ключ; ';
  }
  if (diff === 'engineer') {
    if (!prog.phase) need += 'индикатор фазы; ';
    if (!prog.press) need += 'пресс-насадка; ';
  }
  return need;
}

function btnAmber(label, fn) {
  return '<button onclick="' + fn + '" style="font-size:15px;font-weight:bold;padding:10px 20px;border-radius:10px;border:2px solid #F59E42;background:#F59E42;color:#1B2230;cursor:pointer;font-family:Segoe UI, Arial, sans-serif;">' + label + '</button>';
}
function btnGhost(label, fn) {
  return '<button onclick="' + fn + '" style="font-size:15px;padding:10px 20px;border-radius:10px;border:1px solid #7D92B0;background:#1B2230;color:#E8EEF6;cursor:pointer;font-family:Segoe UI, Arial, sans-serif;">' + label + '</button>';
}
function setRoot(html) { var root = document.getElementById(APP_ROOT); if (root) { root.innerHTML = html; } }
function wrap(inner) { return '<div style="min-height:100vh;background:#141A26;padding:24px 12px;box-sizing:border-box;"><div style="max-width:860px;margin:0 auto;">' + inner + '</div></div>'; }
function titleBar(text, sub) {
  var s = '<h2 style="margin:0 0 6px;color:#F08C1E;font-size:22px;letter-spacing:1px;font-family:Segoe UI, Arial, sans-serif;">' + text + '</h2>';
  if (sub) s += '<div style="color:#7D92B0;font-size:14px;margin-bottom:14px;font-family:Segoe UI, Arial, sans-serif;">' + sub + '</div>';
  return s;
}
function rankName(r) {
  if (r >= 6) return 'НАСТАВНИК'; if (r === 5) return '5-Й'; if (r === 4) return '4-Й'; if (r === 3) return '3-Й'; if (r === 2) return '2-Й'; return '1-Й';
}

function nodeSvg(id, x, y) {
  var f = getFactory(id); if (!f) return '';
  var st = factoryState(id); var p = facProg(id); var stars = p.n + p.m + p.e;
  var fill = '#22304A'; var ring = '#7D92B0'; var lbl = '#7D92B0';
  if (st === 'open') { ring = '#F59E42'; fill = '#2A1E10'; lbl = '#FFD34D'; }
  if (st === 'done') { ring = '#4E9B8F'; lbl = '#9FE8C0'; }
  var s = '<g onclick="goFactory(\'' + id + '\')" style="cursor:pointer;">';
  s += '<circle cx="' + x + '" cy="' + y + '" r="24" fill="' + fill + '" stroke="' + ring + '" stroke-width="3"/>';
  s += '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="14" font-weight="bold" fill="' + lbl + '" font-family="Arial">' + f.rank + '</text>';
  s += '<text x="' + x + '" y="' + (y + 44) + '" text-anchor="middle" font-size="11.5" fill="' + lbl + '" font-family="Arial">' + f.short + '</text>';
  s += '<text x="' + x + '" y="' + (y - 33) + '" text-anchor="middle" font-size="12" fill="' + lbl + '" font-family="Arial">★' + stars + '/9</text>';
  if (st === 'locked') s += '<text x="' + x + '" y="' + (y + 60) + '" text-anchor="middle" font-size="13" fill="#5A6478" font-family="Arial">🔒 закрыто</text>';
  if (st === 'open') s += '<circle cx="' + x + '" cy="' + y + '" r="30" fill="none" stroke="#F59E42" opacity="0.5"><animate attributeName="r" values="28;36;28" dur="1.6s" repeatCount="indefinite"/></circle>';
  return s + '</g>';
}
function atomSvg(x, y) {
  var open = totalStars() >= 30; var ring = open ? '#B98CF0' : '#5A6478'; var lbl = open ? '#D9C4FF' : '#5A6478';
  var s = '<g onclick="goAtom()" style="cursor:pointer;">';
  s += '<circle cx="' + x + '" cy="' + y + '" r="26" fill="#1B1230" stroke="' + ring + '" stroke-width="3"/>';
  s += '<circle cx="' + x + '" cy="' + y + '" r="10" fill="none" stroke="' + ring + '" stroke-width="2"/>';
  s += '<circle cx="' + x + '" cy="' + y + '" r="3" fill="' + ring + '"/>';
  s += '<text x="' + x + '" y="' + (y + 46) + '" text-anchor="middle" font-size="11.5" fill="' + lbl + '" font-family="Arial">АТОМНАЯ</text>';
  if (open) s += '<text x="' + x + '" y="' + (y - 34) + '" text-anchor="middle" font-size="12" fill="' + lbl + '" font-family="Arial">ОТКРЫТО</text>';
  else s += '<text x="' + x + '" y="' + (y - 34) + '" text-anchor="middle" font-size="12" fill="#5A6478" font-family="Arial">🔒 звёзд: ' + totalStars() + '/30</text>';
  return s + '</g>';
}
function goMap() {
  stopRadio(); var banner = '';
  if (lockMsg) banner = '<div style="border:1px solid #F59E42;background:#2A1E10;color:#FFD34D;border-radius:10px;padding:10px 16px;margin-bottom:12px;font-size:14.5px;font-family:Segoe UI, Arial, sans-serif;">🔒 ' + lockMsg + '</div>';
  var svg = '<svg viewBox="0 0 820 430" style="width:100%;display:block;">'
    + '<rect width="820" height="430" fill="#141A26"/><rect x="20" y="16" width="780" height="398" rx="10" fill="#1B2230" stroke="#2E3A50" stroke-width="2"/>'
    + '<polyline points="80,340 210,260 350,320 490,220 620,300 740,150" fill="none" stroke="#3E4A62" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round"/>'
    + '<text x="40" y="48" font-size="15" fill="#7D92B0" font-family="Arial">МАРШРУТ СМЕНЫ · ТАПНИ ПО УЗЛУ, ЧТОБЫ ЗАЙТИ НА ОБЪЕКТ</text>'
    + nodeSvg('sweet', 80, 340) + nodeSvg('hronos', 210, 260) + nodeSvg('volt', 350, 320) + nodeSvg('milk', 490, 220) + nodeSvg('steel', 620, 300) + atomSvg(740, 150) + '</svg>';
  setRoot(wrap(
    titleBar('КАРТА ПРОМЗОНЫ', 'Разряд: ' + rankName(prog.rank) + ' · Звёзд: ' + totalStars() + ' из 45 · Уровней сдано: ' + countDone() + ' из 15')
    + banner + svg
    + '<div style="color:#7D92B0;font-size:13.5px;margin-top:8px;font-family:Segoe UI, Arial, sans-serif;">Звёзды: до 3 за смену (в оптимум ходов — 3). 30 звёзд открывают врата второй главы.</div>'
    + '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">' + btnGhost('◀ ИНСТРУКТАЖ', 'goProlog()') + btnGhost('СКЛАД ИНСТРУМЕНТОВ', 'goWarehouse()') + '</div>'
  ));
}
function goFactory(id) {
  var f = getFactory(id); if (!f) return;
  if (factoryState(id) === 'locked') { flashLocked(f.lockedText || 'Объект закрыт — сдай предыдущий.'); return; }
  goNaryad(id);
}
function flashLocked(text) {
  lockMsg = text; goMap();
  if (lockTimer) clearTimeout(lockTimer);
  lockTimer = setTimeout(function () { lockMsg = ''; goMap(); }, 2800);
}
function goAtom() {
  if (totalStars() < 30) { flashLocked('Врата «Атомной станции» откроются за 30 звёзд. У тебя ' + totalStars() + '. Проходи смены качественно — в оптимум ходов.'); return; }
  setRoot(wrap(titleBar('ГЛАВА 2 · АТОМНАЯ СТАНЦИЯ «ИКАР-4»', 'Звёзд собрано: ' + totalStars() + ' — врата открыты')
    + '<div style="border:2px solid #B98CF0;background:#1B1230;border-radius:12px;padding:20px;font-family:Segoe UI, Arial, sans-serif;">'
    + '<div style="color:#D9C4FF;font-size:17px;font-weight:bold;">За вратами — новая глава</div>'
    + '<div style="color:#C7D3E4;font-size:15px;margin-top:10px;line-height:1.6;">Станция «ИКАР-4» не принимает наряды у случайных людей. Мария Сомова передаёт тебе свой жетон диспетчера: теперь контуры станции — твоя ответственность. Продолжение следует…</div></div>'
    + '<div style="margin-top:16px;">' + btnAmber('◀ НА КАРТУ', 'goMap()') + '</div>'));
}
function goProlog() { startProlog(APP_ROOT); }

function diffButton(id, diff) {
  var f = getFactory(id); var missing = toolMissing(diff); var p = facProg(id);
  if (diff === 'engineer' && p.m === 0) return '<div>' + btnGhost('ИНЖЕНЕР · ЗАКРЫТО 🔒', 'flashLevelLock()') + '<div style="color:#5A6478;font-size:13px;margin-top:6px;font-family:Segoe UI, Arial, sans-serif;">Откроется после сдачи МАСТЕРА.</div></div>';
  if (missing !== '') return '<div>' + btnGhost(diffTitle(diff) + ' · НУЖНА ПОДГОТОВКА 🔒', 'flashToolLock(\'' + diff + '\')') + '<div style="color:#5A6478;font-size:13px;margin-top:6px;max-width:220px;font-family:Segoe UI, Arial, sans-serif;">Не хватает: ' + missing + '</div></div>';
  return btnAmber(diffTitle(diff) + ' · НАЧАТЬ', "startRepair('" + id + "','" + diff + "')");
}
function flashLevelLock() { lockMsg = 'Уровень ИНЖЕНЕР откроется, когда пройдёшь МАСТЕРА.'; goNaryad(currentId); if (lockTimer) clearTimeout(lockTimer); lockTimer = setTimeout(function () { lockMsg = ''; goNaryad(currentId); }, 2800); }
function flashToolLock(diff) { lockMsg = 'Без инструмента не пускают: ' + toolMissing(diff); goNaryad(currentId); if (lockTimer) clearTimeout(lockTimer); lockTimer = setTimeout(function () { lockMsg = ''; goNaryad(currentId); }, 3200); }
function goNaryad(id) {
  currentId = id; var f = getFactory(id); if (!f) return; var p = facProg(id); var doneNote = '';
  if (factoryState(id) === 'done') doneNote = '<div style="color:#9FE8C0;font-size:14px;margin:12px 0;font-family:Segoe UI, Arial, sans-serif;">Объект сдавался. Звёзды: ученик ★' + p.n + ' · мастер ★' + p.m + ' · инженер ★' + p.e + '</div>';
  setRoot(wrap(titleBar('НАРЯД-ЗАКАЗ · ' + f.title, 'Разряд: ' + rankName(f.rank) + ' · Выбери сложность')
    + '<div style="border:1px solid #2E3A50;background:#1B2230;border-radius:12px;padding:16px 18px;font-family:Segoe UI, Arial, sans-serif;">'
    + '<div style="color:#F08C1E;font-weight:bold;font-size:16px;margin-bottom:8px;">' + f.title + '</div>'
    + '<div style="color:#C7D3E4;font-size:15px;line-height:1.5;">' + f.story + '</div>'
    + '<div style="color:#FFD34D;font-size:15px;margin-top:12px;line-height:1.5;">Иван Петрович: «' + f.petrovichFirst + '»</div>'
    + '<div style="color:#8FB9D9;font-size:13.5px;margin-top:10px;">' + f.mechNote + '</div></div>'
    + doneNote
    + '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px;align-items:flex-start;">' + diffButton(id, 'newbie') + diffButton(id, 'master') + diffButton(id, 'engineer') + '</div>'
    + '<div style="margin-top:14px;">' + btnGhost('◀ КАРТА', 'goMap()') + '</div>'));
}

function workshopMiniSvg() {
  var solved = ENGINE.isSolved();
  var s = '<svg viewBox="0 0 800 170" style="width:100%;display:block;">';
  s += '<rect width="800" height="170" fill="#2E3542"/><rect x="60" y="20" width="90" height="60" rx="6" fill="#1B2230" stroke="#3E4656" stroke-width="2"/>';
  s += '<rect x="650" y="20" width="90" height="60" rx="6" fill="#1B2230" stroke="#3E4656" stroke-width="2"/><rect x="0" y="140" width="800" height="30" fill="#3A4250"/>';
  s += '<rect x="150" y="112" width="500" height="14" rx="5" fill="#6E7788"/>';
  if (solved) s += '<circle cx="180" cy="106" r="8" fill="#E86A8A"><animate attributeName="cx" values="180;620" dur="3.2s" repeatCount="indefinite"/></circle>';
  s += cloud(360, 30, 260, solved ? 'Замкнули! Красота.' : 'Хм… где-то контур рвётся…', 'left');
  s += person('engineer', 620, 136, 0.9, false, solved ? 'talk' : 'think');
  return s + '</svg>';
}
function chipsHtml() {
  return '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">'
    + '<span style="border:1px dashed #7D92B0;border-radius:20px;padding:6px 14px;color:#C7D3E4;font-size:13.5px;font-family:Segoe UI, Arial, sans-serif;">🔧 Ключ — тап по узлу</span>'
    + '<span style="border:1px dashed #F59E42;border-radius:20px;padding:6px 14px;color:#FFD34D;font-size:13.5px;font-family:Segoe UI, Arial, sans-serif;">🧩 Слот — перебрать секцию</span></div>';
}
function startRepair(id, diff) {
  currentId = id; curDiff = diff; var f = getFactory(id); if (!f) return;
  if (factoryState(id) === 'locked') { flashLocked(f.lockedText || 'Объект закрыт.'); return; }
  setRoot(wrap(titleBar('РЕМОНТ · ' + f.title, 'Сложность: ' + diffTitle(diff) + ' · 7 поломок')
    + '<div id="radioLine" style="border:1px solid #2E3A50;background:#22304A;border-radius:10px;padding:10px 16px;color:#FFD34D;font-size:14.5px;margin-bottom:12px;font-family:Segoe UI, Arial, sans-serif;">Иван Петрович: «' + f.petrovichFirst + '»</div>'
    + '<div id="enginePlace"></div>' + chipsHtml()
    + '<div style="margin-top:14px;border:1px solid #2E3A50;border-radius:10px;overflow:hidden;"><div id="objectMini"></div></div>'
    + '<div id="winOverlay" style="display:none;margin-top:14px;border:2px solid #F59E42;background:#2A1E10;border-radius:12px;padding:16px 18px;text-align:center;">'
    + '<div id="winTitle" style="color:#FFD34D;font-size:19px;font-weight:bold;font-family:Segoe UI, Arial, sans-serif;"></div><div id="winSub" style="color:#C7D3E4;font-size:14.5px;margin-top:6px;"></div>'
    + '<div style="margin-top:12px;">' + btnAmber('ЗАБРАТЬ НАГРАДУ ➔', 'claimReward()') + '</div></div>'
    + '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">'
    + btnGhost('◀ КАРТА', 'goMap()') + btnGhost('НАРЯД', 'goNaryadCurrent()') + btnGhost('СБРОС', 'resetLevel()') 
    + btnGhost('💡 ПОДСКАЗКА', 'showHint()') // ДОБАВЛЕНА КНОПКА
    + '</div>'));
  ENGINE.mount('enginePlace'); ENGINE.setSolvedCallback(winFactory); ENGINE.load(currentId, lvKey(curDiff));
  document.getElementById('objectMini').innerHTML = workshopMiniSvg(); startRadio();
}
function showHint() { ENGINE.showHint(); }
function goNaryadCurrent() { goNaryad(currentId); }
function refreshMini() { var m = document.getElementById('objectMini'); if (m) m.innerHTML = workshopMiniSvg(); }
function resetLevel() { ENGINE.reset(); radioSet('Иван Петрович: «Схема снова «как приехало». Работай по чертежу.»'); var ov = document.getElementById('winOverlay'); if (ov) ov.style.display = 'none'; refreshMini(); }
function radioSet(text) { var el = document.getElementById('radioLine'); if (el) el.innerHTML = text; }
function startRadio() {
  stopRadio(); var n = 0;
  radioTimer = setInterval(function () {
    n++; if (n < 3) radioSet('Иван Петрович: «' + ENGINE.diagnose() + '»');
    else radioSet('Иван Петрович: «Застрял? СБРОС вернёт схему, а ПОДСКАЗКА покажет первую поломку.»');
  }, 15000);
}
function stopRadio() { if (radioTimer) { clearInterval(radioTimer); radioTimer = null; } }

function winFactory() {
  stopRadio(); var st = ENGINE.getStars(); var p = facProg(currentId); var fld = lvField(curDiff); var improved = st > p[fld];
  if (improved) { p[fld] = st; saveProg(); }
  var ov = document.getElementById('winOverlay');
  if (ov) {
    var wt = document.getElementById('winTitle'), ws = document.getElementById('winSub');
    var starsLine = ''; var i = 0; while (i < st) { starsLine += '★'; i++; } while (i < 3) { starsLine += '☆'; i++; }
    if (wt) wt.innerHTML = 'СМЕНА СДАНА! ЗВЁЗД: ' + starsLine;
    if (ws) ws.innerHTML = (improved ? 'Новый лучший результат!' : 'Лучший результат: ★' + p[fld] + '.') + ' Всего звёзд: ' + totalStars() + '/45.';
    ov.style.display = 'block';
  }
  refreshMini();
}
function claimReward() {
  var f = getFactory(currentId); if (!f) return; var granted = false;
  if (currentId === 'sweet' && !prog.magnet) { prog.magnet = true; prog.rank = Math.max(prog.rank, 2); granted = true; }
  if (currentId === 'hronos' && !prog.wrench) { prog.wrench = true; prog.rank = Math.max(prog.rank, 3); granted = true; }
  if (currentId === 'volt' && !prog.phase) { prog.phase = true; prog.rank = Math.max(prog.rank, 4); granted = true; }
  if (currentId === 'milk' && !prog.press) { prog.press = true; prog.rank = Math.max(prog.rank, 5); granted = true; }
  if (currentId === 'steel' && !prog.goldkey) { prog.goldkey = true; prog.rank = Math.max(prog.rank, 6); granted = true; }
  saveProg(); var storyBlock = '';
  if (granted && f.note) storyBlock = '<div style="margin-top:16px;border:2px solid #B9A98F;background:#F2E3D5;border-radius:10px;padding:14px 18px;color:#4A4238;font-size:15px;line-height:1.5;font-family:Segoe UI, Arial, sans-serif;transform:rotate(-1deg);">' + f.note + '</div>';
  var rewardLine = granted ? 'В сумку добавлено: ' + f.reward + '. Разряд: ' + rankName(prog.rank) + '.' : 'Награда уже в сумке. Разряд: ' + rankName(prog.rank) + '.';
  setRoot(wrap(titleBar('ОБЪЕКТ СДАН!', '')
    + '<div style="border:2px solid #F59E42;background:#1B2230;border-radius:12px;padding:18px;text-align:center;font-family:Segoe UI, Arial, sans-serif;">'
    + '<div style="color:#FFD34D;font-size:20px;font-weight:bold;">' + f.reward + '</div>'
    + '<div style="color:#C7D3E4;font-size:15px;margin-top:8px;">' + rewardLine + '</div></div>'
    + storyBlock + '<div style="text-align:center;margin-top:18px;">' + btnAmber('НА КАРТУ ➔', 'goMap()') + '</div>'));
}
function whRow(label, have, note) {
  var col = have ? '#C7D3E4' : '#5A6478'; var mark = have ? '— есть' : '— нет';
  return '<div style="display:flex;justify-content:space-between;align-items:center;border:1px solid #2E3A50;background:#1B2230;border-radius:10px;padding:12px 16px;margin-bottom:10px;font-family:Segoe UI, Arial, sans-serif;">'
    + '<div><div style="color:' + col + ';font-size:15px;font-weight:bold;">' + label + '</div><div style="color:#7D92B0;font-size:13px;margin-top:2px;">' + note + '</div></div>'
    + '<div style="color:' + col + ';font-size:13.5px;">' + mark + '</div></div>';
}
function goWarehouse() {
  setRoot(wrap(titleBar('СКЛАД ИНСТРУМЕНТОВ', 'Подготовка к сменам')
    + whRow('🔧 Гаечный ключ', true, 'Базовый. Поворот узлов и источника.')
    + whRow('🔌 Тестер', true, 'Базовый. Диагностика контура.')
    + whRow('🧲 Магнитный захват', prog.magnet, 'Нужен для МАСТЕРА.')
    + whRow('🔧 Разводной ключ', prog.wrench, 'Нужен для МАСТЕРА.')
    + whRow('⚡ Индикатор фазы', prog.phase, 'Нужен для ИНЖЕНЕРА.')
    + whRow('🥛 Пресс-насадка', prog.press, 'Нужен для ИНЖЕНЕРА.')
    + whRow('🏆 Золотой гаечный ключ', prog.goldkey, 'Легенда цеха. Награда «Стальграда».')
    + '<div style="margin-top:14px;">' + btnGhost('◀ НАЗАД', 'goMap()') + '</div>'));
}
function startRepairFromProlog() { goFactory('sweet'); }
window.startRepairFromProlog = startRepairFromProlog;
function bootApp() { loadProg(); window.APP_STARTED = true; startProlog(APP_ROOT); }
if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', bootApp); } else { bootApp(); }