/* ВЫЕЗДНОЙ ИНЖЕНЕР — fe_extras v7.0 · надстройка над каркасом 5.0.19
   Что делает:
   1) Кнопки в шапке: «? ИНСТРУКЦИЯ ИГРЫ» (лицевая), СУМКА (в цеху,
      в меню заводов и на карте смен), «✕ СМЕНА ЗАКОНЧЕНА» (только ночью),
      ♪ МУЗЫКА (везде) и ⛶ НА ВЕСЬ ЭКРАН (везде).
   2) ИНСТРУКЦИЯ ИГРЫ: как играть, прогресс день/ночь, правила и награды,
      сброс и что он даёт, особенности игры.
   3) СБРОС ПРОГРЕССА (кнопка в меню): защита «Сколько будет 2 × 6?» — ввод 12.
      Сносит дневной прогресс, ночной прогресс и СУМКУ, звёзды и пояса.
      После сброса эпоха растёт — раскладки смен 2–21 собираются новые.
   4) Награды по этапам (21 смена = 7+7+7): НОВИЧОК — деталь на 2/4/6, прибор
      на 7-й; МАСТЕР — значок мастера на 14-й; ИНЖЕНЕР — разряд/ключ/допуск
      на 21-й. Хранение — fe_awards_v1. Только дневные смены.
   5) Сюжетные реплики мастера — только ночью и только на сменах 1/7/14/21.
   6) Ночь не сохраняется и не пишется в адрес: перезагрузка = утро.
   7) Ошибки не глушатся: плашка на экране + строка в консоли.
   8) ТЕЛЕФОН (усилено в 5.0.19): при загрузке игра САМА просит полный
      экран и горизонталь. Браузеры разрешают полный экран только после
      касания — тогда первое же касание разворачивает игру, снизу один
      раз всплывает подсказка. Вертикально — заставка «Поверни телефон».
      Со значка на рабочем столе (manifest.json) игра открывается сразу
      на весь экран и в горизонталь — вообще без касаний.
   9) МУЗЫКА: своя мелодия на лицевой, у каждого завода своя, ночью — своя.
      Играется прямо из кода (WebAudio), без файлов и интернета; кнопка ♪ — вкл/выкл.
  10) 5.0.17: прибор Хроноса переименован («Шестерённый захват» — раньше
      совпадал с наградой Сладкого «Магнитный захват»); обработчик ошибок
      перенесён в fe_core.js (был третий дубль).
  11) 5.0.20 ТЕЛЕФОН: ЕДИНЫЙ масштаб всех лист-цехов — «вписать по ширине
      экрана», поэтому процент одинаковый на любом уровне (было 37–55%
      по-разному на каждом). Лист выше экрана — цех прокручивается пальцем.
      Кнопки − % + ⟲ (справа внизу) меняют масштаб — масштаб теперь
      МОЖНО менять. Плашки не наезжают на цех: сюжет компактнее и
      разворачивается тапом, победа снизу, в шапке скрыты вкладки заводов.
      На ПК формула подгона прежняя — ПК не тронут. */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.extras='7.1';/*страж версии*/
