/* fe_fix v12 — СТРАЖ ВЕРСИИ (5.0.20).
   1) Страж: сверяет версии ВСЕХ 11 файлов (включая fe_nights.js —
      ночные механики f3/f4/f5) со сборкой. Если в папку подмешались
      старые — красная плашка с объяснением, вместо молча мёртвых кнопок.
   2) Красная плашка ошибок JS — в fe_core.js (ОДИН обработчик на всю
      игру; раньше их было три: app/fe_extras/fe_fix).
   3) Двойная привязка кнопок удалена ещё в v9 — клик ведёт один
      обработчик в app.js. */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.fix=12;/*страж версии*/
(function(){
'use strict';

/* ---------- СТРАЖ ВЕРСИИ ---------- */
var VI_EXPECT={css:19,scenes:13,engine:22,factories:16,app:20,extras:'7.1',fix:12,core:3,pilots:2,nights:1};
try{
  var H=window.VI_HAVE||{},bad=[];
  var ln=document.querySelector('link[href*="style.css"]');
  var mv=ln?String(ln.getAttribute('href')).match(/v=(\d+)/):null;
  var cssv=mv?+mv[1]:null;
  if(cssv!==VI_EXPECT.css)bad.push('style.css — старый или отсутствует');
  if(String(H.core)!==String(VI_EXPECT.core))bad.push('fe_core.js — старый или отсутствует');
  if(String(H.scenes)!==String(VI_EXPECT.scenes))bad.push('scenes.js — старый или отсутствует');
  if(String(H.engine)!==String(VI_EXPECT.engine))bad.push('engine.js — старый или отсутствует');
  if(String(H.factories)!==String(VI_EXPECT.factories))bad.push('factories.js — старый или отсутствует');
  if(String(H.pilots)!==String(VI_EXPECT.pilots))bad.push('fe_pilots.js — старый или отсутствует');
  if(String(H.nights)!==String(VI_EXPECT.nights))bad.push('fe_nights.js — старый или отсутствует (ночные механики f3/f4/f5)');
  if(String(H.app)!==String(VI_EXPECT.app))bad.push('app.js — старый или отсутствует');
  if(String(H.extras)!==String(VI_EXPECT.extras))bad.push('fe_extras.js — старый или отсутствует');
  if(String(H.fix)!==String(VI_EXPECT.fix))bad.push('fe_fix.js — старый или отсутствует');
  if(bad.length){
    var gb=document.createElement('div');
    gb.style.cssText='position:fixed;left:10px;right:10px;top:10px;z-index:99999;background:#c0392b;color:#fff;padding:14px 18px;border-radius:12px;font:14px/1.65 Arial,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.45);text-align:left';
    gb.innerHTML='<b style="font-size:16px">ФАЙЛЫ ПЕРЕМЕШАНЫ СО СТАРОЙ ВЕРСИЕЙ</b><br>'+
      bad.join('<br>')+
      '<br><br><b>Как починить:</b> закрой игру. Удали ВСЕ папки vi-5.0.x полностью. '+
      'Сделай новую пустую папку и распакуй vi-5.0.20 только в неё '+
      '(или просто запусти ОБНОВИТЬ.bat — он всё удалит и запустит сам).';
    (document.body||document.documentElement).appendChild(gb);
    if(window.console)console.error('СТРАЖ: подмешаны старые файлы →',bad.join('; '));
  }
}catch(e){if(window.console)console.error('СТРАЖ упал сам:',e)}

/* кнопка звуков после загрузки — привести надпись к состоянию */
try{if(window.FEcore)FEcore.paintSfx()}catch(e){}

if(window.console)console.info('fe_fix v12 загружен · страж версии 5.0.20 активен (код + manifest.json)');
})();
