/* ВЫЕЗДНОЙ ИНЖЕНЕР — fe_extras v6.8 · надстройка над каркасом 5.0.5
   Что делает:
   1) Кнопки в шапке: «? ИНСТРУКЦИЯ ИГРЫ» (лицевая), СУМКА (в цеху,
      в меню заводов и на карте смен) и «✕ СМЕНА ЗАКОНЧЕНА» (только ночью).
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
   7) Ошибки не глушатся: плашка на экране + строка в консоли. */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.extras='6.8';/*страж версии*/
(function(){
'use strict';

var KEYS=['f1','f2','f3','f4','f5'];
var TOOLS={
 f1:{name:'Лазерный нивелир',parts:['Корпус','Призма','Штатив']},
 f2:{name:'Магнитный захват',parts:['Рама','Магнит','Тросик']},
 f3:{name:'Часовой калибратор',parts:['Механизм','Циферблат','Стрелка']},
 f4:{name:'Тепловизор',parts:['Матрица','Объектив','Рукоятка']},
 f5:{name:'Мастер-ключ цеха',parts:['Заготовка','Нарез','Накладка']}
};
var MARK='v6.8-ok';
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
 else if(k==='f2')s+='<path d="M18 14 v16 a14 14 0 0 0 28 0 V14"/><path d="M18 14 h10 v8 h-10 z" fill="currentColor"/><path d="M36 14 h10 v8 h-10 z" fill="currentColor"/>';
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
'.feRow .feSub{font-size:12px;opacity:.72;color:#2a2016}'+
'body.night .feRow .feSub{color:#9fb4d4}'+
'.feRow .feParts{margin:0}'+
/* СУМКА — в цеху, в меню заводов и на карте смен; выход из ночи — только ночью */
'.feBagBtn{display:none;align-items:center;height:38px;padding:0 14px;border-radius:10px;border:2px solid #b8a888;background:#fffaf0;cursor:pointer;font-family:inherit;font-size:12.5px;font-weight:700;letter-spacing:1px;color:#2a2016}'+
'body.inws .feBagBtn,body.shownav .feBagBtn{display:inline-flex}'+
'body.night .feBagBtn{background:transparent;border-color:#3c5c96;color:#cfe4ff}'+
'.feNightExit{display:none;align-items:center;height:38px;padding:0 14px;border-radius:10px;border:2px solid #c0392b;background:#fff3ef;color:#c0392b;cursor:pointer;font-family:inherit;font-size:12px;font-weight:700;letter-spacing:1px}'+
'body.night .feNightExit{display:inline-flex}'+
'body.night .feNightExit:hover{background:#c0392b;color:#fff}'+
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
'.feReset li .x{position:absolute;left:0;top:2px;width:18px;height:18px;border-radius:50%;background:#c0392b;color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800}'+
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
'.feReset .feFoot{margin-top:12px;font-size:11.5px;color:#9a8a6f;line-height:1.5}'+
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

/* ---------- шапка: СУМКА + выход из ночи ---------- */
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
 li('Ты — выездной инженер. Объезжаешь <b>5 заводов</b>: Сладкий штамп, Хронос-М, Вольтаж-9, Молочный Двор, Стальград. На каждом — <b>21 смена</b>, всего <b>105 смен</b>.')+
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
 li('<b>105 смен на 5 заводах</b> — у каждого свой цех, свои машины и детали.')+
 li('<b>Ночная смена — отдельная игра</b>: свой прогресс, свой сюжет.')+
 li('<b>Карта смен с поясами и звёздами</b> за каждую смену.')+
 li('<b>Сумка инженера</b> с приборами; крупные цветные кнопки шапки; зум без перетаскивания.')+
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
 var on=state.night&&[1,7,14,21].indexOf(CUR.cfg.n)>=0;
 if(on){
  el.innerHTML='<div class="sf">'+(window.faceSVG?faceSVG(f.story.who):'')+'</div><div><div class="sw">'+f.story.name+'</div><div class="st">'+f.story.text+'</div></div>';
  el.style.display='flex';
 }else el.style.display='none';
}

/* ---------- награды: мост через родной onWin ---------- */
if(typeof window.onWin==='function'&&!window.FEonWin)window.FEonWin=window.onWin;

var _prevWin=window.FEonWin;
window.FEonWin=function(){
 var C=window.CUR,fk=C&&C.fk,n=C&&C.cfg&&C.cfg.n;
 var prev=(fk&&window.state&&state.p)?(state.p[fk]||0):null;
 if(_prevWin)try{_prevWin()}catch(e){}
 try{
  if(!fk||!n||prev===null)return;
  if(state.night)return;              /* ночью награды сумки не выдаются */
  if((state.p[fk]||0)<=prev)return;   /* смена не закрыта — награды нет */
  var a=loadA();
  if(n===7){
   if(!a.tools[fk]){
    a.tools[fk]=true;saveA(a);
    openCard('<div class="feIco">'+icon(fk)+'</div><h3>ПРИБОР СОБРАН</h3>'+
     '<div class="feSub">'+TOOLS[fk].name+' — теперь в сумке инженера.</div>'+
     '<div class="feInbag">✓ В СУМКЕ ИНЖЕНЕРА</div>'+
     '<button class="feBtn" data-fe="close">В ЦЕХ</button>');
    finaleCheck(a);
   }
  }else if(n===14){
   if(!a.badges[fk]){
    a.badges[fk]=true;saveA(a);
    openCard('<div class="feIco">'+badgeSVG()+'</div><h3>ЗНАЧОК МАСТЕРА</h3>'+
     '<div class="feSub">'+FACT[fk].name+' — 14 смен сдано. Этап «Мастер» закрыт: маршрут до 13 клеток, сбито 3–5 деталей — и всё без подсказок.</div>'+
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
};

/* ---------- ночь не пишется в адрес ---------- */
window.syncHash=function(){
 try{
  var s='#'+state.scr;
  if(location.hash!==s)history.replaceState(null,'',s);
 }catch(e){}
};

/* ---------- обёртка отрисовки цеха ---------- */
var _rf=window.renderFactory;
if(typeof _rf==='function'){
 window.renderFactory=function(fk,cfg){
  var r=_rf(fk,cfg);
  var wc=document.getElementById('winchip');
  if(wc&&!wc.hasAttribute('data-fe-dummy'))wc.textContent='МАРШРУТ СОБРАН';
  updateStorySafe();
  return r;
 };
}

/* ---------- ошибки видны ---------- */
window.onerror=function(m,src,l){
 try{console.error('FE:',m,src,l)}catch(e){}
 try{
  var t=document.createElement('div');
  t.textContent='Сбой: '+m;
  t.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);background:#c0392b;color:#fff;padding:8px 14px;border-radius:10px;z-index:99;font-size:12px;max-width:90%';
  document.body.appendChild(t);
  setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t)},6000);
 }catch(e){}
 return false;
};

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

addHdrBtns();
if(window.console)console.info('fe_extras '+MARK+' загружен');
})();
