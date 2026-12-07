/* fe_fix v4 — привязка кнопок навигации + СТРАЖ ВЕРСИИ.
   1) Страж: сверяет версии всех файлов со сборкой 5.0.5.
      Если в папку подмешались старые файлы — красная плашка
      с объяснением, вместо молча мёртвых кнопок.
   2) Красная плашка ошибок: если JS упал — текст ошибки на экране.
   3) Прямая привязка кнопок поверх каркаса (как в v1/v2):
      даже если app.js не поймал клик — кнопки всё равно сработают.
   Двойная привязка безопасна: переходы идемпотентны. */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.fix=4;/*страж версии*/
(function(){
'use strict';

/* ---------- СТРАЖ ВЕРСИИ ---------- */
var VI_EXPECT={css:15,scenes:12,engine:14,factories:12,app:14,extras:'6.8',fix:4};
try{
  var H=window.VI_HAVE||{},bad=[];
  var ln=document.querySelector('link[href*="style.css"]');
  var mv=ln?String(ln.getAttribute('href')).match(/v=(\d+)/):null;
  var cssv=mv?+mv[1]:null;
  if(cssv!==VI_EXPECT.css)bad.push('style.css — старый или отсутствует');
  if(String(H.scenes)!==String(VI_EXPECT.scenes))bad.push('scenes.js — старый или отсутствует');
  if(String(H.engine)!==String(VI_EXPECT.engine))bad.push('engine.js — старый или отсутствует');
  if(String(H.factories)!==String(VI_EXPECT.factories))bad.push('factories.js — старый или отсутствует');
  if(String(H.app)!==String(VI_EXPECT.app))bad.push('app.js — старый или отсутствует');
  if(String(H.extras)!==String(VI_EXPECT.extras))bad.push('fe_extras.js — старый или отсутствует');
  if(String(H.fix)!==String(VI_EXPECT.fix))bad.push('fe_fix.js — старый или отсутствует');
  if(bad.length){
    var gb=document.createElement('div');
    gb.style.cssText='position:fixed;left:10px;right:10px;top:10px;z-index:99999;background:#c0392b;color:#fff;padding:14px 18px;border-radius:12px;font:13.5px/1.65 Arial,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.45);text-align:left';
    gb.innerHTML='<b style="font-size:15px">ФАЙЛЫ ПЕРЕМЕШАНЫ СО СТАРОЙ ВЕРСИЕЙ</b><br>'+
      bad.join('<br>')+
      '<br><br><b>Как починить:</b> закрой игру. Удали ВСЕ папки vi-5.0.x полностью. '+
      'Сделай новую пустую папку и распакуй vi-5.0.5 только в неё '+
      '(или просто запусти ОБНОВИТЬ.bat — он всё удалит и запустит сам).';
    (document.body||document.documentElement).appendChild(gb);
    if(window.console)console.error('СТРАЖ: подмешаны старые файлы →',bad.join('; '));
  }
}catch(e){if(window.console)console.error('СТРАЖ упал сам:',e)}

/* ---------- красная плашка ошибок ---------- */
window.onerror=function(m,src,line){
  try{
    var b=document.getElementById('fe-errbox');
    if(!b){
      b=document.createElement('div');b.id='fe-errbox';
      b.style.cssText='position:fixed;left:10px;right:10px;bottom:10px;z-index:99998;background:#c0392b;color:#fff;padding:10px 14px;border-radius:10px;font:12px/1.5 monospace;white-space:pre-wrap;box-shadow:0 8px 22px rgba(0,0,0,.4)';
      document.body.appendChild(b);
    }
    b.textContent='ОШИБКА ИГРЫ: '+m+(line?(' (строка '+line+')'):'');
  }catch(e){}
  if(window.console)console.error(m);
};

function go(scr){
 try{if(scr==='map'&&window.state){state.mfk=state.mfk||'f1'}state.scr=scr;window.renderAll()}
 catch(e){if(window.console)console.error('fe_fix:',e)}
}
function on(id,fn){
 var el=document.getElementById(id);
 if(!el)return;
 el.addEventListener('click',function(ev){fn()});
}
on('playbtn',function(){go('intro')});
on('tomenubtn',function(){go('menu')});
on('tomainbtn',function(){go('main')});
on('homebtn',function(){go('main')});
on('menubtn',function(){go('menu')});

/* дело мастера: медальон на лицевой */
var md=document.getElementById('medal');
if(md)md.addEventListener('click',function(){
 try{window.mfShow()}catch(e){if(window.console)console.error('fe_fix:',e)}
});

/* карточки заводов в меню */
var ml=document.getElementById('menulist');
if(ml)ml.addEventListener('click',function(ev){
 var c=ev.target.closest('.mcard');if(!c)return;
 try{window.openFactory(c.dataset.f,c)}
 catch(e){if(window.console)console.error('fe_fix:',e)}
});

/* вкладки в шапке */
var tb=document.getElementById('tabs');
if(tb)tb.addEventListener('click',function(ev){
 var t=ev.target.closest('.tab');if(!t)return;
 try{window.openFactory(t.dataset.f,t)}
 catch(e){if(window.console)console.error('fe_fix:',e)}
});

/* Enter в поле кода */
var ci=document.getElementById('codeInput');
if(ci)ci.addEventListener('keydown',function(ev){
 if(ev.key==='Enter'){try{window.tryCode()}catch(e){}}
});

if(window.console)console.info('fe_fix v4 загружен · страж версии 5.0.5 активен');
})();
