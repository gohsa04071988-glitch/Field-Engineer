var PANEL_COUNT = 8;
var currentPanel = 1;
var bag = { key: false, tester: false };

function person(kind, x, y, s, flipped, pose) {
  var skin = '#F2C9A4'; var torso = '#8A93A6'; var pants = '#4A5264';
  if (kind === 'engineer') { torso = '#F08C1E'; pants = '#5A4230'; }
  if (kind === 'petrovich') { torso = '#7C8AA0'; pants = '#3E4656'; }
  if (kind === 'master') { torso = '#9A7B5A'; pants = '#4A4238'; }
  if (kind === 'worker' || kind === 'worker2') { torso = '#4E9B8F'; pants = '#3C4A58'; }
  if (kind === 'lusya') { torso = '#5B8DD9'; pants = '#3C4A58'; }
  var f = flipped ? -1 : 1;
  var legs = '<rect x="-11" y="-56" width="9" height="56" rx="4" fill="' + pants + '"/>'
    + '<rect x="2" y="-56" width="9" height="56" rx="4" fill="' + pants + '"/>'
    + '<rect x="-14" y="-6" width="14" height="6" rx="3" fill="#2B3242"/>'
    + '<rect x="0" y="-6" width="14" height="6" rx="3" fill="#2B3242"/>';
  var body = '<rect x="-17" y="-116" width="34" height="64" rx="10" fill="' + torso + '"/>';
  if (kind === 'engineer' || kind === 'worker' || kind === 'worker2' || kind === 'lusya') body += '<rect x="-17" y="-88" width="34" height="5" rx="2.5" fill="#FFD34D"/>';
  var armL = '<path d="M -14 -108 Q -22 -92 -19 -72" stroke="' + torso + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-19" cy="-70" r="4.5" fill="' + skin + '"/>';
  var armR = '<path d="M 14 -108 Q 22 -92 19 -72" stroke="' + torso + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="19" cy="-70" r="4.5" fill="' + skin + '"/>';
  if (pose === 'talk') armR = '<path d="M 14 -106 Q 30 -116 26 -94" stroke="' + torso + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="26" cy="-94" r="4.5" fill="' + skin + '"/>';
  if (pose === 'wave') armR = '<path d="M 14 -106 Q 34 -118 30 -140" stroke="' + torso + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="30" cy="-142" r="4.5" fill="' + skin + '"/>';
  if (pose === 'shrug') armL = '<path d="M -14 -106 Q -30 -118 -26 -96" stroke="' + torso + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-26" cy="-96" r="4.5" fill="' + skin + '"/>', armR = '<path d="M 14 -106 Q 30 -118 26 -96" stroke="' + torso + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="26" cy="-96" r="4.5" fill="' + skin + '"/>';
  if (pose === 'think') armR = '<path d="M 14 -106 Q 26 -122 8 -128" stroke="' + torso + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="8" cy="-128" r="4.5" fill="' + skin + '"/>';
  var head = '<circle cx="0" cy="-130" r="14" fill="' + skin + '"/><circle cx="4" cy="-131" r="1.8" fill="#2B3242"/><circle cx="10" cy="-131" r="1.8" fill="#2B3242"/>';
  if (kind === 'petrovich') head += '<path d="M -14 -132 A 14 14 0 0 1 14 -132 L 14 -128 L -14 -128 Z" fill="#B9BFC9"/><rect x="1" y="-124" width="14" height="4" rx="2" fill="#8A8F98"/>';
  if (kind === 'master') head += '<path d="M -14 -131 A 14 14 0 0 1 14 -131 Q 0 -148 -14 -131 Z" fill="#C9CDD4"/>';
  if (kind === 'worker' || kind === 'worker2') head += '<path d="M -14 -134 A 14 14 0 0 1 14 -134 L 14 -131 L -14 -131 Z" fill="#35485E"/><rect x="8" y="-134" width="13" height="4" rx="2" fill="#2A3A4C"/>';
  if (kind === 'lusya') head += '<path d="M -14 -134 A 14 14 0 0 1 14 -134 L 14 -131 L -14 -131 Z" fill="#E86A8A"/><circle cx="-14" cy="-122" r="6" fill="#E86A8A"/>';
  if (kind === 'engineer') head += '<path d="M -15 -132 A 15 15 0 0 1 15 -132 Z" fill="#FFD34D"/><rect x="-18" y="-133" width="36" height="4.5" rx="2" fill="#E8B93A"/><circle cx="-6" cy="-141" r="3" fill="#FFF3C4"/>';
  return '<g transform="translate(' + x + ',' + y + ') scale(' + (f * s) + ',' + s + ')">' + legs + body + armL + armR + head + '</g>';
}
function cloud(x, y, w, text, tailSide) {
  var i = 0; var count = 1; for (i = 0; i < text.length; i++) { if (text.charAt(i) === '\n') { count++; } }
  var h = 20 + count * 18; var out = '<g transform="translate(' + x + ',' + y + ')">';
  out += '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="13" fill="#FFFFFF" stroke="#D7DEEA" stroke-width="1.5"/>';
  var tx = (tailSide === 'left') ? 24 : (w - 46);
  out += '<path d="M ' + tx + ' ' + (h - 1) + ' l 9 17 l 14 -17 Z" fill="#FFFFFF" stroke="#D7DEEA" stroke-width="1.5" stroke-linejoin="round"/>';
  out += '<path d="M ' + (tx + 2) + ' ' + (h - 1) + ' l 7 13 l 11 -13 Z" fill="#FFFFFF"/>';
  var rest = text; var row = 0;
  while (rest.length > 0) {
    var pos = rest.indexOf('\n'); var line = rest;
    if (pos >= 0) { line = rest.substring(0, pos); rest = rest.substring(pos + 1); } else { rest = ''; }
    out += '<text x="' + (w / 2) + '" y="' + (26 + row * 18) + '" text-anchor="middle" font-size="13.5" fill="#2B3242" font-family="Segoe UI, Arial, sans-serif">' + line + '</text>';
    row++;
  }
  return out + '</g>';
}
function isoCube(cx, cy, size) {
  var h = size; var v = size * 0.58; var d = size * 0.9; var c = '#7D92B0'; var s = '';
  s += '<polygon points="' + cx + ',' + (cy - v) + ' ' + (cx + h) + ',' + cy + ' ' + cx + ',' + (cy + v) + ' ' + (cx - h) + ',' + cy + '" fill="#22304A" stroke="' + c + '" stroke-width="1.4" opacity="0.9"/>';
  s += '<line x1="' + cx + '" y1="' + (cy - v) + '" x2="' + cx + '" y2="' + (cy - v + d) + '" stroke="' + c + '" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.45"/>';
  s += '<line x1="' + (cx + h) + '" y1="' + cy + '" x2="' + (cx + h) + '" y2="' + (cy + d) + '" stroke="' + c + '" stroke-width="1.4" opacity="0.9"/>';
  s += '<line x1="' + (cx - h) + '" y1="' + cy + '" x2="' + (cx - h) + '" y2="' + (cy + d) + '" stroke="' + c + '" stroke-width="1.4" opacity="0.9"/>';
  s += '<line x1="' + cx + '" y1="' + (cy + v) + '" x2="' + cx + '" y2="' + (cy + v + d) + '" stroke="' + c + '" stroke-width="1.4" opacity="0.9"/>';
  s += '<polygon points="' + cx + ',' + (cy - v + d) + ' ' + (cx + h) + ',' + (cy + d) + ' ' + cx + ',' + (cy + v + d) + ' ' + (cx - h) + ',' + (cy + d) + '" fill="none" stroke="' + c + '" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.45"/>';
  return s;
}
function toolFrame(x, y, taken, label, innerSvg, toolName) {
  var op = taken ? ' opacity="0.3"' : ''; var mark = taken ? ' — в сумке' : ' — тапни!';
  return '<g transform="translate(' + x + ',' + y + ')"' + op + ' onclick="takeTool(\'' + toolName + '\')" style="cursor:pointer;">'
    + '<rect x="0" y="0" width="170" height="110" rx="8" fill="#FFFFFF" stroke="#F5C26B" stroke-width="4"/>' + innerSvg
    + '<text x="85" y="102" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#4A5264" font-family="Arial">' + label + mark + '</text></g>';
}
function takeTool(name) { if (name === 'key') bag.key = true; if (name === 'tester') bag.tester = true; renderPanel(currentPanel); }

