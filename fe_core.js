/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0.18 · fe_core.js (v2)
   ЯДРО ИГРЫ. Грузится ПЕРВЫМ — всё остальное пользуется FEcore.*.

   1) ОДИН ГПСЧ mulberry32 на всю игру (было 8 одинаковых копий
      в engine.js и factories.js — раскладки не меняются: сиды те же).
   2) ОДИН обработчик window.onerror (было три, перекрывали друг
      друга): красная плашка + консоль + window.__err для проверок.
   3) Щит getElementById — пустышка при промахе больше НЕ молчит:
      пишет в консоль и в window.__FE_DUMMY (раньше это тихо
      «съело» ночной разговор).
   4) ЗВУКОВЫЕ ЭФФЕКТЫ (WebAudio, без файлов и интернета):
      клик / верно / ошибка / победа / тик показа. Кнопка 🔊 в шапке.
   5) ТАЧ-ПОДСКАЗКИ: подсказки из атрибута title (на телефонах
      они не видны) теперь показываются видимым бейджем снизу.
   6) ИНФО-ПЛАШКА FEcore.note() — предупреждения поверх игры.
   7) Хуки FEcore.on/emit — явный контракт вместо monkey-patch.
   8) НОВОЕ (5.0.18) — ЕДИНЫЙ ЛИСТ-КАРКАС НОВЫХ ЦЕХОВ (объединение
      вёрстки): DOM-скелет листа (FEcore.sheet), масштабирование под
      экран (FEcore.fitSheet), счёт ходов/лимита (FEcore.afterMoves),
      звук победы (FEcore.winSheet). ОДИН каркас для ДНЕВНЫХ пилотов
      (fe_pilots.js) и НОЧНЫХ механик (fe_nights.js) — раньше скелет
      жил только в fe_pilots.js, ночам пришлось бы копировать его
      вторым экземпляром (а это и есть «три системы вёрстки» из
      аудита — новая копия не плодится).
   ============================================================ */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.core=3;/*страж версии*/
/* 5.0.20: fitSheet на телефоне идёт через VI_mobFit (fe_extras.js) —
   единый масштаб всех лист-цехов; ПК-формула не тронута. */
