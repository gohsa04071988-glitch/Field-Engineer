var mountId = ''; var currentFactory = null; var currentLevel = 'l1';
var head = null; var slotPiece = null; var wasSolved = false; var failedNow = false;
var onSolvedFn = null; var maxMoves = 0; var movesLeft = 0; var movesUsed = 0;
var parMoves = 0; var latchedNodes = null; var unlockedLatches = {};
var lastActionTime = Date.now(); var forceHint = false; var hintInterval = null;

var ORX = 400; var ORY = 118; var STEP_A = 58; var STEP_B = 30;
var CUBE_A = 26; var CUBE_B = 15; var CUBE_D = 22;

function isoX(x, y) { return ORX + (x - y) * STEP_A; }
function isoY(x, y) { return ORY + (x + y) * STEP_B; }
function dirDx(d) { if (d === 1) return 1; if (d === 3) return -1; return 0; }
function dirDy(d) { if (d === 0) return -1; if (d === 2) return 1; return 0; }

function mkCell(name, t, kind, dir, x, y) {
  return { name: name, t: t, kind: kind, dir: dir, x: x, y: y,
    piece: null, hot: false, inSide: -1, outA: -1, outB: -1,
    spread: false, next: null, cycleState: 0 };
}
function linkCells(a, b) {
  if (!a && !b) return null; if (!a) return b; if (!b) return a;
  if (!a.next) { a.next = b; return b; }
  var tail = a; while (tail.next) { tail = tail.next; }
  if (tail !== b) { tail.next = b; } return b;
}
function findCell(x, y) { var c = head; while (c) { if (c.x === x && c.y === y) return c; c = c.next; } return null; }
function findCellByName(name) { var c = head; while (c) { if (c.name === name) return c; c = c.next; } return null; }

function acceptsSide(c, s) {
  if (c.t === 'bulb') return true; if (c.t === 'slot' || c.t === 'source') return false;
  if (c.kind === 'straight') return (s === c.dir || s === (c.dir + 2) % 4);
  if (c.kind === 'turn') return (s === c.dir || s === (c.dir + 1) % 4);
  if (c.kind === 'tee') return (s === c.dir || s === (c.dir + 1) % 4 || s === (c.dir + 2) % 4);
  return false;
}
function outSidesFor(c, s) {
  if (c.kind === 'straight') return { a: (s === c.dir) ? (c.dir + 2) % 4 : c.dir, b: -1 };
  if (c.kind === 'turn') return { a: (s === c.dir) ? (c.dir + 1) % 4 : c.dir, b: -1 };
  if (c.kind === 'tee') {
    var s1 = c.dir, s2 = (c.dir + 1) % 4, s3 = (c.dir + 2) % 4;
    if (s === s1) return { a: s2, b: s3 }; if (s === s2) return { a: s1, b: s3 };
    return { a: s1, b: s2 };
  }
  return { a: -1, b: -1 };
}
function connSides(c) {
  if (c.kind === 'straight') return { s1: c.dir, s2: (c.dir + 2) % 4, s3: -1 };
  if (c.kind === 'turn') return { s1: c.dir, s2: (c.dir + 1) % 4, s3: -1 };
  if (c.kind === 'tee') return { s1: c.dir, s2: (c.dir + 1) % 4, s3: (c.dir + 2) % 4 };
  return { s1: -1, s2: -1, s3: -1 };
}

function applyFaults(h, recipe) {
  if (!recipe) return;
  for (var k in recipe) {
    var c = findCellByName(k); if (!c) continue;
    var mode = recipe[k];
    if (mode === 'rot') c.dir = (c.dir + 3) % 4;
    else if (mode === 'rust') c.dir = (c.dir + 2) % 4;
    else if (mode === 'empty') { if (c.t === 'slot') c.piece = null; }
    else if (mode === 'wrong') { if (c.t === 'slot') c.piece = { kind: 'turn', dir: 1 }; }
    else if (mode === 'src') { if (c.t === 'source') c.dir = (c.dir + 3) % 4; }
  }
}
function computePar(recipe) {
  var par = 0; var rev = currentFactory && currentFactory.reverseNodes === true;
  if (!recipe) return 0;
  for (var k in recipe) {
    var m = recipe[k];
    if (m === 'rust' || m === 'wrong') par += 2;
    else if (m === 'rot' && rev) par += 3; else par += 1;
  }
  return par;
}