function panelScene(n) {
  switch (n) {
    case 1: return '<rect width="800" height="430" fill="#F2E3D5"/><circle cx="680" cy="80" r="34" fill="#F5C26B"/><rect x="0" y="250" width="240" height="60" fill="#8A93A6" opacity="0.5"/><rect x="40" y="200" width="26" height="60" fill="#8A93A6" opacity="0.5"/><rect x="120" y="215" width="20" height="45" fill="#8A93A6" opacity="0.5"/><rect x="0" y="340" width="800" height="90" fill="#B9A98F"/><rect x="0" y="385" width="800" height="8" fill="#F2E3D5" opacity="0.6"/><rect x="430" y="230" width="18" height="115" fill="#6E7788"/><rect x="600" y="230" width="18" height="115" fill="#6E7788"/><rect x="424" y="216" width="200" height="22" rx="6" fill="#4E5666"/><text x="524" y="232" text-anchor="middle" font-size="14" fill="#F2E3D5" font-family="Arial">ПРОМЗОНА</text>' + person('master', 300, 340, 1.1, false, 'wave') + person('master', 372, 342, 1.08, true, 'stand') + '<rect x="382" y="304" width="30" height="22" rx="3" fill="#8A6E4E"/><rect x="394" y="298" width="4" height="8" fill="#5A4230"/>' + person('engineer', 640, 344, 1.05, true, 'stand') + cloud(170, 150, 260, 'Техника честная —\nесли её не обманывать.', 'right');
    case 2: return '<rect width="800" height="430" fill="#DDE3EC"/><rect x="600" y="60" width="150" height="120" rx="6" fill="#C7D8EA" stroke="#8A93A6" stroke-width="3"/><line x1="675" y1="60" x2="675" y2="180" stroke="#8A93A6" stroke-width="3"/><rect x="80" y="240" width="220" height="140" rx="6" fill="#E8EEF6" stroke="#8A93A6" stroke-width="3"/><rect x="110" y="270" width="34" height="24" fill="#F5C26B"/><rect x="170" y="300" width="34" height="24" fill="#8FB9D9"/><rect x="220" y="265" width="34" height="24" fill="#4E9B8F"/><line x1="144" y1="282" x2="187" y2="312" stroke="#7D92B0" stroke-width="2"/><rect x="360" y="250" width="220" height="14" rx="4" fill="#8A6E4E"/><rect x="378" y="264" width="14" height="70" fill="#6E5638"/><rect x="548" y="264" width="14" height="70" fill="#6E5638"/><rect x="420" y="238" width="40" height="12" rx="2" fill="#FFFFFF" stroke="#B9C2CE"/><rect x="540" y="215" width="6" height="26" fill="#4A5264"/><circle cx="543" cy="212" r="9" fill="#FFD34D"/>' + person('petrovich', 330, 340, 1.1, false, 'talk') + person('engineer', 560, 344, 1.05, true, 'stand') + cloud(400, 30, 300, 'Старые мастера ушли — линии\nвстали. Разберись, в чём\nдело, и доложи.', 'right') + cloud(560, 160, 240, 'Я готов. А если не пойму,\nчто сломано?', 'left');
    case 3: return '<rect width="800" height="430" fill="#D8E4EE"/><rect x="120" y="150" width="560" height="180" fill="#C9A87C"/><rect x="120" y="126" width="560" height="28" rx="6" fill="#A88A5E"/><rect x="250" y="170" width="300" height="56" rx="8" fill="#FFFFFF" stroke="#A88A5E" stroke-width="3"/><text x="400" y="206" text-anchor="middle" font-size="24" font-weight="bold" fill="#C0392B" font-family="Arial">СЛАДКИЙ ШТАМП</text><circle cx="180" cy="240" r="14" fill="#E86A8A"/><path d="M 174 236 Q 180 244 186 236" stroke="#FFFFFF" stroke-width="2.5" fill="none"/><circle cx="640" cy="245" r="12" fill="#8FB9D9"/><path d="M 635 242 Q 640 248 645 242" stroke="#FFFFFF" stroke-width="2.5" fill="none"/><rect x="0" y="330" width="800" height="100" fill="#B9A98F"/>' + person('worker', 320, 364, 1.1, false, 'talk') + person('worker2', 470, 364, 1.1, true, 'talk') + cloud(150, 60, 260, 'Третий день глазировка\nне идёт…', 'right') + cloud(470, 16, 280, 'Прошлый мастер чего-то\nнапутал, говорят.', 'left');
    case 4: return '<rect width="800" height="430" fill="#2E3542"/><rect x="0" y="320" width="800" height="110" fill="#3A4250"/><rect x="120" y="300" width="230" height="26" rx="6" fill="#6E7788"/><rect x="420" y="300" width="260" height="26" rx="6" fill="#6E7788"/><rect x="140" y="326" width="14" height="40" fill="#4A5264"/><rect x="320" y="326" width="14" height="40" fill="#4A5264"/><rect x="440" y="326" width="14" height="40" fill="#4A5264"/><rect x="640" y="326" width="14" height="40" fill="#4A5264"/><rect x="120" y="296" width="230" height="6" rx="3" fill="#8A93A6"/><rect x="420" y="296" width="260" height="6" rx="3" fill="#8A93A6"/><circle cx="300" cy="286" r="11" fill="#E86A8A"/><path d="M 294 282 Q 300 290 306 282" stroke="#FFFFFF" stroke-width="2.5" fill="none"/><circle cx="332" cy="290" r="10" fill="#E86A8A"/><path d="M 327 287 Q 332 293 337 287" stroke="#FFFFFF" stroke-width="2.5" fill="none"/><circle cx="386" cy="356" r="10" fill="#E86A8A"/><path d="M 381 353 Q 386 359 391 353" stroke="#FFFFFF" stroke-width="2.5" fill="none"/><circle cx="400" cy="120" r="12" fill="#FF5A5A"><animate attributeName="opacity" values="1;0.15;1" dur="1.1s" repeatCount="indefinite"/></circle><rect x="395" y="132" width="10" height="18" fill="#4A5264"/>' + person('engineer', 640, 352, 1.1, false, 'think') + cloud(400, 160, 230, 'Хм… где-то контур\nрвётся…', 'right');
    case 5: var keyInner = '<circle cx="58" cy="46" r="16" fill="none" stroke="#7D92B0" stroke-width="7"/><rect x="74" y="42" width="58" height="8" rx="3" fill="#7D92B0"/><rect x="114" y="50" width="6" height="10" fill="#7D92B0"/><rect x="124" y="50" width="6" height="10" fill="#7D92B0"/>';
      var testerInner = '<rect x="35" y="25" width="100" height="60" rx="8" fill="#E8EEF6" stroke="#7D92B0" stroke-width="4"/><circle cx="60" cy="55" r="12" fill="#4E9B8F"/><rect x="85" y="42" width="35" height="26" rx="3" fill="#2B3242"/><path d="M 90 55 L 110 55 M 100 48 L 100 62" stroke="#FFD34D" stroke-width="3"/>';
      return '<rect width="800" height="430" fill="#2E3542"/><rect x="60" y="60" width="680" height="310" rx="8" fill="#3A4250" stroke="#4A5264" stroke-width="4"/><rect x="60" y="30" width="680" height="30" rx="4" fill="#1B2230"/><text x="400" y="50" text-anchor="middle" font-size="15" fill="#7D92B0" font-family="Arial">ИНСТРУМЕНТАЛЬНАЯ</text><rect x="80" y="100" width="300" height="200" fill="#2E3542" stroke="#1B2230" stroke-width="2"/><rect x="420" y="100" width="300" height="200" fill="#2E3542" stroke="#1B2230" stroke-width="2"/>' + toolFrame(100, 120, bag.key, 'ГАЕЧНЫЙ КЛЮЧ', keyInner, 'key') + toolFrame(440, 120, bag.tester, 'ТЕСТЕР', testerInner, 'tester') + person('engineer', 400, 350, 1.0, false, 'stand');
    case 6: return '<rect width="800" height="430" fill="#8FB9D9"/><circle cx="400" cy="80" r="40" fill="#FFD34D"/><rect x="0" y="300" width="800" height="130" fill="#4E9B8F"/><rect x="200" y="250" width="400" height="50" fill="#C9A87C"/>' + person('engineer', 250, 300, 1.0, false, 'stand') + person('petrovich', 550, 300, 1.0, true, 'talk') + cloud(300, 100, 240, 'Ну что, готов к\nпервой смене?', 'right');
    case 7: return '<rect width="800" height="430" fill="#141A26"/><rect x="100" y="80" width="600" height="250" rx="8" fill="#1B2230" stroke="#F59E42" stroke-width="4"/><circle cx="400" cy="205" r="50" fill="#F59E42" opacity="0.2"/><circle cx="400" cy="205" r="30" fill="#F59E42"/><text x="400" y="215" text-anchor="middle" font-size="40" font-weight="bold" fill="#1B2230" font-family="Arial">7</text><text x="400" y="280" text-anchor="middle" font-size="16" fill="#FFD34D" font-family="Arial">ПОЛОМОК НА КАЖДОМ ОБЪЕКТЕ</text>' + person('engineer', 150, 370, 1.0, false, 'think') + cloud(200, 300, 300, 'Семь разных поломок...\nНадо справиться.', 'left');
    case 8: return '<rect width="800" height="430" fill="#F2E3D5"/><rect x="0" y="300" width="800" height="130" fill="#B9A98F"/>' + person('master', 200, 340, 1.1, false, 'wave') + person('engineer', 400, 340, 1.1, false, 'stand') + person('petrovich', 600, 340, 1.1, true, 'talk') + cloud(150, 100, 300, 'Это твой маршрут.\nКаждый объект — шаг к разгадке.', 'right') + cloud(500, 150, 250, 'Иди. Я на связи.', 'left');
  }
  return '';
}
function renderPanel(n) {
  var svg = '<svg viewBox="0 0 800 430" style="width:100%;display:block;">' + panelScene(n) + '</svg>';
  var isLast = n === PANEL_COUNT; var btnTxt = isLast ? 'НАЧАТЬ РАБОТУ ➔' : 'ДАЛЕЕ ➔'; var btnFn = isLast ? 'startRepairFromProlog()' : 'nextPanel()';
  var html = '<div style="min-height:100vh;background:#141A26;padding:24px 12px;box-sizing:border-box;"><div style="max-width:860px;margin:0 auto;">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><div style="color:#7D92B0;font-size:14px;font-family:Segoe UI, Arial, sans-serif;">Лист ' + n + ' из ' + PANEL_COUNT + '</div>'
    + (bag.key && bag.tester ? '<div style="color:#9FE8C0;font-size:14px;font-family:Segoe UI, Arial, sans-serif;">✅ Инструменты в сумке</div>' : '<div style="color:#FFD34D;font-size:14px;font-family:Segoe UI, Arial, sans-serif;">⚠️ Не все инструменты взяты</div>') + '</div>'
    + '<div style="border:1px solid #2E3A50;border-radius:12px;overflow:hidden;margin-bottom:16px;">' + svg + '</div>'
    + '<div style="text-align:center;"><button onclick="' + btnFn + '" style="font-size:16px;font-weight:bold;padding:12px 28px;border-radius:10px;border:2px solid #F59E42;background:#F59E42;color:#1B2230;cursor:pointer;font-family:Segoe UI, Arial, sans-serif;">' + btnTxt + '</button></div></div></div>';
  document.getElementById('appRoot').innerHTML = html;
}
function nextPanel() { if (currentPanel < PANEL_COUNT) { currentPanel++; renderPanel(currentPanel); } }
function startProlog(rootId) {
  if (window.APP_STARTED && !document.getElementById('appRoot')) return; 
  currentPanel = 1; bag.key = false; bag.tester = false; renderPanel(currentPanel);
}
window.startProlog = startProlog;