window.FEcore=(function(){
'use strict';

/* ---------- 1. ЕДИНЫЙ ГПСЧ (mulberry32) ---------- */
function rng(a){var x=a|0;return function(){x|=0;x=x+0x6D2B79F5|0;var t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- 2. ЕДИНЫЙ ОБРАБОТЧИК ОШИБОК ---------- */
window.onerror=function(m,src,line){
  window.__err=String(m);
  try{console.error('FE:',m,src,line)}catch(e){}
  try{
    var b=document.getElementById('fe-errbox');
    if(!b){
      b=document.createElement('div');b.id='fe-errbox';
      b.style.cssText='position:fixed;left:10px;right:10px;bottom:10px;z-index:99998;background:#c0392b;color:#fff;padding:10px 14px;border-radius:10px;font:13px/1.5 monospace;white-space:pre-wrap;box-shadow:0 8px 22px rgba(0,0,0,.4)';
      (document.body||document.documentElement).appendChild(b);
    }
    b.textContent='ОШИБКА ИГРЫ: '+m+(line?(' (строка '+line+')'):'');
  }catch(e){}
  return false;
};

/* ---------- 3. ЩИТ getElementById С ДИАГНОСТИКОЙ ----------
   Пустышка спасает от null-крашей, но молча «проглотила»
   ночной разговор (5.0.13). Теперь промах виден: консоль
   + window.__FE_DUMMY — аудит находит мёртвую фичу сразу. */
(function(){
  var orig=document.getElementById.bind(document);
  var dummy=document.createElement('div');
  dummy.setAttribute('data-fe-dummy','1');
  var warned={};
  /* элементы, отсутствие которых — норма (игра сама их проверяет,
     sscall/sspusk/sszoom создаются динамически; подтверждено прогоном 5.0.16):
     в консоль НЕ пишем, но в __FE_DUMMY фиксируем (audit-видимость) */
  var OPT={'tmNov':1,'tmMas':1,'tmEng':1,'fe-errbox':1,'fnav':1,'ntOver':1,'hrcrash':1,'resetAns':1,'sscall':1,'sspusk':1,'sszoom':1,'fnext':1,'fmap':1};
  document.getElementById=function(id){
    var e=orig(id);
    if(!e){
      if(!warned[id]){
        warned[id]=1;
        try{
          var opt=!!OPT[id];
          (window.__FE_DUMMY=window.__FE_DUMMY||[]).push({id:id,opt:opt,t:Date.now()});
          if(!opt&&window.console)console.warn('FE щит: #'+id+' не найден — вернулась пустышка (проверь, жива ли фича)');
        }catch(x){}
      }
      return dummy;
    }
    return e;
  };
})();

/* ---------- 4. ЗВУКОВЫЕ ЭФФЕКТЫ (SFX) ----------
   Мягкие короткие тона — без файлов, агрессии и внешних сервисов.
   Кнопка 🔊 в шапке (id=sfxbtn), состояние в vi_sfx_v1. */
var actx=null;
function ac(){
  if(!actx){
    try{actx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){actx=null}
  }
  if(actx&&actx.state==='suspended'){try{actx.resume()}catch(e){}}
  return actx;
}
var sfxOn=true;
try{sfxOn=localStorage.getItem('vi_sfx_v1')!=='0'}catch(e){}
function tone(f0,f1,dur,type,vol,delay){
  var a=ac();if(!a)return;
  try{
    var t0=a.currentTime+(delay||0);
    var o=a.createOscillator(),g=a.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f0,t0);
    if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.exponentialRampToValueAtTime(vol||0.16,t0+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g);g.connect(a.destination);
    o.start(t0);o.stop(t0+dur+0.02);
  }catch(e){}
}
function sfx(kind){
  if(!sfxOn)return;
  if(kind==='click')tone(480,340,0.07,'triangle',0.12);
  else if(kind==='place')tone(300,560,0.1,'triangle',0.16);
  else if(kind==='err')tone(210,150,0.2,'sawtooth',0.14);
  else if(kind==='tick')tone(880,880,0.06,'sine',0.1);
  else if(kind==='star')tone(1046,1046,0.14,'sine',0.14);
  else if(kind==='win'){tone(523,523,0.12,'triangle',0.16,0);tone(659,659,0.12,'triangle',0.16,0.11);tone(784,784,0.2,'triangle',0.16,0.22)}
}
/* старт аудио по первому касанию (политики браузеров) */
document.addEventListener('pointerdown',function(){ac()},{once:true});
/* кнопка 🔊 — делегированный клик (fe_fix больше не дублирует навигацию) */
document.addEventListener('click',function(e){
  if(e.target&&e.target.closest&&e.target.closest('#sfxbtn')){
    sfxOn=!sfxOn;
    try{localStorage.setItem('vi_sfx_v1',sfxOn?'1':'0')}catch(x){}
    paintSfx();
    if(sfxOn)sfx('place');
  }
});
function paintSfx(){
  var b=document.getElementById('sfxbtn');
  if(b&&!b.hasAttribute('data-fe-dummy')){b.textContent=sfxOn?'🔊':'🔇';b.title=sfxOn?'Звуки вкл (нажми — выключить)':'Звуки выкл (нажми — включить)'}
}

/* ---------- 5. ТАЧ-ПОДСКАЗКИ (title -> видимый бейдж) ----------
   На телефоне всплывающий title не показывается никогда.
   Ловим тап по любому элементу с title и показываем текст
   видимым бейджем внизу экрана (не мешает: pointer-events none). */
var hintEl=null,hintT=null,hintTxt='';
function hintShow(txt){
  if(!txt)return;
  if(txt===hintTxt&&hintEl&&hintEl.style.display==='block')return;
  hintTxt=txt;
  if(!hintEl){
    hintEl=document.createElement('div');
    hintEl.id='feHint';
    hintEl.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99990;background:rgba(24,32,50,.92);color:#f5ecd9;padding:9px 16px;border-radius:10px;font:13px/1.45 Arial,sans-serif;max-width:88%;text-align:center;box-shadow:0 10px 26px rgba(0,0,0,.45);pointer-events:none;display:none;border:1.5px solid #3c5c96';
    (document.body||document.documentElement).appendChild(hintEl);
  }
  hintEl.textContent=txt;
  hintEl.style.display='block';
  if(hintT)clearTimeout(hintT);
  hintT=setTimeout(function(){if(hintEl)hintEl.style.display='none';hintTxt=''},3000);
}
document.addEventListener('pointerdown',function(e){
  var t=e.target&&e.target.closest?e.target.closest('[title]'):null;
  if(t&&t.getAttribute){var s=t.getAttribute('title');if(s)hintShow(s)}
},true);

/* ---------- 6. ИНФО-ПЛАШКА (предупреждения поверх игры) ---------- */
var noteEl=null,noteT=null;
function note(txt,ms){
  if(!noteEl){
    noteEl=document.createElement('div');
    noteEl.id='feNote';
    noteEl.style.cssText='position:fixed;left:50%;top:54px;transform:translateX(-50%);z-index:99985;background:rgba(226,150,40,.94);color:#241300;padding:10px 18px;border-radius:10px;font:13px/1.5 Arial,sans-serif;font-weight:bold;max-width:86%;text-align:center;box-shadow:0 10px 26px rgba(0,0,0,.4);pointer-events:none;display:none';
    (document.body||document.documentElement).appendChild(noteEl);
  }
  noteEl.textContent=txt;
  noteEl.style.display='block';
  if(noteT)clearTimeout(noteT);
  noteT=setTimeout(function(){if(noteEl)noteEl.style.display='none'},ms||4200);
}

/* ---------- 7. ХУКИ: явный контракт вместо monkey-patch ----------
   До 5.0.17 fe_extras оборачивал window.FEonWin/renderFactory/renderAll/
   applyNight/syncHash — пять перезаписей глобальных функций (хрупко).
   Теперь: файл-источник вызывает emit(...) в конце своей работы,
   подписчики (on) вызываются в порядке подписки. События:
     'win'           — победа смены (engine.js: HR.win и updateHud)
     'renderFactory' — смонтирован цех (fk,cfg) (engine.js: renderFactory)
     'renderAll'     — перерисован экран (app.js: renderAll, в конце)
     'night'         — переключён день/ночь (app.js: applyNight) */
var subs={};
function on(ev,fn,front){
  (subs[ev]=subs[ev]||[])[front?'unshift':'push'](fn);
}
function emit(ev,a,b){
  var l=subs[ev];
  if(!l)return;
  for(var i=0;i<l.length;i++){
    try{l[i](a,b)}catch(e){try{console.error('FE hook '+ev+':',e)}catch(x){}}
  }
}

/* ---------- 8. ЕДИНЫЙ ЛИСТ-КАРКАС НОВЫХ ЦЕХОВ (5.0.18) ----------
   Одна вёрстка «чертёжного листа» для дневных пилотов (fe_pilots.js)
   и ночных механик (fe_nights.js): скелет DOM, масштаб под экран,
   общий счёт ходов и звук победы. Модуль задаёт только ТЕМУ (CSS-класс
   на #hroot) и начинку поля #pfield — каркас один и тот же. */
function sheetEl(tag,cls,css){var e=document.createElement(tag);if(cls)e.className=cls;if(css)e.setAttribute('style',css);return e}
function sheet(root,title,sub,stamp){
 root.innerHTML='<div class="pfitwrap" id="pfitwrap"><div class="pfit" id="pfit">'+
  '<div class="pscreen">'+
   '<div class="ptop"><div><b id="ptitle">'+title+'</b><span class="psub" id="psub">'+sub+'</span></div>'+
   '<div class="ppills"><span class="ppill" id="ppMoves">ХОДОВ 0</span><span class="ppill" id="ppLimit"></span><span class="ppill warn" id="ppLost" style="display:none"></span></div></div>'+
   '<div class="psheet"><div class="psheetT" id="pshT"></div><div class="psheetS" id="pshS"></div><div class="plegend" id="plegend"></div>'+
   '<div class="pfield" id="pfield"></div>'+
   '<div class="pstamp">'+stamp+'</div></div>'+
   '<div class="pal" id="pal" style="display:none"></div>'+
   '<div class="pfoot"><button class="pbros" id="pbros">СБРОС • ТА ЖЕ СМЕНА</button><span class="phint" id="phint"></span></div>'+
  '</div></div></div>';
}
function fitSheet(el){
 var f=document.getElementById('pfit'),w=document.getElementById('pfitwrap'),vp=document.getElementById('viewport');
 if(!f||!w||!vp||!el||el.hasAttribute('data-fe-dummy'))return;
 var h=f.offsetHeight||700;
 var sc=(window.VI_mobFit?VI_mobFit(vp,1312,h):Math.min((vp.clientWidth-4)/1312,(vp.clientHeight-4)/h,1.12));
 if(!isFinite(sc)||sc<=0.05)sc=1;
 f.style.transform='scale('+sc+')';
 w.style.width=(1312*sc)+'px';w.style.height=(h*sc)+'px';
 w.style.marginTop=Math.max(0,(vp.clientHeight-h*sc)/2-4)+'px';
}
function afterMoves(moves,limit){return moves>limit}
function winSheet(){sfx('win')}

return {rng:rng,sfx:sfx,note:note,hint:hintShow,paintSfx:paintSfx,
        sfxOn:function(){return sfxOn},
        on:on,emit:emit,
        sheetEl:sheetEl,sheet:sheet,fitSheet:fitSheet,afterMoves:afterMoves,winSheet:winSheet,
        hooks:function(){var o={},k;for(k in subs)o[k]=subs[k].length;return o}};
})();