function latchNamesInit(latches) { latchedNodes = latches; unlockedLatches = {}; }
function isLatched(name) {
  if (unlockedLatches[name]) return false; // Одноразовая защелка
  if (!latchedNodes || !latchedNodes[name]) return false;
  return !latchBranchHot(name);
}
function latchBranchHot(name) {
  var c = findCellByName(name); if (!c) return true;
  var w = head;
  while (w) {
    if (w.hot && (w.t === 'node' || w.t === 'source')) {
      var s = (w.t === 'source') ? w.dir : w.outA; var pass = 0;
      while (pass < 2) {
        if (pass === 1 && w.t !== 'source') s = w.outB;
        if (s >= 0) {
          var nb = findCell(w.x + dirDx(s), w.y + dirDy(s));
          if (nb && nb.name === name) return true;
        }
        pass++;
      }
    }
    w = w.next;
  }
  return false;
}

function resetEnergy() {
  var c = head;
  while (c) { c.hot = false; c.inSide = -1; c.outA = -1; c.outB = -1; c.spread = false; c = c.next; }
}
function trySpread(w, side, flag) {
  if (side < 0) return;
  var nb = findCell(w.x + dirDx(side), w.y + dirDy(side)); var inS = (side + 2) % 4;
  if (nb && !nb.hot && acceptsSide(nb, inS)) {
    nb.hot = true; nb.inSide = inS;
    if (nb.t === 'bulb') { nb.outA = -1; nb.outB = -1; }
    else { var outs = outSidesFor(nb, inS); nb.outA = outs.a; nb.outB = outs.b; }
    flag.v = true;
  }
}
function computeEnergy() {
  resetEnergy();
  var src = null, bulbs = 0, count = 0; var c = head;
  while (c) { if (c.t === 'source') src = c; if (c.t === 'bulb') bulbs++; count++; c = c.next; }
  if (!src || bulbs === 0) return false;
  src.hot = true; src.outA = src.dir; src.outB = -1;
  var flag = { v: true }, pass = 0;
  while (flag.v && pass < count + 2) {
    flag.v = false; var w = head;
    while (w) {
      if (w.hot && !w.spread) { trySpread(w, w.outA, flag); trySpread(w, w.outB, flag); w.spread = true; }
      w = w.next;
    }
    pass++;
  }
  // Фиксация одноразовых защелок
  if (latchedNodes) {
    for (var k in latchedNodes) { if (latchBranchHot(k)) unlockedLatches[k] = true; }
  }
  return allBulbsHot();
}
function allBulbsHot() {
  var any = false, c = head;
  while (c) { if (c.t === 'bulb') { any = true; if (!c.hot) return false; } c = c.next; }
  return any;
}
function bulbHot() { var c = head; while (c) { if (c.t === 'bulb' && c.hot) return true; c = c.next; } return false; }

function autoHint() {
  if (!head || failedNow) return '';
  var w = head;
  while (w) {
    if (w.hot) {
      var s = w.outA, pass = 0;
      while (pass < 2) {
        if (pass === 1) s = w.outB;
        if (s >= 0) {
          var nb = findCell(w.x + dirDx(s), w.y + dirDy(s));
          if (!nb) return w.name;
          if (!nb.hot) {
            if (nb.t === 'slot') return nb.name;
            if (nb.t === 'node' && !acceptsSide(nb, (s + 2) % 4)) {
              if (!isLatched(nb.name)) return nb.name;
            }
          }
        }
        pass++;
      }
    }
    w = w.next;
  }
  return '';
}