(function(){
'use strict';

var KEYS=['f1','f2','f3','f4','f5'];
var TOOLS={
 f1:{name:'Лазерный нивелир',parts:['Корпус','Призма','Штатив']},
 f2:{name:'Шестерённый захват',parts:['Рама','Шестерня','Тросик']},
 f3:{name:'Часовой калибратор',parts:['Механизм','Циферблат','Стрелка']},
 f4:{name:'Тепловизор',parts:['Матрица','Объектив','Рукоятка']},
 f5:{name:'Мастер-ключ цеха',parts:['Заготовка','Нарез','Накладка']}
};
var MARK='v7.1-mob';
if(window.FE_EXTRAS===MARK){if(window.console)console.warn('fe_extras подключен дважды — проверьте index.html');return}
window.FE_EXTRAS=MARK;

/* ---------- хранилище наград ---------- */
function loadA(){
 try{
  var a=JSON.parse(localStorage.getItem('fe_awards_v1')||'null');
  if(!a)a={parts:{},tools:{},badges:{},finale:false};
  if(!a.parts)a.parts={};if(!a.tools)a.tools={};if(!a.badges)a.badges={};
  KEYS.forEach(function(k){if(typeof a.parts[k]!=='number')a.parts[k]=0;a.tools[k]=!!a.tools[k];a.badges[k]=!!a.badges[k]});
  return a;
 }catch(e){return {parts:{},tools:{},badges:{},finale:false}}
}
function saveA(a){try{localStorage.setItem('fe_awards_v1',JSON.stringify(a))}catch(e){}}

/* ---------- иконки приборов ---------- */
function icon(k){
 var s='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">';
 if(k==='f1')s+='<path d="M10 50 L32 14 L54 50 Z"/><path d="M32 36 v10"/><circle cx="32" cy="30" r="3"/><path d="M32 24 v-6"/>';
 else if(k==='f2')s+='<circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="5"/><path d="M32 14 v6 M32 44 v6 M14 32 h6 M44 32 h6 M19 19 l4 4 M41 41 l4 4 M45 19 l-4 4 M19 45 l4 -4"/>';
 else if(k==='f3')s+='<circle cx="32" cy="36" r="16"/><path d="M32 36 V26 M32 36 l8 5"/><path d="M24 14 h16"/>';
 else if(k==='f4')s+='<rect x="12" y="18" width="40" height="30" rx="5"/><path d="M20 40 q6 -14 12 0 q6 -14 12 0"/><path d="M26 12 h12"/>';
 else s+='<circle cx="24" cy="24" r="10"/><path d="M31 31 L52 52 M46 46 l6 -6 M40 40 l6 -6"/>';
 return s+'</svg>';
}

/* значок этапа «Мастер» */
function badgeSVG(){
 return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+
 '<circle cx="32" cy="24" r="13" fill="currentColor" opacity=".2"/>'+
 '<circle cx="32" cy="24" r="13"/>'+
 '<path d="M27 35 L23 54 L32 49 L41 54 L37 35"/>'+
 '<path d="M28 24 l3 3 l6 -7"/></svg>';
}

/* ---------- стили карточек и кнопок ---------- */
var css=document.createElement('style');css.textContent=
'.feOver{position:fixed;inset:0;background:rgba(20,14,6,.6);display:flex;align-items:center;justify-content:center;z-index:80;padding:16px}'+
'.feCard{width:440px;max-width:94%;max-height:92%;overflow:auto;background:#fffdf6;border:2px solid #d8c9a8;border-radius:16px;padding:18px;text-align:center;box-shadow:0 18px 44px rgba(0,0,0,.32)}'+
'body.night .feCard{background:#0d1a2c;border-color:#2c5c96}'+
'.feCard .feIco{width:74px;height:74px;margin:2px auto 8px;color:#e2691d}'+
'body.night .feCard .feIco{color:#ffb43c}'+
'.feCard .feIco svg{width:100%;height:100%}'+
'.feCard h3{font-size:17px;letter-spacing:1px;margin:2px 0 8px;color:#2a2016}'+
'body.night .feCard h3{color:#e8eeff}'+
'.feCard .feSub{font-size:13px;opacity:.8;line-height:1.55;color:#2a2016}'+
'body.night .feCard .feSub{color:#cfe4ff}'+
'.feInbag{display:inline-flex;align-items:center;gap:6px;margin-top:10px;padding:6px 14px;border-radius:999px;background:#2ea44f;color:#fff;font-weight:700;font-size:12.5px;letter-spacing:1px}'+
'.feParts{display:flex;gap:6px;justify-content:center;margin:10px 0 2px}'+
'.feParts i{width:12px;height:12px;border-radius:50%;background:#e8dcc2;border:1px solid #c9b892}'+
'.feParts i.got{background:#2ea44f;border-color:#2ea44f}'+
'body.night .feParts i{background:#1b2c48;border-color:#2c5c96}'+
'body.night .feParts i.got{background:#46e88a;border-color:#46e88a}'+
'.feBtn{margin-top:14px;padding:10px 26px;border-radius:999px;border:none;background:#e2691d;color:#fff;font-weight:700;letter-spacing:2px;cursor:pointer;font-family:inherit;font-size:14px}'+
'.feRow{display:flex;align-items:center;gap:12px;text-align:left;padding:10px 4px;border-bottom:1px dashed rgba(0,0,0,.12)}'+
'body.night .feRow{border-bottom-color:rgba(255,255,255,.12)}'+
'.feRow:last-child{border-bottom:none}'+
'.feRow .feIco{width:40px;height:40px;flex:none;color:#a34e12}'+
'body.night .feRow .feIco{color:#ffb43c}'+
'.feRow .feIco svg{width:100%;height:100%}'+
'.feRow b{display:block;font-size:14px;color:#2a2016}'+
'body.night .feRow b{color:#e8eeff}'+
'.feRow .feSub{font-size:12.5px;opacity:.72;color:#2a2016}'+
'body.night .feRow .feSub{color:#9fb4d4}'+
'.feRow .feParts{margin:0}'+
/* СУМКА — в цеху, в меню заводов и на карте смен; выход из ночи — только ночью */
'.feBagBtn{display:none;align-items:center;height:38px;padding:0 14px;border-radius:10px;border:2px solid #b8a888;background:#fffaf0;cursor:pointer;font-family:inherit;font-size:12.5px;font-weight:700;letter-spacing:1px;color:#2a2016}'+
'body.inws .feBagBtn,body.shownav .feBagBtn{display:inline-flex}'+
'body.night .feBagBtn{background:transparent;border-color:#3c5c96;color:#cfe4ff}'+
'.feNightExit{display:none;align-items:center;height:38px;padding:0 14px;border-radius:10px;border:2px solid #c0392b;background:#fff3ef;color:#c0392b;cursor:pointer;font-family:inherit;font-size:12.5px;font-weight:700;letter-spacing:1px}'+
'body.night .feNightExit{display:inline-flex}'+
'body.night .feNightExit:hover{background:#c0392b;color:#fff}'+
/* МУЗЫКА: кнопка ♪ видна на всех экранах, вкл/выкл, выбор сохраняется */
'.feMusBtn{width:38px;height:38px;flex:none;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-family:inherit;font-size:18px;color:#fff;border:2px solid transparent;background:#8a63c9;box-shadow:0 3px 0 #6a4a9e}'+
'.feMusBtn:active{transform:translateY(2px);box-shadow:none}'+
'.feMusBtn.off{opacity:.55;box-shadow:none}'+
'body.night .feMusBtn{background:#6a4fb0;box-shadow:0 3px 0 #52388a}'+
/* ТЕЛЕФОН: заставка «поверни телефон» — только телефон и только вертикально */
'.rotateOver{display:none;position:fixed;inset:0;z-index:99990;background:#0b1626;color:#cfe4ff;align-items:center;justify-content:center;text-align:center;padding:20px}'+
'body.phone.portrait .rotateOver{display:flex}'+
'.rotateOver .rotCard{max-width:440px}'+
'.rotateOver .rotPhone{width:74px;height:74px;margin:0 auto}'+
'.rotateOver .rotPhone svg{width:100%;height:100%;animation:rotSpin 2.2s ease-in-out infinite alternate}'+
'@keyframes rotSpin{0%,18%{transform:rotate(0deg)}62%,100%{transform:rotate(-90deg)}}'+
'.rotateOver .rotTitle{font-size:17px;font-weight:800;letter-spacing:2px;color:#ffb43c;margin-top:14px}'+
'.rotateOver .rotSub{font-size:13px;line-height:1.55;color:#9fb4d4;margin-top:8px}'+
/* ТЕЛЕФОН 5.0.19: убрать подтягивание страницы пальцем и случайные выделения текста */
'html,body{overscroll-behavior:none}'+
'body.phone{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}'+
/* подсказка «коснись экрана» — если браузер не дал полный экран сам */
'.fsHint{display:none;position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99980;background:rgba(11,22,38,.92);color:#cfe4ff;border:1.5px solid #3c5c96;border-radius:999px;padding:10px 18px;font-family:inherit;font-size:13px;font-weight:700;letter-spacing:1px;white-space:nowrap;pointer-events:none;box-shadow:0 8px 22px rgba(0,0,0,.4)}'+
'.fsHint.on{display:block}'+
'.fsHint b{color:#ffb43c}'+
/* ИНСТРУКЦИЯ ИГРЫ */
'.feHelp{width:640px;max-width:96%}'+
'.feHelp .feHsec{margin-top:14px;text-align:left}'+
'.feHelp .feHsec h4{display:flex;align-items:center;gap:8px;font-size:14.5px;letter-spacing:1.5px;color:#b3550e;margin:0 0 7px}'+
'body.night .feHelp .feHsec h4{color:#ffb43c}'+
'.feHelp .feHsec h4::before{content:"";width:9px;height:9px;background:#e2691d;border-radius:2px;flex:none}'+
'.feHelp .feHsec li{list-style:none;position:relative;padding-left:16px;font-size:13.5px;line-height:1.5;color:#4a3f30;margin-bottom:6px}'+
'body.night .feHelp .feHsec li{color:#cfe4ff}'+
'.feHelp .feHsec li::before{content:"";position:absolute;left:2px;top:8px;width:6px;height:6px;border-radius:50%;background:#c9b88f}'+
'body.night .feHelp .feHsec li::before{background:#3c5c96}'+
'.feHelp .feHsec b{color:#2f2618}'+
'body.night .feHelp .feHsec b{color:#fff}'+
/* СБРОС */
'.feReset li{list-style:none;position:relative;padding-left:28px;font-size:13.5px;line-height:1.5;color:#4a3f30;margin-bottom:7px;text-align:left}'+
'body.night .feReset li{color:#cfe4ff}'+
'.feReset li .x{position:absolute;left:0;top:2px;width:18px;height:18px;border-radius:50%;background:#c0392b;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:800}'+
'.feReset .qrow{margin-top:12px;background:#f6e9d2;border:2px solid #d8c9a8;border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:10px}'+
'body.night .feReset .qrow{background:rgba(90,162,232,.12);border-color:#2c5c96}'+
'.feReset .qrow .qtxt{font-size:15px;font-weight:800;color:#3a2f22}'+
'body.night .feReset .qrow .qtxt{color:#e8eeff}'+
'.feReset .qrow input{margin-left:auto;width:110px;height:38px;border-radius:10px;border:2px solid #c9b88f;background:#fffdf6;font-family:inherit;font-size:16px;text-align:center;color:#2a2016;outline:none}'+
'body.night .feReset .qrow input{background:#0d1a2c;border-color:#3c5c96;color:#cfe4ff}'+
'.feReset .qrow input.shake{animation:shk .4s}'+
'.feReset .btnrow{margin-top:12px;display:flex;gap:10px}'+
'.feReset .dobtn{flex:1;padding:12px 0;border-radius:12px;border:none;background:#c0392b;color:#fff;font-family:inherit;font-size:14px;font-weight:800;letter-spacing:2px;cursor:pointer}'+
'.feReset .cancelb{flex:1;padding:12px 0;border-radius:12px;border:2px solid #b8a888;background:#fffaf0;color:#6a5a40;font-family:inherit;font-size:14px;font-weight:700;letter-spacing:2px;cursor:pointer}'+
'body.night .feReset .cancelb{background:transparent;border-color:#3c5c96;color:#cfe4ff}'+
'.feReset .feFoot{margin-top:12px;font-size:12.5px;color:#9a8a6f;line-height:1.5}'+
'body.night .feReset .feFoot{color:#9fb4d4}';
document.head.appendChild(css);

/* ---------- карточки ---------- */
function openCard(html,cls){
 closeCard();
 var o=document.createElement('div');o.className='feOver';
 o.innerHTML='<div class="feCard '+(cls||'')+'">'+html+'</div>';
 o.addEventListener('click',function(ev){
  if(ev.target===o){closeCard();return}
  if(ev.target.closest('[data-fe]'))closeCard();
 });
 document.body.appendChild(o);
}
function closeCard(){var o=document.querySelector('.feOver');if(o)o.remove()}
function dots(a,fk){
 var s='',i;
 for(i=0;i<3;i++)s+='<i class="'+(i<(a.parts[fk]||0)?'got':'')+'"></i>';
 return '<div class="feParts">'+s+'</div>';
}

/* ---------- шапка: СУМКА + выход из ночи + МУЗЫКА ---------- */
function addHdrBtns(){
 var h=document.querySelector('.hdr');
 if(!h||h.querySelector('.feBagBtn'))return;
 var ex=document.createElement('button');
 ex.className='feNightExit';ex.textContent='✕ СМЕНА ЗАКОНЧЕНА';
 ex.addEventListener('click',exitNight);
 h.appendChild(ex);
 var bg=document.createElement('button');
 bg.className='feBagBtn';bg.textContent='СУМКА';
 bg.addEventListener('click',openBag);
 h.appendChild(bg);
 var mb=document.getElementById('musbtn');
 if(mb&&!mb.hasAttribute('data-fe-dummy')&&!mb.dataset.feMus){
  mb.dataset.feMus='1';
  mb.addEventListener('click',toggleMusic);
  paintMusBtn();
 }
}

function exitNight(){
 try{
  state.night=false;
  state.scr='main';
  window.applyNight();
  window.syncHash();
  window.renderAll();
 }catch(e){if(window.console)console.error('fe_extras:',e)}
}

function openBag(){
 var a=loadA(),rows='';
 KEYS.forEach(function(k){
  var t=TOOLS[k];
  rows+='<div class="feRow"><div class="feIco">'+icon(k)+'</div>'+
  '<div style="flex:1;min-width:0"><b>'+t.name+'</b>'+
  '<div class="feSub">'+(a.tools[k]?'Собран — в сумке':'Детали: '+(a.parts[k]||0)+'/3 • сборка на 7-й смене')+(a.badges[k]?' • ✓ значок мастера':'')+'</div></div>'+
  dots(a,k)+'</div>';
 });
 openCard('<h3>СУМКА ИНЖЕНЕРА</h3><div class="feSub">Этапы завода (21 смена = 7+7+7): НОВИЧОК 1–7 — детали на 2/4/6 и прибор на 7-й • МАСТЕР 8–14 — значок мастера на 14-й • ИНЖЕНЕР 15–21 — разряд/ключ/допуск на 21-й.</div>'+rows+'<button class="feBtn" data-fe="close">ЗАКРЫТЬ</button>');
}

/* ---------- ИНСТРУКЦИЯ ИГРЫ ---------- */
function openHelp(){
 var li=function(s){return '<li>'+s+'</li>'};
 openCard(
 '<h3>? ИНСТРУКЦИЯ ИГРЫ</h3>'+
 '<div class="feSub">как играть · прогресс · правила · сброс · особенности</div>'+
 '<div class="feHsec"><h4>КАК ИГРАТЬ</h4>'+
 li('Ты — выездной инженер. Объезжаешь <b>5 заводов</b>: Сладкий штамп, Хронос-М, Вольтаж-9, Молочный Двор, Стальград. Смен всего <b>93</b>: по 21 — Вольтаж-9, Молочный Двор, Стальград; по 15 — Сладкий штамп и Хронос-М.')+
 li('В каждой смене — <b>наряд</b>: найди на схеме цеха неисправную машину и приведи её в рабочий порядок — выставь механизмы в правильные положения.')+
 li('Смену сдал — открылась следующая. <b>Кнопка «МЕНЮ»</b> возвращает в меню заводов, «⌂» — на лицевую.')+
 li('В цеху работает <b>зум</b> (кнопки + и −, колесо, щипок) — перетаскивания нет.')+
 '</div>'+
 '<div class="feHsec"><h4>ПРОГРЕСС: ДЕНЬ И НОЧЬ — РАЗДЕЛЬНО</h4>'+
 li('<b>Дневной прогресс</b> — смены, разряды и инструменты. Сохраняется автоматически.')+
 li('<b>Ночной прогресс</b> — у ночной смены свой, отдельный. Он никак не связан с дневным и не влияет на него.')+
 li('<b>Ночная смена — основная игра.</b> Включается только кодовым словом: введи фамилию мастера в поле «КОД ДОСТУПА» на лицевой.')+
 li('Код <b>не запоминается</b>: после каждого входа в игру введи его заново. Выход из ночи — на лицевую.')+
 '</div>'+
 '<div class="feHsec"><h4>ПРАВИЛА И НАГРАДЫ</h4>'+
 li('Завод = 21 смена = <b>3 пояса</b>: НОВИЧОК (1–7), МАСТЕР (8–14), ИНЖЕНЕР (15–21). За смены дают <b>звёзды</b> — они видны на карте смен.')+
 li('Звёзды: <b>3</b> — сдал без лишних тапов, <b>2</b> — почти, <b>1</b> — сдал.')+
 li('Награды: Сладкий штамп → <b>РАЗРЯД 2 + магнитный захват</b>; Хронос-М → <b>РАЗРЯД 3 + фазовый ключ</b>; Вольтаж-9 → <b>ДОПУСК</b>. Дальше открыты Молочный Двор и Стальград.')+
 li('Цех закрыт, пока не выполнены условия: без нужного разряда, ключа или допуска завод не пускает. Сюжет (дело мастера) открывается <b>только в ночной смене</b>.')+
 '</div>'+
 '<div class="feHsec"><h4>СБРОС ПРОГРЕССА — И ЧТО ОН ДАЁТ</h4>'+
 li('Кнопка <b>СБРОС ПРОГРЕССА</b> стоит в меню заводов. От случайного нажатия — защита: игра спросит <b>«Сколько будет 2 × 6?»</b> — введи <b>12</b>.')+
 li('Сбрасывается <b>всё</b>: дневной прогресс, ночной прогресс и <b>СУМКА</b> (магнитный захват, фазовый ключ, допуск), звёзды и пояса.')+
 li('После сброса раскладки уровней <b>не повторяют старые</b>: каждая смена собирается заново — не пройти по памяти.')+
 li('Что это даёт: чистый старт, заново все награды и свежие раскладки смен.')+
 '</div>'+
 '<div class="feHsec"><h4>ОСОБЕННОСТИ ИГРЫ</h4>'+
 li('<b>93 смены на 5 заводах</b> — у каждого свой цех, свои машины и детали.')+
 li('<b>Ночная смена — отдельная игра</b>: свой прогресс, свой сюжет.')+
 li('<b>Карта смен с поясами и звёздами</b> за каждую смену; тап по сданной — <b>повтор и пересдача звёзд</b>.')+li('<b>Звуки событий</b>: установка детали, ошибка, победа. Кнопка 🔊 в шапке — вкл/выкл; выбор запоминается.')+
 li('<b>Сумка инженера</b> с приборами; крупные цветные кнопки шапки; зум без перетаскивания.')+
 li('<b>Музыка</b>: своя мелодия на лицевой, у каждого завода своя, ночью — своя. Кнопка ♪ в шапке включает и выключает её; выбор запоминается.')+
 li('<b>На телефоне</b>: держи телефон горизонтально — игра сама попросит весь экран, а в вертикальном положении напомнит развернуть.')+
 li('<b>Страж версии</b>: новые файлы не перемешаются со старыми.')+
 '</div>'+
 '<button class="feBtn" data-fe="close">ЗАКРЫТЬ</button>','feHelp');
}

/* ---------- СБРОС ПРОГРЕССА: защита 2 × 6 ---------- */
function bumpEpoch(){
 try{localStorage.setItem('vi_reset_epoch_v1',String(((+localStorage.getItem('vi_reset_epoch_v1'))||0)+1))}catch(e){}
}
function openReset(){
 var li='<li><span class="x">✕</span><span><b>Дневной прогресс</b> — все смены, разряды и награды</span></li>'+
 '<li><span class="x">✕</span><span><b>Ночной прогресс</b> — свой, отдельный от дня</span></li>'+
 '<li><span class="x">✕</span><span><b>СУМКА</b> — магнитный захват, фазовый ключ, допуск</span></li>'+
 '<li><span class="x">✕</span><span><b>Звёзды и пояса</b> на картах смен</span></li>';
 openCard(
 '<h3 style="color:#c0392b">⚠ СБРОС ПРОГРЕССА</h3>'+
 '<div class="feSub">Сбросить всё и начать с первой смены? Отменить это нельзя.</div>'+
 '<div class="feReset" style="margin-top:10px">'+li+'</div>'+
 '<div class="qrow"><div class="qtxt">Сколько будет 2 × 6?</div><input id="resetAns" autocomplete="off"></div>'+
 '<div class="btnrow"><button class="dobtn" id="resetGo">СБРОСИТЬ ВСЁ</button><button class="cancelb" data-fe="close">ОТМЕНА</button></div>'+
 '<div class="feFoot">После сброса раскладки смен будут <b>новые</b> — не повторяют те, что были до сброса</div>','feReset');
 var inp=document.getElementById('resetAns');
 if(inp&&!inp.hasAttribute('data-fe-dummy'))inp.focus();
 var go=document.getElementById('resetGo');
 if(go&&!go.hasAttribute('data-fe-dummy'))go.addEventListener('click',doReset);
}
function doReset(){
 var inp=document.getElementById('resetAns');
 var v=inp&&!inp.hasAttribute('data-fe-dummy')?+String(inp.value).trim():NaN;
 if(v!==12){
  if(inp){inp.classList.remove('shake');void inp.offsetWidth;inp.classList.add('shake')}
  return;
 }
 try{localStorage.removeItem(SKEY_PTR())}catch(e){}
 try{localStorage.removeItem('fe_awards_v1')}catch(e){}
 bumpEpoch();
 closeCard();
 try{
  state.p={f1:1,f2:1,f3:1,f4:1,f5:1};
  state.pn={f1:1,f2:1,f3:1,f4:1,f5:1};
  state.st={f1:[],f2:[],f3:[],f4:[],f5:[]};
  state.stn={f1:[],f2:[],f3:[],f4:[],f5:[]};
  state.razr=1;state.tools={mag:false,key:false,dopusk:false};
  state.night=false;
  window.renderAll();
 }catch(e){if(window.console)console.error('fe_extras:',e)}
}
function SKEY_PTR(){try{if(window.SKEY)return window.SKEY}catch(e){}return 'vi_prog5'}

function finaleCheck(a){
 if(KEYS.every(function(k){return a.tools[k]})&&!a.finale){
  a.finale=true;saveA(a);
  openCard('<div class="feIco">'+icon('f5')+'</div><h3>ДЕЛО ЗАКРЫТО</h3>'+
  '<div class="feSub">Улики сложились. Сомова первой заметила, что кто-то путает контуры, и ночами правила схемы поверх подписи мастера. Записка в ящике, чужая распечатка, вырванная страница — её следы для того, кто придёт после. Код она оставила вам: «Дальше — сам».</div>'+
  '<div class="feInbag">✓ 5 ИЗ 5 ОБЪЕКТОВ • РАЗРЯД ИНЖЕНЕРА</div>'+
  '<button class="feBtn" data-fe="close">ЗАКРЫТЬ</button>');
 }
}

/* ---------- сюжет: только ночь и смены 1/7/14/21 ---------- */
function updateStorySafe(){
 var el=document.getElementById('storyP');
 if(!el||el.hasAttribute('data-fe-dummy'))return;
 if(!window.FACT||!window.state||!window.CUR||!CUR.cfg)return;
 var f=FACT[CUR.fk];if(!f||!f.story){el.style.display='none';return}
 var on=state.night&&([1,7,14,21].indexOf(CUR.cfg.n)>=0||(CUR.fk==='f1'&&(CUR.cfg.n===11||CUR.cfg.n===15)));
 if(on){
  el.innerHTML='<div class="sf">'+(window.faceSVG?faceSVG(f.story.who):'')+'</div><div><div class="sw">'+f.story.name+'</div><div class="st">'+f.story.text+'</div></div>';
  el.style.display='flex';
 }else el.style.display='none';
}

/* ---------- награды: подписка на хук 'win' (5.0.17, вместо обёртки FEonWin).
   Подписка «спереди» (front): prev читается ДО сдвига прогресса основным
   обработчиком app.js; сама проверка отложена на setTimeout(0) — к этому
   моменту прогресс уже сдвинут (то же поведение, что у старой обёртки) ---------- */
if(window.FEcore)FEcore.on('win',function(){
 var C=window.CUR,fk=C&&C.fk,n=C&&C.cfg&&C.cfg.n;
 var prev=(fk&&window.state&&state.p)?(state.p[fk]||0):null;
 setTimeout(function(){
 try{
  if(!fk||!n||prev===null)return;
  if(state.night)return;              /* ночью награды сумки не выдаются */
  if((state.p[fk]||0)<=prev)return;   /* смена не закрыта — награды нет */
  var a=loadA();
  /* 5.0.12: порог значка мастера — по лестнице завода (Хронос-М: смена 11) */
  var badgeN=(fk==='f1'||fk==='f2')?11:14;
  if(n===7){
   if(!a.tools[fk]){
    a.tools[fk]=true;saveA(a);
    openCard('<div class="feIco">'+icon(fk)+'</div><h3>ПРИБОР СОБРАН</h3>'+
     '<div class="feSub">'+TOOLS[fk].name+' — теперь в сумке инженера.</div>'+
     '<div class="feInbag">✓ В СУМКЕ ИНЖЕНЕРА</div>'+
     '<button class="feBtn" data-fe="close">В ЦЕХ</button>');
    finaleCheck(a);
   }
  }else if(n===badgeN){
   if(!a.badges[fk]){
    a.badges[fk]=true;saveA(a);
    var sub=(fk==='f1')
     ?(FACT[fk].name+' — '+badgeN+' смен сдано. Этап «Мастер» закрыт: матрицы, пресс и печь — по листу без лишних ходов.')
     :(fk==='f2')
     ?(FACT[fk].name+' — '+badgeN+' смен сдано. Этап «Мастер» закрыт: цепь, труба и пуск — по листу без лишних ходов.')
     :(FACT[fk].name+' — '+badgeN+' смен сдано. Этап «Мастер» закрыт: маршрут до 14 клеток, сбито 3–5 деталей — и всё без подсказок.');
    openCard('<div class="feIco">'+badgeSVG()+'</div><h3>ЗНАЧОК МАСТЕРА</h3>'+
     '<div class="feSub">'+sub+'</div>'+
     '<div class="feInbag">✓ ЗНАЧОК МАСТЕРА • '+FACT[fk].name+'</div>'+
     '<button class="feBtn" data-fe="close">В ЦЕХ</button>');
   }
  }else if(n===2||n===4||n===6){
   var idx=(n===2)?1:(n===4)?2:3;
   if((a.parts[fk]||0)<idx){
    a.parts[fk]=idx;saveA(a);
    openCard('<div class="feIco">'+icon(fk)+'</div><h3>ДЕТАЛЬ '+idx+'/3</h3>'+
     '<div class="feSub">«'+TOOLS[fk].parts[idx-1]+'» — убрана в сумку. Прибор: '+TOOLS[fk].name+'.</div>'+
     dots(a,fk)+
     '<div class="feInbag">✓ В СУМКЕ ИНЖЕНЕРА</div>'+
     '<button class="feBtn" data-fe="close">В ЦЕХ</button>');
   }
  }
 }catch(e){if(window.console)console.error('fe_extras:',e)}
 },0);
},true);

/* ---------- «ночь не пишется в адрес» — syncHash app.js делает это сам
   (дубль-обёртка удалена по аудиту 5.0.17) ---------- */

/* ---------- отрисовка цеха: подписка на хук renderFactory (5.0.17) ---------- */
if(window.FEcore)FEcore.on('renderFactory',function(){
 var wc=document.getElementById('winchip');
 if(wc&&!wc.hasAttribute('data-fe-dummy'))wc.textContent='МАРШРУТ СОБРАН';
 updateStorySafe();
 try{updateMusic()}catch(e){}
});

/* ---------- ошибки видны: один обработчик — в fe_core.js (5.0.17) ---------- */

/* ---------- чистка мусорного razr в сохранении ---------- */
try{
 var s=JSON.parse(localStorage.getItem('vi_prog5')||'null');
 if(s&&!(+s.razr>=1&&+s.razr<=3)){s.razr=1;localStorage.setItem('vi_prog5',JSON.stringify(s))}
}catch(e){}

/* ---------- привязки: инструкция и сброс ---------- */
try{
 var hb=document.getElementById('helpbtn');
 if(hb&&!hb.hasAttribute('data-fe-dummy'))hb.addEventListener('click',openHelp);
 var rb=document.getElementById('resetbtn');
 if(rb&&!rb.hasAttribute('data-fe-dummy'))rb.addEventListener('click',openReset);
}catch(e){}

/* ---------- утро при загрузке: ночь из адреса не поднимается ---------- */
try{
 if(location.hash.indexOf('n=1')>=0){
  history.replaceState(null,'',location.pathname+location.search+location.hash.replace('?n=1',''));
 }
 if(window.state)state.night=false;
 if(typeof window.applyNight==='function')window.applyNight();
}catch(e){}

/* ============================================================
   ТЕЛЕФОН: горизонталь + весь экран (сборка 5.0.6)
   Телефон определяется по пальцу (pointer:coarse/ontouchstart) и
   короткой стороне экрана. На планшетах и компьютере — ничего
   не навязывается, всё работает как раньше.
   ============================================================ */
var rot=null;
function calcPhone(){
 var coarse=false;
 try{coarse=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window)}catch(e){coarse=('ontouchstart' in window)}
 var w=window.innerWidth||9e9,h=window.innerHeight||9e9;
 return coarse&&Math.min(w,h)<520;
}
function refreshOrient(){
 if(!rot)return;
 var ph=calcPhone();
 document.body.classList.toggle('phone',ph);
 document.body.classList.toggle('portrait',window.innerHeight>window.innerWidth);
}
function buildRotate(){
 rot=document.createElement('div');
 rot.className='rotateOver';rot.id='rotateOver';
 rot.innerHTML='<div class="rotCard">'+
 '<div class="rotPhone"><svg viewBox="0 0 74 74" fill="none">'+
 '<rect x="26" y="8" width="22" height="58" rx="5" stroke="#5aa2e8" stroke-width="3.5"/>'+
 '<line x1="32" y1="14" x2="42" y2="14" stroke="#5aa2e8" stroke-width="2.5" stroke-linecap="round"/>'+
 '<circle cx="37" cy="59" r="2.5" fill="#5aa2e8"/>'+
 '</svg></div>'+
 '<div class="rotTitle">ПОВЕРНИ ТЕЛЕФОН ГОРИЗОНТАЛЬНО</div>'+
 '<div class="rotSub">«Выездной инженер» — горизонтальная игра.<br>Разверни телефон набок — и смена откроется на весь экран.</div>'+
 '</div>';
 document.body.appendChild(rot);
}
/* ---------- весь экран + блокировка горизонтали (где браузер умеет) ----------
   5.0.19: попытка «на весь экран» делается СРАЗУ ПРИ ЗАГРУЗКЕ (браузер
   разрешает это со значка рабочего стола и в WebView). Обычный браузер по
   своим правилам даёт полный экран только после касания — тогда первое же
   касание разворачивает игру, а снизу один раз всплывает подсказка. */
function lockLandscape(){
 try{
  if(screen.orientation&&screen.orientation.lock){
   /* 5.0.19: ОДИН вызов lock с перехватом отказа (раньше lock звался трижды —
      лишние попытки «отменяли» друг друга и срывали блокировку горизонтали) */
   var p=screen.orientation.lock('landscape');
   if(p&&p.then)p.catch(function(){})
  }
 }catch(e){}
}
function inStandalone(){
 try{
  if(window.navigator&&navigator.standalone===true)return true;
  if(window.matchMedia&&(matchMedia('(display-mode:fullscreen)').matches||matchMedia('(display-mode:standalone)').matches))return true;
 }catch(e){}
 return false;
}
function goFullscreen(){
 var el=document.documentElement;
 var rq=el.requestFullscreen||el.webkitRequestFullscreen;
 if(!rq)return;
 try{
  var p=rq.call(el,{navigationUI:'hide'});
  if(p&&p.then)p.then(function(){lockLandscape();hideFsHint()}).catch(function(){});
 }catch(e){}
}
function tryFS(){
 if(!document.body||!document.body.classList.contains('phone'))return;
 var fe=document.fullscreenElement||document.webkitFullscreenElement;
 if(fe)return;
 goFullscreen();
}
/* подсказка «коснись экрана»: один раз, только на телефоне в горизонтали */
var hintEl=null,hintShown=false;
function hideFsHint(){
 if(hintEl)hintEl.classList.remove('on');
}
function showFsHint(){
 if(hintShown||inStandalone())return;
 hintShown=true;
 hintEl=document.createElement('div');
 hintEl.className='fsHint';
 hintEl.innerHTML='<b>КОСНИСЬ ЭКРАНА</b> — ИГРА РАЗВЕРНЁТСЯ НА ВЕСЬ ЭКРАН';
 document.body.appendChild(hintEl);
 setTimeout(function(){try{hintEl.classList.add('on')}catch(e){}},40);
 setTimeout(hideFsHint,6500);
}
function phoneNeedsFs(){
 if(!document.body||!document.body.classList.contains('phone'))return false;
 if(document.body.classList.contains('portrait'))return false;
 var fe=document.fullscreenElement||document.webkitFullscreenElement;
 if(fe)return false;
 if(inStandalone())return false;
 return true;
}
/* ---------- МУЗЫКА: свои мелодии на лицевой, у 5 заводов и в ночи.
   Играется прямо из кода через WebAudio — ни одного файла и запросов в сеть.
   Ноты — MIDI-номера: [нота, доли]. У каждой темы ровно 16 долей в такте петли. ---------- */
var TRACKS={
 main:{bpm:112,wave:'square',
  mel:[[72,1],[76,1],[79,2],[77,1],[76,1],[72,2],[74,1],[76,1],[74,2],[72,1],[69,1],[67,2]],
  bass:[[48,2],[43,1],[45,1],[48,2],[41,1],[43,1],[48,2],[43,1],[45,1],[48,2],[41,1],[43,1]]},
 f1:{bpm:132,wave:'square',
  mel:[[65,1],[69,1],[72,1],[74,1],[72,1],[69,1],[65,2],[67,1],[70,1],[74,2],[72,1],[70,1],[67,1],[65,1]],
  bass:[[41,2],[48,1],[41,1],[41,2],[43,1],[45,1],[41,2],[36,1],[43,1],[41,2],[48,1],[36,1]]},
 f2:{bpm:100,wave:'square',
  mel:[[69,1],[72,1],[76,2],[72,1],[69,1],[71,2],[69,1],[67,1],[69,2],[64,2],[67,1],[71,1]],
  bass:[[45,2],[45,1],[52,1],[45,2],[41,1],[43,1],[45,2],[40,1],[43,1],[45,2],[43,1],[40,1]]},
 f3:{bpm:140,wave:'square',
  mel:[[76,1],[76,1],[79,1],[76,1],[74,1],[72,1],[74,2],[71,1],[74,1],[76,1],[79,1],[76,1],[74,1],[71,2]],
  bass:[[40,1],[40,1],[47,1],[40,1],[40,1],[47,1],[40,2],[45,1],[45,1],[52,1],[43,1],[43,1],[47,1],[40,2]]},
 f4:{bpm:92,wave:'square',
  mel:[[67,2],[71,1],[74,1],[72,2],[69,1],[71,1],[67,2],[64,1],[66,1],[67,2],[62,1],[64,1]],
  bass:[[43,2],[50,1],[43,1],[43,2],[47,1],[45,1],[43,2],[38,1],[43,1],[43,2],[47,1],[38,1]]},
 f5:{bpm:116,wave:'square',
  mel:[[74,1],[74,1],[77,2],[74,1],[77,2],[70,1],[74,1],[81,2],[77,1],[76,1],[74,1],[70,1],[69,1]],
  bass:[[38,2],[38,1],[45,1],[38,2],[36,1],[37,1],[38,2],[50,1],[45,1],[38,2],[43,1],[36,1]]},
 night:{bpm:74,wave:'triangle',
  mel:[[62,2],[65,1],[67,1],[69,2],[67,1],[65,1],[62,2],[64,1],[65,1],[67,2],[60,2]],
  bass:[[38,2],[45,1],[38,1],[36,2],[43,1],[36,1],[38,2],[41,1],[43,1],[36,2],[38,2]]}
};
var AC=null,master=null,curTrk='main',musOn=true;
try{musOn=(localStorage.getItem('vi_music_v1')!=='off')}catch(e){}
var melI=0,melT=0,basI=0,basT=0;
function freqOf(m){return 440*Math.pow(2,(m-69)/12)}
function ensureMusic(){
 if(!TRACKS)return;
 if(!AC){
  var Ctor=window.AudioContext||window.webkitAudioContext;
  if(!Ctor)return;
  try{
   AC=new Ctor();
   master=AC.createGain();
   master.gain.value=musOn?0.9:0;
   master.connect(AC.destination);
   setInterval(musTick,110);
   resetSeq();
  }catch(e){AC=null;return}
 }
 if(AC.state==='suspended'){try{AC.resume().catch(function(){})}catch(e){}}
}
function resetSeq(){
 if(!AC)return;
 var t=AC.currentTime+0.08;
 melI=0;melT=t;basI=0;basT=t;
}
function playNote(midi,start,dur,wave,vol){
 try{
  var o=AC.createOscillator(),g=AC.createGain();
  o.type=wave;o.frequency.value=freqOf(midi);
  g.gain.setValueAtTime(0.0001,start);
  g.gain.linearRampToValueAtTime(vol,start+0.015);
  g.gain.setValueAtTime(vol,start+Math.max(0.015,dur-0.05));
  g.gain.linearRampToValueAtTime(0.0001,start+dur);
  o.connect(g);g.connect(master);
  o.start(start);o.stop(start+dur+0.03);
 }catch(e){}
}
function musTick(){
 if(!AC||!musOn||!TRACKS[curTrk])return;
 var tr=TRACKS[curTrk],spb=60/tr.bpm,look=AC.currentTime+0.32;
 var guard=0;
 while(melT<look&&guard++<40){
  var m=tr.mel[melI%tr.mel.length],d=m[1]*spb*0.92;
  playNote(m[0],melT,d,tr.wave,0.05);
  melT+=m[1]*spb;melI++;
 }
 guard=0;
 while(basT<look&&guard++<40){
  var b=tr.bass[basI%tr.bass.length],db=b[1]*spb*0.92;
  playNote(b[0],basT,db,'triangle',0.055);
  basT+=b[1]*spb;basI++;
 }
}
function wantTrack(){
 try{
  if(window.state&&state.night)return 'night';
  if(window.state&&window.FACT&&FACT[state.scr])return state.scr;
 }catch(e){}
 return 'main';
}
function updateMusic(){
 var w=wantTrack();
 if(w===curTrk)return;
 curTrk=w;
 if(AC)resetSeq();
}
function paintMusBtn(){
 var mb=document.getElementById('musbtn');
 if(!mb||mb.hasAttribute('data-fe-dummy'))return;
 mb.classList.toggle('off',!musOn);
 mb.textContent=musOn?'♪':'♪';
 mb.title=musOn?'Музыка: включена (нажми — выключить)':'Музыка: выключена (нажми — включить)';
}
function toggleMusic(){
 musOn=!musOn;
 try{localStorage.setItem('vi_music_v1',musOn?'on':'off')}catch(e){}
 if(master){try{master.gain.setTargetAtTime(musOn?0.9:0,AC.currentTime,0.05)}catch(e){}}
 if(musOn&&AC)resetSeq();
 paintMusBtn();
}
/* музыка и полный экран просыпаются от первого касания — так требуют браузеры */
document.addEventListener('pointerdown',function(){
 try{ensureMusic()}catch(e){}
 try{tryFS()}catch(e){}
},true);
/* ⛶ НА ВЕСЬ ЭКРАН: ручная кнопка — работает всегда */
try{
 var fb=document.getElementById('fsbtn');
 if(fb&&!fb.hasAttribute('data-fe-dummy')&&!fb.dataset.feFs){
  fb.dataset.feFs='1';
  fb.addEventListener('click',function(){
   try{
    var fe=document.fullscreenElement||document.webkitFullscreenElement;
    if(fe){
     var x=document.exitFullscreen||document.webkitExitFullscreen;
     if(x)x.call(document);
    }else{
     goFullscreen();
    }
   }catch(e){}
  });
 }
}catch(e){}

addHdrBtns();
buildRotate();
refreshOrient();
window.addEventListener('resize',refreshOrient);
window.addEventListener('orientationchange',function(){setTimeout(function(){refreshOrient();try{if(phoneNeedsFs())showFsHint()}catch(e){}},150)});
/* 5.0.19: СРАЗУ при загрузке просим весь экран (там, где браузер разрешает) */
try{
 if(phoneNeedsFs())goFullscreen();
}catch(e){}
/* если браузер не дал полный экран без касания — один раз подсказываем снизу */
setTimeout(function(){try{if(phoneNeedsFs())showFsHint()}catch(e){}},900);
/* вошли/вышли из полного экрана — перечитать ориентацию и убрать подсказку */
document.addEventListener('fullscreenchange',function(){
 try{
  var fe=document.fullscreenElement||document.webkitFullscreenElement;
  if(fe){hideFsHint();lockLandscape()}
  refreshOrient();
 }catch(e){}
});
document.addEventListener('webkitfullscreenchange',function(){
 try{
  var fe=document.fullscreenElement||document.webkitFullscreenElement;
  if(fe){hideFsHint();lockLandscape()}
  refreshOrient();
 }catch(e){}
});
/* музыка следует за экраном: подписки на хуки renderAll/night (5.0.17) */
if(window.FEcore){
 FEcore.on('renderAll',function(){try{updateMusic()}catch(e){}});
 FEcore.on('night',function(){try{updateMusic()}catch(e){}});
}
if(window.console)console.info('fe_extras '+MARK+' загружен · музыка, телефон и единый масштаб цехов активны (5.0.20)');

/* ---------- 11) ТЕЛЕФОН 5.0.20: единый масштаб лист-цехов + зум ---------- */
try{
 var mzStyle=document.createElement('style');
 mzStyle.textContent=
  '#mzoomhud{display:none;position:fixed;right:10px;bottom:14px;z-index:9600;gap:6px;align-items:center;'+
  'background:rgba(11,22,38,.92);border:2px solid #3c5c96;border-radius:12px;padding:5px;box-shadow:0 8px 22px rgba(0,0,0,.4)}'+
  '#mzoomhud.on{display:flex}'+
  '#mzoomhud button{width:34px;height:34px;border-radius:8px;border:1px solid #3c5c96;background:#16273f;color:#cfe4ff;'+
  'font:700 16px inherit;font-family:inherit;cursor:pointer;padding:0}'+
  '#mzoomhud button:active{background:#2a4c78}'+
  '#mzpct{min-width:46px;text-align:center;color:#ffb43c;font-family:inherit;font-size:12.5px;font-weight:700;letter-spacing:.5px}'+
  '#hroot.mobscroll{overflow:auto;touch-action:pan-y pinch-zoom;-webkit-overflow-scrolling:touch;scrollbar-width:none}'+
  '#hroot.mobscroll::-webkit-scrollbar{display:none}'+
  'body.phone .tabs,body.phone .nightchip{display:none!important}'+
  'body.phone .storyP{max-width:62%;padding:6px 9px}'+
  'body.phone .storyP .sf{width:28px;height:28px}'+
  'body.phone .storyP .sw{font-size:12px;margin-bottom:1px}'+
  'body.phone .storyP .st{font-size:12px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
  'body.phone .storyP.exp .st{display:block;-webkit-line-clamp:unset;overflow:visible}'+
  'body.phone .winchip{top:auto;bottom:58px;font-size:12.5px;padding:6px 14px}'+
  'body.phone .feNightExit{height:30px;padding:0 9px;font-size:12px}'+
  'body.phone #feNote{font-size:12px!important;padding:8px 12px!important;max-width:94%!important;top:50px!important}';
 document.head.appendChild(mzStyle);
}catch(e){}

/* ЕДИНЫЙ МОБИЛЬНЫЙ ПОДГОН. Все лист-цехи имеют базу 1312px, поэтому
   «вписать по ширине» даёт ОДИН и тот же процент на любом уровне и
   любом заводе. Лист выше экрана → #hroot прокручивается пальцем. */
window.__viMobM=1;
window.VI_mobFit=function(vp,w,h){
  /* ПК не трогаем: та же формула, что была в 5.0.19 (вписать в экран, потолок 112%) */
  if(!document.body||!document.body.classList.contains('phone')){
    return Math.min((vp.clientWidth-4)/w,(vp.clientHeight-4)/h,1.12);
  }
  var m=window.__viMobM||1;
  var s=(vp.clientWidth-6)/w*m;
  s=Math.max(0.45,Math.min(1.35,s));
  var hr=document.getElementById('hroot');
  if(hr){
    /* сверяем с РЕАЛЬНЫМ контейнером цеха (шапка бывает в два ряда) и
       допускаем всего 4px — иначе нижняя кромка листа срезается без прокрутки */
    var boxH=hr.clientHeight>0?hr.clientHeight:vp.clientHeight;
    var boxW=hr.clientWidth>0?hr.clientWidth:vp.clientWidth;
    var need=(h*s>boxH+4)||(w*s>boxW+4);
    hr.classList.toggle('mobscroll',need);
  }
  return s;
};
/* повторить подгон текущего листа (кнопки зума, смена содержимого листа) */
window.VI_mobRefit=function(){
  var ids=['#fit','#hfit','#ssfit','#pfit'];
  for(var i=0;i<ids.length;i++){
    var f=document.querySelector(ids[i]);
    if(f&&f.offsetParent!==null){
      var wr=f.parentElement,vp=document.getElementById('viewport');
      if(!wr||!vp)break;
      var h=f.offsetHeight||760;
      var s=window.VI_mobFit(vp,1312,h);
      f.style.transform='scale('+s+')';
      wr.style.width=(1312*s)+'px';wr.style.height=(h*s)+'px';
      wr.style.marginTop=Math.max(0,(vp.clientHeight-h*s)/2-4)+'px';
      var hr=document.getElementById('hroot');
      if(hr&&hr.classList.contains('mobscroll')&&window.__viLastFit!==f)hr.scrollTop=0;
      window.__viLastFit=f;
      var t=Math.round(s*100)+'% • ПОДГОН';
      ['zoomchip','sszoom'].forEach(function(id){var c=document.getElementById(id);if(c)c.textContent=t});
      var mp=document.getElementById('mzpct');if(mp)mp.textContent=Math.round(s*100)+'%';
      break;
    }
  }
};
try{
  var mz=document.createElement('div');
  mz.id='mzoomhud';
  mz.innerHTML='<button data-m="out" aria-label="Мельче">−</button><span id="mzpct">—</span>'+
               '<button data-m="in" aria-label="Крупнее">+</button><button data-m="reset" aria-label="Как подобралось">⟲</button>';
  document.body.appendChild(mz);
  mz.addEventListener('click',function(ev){
    var b=ev.target.closest?ev.target.closest('button'):null;if(!b)return;
    var k=b.getAttribute('data-m');
    if(k==='in')window.__viMobM=Math.min(1.8,(window.__viMobM||1)*1.25);
    else if(k==='out')window.__viMobM=Math.max(0.6,(window.__viMobM||1)/1.25);
    else window.__viMobM=1;
    try{window.VI_mobRefit()}catch(e){}
  });
}catch(e){}
/* реплика подгона: цех смонтировался / сменился / пересчитался — сверяем масштаб */
setInterval(function(){
  try{
    var hud=document.getElementById('mzoomhud');if(!hud)return;
    var vis=false,ids=['#fit','#hfit','#ssfit','#pfit'];
    for(var i=0;i<ids.length;i++){var f=document.querySelector(ids[i]);if(f&&f.offsetParent!==null){vis=true;break}}
    var on=document.body.classList.contains('phone')&&vis;
    hud.classList.toggle('on',on);
    if(on)window.VI_mobRefit();
  }catch(e){}
},400);
/* сюжетная плашка на телефоне: тап — развернуть/свернуть текст */
try{
  document.addEventListener('click',function(ev){
    if(!document.body.classList.contains('phone'))return;
    var sp=ev.target&&ev.target.closest?ev.target.closest('.storyP'):null;
    if(sp)sp.classList.toggle('exp');
  },true);
}catch(e){}

/* диагностика для проверок: окно.FEmusic — тема, вкл/выкл, состояние звука */
try{
 window.FEmusic={
  get track(){return curTrk},
  get on(){return musOn},
  get ctx(){return AC?AC.state:'нет'},
  get phone(){return document.body.classList.contains('phone')},
  get portrait(){return document.body.classList.contains('portrait')}
 };
}catch(e){}
})();