function diagnose() {
  if (!head) return 'Схема не загружена.'; var src = null, c = head;
  while (c) { if (c.t === 'source') src = c; c = c.next; }
  if (!src) return 'На схеме нет источника питания.';
  if (allBulbsHot()) return 'Все контуры замкнуты — оборудование работает!';
  var walker = src, steps = 0;
  while (walker && walker.outA >= 0 && steps < 40) {
    var nb = findCell(walker.x + dirDx(walker.outA), walker.y + dirDy(walker.outA));
    if (!nb) return 'Контур рвётся в пустоту — узел «' + walker.name + '» смотрит мимо схемы.';
    if (!nb.hot) {
      if (nb.t === 'slot') return 'Дырка в контуре: тапни по слоту — перебери секции, пока не встанет нужная.';
      if (nb.t === 'node') {
        if (isLatched(nb.name)) return 'Узел «' + nb.name + '» на защёлке — сначала подай ток на соседнюю ветку.';
        return 'Узел «' + nb.name + '» смотрит не туда — поверни гаечным ключом.';
      }
    }
    walker = nb; steps++;
  }
  return 'Контур разомкнут — часть ветки не под током. Проверь источник.';
}

function levelConfig(f, lk) { return f && f.levels ? f.levels[lk] : null; }
function levelTitle(lv) {
  if (lv === 'l1') return 'СМЕНА 1 · СТАЖЁР'; if (lv === 'l4') return 'СМЕНА 4 · МАСТЕР';
  if (lv === 'l7') return 'СМЕНА 7 · ГУРУ ЦЕХА'; return 'СМЕНА 1';
}
function libGet(id) { return window.FACTORY_LIB ? window.FACTORY_LIB[id] : null; }

function calcStars() {
  if (!allBulbsHot()) return 0; if (movesUsed <= parMoves) return 3;
  if (movesUsed <= parMoves + 2) return 2; return 1;
}

var audioCtx = null;
function tone(freq, dur) {
  try {
    if (!audioCtx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; audioCtx = new AC(); }
    var o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = freq; o.type = 'square'; g.gain.value = 0.06;
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (err) {}
}
function sndClick() { tone(220, 0.08); } function sndPlace() { tone(330, 0.12); }
function sndDeny() { tone(110, 0.2); } function sndFail() { tone(140, 0.3); }
function sndSuccess() { tone(440, 0.15); setTimeout(function () { tone(660, 0.25); }, 160); }
function sndStar() { tone(880, 0.12); setTimeout(function () { tone(1170, 0.18); }, 140); }

function spendMove() { movesUsed++; movesLeft--; if (movesLeft <= 0 && !allBulbsHot()) { failedNow = true; sndFail(); } }

function tap(name) {
  if (failedNow) return; var c = findCellByName(name); if (!c) return;
  lastActionTime = Date.now(); forceHint = false;

  if (c.cycleState > 0) {
    if (c.cycleState === 1) { c.kind = 'turn'; c.dir = 1; c.cycleState = 2; }
    else if (c.cycleState === 2) { c.t = 'slot'; c.kind = null; c.cycleState = 0; }
    sndClick(); spendMove();
  } else if (c.t === 'node') {
    if (isLatched(name)) { sndDeny(); render(); return; }
    var fwd = currentFactory && currentFactory.reverseNodes === true;
    c.dir = fwd ? (c.dir + 3) % 4 : (c.dir + 1) % 4;
    sndClick(); spendMove();
  } else if (c.t === 'slot') {
    if (c.piece) { c.piece = null; sndClick(); spendMove(); }
    else if (currentFactory && currentFactory.cycleSlot === true) {
      c.t = 'node'; c.kind = 'straight'; c.dir = 1; c.cycleState = 1;
      sndPlace(); spendMove();
    } else if (slotPiece) {
      c.t = 'node'; c.kind = slotPiece.kind; c.dir = slotPiece.dir; sndPlace(); spendMove();
    }
  } else if (c.t === 'source') {
    c.dir = (c.dir + 1) % 4; sndClick(); spendMove();
  } else return;

  var solved = computeEnergy(); if (solved) failedNow = false;
  render();
  if (solved && !wasSolved) {
    wasSolved = true; sndSuccess(); if (calcStars() === 3) sndStar();
    if (onSolvedFn) onSolvedFn();
  }
}

function copyCells(srcHead) {
  var newHead = null, newTail = null, c = srcHead;
  while (c) {
    var n = mkCell(c.name, c.t, c.kind, c.dir, c.x, c.y);
    n.piece = c.piece || null; n.cycleState = c.cycleState || 0;
    if (!newHead) newHead = n; else newTail.next = n;
    newTail = n; c = c.next;
  }
  return newHead;
}

function load(id, lv) {
  if (['l1','l2','l3','l4','l5','l6','l7'].indexOf(lv) < 0) lv = 'l1';
  currentLevel = lv; var f = libGet(id) || window.DEMO_FACTORY;
  currentFactory = f; head = copyCells(f.build(lv)); slotPiece = f.slotPiece || null;
  var lc = levelConfig(f, lv); parMoves = computePar(lc ? lc.faults : null);
  maxMoves = parMoves + ((lc && lc.slack) ? lc.slack : 0); movesLeft = maxMoves;
  if (lc && lc.faults) applyFaults(head, lc.faults);
  latchNamesInit(lc ? lc.latches : null);
  movesUsed = 0; failedNow = false; wasSolved = false; lastActionTime = Date.now(); forceHint = false;
  computeEnergy(); render();
  
  if (hintInterval) clearInterval(hintInterval);
  hintInterval = setInterval(function() {
    if (!wasSolved && !failedNow) {
      if (Date.now() - lastActionTime > 15000 && !forceHint) {
        forceHint = true; render();
      }
    }
  }, 1000);
}
function reset() { if (currentFactory) load(currentFactory.id, currentLevel); }
function mount(id) {
  mountId = id; var host = document.getElementById(id);
  if (!host) { host = document.createElement('div'); host.id = id; document.body.appendChild(host); }
  host.innerHTML = '<div id="engineBox"></div>';
}

function sideVecX(sd) { if (sd === 0 || sd === 1) return CUBE_A / 2; if (sd === 2 || sd === 3) return -CUBE_A / 2; return 0; }
function sideVecY(sd) { if (sd === 0 || sd === 3) return -CUBE_B / 2; if (sd === 1 || sd === 2) return CUBE_B / 2; return 0; }
function portSvg(sx, sy, sd, col) {
  if (sd < 0) return ''; var px = sx + sideVecX(sd), py = sy + sideVecY(sd);
  return '<line x1="'+sx+'" y1="'+sy+'" x2="'+px+'" y2="'+py+'" stroke="'+col+'" stroke-width="2.5" opacity="0.95"/><circle cx="'+px+'" cy="'+py+'" r="2.6" fill="'+col+'"/>';
}
function cubeSvg(c, clickable) {
  var hot = c.hot, col = hot ? '#F59E42' : '#7D92B0', faceFill = hot ? '#3A2A14' : '#22304A';
  var sx = isoX(c.x, c.y), sy = isoY(c.x, c.y), a = CUBE_A, v = CUBE_B, d = CUBE_D;
  var s = '<g' + (clickable ? ' onclick="ENGINE.tap(\''+c.name+'\')" style="cursor:pointer;"' : '') + '>';
  s += '<polygon points="'+sx+','+(sy-v)+' '+(sx+a)+','+sy+' '+sx+','+(sy+v)+' '+(sx-a)+','+sy+'" fill="'+faceFill+'" stroke="'+col+'" stroke-width="1.6" opacity="0.95"/>';
  s += '<line x1="'+sx+'" y1="'+(sy-v)+'" x2="'+sx+'" y2="'+(sy-v+d)+'" stroke="'+col+'" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.45"/>';
  s += '<line x1="'+(sx-a)+'" y1="'+sy+'" x2="'+(sx-a)+'" y2="'+(sy+d)+'" stroke="'+col+'" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.45"/>';
  s += '<line x1="'+(sx+a)+'" y1="'+sy+'" x2="'+(sx+a)+'" y2="'+(sy+d)+'" stroke="'+col+'" stroke-width="1.5" opacity="0.9"/>';
  s += '<line x1="'+sx+'" y1="'+(sy+v)+'" x2="'+sx+'" y2="'+(sy+v+d)+'" stroke="'+col+'" stroke-width="1.5" opacity="0.9"/>';
  s += '<polygon points="'+sx+','+(sy-v+d)+' '+(sx+a)+','+(sy+d)+' '+sx+','+(sy+v+d)+' '+(sx-a)+','+(sy+d)+'" fill="none" stroke="'+col+'" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.45"/>';
  if (hot) s += '<polygon points="'+sx+','+(sy-v)+' '+(sx+a)+','+sy+' '+sx+','+(sy+v)+' '+(sx-a)+','+sy+'" fill="none" stroke="#FFD34D" stroke-width="2.5" opacity="0.8"><animate attributeName="opacity" values="0.9;0.3;0.9" dur="1.6s" repeatCount="indefinite"/></polygon>';
  if (c.t === 'node') {
    var cs = connSides(c);
    s += portSvg(sx, sy, cs.s1, col) + portSvg(sx, sy, cs.s2, col) + portSvg(sx, sy, cs.s3, col);
    if (c.kind === 'tee') s += '<text x="'+sx+'" y="'+(sy-8)+'" text-anchor="middle" font-size="11" font-weight="bold" fill="'+col+'" font-family="Arial">Т</text>';
    if (currentFactory && currentFactory.reverseNodes === true) s += '<circle cx="'+sx+'" cy="'+(sy+2)+'" r="2.2" fill="'+col+'"/>';
    if (isLatched(c.name)) s += '<text x="'+sx+'" y="'+(sy+14)+'" text-anchor="middle" font-size="12" fill="#FF7A5A" font-family="Arial">⚡</text>';
  }
  return s + '</g>';
}
function slotSvg(c) {
  var sx = isoX(c.x, c.y), sy = isoY(c.x, c.y), a = CUBE_A, v = CUBE_B;
  var label = c.piece ? 'ЧУЖОЕ' : (currentFactory && currentFactory.cycleSlot === true ? 'ЛИСТОК' : 'СЛОТ');
  var s = '<g onclick="ENGINE.tap(\''+c.name+'\')" style="cursor:pointer;">';
  s += '<polygon points="'+sx+','+(sy-v)+' '+(sx+a)+','+sy+' '+sx+','+(sy+v)+' '+(sx-a)+','+sy+'" fill="#2A1E10" stroke="#F59E42" stroke-width="2" stroke-dasharray="6 5"/>';
  s += '<text x="'+sx+'" y="'+(sy+4)+'" text-anchor="middle" font-size="11" font-weight="bold" fill="#F59E42" font-family="Arial">'+label+'</text>';
  
  // ИСПРАВЛЕНИЕ UX: Индикатор листания
  if (currentFactory && currentFactory.cycleSlot === true) {
    var state = c.cycleState || 0;
    var dotY = sy + v + 12;
    s += '<circle cx="' + (sx - 12) + '" cy="' + dotY + '" r="3.5" fill="' + (state === 0 ? '#F59E42' : '#5A6478') + '"/>';
    s += '<circle cx="' + sx + '" cy="' + dotY + '" r="3.5" fill="' + (state === 1 ? '#F59E42' : '#5A6478') + '"/>';
    s += '<circle cx="' + (sx + 12) + '" cy="' + dotY + '" r="3.5" fill="' + (state === 2 ? '#F59E42' : '#5A6478') + '"/>';
  }
  return s + '</g>';
}
function sourceSvg(c) {
  var sx = isoX(c.x, c.y), sy = isoY(c.x, c.y), a = CUBE_A, v = CUBE_B;
  var s = '<g onclick="ENGINE.tap(\''+c.name+'\')" style="cursor:pointer;">';
  s += '<polygon points="'+sx+','+(sy-v)+' '+(sx+a)+','+sy+' '+sx+','+(sy+v)+' '+(sx-a)+','+sy+'" fill="#2A1E10" stroke="#F59E42" stroke-width="2"/>';
  s += '<line x1="'+sx+'" y1="'+sy+'" x2="'+(sx+sideVecX(c.dir)*1.7)+'" y2="'+(sy+sideVecY(c.dir)*1.7)+'" stroke="#F59E42" stroke-width="2.5"/>';
  s += '<circle cx="'+sx+'" cy="'+(sy-6)+'" r="6" fill="#F59E42"/><circle cx="'+sx+'" cy="'+(sy-6)+'" r="11" fill="none" stroke="#F59E42" opacity="0.4"/>';
  s += '<line x1="'+sx+'" y1="'+(sy-22)+'" x2="'+sx+'" y2="'+(sy-46)+'" stroke="#7D92B0" stroke-width="1.2"/><text x="'+sx+'" y="'+(sy-52)+'" text-anchor="middle" font-size="12.5" fill="#7D92B0" font-family="Arial">ИСТОЧНИК 12 В</text></g>';
  return s;
}
function bulbSvg(c) {
  var sx = isoX(c.x, c.y), sy = isoY(c.x, c.y), col = c.hot ? '#F59E42' : '#7D92B0', by = sy - CUBE_B - 40;
  var s = cubeSvg(c, false);
  s += '<line x1="'+sx+'" y1="'+(sy-CUBE_B)+'" x2="'+sx+'" y2="'+(sy-CUBE_B-27)+'" stroke="'+col+'" stroke-width="2"/>';
  if (c.hot) s += '<circle cx="'+sx+'" cy="'+by+'" r="24" fill="#F59E42" opacity="0.22"/>';
  s += '<circle cx="'+sx+'" cy="'+by+'" r="13" fill="'+(c.hot ? '#F59E42' : 'none')+'" stroke="'+col+'" stroke-width="2.5"/>';
  s += '<path d="M '+(sx-6)+' '+(by+7)+' Q '+sx+' '+(by-9)+' '+(sx+6)+' '+(by+7)+'" stroke="'+col+'" stroke-width="2" fill="none"/>';
  s += '<line x1="'+sx+'" y1="'+(by-20)+'" x2="'+sx+'" y2="'+(by-40)+'" stroke="#7D92B0" stroke-width="1.2"/><text x="'+sx+'" y="'+(by-46)+'" text-anchor="middle" font-size="12.5" fill="#7D92B0" font-family="Arial">'+(c.label||'КОЛБА')+'</text>';
  return s;
}
function gridDotsSvg() {
  var f = currentFactory; if (!f) return '';
  var s = '', gx = 0;
  while (gx < f.gridW) {
    var gy = 0; while (gy < f.gridH) { s += '<circle cx="'+isoX(gx,gy)+'" cy="'+isoY(gx,gy)+'" r="2" fill="#7D92B0" opacity="0.3"/>'; gy++; } gx++;
  } return s;
}
function pathSvg() {
  var src = null, c = head; while (c) { if (c.t === 'source') src = c; c = c.next; }
  if (!src) return '';
  var pts = '', walker = src, steps = 0;
  while (walker && steps < 40) {
    if (pts !== '') pts += ' ';
    pts += isoX(walker.x, walker.y) + ',' + (isoY(walker.x, walker.y) - 8);
    if (walker.outA < 0) break;
    var nb = findCell(walker.x + dirDx(walker.outA), walker.y + dirDy(walker.outA));
    if (!nb || !nb.hot) break; walker = nb; steps++;
  }
  return '<polyline points="'+pts+'" fill="none" stroke="#F59E42" stroke-width="3" opacity="0.85" stroke-linejoin="round" stroke-linecap="round"><animate attributeName="opacity" values="0.9;0.4;0.9" dur="1.4s" repeatCount="indefinite"/></polyline>';
}
function hintSvg() {
  if (wasSolved) return '';
  var name = autoHint(); if (!name) return '';
  // Ждём 15 секунд или нажатия кнопки
  if (!forceHint && (Date.now() - lastActionTime < 15000)) return '';
  
  var c = findCellByName(name); if (!c) return '';
  var sx = isoX(c.x, c.y), sy = isoY(c.x, c.y), tool = (c.t === 'slot') ? 'СЕКЦИЯ' : 'КЛЮЧ';
  return '<g transform="translate('+sx+','+(sy-54)+')"><animateTransform attributeName="transform" type="translate" values="0 0; 0 -8; 0 0" dur="1.1s" repeatCount="indefinite" additive="sum"/><text x="0" y="-12" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#FFD34D" font-family="Arial">'+tool+'</text><polygon points="0,14 9,-2 -9,-2" fill="#FFD34D"><animate attributeName="opacity" values="1;0.2;1" dur="0.9s" repeatCount="indefinite"/></polygon></g>';
}
function sheetSvg(solvedNow) {
  var f = currentFactory; if (!f) return '';
  var s = '<rect width="800" height="470" fill="#141A26"/><rect x="30" y="16" width="740" height="400" rx="8" fill="#1B2230" stroke="#2E3A50" stroke-width="2"/>';
  s += gridDotsSvg() + '<text x="58" y="52" font-size="15" fill="#7D92B0" font-family="Arial">СХЕМА: '+f.title+' · '+levelTitle(currentLevel)+'</text>';
  var c = head;
  while (c) {
    if (c.t === 'source') s += sourceSvg(c); else if (c.t === 'slot') s += slotSvg(c);
    else if (c.t === 'bulb') s += bulbSvg(c); else s += cubeSvg(c, true);
    c = c.next;
  }
  if (solvedNow) s += pathSvg();
  return s + hintSvg();
}
function render() {
  var box = document.getElementById('engineBox'); if (!box) return;
  var movesTxt = ' · Ходы: ' + movesLeft + ' из ' + maxMoves + ' · Оптимум: ' + parMoves;
  var statusCol = '#C7D3E4', statusTxt = diagnose();
  if (failedNow) { statusCol = '#FF7A5A'; statusTxt = 'ХОДЫ КОНЧИЛИСЬ! Схема не замкнута. Нажми СБРОС или вернись на карту.'; }
  box.innerHTML = '<svg viewBox="0 0 800 470" style="width:100%;display:block;">' + sheetSvg(bulbHot()) + '</svg>' +
    '<div id="engStatus" style="margin-top:8px;padding:10px 14px;background:#1B2230;border:1px solid #2E3A50;border-radius:10px;color:'+statusCol+';font-size:15px;font-family:Segoe UI, Arial, sans-serif;">' + statusTxt + movesTxt + '</div>';
}

window.ENGINE = {
  mount: mount, load: load, reset: reset, tap: tap, diagnose: diagnose,
  getHintName: autoHint, isSolved: allBulbsHot, isFailed: function () { return failedNow; },
  getMoves: function () { return { left: movesLeft, max: maxMoves, used: movesUsed, par: parMoves }; },
  getStars: calcStars, setSolvedCallback: function (fn) { onSolvedFn = fn; },
  showHint: function() { forceHint = true; render(); }
};