/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0.18 · engine.js
   Движок цеха. КАРТА ФАЙЛА (строки актуальны на 5.0.18):
     18-44    геометрия старого цеха (CELL/OX/OY, kindOf), CUR
     46-266   renderFactory: базовый цех (рисование, тапы, победа)
     268-336  зум/пинч (applyView, doZoom)
     352      HR_CSS — общие стили листа Хроноса (инъекция)
     363-500  HR — ядро-диспетчер цехов: enter / leave / win
     502-1604 HR_NM  ночь·мастер f2 (смены 8-11)
     1606-2995 HR_NI  ночь·инженер f2 (12-15, сирена)
     2997-3696 HR_DM  день·мастер f2 (пятнашки + решатель BFS)
     3698-4556 HR_DI  день·инженер f2 (ГИБРИД)
     4558-5375 SS_DAY  Сладкий штамп · день f1 (8-15)
     5396-6037 SS_NIGHT Сладкий штамп · ночь f1 (8-15)
     после SS_NIGHT — заглушка: пилоты f3/f4/f5 вынесены в fe_pilots.js,
     ночные механики f3/f4/f5 вынесены в fe_nights.js
   НОВОЕ (5.0.18): НОЧНЫЕ механики f3/f4/f5 — мастер-пояс 8-14 теперь
   открывается в СВОИХ ночных цехах (fe_nights.js: NV9 «ЩИТ
   ЗАЗЕМЛЕНИЯ», NMILK «ПЕРЕЛИВ БАКОВ», NSTEEL «ПОРЯДОК ЗАКАЛОК»);
   ночи 15-21 f3/f4/f5 — по-прежнему базовый ночной цех. Вёрстка
   новых цехов (день+ночь) — ЕДИНЫЙ каркас fe_core.js секция 8.
   НОВОЕ (5.0.17): уникальные механики f3/f4/f5 — ВЕСЬ мастер-пояс
   смен 8-14 (li = n-8, файл fe_pilots.js); единый ГПСЧ FEcore.rng
   (было 6 локальных копий mulberry32 — раскладки не изменились,
   сиды те же); аварийная панель при падении mount (не чёрный
   экран); предупреждение о несохранении ночной сессии; звуковые
   эффекты FEcore.sfx в общих точках (установка/ошибка/победа).
   НОВОЕ (5.0.16): ночью смены 8-21 заводов 3-5 не показывают чужой
   цех Хроноса; надписи «запас +2» -> «+4» у дневного Хронос-инженера.
   ============================================================ */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.engine=22;/*страж версии*/
/* 5.0.20 (ТЕЛЕФОН): все 6 подгонов лист-цехов ниже зовут VI_mobFit (fe_extras.js):
   на телефоне — «вписать по ширине» (один % на всех уровнях) + прокрутка
   по высоте + зум кнопками; на ПК VI_mobFit не существует — формула прежняя. */

var CELL=140,OX=150,OY=40,SW=1280,SH=640;
function cc(c,r){return [OX+c*CELL+70,OY+r*CELL+70]}
function norm(a){return ((a%360)+360)%360}
function dirOf(a,b){if(b[0]>a[0])return 'R';if(b[0]<a[0])return 'L';if(b[1]>a[1])return 'D';return 'U'}
function kindOf(f,i){
 var cells=f.cells,n=cells.length;
 var prev=i>0?cells[i-1]:null,next=i<n-1?cells[i+1]:null;
 var d1=prev?dirOf(prev,cells[i]):'L';
 var d2=next?dirOf(cells[i],next):'R';
 return (d1!=='R'&&d1!=='L')||(d2!=='R'&&d2!=='L')?'E':'S';
}

var CUR={fk:null,cfg:null,tiles:[],joints:[],moves:'0',need:0,won:false};

function renderFactory(fk,cfg){
 /* 5.0.12: смены 8-15 Хроноса-М - новые цеха (одобренный перенос) */
 /* 5.0.12: смены 8-15 Хроноса-М и Сладкого штампа - новые цеха (одобренный перенос) */
 if((fk==='f1'||fk==='f2'||(cfg&&cfg.pilot))&&cfg&&cfg.n>=8&&window.HR){ /*5.0.18: ночью мастер-пояс 8-14 f3/f4/f5 идёт в СВОИ ночные цехи (fe_nights.js); ночи 15-21 f3/f4/f5 — базовый ночной цех; чужой цех Хроноса по-прежнему исключён (фикс 5.0.16)*/
  HR.enter(fk,cfg);
  if(window.FEcore)FEcore.emit('renderFactory',fk,cfg); /*аудит: хук и для HR-цехов — winchip/сюжет сбрасываются*/
  return;
 }
 var f=FACT[fk];
 CUR.fk=fk;CUR.cfg=cfg;CUR.won=false;CUR.moves='0';
 var stage=document.getElementById('stage');
 stage.className='stage '+f.scene;
 var route=document.getElementById('route'),props=document.getElementById('props'),tl=document.getElementById('tiles'),jn=document.getElementById('joints'),ar=document.getElementById('arrows');
 route.innerHTML='';props.innerHTML='';tl.innerHTML='';jn.innerHTML='';ar.innerHTML='';
 var pts=[];
 var c0p=cc(cfg.cells[0][0],cfg.cells[0][1]),clp=cc(cfg.cells[cfg.cells.length-1][0],cfg.cells[cfg.cells.length-1][1]);
 var spPts=cfg.propPts?cfg.propPts.start:(f.start.at||[f.start.x,c0p[1]]);
 var epPts=cfg.propPts?cfg.propPts.end:(f.end.at||[f.end.x,clp[1]]);
 pts.push([spPts[0],spPts[1]]);
 cfg.cells.forEach(function(c){pts.push(cc(c[0],c[1]))});
 pts.push([epPts[0],epPts[1]]);
 var d='M'+pts.map(function(p){return p[0]+' '+p[1]}).join(' L');
 var sv='<svg class="base" viewBox="0 0 '+SW+' '+SH+'">';
 if(f.band)sv+='<path class="band" d="'+d+'" style="stroke-width:'+(f.bw||56)+'"/>';
 if(f.stripes)sv+='<path class="stripe" d="'+d+'"/>';
 if(f.line)sv+='<path class="line" d="'+d+'" style="stroke-width:'+(f.lw||4)+'"/>';
 sv+='<path class="flow" d="'+d+'"/></svg>';
 route.innerHTML=sv;
 props.innerHTML+=divProp(f.start.kind,spPts,f.start.label,f.propColor);
 props.innerHTML+=divProp(f.end.kind,epPts,f.end.label,f.propColor);
 var dims='';cfg.dims.forEach(function(dm){dims+='<div class="dim" style="left:'+dm[1]+'px;top:'+dm[2]+'px">'+dm[0]+'</div>'});
 route.innerHTML+=dims;
 document.getElementById('stamp').textContent=cfg.stamp;
 CUR.tiles=[];
 var bitsR=cfg.rusty||[],bitsC=cfg.choice||[];
 cfg.cells.forEach(function(cell,i){
  var t=document.createElement('div');
  t.className='tile '+(f.cls==='gearf'?'gear':'');
  t.style.left=(OX+cell[0]*CELL+12)+'px';
  t.style.top=(OY+cell[1]*CELL+12)+'px';
  var kind=(f.band&&f.stripes)?'S':kindOf(cfg,i);
  var target=cfg.targets[i];
  var start=((target+cfg.offs[i]*cfg.step)%360+360)%360;
  var isR=bitsR.indexOf(i)>=0,isC=bitsC.indexOf(i)>=0;
  if(isR)start=target; /* ржавую не крутят — её убирают */
  var artD=(isC&&f.dayArtAlt)?f.dayArtAlt(i,0,kind):f.dayArt(i,0,kind);
  var artB=(isC&&f.bpArtAlt)?f.bpArtAlt(i,0,kind):f.bpArt(i,0,kind);
  t.innerHTML='<div class="bulbmark"></div><div class="tile-inner" style="transform:rotate('+start+'deg)"><span class="art day">'+artD+'</span><span class="art bp">'+artB+'</span></div><span class="badge">↻</span>'+
   (isC?'<span class="swapb">'+SWAP_SVG+'</span>':'')+
   (isR?'<span class="rust">'+RUST_SVG+'</span>':'')+
   '<span class="bulbicon">'+svgBulb()+'</span>';
  t.dataset.target=String(target);t.dataset.cur=String(start);t.dataset.kind=kind;
  if(isC){t.dataset.vr='bad';t.classList.add('varbad')}
  if(isR){t.dataset.rusty='1';t.classList.add('rusty')}
  if(f.cls==='gearf'&&i%2)t.classList.add('rev');
  if(start!==((target%360)+360)%360)t.classList.add('wrong');
  tl.appendChild(t);CUR.tiles.push(t);
 });
 /* сколько действий нужно по минимуму, чтобы сдать смену (для звёзд) */
 CUR.need=0;
 (cfg.offs||[]).forEach(function(o){if(o>0)CUR.need++});
 if(cfg.rusty)CUR.need+=cfg.rusty.length;
 if(cfg.choice)CUR.need+=cfg.choice.length;
 /* подсказки-стрелочки: полупрозрачные, без слов — обучение (смена 1, Сладкий штамп) */
 refreshArrows();
 CUR.joints=[];
 for(var i=0;i<cfg.cells.length-1;i++){
  var a=cc(cfg.cells[i][0],cfg.cells[i][1]),b=cc(cfg.cells[i+1][0],cfg.cells[i+1][1]);
  var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
  var j=document.createElement('div');j.className='joint';j.style.left=mx+'px';j.style.top=my+'px';
  jn.appendChild(j);CUR.joints.push(j);
  if(f.wires){
   var w=document.createElement('div');w.className='wire';
   var ww=Math.abs(b[0]-a[0])||26,wh=Math.abs(b[1]-a[1])||26;
   w.style.left=(Math.min(a[0],b[0])-2)+'px';w.style.top=(Math.min(a[1],b[1])-2)+'px';
   w.style.width=(ww+4)+'px';w.style.height=(wh+4)+'px';
   var arc=b[0]>=a[0]?'M2 '+(wh/2)+' C '+(ww/2)+' '+(wh/2-24)+', '+(ww/2)+' '+(wh/2-24)+', '+(ww+2)+' '+(wh/2):'M'+(ww/2)+' 2 C '+(ww/2-24)+' '+(wh/2)+', '+(ww/2-24)+' '+(wh/2)+', '+(ww/2)+' '+(wh+2);
   w.innerHTML='<svg viewBox="0 0 '+(ww+4)+' '+(wh+4)+'"><path d="'+arc+'"/></svg>';
   jn.appendChild(w);j._wire=w;
  }
 }
 var fw=null,i;
 for(i=0;i<CUR.tiles.length;i++){if(!isOk(CUR.tiles[i])){fw=CUR.tiles[i];break}}
 if(fw)fw.classList.add('hl');
 updateHud();
 if(window.FEcore)FEcore.emit('renderFactory',fk,cfg);
}
/* первая недоделанная деталь получает лампочку-подсказку */
function hintMark(){
 CUR.tiles.forEach(function(x){x.classList.remove('hl')});
 var fw=null,i;
 for(i=0;i<CUR.tiles.length;i++){if(!isOk(CUR.tiles[i])){fw=CUR.tiles[i];break}}
 if(fw)fw.classList.add('hl');
}
function isOk(t){
 if(t.dataset.removed)return true;      /* ржавую убрали — место чистое */
 if(t.dataset.vr==='bad')return false;  /* брак не поставлен */
 if(t.dataset.rusty)return false;       /* ржавая не убрана */
 return norm(+t.dataset.cur)===norm(+t.dataset.target);
}

function divProp(kind,pt,label,color){
 var h='<div style="position:absolute;left:'+(pt[0]-60)+'px;top:'+(pt[1]-52)+'px;width:120px;height:104px;color:'+color+'" class="prop">'+propSVG(kind)+'</div>';
 h+='<div class="plabel" style="left:'+pt[0]+'px;top:'+(pt[1]+56)+'px">'+label+'</div>';
 return h;
}

function refreshArrows(){
 var ar=document.getElementById('arrows');if(!ar)return;
 ar.innerHTML='';
 if(CUR.fk!=='f1'||CUR.cfg.n!==1)return;
 CUR.tiles.forEach(function(t){
  var cur=norm(+t.dataset.cur),tgt=norm(+t.dataset.target);
  if(cur!==tgt){
   var h=document.createElement('div');h.className='hintArrow';
   h.style.left=t.style.left;h.style.top=t.style.top;
   var cw=((tgt-cur+360)%360)<=180;
   h.innerHTML='<svg viewBox="0 0 100 100">'+(cw?CW_ARR:CCW_ARR)+'</svg>';
   ar.appendChild(h);
  }
 });
}
function updateHud(){
 var okJ=0;
 CUR.joints.forEach(function(j,i){
  var ok=isOk(CUR.tiles[i])&&isOk(CUR.tiles[i+1]);
  j.classList.toggle('ok',ok);
  if(j._wire)j._wire.classList.toggle('ok',ok);
  if(ok)okJ++;
 });
 var okT=CUR.tiles.filter(isOk).length;
 var tc=tierOf(CUR.cfg.n).cls;
 var tipTxt='Тап — деталь сразу на место • зум: колесо/щипок/+/−';
 if(CUR.cfg.order)tipTxt='Собирай по порядку: от старта к финишу • зум: колесо/щипок/+/−';
 else if(tc==='eng')tipTxt='Ржавые — убрать, серый брак — заменить • зум: колесо/щипок/+/−';
 var rustSpan='';
 if(CUR.cfg.rusty&&CUR.cfg.rusty.length){
  var gone=0;
  CUR.cfg.rusty.forEach(function(ix){if(CUR.tiles[ix]&&CUR.tiles[ix].dataset.removed)gone++});
  rustSpan='<span>Ржавчина: '+gone+'/'+CUR.cfg.rusty.length+'</span>';
 }
 document.getElementById('hud').innerHTML=
 '<span>Маршрут: стыков '+okJ+'/'+CUR.joints.length+' • деталей '+okT+'/'+CUR.tiles.length+'</span>'+rustSpan+
 '<span>'+tierOf(CUR.cfg.n,CUR.fk).name+' · смена '+CUR.cfg.n+'/'+maxN(CUR.fk)+'</span>'+
 '<span>Ходы: '+CUR.moves+'</span>'+
 '<span class="tip">'+tipTxt+'</span>';
 var stage=document.getElementById('stage');
 var live=okJ===CUR.joints.length&&okT===CUR.tiles.length;
 stage.classList.toggle('live',live);
 var w=document.getElementById('winchip');
 if(live&&!CUR.won){
  CUR.won=true;
  if(window.FEcore)FEcore.sfx('win');
  w.classList.add('on');
  setTimeout(function(){w.classList.remove('on')},2200);
  /* ЗВЁЗДЫ: лишние тапы = сделано − нужно минимум */
  var extra=Math.max(0,(+CUR.moves)-CUR.need);
  var stars=extra<=0?3:(extra<=3?2:1);
  if(window.FEsaveStars)try{FEsaveStars(stars)}catch(e){}
  if(window.FEcore)FEcore.emit('win');
 }
}
/* куда тапнул — туда и встала, сразу, без нескольких ходов.
   Мастер (8–14): деталь встанет только по порядку от старта.
   Инженер (15–21): ржавая — убрать, серый брак — заменить. */
function tapTile(t){
 if(!CUR.cfg)return;
 if(t.dataset.removed)return;
 if(t.dataset.rusty){removeRusty(t);return}
 if(t.dataset.vr==='bad'){swapVariant(t);return}
 var i=CUR.tiles.indexOf(t);
 if(CUR.cfg.order&&i>0){
  for(var k=0;k<i;k++){
   if(!isOk(CUR.tiles[k])){
    t.classList.remove('deny');void t.offsetWidth;t.classList.add('deny');
    if(window.FEcore)FEcore.sfx('err');
    hintMark();return; /* не по ходу — встряска и лампочка на нужной */
   }
  }
 }
 var cur=norm(+t.dataset.cur),target=norm(+t.dataset.target);
 if(cur===target){t.classList.add('deny');setTimeout(function(){t.classList.remove('deny')},340);return}
 t.dataset.cur=String(target);
 if(window.FEcore)FEcore.sfx('place');
 t.querySelector('.tile-inner').style.transform='rotate('+target+'deg)';
 t.classList.remove('wrong','hl');t.classList.add('snapok');
 setTimeout(function(){t.classList.remove('snapok')},700);
 CUR.moves=String((+CUR.moves)+1);
 hintMark();
 updateHud();refreshArrows();
}
/* ржавая деталь — убрать в ящик одним тапом */
function removeRusty(t){
 if(window.FEcore)FEcore.sfx('place');
 t.dataset.removed='1';t.dataset.rusty='';
 t.classList.remove('rusty','wrong','hl');
 t.classList.add('removed');
 t.innerHTML='<div class="bulbmark"></div><div class="slot"></div>';
 CUR.moves=String((+CUR.moves)+1);
 hintMark();updateHud();
}
/* брак — одним тапом заменить на живую деталь */
function swapVariant(t){
 var f=FACT[CUR.fk],i=CUR.tiles.indexOf(t),kind=t.dataset.kind;
 if(!f||!f.dayArt)return;
 if(window.FEcore)FEcore.sfx('place');
 t.dataset.vr='ok';
 t.classList.remove('varbad','wrong','hl');
 var inner=t.querySelector('.tile-inner');
 var ad=inner.querySelector('.art.day'),ab=inner.querySelector('.art.bp');
 if(ad)ad.innerHTML=f.dayArt(i,0,kind);
 if(ab)ab.innerHTML=f.bpArt(i,0,kind);
 var sb=t.querySelector('.swapb');if(sb)sb.remove();
 t.classList.add('snapok');
 setTimeout(function(){t.classList.remove('snapok')},700);
 CUR.moves=String((+CUR.moves)+1);
 hintMark();updateHud();refreshArrows();
}

/* ---------- вид: вписать + зум ---------- */
var view={zoom:1,x:0,y:0,fit:1};
var vp=document.getElementById('viewport');
function applyView(){
 if(!FACT[CUR.fk])return;
 view.fit=Math.min(vp.clientWidth/SW,vp.clientHeight/SH);
 var s=view.fit*view.zoom;
 var stage=document.getElementById('stage');
 stage.style.transform='scale('+s+')';
 stage.style.left=((vp.clientWidth-SW*s)/2+view.x)+'px';
 stage.style.top=((vp.clientHeight-SH*s)/2+view.y)+'px';
 var zv=document.getElementById('zval');if(zv)zv.textContent=Math.round(view.zoom*100)+'%';
}
function clampZoom(z){return Math.min(2.2,Math.max(0.6,z))}
function zoomAt(cx,cy,f){
 var z2=clampZoom(view.zoom*f),s2=view.fit*z2,s1=view.fit*view.zoom;
 var L=(vp.clientWidth-SW*s1)/2+view.x,T=(vp.clientHeight-SH*s1)/2+view.y;
 var px=(cx-L)/s1,py=(cy-T)/s1;
 view.x=cx-px*s2-(vp.clientWidth-SW*s2)/2;
 view.y=cy-py*s2-(vp.clientHeight-SH*s2)/2;
 view.zoom=z2;applyView();
}
function doZoom(w){
 if(w==='in')zoomAt(vp.clientWidth/2,vp.clientHeight/2,1.25);
 else if(w==='out')zoomAt(vp.clientWidth/2,vp.clientHeight/2,0.8);
 else{view.zoom=1;view.x=0;view.y=0;applyView()}
}
vp.addEventListener('wheel',function(e){
 if(window.HR&&HR.active)return; /* в новых цехах Хроноса зум ведёт лист */
 if(e.target.closest&&e.target.closest('.screen'))return; /* экраны (меню/лицевая) листаются сами */
 e.preventDefault();
 var r=vp.getBoundingClientRect();
 zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*0.0012));
},{passive:false});
/* ЦЕХ БЕЗ ПЕРЕТАСКИВАНИЯ (решение 5.0.4): одиночный палец/мышь вид НЕ двигают.
   Остались: зум кнопками +/−, колесо, щипок ДВУМЯ пальцами, двойной тап — сброс. */
var ptrs=new Map(),lastDist=0,lastMid=null;
vp.addEventListener('pointerdown',function(e){
 if(window.HR&&HR.active)return; /* в новых цехах Хроноса зум не нужен */
 if(e.target.closest&&e.target.closest('.screen'))return; /* на экранах зум/пан не нужен */
 ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 /* захват указателя — ТОЛЬКО для щипка двумя пальцами. */
 if(ptrs.size===2){
  var cap=[];ptrs.forEach(function(v,k){cap.push(k)});
  try{vp.setPointerCapture(cap[0])}catch(x){}
  try{vp.setPointerCapture(cap[1])}catch(x){}
  var p=[];ptrs.forEach(function(v){p.push(v)});
  lastDist=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
  lastMid={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2}
 }
 var now=Date.now();
 if(now-(vp._lastTap||0)<300&&!e.target.closest('.tile'))doZoom('reset');
 vp._lastTap=now;
});
vp.addEventListener('pointermove',function(e){
 if(window.HR&&HR.active)return;
 if(e.target.closest&&e.target.closest('.screen'))return;
 if(!ptrs.has(e.pointerId))return;
 if(ptrs.size===2){ /* работает только щипок двумя пальцами */
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  var p=[];ptrs.forEach(function(v){p.push(v)});
  var d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
  var mid={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2};
  var r=vp.getBoundingClientRect();
  if(lastDist>0)zoomAt(mid.x-r.left,mid.y-r.top,d/lastDist);
  if(lastMid){view.x+=mid.x-lastMid.x;view.y+=mid.y-lastMid.y;applyView()}
  lastDist=d;lastMid=mid;
 }
});
function ptrUp(e){ptrs.delete(e.pointerId);if(ptrs.size<2){lastDist=0;lastMid=null}}
vp.addEventListener('pointerup',ptrUp);vp.addEventListener('pointercancel',ptrUp);
window.addEventListener('resize',applyView);

/* клики: зум-кнопки и детали (навигация — в app.js) */
document.addEventListener('click',function(e){
 var z=e.target.closest('[data-z]');
 if(z){doZoom(z.dataset.z);return}
 var t=e.target.closest('.tile');
 if(t&&FACT[CUR.fk])tapTile(t);
});

/* ============================================================
   ХРОНОС-М · ЦЕХА 8-15 — ОДОБРЕННЫЙ ПЕРЕНОС (болванки 9/12/13/14)
   Модули: CSS, ядро HR, НОЧЬ·МАСТЕР, НОЧЬ·ИНЖЕНЕР, ДЕНЬ·МАСТЕР,
   ДЕНЬ·ИНЖЕНЕР. Правила один в один из эталонных болванок.
   ============================================================ */

window.HR_CSS="/* vi-5.0.12 · цеха Хроноса-М 8-15: CSS перенесён из эталонных болванок 12/13/14 и б9 */\n/* ---------- общее ---------- */\n#hroot{position:absolute;inset:0;z-index:2;overflow:hidden;display:none}\nbody.hr #hroot{display:block}\n#hroot .fitwrap{position:relative;margin:0 auto}\n#hroot .fit{width:1312px;transform-origin:0 0}\n#hroot .screen{width:1280px;margin:0 auto;padding:6px 0 4px;position:relative}\n#hroot.nm{\n  --page:#0a0e1c; --ink:#e8edf6; --dim:#8fa3c8; --chipbg:#1c2438; --chipbd:#33405e;\n  --amber:#f5b301; --amber2:#ffc83d; --blue:#2563eb; --green:#2fae62; --hot:#f59e0b;\n  --cream:#f3ead6; --cream2:#f8f1df; --creambd:#d8c9a3; --creamtx:#5a5142; --creamsub:#94896e;\n  --steel:#47506a; --steeld:#232b3e; --steell:#c9d2e2; --mut:#d9d4c4; --mutbd:#b3ab94; --muttx:#7a7460;\n}\n#hroot.nm .fitwrap{position:relative;margin:0 auto}\n#hroot.nm .fit{width:1312px;transform-origin:0 0}\n#hroot.nm .screen{width:1280px;margin:0 auto;padding:8px 0 4px;position:relative}\n#hroot.nm /* ---------- ПК-КАДР ---------- */\n.pc{background:var(--page);padding:4px 16px 8px}\n#hroot.nm /* лист-чертёж */\n.sheetwrap{position:relative;padding:22px 30px}\n#hroot.nm .loop{position:absolute;inset:6px 12px;border:2px dashed #4a566e;border-radius:18px;pointer-events:none}\n#hroot.nm .ar{position:absolute;width:0;height:0;border-left:9px solid #6a7690;border-top:6px solid transparent;border-bottom:6px solid transparent}\n#hroot.nm .a1{top:-4px;left:560px}\n#hroot.nm .a2{bottom:-4px;left:560px;transform:rotate(180deg)}\n#hroot.nm .sheet{position:relative;background:var(--cream);border:2px solid var(--creambd);border-radius:10px;padding:14px 16px 12px;\n  background-image:linear-gradient(rgba(90,110,160,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(90,110,160,.10) 1px,transparent 1px);\n  background-size:26px 26px}\n#hroot.nm .shead{display:flex;justify-content:space-between;align-items:flex-start;padding:2px 4px 10px}\n#hroot.nm .shead b{color:var(--creamtx);font-size:15px;letter-spacing:.5px}\n#hroot.nm .shead b em{color:#b98a1e;font-style:normal}\n#hroot.nm .shead span{display:block;color:var(--creamsub);font-size:12.5px;margin-top:2px}\n#hroot.nm .zoom{background:#e9dfc6;border:1px solid var(--creambd);border-radius:12px;color:#6b6049;font-size:12.5px;padding:4px 12px;font-weight:bold}\n#hroot.nm .sbody{display:flex;gap:16px}\n#hroot.nm .badge{display:inline-flex;width:20px;height:20px;border-radius:50%;background:var(--amber);color:#fff;font-size:12.5px;font-weight:bold;align-items:center;justify-content:center;flex:none}\n#hroot.nm .card{position:relative;background:var(--cream2);border:2px solid #e2d3ac;border-radius:10px;padding:10px 12px}\n#hroot.nm .card.active{border-color:var(--amber);box-shadow:0 0 0 3px rgba(245,179,1,.25)}\n#hroot.nm .card.muted{background:var(--mut);border-color:var(--mutbd);color:var(--muttx)}\n#hroot.nm .card.muted .ctitle b{color:var(--muttx)}\n#hroot.nm .ctitle{display:flex;align-items:center;gap:8px;color:var(--creamtx);font-size:14px}\n#hroot.nm .ctitle b{letter-spacing:.5px}\n#hroot.nm .csub{color:var(--creamsub);font-size:12.5px;margin:3px 0 8px 28px}\n#hroot.nm .card.big{width:640px;flex:none}\n#hroot.nm .rcol{flex:1;display:flex;flex-direction:column;gap:12px}\n#hroot.nm .done{position:absolute;top:-11px;right:10px;background:var(--green);color:#fff;font-size:12.5px;font-weight:bold;padding:3px 10px;border-radius:10px;letter-spacing:.5px}\n#hroot.nm .okbanner{background:var(--green);color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:6px 10px;text-align:center;letter-spacing:.5px;margin-bottom:8px}\n#hroot.nm /* поле стадии */\n.frow{display:flex;gap:10px}\n#hroot.nm .field{position:relative;background:var(--cream2);border:1.5px dashed #cbb98d;border-radius:8px;overflow:hidden;flex:none;\n  background-image:linear-gradient(rgba(90,110,160,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(90,110,160,.10) 1px,transparent 1px);\n  background-size:34px 34px;touch-action:none}\n#hroot.nm .hint{position:absolute;color:#a3926a;font-size:12.5px;font-weight:bold;letter-spacing:.5px}\n#hroot.nm .minis{flex:1;display:flex;flex-direction:column;gap:8px}\n#hroot.nm .mini{background:rgba(255,255,255,.5);border:1px solid var(--creambd);border-radius:8px;padding:6px 8px;text-align:center}\n#hroot.nm .mini .mt{color:var(--creamtx);font-size:12.5px;font-weight:bold;letter-spacing:.3px;margin-top:3px}\n#hroot.nm .mini .ms{color:var(--creamsub);font-size:12.5px;margin-top:1px}\n#hroot.nm .mesh-ok{position:absolute;width:9px;height:9px;border-radius:50%;background:var(--green);border:1.5px solid #fff}\n#hroot.nm /* вал */\n.shaft{position:absolute}\n#hroot.nm .motor{position:relative;width:64px;height:40px;background:linear-gradient(#5a657f,#3c455c);border:2px solid var(--steeld);border-radius:6px}\n#hroot.nm .motor:before{content:\"\";position:absolute;left:7px;top:7px;right:7px;height:3px;background:#2a3348;box-shadow:0 6px 0 #2a3348,0 12px 0 #2a3348;border-radius:2px}\n#hroot.nm .mlab{position:absolute;top:-38px;left:-14px;background:var(--amber);color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:2px 8px;white-space:nowrap}\n#hroot.nm .rlab{position:absolute;top:-44px;left:-6px;background:#e9dfc6;border:1px solid #b9a97f;color:#5a5142;font-size:12.5px;font-weight:bold;border-radius:8px;padding:2px 8px;white-space:nowrap}\n#hroot.nm .rlab.g{background:var(--green);border-color:var(--green);color:#fff}\n#hroot.nm .axle{position:absolute;background:radial-gradient(circle at 35% 35%,#5c6883,#39445c 70%);border:3px solid var(--steeld);border-radius:50%}\n#hroot.nm .axle:after{content:\"\";position:absolute;inset:30%;background:var(--steell);border-radius:50%;opacity:.85}\n#hroot.nm .stand{position:absolute;width:44px;height:10px;background:#39445c;border:2px solid var(--steeld);border-radius:3px}\n#hroot.nm .spin{position:absolute;border:2px dashed rgba(245,179,1,.75);border-radius:50%;pointer-events:none}\n#hroot.nm .spin.g{border-color:rgba(47,174,98,.8)}\n#hroot.nm /* труба */\n.seg{position:absolute;background:linear-gradient(#6a7690,#47506a);border:2px solid var(--steeld);border-radius:5px}\n#hroot.nm .seg:before, #hroot.nm .seg:after{content:\"\";position:absolute;top:1px;bottom:1px;width:6px;background:#39445c;border-radius:2px}\n#hroot.nm .seg:before{left:-2px}\n#hroot.nm .seg:after{right:-2px}\n#hroot.nm .seg.v:before{left:1px;right:1px;top:-2px;bottom:auto;width:auto;height:6px}\n#hroot.nm .seg.v:after{left:1px;right:1px;top:auto;bottom:-2px;width:auto;height:6px}\n#hroot.nm .seg.hot{background:linear-gradient(#ffc83d,#f59e0b);border-color:#b45309;box-shadow:0 0 10px rgba(245,158,11,.6)}\n#hroot.nm .ghost{position:absolute;border:2.5px dashed #b3ab94;border-radius:6px;pointer-events:none}\n#hroot.nm .aggr{position:absolute;background:linear-gradient(#5a657f,#3c455c);border:2px solid var(--steeld);border-radius:6px;color:#c9d2e2;font-size:12.5px;font-weight:bold;display:flex;align-items:center;justify-content:center;letter-spacing:.5px}\n#hroot.nm .tank{position:absolute;background:linear-gradient(#5a657f,#3c455c);border:2px solid var(--steeld);border-radius:8px;color:#c9d2e2;font-size:12.5px;font-weight:bold;display:flex;align-items:center;justify-content:center;letter-spacing:.5px}\n#hroot.nm .stub{position:absolute;width:10px;height:16px;background:var(--amber);border:2px solid #b45309;border-bottom:none;border-radius:3px 3px 0 0}\n#hroot.nm .fromlab{position:absolute;background:var(--amber);color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:2px 7px;white-space:nowrap}\n#hroot.nm /* препятствия */\n.cblock{position:absolute;background:repeating-linear-gradient(45deg,#5a657f 0 8px,#3c455c 8px 16px);border:2px solid var(--steeld);border-radius:6px;\n  display:flex;align-items:center;justify-content:center;color:#c9d2e2;font-size:12.5px;font-weight:bold;letter-spacing:.4px;text-align:center;pointer-events:none}\n#hroot.nm /* карусель-циферблат */\n.dialcard{background:none;border:none;padding:6px 0 0}\n#hroot.nm .dial{position:relative;width:190px;height:190px;margin:0 auto;background:var(--cream2);border:2px solid #e2d3ac;border-radius:50%}\n#hroot.nm .lamp{position:absolute;width:12px;height:12px;border-radius:50%;background:#cfc7ae;border:1.5px solid #a99f83}\n#hroot.nm .lamp.on{background:var(--amber);border-color:#c9920a;box-shadow:0 0 8px rgba(245,179,1,.8)}\n#hroot.nm .lamp.lt{top:12px;left:89px}\n#hroot.nm .lamp.ll{top:118px;left:26px}\n#hroot.nm .lamp.lr{top:118px;right:26px}\n#hroot.nm .dl{position:absolute;font-size:12.5px;font-weight:bold;color:#6b6049;letter-spacing:.5px}\n#hroot.nm .dl.t{top:30px;left:0;right:0;text-align:center}\n#hroot.nm .dl.l{bottom:44px;left:26px}\n#hroot.nm .dl.r{bottom:44px;right:22px}\n#hroot.nm .dl.on{color:#b98a1e}\n#hroot.nm .dcenter{position:absolute;top:76px;left:76px}\n#hroot.nm .needle{position:absolute;left:93px;top:24px;width:4px;height:46px;background:var(--amber);border-radius:2px;transform-origin:2px 72px;transition:transform .45s}\n#hroot.nm .dcap{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:#b98a1e;font-size:12.5px;font-weight:bold;letter-spacing:1px}\n#hroot.nm .dstat{text-align:center;color:var(--creamsub);font-size:12.5px;margin-top:6px}\n#hroot.nm /* замок и превью */\n.lock{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(217,212,196,.55);border-radius:8px}\n#hroot.nm .lock span{background:var(--cream2);border:1.5px solid #b9a97f;color:#5a5142;font-size:12.5px;font-weight:bold;padding:6px 12px;border-radius:10px;box-shadow:0 2px 6px rgba(0,0,0,.15)}\n#hroot.nm .pusk{display:inline-block;background:#8b93a5;color:#e5e9f0;border:none;border-radius:12px;font-size:13px;font-weight:bold;padding:9px 22px;letter-spacing:1px}\n#hroot.nm .pusk.on{background:var(--green);color:#fff;box-shadow:0 0 12px rgba(47,174,98,.5);cursor:pointer}\n#hroot.nm .after{color:var(--creamsub);font-size:12.5px;font-weight:bold;letter-spacing:.4px;margin-top:6px;text-align:center}\n#hroot.nm .conv{position:relative;height:36px;margin:8px 4px 4px;background:linear-gradient(#c9c2ad,#b3ab94);border:2px solid #8d866f;border-radius:8px;overflow:hidden}\n#hroot.nm .conv:before{content:\"\";position:absolute;left:6px;right:6px;top:14px;height:6px;border-radius:4px;background:repeating-linear-gradient(90deg,#8d866f 0 6px,#b3ab94 6px 14px)}\n#hroot.nm .cbox{position:absolute;top:2px;width:22px;height:16px;background:#5a657f;border:1.5px solid var(--steeld);border-radius:3px}\n#hroot.nm .conv.hot{background:linear-gradient(#ffc83d,#f59e0b);border-color:#b45309;box-shadow:0 0 12px rgba(245,158,11,.55)}\n#hroot.nm .conv.hot:before{background:repeating-linear-gradient(90deg,#b45309 0 6px,#e8930c 6px 14px)}\n#hroot.nm .conv.hot .cbox{animation:cmvN 2.4s linear infinite}\n#hroot.nm .stars{text-align:center;font-size:26px;letter-spacing:6px;color:var(--amber);text-shadow:0 0 10px rgba(245,179,1,.6);margin:2px 0 4px}\n#hroot.nm /* полка */\n.shelf{display:flex;align-items:center;gap:12px;background:#efe5cc;border:1.5px dashed #b9a97f;border-radius:10px;padding:8px 14px;margin-top:12px;min-height:64px}\n#hroot.nm .sdone{border:1.5px solid #b9a97f;border-radius:8px;color:#6b6049;font-size:12.5px;font-weight:bold;padding:5px 8px;text-align:center;line-height:1.4;letter-spacing:.3px}\n#hroot.nm .schip{background:var(--cream2);border:1.5px solid #b9a97f;border-radius:12px;color:#5a5142;font-size:12.5px;font-weight:bold;padding:5px 12px}\n#hroot.nm .schip.ok{border-color:#2fae62;color:#2fae62}\n#hroot.nm .shint{margin-left:auto;color:var(--creamsub);font-size:12.5px;letter-spacing:.4px;text-align:right;line-height:1.5;padding-right:230px}\n#hroot.nm .gsrc{display:inline-block;cursor:grab;touch-action:none}\n#hroot.nm .gsrc:active{cursor:grabbing}\n#hroot.nm .stamp{position:absolute;right:26px;bottom:20px;color:#8b93a5;border:2px solid #8b93a5;border-radius:6px;font-size:12.5px;font-weight:bold;letter-spacing:1px;padding:5px 12px;transform:rotate(-5deg);background:rgba(243,234,214,.7);pointer-events:none}\n#hroot.nm .stamp.win{border-color:var(--green);color:var(--green)}\n#hroot.nm /* нижние чипы и уровни */\n.chips{display:flex;gap:8px;padding:10px 2px 2px;align-items:center}\n#hroot.nm .lchip{background:#141b30;border:1px solid var(--chipbd);color:#aebadb;font-size:12.5px;padding:5px 12px;border-radius:14px}\n#hroot.nm .lchip.red{border-color:#e25822;color:#ff9a70}\n#hroot.nm .rchip{margin-left:auto;background:#141b30;border:1px solid var(--chipbd);color:#aebadb;font-size:12.5px;padding:5px 12px;border-radius:14px}\n#hroot.nm .lvbar{display:flex;gap:8px;padding:8px 2px 0;align-items:center}\n#hroot.nm .lvlab{color:#7f8db0;font-size:12.5px;font-weight:bold;letter-spacing:1px}\n#hroot.nm .lvbtn{background:#141b30;border:1px solid var(--chipbd);color:#aebadb;font-size:12.5px;font-weight:bold;padding:6px 14px;border-radius:14px;cursor:pointer;letter-spacing:.5px}\n#hroot.nm .lvbtn.on{background:var(--blue);border-color:var(--blue);color:#fff}\n#hroot.nm .lvbtn.act{background:#332a0d;border-color:var(--amber);color:var(--amber2)}\n#hroot.nm .lvinfo{margin-left:auto;color:#5f6c8f;font-size:12.5px;letter-spacing:1px;font-weight:bold}\n#hroot.nm /* ---------- болванка-12: движение ---------- */\n.gwrap{display:block;width:100%;height:100%}\n#hroot.nm .gspin{animation:rotcw var(--T,2.6s) linear infinite}\n#hroot.nm .gspinc{animation:rotccw var(--T,2.6s) linear infinite}\n#hroot.nm .gspan{position:absolute;cursor:grab;touch-action:none}\n#hroot.nm .gspan:active{cursor:grabbing}\n#hroot.nm .zlab{position:absolute;color:#8a8f9e;font-size:12.5px;font-weight:bold;pointer-events:none}\n#hroot.nm .gdrag{position:fixed;z-index:99998;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}\n#hroot.nm .gearghost{position:absolute;opacity:.55;z-index:4;pointer-events:none}\n#hroot.nm .gearghost.bad{opacity:.3;filter:grayscale(1)}\n#hroot.nm .meshdot{position:absolute;width:10px;height:10px;border-radius:50%;background:var(--green);border:2px solid #fff;z-index:6;pointer-events:none}\n#hroot.nm .fhint{position:absolute;left:50%;top:8px;transform:translateX(-50%);color:#e25822;font-size:12.5px;font-weight:bold;letter-spacing:.5px;pointer-events:none;z-index:9;background:rgba(248,241,223,.9);border:1.5px solid #e25822;border-radius:10px;padding:3px 10px;white-space:nowrap}\n#hroot.nm .fhint.ok{color:var(--green);border-color:var(--green)}\n#hroot.nm .banner{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:#b71c1c;color:#fff;font-weight:bold;font-size:15px;letter-spacing:1px;padding:14px 26px;border-radius:12px;z-index:60;box-shadow:0 10px 30px rgba(0,0,0,.5);text-align:center;line-height:1.6}\n#hroot.nm .banner.win{background:var(--green)}\n#hroot.nm .banner small{display:block;font-size:12.5px;font-weight:bold;opacity:.85;letter-spacing:.5px}\n#hroot.nm .sel{filter:drop-shadow(0 0 12px rgba(245,179,1,.85))}\n@keyframes cmvN{from{transform:translateX(0)}to{transform:translateX(540px)}}\n@keyframes rotcw{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}\n@keyframes rotccw{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}\n#hroot.ni{\n  --page:#0a0e1c; --ink:#e8edf6; --dim:#8fa3c8; --chipbg:#1c2438; --chipbd:#33405e;\n  --amber:#f5b301; --amber2:#ffc83d; --blue:#2563eb; --green:#2fae62; --hot:#f59e0b;\n  --cream:#f3ead6; --cream2:#f8f1df; --creambd:#d8c9a3; --creamtx:#5a5142; --creamsub:#94896e;\n  --steel:#47506a; --steeld:#232b3e; --steell:#c9d2e2; --mut:#d9d4c4; --mutbd:#b3ab94; --muttx:#7a7460;\n}\n\n#hroot.ni{\n  --page:#0a0e1c; --ink:#e8edf6; --dim:#8fa3c8; --chipbg:#1c2438; --chipbd:#33405e;\n  --amber:#f5b301; --amber2:#ffc83d; --blue:#2563eb; --green:#2fae62; --hot:#f59e0b;\n  --cream:#f3ead6; --cream2:#f8f1df; --creambd:#d8c9a3; --creamtx:#5a5142; --creamsub:#94896e;\n  --steel:#47506a; --steeld:#232b3e; --steell:#c9d2e2; --mut:#d9d4c4; --mutbd:#b3ab94; --muttx:#7a7460;\n}\n#hroot.ni .fitwrap{position:relative;margin:0 auto}\n#hroot.ni .fit{width:1312px;transform-origin:0 0}\n#hroot.ni .screen{width:1280px;margin:0 auto;padding:8px 0 4px;position:relative}\n#hroot.ni /* ---------- ПК-КАДР ---------- */\n.pc{background:var(--page);padding:4px 16px 8px}\n#hroot.ni /* лист-чертёж */\n.sheetwrap{position:relative;padding:22px 30px}\n#hroot.ni .loop{position:absolute;inset:6px 12px;border:2px dashed #4a566e;border-radius:18px;pointer-events:none}\n#hroot.ni .ar{position:absolute;width:0;height:0;border-left:9px solid #6a7690;border-top:6px solid transparent;border-bottom:6px solid transparent}\n#hroot.ni .a1{top:-4px;left:560px}\n#hroot.ni .a2{bottom:-4px;left:560px;transform:rotate(180deg)}\n#hroot.ni .sheet{position:relative;background:var(--cream);border:2px solid var(--creambd);border-radius:10px;padding:14px 16px 12px;\n  background-image:linear-gradient(rgba(90,110,160,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(90,110,160,.10) 1px,transparent 1px);\n  background-size:26px 26px}\n#hroot.ni .shead{display:flex;justify-content:space-between;align-items:flex-start;padding:2px 4px 10px}\n#hroot.ni .shead b{color:var(--creamtx);font-size:15px;letter-spacing:.5px}\n#hroot.ni .shead b em{color:#b98a1e;font-style:normal}\n#hroot.ni .shead span{display:block;color:var(--creamsub);font-size:12.5px;margin-top:2px}\n#hroot.ni .zoom{background:#e9dfc6;border:1px solid var(--creambd);border-radius:12px;color:#6b6049;font-size:12.5px;padding:4px 12px;font-weight:bold}\n#hroot.ni .sbody{display:flex;gap:16px}\n#hroot.ni .badge{display:inline-flex;width:20px;height:20px;border-radius:50%;background:var(--amber);color:#fff;font-size:12.5px;font-weight:bold;align-items:center;justify-content:center;flex:none}\n#hroot.ni .card{position:relative;background:var(--cream2);border:2px solid #e2d3ac;border-radius:10px;padding:10px 12px}\n#hroot.ni .card.active{border-color:var(--amber);box-shadow:0 0 0 3px rgba(245,179,1,.25)}\n#hroot.ni .card.muted{background:var(--mut);border-color:var(--mutbd);color:var(--muttx)}\n#hroot.ni .card.muted .ctitle b{color:var(--muttx)}\n#hroot.ni .ctitle{display:flex;align-items:center;gap:8px;color:var(--creamtx);font-size:14px}\n#hroot.ni .ctitle b{letter-spacing:.5px}\n#hroot.ni .csub{color:var(--creamsub);font-size:12.5px;margin:3px 0 8px 28px}\n#hroot.ni .card.big{width:640px;flex:none}\n#hroot.ni .rcol{flex:1;display:flex;flex-direction:column;gap:12px}\n#hroot.ni .done{position:absolute;top:-11px;right:10px;background:var(--green);color:#fff;font-size:12.5px;font-weight:bold;padding:3px 10px;border-radius:10px;letter-spacing:.5px}\n#hroot.ni .okbanner{background:var(--green);color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:6px 10px;text-align:center;letter-spacing:.5px;margin-bottom:8px}\n#hroot.ni /* поле стадии */\n.frow{display:flex;gap:10px}\n#hroot.ni .field{position:relative;background:var(--cream2);border:1.5px dashed #cbb98d;border-radius:8px;overflow:hidden;flex:none;\n  background-image:linear-gradient(rgba(90,110,160,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(90,110,160,.10) 1px,transparent 1px);\n  background-size:34px 34px;touch-action:none}\n#hroot.ni .hint{position:absolute;color:#a3926a;font-size:12.5px;font-weight:bold;letter-spacing:.5px}\n#hroot.ni .minis{flex:1;display:flex;flex-direction:column;gap:8px}\n#hroot.ni .mini{background:rgba(255,255,255,.5);border:1px solid var(--creambd);border-radius:8px;padding:6px 8px;text-align:center}\n#hroot.ni .mini .mt{color:var(--creamtx);font-size:12.5px;font-weight:bold;letter-spacing:.3px;margin-top:3px}\n#hroot.ni .mini .ms{color:var(--creamsub);font-size:12.5px;margin-top:1px}\n#hroot.ni .mesh-ok{position:absolute;width:9px;height:9px;border-radius:50%;background:var(--green);border:1.5px solid #fff}\n#hroot.ni /* вал */\n.shaft{position:absolute}\n#hroot.ni .motor{position:relative;width:64px;height:40px;background:linear-gradient(#5a657f,#3c455c);border:2px solid var(--steeld);border-radius:6px}\n#hroot.ni .motor:before{content:\"\";position:absolute;left:7px;top:7px;right:7px;height:3px;background:#2a3348;box-shadow:0 6px 0 #2a3348,0 12px 0 #2a3348;border-radius:2px}\n#hroot.ni .mlab{position:absolute;top:-38px;left:-14px;background:var(--amber);color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:2px 8px;white-space:nowrap}\n#hroot.ni .rlab{position:absolute;top:-44px;left:-6px;background:#e9dfc6;border:1px solid #b9a97f;color:#5a5142;font-size:12.5px;font-weight:bold;border-radius:8px;padding:2px 8px;white-space:nowrap}\n#hroot.ni .rlab.g{background:var(--green);border-color:var(--green);color:#fff}\n#hroot.ni .axle{position:absolute;background:radial-gradient(circle at 35% 35%,#5c6883,#39445c 70%);border:3px solid var(--steeld);border-radius:50%}\n#hroot.ni .axle:after{content:\"\";position:absolute;inset:30%;background:var(--steell);border-radius:50%;opacity:.85}\n#hroot.ni .stand{position:absolute;width:44px;height:10px;background:#39445c;border:2px solid var(--steeld);border-radius:3px}\n#hroot.ni .spin{position:absolute;border:2px dashed rgba(245,179,1,.75);border-radius:50%;pointer-events:none}\n#hroot.ni .spin.g{border-color:rgba(47,174,98,.8)}\n#hroot.ni /* труба */\n.seg{position:absolute;background:linear-gradient(#6a7690,#47506a);border:2px solid var(--steeld);border-radius:5px}\n#hroot.ni .seg:before, #hroot.ni .seg:after{content:\"\";position:absolute;top:1px;bottom:1px;width:6px;background:#39445c;border-radius:2px}\n#hroot.ni .seg:before{left:-2px}\n#hroot.ni .seg:after{right:-2px}\n#hroot.ni .seg.v:before{left:1px;right:1px;top:-2px;bottom:auto;width:auto;height:6px}\n#hroot.ni .seg.v:after{left:1px;right:1px;top:auto;bottom:-2px;width:auto;height:6px}\n#hroot.ni .seg.hot{background:linear-gradient(#ffc83d,#f59e0b);border-color:#b45309;box-shadow:0 0 10px rgba(245,158,11,.6)}\n#hroot.ni .ghost{position:absolute;border:2.5px dashed #b3ab94;border-radius:6px;pointer-events:none}\n#hroot.ni .aggr{position:absolute;background:linear-gradient(#5a657f,#3c455c);border:2px solid var(--steeld);border-radius:6px;color:#c9d2e2;font-size:12.5px;font-weight:bold;display:flex;align-items:center;justify-content:center;letter-spacing:.5px}\n#hroot.ni .tank{position:absolute;background:linear-gradient(#5a657f,#3c455c);border:2px solid var(--steeld);border-radius:8px;color:#c9d2e2;font-size:12.5px;font-weight:bold;display:flex;align-items:center;justify-content:center;letter-spacing:.5px}\n#hroot.ni .stub{position:absolute;width:10px;height:16px;background:var(--amber);border:2px solid #b45309;border-bottom:none;border-radius:3px 3px 0 0}\n#hroot.ni .fromlab{position:absolute;background:var(--amber);color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:2px 7px;white-space:nowrap}\n#hroot.ni /* препятствия */\n.cblock{position:absolute;background:repeating-linear-gradient(45deg,#5a657f 0 8px,#3c455c 8px 16px);border:2px solid var(--steeld);border-radius:6px;\n  display:flex;align-items:center;justify-content:center;color:#c9d2e2;font-size:12.5px;font-weight:bold;letter-spacing:.4px;text-align:center;pointer-events:none}\n#hroot.ni /* карусель-циферблат */\n.dialcard{background:none;border:none;padding:6px 0 0}\n#hroot.ni .dial{position:relative;width:190px;height:190px;margin:0 auto;background:var(--cream2);border:2px solid #e2d3ac;border-radius:50%}\n#hroot.ni .lamp{position:absolute;width:12px;height:12px;border-radius:50%;background:#cfc7ae;border:1.5px solid #a99f83}\n#hroot.ni .lamp.on{background:var(--amber);border-color:#c9920a;box-shadow:0 0 8px rgba(245,179,1,.8)}\n#hroot.ni /* карусель инженера: четыре лампы — ЦЕПЬ / ТРУБА / ПУСК / АВАРИЯ */\n.lamp.lt{top:12px;left:89px}\n#hroot.ni .lamp.rm{top:89px;right:12px}\n#hroot.ni .lamp.lb{top:164px;left:89px}\n#hroot.ni .lamp.lm{top:89px;left:12px}\n#hroot.ni .lamp.al{background:#e34a3f;border-color:#a32418;box-shadow:0 0 12px rgba(227,74,63,.95)}\n#hroot.ni .lamp.ok{background:var(--green);border-color:#1e8c4e;box-shadow:0 0 10px rgba(47,174,98,.85)}\n#hroot.ni .dl{position:absolute;font-size:12.5px;font-weight:bold;color:#6b6049;letter-spacing:.5px}\n#hroot.ni .dl.t{top:30px;left:0;right:0;text-align:center}\n#hroot.ni .dl.rm{top:64px;right:22px}\n#hroot.ni .dl.lm{top:64px;left:22px}\n#hroot.ni .dl.b{bottom:32px;left:0;right:0;text-align:center}\n#hroot.ni .dl.on{color:#b98a1e}\n#hroot.ni .dl.al{color:#c62828}\n#hroot.ni .dl.ok{color:#2fae62}\n#hroot.ni .dcenter{position:absolute;top:76px;left:76px}\n#hroot.ni .needle{position:absolute;left:93px;top:24px;width:4px;height:46px;background:var(--amber);border-radius:2px;transform-origin:2px 72px;transition:transform .45s}\n#hroot.ni .dcap{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:#b98a1e;font-size:12.5px;font-weight:bold;letter-spacing:1px}\n#hroot.ni .dstat{text-align:center;color:var(--creamsub);font-size:12.5px;margin-top:6px}\n#hroot.ni /* болванка-13: аварийный вызов */\n.albanner{background:#e34a3f;color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:6px 10px;text-align:center;letter-spacing:.5px;margin-bottom:8px;box-shadow:0 0 14px rgba(227,74,63,.55)}\n#hroot.ni .albanner.ok{background:var(--green);box-shadow:0 0 14px rgba(47,174,98,.5)}\n#hroot.ni .gapmark{position:absolute;border:3px dashed var(--amber);border-radius:50%;box-shadow:0 0 12px rgba(245,179,1,.65);pointer-events:none}\n#hroot.ni .xtag{position:absolute;top:-9px;left:-8px;background:#e34a3f;color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:1px 6px;z-index:3;pointer-events:none}\n#hroot.ni .mlab.dim{background:#8b93a5;border-color:#5f6c8f}\n#hroot.ni .rlab.red{border-color:#e34a3f;color:#c62828}\n#hroot.ni /* замок и превью */\n.lock{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(217,212,196,.55);border-radius:8px}\n#hroot.ni .lock span{background:var(--cream2);border:1.5px solid #b9a97f;color:#5a5142;font-size:12.5px;font-weight:bold;padding:6px 12px;border-radius:10px;box-shadow:0 2px 6px rgba(0,0,0,.15)}\n#hroot.ni .pusk{display:inline-block;background:#8b93a5;color:#e5e9f0;border:none;border-radius:12px;font-size:13px;font-weight:bold;padding:9px 22px;letter-spacing:1px}\n#hroot.ni .pusk.on{background:var(--green);color:#fff;box-shadow:0 0 12px rgba(47,174,98,.5);cursor:pointer}\n#hroot.ni .after{color:var(--creamsub);font-size:12.5px;font-weight:bold;letter-spacing:.4px;margin-top:6px;text-align:center}\n#hroot.ni .conv{position:relative;height:36px;margin:8px 4px 4px;background:linear-gradient(#c9c2ad,#b3ab94);border:2px solid #8d866f;border-radius:8px;overflow:hidden}\n#hroot.ni .conv:before{content:\"\";position:absolute;left:6px;right:6px;top:14px;height:6px;border-radius:4px;background:repeating-linear-gradient(90deg,#8d866f 0 6px,#b3ab94 6px 14px)}\n#hroot.ni .cbox{position:absolute;top:2px;width:22px;height:16px;background:#5a657f;border:1.5px solid var(--steeld);border-radius:3px}\n#hroot.ni .conv.hot{background:linear-gradient(#ffc83d,#f59e0b);border-color:#b45309;box-shadow:0 0 12px rgba(245,158,11,.55)}\n#hroot.ni .conv.hot:before{background:repeating-linear-gradient(90deg,#b45309 0 6px,#e8930c 6px 14px)}\n#hroot.ni .conv.hot .cbox{animation:cmvN2 2.4s linear infinite}\n#hroot.ni .stars{text-align:center;font-size:26px;letter-spacing:6px;color:var(--amber);text-shadow:0 0 10px rgba(245,179,1,.6);margin:2px 0 4px}\n#hroot.ni /* полка */\n.shelf{display:flex;align-items:center;gap:12px;background:#efe5cc;border:1.5px dashed #b9a97f;border-radius:10px;padding:8px 14px;margin-top:12px;min-height:64px}\n#hroot.ni .sdone{border:1.5px solid #b9a97f;border-radius:8px;color:#6b6049;font-size:12.5px;font-weight:bold;padding:5px 8px;text-align:center;line-height:1.4;letter-spacing:.3px}\n#hroot.ni .schip{background:var(--cream2);border:1.5px solid #b9a97f;border-radius:12px;color:#5a5142;font-size:12.5px;font-weight:bold;padding:5px 12px}\n#hroot.ni .schip.ok{border-color:#2fae62;color:#2fae62}\n#hroot.ni .shint{margin-left:auto;color:var(--creamsub);font-size:12.5px;letter-spacing:.4px;text-align:right;line-height:1.5;padding-right:230px}\n#hroot.ni .gsrc{display:inline-block;cursor:grab;touch-action:none}\n#hroot.ni .gsrc:active{cursor:grabbing}\n#hroot.ni .stamp{position:absolute;right:26px;bottom:20px;color:#8b93a5;border:2px solid #8b93a5;border-radius:6px;font-size:12.5px;font-weight:bold;letter-spacing:1px;padding:5px 12px;transform:rotate(-5deg);background:rgba(243,234,214,.7);pointer-events:none}\n#hroot.ni .stamp.win{border-color:var(--green);color:var(--green)}\n#hroot.ni /* нижние чипы и уровни */\n.chips{display:flex;gap:8px;padding:10px 2px 2px;align-items:center}\n#hroot.ni .lchip{background:#141b30;border:1px solid var(--chipbd);color:#aebadb;font-size:12.5px;padding:5px 12px;border-radius:14px}\n#hroot.ni .lchip.red{border-color:#e25822;color:#ff9a70}\n#hroot.ni .rchip{margin-left:auto;background:#141b30;border:1px solid var(--chipbd);color:#aebadb;font-size:12.5px;padding:5px 12px;border-radius:14px}\n#hroot.ni .lvbar{display:flex;gap:8px;padding:8px 2px 0;align-items:center}\n#hroot.ni .lvlab{color:#7f8db0;font-size:12.5px;font-weight:bold;letter-spacing:1px}\n#hroot.ni .lvbtn{background:#141b30;border:1px solid var(--chipbd);color:#aebadb;font-size:12.5px;font-weight:bold;padding:6px 14px;border-radius:14px;cursor:pointer;letter-spacing:.5px}\n#hroot.ni .lvbtn.on{background:var(--blue);border-color:var(--blue);color:#fff}\n#hroot.ni .lvbtn.act{background:#332a0d;border-color:var(--amber);color:var(--amber2)}\n#hroot.ni .lvinfo{margin-left:auto;color:#5f6c8f;font-size:12.5px;letter-spacing:1px;font-weight:bold}\n#hroot.ni /* ---------- болванка-12: движение ---------- */\n.gwrap{display:block;width:100%;height:100%}\n#hroot.ni .gspin{animation:rotcw var(--T,2.6s) linear infinite}\n#hroot.ni .gspinc{animation:rotccw var(--T,2.6s) linear infinite}\n#hroot.ni .gspan{position:absolute;cursor:grab;touch-action:none}\n#hroot.ni .gspan:active{cursor:grabbing}\n#hroot.ni .zlab{position:absolute;color:#8a8f9e;font-size:12.5px;font-weight:bold;pointer-events:none}\n#hroot.ni .gdrag{position:fixed;z-index:99998;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}\n#hroot.ni .gearghost{position:absolute;opacity:.55;z-index:4;pointer-events:none}\n#hroot.ni .gearghost.bad{opacity:.3;filter:grayscale(1)}\n#hroot.ni .meshdot{position:absolute;width:10px;height:10px;border-radius:50%;background:var(--green);border:2px solid #fff;z-index:6;pointer-events:none}\n#hroot.ni .fhint{position:absolute;left:50%;top:8px;transform:translateX(-50%);color:#e25822;font-size:12.5px;font-weight:bold;letter-spacing:.5px;pointer-events:none;z-index:9;background:rgba(248,241,223,.9);border:1.5px solid #e25822;border-radius:10px;padding:3px 10px;white-space:nowrap}\n#hroot.ni .fhint.ok{color:var(--green);border-color:var(--green)}\n#hroot.ni .banner{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:#b71c1c;color:#fff;font-weight:bold;font-size:15px;letter-spacing:1px;padding:14px 26px;border-radius:12px;z-index:60;box-shadow:0 10px 30px rgba(0,0,0,.5);text-align:center;line-height:1.6}\n#hroot.ni .banner.win{background:var(--green)}\n#hroot.ni .banner small{display:block;font-size:12.5px;font-weight:bold;opacity:.85;letter-spacing:.5px}\n#hroot.ni .sel{filter:drop-shadow(0 0 12px rgba(245,179,1,.85))}\n@keyframes cmvN2{from{transform:translateX(0)}to{transform:translateX(540px)}}\n@keyframes rotcw{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}\n@keyframes rotccw{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}\n#hroot.di{\n  --page:#f5ecd9; --ink:#2a2016; --dim:#8a7a5e;\n  --amber:#b8860b; --amber2:#e8a90c; --green:#2fae62; --red:#e34a3f;\n  --cream:#f3e6c8; --cream2:#faf3e2; --creambd:#d8c9a3; --creamtx:#5a5142; --creamsub:#94896e;\n  --cardbd:#e2d3ac; --mut:#e6dcc4; --mutbd:#c9bd9d; --muttx:#8a8065;\n}\n\n#hroot.di{\n  --page:#f5ecd9; --ink:#2a2016; --dim:#8a7a5e;\n  --amber:#b8860b; --amber2:#e8a90c; --green:#2fae62; --red:#e34a3f;\n  --cream:#f3e6c8; --cream2:#faf3e2; --creambd:#d8c9a3; --creamtx:#5a5142; --creamsub:#94896e;\n  --cardbd:#e2d3ac; --mut:#e6dcc4; --mutbd:#c9bd9d; --muttx:#8a8065;\n}\n#hroot.di .fitwrap{position:relative;margin:0 auto}\n#hroot.di .fit{width:1312px;transform-origin:0 0}\n#hroot.di .screen{width:1280px;margin:0 auto;padding:8px 0 4px;position:relative}\n#hroot.di /* ---------- ПК-КАДР (день) ---------- */\n.pc{background:var(--page);border:1px solid #6a5f42;border-radius:6px;padding:0 16px 10px;overflow:hidden}\n#hroot.di /* лист-чертёж */\n.sheetwrap{position:relative;padding:22px 28px}\n#hroot.di .loop{position:absolute;inset:6px 12px;border:2px dashed #a89264;border-radius:18px;pointer-events:none}\n#hroot.di .ar{position:absolute;width:0;height:0;border-left:9px solid #a89264;border-top:6px solid transparent;border-bottom:6px solid transparent}\n#hroot.di .a1{top:-4px;left:560px}\n#hroot.di .a2{bottom:-4px;left:560px;transform:rotate(180deg)}\n#hroot.di .sheet{position:relative;background:linear-gradient(#f6ead0,#ecd9ae);border:2px solid #cbb78a;border-radius:10px;padding:14px 16px 12px;\n  background-image:linear-gradient(rgba(110,132,168,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(110,132,168,.13) 1px,transparent 1px),linear-gradient(#f6ead0,#ecd9ae);\n  background-size:26px 26px,26px 26px,100% 100%}\n#hroot.di .shead{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;padding:2px 4px 10px}\n#hroot.di .shead>div:first-child{flex:1}\n#hroot.di .shead b{color:#4a3d24;font-size:14px;letter-spacing:.5px}\n#hroot.di .shead b span{display:inline;color:#4a3d24;font-size:14px;margin:0}\n#hroot.di .shead b span em{color:#b8860b}\n#hroot.di #sh-sub{display:block;color:#94896e;font-size:12.5px;margin-top:2px}\n#hroot.di .shead b em{color:#b8860b;font-style:normal}\n#hroot.di .shead span{display:block;color:#94896e;font-size:12.5px;margin-top:2px}\n#hroot.di .shead b span{display:inline;color:#4a3d24;font-size:14px;margin:0}\n#hroot.di .sright{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex:none}\n#hroot.di .sbody{display:flex;gap:16px}\n#hroot.di .badge{display:inline-flex;width:20px;height:20px;border-radius:50%;background:#b8860b;color:#fff;font-size:12.5px;font-weight:bold;align-items:center;justify-content:center;flex:none}\n#hroot.di .card{position:relative;background:var(--cream2);border:2px solid var(--cardbd);border-radius:10px;padding:10px 12px}\n#hroot.di .card.active{border-color:#b8860b;box-shadow:0 0 0 3px rgba(184,134,11,.22)}\n#hroot.di .card.redb{border-color:#e34a3f;box-shadow:0 0 0 3px rgba(227,74,63,.22)}\n#hroot.di .card.muted{background:var(--mut);border-color:var(--mutbd);color:var(--muttx)}\n#hroot.di .card.muted .ctitle b{color:var(--muttx)}\n#hroot.di .card.doneb{border-color:#9fd6b4}\n#hroot.di .ctitle{display:flex;align-items:center;gap:8px;color:#4a3d24;font-size:14px}\n#hroot.di .ctitle b{letter-spacing:.5px}\n#hroot.di .csub{color:#94896e;font-size:12.5px;margin:3px 0 8px 28px;line-height:1.5}\n#hroot.di .card.big{width:704px;flex:none}\n#hroot.di .rcol{flex:1;display:flex;flex-direction:column;gap:12px}\n#hroot.di .donechip{position:absolute;top:-11px;right:10px;background:var(--green);color:#fff;font-size:12.5px;font-weight:bold;padding:3px 10px;border-radius:10px;letter-spacing:.5px;display:none}\n#hroot.di .okbanner{background:var(--green);color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:6px 10px;text-align:center;letter-spacing:.5px;margin-bottom:8px}\n#hroot.di /* чипы стадий */\n.stagechips{display:flex;gap:8px}\n#hroot.di .stch{position:relative;display:flex;flex-direction:column;align-items:center;background:#fffaf0;border:1.5px solid #b8a888;border-radius:10px;color:#6b5d3f;font-size:12.5px;font-weight:bold;padding:5px 12px 4px;line-height:1.2;min-width:104px}\n#hroot.di .stch .sb{display:inline-flex;width:16px;height:16px;border-radius:50%;background:#cbb98d;color:#fff;font-size:12.5px;align-items:center;justify-content:center;margin-bottom:2px}\n#hroot.di .stch small{color:#94896e;font-size:12.5px;font-weight:normal;letter-spacing:.3px}\n#hroot.di .stch.on{border-color:#b8860b;box-shadow:0 0 0 3px rgba(184,134,11,.22);color:#4a3d24}\n#hroot.di .stch.on .sb{background:#b8860b}\n#hroot.di .stch.on:after{content:\"\";position:absolute;top:7px;right:8px;width:7px;height:7px;border-radius:50%;background:#ffd94d;box-shadow:0 0 6px rgba(255,217,77,.9)}\n#hroot.di .stch.redb{border-color:#e34a3f;box-shadow:0 0 0 3px rgba(227,74,63,.22);color:#a32418}\n#hroot.di .stch.redb .sb{background:#e34a3f}\n#hroot.di .stch.doneb{border-color:#9fd6b4;color:#2e7d4f}\n#hroot.di .stch.doneb .sb{background:#2fae62}\n#hroot.di .pillrow{display:flex;gap:6px}\n#hroot.di .gpill{background:#fffaf0;border:1px solid #cbb98d;color:#5a5142;font-size:12.5px;font-weight:bold;padding:3px 10px;border-radius:12px;white-space:nowrap}\n#hroot.di .gpill.warn{border-color:#c0564f;color:#a32418}\n#hroot.di .gpill.good{border-color:#2fae62;color:#2e7d4f}\n#hroot.di /* поле сборки */\n.frow{display:flex;gap:10px}\n#hroot.di .field{position:relative;background:var(--cream2);border:1.5px dashed #cbb98d;border-radius:8px;overflow:hidden;flex:none;touch-action:none;\n  background-image:linear-gradient(rgba(110,132,168,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(110,132,168,.12) 1px,transparent 1px);\n  background-size:34px 34px}\n#hroot.di .hint{position:absolute;color:#a3926a;font-size:12.5px;font-weight:bold;letter-spacing:.5px;line-height:1.5}\n#hroot.di .minis{flex:1;display:flex;flex-direction:column;gap:8px}\n#hroot.di .mini{background:rgba(255,255,255,.5);border:1px solid var(--creambd);border-radius:8px;padding:6px 8px;text-align:center}\n#hroot.di .mini .mt{color:#5a5142;font-size:12.5px;font-weight:bold;letter-spacing:.3px;margin-top:3px}\n#hroot.di .mini .ms{color:#94896e;font-size:12.5px;margin-top:1px;line-height:1.45}\n#hroot.di .mini.redb{border-color:#e34a3f;background:rgba(227,74,63,.08)}\n#hroot.di .mini.redb .mt{color:#a32418}\n#hroot.di .mini.goodb{border-color:#9fd6b4;background:rgba(47,174,98,.08)}\n#hroot.di .mini.goodb .mt{color:#2e7d4f}\n#hroot.di /* шестерни на поле */\n.gt{position:absolute;transition:left .22s,top .22s;cursor:grab;touch-action:none}\n#hroot.di .gt:active{cursor:grabbing}\n#hroot.di .gt.lift{transition:none;z-index:40}\n#hroot.di .bdg{position:absolute;border-radius:50%;background:#fffdf6;border:1.5px solid #b9a97f;display:flex;align-items:center;justify-content:center;color:#4a3d24;font-weight:bold;pointer-events:none}\n#hroot.di .pazc{position:absolute;border:2px dashed #a99f83;border-radius:50%;background:rgba(255,252,242,.5);pointer-events:none}\n#hroot.di .pazl{position:absolute;color:#8a8065;font-size:12.5px;font-weight:bold;letter-spacing:1px;pointer-events:none;z-index:6}\n#hroot.di .celc{position:absolute;border:2.5px dashed #c0564f;border-radius:50%;opacity:.85;pointer-events:none}\n#hroot.di .celz{position:absolute;border:2.5px dashed #e34a3f;border-radius:50%;pointer-events:none;z-index:5}\n#hroot.di .cell{position:absolute;transform:translateX(-50%);background:rgba(192,86,79,.92);color:#fff;font-size:12.5px;font-weight:bold;letter-spacing:1px;border-radius:8px;padding:1px 8px;pointer-events:none;z-index:8;white-space:nowrap}\n#hroot.di .sdvz{position:absolute;transform:translateX(-50%);background:#e34a3f;color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:1px 7px;pointer-events:none;z-index:9;white-space:nowrap}\n#hroot.di .mdot{position:absolute;width:10px;height:10px;border-radius:50%;background:var(--green);border:1.5px solid #fff;z-index:2;pointer-events:none}\n#hroot.di .traybox{position:absolute;border:1.5px dashed #a99f83;border-radius:8px;background:rgba(233,223,198,.5);pointer-events:none}\n#hroot.di .traylab{position:absolute;color:#8a8065;font-size:12.5px;font-weight:bold;letter-spacing:1px;text-align:center;pointer-events:none}\n#hroot.di .traysub{position:absolute;color:#94896e;font-size:12.5px;line-height:1.35;text-align:center;pointer-events:none}\n#hroot.di .tgear{position:absolute;cursor:grab;touch-action:none;z-index:7}\n#hroot.di .gdrive{position:absolute;z-index:12;pointer-events:none}\n#hroot.di .drvl{position:absolute;transform:translateX(-50%);background:rgba(46,125,79,.92);color:#fff;font-size:12.5px;font-weight:bold;letter-spacing:1px;border-radius:8px;padding:1px 8px;pointer-events:none;z-index:8;white-space:nowrap}\n#hroot.di .fhint{position:absolute;left:50%;top:8px;transform:translateX(-50%);color:#e25822;font-size:12.5px;font-weight:bold;letter-spacing:.4px;pointer-events:none;z-index:20;background:rgba(250,243,226,.94);border:1.5px solid #e25822;border-radius:10px;padding:3px 12px;white-space:nowrap;max-width:96%;overflow:hidden;text-overflow:ellipsis}\n#hroot.di .fhint.ok{color:var(--green);border-color:var(--green)}\n#hroot.di .gdrag{position:fixed;z-index:99998;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}\n#hroot.di /* щиток-мемори */\n.tokgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:4px 2px 6px}\n#hroot.di .fcard{position:relative;height:60px;border-radius:8px;background:#f1e7cd;border:1.5px solid #b9a97f;display:flex;align-items:center;justify-content:center;color:#b9a97f;font-size:16px;font-weight:bold;cursor:pointer}\n#hroot.di .fcard.open{background:#fffaf0;border-color:#b8860b;color:#8a6d1d;font-size:13px}\n#hroot.di .fcard.open:after{content:\"\";position:absolute;inset:3px;border:1.5px dashed rgba(184,134,11,.45);border-radius:6px}\n#hroot.di .fcard.match{border-color:#2fae62;color:#2e7d4f;cursor:default}\n#hroot.di .fcard.match:after{border-color:rgba(47,174,98,.4)}\n#hroot.di .para{position:absolute;top:-9px;right:-6px;background:var(--green);color:#fff;font-size:12.5px;font-weight:bold;border-radius:9px;padding:2px 7px}\n#hroot.di .lock{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(230,220,196,.6);border-radius:8px;z-index:5}\n#hroot.di .lock span{background:#faf3e2;border:1.5px solid #b9a97f;color:#5a5142;font-size:12.5px;font-weight:bold;padding:6px 12px;border-radius:10px;box-shadow:0 2px 6px rgba(0,0,0,.15)}\n#hroot.di /* пуск и конвейер */\n.pusk{display:inline-block;background:#8b93a5;color:#e5e9f0;border:none;border-radius:12px;font-size:13px;font-weight:bold;padding:9px 22px;letter-spacing:1px}\n#hroot.di .pusk.on{background:var(--green);color:#fff;box-shadow:0 0 12px rgba(47,174,98,.5);cursor:pointer}\n#hroot.di .after{color:#94896e;font-size:12.5px;font-weight:bold;letter-spacing:.4px;margin-top:6px;text-align:center}\n#hroot.di .conv{position:relative;height:36px;margin:8px 4px 4px;background:linear-gradient(#c9c2ad,#b3ab94);border:2px solid #8d866f;border-radius:8px;overflow:hidden}\n#hroot.di .conv:before{content:\"\";position:absolute;left:6px;right:6px;top:14px;height:6px;border-radius:4px;background:repeating-linear-gradient(90deg,#8d866f 0 6px,#b3ab94 6px 14px)}\n#hroot.di .cbox{position:absolute;top:2px;width:22px;height:16px;background:#5a657f;border:1.5px solid #3c455c;border-radius:3px}\n#hroot.di .conv.hot{background:linear-gradient(#ffc83d,#f59e0b);border-color:#b45309;box-shadow:0 0 12px rgba(245,158,11,.55)}\n#hroot.di .conv.hot:before{background:repeating-linear-gradient(90deg,#b45309 0 6px,#e8930c 6px 14px)}\n#hroot.di .conv.hot .cbox{animation:cmvD 2.4s linear infinite}\n#hroot.di .albanner{background:#e34a3f;color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:5px 8px;text-align:center;letter-spacing:.4px;margin-bottom:8px;box-shadow:0 0 12px rgba(227,74,63,.5);line-height:1.4}\n#hroot.di .stars{text-align:center;font-size:24px;letter-spacing:6px;color:#b8860b;text-shadow:0 0 10px rgba(184,134,11,.55);margin:2px 0 4px}\n#hroot.di .stars .off{color:#c9bd9d;text-shadow:none}\n#hroot.di /* штампы и баннер */\n.stamp{position:absolute;right:20px;bottom:6px;color:#8b93a5;border:2px solid #8b93a5;border-radius:6px;font-size:12.5px;font-weight:bold;letter-spacing:1px;padding:5px 12px;transform:rotate(-5deg);background:rgba(250,243,226,.75);pointer-events:none}\n#hroot.di .stamp.win{border-color:var(--green);color:var(--green)}\n#hroot.di .banner{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) rotate(-4deg);background:#b71c1c;color:#fff;font-weight:bold;font-size:16px;letter-spacing:1.5px;padding:13px 26px;border-radius:12px;z-index:60;box-shadow:0 10px 30px rgba(0,0,0,.35);text-align:center;line-height:1.6;pointer-events:none}\n#hroot.di .banner.win{background:var(--green)}\n#hroot.di .banner small{display:block;font-size:12.5px;font-weight:bold;opacity:.85;letter-spacing:.5px}\n#hroot.di /* нижние чипы и уровни */\n.chips{display:flex;gap:8px;padding:10px 2px 2px;align-items:center}\n#hroot.di .lchip{background:#fffaf0;border:1px solid #cbb98d;color:#6b5d3f;font-size:12.5px;padding:5px 12px;border-radius:14px;white-space:nowrap}\n#hroot.di .lchip.warn{border-color:#c0564f;color:#a32418}\n#hroot.di .lchip.good{border-color:#9fd6b4;color:#2e7d4f}\n#hroot.di .rchip{margin-left:auto;background:#fffaf0;border:1px solid #cbb98d;color:#6b5d3f;font-size:12.5px;padding:5px 12px;border-radius:14px}\n#hroot.di .lvbar{display:flex;gap:8px;padding:8px 2px 0;align-items:center}\n#hroot.di .lvlab{color:#7f8db0;font-size:12.5px;font-weight:bold;letter-spacing:1px}\n#hroot.di .lvbtn{background:#2a3247;border:1px solid #3c4a66;color:#aebadb;font-size:12.5px;font-weight:bold;padding:6px 14px;border-radius:14px;cursor:pointer;letter-spacing:.5px}\n#hroot.di .lvbtn.on{background:#2563eb;border-color:#2563eb;color:#fff}\n#hroot.di .lvbtn.act{background:#332a0d;border-color:var(--amber);color:var(--amber2)}\n#hroot.di .lvinfo{margin-left:auto;color:#5f6c8f;font-size:12.5px;letter-spacing:1px;font-weight:bold}\n@keyframes cmvD{from{transform:translateX(0)}to{transform:translateX(560px)}}\nbody.dragging,body.dragging *{cursor:grabbing!important}\n\n/* ---------- ДЕНЬ · МАСТЕР: вид цеха целиком (по б9) ---------- */\n#hroot.dm{\n --sheetbg:linear-gradient(#f3e6c8,#e6d1a2); --gridc:110,132,168; --ga1:.20; --ga2:.42;\n --ink:#2e3542; --ink2:#55606e; --ink3:#8a94a3; --panel:rgba(255,252,242,.66);\n --gold:#b8860b; --goldlamp:#ffd94d; --jok:#2ea44f; --jbad:#c0564f;\n --page:#f5ecd9;\n}\n#hroot.dm{position:absolute;inset:0;overflow:hidden;font-family:\"Segoe UI\",Arial,sans-serif}\n#hroot.dm .hfitwrap{position:relative;margin:0 auto}\n#hroot.dm .hfit{width:1312px;transform-origin:0 0}\n#hroot.dm .hpage{width:1280px;margin:0 auto;padding:8px 0 4px;position:relative}\n#hroot.dm .hsheet{position:relative;min-height:600px;background:var(--sheetbg);border:2px solid var(--ink);border-radius:6px;overflow:hidden;user-select:none;-webkit-user-select:none}\n#hroot.dm .hsheet::before{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(var(--gridc),var(--ga1)) 1px,transparent 1.4px);background-size:18px 18px}\n#hroot.dm .hsheet::after{content:'';position:absolute;inset:8px;border:1.5px solid rgba(var(--gridc),var(--ga2));border-radius:4px;pointer-events:none}\n#hroot.dm .hframe{position:absolute;inset:8px;border:2px solid var(--ink);border-radius:4px;pointer-events:none;opacity:.55}\n#hroot.dm .hstamp{position:absolute;right:16px;bottom:10px;font-size:12.5px;font-weight:800;letter-spacing:1.6px;color:var(--ink3);text-transform:uppercase;opacity:.75;pointer-events:none}\n#hroot.dm .hstrip{position:absolute;top:14px;left:20px;right:20px;height:48px;display:flex;align-items:center;gap:12px;z-index:5}\n#hroot.dm .hstitle{font-size:14px;font-weight:800;letter-spacing:1.2px;color:var(--ink)}\n#hroot.dm .hstitle small{display:block;font-size:12.5px;font-weight:700;letter-spacing:.6px;color:var(--ink3);text-transform:none}\n#hroot.dm .hchips{display:flex;align-items:center;gap:8px;margin-left:auto}\n#hroot.dm .hchip{display:flex;align-items:center;gap:7px;border:2px solid var(--ink);border-radius:10px;padding:5px 10px;background:var(--panel);opacity:.55;transition:.25s}\n#hroot.dm .hchip .n{width:20px;height:20px;border-radius:50%;border:2px solid var(--ink);display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:800}\n#hroot.dm .hchip .t{font-size:12.5px;font-weight:800;letter-spacing:.8px}\n#hroot.dm .hchip .t small{display:block;font-size:12.5px;color:var(--ink3);letter-spacing:.4px}\n#hroot.dm .hchip .lamp{width:10px;height:10px;border-radius:50%;background:#cfd5dd;border:1.5px solid var(--ink2)}\n#hroot.dm .hchip.on{opacity:1;border-color:var(--gold);box-shadow:0 0 0 2px rgba(184,134,11,.25)}\n#hroot.dm .hchip.on .lamp{background:var(--goldlamp);border-color:#c99a00;animation:dmpulse 1.2s infinite}\n#hroot.dm .hchip.done{opacity:1}\n#hroot.dm .hchip.done .lamp{background:var(--jok);border-color:#1e7436;animation:none}\n@keyframes dmpulse{50%{box-shadow:0 0 0 3px rgba(255,217,77,.6)}}\n#hroot.dm .hzones{position:absolute;top:72px;left:20px;right:20px;bottom:44px;display:flex;z-index:2}\n#hroot.dm .hzone{position:relative;padding:8px 12px;min-width:0;border-radius:10px;display:flex;flex-direction:column}\n#hroot.dm .hzone.act{background:rgba(255,252,242,.5);box-shadow:0 0 0 2px rgba(184,134,11,.35)}\n#hroot.dm .hzone.done{opacity:.92}\n#hroot.dm .hzh{font-size:12.5px;font-weight:800;letter-spacing:1px;color:var(--ink)}\n#hroot.dm .hzh b{display:inline-flex;width:18px;height:18px;border-radius:50%;border:2px solid var(--ink);align-items:center;justify-content:center;font-size:12.5px;margin-right:6px}\n#hroot.dm .hzs{font-size:12.5px;font-weight:700;color:var(--ink3);margin:2px 0 6px;letter-spacing:.4px}\n#hroot.dm .hz1{flex:0 0 44%}\n#hroot.dm .hz2{flex:0 0 27%}\n#hroot.dm .hz3{flex:1 1 auto}\n#hroot.dm .hsep{flex:0 0 54px;position:relative}\n#hroot.dm .hsep svg{position:absolute;top:46%;left:0;width:100%}\n#hroot.dm .hsep .lbl{position:absolute;top:calc(46% + 14px);left:-22px;width:100px;text-align:center;font-size:12.5px;font-weight:800;letter-spacing:.8px;color:var(--ink3);text-transform:uppercase;line-height:1.35;z-index:9}\n#hroot.dm .hsep .rider{position:absolute;top:calc(46% - 9px);left:-8px;width:18px;height:18px;opacity:0;transition:transform .9s ease-in-out,opacity .3s}\n#hroot.dm .hsep .rider svg{position:static;width:100%;height:100%}\n#hroot.dm .hsep.ride .rider{opacity:1;transform:translateX(52px)}\n#hroot.dm .zhint{min-height:13px;font-size:12.5px;font-weight:800;letter-spacing:.5px;color:var(--jbad);opacity:0;transition:opacity .25s;text-transform:uppercase}\n#hroot.dm .zhint.show{opacity:1}\n#hroot.dm .zhint.show.good{color:var(--jok)}\n#hroot.dm .asm{display:block;width:100%;height:auto;touch-action:none;user-select:none;-webkit-user-select:none}\n#hroot.dm .slbl{font-size:12.5px;font-weight:800;letter-spacing:.8px;fill:var(--ink3);text-anchor:middle;text-transform:uppercase}\n#hroot.dm .pzcell{fill:none;stroke:rgba(var(--gridc),.6);stroke-width:2.5;stroke-dasharray:6 6;transition:stroke .15s;pointer-events:all;cursor:grab}\n#hroot.dm .pzcell.hot{stroke:var(--gold);stroke-width:4;stroke-dasharray:none}\n#hroot.dm .pzgoalc{fill:none;stroke:#c0564f;stroke-width:3;stroke-dasharray:7 6;opacity:.9}\n#hroot.dm .pzgoallbl{font-size:12.5px;font-weight:900;fill:#c0564f;letter-spacing:1.2px;text-anchor:middle}\n#hroot.dm .pzcap{font-size:12.5px;font-weight:800;fill:var(--ink3);letter-spacing:.8px;text-anchor:middle;text-transform:uppercase}\n#hroot.dm .pzd{fill:var(--jok);stroke:#fff;stroke-width:1.5}\n#hroot.dm .jdot{fill:var(--jok);stroke:#fff;stroke-width:1.5;opacity:0;transition:opacity .3s;pointer-events:none}\n#hroot.dm .jdot.show{opacity:1}\n#hroot.dm .gear{cursor:grab}\n#hroot.dm .gear:active{cursor:grabbing}\n#hroot.dm .gear.lift .gbody{filter:drop-shadow(0 6px 10px rgba(42,32,22,.45))}\n#hroot.dm .gear.gcol .gbody{filter:drop-shadow(0 0 10px rgba(192,90,58,.55))}\n#hroot.dm .nbadge .nbc{fill:#fffdf6;stroke:#55606e;stroke-width:1.6}\n#hroot.dm .nbadge .nbt{font-weight:800;fill:#2e3542;text-anchor:middle}\n#hroot.dm .gear.gcol .nbc{fill:#c05a3a;stroke:#8a3a22}\n#hroot.dm .gear.gcol .nbt{fill:#fff}\n#hroot.dm .sampbox{background:var(--panel);border:1.5px solid rgba(46,53,66,.3);border-radius:10px;padding:6px 10px 8px;margin-top:6px}\n#hroot.dm .cap2{font-size:12.5px;font-weight:800;letter-spacing:1px;color:var(--ink3);text-transform:uppercase;margin-bottom:2px}\n#hroot.dm .zcnt{display:flex;align-items:center;gap:8px;margin-top:8px;background:rgba(46,164,79,.1);border:1.5px solid var(--jok);border-radius:10px;padding:5px 10px;color:#2e7d4f;font-size:12.5px;font-weight:800;letter-spacing:.6px}\n#hroot.dm .zcnt .gd2{width:14px;height:14px;border-radius:50%;background:var(--jok);border:2px solid #fff;flex:none}\n#hroot.dm .memgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;padding:2px 0 6px;position:relative}\n#hroot.dm .mcard{position:relative;background:var(--panel);border:2px solid rgba(46,53,66,.35);border-radius:9px;height:64px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:.15s}\n#hroot.dm .mcard:hover{border-color:var(--gold)}\n#hroot.dm .mcard .mq{font-size:17px;font-weight:900;color:var(--ink3)}\n#hroot.dm .mcard .mfuse{width:44px;display:none}\n#hroot.dm .mcard.open .mq{display:none}\n#hroot.dm .mcard.open .mfuse{display:block}\n#hroot.dm .mcard .rivet{position:absolute;width:4px;height:4px;border-radius:50%;background:rgba(46,53,66,.4)}\n#hroot.dm .mcard .rivet.r1{top:4px;left:4px}#hroot.dm .mcard .rivet.r2{top:4px;right:4px}\n#hroot.dm .mcard .rivet.r3{bottom:4px;left:4px}#hroot.dm .mcard .rivet.r4{bottom:4px;right:4px}\n#hroot.dm .mcard.ok{background:rgba(255,217,77,.14);border-color:#c99a00;cursor:default}\n#hroot.dm .mcard.no{border-color:var(--jbad)}\n#hroot.dm .memflow{height:10px;border-radius:6px;background:rgba(46,53,66,.12);border:1.5px solid rgba(46,53,66,.3);overflow:hidden;margin:2px 0 4px}\n#hroot.dm .memflow i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2ea44f,#7bed9f);transition:width .5s}\n#hroot.dm .memlbl{font-size:12.5px;font-weight:700;color:var(--ink3);letter-spacing:.4px}\n#hroot.dm .lockov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:rgba(230,220,196,.6);border-radius:10px;z-index:6}\n#hroot.dm .lockov .lt{font-size:12.5px;font-weight:800;color:#6b6049;letter-spacing:.6px;text-transform:uppercase;text-align:center}\n#hroot.dm .convwrap{position:relative;border:1.5px dashed rgba(46,53,66,.3);border-radius:10px;padding:8px;background:var(--panel)}\n#hroot.dm .convsvg{display:block;width:100%;height:auto}\n#hroot.dm .beltdash{stroke-dasharray:10 8;animation:dmdash 1.2s linear infinite}\n@keyframes dmdash{to{stroke-dashoffset:-36}}\n#hroot.dm .convsvg .roller circle{transition:transform .1s}\n#hroot.dm .convsvg.run .roller{animation:dmroll .7s linear infinite;transform-origin:0 0}\n@keyframes dmroll{to{transform:rotate(360deg)}}\n#hroot.dm .convsvg.run .cg{animation:dmroll 2.4s linear infinite;transform-origin:0 0}\n#hroot.dm .pusk{display:inline-flex;align-items:center;justify-content:center;background:#8b93a5;color:#e5e9f0;border:none;border-radius:12px;font-size:13px;font-weight:800;padding:9px 26px;letter-spacing:1.2px;user-select:none}\n#hroot.dm .pusk.ready{background:var(--jok);color:#fff;box-shadow:0 0 12px rgba(46,164,79,.5);cursor:pointer}\n#hroot.dm .pusk.run{background:var(--jok);color:#fff}\n#hroot.dm .hbbar{position:absolute;left:20px;right:20px;bottom:10px;display:flex;gap:8px;align-items:center;z-index:5}\n#hroot.dm .hpill{background:#fffaf0;border:1.5px solid #d8c9a8;border-radius:12px;color:#2a2016;font-size:12.5px;font-weight:800;padding:5px 12px;letter-spacing:.3px;white-space:nowrap}\n#hroot.dm .hwinchip{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:var(--jok);color:#fff;font-size:13px;font-weight:800;letter-spacing:1px;padding:8px 18px;border-radius:999px;opacity:0;transition:.3s;z-index:20;pointer-events:none}\n#hroot.dm .hwinchip.show{opacity:1}\n#hroot.dm .hboost{position:absolute;left:24px;top:78px;font-size:12.5px;font-weight:800;letter-spacing:.6px;color:var(--ink3);text-transform:uppercase}\n\n#hroot.dm .lvbtn{font-family:inherit;font-size:12.5px;font-weight:800;padding:5px 14px;border-radius:999px;border:2px solid #b8860b;background:#332a0d;color:#e8a90c;cursor:pointer;letter-spacing:.5px}\n#hroot.dm .dz-side{margin-top:6px;display:flex;flex-direction:column;gap:4px}\n#hroot.dm .pzcell{pointer-events:all;cursor:grab}\n#hroot.dm .hzone.free{opacity:1}\n#hroot.dm .free .lockov{display:none}\n#hroot.dm .hzone.done .lockov{display:none}\n\n#hroot .screen{display:block!important}\n#hroot .stamp{display:block!important}\n/* коллизии с глобальным CSS сборки: .badge у плиток, .spin у эмблемы */\n#hroot.nm .badge,#hroot.ni .badge,#hroot.di .badge{opacity:1;transform:none;position:static;top:auto;right:auto;z-index:auto;transition:none}\n#hroot.nm .spin,#hroot.ni .spin{animation:none}\n#hroot.di .gt .bdg{opacity:1}\n";

/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0.12 · HR (ядро цехов Хроноса-М)
   ЦЕХ №2 · ХРОНОС-М · смены 8–15 — одобренные механики:
   день 8–11  — ДЕНЬ · МАСТЕР   (hr_dm:  пятнашки -> ток 3 пары -> пуск)
   день 12–15 — ДЕНЬ · ИНЖЕНЕР  (hr_di:  ГИБРИД, болванка-14)
   ночь 8–11  — НОЧЬ · МАСТЕР   (hr_nm:  ЦЕПЬ -> ТРУБА -> ПУСК, болванка-12)
   ночь 12–15 — НОЧЬ · ИНЖЕНЕР  (hr_ni:  + АВАРИЙНЫЙ ВЫЗОВ, болванка-13)
   Остальные смены и заводы — старый цех без изменений.
   ============================================================ */
var HR=(function(){
 var root=null,mode=null,active=false,cssDone=false;

 function ensureCss(){
  if(cssDone)return;
  cssDone=true;
  var s=document.createElement('style');
  s.id='hrCss';
  s.textContent=window.HR_CSS||'';
  document.head.appendChild(s);
 }
 function ensureRoot(){
  if(root)return root;
  root=document.createElement('div');
  root.id='hroot';
  var vp=document.getElementById('viewport');
  if(vp&&vp.appendChild)vp.appendChild(root);
  return root;
 }
 /* штамп старого цеха называется #stamp — как штамп листа болванки:
    на время нового цеха переименовываем, на выходе возвращаем */
 function hideOldStamp(){
  var st=document.getElementById('stamp');
  if(st&&!st.hasAttribute('data-fe-dummy')){st.id='stampOld';HR._stampBack=st}
 }
 function showOldStamp(){
  if(HR._stampBack){HR._stampBack.id='stamp';HR._stampBack=null}
 }

 function leave(){
  if(!active)return;
  active=false;
  document.body.classList.remove('hr');
  if(mode&&mode.unmount)try{mode.unmount()}catch(e){}
  mode=null;
  window.HRT=null;
  if(root){root.innerHTML='';root.className='hrm'}
  showOldStamp();
  var stage=document.getElementById('stage');
  if(stage)stage.style.display='';
 }

 function enter(fk,cfg){
  leave();
  active=true;
  document.body.classList.add('hr');
  hideOldStamp();
  var stage=document.getElementById('stage');
  if(stage)stage.style.display='none';
  CUR.fk=fk;CUR.cfg=cfg;CUR.won=false;CUR.moves='0';
  var n=cfg.n,night=!!(window.state&&state.night);
  if(night&&!window.__nightWarnShown){window.__nightWarnShown=true;
   if(window.FEcore)FEcore.note('НОЧНАЯ СМЕНА: сама сессия ночи не сохраняется — закрывай игру после сдачи смены, прогресс ночи пишется сразу после победы',5200)}
  var variant=resetEpoch()*997;
  ensureRoot();ensureCss();
  var M,cls,li;
  if(fk==='f1'){
   if(night){M=window.SS_NIGHT;cls=(n<=11)?'ssnm':'ssni'}
   else{M=window.SS_DAY;cls=(n<=11)?'ssdm':'ssdi'}
   li=(n<=11)?n-8:n-12;
  }else if(cfg.pilot&&!night){
   /* P3: пилотные механики трёх заводов — первая смена мастер-пояса */
   M=(fk==='f3')?window.PV9:(fk==='f4')?window.PMILK:window.PSTEEL;
   cls=(fk==='f3')?'pv9':(fk==='f4')?'pmilk':'psteel';li=Math.max(0,Math.min(6,n-8));
  }else if(cfg.pilot&&night){
   /* 5.0.18: НОЧНЫЕ механики трёх заводов — мастер-пояс 8-14:
      Вольтаж-9 «ЩИТ ЗАЗЕМЛЕНИЯ», Молочный Двор «ПЕРЕЛИВ БАКОВ»,
      Стальград «ПОРЯДОК ЗАКАЛОК» (fe_nights.js; ночи 15-21 — базовые) */
   M=(fk==='f3')?window.NV9:(fk==='f4')?window.NMILK:window.NSTEEL;
   cls=(fk==='f3')?'nv9':(fk==='f4')?'nmilk':'nsteel';li=Math.max(0,Math.min(6,n-8));
  }else if(night){
   if(n<=11){M=HR_NM;cls='nm';li=n-8}
   else{M=HR_NI;cls='ni';li=n-12}
  }else{
   if(n<=11){M=HR_DM;cls='dm';li=n-8}
   else{M=HR_DI;cls='di';li=n-12}
  }
  mode=M;
  root.className='hrm '+cls;
  var ok=false;
  try{M.mount(root,{n:n,li:li,variant:variant,night:night});ok=true}catch(e){
   if(window.console)console.error('HR mount:',e);
   if(window.onerror)try{window.onerror('HR mount: '+e.message,'',0)}catch(x){}
   /* 5.0.17: не оставляем чёрный экран — аварийная панель с выходом на карту */
   try{
    root.innerHTML='<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0b1626;z-index:10">'+
     '<div style="text-align:center;color:#e8edf6">'+
     '<div style="font-size:44px;margin-bottom:10px">&#9888;</div>'+
     '<div style="font-weight:800;letter-spacing:1px;margin-bottom:6px">СМЕНА НЕ ОТКРЫЛАСЬ</div>'+
     '<div style="font-size:13px;opacity:.8;margin-bottom:16px">сбой модуля цеха — прогресс цел, вернись на карту</div>'+
     '<button id="hrcrash" style="background:#e2691d;color:#fff;border:none;border-radius:10px;padding:11px 22px;font-weight:800;letter-spacing:1px;font-size:13px;cursor:pointer;font-family:inherit">ВЕРНУТЬСЯ НА КАРТУ</button></div></div>';
    var cb=document.getElementById('hrcrash');
    if(cb)cb.addEventListener('click',function(){if(window.state){state.repN=null;state.scr='map';syncHash();renderAll()}});
   }catch(x){}
  }
  if(ok&&M.fit)setTimeout(function(){if(active&&mode===M)try{M.fit()}catch(e){}},30);
  if(ok)window.HRT=(M.__t||null);
  return ok;
 }

 /* мост победы: звёзды -> сохранение -> переход смены (app.js onWin) */
 function win(stars,text){
  if(window.FEcore)FEcore.sfx('win');
  var w=document.getElementById('winchip');
  if(w){
   if(text)w.textContent=text;
   w.classList.add('on');
   setTimeout(function(){w.classList.remove('on')},2600);
  }
  if(window.FEsaveStars)try{FEsaveStars(stars)}catch(e){}
  if(window.FEcore)FEcore.emit('win');
 }

 window.addEventListener('resize',function(){
  if(active&&mode&&mode.fit)try{mode.fit()}catch(e){}
 });

 return {
  enter:enter,
  leave:leave,
  win:win,
  get active(){return active},
  get mode(){return mode?'on':'off'}
 };
})();
window.HR=HR;

/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — 5.0.12 · HR_NM — НОЧЬ · МАСТЕР (смены 8–11)
   Перенос одобренной болванки-12 (v5.0.8) один в один:
   ЦЕПЬ -> ТРУБА -> ПУСК; валы ▶/● в произвольных местах; шестерни
   с полки встают только зуб-в-зуб; труба секциями ПРЯМАЯ+КОЛЕНО
   (колено тапом); решатель BFS; лимит = минимум + запас мастера +4;
   звёзды 3/2/1; уровни НМ1..НМ4.
   Отличия от болванки (только посадка в сборку): раскладка смены
   детерминирована (смена + эпоха сброса), кнопки уровней заменены
   переходом по карте смен, «СБРОС» перезапускает ту же смену,
   победа уходит в общий прогресс игры. Правила не тронуты.
   ============================================================ */
var HR_NM=(function(){

// ---------- утилиты (из болванки-12) ----------
function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
function hyp(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return Math.sqrt(dx*dx+dy*dy)}
function pad2(n){return (n<10?'0':'')+n}
function shuffle(r,arr){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function el(tag,cls,css){var e=document.createElement(tag);if(cls)e.className=cls;if(css)e.setAttribute('style',css);return e}
function txt(tag,cls,html){var e=el(tag,cls);e.innerHTML=html;return e}
function circleRect(c,rc){var cx=Math.max(rc.x,Math.min(c.x,rc.x+rc.w)),cy=Math.max(rc.y,Math.min(c.y,rc.y+rc.h));return hyp(c.x,c.y,cx,cy)}
function circleRectRot(c,rc){
 var cx=rc.x+rc.w/2,cy=rc.y+rc.h/2;
 var dx=c.x-cx,dy=c.y-cy;
 var a=-(rc.rot||0)*Math.PI/180;
 var rx=dx*Math.cos(a)-dy*Math.sin(a),ry=dx*Math.sin(a)+dy*Math.cos(a);
 var qx=Math.max(Math.abs(rx)-rc.w/2,0),qy=Math.max(Math.abs(ry)-rc.h/2,0);
 return Math.sqrt(qx*qx+qy*qy);
}
function dirBetween(a,b){if(b.c-a.c===1)return 'E';if(b.c-a.c===-1)return 'W';if(b.r-a.r===1)return 'S';return 'N'}

// ---------- svg шестерни и колена (из одобренных скринов) ----------
function gearSVG(z,ro){
  var S=2*ro+6,h=ro+3,ri2=ro*0.80,d='';
  for(var i=0;i<z;i++){
    var st=2*Math.PI/z,a=i*st;
    var pt=function(ang,r){return (Math.cos(ang)*r).toFixed(2)+','+(Math.sin(ang)*r).toFixed(2)};
    d+='M'+pt(a+st*0.08,ri2)+'L'+pt(a+st*0.22,ro)+'L'+pt(a+st*0.42,ro)+'L'+pt(a+st*0.56,ri2)+'L'+pt(a+st*0.92,ri2);
  }
  var k=+(ro*0.22).toFixed(1);
  return '<svg width="'+S+'" height="'+S+'" viewBox="'+(-h)+' '+(-h)+' '+S+' '+S+'">'
    +'<circle r="'+ri2+'" fill="#47506a" stroke="#232b3e" stroke-width="1.6"/>'
    +'<path d="'+d+'" fill="#47506a" stroke="#232b3e" stroke-width="1.6"/>'
    +'<circle r="'+(ro*0.62).toFixed(1)+'" fill="none" stroke="#2a3348" stroke-width="2"/>'
    +'<circle r="'+(ro*0.52).toFixed(1)+'" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3"/>'
    +'<rect x="'+(-k)+'" y="'+(-k)+'" width="'+(2*k)+'" height="'+(2*k)+'" fill="none" stroke="#c9d2e2" stroke-width="2" transform="rotate(45)"/>'
    +'<circle r="'+(ro*0.08).toFixed(1)+'" fill="#c9d2e2"/></svg>';
}
var ELB={A:'M4,20 L14,20 Q22,20 22,28 L22,38',B:'M4,20 L14,20 Q22,20 22,12 L22,2',
C:'M36,20 L26,20 Q18,20 18,28 L18,38',D:'M36,20 L26,20 Q18,20 18,12 L18,2',
E:'M20,36 L20,26 Q20,18 28,18 L38,18',F:'M20,4 L20,14 Q20,22 28,22 L38,22',
G:'M20,36 L20,26 Q20,18 12,18 L2,18',H:'M20,4 L20,14 Q20,22 12,22 L2,22'};
function elbowSVG(t,mode){
  var p=ELB[t]||ELB.E;
  if(mode==='ghost')return '<svg width="100%" height="100%" viewBox="0 0 40 40"><path d="'+p+'" fill="none" stroke="#b3ab94" stroke-width="13" stroke-dasharray="5 4" stroke-linecap="round"/></svg>';
  var dark=mode==='hot'?'#b45309':'#232b3e',main=mode==='hot'?'#f59e0b':'#6a7690';
  return '<svg width="100%" height="100%" viewBox="0 0 40 40"><path d="'+p+'" fill="none" stroke="'+dark+'" stroke-width="17" stroke-linecap="round"/><path d="'+p+'" fill="none" stroke="'+main+'" stroke-width="12" stroke-linecap="round"/></svg>';
}
var ELBMAP={'W N':'B','W S':'A','E S':'C','E N':'D','S E':'E','N E':'F','S W':'G','N W':'H'};
var DIRS={E:{dx:1,dy:0,opp:'W'},W:{dx:-1,dy:0,opp:'E'},N:{dx:0,dy:-1,opp:'S'},S:{dx:0,dy:1,opp:'N'}};

// ---------- константы (болванка-12) ----------
var FW=408,FH=340,FHP=306,CELL=34,COLS=12,ROWS=9;
var MRO=28,MZ=14,RRO=30,RZ=16,ZAPAS=4,TOL=4.5;
var ZOF={24:12,30:16,36:20};
var SIZENAME={24:'МАЛАЯ',30:'СРЕДНЯЯ',36:'БОЛЬШАЯ'};
var LEVELS=[
 {id:'НМ1',shift:8,radii:[30,24,30,24],extra:[],bend:false,kBend:9,
  a1:[-26,-16],a2:[0,0],M:[[62,76],[262,286]],Rz:[268,372,60,190],gap:-1,
  pipe:{bmin:2,bmax:2,kind:'clean'}},
 {id:'НМ2',shift:9,radii:[24,30,24,30,24],extra:[24],bend:true,kBend:2,
  a1:[-62,-46],a2:[-28,-14],M:[[60,74],[272,290]],Rz:[280,374,56,170],gap:-1,
  pipe:{bmin:3,bmax:4,kind:'stand'}},
 {id:'НМ3',shift:10,radii:[30,24,24,30,30],extra:[36,30],bend:true,kBend:2,
  a1:[-58,-42],a2:[-26,-14],M:[[60,74],[274,292]],Rz:[280,374,56,180],gap:2,
  pipe:{bmin:3,bmax:6,kind:'wall'}},
 {id:'НМ4',shift:11,radii:[24,30,24,30,24],extra:[36,30,24],bend:true,kBend:2,
  a1:[-70,-55],a2:[-32,-18],M:[[56,70],[278,294]],Rz:[286,374,50,120],gap:-1,
  pipe:{bmin:5,bmax:8,kind:'wall2'}}
];

// ---------- состояние ----------
var S={lv:0,variant:0,stage:1,moves:0,dead:false,launched:false,stars:0,
 chainDoneFlag:false,pipeDoneFlag:false,chainDoneAt:0,pipeDoneAt:0,chainLocked:false,
 gen:null,placed:[],shelf:[],path:[],head:null,supply:{straight:0,elbow:0},
 min:0,limit:0,scale:1,hintTimer:null,drag:null};
var MOUNTED=false,BIND=[];
var T={};/* таймеры */

function $(id){return document.getElementById(id)}
function on(target,type,fn){target.addEventListener(type,fn);BIND.push([target,type,fn])}
function guard(fn){return function(){if(!MOUNTED)return;return fn.apply(null,arguments)}}

// ============================================================
//  ГЕНЕРАТОР РАСКЛАДКИ + РЕШАТЕЛЬ (болванка-12)
// ============================================================
function genChain(rng,lv){
 for(var t=0;t<200;t++){
  var a1=ri(rng,lv.a1[0],lv.a1[1])*Math.PI/180;
  var a2=lv.bend?ri(rng,lv.a2[0],lv.a2[1])*Math.PI/180:a1;
  var u1={x:Math.cos(a1),y:Math.sin(a1)},u2={x:Math.cos(a2),y:Math.sin(a2)};
  var px=0,py=0,prev=MRO,pts=[];
  for(var i=0;i<lv.radii.length;i++){
   var u=(lv.bend&&i>=lv.kBend)?u2:u1;
   px+=u.x*(prev+lv.radii[i]);py+=u.y*(prev+lv.radii[i]);prev=lv.radii[i];
   pts.push({x:px,y:py,ro:lv.radii[i]});
  }
  var ul=(lv.bend&&lv.radii.length>=lv.kBend)?u2:u1;
  var Mx=ri(rng,lv.M[0][0],lv.M[0][1]),My=ri(rng,lv.M[1][0],lv.M[1][1]);
  var M={x:Mx,y:My},R={x:Mx+px+ul.x*(prev+RRO),y:My+py+ul.y*(prev+RRO)};
  if(R.x<lv.Rz[0]||R.x>lv.Rz[1]||R.y<lv.Rz[2]||R.y>lv.Rz[3])continue;
  var gears=pts.map(function(g){return {x:M.x+g.x,y:M.y+g.y,ro:g.ro,z:ZOF[g.ro]||12}});
  var ok=true;
  if(M.x-52<2||M.y-40<2||M.y+46>FH-2)ok=false;
  if(R.x+RRO+2>FW-2||R.y-RRO-24<2||R.y+38>FH-2)ok=false;
  gears.forEach(function(g){
   if(g.x-g.ro<4||g.x+g.ro>FW-4||g.y-g.ro<4||g.y+g.ro>FH-4)ok=false;
   if(circleRect(g,{x:M.x-52,y:M.y-20,w:64,h:40})<g.ro+2)ok=false;
   if(circleRect(g,{x:R.x-22,y:R.y+26,w:44,h:10})<g.ro+2)ok=false;
  });
  if(!ok)continue;
  var nodes=[{x:M.x,y:M.y,r:MRO}].concat(gears.map(function(g){return {x:g.x,y:g.y,r:g.ro}})).concat([{x:R.x,y:R.y,r:RRO}]);
  for(var a=0;a<nodes.length&&ok;a++)for(var b=a+1;b<nodes.length;b++){
   var d=hyp(nodes[a].x,nodes[a].y,nodes[b].x,nodes[b].y),s2=nodes[a].r+nodes[b].r;
   var edge=(b-a===1);
   if(edge){if(Math.abs(d-s2)>0.6){ok=false;break}}
   else if(d<s2+4){ok=false;break}
  }
  if(!ok)continue;
  var obs=[];
  if(lv.gap>=0){
   var gg=gears[lv.gap];
   var pg=lv.gap>0?gears[lv.gap-1]:{x:M.x,y:M.y};
   var ng=lv.gap<gears.length-1?gears[lv.gap+1]:{x:R.x,y:R.y};
   var dx=ng.x-pg.x,dy=ng.y-pg.y,L=Math.sqrt(dx*dx+dy*dy)||1;dx/=L;dy/=L;
   var ang=Math.atan2(dy,dx)*180/Math.PI;
   var pxp=-dy,pyp=dx,off=gg.ro+17;
   var mk=function(sg){var cx=gg.x+pxp*off*sg,cy=gg.y+pyp*off*sg;return {x:cx-20,y:cy-12,w:40,h:24,rot:ang}};
   obs=[mk(1),mk(-1)];
   for(var j=0;j<obs.length;j++){
    var obc=obs[j];
    if(obc.x+20<25||obc.y+12<25||obc.x+20>FW-25||obc.y+12>FH-25)ok=false;
   }
   if(ok)for(var j2=0;j2<gears.length;j2++){
    if(circleRectRot(gears[j2],obs[0])<gears[j2].ro+3||circleRectRot(gears[j2],obs[1])<gears[j2].ro+3){ok=false;break}
   }
   if(ok&&(circleRectRot({x:M.x,y:M.y},obs[0])<MRO+3||circleRectRot({x:M.x,y:M.y},obs[1])<MRO+3))ok=false;
   if(ok&&(circleRectRot({x:R.x,y:R.y},obs[0])<RRO+3||circleRectRot({x:R.x,y:R.y},obs[1])<RRO+3))ok=false;
   if(!ok)continue;
  }
  return {M:M,R:R,gears:gears,obs:obs,n:gears.length};
 }
 return null;
}

function genPipe(rng,lv){
 var P=lv.pipe;
 for(var t=0;t<500;t++){
  var rs=ri(rng,2,ROWS-3);
  var tx=ri(rng,8,COLS-2),ty=ri(rng,1,ROWS-3);
  var bl={},labels=[];
  function mk(c,r){bl[c+'_'+r]=1}
  for(var r=0;r<ROWS;r++)mk(0,r);
  for(var a=0;a<2;a++)for(var b=0;b<2;b++)mk(tx+a,ty+b);
  if(P.kind==='stand'){
   var oc=ri(rng,3,7),orr=ri(rng,1,ROWS-3),vert=rng()<.5;
   if(vert){mk(oc,orr);mk(oc,orr+1);}else{mk(oc,orr);mk(oc+1,orr);}
   labels.push({c:oc,r:orr,txt:'СТАНОК',vert:vert,len:2});
  }else if(P.kind==='wall'){
   var wc=ri(rng,4,Math.max(4,tx-3)),gr=ri(rng,1,ROWS-4);
   for(var r2=0;r2<ROWS;r2++){if(r2===gr||r2===gr+1)continue;mk(wc,r2)}
   labels.push({c:wc,r:gr,txt:'СТЕНА · ОБХОД',wall:1,gap:[gr,gr+1]});
  }else if(P.kind==='wall2'){
   var w1=ri(rng,3,4),w2=ri(rng,6,Math.max(6,tx-3)),g1=ri(rng,1,ROWS-4),g2=ri(rng,1,ROWS-4);
   for(var r3=0;r3<ROWS;r3++){if(r3!==g1&&r3!==g1+1)mk(w1,r3);if(r3!==g2&&r3!==g2+1)mk(w2,r3)}
   labels.push({c:w1,r:g1,txt:'ОБХОД 1',wall:1,gap:[g1,g1+1]});
   labels.push({c:w2,r:g2,txt:'ОБХОД 2',wall:1,gap:[g2,g2+1]});
  }
  var start={c:1,r:rs},goal={c:tx-1,r:ty};
  if(bl['1_'+rs]||bl[goal.c+'_'+goal.r])continue;
  var dist={},q=[start];dist[start.c+'_'+start.r]=0;
  while(q.length){
   var cur=q.shift(),cd=dist[cur.c+'_'+cur.r];
   ['E','W','N','S'].forEach(function(dk){
    var nc=cur.c+DIRS[dk].dx,nr=cur.r+DIRS[dk].dy,k=nc+'_'+nr;
    if(nc<0||nc>=COLS||nr<0||nr>=ROWS)return;if(bl[k])return;
    if(dist[k]===undefined){dist[k]=cd+1;q.push({c:nc,r:nr})}
   });
  }
  var gk=goal.c+'_'+goal.r;
  if(dist[gk]===undefined)continue;
  var path=[goal],cur2=goal,guard2=0;
  while(!(cur2.c===start.c&&cur2.r===start.r)&&guard2<80){
   guard2++;
   var opts=shuffle(rng,['E','W','N','S']).filter(function(dk){
    var nc=cur2.c+DIRS[dk].dx,nr=cur2.r+DIRS[dk].dy,k=nc+'_'+nr;
    if(nc<0||nc>=COLS||nr<0||nr>=ROWS)return false;
    if(bl[k])return false;
    return dist[k]===dist[cur2.c+'_'+cur2.r]-1;
   });
   if(!opts.length)break;
   cur2={c:cur2.c+DIRS[opts[0]].dx,r:cur2.r+DIRS[opts[0]].dy};
   path.push(cur2);
  }
  if(!(cur2.c===start.c&&cur2.r===start.r))continue;
  path.reverse();
  if(path.length<6||path.length>15)continue;
  var bends=0,prev='E';
  for(var i2=0;i2<path.length;i2++){
   var ex=i2<path.length-1?dirBetween(path[i2],path[i2+1]):'E';
   if(ex!==prev)bends++;
   prev=ex;
  }
  if(bends<P.bmin||bends>P.bmax)continue;
  return {rs:rs,tank:{tx:tx,ty:ty},bl:bl,labels:labels,path:path,bends:bends,
   straight:path.length-bends,elbowN:bends,inlet:{c:tx-1,r:ty,dir:'E'},L:path.length};
 }
 return null;
}

function genLevel(li,variant){
 var lv=LEVELS[li];
 for(var tries=0;tries<60;tries++){
  var rng=FEcore.rng(9173+1000*(li+1)+variant*97+tries*7919);
  var ch=genChain(rng,lv);
  if(!ch)continue;
  var pp=genPipe(rng,lv);
  if(!pp)continue;
  return {chain:ch,pipe:pp};
 }
 return null;
}

// ============================================================
//  ЗАГРУЗКА УРОВНЯ
// ============================================================
function loadLevel(li,variant,depth){
 var gen=genLevel(li,variant);
 if(!gen){if((depth||0)>40)return;loadLevel(li,variant+1,(depth||0)+1);return}
 var lv=LEVELS[li];
 S.lv=li;S.variant=variant;S.gen=gen;
 S.stage=1;S.moves=0;S.dead=false;S.launched=false;S.stars=0;
 S.chainDoneFlag=false;S.pipeDoneFlag=false;S.chainDoneAt=0;S.pipeDoneAt=0;S.chainLocked=false;
 S.placed=[];S.path=[];
 S.head={c:0,r:gen.pipe.rs,exit:'E'};
 S.supply={straight:gen.pipe.straight,elbow:gen.pipe.elbowN};
 S.min=gen.chain.n+gen.pipe.L;
 S.limit=S.min+ZAPAS;
 S.shelf=[];
 var rads=lv.radii.concat(lv.extra).map(function(ro){return {ro:ro}});
 S.shelf=shuffle(FEcore.rng(555+li*31+variant),rads);
 renderAll();
}

// ============================================================
//  ЦЕПЬ: граф зацепов (болванка-12)
// ============================================================
function chainNodes(exclIdx){
 var ns=[{id:'M',x:S.gen.chain.M.x,y:S.gen.chain.M.y,r:MRO},
         {id:'R',x:S.gen.chain.R.x,y:S.gen.chain.R.y,r:RRO}];
 S.placed.forEach(function(g,i){
  if(i===exclIdx)return;
  ns.push({id:'g'+i,x:g.x,y:g.y,r:g.ro,gi:i});
 });
 return ns;
}
function isMesh(a,b){var d=hyp(a.x,a.y,b.x,b.y);return Math.abs(d-(a.r+b.r))<=TOL}
function chainConnected(nodes){
 var seen={0:true},q=[0];
 while(q.length){
  var i=q.shift();
  if(nodes[i].id==='R')return true;
  nodes.forEach(function(n,j){
   if(seen[j])return;
   if(isMesh(nodes[i],n)){seen[j]=true;q.push(j)}
  });
 }
 return false;
}
function spotOk(c,ro,meshN,nodes){
 if(c.x-ro<4||c.x+ro>FW-4||c.y-ro<4||c.y+ro>FH-4)return 'ЗА ЛИСТОМ';
 for(var i=0;i<nodes.length;i++){
  var n=nodes[i];if(n===meshN)continue;
  if(hyp(c.x,c.y,n.x,n.y)<n.r+ro-TOL)return 'ВНАХЛЁСТ — НЕЛЬЗЯ';
 }
 if(meshN&&meshN.id!=='M'&&hyp(c.x,c.y,S.gen.chain.M.x,S.gen.chain.M.y)<22+ro+2)return 'МЕШАЕТ МОТОРУ';
 if(meshN&&meshN.id!=='R'&&hyp(c.x,c.y,S.gen.chain.R.x,S.gen.chain.R.y)<26+ro+2)return 'МЕШАЕТ ПРИЁМНИКУ';
 if(circleRect(c,{x:S.gen.chain.M.x-52,y:S.gen.chain.M.y-20,w:64,h:40})<ro+2)return 'МЕШАЕТ МОТОРУ';
 if(circleRect(c,{x:S.gen.chain.R.x-22,y:S.gen.chain.R.y+26,w:44,h:10})<ro+2)return 'МЕШАЕТ ПРИЁМНИКУ';
 for(var j=0;j<S.gen.chain.obs.length;j++){
  var ob=S.gen.chain.obs[j];
  var dd=ob.rot?circleRectRot(c,ob):circleRect(c,ob);
  if(dd<ro+3)return 'МЕШАЕТ СТАНИНЕ';
 }
 return true;
}
function bestSpot(p,ro,exclIdx){
 var nodes=chainNodes(exclIdx),best=null;
 for(var i=0;i<nodes.length;i++){
  var n=nodes[i];
  var dx=p.x-n.x,dy=p.y-n.y,L=Math.sqrt(dx*dx+dy*dy);
  if(L<8)continue;
  var c={x:n.x+dx/L*(n.r+ro),y:n.y+dy/L*(n.r+ro)};
  var v=spotOk(c,ro,n,nodes);
  if(v!==true)continue;
  var sc=hyp(c.x,c.y,p.x,p.y);
  if(!best||sc<best.sc)best={c:c,n:n,sc:sc};
 }
 return best;
}
function failReason(p,ro){
 var nodes=chainNodes(-1),reason='ТАЩИ К ЦЕПИ — ШЕСТЕРНЯ ВСТАЁТ ТОЛЬКО ЗА ЗУБ';
 for(var i=0;i<nodes.length;i++){
  var n=nodes[i],d=hyp(p.x,p.y,n.x,n.y);
  if(d<n.r+ro+46){
   var dx=p.x-n.x,dy=p.y-n.y,L=Math.sqrt(dx*dx+dy*dy)||1;
   var c={x:n.x+dx/L*(n.r+ro),y:n.y+dy/L*(n.r+ro)};
   var v=spotOk(c,ro,n,nodes);
   if(v!==true&&v!=='ЗА ЛИСТОМ'){reason=v}
   break;
  }
 }
 return reason;
}
function meshRing(c,ro){
 var nodes=chainNodes(-1);
 for(var i=0;i<nodes.length;i++){
  var n=nodes[i],d=hyp(c.x,c.y,n.x,n.y);
  if(Math.abs(d-(n.r+ro))<=TOL)return n;
 }
 return null;
}

// ============================================================
//  ТРУБА: секции (болванка-12)
// ============================================================
function keyOf(c,r){return c+'_'+r}
function nextCell(){return {c:S.head.c+DIRS[S.head.exit].dx,r:S.head.r+DIRS[S.head.exit].dy}}
function cellFree(cl){
 if(cl.c<0||cl.c>=COLS||cl.r<0||cl.r>=ROWS)return false;
 if(S.gen.pipe.bl[keyOf(cl.c,cl.r)])return false;
 for(var i=0;i<S.path.length;i++){if(S.path[i].c===cl.c&&S.path[i].r===cl.r)return false}
 return true;
}
function elbowOptions(entry){return ['N','E','S','W'].filter(function(s){return s!==entry&&s!==DIRS[entry].opp})}
function placeSectionCore(type,exit){
 var cl=nextCell();
 if(!cellFree(cl))return false;
 var entry=DIRS[S.head.exit].opp;
 if(type==='elbow'){
  if(exit===entry||exit===DIRS[entry].opp)return false;
 }else{
  exit=DIRS[entry].opp;
 }
 S.path.push({c:cl.c,r:cl.r,type:type,entry:entry,exit:exit});
 S.head={c:cl.c,r:cl.r,exit:exit};
 if(type==='elbow')S.supply.elbow--;else S.supply.straight--;
 S.moves++;afterMoves();
 if(S.head.c===S.gen.pipe.inlet.c&&S.head.r===S.gen.pipe.inlet.r&&S.head.exit===S.gen.pipe.inlet.dir){
  S.pipeDoneFlag=true;S.pipeDoneAt=S.moves;
  T.stage=setTimeout(guard(function(){if(S.stage===2){S.stage=3;renderAll()}}),1000);
 }
 renderAll();
 return true;
}
function removeLastSection(){
 if(!S.path.length)return false;
 var last=S.path.pop();
 if(last.type==='elbow')S.supply.elbow++;else S.supply.straight++;
 if(S.path.length){var p=S.path[S.path.length-1];S.head={c:p.c,r:p.r,exit:p.exit}}
 else{S.head={c:0,r:S.gen.pipe.rs,exit:'E'}}
 renderAll();
 return true;
}

// ============================================================
//  ХОДЫ / ЛИМИТ / ЗВЁЗДЫ / ПУСК (болванка-12)
// ============================================================
function afterMoves(){
 if(S.moves>S.limit&&!S.launched){S.dead=true}
}
function calcStars(){
 if(S.moves<=S.min)return 3;
 if(S.moves<=S.min+2)return 2;
 return 1;
}
function pusk(){
 if(S.dead||S.stage!==3||S.launched)return;
 S.launched=true;S.stars=calcStars();
 renderAll();
 if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · НОЧЬ · МАСТЕР');
}
function lock(){return S.dead||S.chainLocked}

// ============================================================
//  РЕНДЕР (болванка-12; скелет листа — из p2)
// ============================================================
function renderAll(){
 if(!MOUNTED)return;
 renderLvbar();renderSheet();renderChips();fit();
}

var SKEL=
'<div class="fitwrap" id="fitwrap"><div class="fit" id="fit">'+
'<div class="screen" id="hrs1">'+
 '<div class="sheetwrap">'+
  '<div class="loop"><i class="ar a1"></i><i class="ar a2"></i></div>'+
  '<div class="sheet">'+
   '<div class="shead">'+
    '<div><b>ЦЕХ ШЕСТЕРЁН · <em>НОЧЬ · МАСТЕР</em> · <span id="shshift">СМЕНА 8</span></b><span id="sh-sub"></span></div>'+
    '<div class="zoom" id="zoomchip">100%</div>'+
   '</div>'+
   '<div class="sbody" id="sbody"></div>'+
   '<div class="shelf" id="shelf"></div>'+
   '<div class="stamp" id="stamp">НОЧНОЙ ЧЕРТЁЖ · ФЕ-М1 · СМЕНА 8</div>'+
   '<div class="banner" id="banner" style="display:none"></div>'+
  '</div>'+
 '</div>'+
 '<div class="lvbar" id="lvbar"></div>'+
 '<div class="chips">'+
  '<div class="lchip" id="chipRoute"></div>'+
  '<div class="lchip" id="chipNight"></div>'+
  '<div class="lchip" id="chipMoves"></div>'+
  '<div class="lchip" id="chipHint"></div>'+
  '<div class="rchip" id="chipRight"></div>'+
 '</div>'+
'</div>'+
'</div></div>';

function renderLvbar(){
 var b=$('lvbar');if(!b)return;
 b.innerHTML='';
 var rb=el('button','lvbtn act');rb.textContent='СБРОС · ТА ЖЕ СМЕНА ЗАНОВО';
 rb.onclick=guard(function(){loadLevel(S.lv,S.variant)});
 b.appendChild(rb);
 var info=txt('span','lvinfo','НОЧЬ · МАСТЕР · ЦЕПЬ → ТРУБА → ПУСК · РЕШАТЕЛЬ СЧИТАЕТ ЛИМИТ');
 b.appendChild(info);
}

function subText(){
 var lv=LEVELS[S.lv];
 if(S.stage===1){
  if(S.chainDoneFlag)return 'цепь замкнулась — оба вала крутятся, мотор тянет цепь до приёмника';
  if(S.placed.length)return S.placed.length+' из '+S.gen.chain.n+' встали в зацепление — закрой зазор до приёмника';
  return 'два вала стоят где угодно — тащи шестерни с полки и замкни их в одну цепь';
 }
 if(S.stage===2){
  if(S.pipeDoneFlag)return 'труба доведена до приёмника — секция к секции, стык к стыку';
  return 'труба ведётся секциями по листу — колено поворачивает путь, ткнул в пустоту — не встанет';
 }
 return 'пуск дан — цепь крутится, труба горячая, станок работает';
}

function renderSheet(){
 var lv=LEVELS[S.lv],gen=S.gen;
 $('shshift').textContent='СМЕНА '+lv.shift;
 $('sh-sub').textContent=subText();
 var sb=$('sbody');sb.innerHTML='';
 if(S.stage===1)sb.appendChild(bigChain());
 else if(S.stage===2)sb.appendChild(bigPipe());
 else sb.appendChild(bigPusk());
 sb.appendChild(rcol());
 renderShelf();
 var st=$('stamp');
 if(S.launched){st.className='stamp win';st.textContent='СМЕНА СДАНА · ФЕ-М'+(S.lv+1)+' · НОЧЬ'}
 else{st.className='stamp';st.textContent='НОЧНОЙ ЧЕРТЁЖ · ФЕ-М'+(S.lv+1)+' · СМЕНА '+lv.shift}
 var bn=$('banner');
 if(S.dead){bn.style.display='block';bn.className='banner';
  bn.innerHTML='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>ходов: '+S.moves+' · лимит: '+S.limit+' · жми «СБРОС» внизу — раскладка решаемая</small>'}
 else bn.style.display='none';
}

// ---------- большая карточка: ЦЕПЬ ----------
function bigChain(){
 var gen=S.gen.chain;
 var card=el('div','card active big');
 var tt=el('div','ctitle');
 tt.innerHTML='<span class="badge">1</span> <b>МЕХАНИЧЕСКАЯ ЦЕПЬ</b>';
 card.appendChild(tt);
 var cs=el('div','csub');
 cs.textContent=S.chainDoneFlag?'цепь замкнулась — оба вала крутятся':
  (S.placed.length?S.placed.length+' из '+gen.n+' встали в зацепление — закрой зазор до приёмника':
  'два вала стоят где угодно — тащи шестерни с полки и замкни их в одну цепь');
 card.appendChild(cs);
 var frow=el('div','frow');
 var f=el('div','field','width:'+FW+'px;height:'+FH+'px');f.id='chainfield';
 var m=el('div','shaft','left:'+gen.M.x+'px;top:'+gen.M.y+'px');
 m.innerHTML='<div class="mlab">▶ ВЕДУЩИЙ · МОТОР</div><div class="motor" style="left:-52px;top:-20px;position:absolute"></div>'
  +'<div class="axle" style="width:44px;height:44px;left:-22px;top:-22px"></div>';
 var mg=el('span','gspan','left:'+(-MRO-3)+'px;top:'+(-MRO-3)+'px;width:'+(2*MRO+6)+'px;height:'+(2*MRO+6)+'px');
 mg.innerHTML='<span class="gwrap'+(S.chainDoneFlag?' gspin':'')+'" style="--T:'+(MZ*0.16)+'s">'+gearSVG(MZ,MRO)+'</span>';
 m.appendChild(mg);
 if(S.chainDoneFlag){var sp=el('i','spin','width:'+(2*MRO+20)+'px;height:'+(2*MRO+20)+'px;left:'+(-MRO-10)+'px;top:'+(-MRO-10)+'px');m.appendChild(sp)}
 f.appendChild(m);
 var rc=el('div','shaft','left:'+gen.R.x+'px;top:'+gen.R.y+'px');
 rc.innerHTML='<div class="rlab'+(S.chainDoneFlag?' g':'')+'">● ПРИЁМНИК · СТАНОК</div>'
  +'<div class="stand" style="left:-22px;top:26px"></div>'
  +'<div class="axle" style="width:52px;height:52px;left:-26px;top:-26px"></div>';
 var rg=el('span','gspan','left:'+(-RRO-3)+'px;top:'+(-RRO-3)+'px;width:'+(2*RRO+6)+'px;height:'+(2*RRO+6)+'px');
 rg.innerHTML='<span class="gwrap'+(S.chainDoneFlag?' gspinc':'')+'" style="--T:'+(RZ*0.16)+'s">'+gearSVG(RZ,RRO)+'</span>';
 rc.appendChild(rg);
 if(S.chainDoneFlag){var sp2=el('i','spin g','width:'+(2*RRO+20)+'px;height:'+(2*RRO+20)+'px;left:'+(-RRO-10)+'px;top:'+(-RRO-10)+'px');rc.appendChild(sp2)}
 f.appendChild(rc);
 gen.obs.forEach(function(ob){
  f.appendChild(el('div','cblock','left:'+ob.x+'px;top:'+ob.y+'px;width:'+ob.w+'px;height:'+ob.h+'px;'+(ob.rot?('transform:rotate('+ob.rot.toFixed(1)+'deg)'):'')));
 });
 if(!S.placed.length&&!S.chainDoneFlag){
  f.appendChild(el('div','hint','left:16px;top:14px')).textContent='ЗАМКНИ ЦЕПЬ: ВАЛ ▶ → ● ПРИЁМНИК';
 }
 var spinDir=spinMap();
 S.placed.forEach(function(g,i){
  var w=2*g.ro+6;
  var gs=el('span','gspan gplace'+(spinDir[i]!==undefined?' sel':''),'left:'+(g.x-g.ro-3)+'px;top:'+(g.y-g.ro-3)+'px;width:'+w+'px;height:'+w+'px');
  var cls='';
  if(spinDir[i]!==undefined)cls=spinDir[i]?' gspin':' gspinc';
  gs.innerHTML='<span class="gwrap'+cls+'" style="--T:'+(g.z*0.16)+'s">'+gearSVG(g.z,g.ro)+'</span>';
  gs.title=SIZENAME[g.ro]+' · Z='+g.z;
  f.appendChild(gs);
  gs.addEventListener('pointerdown',function(e){downPlacedGear(e,i)});
 });
 if(!S.chainDoneFlag){
  f.appendChild(el('div','fhint','display:none')).id='fhint';
 }
 var minis=el('div','minis');
 minis.innerHTML=
  '<div class="mini"><span style="display:inline-block;width:44px;height:44px;position:relative;vertical-align:middle">'+gearSVG(10,20)+'<span class="mesh-ok" style="right:-4px;top:0"></span></span><div class="mt">ЗАЦЕПЛЕНИЕ — ВСТАЁТ ЗА ЗУБ</div><div class="ms">соседняя крутится в другую сторону</div></div>'
 +'<div class="mini"><span style="display:inline-block;width:40px;height:40px;vertical-align:middle">'+gearSVG(10,18)+'</span> <span style="display:inline-block;width:40px;height:40px;vertical-align:middle">'+gearSVG(10,18)+'</span><div class="mt">ВНАХЛЁСТ — НЕЛЬЗЯ</div><div class="ms">шестерня не встанет на другую</div></div>'
 +'<div class="mini"><div class="mt" style="font-size:12.5px">ХОДОВ: '+S.moves+' · ЛИМИТ '+S.limit+'</div><div class="ms">лимит считает решатель: минимум '+S.min+' + запас '+ZAPAS+'</div></div>';
 frow.appendChild(f);frow.appendChild(minis);
 card.appendChild(frow);
 return card;
}
function spinMap(){
 if(!S.chainDoneFlag)return {};
 var nodes=chainNodes(-1),depth={},q=[0];depth[0]=0;
 while(q.length){
  var i=q.shift();
  nodes.forEach(function(n,j){
   if(depth[j]!==undefined)return;
   if(isMesh(nodes[i],n)){depth[j]=depth[i]+1;q.push(j)}
  });
 }
 var map={};
 S.placed.forEach(function(g,i){
  var idx=nodes.findIndex(function(n){return n.gi===i});
  if(idx>=0&&depth[idx]!==undefined)map[i]=depth[idx]%2===1;
 });
 return map;
}

// ---------- большая карточка: ТРУБА ----------
function bigPipe(){
 var gen=S.gen.pipe;
 var card=el('div','card active big');
 var tt=el('div','ctitle');
 tt.innerHTML='<span class="badge">2</span> <b>ТРУБОПРОВОД С КОЛЕНАМИ</b>';
 card.appendChild(tt);
 var cs=el('div','csub');
 cs.textContent=S.pipeDoneFlag?'труба доведена до приёмника — секция к секции, стык к стыку':
  'веди путь от патрубка к приёмнику — секция к секции, стык к стыку';
 card.appendChild(cs);
 var frow=el('div','frow');
 var f=el('div','field','width:'+FW+'px;height:'+FHP+'px');f.id='pipefield';
 f.appendChild(el('div','aggr','left:0;top:'+((gen.rs-1)*CELL)+'px;width:54px;height:'+(3*CELL)+'px;font-size:12.5px')).textContent='АГРЕГАТ';
 f.appendChild(el('i','stub','left:34px;top:'+(gen.rs*CELL+8)+'px'));
 f.appendChild(el('div','fromlab','left:6px;top:'+((gen.rs-1)*CELL-16)+'px')).textContent='ОТ ПАТРУБКА ▲';
 gen.labels.forEach(function(lb){
  if(lb.wall){
   for(var r=0;r<ROWS;r++){
    if(lb.gap.indexOf(r)>=0)continue;
    f.appendChild(el('div','cblock','left:'+(lb.c*CELL+4)+'px;top:'+(r*CELL+4)+'px;width:'+(CELL-8)+'px;height:'+(CELL-8)+'px'));
   }
   f.appendChild(el('div','fromlab','left:'+(lb.c*CELL-34)+'px;top:'+(lb.gap[0]*CELL+7)+'px')).textContent=lb.txt;
  }else{
   var w=lb.vert?CELL:2*CELL,h=lb.vert?2*CELL:CELL;
   f.appendChild(el('div','cblock','left:'+(lb.c*CELL+2)+'px;top:'+(lb.r*CELL+2)+'px;width:'+w+'px;height:'+h+'px')).textContent=lb.txt;
  }
 });
 f.appendChild(el('div','tank','left:'+(gen.tank.tx*CELL)+'px;top:'+(gen.tank.ty*CELL)+'px;width:'+(2*CELL)+'px;height:'+(2*CELL)+'px')).textContent='ПРИЁМНИК · БАК';
 f.appendChild(el('i','','position:absolute;left:'+(gen.tank.tx*CELL-8)+'px;top:'+(gen.tank.ty*CELL+13)+'px;width:10px;height:9px;background:#39445c;border:1.5px solid #232b3e;border-radius:2px'));
 f.appendChild(el('div','fromlab','left:'+Math.min(gen.tank.tx*CELL-8,FW-80)+'px;top:'+(gen.tank.ty*CELL+2*CELL+4)+'px')).textContent='К БАКУ ▼';
 var hot=S.launched;
 S.path.forEach(function(sg){
  if(sg.type==='straight'){
   var hor=(sg.entry==='W'||sg.entry==='E');
   var st=el('div','seg'+(hor?'':' v')+(hot?' hot':''),
    'left:'+(sg.c*CELL+(hor?0:8))+'px;top:'+(sg.r*CELL+(hor?8:0))+'px;width:'+(hor?CELL:18)+'px;height:'+(hor?18:CELL)+'px');
   st.title='ПРЯМАЯ · потяни в сторону — снимется (только последнюю)';
   st.addEventListener('pointerdown',function(e){downPlacedSection(e,sg)});
   f.appendChild(st);
  }else{
   var pe=el('span','','position:absolute;left:'+(sg.c*CELL)+'px;top:'+(sg.r*CELL)+'px;width:'+CELL+'px;height:'+CELL+'px;cursor:pointer');
   pe.innerHTML=elbowSVG(ELBMAP[sg.entry+' '+sg.exit],hot?'hot':'');
   pe.title='КОЛЕНО · тап — повернуть';
   pe.addEventListener('pointerdown',function(e){downPlacedSection(e,sg)});
   f.appendChild(pe);
  }
 });
 if(S.pipeDoneFlag){
  f.appendChild(el('div','seg'+(hot?' hot':''),'left:'+(gen.tank.tx*CELL-10)+'px;top:'+(gen.tank.ty*CELL+8)+'px;width:12px;height:18px'));
 }
 f.appendChild(el('div','fhint','display:none')).id='fhint';
 var minis=el('div','minis');
 minis.innerHTML=
  '<div class="mini"><span style="position:relative;display:inline-block;width:50px;height:24px"><i class="seg" style="left:0;top:0;width:50px;height:20px"></i></span><div class="mt">КОЛЕНО — ТАП: ПОВОРОТ</div><div class="ms">поворачивает путь на 90°</div></div>'
 +'<div class="mini"><span style="position:relative;display:inline-block;width:50px;height:24px"><i class="seg" style="left:0;top:0;width:50px;height:20px"></i></span><div class="mt">ПРЯМАЯ — СТЫК К СТЫКУ</div><div class="ms">ткнул в пустоту — секция не встанет</div></div>'
 +'<div class="mini"><div class="mt" style="font-size:12.5px">ХОДОВ: '+S.moves+' · ЛИМИТ '+S.limit+'</div><div class="ms">секция на место = один ход · минимум '+S.min+'</div></div>';
 frow.appendChild(f);frow.appendChild(minis);
 card.appendChild(frow);
 return card;
}

// ---------- большая карточка: ПУСК ----------
function bigPusk(){
 var card=el('div','card active big');
 var tt=el('div','ctitle');
 tt.innerHTML='<span class="badge">3</span> <b>ПУСК</b>';
 card.appendChild(tt);
 var cs=txt('div','csub','всё собрано — цех заработал');
 card.appendChild(cs);
 var conv=el('div','conv'+(S.launched?' hot':''));
 var nb=S.launched?4:3;
 for(var i=0;i<nb;i++)conv.appendChild(el('i','cbox','left:'+(16+i*36)+'px'));
 card.appendChild(conv);
 if(S.launched){
  card.appendChild(txt('div','okbanner','СМЕНА СДАНА — '+S.stars+' ЗВЕЗДЫ · ходов: '+S.moves+' · минимум решателя: '+S.min+' · лимит: '+S.limit));
  var st=txt('div','stars','★ ★ ★');
  card.appendChild(st);
  var pv=el('div','','position:relative;height:66px;margin:8px 6px 2px');
  pv.innerHTML='<div class="seg hot" style="left:10px;top:38px;width:96px;height:20px"></div>'
   +'<span style="position:absolute;left:104px;top:20px;width:40px;height:40px">'+elbowSVG('E','hot')+'</span>'
   +'<div class="seg hot v" style="left:120px;top:6px;width:20px;height:34px"></div>'
   +'<span style="position:absolute;left:180px;top:12px;width:'+(2*28+6)+'px;height:'+(2*28+6)+'px"><span class="gwrap gspin" style="--T:'+(MZ*0.16)+'s">'+gearSVG(MZ,MRO)+'</span></span>'
   +'<span style="position:absolute;left:240px;top:26px;width:'+(2*24+6)+'px;height:'+(2*24+6)+'px"><span class="gwrap gspinc" style="--T:'+(12*0.16)+'s">'+gearSVG(12,24)+'</span></span>';
  card.appendChild(pv);
  var pb=el('div','','text-align:center;margin-top:8px');
  pb.innerHTML='<button class="pusk on">ПУСК ДАН</button>';
  card.appendChild(pb);
  card.appendChild(txt('div','after','СТАНОК РАБОТАЕТ · ТРУБА ГОРЯЧАЯ · ЦЕПЬ КРУТИТСЯ'));
 }else{
  var pb2=el('div','','text-align:center;margin-top:10px');
  var b=el('button','pusk on','');b.textContent='ПУСК';
  b.onclick=guard(function(e){e&&e.preventDefault();pusk()});
  pb2.appendChild(b);
  card.appendChild(pb2);
  card.appendChild(txt('div','after','ЦЕПЬ КРУТИТСЯ · ТРУБА ДОВЕДЕНА — ЖМИ ПУСК'));
 }
 return card;
}

// ---------- правая колонка: карусель + карточки ----------
function rcol(){
 var col=el('div','rcol');
 var dc=el('div','dialcard');
 var dial=el('div','dial');
 var lt=el('i','lamp lt'+(S.stage>=1?' on':''));
 var lr=el('i','lamp lr'+(S.stage>=2?' on':''));
 var ll=el('i','lamp ll'+(S.stage>=3?' on':''));
 dial.appendChild(lt);dial.appendChild(lr);dial.appendChild(ll);
 var t1=el('span','dl t'+(S.stage>=1?' on':''));t1.textContent='ЦЕПЬ';dial.appendChild(t1);
 var t2=el('span','dl r'+(S.stage>=2?' on':''));t2.textContent='ТРУБА';dial.appendChild(t2);
 var t3=el('span','dl l'+(S.stage>=3?' on':''));t3.textContent='ПУСК';dial.appendChild(t3);
 var dcen=el('div','dcenter');dcen.innerHTML=gearSVG(8,26);dial.appendChild(dcen);
 var nd=el('i','needle','transform:rotate('+(S.stage===1?0:S.stage===2?90:-90)+'deg)');
 dial.appendChild(nd);
 dial.appendChild(txt('div','dcap','КАРУСЕЛЬ СМЕНЫ'));
 dc.appendChild(dial);
 dc.appendChild(txt('div','dstat',S.stage===1?'стадия 1 — цепь на поле':S.stage===2?'стадия 2 — труба ведётся по листу':'круг замкнулся — все стадии сданы'));
 col.appendChild(dc);
 [1,2,3].forEach(function(n){
  if(n===S.stage)return;
  var card=el('div','card');
  var tt=el('div','ctitle');
  if(n===1){
   if(S.stage>1){
    card.style.borderColor='#9fd6b4';
    card.appendChild(el('div','done','СДАНО ✓'));
    tt.innerHTML='<span class="badge" style="background:#2fae62">1</span> <b>ЦЕПЬ</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','оба вала крутятся · ходов: '+S.chainDoneAt));
   }else{
    card.className='card muted';
    tt.innerHTML='<span class="badge" style="background:#a99f83">1</span> <b>ЦЕПЬ</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','два вала — тащи шестерни с полки'));
    var w=el('div','','text-align:center;padding:4px 0');
    w.innerHTML='<span style="display:inline-block;width:56px;height:56px">'+gearSVG(16,26)+'</span><span style="display:inline-block;width:44px;height:44px;margin-left:-14px">'+gearSVG(12,20)+'</span>';
    card.appendChild(w);
    card.appendChild(el('div','lock')).appendChild(txt('span',null,'СНАЧАЛА — СТАДИЯ 1'));
   }
  }
  if(n===2){
   if(S.stage>2){
    card.style.borderColor='#9fd6b4';
    card.appendChild(el('div','done','СДАНО ✓'));
    tt.innerHTML='<span class="badge" style="background:#2fae62">2</span> <b>ТРУБА</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','доведена с коленами · ходов: '+S.pipeDoneAt));
   }else{
    card.className='card muted';
    tt.innerHTML='<span class="badge" style="background:#a99f83">2</span> <b>ТРУБА С КОЛЕНАМИ</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','веди трубу от патрубка к приёмнику'));
    var w2=el('div','','position:relative;height:52px;margin:4px 6px');
    w2.innerHTML='<div class="seg" style="left:14px;top:26px;width:64px;height:16px"></div>'
     +'<span style="position:absolute;left:76px;top:10px;width:34px;height:34px">'+elbowSVG('E')+'</span>';
    card.appendChild(w2);
    card.appendChild(el('div','lock')).appendChild(txt('span',null,'СНАЧАЛА — СТАДИЯ 1'));
   }
  }
  if(n===3){
   if(S.launched){
    card.style.borderColor='#9fd6b4';
    card.appendChild(el('div','done','СДАНО ✓'));
    tt.innerHTML='<span class="badge" style="background:#2fae62">3</span> <b>ПУСК</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','станок работает · звёзды: '+S.stars));
   }else{
    card.className='card muted';
    tt.innerHTML='<span class="badge" style="background:#a99f83">3</span> <b>ПУСК</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','конвейер редукторного цеха'));
    var w3=el('div','conv');
    for(var i=0;i<3;i++)w3.appendChild(el('i','cbox','left:'+(16+i*36)+'px'));
    card.appendChild(w3);
    var pb=el('div','','text-align:center');
    pb.innerHTML='<button class="pusk">ПУСК</button>';
    card.appendChild(pb);
    card.appendChild(txt('div','after','ВКЛЮЧИТСЯ ПОСЛЕ ТРУБЫ'));
   }
  }
  col.appendChild(card);
 });
 return col;
}

// ---------- полка ----------
function renderShelf(){
 var sh=$('shelf');if(!sh)return;
 sh.innerHTML='';
 if(S.stage===1){
  sh.appendChild(txt('div','sdone','СДАННЫЕ<br>СТАДИИ'));
  sh.appendChild(txt('div','schip','НА ПОЛКЕ: '+pad2(S.shelf.length)));
  S.shelf.forEach(function(item,i){
   var sp=el('span','gsrc','width:'+(2*item.ro+6)+'px;height:'+(2*item.ro+6)+'px');
   sp.innerHTML=gearSVG(ZOF[item.ro]||12,item.ro);
   sp.title=SIZENAME[item.ro]+' · Z='+(ZOF[item.ro]||12);
   sp.addEventListener('pointerdown',function(e){downShelfGear(e,i)});
   sh.appendChild(sp);
  });
  sh.appendChild(txt('div','shint','ПОЛКА · ШЕСТЕРНИ — ТАЩИ НА ПОЛЕ<br>БОЛЬШАЯ · СРЕДНЯЯ · МАЛАЯ · ЛИШНИЕ ВЕРНУТЬ НА ПОЛКУ'));
 }else if(S.stage===2){
  var sd=txt('div','sdone','ЦЕПЬ<br>СДАНА ✓');
  sd.style.borderColor='#2fae62';
  sh.appendChild(sd);
  var s1=txt('div','schip'+(S.pipeDoneFlag?' ok':''),'ПРЯМАЯ: '+pad2(S.supply.straight)+' ОСТАЛОСЬ');
  sh.appendChild(s1);
  var s2=txt('div','schip'+(S.pipeDoneFlag?' ok':''),'КОЛЕНО: '+pad2(S.supply.elbow)+' ОСТАЛОСЬ');
  sh.appendChild(s2);
  var st=el('span','gsrc','position:relative;display:inline-block;width:70px;height:20px');
  st.innerHTML='<i class="seg" style="left:0;top:0;width:70px;height:20px"></i>';
  st.title='ПРЯМАЯ';
  st.addEventListener('pointerdown',function(e){downShelfPipe(e,'straight')});
  sh.appendChild(st);
  var eb=el('span','gsrc','width:44px;height:44px');
  eb.innerHTML=elbowSVG('E');
  eb.title='КОЛЕНО · тап — повернуть после установки';
  eb.addEventListener('pointerdown',function(e){downShelfPipe(e,'elbow')});
  sh.appendChild(eb);
  sh.appendChild(txt('div','shint','ПОЛКА · СТАВЬ СЕКЦИЮ К СТЫКУ · ЛИШНЕЕ — ОБРАТНО НА ПОЛКУ<br>ПУТЬ ВЕДЁТСЯ С КОЛЕНАМИ, НЕ ПРЯМОЙ'));
 }else{
  sh.appendChild(txt('div','sdone','СДАННЫЕ<br>СТАДИИ'));
  sh.appendChild(txt('div','schip ok','ЦЕПЬ ✓'));
  sh.appendChild(txt('div','schip ok','ТРУБА ✓'));
  sh.appendChild(txt('div','schip','ЗВЁЗДЫ: '+(S.launched?S.stars:'—')));
  sh.appendChild(txt('div','shint','НОЧНАЯ СМЕНА '+LEVELS[S.lv].shift+' '+(S.launched?'СДАНА':'ГОТОВА К ПУСКУ')+' · ПОСЛЕ ПУСКА — УТРО<br>ПРОГРЕСС НОЧИ ИДЁТ ОТДЕЛЬНО ОТ ДНЯ'));
 }
}

// ---------- чипы ----------
function renderChips(){
 var lv=LEVELS[S.lv];
 var route='';
 if(S.stage===1)route='Маршрут: валы 2/2 · шестерни '+S.placed.length+'/'+S.gen.chain.n;
 else if(S.stage===2)route='Маршрут: секций '+S.path.length+'/'+S.gen.pipe.L+' · колен '+countElbows()+'/'+S.gen.pipe.bends;
 else route='Маршрут: секций '+S.gen.pipe.L+'/'+S.gen.pipe.L+' · звёзды '+(S.launched?S.stars:0)+'/3';
 $('chipRoute').textContent=route;
 $('chipNight').textContent='МАСТЕР • ночь '+lv.shift+'/15';
 var cm=$('chipMoves');
 cm.textContent='Ходы: '+S.moves+' · лимит '+S.limit;
 cm.className='lchip'+(S.dead?' red':'');
 $('chipHint').textContent=S.stage===1?'Тащи шестерню с полки • внахлёст нельзя • сняла — потяни к полке':
  S.stage===2?'Колено поворачивается тапом • секция встаёт только в стык':
  '3 звезды — уложился в минимум · 2 — почти · 1 — сдал';
 $('chipRight').textContent='НОЧНАЯ СМЕНА · ЦЕХ ШЕСТЕРЁН · ЛИСТ М'+(S.lv+1)+' · 1:1';
}
function countElbows(){var n=0;S.path.forEach(function(s){if(s.type==='elbow')n++});return n}

// ---------- подгон под viewport сборки ----------
function fit(){
 var f=$('fit'),wrap=$('fitwrap');
 var vp=document.getElementById('viewport');
 if(!f||!wrap||!vp)return;
 var w=1312,h=f.offsetHeight||760;
 var s=(window.VI_mobFit?VI_mobFit(vp,w,h):Math.min((vp.clientWidth-4)/w,(vp.clientHeight-4)/h,1.12));
 if(!isFinite(s)||s<=0.05)s=1;
 S.scale=s;
 f.style.transform='scale('+s+')';
 wrap.style.width=(w*s)+'px';
 wrap.style.height=(h*s)+'px';
 wrap.style.marginTop=Math.max(0,(vp.clientHeight-h*s)/2-4)+'px';
 var zc=$('zoomchip');if(zc)zc.textContent=Math.round(s*100)+'% · ПОДГОН';
}

// ---------- подсказка на поле ----------
function fieldHint(msg,ok){
 var f=document.querySelector('#'+(S.stage===1?'chainfield':'pipefield'));
 if(!f||!MOUNTED)return;
 var h=f.querySelector('#fhint');
 if(!h){h=el('div','fhint');h.id='fhint';f.appendChild(h)}
 h.textContent=msg;
 h.className='fhint'+(ok?' ok':'');
 h.style.display='block';
 if(S.hintTimer)clearTimeout(S.hintTimer);
 S.hintTimer=setTimeout(guard(function(){h.style.display='none'}),1900);
}

// ============================================================
//  ПЕРЕТАСКИВАНИЕ (мышь + палец; болванка-12)
// ============================================================
function fieldPos(e){
 var f=document.querySelector('#'+(S.stage===1?'chainfield':'pipefield'));
 if(!f)return null;
 var r=f.getBoundingClientRect();
 return {x:(e.clientX-r.left)/S.scale,y:(e.clientY-r.top)/S.scale,f:f,inField:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
}
function startDrag(info,e){
 dragClear();
 S.drag=info;
 S.drag.sx=e.clientX;S.drag.sy=e.clientY;S.drag.moved=0;S.drag.cand=null;
 var g=el('div','gdrag');
 if(S.drag.kind==='gear')g.innerHTML=gearSVG(S.drag.z,S.drag.ro);
 else if(S.drag.kind==='straight')g.innerHTML='<span style="position:relative;display:inline-block;width:70px;height:20px"><i class="seg" style="left:0;top:0;width:70px;height:20px"></i></span>';
 else g.innerHTML='<span style="display:inline-block;width:44px;height:44px">'+elbowSVG('E')+'</span>';
 document.body.appendChild(g);
 S.drag.el=g;
 moveDrag(e);
}
function moveDrag(e){
 var d=S.drag;if(!d)return;
 d.moved+=Math.abs(e.clientX-(d.lx||d.sx))+Math.abs(e.clientY-(d.ly||d.sy));
 d.lx=e.clientX;d.ly=e.clientY;
 d.el.style.left=(e.clientX)+'px';d.el.style.top=(e.clientY)+'px';
 d.el.style.transform='translate(-50%,-50%)';
 var fp=fieldPos(e);
 ghostClear();
 if(!fp||!fp.inField){d.cand=null;return}
 if(d.kind==='gear'){
  var b=bestSpot(fp,d.ro,d.exclIdx!==undefined?d.exclIdx:-1);
  d.cand=b;
  if(b){
   var gg=el('span','gearghost','left:'+(b.c.x-d.ro-3)+'px;top:'+(b.c.y-d.ro-3)+'px;width:'+(2*d.ro+6)+'px;height:'+(2*d.ro+6)+'px');
   gg.innerHTML=gearSVG(d.z,d.ro);
   fp.f.appendChild(gg);d.ghost=gg;
   var nx=b.c.x-b.n.x,ny=b.c.y-b.n.y,L=Math.sqrt(nx*nx+ny*ny)||1;
   var dot=el('i','mesh-ok','left:'+(b.n.x+nx/L*(b.n.r-4)-5)+'px;top:'+(b.n.y+ny/L*(b.n.r-4)-5)+'px');
   fp.f.appendChild(dot);d.dot=dot;
  }
 }else if(d.kind==='straight'||d.kind==='elbow'){
  var cl=nextCell();
  d.target=cl;
  if(cellFree(cl)){
   var left=cl.c*CELL,top=cl.r*CELL;
   if(d.kind==='straight'){
    var hor=(S.head.exit==='E'||S.head.exit==='W');
    var gh=el('div','ghost','left:'+(cl.c*CELL+(hor?0:8))+'px;top:'+(cl.r*CELL+(hor?8:0))+'px;width:'+(hor?CELL:18)+'px;height:'+(hor?18:CELL)+'px');
    fp.f.appendChild(gh);d.ghost=gh;
   }else{
    var entry=DIRS[S.head.exit].opp;
    var opts=elbowOptions(entry);
    var ge=el('span','gearghost','left:'+left+'px;top:'+top+'px;width:'+CELL+'px;height:'+CELL+'px');
    ge.innerHTML=elbowSVG(ELBMAP[entry+' '+opts[0]],'ghost');
    fp.f.appendChild(ge);d.ghost=ge;
   }
   d.free=true;
  }else{d.free=false}
 }
}
function ghostClear(){
 var d=S.drag;if(!d)return;
 if(d.ghost&&d.ghost.parentNode)d.ghost.parentNode.removeChild(d.ghost);
 if(d.dot&&d.dot.parentNode)d.dot.parentNode.removeChild(d.dot);
 d.ghost=null;d.dot=null;
}
function dragClear(){
 ghostClear();
 if(S.drag&&S.drag.el&&S.drag.el.parentNode)S.drag.el.parentNode.removeChild(S.drag.el);
 S.drag=null;
}
on(document,'pointermove',guard(function(e){if(S.drag)moveDrag(e)}));
on(document,'pointerup',guard(function(e){upAny(e)}));
on(document,'pointercancel',guard(function(){if(S.drag)dragClear()}));

// полка -> цепь
function downShelfGear(e,i){
 if(lock()||S.stage!==1)return;
 e.preventDefault();
 var item=S.shelf[i];
 startDrag({kind:'gear',ro:item.ro,z:ZOF[item.ro]||12,shelfIdx:i},e);
}
// полка -> труба
function downShelfPipe(e,type){
 if(lock()||S.stage!==2||S.pipeDoneFlag)return;
 e.preventDefault();
 startDrag({kind:type},e);
}
// снятие поставленной шестерни
function downPlacedGear(e,i){
 if(lock())return;
 e.preventDefault();
 var g=S.placed[i];
 S.dragPick={x:g.x,y:g.y};
 S.placed.splice(i,1);
 renderSheet();
 startDrag({kind:'gear',ro:g.ro,z:g.z,exclIdx:-1,pickFrom:S.dragPick},e);
}
// снятие/поворот секции трубы
function downPlacedSection(e,sg){
 if(lock()||S.stage!==2)return;
 e.preventDefault();
 if(S.pipeDoneFlag){fieldHint('ТРУБА УЖЕ ДОВЕДЕНА — ПУСК ЖДЁТ',true);return}
 startDrag({kind:'sect',sg:sg},e);
}
function upAny(e){
 var d=S.drag;
 if(!d)return;
 var wasTap=d.moved<9;
 if(d.kind==='gear'){
  var fp=fieldPos(e);
  if(d.cand){
   var same=d.pickFrom&&hyp(d.cand.c.x,d.cand.c.y,d.pickFrom.x,d.pickFrom.y)<6;
   S.placed.push({x:d.cand.c.x,y:d.cand.c.y,ro:d.ro,z:d.z});
   if(!same){S.moves++;afterMoves()}
   if(d.shelfIdx!==undefined)S.shelf.splice(d.shelfIdx,1);
   dragClear();
   checkChain();
   renderAll();
  }else{
   if(d.pickFrom){
    S.shelf.push({ro:d.ro});
    dragClear();renderAll();
    if(fp&&fp.inField)fieldHint(failReason(fp,d.ro));
   }else{
    dragClear();
    if(fp&&fp.inField)fieldHint(failReason(fp,d.ro));
    else renderAll();
   }
  }
 }else if(d.kind==='straight'||d.kind==='elbow'){
  if(d.free){
   placeSectionCore(d.kind==='elbow'?'elbow':'straight',d.kind==='elbow'?elbowOptions(DIRS[S.head.exit].opp)[0]:undefined);
  }else{
   var fp2=fieldPos(e);
   dragClear();
   if(fp2&&fp2.inField)fieldHint(cellFree(nextCell())?'СЕКЦИЯ СТАНЕТ ТОЛЬКО В СТЫК — ТАЩИ К КОНЦУ ТРУБЫ':'ЗДЕСЬ ПУТЬ НЕ ПРОЙДЁТ — МЕШАЕТ СТЕНА ИЛИ СЕКЦИЯ');
   else renderAll();
  }
  dragClear();
 }else if(d.kind==='sect'){
  var fp3=fieldPos(e);
  var last=S.path[S.path.length-1];
  var isLast=!!(last&&d.sg&&last.c===d.sg.c&&last.r===d.sg.r);
  if(wasTap){
   if(!isLast){
    if(fp3&&fp3.inField)fieldHint('СЕРЕДИНУ ПУТИ НЕ ПОВЕРНУТЬ — СНИМИ СЕКЦИИ С КОНЦА');
   }else if(last.type==='elbow'){
    var opts=elbowOptions(last.entry);
    last.exit=last.exit===opts[0]?opts[1]:opts[0];
    S.head.exit=last.exit;
    renderAll();
   }else{
    if(fp3&&fp3.inField)fieldHint('ПРЯМАЯ НЕ ПОВОРАЧИВАЕТСЯ — ОНА СТЫКУЕТСЯ САМА');
   }
  }else{
   if(isLast){
    removeLastSection();
    fieldHint('СЕКЦИЯ СНЯТА — ВЕРНУЛАСЬ НА ПОЛКУ',true);
   }else{
    if(fp3&&fp3.inField)fieldHint('СНИМАЙ С КОНЦА — СНАЧАЛА ПОСЛЕДНЮЮ СЕКЦИЮ');
   }
  }
  dragClear();
 }
}
function checkChain(){
 if(S.chainDoneFlag)return;
 if(chainConnected(chainNodes(-1))){
  S.chainDoneFlag=true;S.chainDoneAt=S.moves;S.chainLocked=true;
  T.chain=setTimeout(guard(function(){if(S.stage===1){S.stage=2;S.chainLocked=false;renderAll()}}),1200);
 }
}

// ============================================================
//  ТЕСТ-ХУКИ (автопрогон сборки)
// ============================================================
var __t={
 version:'5.0.12 · ночь-мастер (болванка-12)',
 nmLevel:function(i){loadLevel(i-1,0);return true},
 newVariant:function(){loadLevel(S.lv,S.variant+1);return true},
 state:function(){
  return {lv:LEVELS[S.lv].id,shift:LEVELS[S.lv].shift,stage:S.stage,moves:S.moves,min:S.min,limit:S.limit,
   dead:S.dead,launched:S.launched,stars:S.stars,chainDone:S.chainDoneFlag,pipeDone:S.pipeDoneFlag,
   placed:S.placed.length,need:S.gen.chain.n,path:S.path.length,L:S.gen.pipe.L,
   supply:S.supply,shelf:S.shelf.length,bends:S.gen.pipe.bends,head:{c:S.head.c,r:S.head.r,exit:S.head.exit}};
 },
 solveChain:function(){
  var ok=true,log=[];
  S.gen.chain.gears.forEach(function(g){
   var b=bestSpot({x:g.x+0.01,y:g.y},g.ro,-1);
   if(b&&hyp(b.c.x,b.c.y,g.x,g.y)<2){
    S.placed.push({x:g.x,y:g.y,ro:g.ro,z:g.z});
    S.moves++;
    log.push('g ok');
   }else{
    ok=false;
    log.push('g FAIL '+(b?('off='+hyp(b.c.x,b.c.y,g.x,g.y).toFixed(1)):'null'));
   }
  });
  var need=S.gen.chain.gears.map(function(g){return g.ro});
  need.forEach(function(ro){
   var k=S.shelf.findIndex(function(it){return it.ro===ro});
   if(k>=0)S.shelf.splice(k,1);
  });
  afterMoves();checkChain();renderAll();
  return {ok:ok,done:S.chainDoneFlag,log:log};
 },
 solvePipe:function(){
  var P=S.gen.pipe,ok=true;
  for(var i=S.path.length;i<P.path.length;i++){
   var cell=P.path[i];
   var exit=i<P.path.length-1?dirBetween(cell,P.path[i+1]):'E';
   var type=exit===S.head.exit?'straight':'elbow';
   if(!placeSectionCore(type,exit)){ok=false;break}
  }
  return ok&&S.pipeDoneFlag;
 },
 tapElbow:function(){
  var last=S.path[S.path.length-1];
  if(!last||last.type!=='elbow')return false;
  var opts=elbowOptions(last.entry);
  last.exit=last.exit===opts[0]?opts[1]:opts[0];
  S.head.exit=last.exit;
  renderAll();
  return true;
 },
 badGear:function(){
  var m=S.moves;
  var g0=S.gen.chain.gears[0];
  S.placed.push({x:g0.x,y:g0.y,ro:g0.ro,z:g0.z});
  var v=spotOk({x:g0.x,y:g0.y},30,null,chainNodes(-1));
  S.placed.pop();
  return {rejected:v!==true,movesUnchanged:S.moves===m,reason:v};
 },
 canPlaceAt:function(x,y,ro){return spotOk({x:x,y:y},ro,null,chainNodes(-1))===true},
 step:function(){
  var P=S.gen.pipe,i=S.path.length;
  if(i>=P.path.length)return {done:true};
  var cell=P.path[i];
  var exit=i<P.path.length-1?dirBetween(cell,P.path[i+1]):'E';
  var type=exit===S.head.exit?'straight':'elbow';
  var r=placeSectionCore(type,exit);
  return {ok:r,i:i,cell:cell,head:{c:S.head.c,r:S.head.r,exit:S.head.exit}};
 },
 genDebug:function(li,variant){
  var g=genLevel(li,variant);
  if(!g)return {ok:false,li:li,variant:variant};
  return {ok:true,n:g.chain.n,L:g.pipe.L,bends:g.pipe.bends,
   M:g.chain.M,R:g.chain.R,gears:g.chain.gears,obs:g.chain.obs.length,
   path:g.pipe.path,blocked:Object.keys(g.pipe.bl).length,
   straight:g.pipe.straight,elbowN:g.pipe.elbowN};
 },
 pusk:function(){pusk();return S.launched},
 moves:function(){return S.moves}
};

// ============================================================
//  МОНТИРОВАНИЕ / СНЯТИЕ
// ============================================================
function mount(el,opt){
 MOUNTED=true;
 el.innerHTML=SKEL;
 loadLevel(opt.li,opt.variant);
}
function unmount(){
 MOUNTED=false;
 BIND.forEach(function(b){try{b[0].removeEventListener(b[1],b[2])}catch(e){}});
 BIND=[];
 Object.keys(T).forEach(function(k){if(T[k]){clearTimeout(T[k]);T[k]=null}});
 if(S.hintTimer){clearTimeout(S.hintTimer);S.hintTimer=null}
 dragClear();
}
return {mount:mount,unmount:unmount,fit:fit,__t:__t,loadLevel:loadLevel};
})();
window.HR_NM=HR_NM;

/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — 5.0.12 · HR_NI — НОЧЬ · ИНЖЕНЕР (смены 12–15)
   Перенос одобренной болванки-13 (v5.0.9) один в один:
   всё ночи-мастера + карусель с четвёртой лампой «АВАРИЯ»;
   после пуска — СИРЕНА, срыв плановых шестерён (срыв бесплатный),
   пересборка, ПУСК-2; лишние с красной меткой «ЛИШНЯЯ»;
   НИ1 вызов с подсказкой -> НИ4 двойной вызов (ПУСК-3);
   лимит = минимум + запас инженера +2; звёзды 3/2/1 (2 — +1 ход).
   Отличия от болванки — только посадка в сборку (как у ночи-мастера).
   ============================================================ */
var HR_NI=(function(){

// ---------- утилиты (из болванки-13) ----------
function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
function hyp(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return Math.sqrt(dx*dx+dy*dy)}
function pad2(n){return (n<10?'0':'')+n}
function shuffle(r,arr){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function el(tag,cls,css){var e=document.createElement(tag);if(cls)e.className=cls;if(css)e.setAttribute('style',css);return e}
function txt(tag,cls,html){var e=el(tag,cls);e.innerHTML=html;return e}
function circleRect(c,rc){var cx=Math.max(rc.x,Math.min(c.x,rc.x+rc.w)),cy=Math.max(rc.y,Math.min(c.y,rc.y+rc.h));return hyp(c.x,c.y,cx,cy)}
function circleRectRot(c,rc){
 var cx=rc.x+rc.w/2,cy=rc.y+rc.h/2;
 var dx=c.x-cx,dy=c.y-cy;
 var a=-(rc.rot||0)*Math.PI/180;
 var rx=dx*Math.cos(a)-dy*Math.sin(a),ry=dx*Math.sin(a)+dy*Math.cos(a);
 var qx=Math.max(Math.abs(rx)-rc.w/2,0),qy=Math.max(Math.abs(ry)-rc.h/2,0);
 return Math.sqrt(qx*qx+qy*qy);
}
function dirBetween(a,b){if(b.c-a.c===1)return 'E';if(b.c-a.c===-1)return 'W';if(b.r-a.r===1)return 'S';return 'N'}

// ---------- svg шестерни и колена (из одобренных скринов б12/б13) ----------
function gearSVG(z,ro){
  var S=2*ro+6,h=ro+3,ri2=ro*0.80,d='';
  for(var i=0;i<z;i++){
    var st=2*Math.PI/z,a=i*st;
    var pt=function(ang,r){return (Math.cos(ang)*r).toFixed(2)+','+(Math.sin(ang)*r).toFixed(2)};
    d+='M'+pt(a+st*0.08,ri2)+'L'+pt(a+st*0.22,ro)+'L'+pt(a+st*0.42,ro)+'L'+pt(a+st*0.56,ri2)+'L'+pt(a+st*0.92,ri2);
  }
  var k=+(ro*0.22).toFixed(1);
  return '<svg width="'+S+'" height="'+S+'" viewBox="'+(-h)+' '+(-h)+' '+S+' '+S+'">'
    +'<circle r="'+ri2+'" fill="#47506a" stroke="#232b3e" stroke-width="1.6"/>'
    +'<path d="'+d+'" fill="#47506a" stroke="#232b3e" stroke-width="1.6"/>'
    +'<circle r="'+(ro*0.62).toFixed(1)+'" fill="none" stroke="#2a3348" stroke-width="2"/>'
    +'<circle r="'+(ro*0.52).toFixed(1)+'" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3"/>'
    +'<rect x="'+(-k)+'" y="'+(-k)+'" width="'+(2*k)+'" height="'+(2*k)+'" fill="none" stroke="#c9d2e2" stroke-width="2" transform="rotate(45)"/>'
    +'<circle r="'+(ro*0.08).toFixed(1)+'" fill="#c9d2e2"/></svg>';
}
var ELB={A:'M4,20 L14,20 Q22,20 22,28 L22,38',B:'M4,20 L14,20 Q22,20 22,12 L22,2',
C:'M36,20 L26,20 Q18,20 18,28 L18,38',D:'M36,20 L26,20 Q18,20 18,12 L18,2',
E:'M20,36 L20,26 Q20,18 28,18 L38,18',F:'M20,4 L20,14 Q20,22 28,22 L38,22',
G:'M20,36 L20,26 Q20,18 12,18 L2,18',H:'M20,4 L20,14 Q20,22 12,22 L2,22'};
function elbowSVG(t,mode){
  var p=ELB[t]||ELB.E;
  if(mode==='ghost')return '<svg width="100%" height="100%" viewBox="0 0 40 40"><path d="'+p+'" fill="none" stroke="#b3ab94" stroke-width="13" stroke-dasharray="5 4" stroke-linecap="round"/></svg>';
  var dark=mode==='hot'?'#b45309':'#232b3e',main=mode==='hot'?'#f59e0b':'#6a7690';
  return '<svg width="100%" height="100%" viewBox="0 0 40 40"><path d="'+p+'" fill="none" stroke="'+dark+'" stroke-width="17" stroke-linecap="round"/><path d="'+p+'" fill="none" stroke="'+main+'" stroke-width="12" stroke-linecap="round"/></svg>';
}
var ELBMAP={'W N':'B','W S':'A','E S':'C','E N':'D','S E':'E','N E':'F','S W':'G','N W':'H'};
var DIRS={E:{dx:1,dy:0,opp:'W'},W:{dx:-1,dy:0,opp:'E'},N:{dx:0,dy:-1,opp:'S'},S:{dx:0,dy:1,opp:'N'}};

// ---------- константы (болванка-13) ----------
var FW=408,FH=340,FHP=306,CELL=34,COLS=12,ROWS=9;
var MRO=28,MZ=14,RRO=30,RZ=16,ZAPAS=2,TOL=4.5;
var ZOF={24:12,30:16,36:20};
var SIZENAME={24:'МАЛАЯ',30:'СРЕДНЯЯ',36:'БОЛЬШАЯ'};
var LEVELS=[
 {id:'НИ1',shift:12,radii:[24,30,24,30,24],extra:[24],bend:true,kBend:2,
  a1:[-62,-46],a2:[-28,-14],M:[[60,74],[272,290]],Rz:[280,374,56,170],gap:-1,
  pipe:{bmin:3,bmax:4,kind:'stand'},
  alarm:{knock:[1],hint:true}},
 {id:'НИ2',shift:13,radii:[30,24,24,30,30],extra:[36,30],bend:true,kBend:2,
  a1:[-58,-42],a2:[-26,-14],M:[[60,74],[274,292]],Rz:[280,374,56,180],gap:-1,
  pipe:{bmin:4,bmax:6,kind:'standwall'},
  alarm:{knock:[1],hint:false}},
 {id:'НИ3',shift:14,radii:[30,24,24,30,30],extra:[36,30],bend:true,kBend:2,
  a1:[-58,-42],a2:[-26,-14],M:[[60,74],[274,292]],Rz:[280,374,56,180],gap:2,
  pipe:{bmin:5,bmax:7,kind:'clean'},
  alarm:{knock:[2],hint:false}},
 {id:'НИ4',shift:15,radii:[24,30,24,30,24],extra:[36,30,24],bend:true,kBend:2,
  a1:[-70,-55],a2:[-32,-18],M:[[56,70],[278,294]],Rz:[286,374,50,120],gap:2,
  pipe:{bmin:7,bmax:9,kind:'wall2stand'},
  alarm:{knock:[2,1],hint:false}}
];

// ---------- состояние ----------
var S={lv:0,variant:0,stage:1,moves:0,dead:false,launched:false,stars:0,
 chainDoneFlag:false,pipeDoneFlag:false,chainDoneAt:0,pipeDoneAt:0,chainLocked:false,
 puskN:0,puskAt:0,won:false,alarmOn:false,alarmPhase:0,knockedTotal:0,alarmTimer:null,
 gen:null,placed:[],shelf:[],path:[],head:null,supply:{straight:0,elbow:0},
 min:0,limit:0,scale:1,hintTimer:null,drag:null};
var MOUNTED=false,BIND=[];
var T={};/* таймеры */

function $(id){return document.getElementById(id)}
function on(target,type,fn){target.addEventListener(type,fn);BIND.push([target,type,fn])}
function guard(fn){return function(){if(!MOUNTED)return;return fn.apply(null,arguments)}}

// ============================================================
//  ГЕНЕРАТОР РАСКЛАДКИ + РЕШАТЕЛЬ (болванка-12)
// ============================================================
function genChain(rng,lv){
 for(var t=0;t<200;t++){
  var a1=ri(rng,lv.a1[0],lv.a1[1])*Math.PI/180;
  var a2=lv.bend?ri(rng,lv.a2[0],lv.a2[1])*Math.PI/180:a1;
  var u1={x:Math.cos(a1),y:Math.sin(a1)},u2={x:Math.cos(a2),y:Math.sin(a2)};
  var px=0,py=0,prev=MRO,pts=[];
  for(var i=0;i<lv.radii.length;i++){
   var u=(lv.bend&&i>=lv.kBend)?u2:u1;
   px+=u.x*(prev+lv.radii[i]);py+=u.y*(prev+lv.radii[i]);prev=lv.radii[i];
   pts.push({x:px,y:py,ro:lv.radii[i]});
  }
  var ul=(lv.bend&&lv.radii.length>=lv.kBend)?u2:u1;
  var Mx=ri(rng,lv.M[0][0],lv.M[0][1]),My=ri(rng,lv.M[1][0],lv.M[1][1]);
  var M={x:Mx,y:My},R={x:Mx+px+ul.x*(prev+RRO),y:My+py+ul.y*(prev+RRO)};
  if(R.x<lv.Rz[0]||R.x>lv.Rz[1]||R.y<lv.Rz[2]||R.y>lv.Rz[3])continue;
  var gears=pts.map(function(g){return {x:M.x+g.x,y:M.y+g.y,ro:g.ro,z:ZOF[g.ro]||12}});
  var ok=true;
  if(M.x-52<2||M.y-40<2||M.y+46>FH-2)ok=false;
  if(R.x+RRO+2>FW-2||R.y-RRO-24<2||R.y+38>FH-2)ok=false;
  gears.forEach(function(g){
   if(g.x-g.ro<4||g.x+g.ro>FW-4||g.y-g.ro<4||g.y+g.ro>FH-4)ok=false;
   if(circleRect(g,{x:M.x-52,y:M.y-20,w:64,h:40})<g.ro+2)ok=false;
   if(circleRect(g,{x:R.x-22,y:R.y+26,w:44,h:10})<g.ro+2)ok=false;
  });
  if(!ok)continue;
  var nodes=[{x:M.x,y:M.y,r:MRO}].concat(gears.map(function(g){return {x:g.x,y:g.y,r:g.ro}})).concat([{x:R.x,y:R.y,r:RRO}]);
  for(var a=0;a<nodes.length&&ok;a++)for(var b=a+1;b<nodes.length;b++){
   var d=hyp(nodes[a].x,nodes[a].y,nodes[b].x,nodes[b].y),s2=nodes[a].r+nodes[b].r;
   var edge=(b-a===1);
   if(edge){if(Math.abs(d-s2)>0.6){ok=false;break}}
   else if(d<s2+4){ok=false;break}
  }
  if(!ok)continue;
  var obs=[];
  if(lv.gap>=0){
   var gg=gears[lv.gap];
   var pg=lv.gap>0?gears[lv.gap-1]:{x:M.x,y:M.y};
   var ng=lv.gap<gears.length-1?gears[lv.gap+1]:{x:R.x,y:R.y};
   var dx=ng.x-pg.x,dy=ng.y-pg.y,L=Math.sqrt(dx*dx+dy*dy)||1;dx/=L;dy/=L;
   var ang=Math.atan2(dy,dx)*180/Math.PI;
   var pxp=-dy,pyp=dx,off=gg.ro+17;
   var mk=function(sg){var cx=gg.x+pxp*off*sg,cy=gg.y+pyp*off*sg;return {x:cx-20,y:cy-12,w:40,h:24,rot:ang}};
   obs=[mk(1),mk(-1)];
   for(var j=0;j<obs.length;j++){
    var obc=obs[j];
    if(obc.x+20<25||obc.y+12<25||obc.x+20>FW-25||obc.y+12>FH-25)ok=false;
   }
   if(ok)for(var j2=0;j2<gears.length;j2++){
    if(circleRectRot(gears[j2],obs[0])<gears[j2].ro+3||circleRectRot(gears[j2],obs[1])<gears[j2].ro+3){ok=false;break}
   }
   if(ok&&(circleRectRot({x:M.x,y:M.y},obs[0])<MRO+3||circleRectRot({x:M.x,y:M.y},obs[1])<MRO+3))ok=false;
   if(ok&&(circleRectRot({x:R.x,y:R.y},obs[0])<RRO+3||circleRectRot({x:R.x,y:R.y},obs[1])<RRO+3))ok=false;
   if(!ok)continue;
  }
  // план аварийного вызова: какие шестерни цепи срывать, по вызовам (болванка-13)
  var nG=gears.length,aidx=[];
  lv.alarm.knock.forEach(function(k){
   if(k===1){aidx.push([ri(rng,0,nG-1)])}
   else{var pr=[];for(var x2=0;x2<nG;x2++)for(var y2=x2+2;y2<nG;y2++)pr.push([x2,y2]);
    aidx.push(pr[ri(rng,0,pr.length-1)])}
  });
  return {M:M,R:R,gears:gears,obs:obs,n:gears.length,alarmIdx:aidx};
 }
 return null;
}

function genPipe(rng,lv){
 var P=lv.pipe;
 for(var t=0;t<500;t++){
  var rs=ri(rng,2,ROWS-3);
  var tx=ri(rng,8,COLS-2),ty=ri(rng,1,ROWS-3);
  var bl={},labels=[];
  function mk(c,r){bl[c+'_'+r]=1}
  for(var r=0;r<ROWS;r++)mk(0,r);
  for(var a=0;a<2;a++)for(var b=0;b<2;b++)mk(tx+a,ty+b);
  if(P.kind==='stand'){
   var oc=ri(rng,3,7),orr=ri(rng,1,ROWS-3),vert=rng()<.5;
   if(vert){mk(oc,orr);mk(oc,orr+1);}else{mk(oc,orr);mk(oc+1,orr);}
   labels.push({c:oc,r:orr,txt:'СТАНОК',vert:vert,len:2});
  }else if(P.kind==='wall'){
   var wc=ri(rng,4,Math.max(4,tx-3)),gr=ri(rng,1,ROWS-4);
   for(var r2=0;r2<ROWS;r2++){if(r2===gr||r2===gr+1)continue;mk(wc,r2)}
   labels.push({c:wc,r:gr,txt:'СТЕНА · ОБХОД',wall:1,gap:[gr,gr+1]});
  }else if(P.kind==='wall2'){
   var w1=ri(rng,3,4),w2=ri(rng,6,Math.max(6,tx-3)),g1=ri(rng,1,ROWS-4),g2=ri(rng,1,ROWS-4);
   for(var r3=0;r3<ROWS;r3++){if(r3!==g1&&r3!==g1+1)mk(w1,r3);if(r3!==g2&&r3!==g2+1)mk(w2,r3)}
   labels.push({c:w1,r:g1,txt:'ОБХОД 1',wall:1,gap:[g1,g1+1]});
   labels.push({c:w2,r:g2,txt:'ОБХОД 2',wall:1,gap:[g2,g2+1]});
  }else if(P.kind==='standwall'){
   // НИ2: станок + стена с обходом (болванка-13)
   var w3=ri(rng,4,Math.max(4,tx-3)),g3=ri(rng,1,ROWS-4);
   for(var r4=0;r4<ROWS;r4++){if(r4===g3||r4===g3+1)continue;mk(w3,r4)}
   labels.push({c:w3,r:g3,txt:'СТЕНА · ОБХОД',wall:1,gap:[g3,g3+1]});
   var o4=ri(rng,3,7),o4r=ri(rng,1,ROWS-3),v4=rng()<.5;
   if(o4===w3||o4+1===w3)continue;
   if(v4){mk(o4,o4r);mk(o4,o4r+1);}else{mk(o4,o4r);mk(o4+1,o4r);}
   labels.push({c:o4,r:o4r,txt:'СТАНОК',vert:v4,len:2});
  }else if(P.kind==='wall2stand'){
   // НИ4: два обхода + станок (болванка-13)
   var w5=ri(rng,3,4),w6=ri(rng,6,Math.max(6,tx-3)),g5=ri(rng,1,ROWS-4),g6=ri(rng,1,ROWS-4);
   for(var r5=0;r5<ROWS;r5++){if(r5!==g5&&r5!==g5+1)mk(w5,r5);if(r5!==g6&&r5!==g6+1)mk(w6,r5)}
   labels.push({c:w5,r:g5,txt:'ОБХОД 1',wall:1,gap:[g5,g5+1]});
   labels.push({c:w6,r:g6,txt:'ОБХОД 2',wall:1,gap:[g6,g6+1]});
   var o7=ri(rng,3,7),o7r=ri(rng,1,ROWS-3),v7=rng()<.5;
   if(o7===w5||o7+1===w5||o7===w6||o7+1===w6)continue;
   if(v7){mk(o7,o7r);mk(o7,o7r+1);}else{mk(o7,o7r);mk(o7+1,o7r);}
   labels.push({c:o7,r:o7r,txt:'СТАНОК',vert:v7,len:2});
  }
  var start={c:1,r:rs},goal={c:tx-1,r:ty};
  if(bl['1_'+rs]||bl[goal.c+'_'+goal.r])continue;
  var dist={},q=[start];dist[start.c+'_'+start.r]=0;
  while(q.length){
   var cur=q.shift(),cd=dist[cur.c+'_'+cur.r];
   ['E','W','N','S'].forEach(function(dk){
    var nc=cur.c+DIRS[dk].dx,nr=cur.r+DIRS[dk].dy,k=nc+'_'+nr;
    if(nc<0||nc>=COLS||nr<0||nr>=ROWS)return;if(bl[k])return;
    if(dist[k]===undefined){dist[k]=cd+1;q.push({c:nc,r:nr})}
   });
  }
  var gk=goal.c+'_'+goal.r;
  if(dist[gk]===undefined)continue;
  var path=[goal],cur2=goal,guard2=0;
  while(!(cur2.c===start.c&&cur2.r===start.r)&&guard2<80){
   guard2++;
   var opts=shuffle(rng,['E','W','N','S']).filter(function(dk){
    var nc=cur2.c+DIRS[dk].dx,nr=cur2.r+DIRS[dk].dy,k=nc+'_'+nr;
    if(nc<0||nc>=COLS||nr<0||nr>=ROWS)return false;
    if(bl[k])return false;
    return dist[k]===dist[cur2.c+'_'+cur2.r]-1;
   });
   if(!opts.length)break;
   cur2={c:cur2.c+DIRS[opts[0]].dx,r:cur2.r+DIRS[opts[0]].dy};
   path.push(cur2);
  }
  if(!(cur2.c===start.c&&cur2.r===start.r))continue;
  path.reverse();
  if(path.length<6||path.length>15)continue;
  var bends=0,prev='E';
  for(var i2=0;i2<path.length;i2++){
   var ex=i2<path.length-1?dirBetween(path[i2],path[i2+1]):'E';
   if(ex!==prev)bends++;
   prev=ex;
  }
  if(bends<P.bmin||bends>P.bmax)continue;
  return {rs:rs,tank:{tx:tx,ty:ty},bl:bl,labels:labels,path:path,bends:bends,
   straight:path.length-bends,elbowN:bends,inlet:{c:tx-1,r:ty,dir:'E'},L:path.length};
 }
 return null;
}

function genLevel(li,variant){
 var lv=LEVELS[li];
 for(var tries=0;tries<60;tries++){
  var rng=FEcore.rng(9173+1000*(li+1)+variant*97+tries*7919);
  var ch=genChain(rng,lv);
  if(!ch)continue;
  var pp=genPipe(rng,lv);
  if(!pp)continue;
  return {chain:ch,pipe:pp};
 }
 return null;
}

// ============================================================
//  ЗАГРУЗКА УРОВНЯ
// ============================================================
function loadLevel(li,variant,depth){
 var gen=genLevel(li,variant);
 if(!gen){if((depth||0)>40)return;loadLevel(li,variant+1,(depth||0)+1);return}
 var lv=LEVELS[li];
 S.lv=li;S.variant=variant;S.gen=gen;
 S.stage=1;S.moves=0;S.dead=false;S.launched=false;S.stars=0;
 S.chainDoneFlag=false;S.pipeDoneFlag=false;S.chainDoneAt=0;S.pipeDoneAt=0;S.chainLocked=false;
 S.placed=[];S.path=[];
 S.head={c:0,r:gen.pipe.rs,exit:'E'};
 S.supply={straight:gen.pipe.straight,elbow:gen.pipe.elbowN};
 S.min=gen.chain.n+gen.pipe.L+gen.chain.alarmIdx.reduce(function(s,c){return s+c.length},0);
 S.limit=S.min+ZAPAS;
 S.shelf=[];
 var rads=lv.radii.map(function(ro){return {ro:ro,extra:false}})
  .concat(lv.extra.map(function(ro){return {ro:ro,extra:true}}));
 S.shelf=shuffle(FEcore.rng(555+li*31+variant),rads);
 S.puskN=0;S.puskAt=0;S.won=false;S.alarmOn=false;S.alarmPhase=0;S.knockedTotal=0;
 if(S.alarmTimer){clearTimeout(S.alarmTimer);S.alarmTimer=null}
 renderAll();
}

// ============================================================
//  ЦЕПЬ: граф зацепов (болванка-12/13)
// ============================================================
function chainNodes(exclIdx){
 var ns=[{id:'M',x:S.gen.chain.M.x,y:S.gen.chain.M.y,r:MRO},
         {id:'R',x:S.gen.chain.R.x,y:S.gen.chain.R.y,r:RRO}];
 /* б13: принимает и одно число, и массив индексов (план срыва) */
 var ex=(exclIdx===null||exclIdx===undefined)?[]:(typeof exclIdx==='number'?[exclIdx]:exclIdx);
 S.placed.forEach(function(g,i){
  if(ex.indexOf(i)>=0)return;
  ns.push({id:'g'+i,x:g.x,y:g.y,r:g.ro,gi:i});
 });
 return ns;
}
function isMesh(a,b){var d=hyp(a.x,a.y,b.x,b.y);return Math.abs(d-(a.r+b.r))<=TOL}
function chainConnected(nodes){
 var seen={0:true},q=[0];
 while(q.length){
  var i=q.shift();
  if(nodes[i].id==='R')return true;
  nodes.forEach(function(n,j){
   if(seen[j])return;
   if(isMesh(nodes[i],n)){seen[j]=true;q.push(j)}
  });
 }
 return false;
}
function spotOk(c,ro,meshN,nodes){
 if(c.x-ro<4||c.x+ro>FW-4||c.y-ro<4||c.y+ro>FH-4)return 'ЗА ЛИСТОМ';
 for(var i=0;i<nodes.length;i++){
  var n=nodes[i];if(n===meshN)continue;
  if(hyp(c.x,c.y,n.x,n.y)<n.r+ro-TOL)return 'ВНАХЛЁСТ — НЕЛЬЗЯ';
 }
 if(meshN&&meshN.id!=='M'&&hyp(c.x,c.y,S.gen.chain.M.x,S.gen.chain.M.y)<22+ro+2)return 'МЕШАЕТ МОТОРУ';
 if(meshN&&meshN.id!=='R'&&hyp(c.x,c.y,S.gen.chain.R.x,S.gen.chain.R.y)<26+ro+2)return 'МЕШАЕТ ПРИЁМНИКУ';
 if(circleRect(c,{x:S.gen.chain.M.x-52,y:S.gen.chain.M.y-20,w:64,h:40})<ro+2)return 'МЕШАЕТ МОТОРУ';
 if(circleRect(c,{x:S.gen.chain.R.x-22,y:S.gen.chain.R.y+26,w:44,h:10})<ro+2)return 'МЕШАЕТ ПРИЁМНИКУ';
 for(var j=0;j<S.gen.chain.obs.length;j++){
  var ob=S.gen.chain.obs[j];
  var dd=ob.rot?circleRectRot(c,ob):circleRect(c,ob);
  if(dd<ro+3)return 'МЕШАЕТ СТАНИНЕ';
 }
 return true;
}
function bestSpot(p,ro,exclIdx){
 var nodes=chainNodes(exclIdx),best=null;
 for(var i=0;i<nodes.length;i++){
  var n=nodes[i];
  var dx=p.x-n.x,dy=p.y-n.y,L=Math.sqrt(dx*dx+dy*dy);
  if(L<8)continue;
  var c={x:n.x+dx/L*(n.r+ro),y:n.y+dy/L*(n.r+ro)};
  var v=spotOk(c,ro,n,nodes);
  if(v!==true)continue;
  var sc=hyp(c.x,c.y,p.x,p.y);
  if(!best||sc<best.sc)best={c:c,n:n,sc:sc};
 }
 return best;
}
function failReason(p,ro){
 var nodes=chainNodes(-1),reason='ТАЩИ К ЦЕПИ — ШЕСТЕРНЯ ВСТАЁТ ТОЛЬКО ЗА ЗУБ';
 for(var i=0;i<nodes.length;i++){
  var n=nodes[i],d=hyp(p.x,p.y,n.x,n.y);
  if(d<n.r+ro+46){
   var dx=p.x-n.x,dy=p.y-n.y,L=Math.sqrt(dx*dx+dy*dy)||1;
   var c={x:n.x+dx/L*(n.r+ro),y:n.y+dy/L*(n.r+ro)};
   var v=spotOk(c,ro,n,nodes);
   if(v!==true&&v!=='ЗА ЛИСТОМ'){reason=v}
   break;
  }
 }
 return reason;
}
function meshRing(c,ro){
 var nodes=chainNodes(-1);
 for(var i=0;i<nodes.length;i++){
  var n=nodes[i],d=hyp(c.x,c.y,n.x,n.y);
  if(Math.abs(d-(n.r+ro))<=TOL)return n;
 }
 return null;
}

// ============================================================
//  ТРУБА: секции (болванка-12)
// ============================================================
function keyOf(c,r){return c+'_'+r}
function nextCell(){return {c:S.head.c+DIRS[S.head.exit].dx,r:S.head.r+DIRS[S.head.exit].dy}}
function cellFree(cl){
 if(cl.c<0||cl.c>=COLS||cl.r<0||cl.r>=ROWS)return false;
 if(S.gen.pipe.bl[keyOf(cl.c,cl.r)])return false;
 for(var i=0;i<S.path.length;i++){if(S.path[i].c===cl.c&&S.path[i].r===cl.r)return false}
 return true;
}
function elbowOptions(entry){return ['N','E','S','W'].filter(function(s){return s!==entry&&s!==DIRS[entry].opp})}
function placeSectionCore(type,exit){
 var cl=nextCell();
 if(!cellFree(cl))return false;
 var entry=DIRS[S.head.exit].opp;
 if(type==='elbow'){
  if(exit===entry||exit===DIRS[entry].opp)return false;
 }else{
  exit=DIRS[entry].opp;
 }
 S.path.push({c:cl.c,r:cl.r,type:type,entry:entry,exit:exit});
 S.head={c:cl.c,r:cl.r,exit:exit};
 if(type==='elbow')S.supply.elbow--;else S.supply.straight--;
 S.moves++;afterMoves();
 if(S.head.c===S.gen.pipe.inlet.c&&S.head.r===S.gen.pipe.inlet.r&&S.head.exit===S.gen.pipe.inlet.dir){
  S.pipeDoneFlag=true;S.pipeDoneAt=S.moves;
  T.stage=setTimeout(guard(function(){if(S.stage===2){S.stage=3;renderAll()}}),1000);
 }
 renderAll();
 return true;
}
function removeLastSection(){
 if(!S.path.length)return false;
 var last=S.path.pop();
 if(last.type==='elbow')S.supply.elbow++;else S.supply.straight++;
 if(S.path.length){var p=S.path[S.path.length-1];S.head={c:p.c,r:p.r,exit:p.exit}}
 else{S.head={c:0,r:S.gen.pipe.rs,exit:'E'}}
 renderAll();
 return true;
}

// ============================================================
//  ХОДЫ / ЛИМИТ / ЗВЁЗДЫ / ПУСК (болванка-13)
// ============================================================
function afterMoves(){
 if(S.moves>S.limit){S.dead=true}
}
function calcStars(){
 if(S.moves<=S.min)return 3;
 if(S.moves<=S.min+1)return 2;
 return 1;
}
function pusk(){
 if(S.dead||S.won)return;
 if(S.stage===3&&!S.launched){
  S.launched=true;S.puskN=1;S.puskAt=S.moves;
  S.alarmTimer=setTimeout(guard(fireAlarm),1900);
  renderAll();return;
 }
 if(S.stage===4&&S.chainDoneFlag&&!S.alarmOn){
  S.puskN++;
  var calls=S.gen.chain.alarmIdx.length;
  if(S.puskN>calls){S.won=true;S.stars=calcStars();
   if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · НОЧЬ · ИНЖЕНЕР');
  }
  else{S.alarmTimer=setTimeout(guard(fireAlarm),1900)}
  renderAll();
 }
}
function lock(){return S.dead||S.chainLocked}

// ============================================================
//  АВАРИЙНЫЙ ВЫЗОВ: сирена, срыв шестерён цепи на полку (болванка-13)
// ============================================================
function pickKnock(call,k){
 var prefs=[];
 call.forEach(function(gi){
  var g=S.gen.chain.gears[gi],best=-1,bd=1e9;
  S.placed.forEach(function(p,i){
   if(p.ro!==g.ro)return;
   var d=hyp(p.x,p.y,g.x,g.y);if(d<bd){bd=d;best=i}
  });
  if(best>=0&&prefs.indexOf(best)<0)prefs.push(best);
 });
 var others=[];
 S.placed.forEach(function(p,i){if(prefs.indexOf(i)<0)others.push(i)});
 others.sort(function(a,b){
  return hyp(S.placed[a].x,S.placed[a].y,S.gen.chain.M.x,S.gen.chain.M.y)
        -hyp(S.placed[b].x,S.placed[b].y,S.gen.chain.M.x,S.gen.chain.M.y);
 });
 var res=prefs.slice();
 while(res.length<Math.max(k,1)&&others.length&&chainConnected(chainNodes(res)))res.push(others.shift());
 var guardN=0;
 while(chainConnected(chainNodes(res))&&others.length&&res.length<5&&guardN<8){
  res.push(others.shift());guardN++;
 }
 return res;
}
function fireAlarm(){
 if(S.dead||S.won)return;
 if(S.alarmTimer){clearTimeout(S.alarmTimer);S.alarmTimer=null}
 if(S.stage!==3&&S.stage!==4)return;
 var call=S.gen.chain.alarmIdx[Math.min(S.alarmPhase,S.gen.chain.alarmIdx.length-1)]||[];
 var idxs=pickKnock(call,call.length);
 if(!idxs.length)return;
 S.knockedNow=[];
 idxs.sort(function(a,b){return b-a}).forEach(function(pi){
  var g=S.placed[pi];
  S.knockedNow.push({x:g.x,y:g.y,ro:g.ro,z:g.z});
  S.shelf.push({ro:g.ro,knocked:true});
  S.placed.splice(pi,1);
 });
 S.chainDoneFlag=false;
 S.alarmOn=true;S.stage=4;S.alarmPhase++;S.knockedTotal++;
 renderAll();
}

// ============================================================
//  РЕНДЕР (болванка-12; скелет листа — из p2)
// ============================================================
function renderAll(){
 if(!MOUNTED)return;
 renderLvbar();renderSheet();renderChips();fit();
}

var SKEL=
'<div class="fitwrap" id="fitwrap"><div class="fit" id="fit">'+
'<div class="screen" id="hrs1">'+
 '<div class="sheetwrap">'+
  '<div class="loop"><i class="ar a1"></i><i class="ar a2"></i></div>'+
  '<div class="sheet">'+
   '<div class="shead">'+
    '<div><b>ЦЕХ ШЕСТЕРЁН · <em>НОЧЬ · ИНЖЕНЕР</em> · <span id="shshift">СМЕНА 12</span></b><span id="sh-sub"></span></div>'+
    '<div class="zoom" id="zoomchip">100%</div>'+
   '</div>'+
   '<div class="sbody" id="sbody"></div>'+
   '<div class="shelf" id="shelf"></div>'+
   '<div class="stamp" id="stamp">НОЧНОЙ ЧЕРТЁЖ · ФЕ-М1 · СМЕНА 12</div>'+
   '<div class="banner" id="banner" style="display:none"></div>'+
  '</div>'+
 '</div>'+
 '<div class="lvbar" id="lvbar"></div>'+
 '<div class="chips">'+
  '<div class="lchip" id="chipRoute"></div>'+
  '<div class="lchip" id="chipNight"></div>'+
  '<div class="lchip" id="chipMoves"></div>'+
  '<div class="lchip" id="chipHint"></div>'+
  '<div class="rchip" id="chipRight"></div>'+
 '</div>'+
'</div>'+
'</div></div>';

function renderLvbar(){
 var b=$('lvbar');if(!b)return;
 b.innerHTML='';
 var rb=el('button','lvbtn act');rb.textContent='СБРОС · ТА ЖЕ СМЕНА ЗАНОВО';
 rb.onclick=guard(function(){loadLevel(S.lv,S.variant)});
 b.appendChild(rb);
 var info=txt('span','lvinfo','НОЧЬ · ИНЖЕНЕР · ЦЕПЬ → ТРУБА → ПУСК → АВАРИЯ · РЕШАТЕЛЬ СЧИТАЕТ ЛИМИТ');
 b.appendChild(info);
}

function subText(){
 var lv=LEVELS[S.lv];
 if(S.stage===1){
  if(S.chainDoneFlag)return 'цепь замкнулась — оба вала крутятся, мотор тянет цепь до приёмника';
  if(S.placed.length)return S.placed.length+' из '+S.gen.chain.n+' встали в зацепление — закрой зазор до приёмника';
  return 'два вала стоят где угодно — тащи шестерни с полки и замкни их в одну цепь';
 }
 if(S.stage===2){
  if(S.pipeDoneFlag)return 'труба доведена до приёмника — секция к секции, стык к стыку';
  return 'труба ведётся секциями по листу — колено поворачивает путь, ткнул в пустоту — не встанет';
 }
 if(S.stage===3){
  if(S.launched)return 'пуск дан — слушай цех: у инженера после пуска бывает аварийный вызов';
  return 'всё собрано — жми ПУСК, включай станок и слушай цех';
 }
 if(S.won)return 'вызов отработан — смена сдана, после ПУСК-'+S.puskN+' — утро';
 if(S.alarmOn)return 'сирена! решатель сорвал шестерню цепи — верни её в зацеп, труба остаётся горячей';
 return 'цепь снова крутится — жми ПУСК-'+(S.puskN+1)+', вызов почти отработан';
}

function renderSheet(){
 var lv=LEVELS[S.lv],gen=S.gen;
 $('shshift').textContent='СМЕНА '+lv.shift;
 $('sh-sub').textContent=subText();
 var sb=$('sbody');sb.innerHTML='';
 if(S.stage===1)sb.appendChild(bigChain());
 else if(S.stage===2)sb.appendChild(bigPipe());
 else if(S.stage===3)sb.appendChild(bigPusk());
 else sb.appendChild(bigAlarm());
 sb.appendChild(rcol());
 renderShelf();
 var st=$('stamp');
 if(S.won){st.className='stamp win';st.textContent='СМЕНА СДАНА · ФЕ-М'+(S.lv+1)+' · НОЧЬ'}
 else{st.className='stamp';st.textContent='НОЧНОЙ ЧЕРТЁЖ · ФЕ-М'+(S.lv+1)+' · СМЕНА '+lv.shift}
 var bn=$('banner');
 if(S.dead){bn.style.display='block';bn.className='banner';
  bn.innerHTML='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>ходов: '+S.moves+' · лимит: '+S.limit+' · жми «СБРОС» внизу — раскладка решаемая</small>'}
 else bn.style.display='none';
}

// ---------- большая карточка: ЦЕПЬ ----------
function bigChain(){
 var gen=S.gen.chain;
 var card=el('div','card active big');
 var tt=el('div','ctitle');
 tt.innerHTML='<span class="badge">1</span> <b>МЕХАНИЧЕСКАЯ ЦЕПЬ</b>';
 card.appendChild(tt);
 var cs=el('div','csub');
 cs.textContent=S.chainDoneFlag?'цепь замкнулась — оба вала крутятся':
  (S.placed.length?S.placed.length+' из '+gen.n+' встали в зацепление — закрой зазор до приёмника':
  'два вала стоят где угодно — тащи шестерни с полки и замкни их в одну цепь');
 card.appendChild(cs);
 var frow=el('div','frow');
 var f=el('div','field','width:'+FW+'px;height:'+FH+'px');f.id='chainfield';
 var m=el('div','shaft','left:'+gen.M.x+'px;top:'+gen.M.y+'px');
 m.innerHTML='<div class="mlab">▶ ВЕДУЩИЙ · МОТОР</div><div class="motor" style="left:-52px;top:-20px;position:absolute"></div>'
  +'<div class="axle" style="width:44px;height:44px;left:-22px;top:-22px"></div>';
 var mg=el('span','gspan','left:'+(-MRO-3)+'px;top:'+(-MRO-3)+'px;width:'+(2*MRO+6)+'px;height:'+(2*MRO+6)+'px');
 mg.innerHTML='<span class="gwrap'+(S.chainDoneFlag?' gspin':'')+'" style="--T:'+(MZ*0.16)+'s">'+gearSVG(MZ,MRO)+'</span>';
 m.appendChild(mg);
 if(S.chainDoneFlag){var sp=el('i','spin','width:'+(2*MRO+20)+'px;height:'+(2*MRO+20)+'px;left:'+(-MRO-10)+'px;top:'+(-MRO-10)+'px');m.appendChild(sp)}
 f.appendChild(m);
 var rc=el('div','shaft','left:'+gen.R.x+'px;top:'+gen.R.y+'px');
 rc.innerHTML='<div class="rlab'+(S.chainDoneFlag?' g':'')+'">● ПРИЁМНИК · СТАНОК</div>'
  +'<div class="stand" style="left:-22px;top:26px"></div>'
  +'<div class="axle" style="width:52px;height:52px;left:-26px;top:-26px"></div>';
 var rg=el('span','gspan','left:'+(-RRO-3)+'px;top:'+(-RRO-3)+'px;width:'+(2*RRO+6)+'px;height:'+(2*RRO+6)+'px');
 rg.innerHTML='<span class="gwrap'+(S.chainDoneFlag?' gspinc':'')+'" style="--T:'+(RZ*0.16)+'s">'+gearSVG(RZ,RRO)+'</span>';
 rc.appendChild(rg);
 if(S.chainDoneFlag){var sp2=el('i','spin g','width:'+(2*RRO+20)+'px;height:'+(2*RRO+20)+'px;left:'+(-RRO-10)+'px;top:'+(-RRO-10)+'px');rc.appendChild(sp2)}
 f.appendChild(rc);
 gen.obs.forEach(function(ob){
  f.appendChild(el('div','cblock','left:'+ob.x+'px;top:'+ob.y+'px;width:'+ob.w+'px;height:'+ob.h+'px;'+(ob.rot?('transform:rotate('+ob.rot.toFixed(1)+'deg)'):'')));
 });
 if(!S.placed.length&&!S.chainDoneFlag){
  f.appendChild(el('div','hint','left:16px;top:14px')).textContent='ЗАМКНИ ЦЕПЬ: ВАЛ ▶ → ● ПРИЁМНИК';
 }
 var spinDir=spinMap();
 S.placed.forEach(function(g,i){
  var w=2*g.ro+6;
  var gs=el('span','gspan gplace'+(spinDir[i]!==undefined?' sel':''),'left:'+(g.x-g.ro-3)+'px;top:'+(g.y-g.ro-3)+'px;width:'+w+'px;height:'+w+'px');
  var cls='';
  if(spinDir[i]!==undefined)cls=spinDir[i]?' gspin':' gspinc';
  gs.innerHTML='<span class="gwrap'+cls+'" style="--T:'+(g.z*0.16)+'s">'+gearSVG(g.z,g.ro)+'</span>';
  gs.title=SIZENAME[g.ro]+' · Z='+g.z;
  f.appendChild(gs);
  gs.addEventListener('pointerdown',function(e){downPlacedGear(e,i)});
 });
 if(!S.chainDoneFlag){
  f.appendChild(el('div','fhint','display:none')).id='fhint';
 }
 var minis=el('div','minis');
 minis.innerHTML=
  '<div class="mini"><span style="display:inline-block;width:44px;height:44px;position:relative;vertical-align:middle">'+gearSVG(10,20)+'<span class="mesh-ok" style="right:-4px;top:0"></span></span><div class="mt">ЗАЦЕПЛЕНИЕ — ВСТАЁТ ЗА ЗУБ</div><div class="ms">соседняя крутится в другую сторону</div></div>'
 +'<div class="mini"><span style="display:inline-block;width:40px;height:40px;vertical-align:middle">'+gearSVG(10,18)+'</span> <span style="display:inline-block;width:40px;height:40px;vertical-align:middle">'+gearSVG(10,18)+'</span><div class="mt">ВНАХЛЁСТ — НЕЛЬЗЯ</div><div class="ms">шестерня не встанет на другую</div></div>'
 +'<div class="mini"><div class="mt" style="font-size:12.5px">ХОДОВ: '+S.moves+' · ЛИМИТ '+S.limit+'</div><div class="ms">лимит считает решатель: минимум '+S.min+' + запас инженера '+ZAPAS+'</div></div>';
 frow.appendChild(f);frow.appendChild(minis);
 card.appendChild(frow);
 return card;
}
function spinMap(){
 if(!S.chainDoneFlag)return {};
 var nodes=chainNodes(-1),depth={},q=[0];depth[0]=0;
 while(q.length){
  var i=q.shift();
  nodes.forEach(function(n,j){
   if(depth[j]!==undefined)return;
   if(isMesh(nodes[i],n)){depth[j]=depth[i]+1;q.push(j)}
  });
 }
 var map={};
 S.placed.forEach(function(g,i){
  var idx=nodes.findIndex(function(n){return n.gi===i});
  if(idx>=0&&depth[idx]!==undefined)map[i]=depth[idx]%2===1;
 });
 return map;
}

// ---------- большая карточка: ТРУБА ----------
function bigPipe(){
 var gen=S.gen.pipe;
 var card=el('div','card active big');
 var tt=el('div','ctitle');
 tt.innerHTML='<span class="badge">2</span> <b>ТРУБОПРОВОД С КОЛЕНАМИ</b>';
 card.appendChild(tt);
 var cs=el('div','csub');
 cs.textContent=S.pipeDoneFlag?'труба доведена до приёмника — секция к секции, стык к стыку':
  'веди путь от патрубка к приёмнику — секция к секции, стык к стыку';
 card.appendChild(cs);
 var frow=el('div','frow');
 var f=el('div','field','width:'+FW+'px;height:'+FHP+'px');f.id='pipefield';
 f.appendChild(el('div','aggr','left:0;top:'+((gen.rs-1)*CELL)+'px;width:54px;height:'+(3*CELL)+'px;font-size:12.5px')).textContent='АГРЕГАТ';
 f.appendChild(el('i','stub','left:34px;top:'+(gen.rs*CELL+8)+'px'));
 f.appendChild(el('div','fromlab','left:6px;top:'+((gen.rs-1)*CELL-16)+'px')).textContent='ОТ ПАТРУБКА ▲';
 gen.labels.forEach(function(lb){
  if(lb.wall){
   for(var r=0;r<ROWS;r++){
    if(lb.gap.indexOf(r)>=0)continue;
    f.appendChild(el('div','cblock','left:'+(lb.c*CELL+4)+'px;top:'+(r*CELL+4)+'px;width:'+(CELL-8)+'px;height:'+(CELL-8)+'px'));
   }
   f.appendChild(el('div','fromlab','left:'+(lb.c*CELL-34)+'px;top:'+(lb.gap[0]*CELL+7)+'px')).textContent=lb.txt;
  }else{
   var w=lb.vert?CELL:2*CELL,h=lb.vert?2*CELL:CELL;
   f.appendChild(el('div','cblock','left:'+(lb.c*CELL+2)+'px;top:'+(lb.r*CELL+2)+'px;width:'+w+'px;height:'+h+'px')).textContent=lb.txt;
  }
 });
 f.appendChild(el('div','tank','left:'+(gen.tank.tx*CELL)+'px;top:'+(gen.tank.ty*CELL)+'px;width:'+(2*CELL)+'px;height:'+(2*CELL)+'px')).textContent='ПРИЁМНИК · БАК';
 f.appendChild(el('i','','position:absolute;left:'+(gen.tank.tx*CELL-8)+'px;top:'+(gen.tank.ty*CELL+13)+'px;width:10px;height:9px;background:#39445c;border:1.5px solid #232b3e;border-radius:2px'));
 f.appendChild(el('div','fromlab','left:'+Math.min(gen.tank.tx*CELL-8,FW-80)+'px;top:'+(gen.tank.ty*CELL+2*CELL+4)+'px')).textContent='К БАКУ ▼';
 var hot=S.launched;
 S.path.forEach(function(sg){
  if(sg.type==='straight'){
   var hor=(sg.entry==='W'||sg.entry==='E');
   var st=el('div','seg'+(hor?'':' v')+(hot?' hot':''),
    'left:'+(sg.c*CELL+(hor?0:8))+'px;top:'+(sg.r*CELL+(hor?8:0))+'px;width:'+(hor?CELL:18)+'px;height:'+(hor?18:CELL)+'px');
   st.title='ПРЯМАЯ · потяни в сторону — снимется (только последнюю)';
   st.addEventListener('pointerdown',function(e){downPlacedSection(e,sg)});
   f.appendChild(st);
  }else{
   var pe=el('span','','position:absolute;left:'+(sg.c*CELL)+'px;top:'+(sg.r*CELL)+'px;width:'+CELL+'px;height:'+CELL+'px;cursor:pointer');
   pe.innerHTML=elbowSVG(ELBMAP[sg.entry+' '+sg.exit],hot?'hot':'');
   pe.title='КОЛЕНО · тап — повернуть';
   pe.addEventListener('pointerdown',function(e){downPlacedSection(e,sg)});
   f.appendChild(pe);
  }
 });
 if(S.pipeDoneFlag){
  f.appendChild(el('div','seg'+(hot?' hot':''),'left:'+(gen.tank.tx*CELL-10)+'px;top:'+(gen.tank.ty*CELL+8)+'px;width:12px;height:18px'));
 }
 f.appendChild(el('div','fhint','display:none')).id='fhint';
 var minis=el('div','minis');
 minis.innerHTML=
  '<div class="mini"><span style="position:relative;display:inline-block;width:50px;height:24px"><i class="seg" style="left:0;top:0;width:50px;height:20px"></i></span><div class="mt">КОЛЕНО — ТАП: ПОВОРОТ</div><div class="ms">поворачивает путь на 90°</div></div>'
 +'<div class="mini"><span style="position:relative;display:inline-block;width:50px;height:24px"><i class="seg" style="left:0;top:0;width:50px;height:20px"></i></span><div class="mt">ПРЯМАЯ — СТЫК К СТЫКУ</div><div class="ms">ткнул в пустоту — секция не встанет</div></div>'
 +'<div class="mini"><div class="mt" style="font-size:12.5px">ХОДОВ: '+S.moves+' · ЛИМИТ '+S.limit+'</div><div class="ms">секция на место = один ход · минимум '+S.min+'</div></div>';
 frow.appendChild(f);frow.appendChild(minis);
 card.appendChild(frow);
 return card;
}

// ---------- большая карточка: ПУСК (болванка-13) ----------
function bigPusk(){
 var card=el('div','card active big');
 var tt=el('div','ctitle');
 tt.innerHTML='<span class="badge">3</span> <b>ПУСК</b>';
 card.appendChild(tt);
 var cs=txt('div','csub',S.launched?'пуск дан — слушай цех':'всё собрано — включай смену');
 card.appendChild(cs);
 var conv=el('div','conv'+(S.launched?' hot':''));
 var nb=S.launched?4:3;
 for(var i=0;i<nb;i++)conv.appendChild(el('i','cbox','left:'+(16+i*36)+'px'));
 card.appendChild(conv);
 if(S.launched){
  card.appendChild(txt('div','after','ПУСК ДАН · СТАНОК РАБОТАЕТ · ТРУБА ГОРЯЧАЯ · СЛУШАЙ ЦЕХ — У ИНЖЕНЕРА ПОСЛЕ ПУСКА БЫВАЕТ ВЫЗОВ'));
 }else{
  var pb2=el('div','','text-align:center;margin-top:10px');
  var b=el('button','pusk on','');b.textContent='ПУСК';
  b.onclick=guard(function(e){e&&e.preventDefault();pusk()});
  pb2.appendChild(b);
  card.appendChild(pb2);
  card.appendChild(txt('div','after','ЦЕПЬ КРУТИТСЯ · ТРУБА ДОВЕДЕНА — ЖМИ ПУСК'));
 }
 return card;
}

// ---------- поле стадии 4: цепь после срыва (болванка-13) ----------
function alarmField(){
 var gen=S.gen.chain,lv=LEVELS[S.lv];
 var f=el('div','field','width:'+FW+'px;height:'+FH+'px');f.id='chainfield';
 var m=el('div','shaft','left:'+gen.M.x+'px;top:'+gen.M.y+'px');
 m.innerHTML='<div class="mlab'+(S.alarmOn?' dim':'')+'">▶ ВЕДУЩИЙ · МОТОР</div><div class="motor" style="left:-52px;top:-20px;position:absolute"></div>'
  +'<div class="axle" style="width:44px;height:44px;left:-22px;top:-22px"></div>';
 var mg=el('span','gspan','left:'+(-MRO-3)+'px;top:'+(-MRO-3)+'px;width:'+(2*MRO+6)+'px;height:'+(2*MRO+6)+'px');
 mg.innerHTML='<span class="gwrap'+(S.chainDoneFlag?' gspin':'')+'" style="--T:'+(MZ*0.16)+'s">'+gearSVG(MZ,MRO)+'</span>';
 m.appendChild(mg);
 if(S.chainDoneFlag){var sp=el('i','spin','width:'+(2*MRO+20)+'px;height:'+(2*MRO+20)+'px;left:'+(-MRO-10)+'px;top:'+(-MRO-10)+'px');m.appendChild(sp)}
 f.appendChild(m);
 var rc=el('div','shaft','left:'+gen.R.x+'px;top:'+gen.R.y+'px');
 rc.innerHTML='<div class="rlab'+(S.alarmOn?' red':(S.chainDoneFlag?' g':''))+'">'+(S.alarmOn?'● ПРИЁМНИК<br>ОСТАНОВИЛСЯ':'● ПРИЁМНИК · СТАНОК')+'</div>'
  +'<div class="stand" style="left:-22px;top:26px"></div>'
  +'<div class="axle" style="width:52px;height:52px;left:-26px;top:-26px"></div>';
 var rg=el('span','gspan','left:'+(-RRO-3)+'px;top:'+(-RRO-3)+'px;width:'+(2*RRO+6)+'px;height:'+(2*RRO+6)+'px');
 rg.innerHTML='<span class="gwrap'+(S.chainDoneFlag?' gspinc':'')+'" style="--T:'+(RZ*0.16)+'s">'+gearSVG(RZ,RRO)+'</span>';
 rc.appendChild(rg);
 if(S.chainDoneFlag){var sp2=el('i','spin g','width:'+(2*RRO+20)+'px;height:'+(2*RRO+20)+'px;left:'+(-RRO-10)+'px;top:'+(-RRO-10)+'px');rc.appendChild(sp2)}
 f.appendChild(rc);
 gen.obs.forEach(function(ob){
  f.appendChild(el('div','cblock','left:'+ob.x+'px;top:'+ob.y+'px;width:'+ob.w+'px;height:'+ob.h+'px;'+(ob.rot?('transform:rotate('+ob.rot.toFixed(1)+'deg)'):'')));
 });
 // подсказка первого вызова (НИ1): место зацепа подсвечено
 if(S.alarmOn&&lv.alarm.hint){
  var call=S.gen.chain.alarmIdx[Math.max(0,S.alarmPhase-1)]||[];
  call.forEach(function(gi){
   var g=S.gen.chain.gears[gi];
   f.appendChild(el('div','gapmark','left:'+(g.x-g.ro-7)+'px;top:'+(g.y-g.ro-7)+'px;width:'+(2*g.ro+14)+'px;height:'+(2*g.ro+14)+'px'));
  });
  f.appendChild(el('div','hint','left:16px;top:14px')).textContent='ВЕРНИ ШЕСТЕРНЮ В ПОДСВЕЧЕННЫЙ ЗАЦЕП';
 }
 var spinDir=spinMap();
 S.placed.forEach(function(g,i){
  var w=2*g.ro+6;
  var gs=el('span','gspan gplace'+(spinDir[i]!==undefined?' sel':''),'left:'+(g.x-g.ro-3)+'px;top:'+(g.y-g.ro-3)+'px;width:'+w+'px;height:'+w+'px');
  var cls='';
  if(spinDir[i]!==undefined)cls=spinDir[i]?' gspin':' gspinc';
  gs.innerHTML='<span class="gwrap'+cls+'" style="--T:'+(g.z*0.16)+'s">'+gearSVG(g.z,g.ro)+'</span>';
  gs.title=SIZENAME[g.ro]+' · Z='+g.z;
  f.appendChild(gs);
  gs.addEventListener('pointerdown',function(e){downPlacedGear(e,i)});
 });
 if(!S.chainDoneFlag){f.appendChild(el('div','fhint','display:none')).id='fhint'}
 return f;
}

// ---------- большая карточка: АВАРИЙНЫЙ ВЫЗОВ (стадия 4, болванка-13) ----------
function bigAlarm(){
 var card=el('div','card active big');
 var tt=el('div','ctitle');
 if(S.won){
  tt.innerHTML='<span class="badge" style="background:#2fae62">4</span> <b>ПУСК-'+S.puskN+' — СМЕНА СДАНА</b>';
  card.appendChild(tt);
  card.appendChild(txt('div','csub','вызов отработан — цех работает'));
  card.appendChild(txt('div','okbanner','ВЫЗОВ ОТРАБОТАН — СМЕНА СДАНА · '+S.stars+' ЗВЕЗДЫ · ходов: '+S.moves+' · минимум решателя: '+S.min)) ;
  var ss='';for(var si=0;si<S.stars;si++)ss+='★ ';
  card.appendChild(txt('div','stars',ss));
  var conv=el('div','conv hot');
  for(var ci=0;ci<4;ci++)conv.appendChild(el('i','cbox','left:'+(16+ci*36)+'px'));
  card.appendChild(conv);
  var pv=el('div','','position:relative;height:66px;margin:8px 6px 2px');
  pv.innerHTML='<div class="seg hot" style="left:10px;top:38px;width:96px;height:20px"></div>'
   +'<span style="position:absolute;left:104px;top:20px;width:40px;height:40px">'+elbowSVG('E','hot')+'</span>'
   +'<div class="seg hot v" style="left:120px;top:6px;width:20px;height:34px"></div>'
   +'<span style="position:absolute;left:180px;top:12px;width:'+(2*28+6)+'px;height:'+(2*28+6)+'px"><span class="gwrap gspin" style="--T:'+(MZ*0.16)+'s">'+gearSVG(MZ,MRO)+'</span></span>'
   +'<span style="position:absolute;left:240px;top:26px;width:'+(2*24+6)+'px;height:'+(2*24+6)+'px"><span class="gwrap gspinc" style="--T:'+(12*0.16)+'s">'+gearSVG(12,24)+'</span></span>';
  card.appendChild(pv);
  var pb=el('div','','text-align:center;margin-top:8px');
  pb.innerHTML='<button class="pusk on">ПУСК-'+S.puskN+' ДАН</button>';
  card.appendChild(pb);
  card.appendChild(txt('div','after','СТАНОК РАБОТАЕТ · ТРУБА ГОРЯЧАЯ · ЦЕПЬ КРУТИТСЯ · ВЫЗОВ ЗАКРЫТ'));
  return card;
 }
 var knocked=S.shelf.filter(function(it){return it.knocked});
 tt.innerHTML=S.alarmOn
  ?'<span class="badge" style="background:#e34a3f">4</span> <b>АВАРИЙНЫЙ ВЫЗОВ</b>'
  :'<span class="badge" style="background:#2fae62">4</span> <b>ЦЕПЬ ВСТАЛА — ЖМИ ПУСК-'+(S.puskN+1)+'</b>';
 card.appendChild(tt);
 card.appendChild(txt('div','csub',S.alarmOn
  ?(knocked.length>1
    ?'решатель сорвал '+knocked.length+' шестерни — они вернулись на полку, труба остаётся горячей'
    :'решатель сорвал шестерню Z='+(ZOF[knocked[0]?knocked[0].ro:24]||12)+' — она вернулась на полку, труба остаётся горячей')
  :'цепь снова в зацепе — цех оживает, вызов почти закрыт'));
 var bn=el('div',S.alarmOn?'albanner':'albanner ok');
 bn.textContent=S.alarmOn?'АВАРИЙНЫЙ ВЫЗОВ · ПРИВОД СНЯТ — ПЕРЕСБОРКА':'ЦЕПЬ ВСТАЛА — ЖМИ ПУСК-'+(S.puskN+1);
 card.appendChild(bn);
 var frow=el('div','frow');
 frow.appendChild(alarmField());
 var minis=el('div','minis');
 if(S.alarmOn){
  minis.innerHTML=
   '<div class="mini"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#e34a3f;border:1.5px solid #a32418;vertical-align:middle"></span><div class="mt">ПРИВОД СНЯТ — ЦЕПЬ ОСТАНОВИЛАСЬ</div><div class="ms">труба остаётся горячей · конвейер встал</div></div>'
  +'<div class="mini"><span style="display:inline-block;width:44px;height:44px;position:relative;vertical-align:middle">'+gearSVG(10,20)+'<span class="mesh-ok" style="right:-4px;top:0"></span></span><div class="mt">ВЕРНИ ШЕСТЕРНЮ — ЦЕПЬ СНОВА КРУТИТСЯ</div><div class="ms">срыв и снятие бесплатно · постановка = 1 ход</div></div>'
  +'<div class="mini"><div class="mt" style="font-size:12.5px">ХОДОВ: '+S.moves+' · ЛИМИТ '+S.limit+'</div><div class="ms">запас инженера: минимум решателя +2</div></div>';
 }else{
  minis.innerHTML=
   '<div class="mini"><div class="mt" style="color:#2fae62">ЦЕПЬ ВСТАЛА — ВСЕ ЗУБЬЯ В ЗАЦЕПЕ</div><div class="ms">валы снова крутятся · соседние в противоход</div></div>'
  +'<div class="mini"><div class="mt">ПУСК-'+(S.puskN+1)+' ЗАКРЫВАЕТ СМЕНУ</div><div class="ms">после него — штамп «СМЕНА СДАНА · НОЧЬ» и звёзды</div></div>'
  +'<div class="mini"><div class="mt" style="font-size:12.5px">ХОДОВ: '+S.moves+' · ЛИМИТ '+S.limit+'</div><div class="ms">звёзды: 3 — минимум · 2 — +1 · 1 — сдал</div></div>';
  var pb2=el('div','','text-align:center;margin-top:8px');
  var b2=el('button','pusk on','');b2.textContent='ПУСК-'+(S.puskN+1);
  b2.onclick=guard(function(e){e&&e.preventDefault();pusk()});
  pb2.appendChild(b2);
  minis.appendChild(pb2);
 }
 frow.appendChild(minis);
 card.appendChild(frow);
 return card;
}

// ---------- правая колонка: карусель + карточки ----------
function rcol(){
 var col=el('div','rcol');
 var dc=el('div','dialcard');
 var dial=el('div','dial');
 var lt=el('i','lamp lt'+(S.stage>=1?' on':''));
 var lr=el('i','lamp rm'+(S.stage>=2?' on':''));
 var lb=el('i','lamp lb'+(S.stage>=3?' on':''));
 var lm=el('i','lamp lm'+(S.won?' on':S.alarmOn?' al':(S.stage===4?' ok':'')));
 dial.appendChild(lt);dial.appendChild(lr);dial.appendChild(lb);dial.appendChild(lm);
 var t1=el('span','dl t'+(S.stage>=1?' on':''));t1.textContent='ЦЕПЬ';dial.appendChild(t1);
 var t2=el('span','dl rm'+(S.stage>=2?' on':''));t2.textContent='ТРУБА';dial.appendChild(t2);
 var t3=el('span','dl b'+(S.stage>=3?' on':''));t3.textContent='ПУСК';dial.appendChild(t3);
 var t4=el('span','dl lm'+(S.won?' on':S.alarmOn?' al':(S.stage===4?' ok':'')));t4.textContent='АВАРИЯ';dial.appendChild(t4);
 var dcen=el('div','dcenter');dcen.innerHTML=gearSVG(8,26);dial.appendChild(dcen);
 var nd=el('i','needle','transform:rotate('+(S.stage===1?0:S.stage===2?90:S.stage===3?180:270)+'deg)');
 dial.appendChild(nd);
 dial.appendChild(txt('div','dcap',(S.stage===4&&!S.won)?'АВАРИЙНЫЙ ВЫЗОВ':'КАРУСЕЛЬ СМЕНЫ'));
 dc.appendChild(dial);
 var kn=S.shelf.filter(function(it){return it.knocked}).length;
 dc.appendChild(txt('div','dstat',
  S.stage===1?'стадия 1 — цепь на поле':
  S.stage===2?'стадия 2 — труба ведётся по листу':
  S.stage===3?(S.launched?'пуск дан — слушай цех':'стадия 3 — жми пуск'):
  S.won?'круг замкнулся — четыре стадии сданы':
  S.alarmOn?('сирена! '+(kn>1?'шестерни сорваны':'шестерня сорвана')+' — верни в зацеп'):
  'цепь встала — жми ПУСК-'+(S.puskN+1)));
 col.appendChild(dc);
 [1,2,3].forEach(function(n){
  if(n===S.stage&&S.stage<4)return;
  var card=el('div','card');
  var tt=el('div','ctitle');
  if(n===1){
   if(S.stage>1){
    card.style.borderColor='#9fd6b4';
    card.appendChild(el('div','done','СДАНО ✓'));
    tt.innerHTML='<span class="badge" style="background:#2fae62">1</span> <b>ЦЕПЬ</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','оба вала крутятся · ходов: '+S.chainDoneAt));
   }else{
    card.className='card muted';
    tt.innerHTML='<span class="badge" style="background:#a99f83">1</span> <b>ЦЕПЬ</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','два вала — тащи шестерни с полки'));
    var w=el('div','','text-align:center;padding:4px 0');
    w.innerHTML='<span style="display:inline-block;width:56px;height:56px">'+gearSVG(16,26)+'</span><span style="display:inline-block;width:44px;height:44px;margin-left:-14px">'+gearSVG(12,20)+'</span>';
    card.appendChild(w);
    card.appendChild(el('div','lock')).appendChild(txt('span',null,'СНАЧАЛА — СТАДИЯ 1'));
   }
  }
  if(n===2){
   if(S.stage>2){
    card.style.borderColor='#9fd6b4';
    card.appendChild(el('div','done','СДАНО ✓'));
    tt.innerHTML='<span class="badge" style="background:#2fae62">2</span> <b>ТРУБА</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','доведена с коленами · ходов: '+S.pipeDoneAt));
   }else{
    card.className='card muted';
    tt.innerHTML='<span class="badge" style="background:#a99f83">2</span> <b>ТРУБА С КОЛЕНАМИ</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','веди трубу от патрубка к приёмнику'));
    var w2=el('div','','position:relative;height:52px;margin:4px 6px');
    w2.innerHTML='<div class="seg" style="left:14px;top:26px;width:64px;height:16px"></div>'
     +'<span style="position:absolute;left:76px;top:10px;width:34px;height:34px">'+elbowSVG('E')+'</span>';
    card.appendChild(w2);
    card.appendChild(el('div','lock')).appendChild(txt('span',null,'СНАЧАЛА — СТАДИЯ 1'));
   }
  }
  if(n===3){
   if(S.launched){
    card.style.borderColor='#9fd6b4';
    card.appendChild(el('div','done','СДАНО ✓'));
    tt.innerHTML='<span class="badge" style="background:#2fae62">3</span> <b>ПУСК</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub',S.won?'дан — вызов отработан · ходов: '+S.puskAt:'дан — потом сорвало привод'));
   }else{
    card.className='card muted';
    tt.innerHTML='<span class="badge" style="background:#a99f83">3</span> <b>ПУСК</b>';
    card.appendChild(tt);
    card.appendChild(txt('div','csub','конвейер редукторного цеха'));
    var w3=el('div','conv');
    for(var i=0;i<3;i++)w3.appendChild(el('i','cbox','left:'+(16+i*36)+'px'));
    card.appendChild(w3);
    var pb=el('div','','text-align:center');
    pb.innerHTML='<button class="pusk">ПУСК</button>';
    card.appendChild(pb);
    card.appendChild(txt('div','after','ВКЛЮЧИТСЯ ПОСЛЕ ТРУБЫ'));
   }
  }
  col.appendChild(card);
 });
 return col;
}

// ---------- полка (болванка-13: лишние с меткой, сорванные возвращаются) ----------
function renderShelf(){
 var sh=$('shelf');if(!sh)return;
 sh.innerHTML='';
 var mkGear=function(item,i){
  var sp=el('span','gsrc','width:'+(2*item.ro+6)+'px;height:'+(2*item.ro+6)+'px;position:relative');
  sp.innerHTML=gearSVG(ZOF[item.ro]||12,item.ro);
  sp.title=SIZENAME[item.ro]+' · Z='+(ZOF[item.ro]||12);
  if(item.extra){var tg=el('span','xtag');tg.textContent='ЛИШНЯЯ';sp.appendChild(tg);sp.title+=' · лишняя — не трать ход'}
  sp.addEventListener('pointerdown',function(e){downShelfGear(e,i)});
  sh.appendChild(sp);
 };
 if(S.stage===1){
  sh.appendChild(txt('div','sdone','СДАННЫЕ<br>СТАДИИ'));
  sh.appendChild(txt('div','schip','НА ПОЛКЕ: '+pad2(S.shelf.length)));
  S.shelf.forEach(mkGear);
  sh.appendChild(txt('div','shint','ПОЛКА · ШЕСТЕРНИ — ТАЩИ НА ПОЛЕ<br>ЛИШНЯЯ НЕ ИГРАЕТ — НЕ ТРАТЬ НА НЕЁ ХОД'));
 }else if(S.stage===2){
  var sd=txt('div','sdone','ЦЕПЬ<br>СДАНА ✓');
  sd.style.borderColor='#2fae62';
  sh.appendChild(sd);
  var s1=txt('div','schip'+(S.pipeDoneFlag?' ok':''),'ПРЯМАЯ: '+pad2(S.supply.straight)+' ОСТАЛОСЬ');
  sh.appendChild(s1);
  var s2=txt('div','schip'+(S.pipeDoneFlag?' ok':''),'КОЛЕНО: '+pad2(S.supply.elbow)+' ОСТАЛОСЬ');
  sh.appendChild(s2);
  var st=el('span','gsrc','position:relative;display:inline-block;width:70px;height:20px');
  st.innerHTML='<i class="seg" style="left:0;top:0;width:70px;height:20px"></i>';
  st.title='ПРЯМАЯ';
  st.addEventListener('pointerdown',function(e){downShelfPipe(e,'straight')});
  sh.appendChild(st);
  var eb=el('span','gsrc','width:44px;height:44px');
  eb.innerHTML=elbowSVG('E');
  eb.title='КОЛЕНО · тап — повернуть после установки';
  eb.addEventListener('pointerdown',function(e){downShelfPipe(e,'elbow')});
  sh.appendChild(eb);
  sh.appendChild(txt('div','shint','ПОЛКА · СТАВЬ СЕКЦИЮ К СТЫКУ · ЛИШНЕЕ — ОБРАТНО НА ПОЛКУ<br>ПУТЬ ВЕДЁТСЯ С КОЛЕНАМИ, НЕ ПРЯМОЙ'));
 }else if(S.stage===3){
  sh.appendChild(txt('div','sdone','СДАННЫЕ<br>СТАДИИ'));
  sh.appendChild(txt('div','schip ok','ЦЕПЬ ✓'));
  sh.appendChild(txt('div','schip ok','ТРУБА ✓'));
  sh.appendChild(txt('div','schip','ЗВЁЗДЫ: —'));
  sh.appendChild(txt('div','shint','НОЧНАЯ СМЕНА '+LEVELS[S.lv].shift+' ГОТОВА К ПУСКУ · ПОСЛЕ ПУСКА СЛУШАЙ ЦЕХ<br>ПРОГРЕСС НОЧИ ИДЁТ ОТДЕЛЬНО ОТ ДНЯ'));
 }else if(S.won){
  sh.appendChild(txt('div','sdone','СДАННЫЕ<br>СТАДИИ'));
  sh.appendChild(txt('div','schip ok','ЦЕПЬ ✓'));
  sh.appendChild(txt('div','schip ok','ТРУБА ✓'));
  sh.appendChild(txt('div','schip ok','ПУСК ✓'));
  var av=txt('div','schip','АВАРИЯ ✓');av.style.borderColor='#e34a3f';av.style.color='#c62828';
  sh.appendChild(av);
  sh.appendChild(txt('div','schip','ЗВЁЗДЫ: '+S.stars));
  sh.appendChild(txt('div','shint','НОЧНАЯ СМЕНА '+LEVELS[S.lv].shift+' СДАНА · ПОСЛЕ ПУСК-'+S.puskN+' — УТРО<br>ПРОГРЕСС НОЧИ ИДЁТ ОТДЕЛЬНО ОТ ДНЯ'));
 }else{
  var kd=S.shelf.filter(function(it){return it.knocked});
  var sd4=txt('div','sdone','СОРВАЛО<br>С ПОЛЯ');sd4.style.borderColor='#e34a3f';sd4.style.color='#c62828';
  sh.appendChild(sd4);
  if(kd.length){
   var zs=[];kd.forEach(function(it){var z=ZOF[it.ro]||12;if(zs.indexOf(z)<0)zs.push(z)});
   var kc=txt('div','schip',kd.length>1?('ШЕСТЕРНИ Z='+zs.join(' И Z=')+' — НА ПОЛКЕ'):('ШЕСТЕРНЯ Z='+zs[0]+' — НА ПОЛКЕ'));
   kc.style.borderColor='#e34a3f';kc.style.color='#c62828';
   sh.appendChild(kc);
  }else{
   sh.appendChild(txt('div','schip ok','ЦЕПЬ ВСТАЛА ✓'));
  }
  S.shelf.forEach(mkGear);
  sh.appendChild(txt('div','shint',kd.length?'ПОЛКА · ШЕСТЕРНЯ ВЕРНУЛАСЬ СЮДА<br>СТАВЬ В ЗАЦЕП — ПОСТАНОВКА = 1 ХОД':'ЦЕПЬ СНОВА КРУТИТСЯ · ЖМИ ПУСК-'+(S.puskN+1)+'<br>ЛИШНИЕ ШЕСТЕРНИ ОСТАЮТСЯ НА ПОЛКЕ'));
 }
}

// ---------- чипы (болванка-13) ----------
function renderChips(){
 var lv=LEVELS[S.lv],calls=S.gen.chain.alarmIdx.length;
 var kn=S.shelf.filter(function(it){return it.knocked}).length;
 var route='';
 if(S.stage===1)route='Маршрут: валы 2/2 · шестерни '+S.placed.length+'/'+S.gen.chain.n;
 else if(S.stage===2)route='Маршрут: секций '+S.path.length+'/'+S.gen.pipe.L+' · колен '+countElbows()+'/'+S.gen.pipe.bends;
 else if(S.stage===3)route='Маршрут: секций '+S.gen.pipe.L+'/'+S.gen.pipe.L+' · пуск дан';
 else if(S.won)route='Вызов '+calls+'/'+calls+' · звёзды '+S.stars+'/3';
 else if(S.alarmOn)route='Вызов '+S.alarmPhase+'/'+calls+' · сорвано: '+kn+' — верни в зацеп';
 else route='Вызов '+S.alarmPhase+'/'+calls+' · жми ПУСК-'+(S.puskN+1);
 $('chipRoute').textContent=route;
 $('chipNight').textContent='ИНЖЕНЕР • ночь '+lv.shift+'/15';
 var cm=$('chipMoves');
 cm.textContent='Ходы: '+S.moves+' · лимит '+S.limit;
 cm.className='lchip'+(S.dead?' red':'');
 $('chipHint').textContent=S.stage===1?'Тащи шестерню с полки • внахлёст нельзя • лишняя — не трать ход':
  S.stage===2?'Колено поворачивается тапом • секция встаёт только в стык':
  S.stage===3?'Пуск дан — у инженера после пуска бывает аварийный вызов':
  S.won?'3 звезды — минимум решателя · 2 — +1 · 1 — сдал':
  'Сирена — верни шестерню в зацеп • ПУСК-'+(S.puskN+1)+' закрывает смену';
 $('chipRight').textContent='НОЧНАЯ СМЕНА · ЦЕХ ШЕСТЕРЁН · ЛИСТ М'+(S.lv+1)+' · 1:1';
}
function countElbows(){var n=0;S.path.forEach(function(s){if(s.type==='elbow')n++});return n}

// ---------- подгон под viewport сборки ----------
function fit(){
 var f=$('fit'),wrap=$('fitwrap');
 var vp=document.getElementById('viewport');
 if(!f||!wrap||!vp)return;
 var w=1312,h=f.offsetHeight||760;
 var s=(window.VI_mobFit?VI_mobFit(vp,w,h):Math.min((vp.clientWidth-4)/w,(vp.clientHeight-4)/h,1.12));
 if(!isFinite(s)||s<=0.05)s=1;
 S.scale=s;
 f.style.transform='scale('+s+')';
 wrap.style.width=(w*s)+'px';
 wrap.style.height=(h*s)+'px';
 wrap.style.marginTop=Math.max(0,(vp.clientHeight-h*s)/2-4)+'px';
 var zc=$('zoomchip');if(zc)zc.textContent=Math.round(s*100)+'% · ПОДГОН';
}

// ---------- подсказка на поле ----------
function fieldHint(msg,ok){
 var f=document.querySelector('#'+(S.stage===2?'pipefield':'chainfield'));
 if(!f||!MOUNTED)return;
 var h=f.querySelector('#fhint');
 if(!h){h=el('div','fhint');h.id='fhint';f.appendChild(h)}
 h.textContent=msg;
 h.className='fhint'+(ok?' ok':'');
 h.style.display='block';
 if(S.hintTimer)clearTimeout(S.hintTimer);
 S.hintTimer=setTimeout(guard(function(){h.style.display='none'}),1900);
}

// ============================================================
//  ПЕРЕТАСКИВАНИЕ (мышь + палец; болванка-12)
// ============================================================
function fieldPos(e){
 var f=document.querySelector('#'+(S.stage===2?'pipefield':'chainfield'));
 if(!f)return null;
 var r=f.getBoundingClientRect();
 return {x:(e.clientX-r.left)/S.scale,y:(e.clientY-r.top)/S.scale,f:f,inField:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
}
function startDrag(info,e){
 dragClear();
 S.drag=info;
 S.drag.sx=e.clientX;S.drag.sy=e.clientY;S.drag.moved=0;S.drag.cand=null;
 var g=el('div','gdrag');
 if(S.drag.kind==='gear')g.innerHTML=gearSVG(S.drag.z,S.drag.ro);
 else if(S.drag.kind==='straight')g.innerHTML='<span style="position:relative;display:inline-block;width:70px;height:20px"><i class="seg" style="left:0;top:0;width:70px;height:20px"></i></span>';
 else g.innerHTML='<span style="display:inline-block;width:44px;height:44px">'+elbowSVG('E')+'</span>';
 document.body.appendChild(g);
 S.drag.el=g;
 moveDrag(e);
}
function moveDrag(e){
 var d=S.drag;if(!d)return;
 d.moved+=Math.abs(e.clientX-(d.lx||d.sx))+Math.abs(e.clientY-(d.ly||d.sy));
 d.lx=e.clientX;d.ly=e.clientY;
 d.el.style.left=(e.clientX)+'px';d.el.style.top=(e.clientY)+'px';
 d.el.style.transform='translate(-50%,-50%)';
 var fp=fieldPos(e);
 ghostClear();
 if(!fp||!fp.inField){d.cand=null;return}
 if(d.kind==='gear'){
  var b=bestSpot(fp,d.ro,d.exclIdx!==undefined?d.exclIdx:-1);
  d.cand=b;
  if(b){
   var gg=el('span','gearghost','left:'+(b.c.x-d.ro-3)+'px;top:'+(b.c.y-d.ro-3)+'px;width:'+(2*d.ro+6)+'px;height:'+(2*d.ro+6)+'px');
   gg.innerHTML=gearSVG(d.z,d.ro);
   fp.f.appendChild(gg);d.ghost=gg;
   var nx=b.c.x-b.n.x,ny=b.c.y-b.n.y,L=Math.sqrt(nx*nx+ny*ny)||1;
   var dot=el('i','mesh-ok','left:'+(b.n.x+nx/L*(b.n.r-4)-5)+'px;top:'+(b.n.y+ny/L*(b.n.r-4)-5)+'px');
   fp.f.appendChild(dot);d.dot=dot;
  }
 }else if(d.kind==='straight'||d.kind==='elbow'){
  var cl=nextCell();
  d.target=cl;
  if(cellFree(cl)){
   var left=cl.c*CELL,top=cl.r*CELL;
   if(d.kind==='straight'){
    var hor=(S.head.exit==='E'||S.head.exit==='W');
    var gh=el('div','ghost','left:'+(cl.c*CELL+(hor?0:8))+'px;top:'+(cl.r*CELL+(hor?8:0))+'px;width:'+(hor?CELL:18)+'px;height:'+(hor?18:CELL)+'px');
    fp.f.appendChild(gh);d.ghost=gh;
   }else{
    var entry=DIRS[S.head.exit].opp;
    var opts=elbowOptions(entry);
    var ge=el('span','gearghost','left:'+left+'px;top:'+top+'px;width:'+CELL+'px;height:'+CELL+'px');
    ge.innerHTML=elbowSVG(ELBMAP[entry+' '+opts[0]],'ghost');
    fp.f.appendChild(ge);d.ghost=ge;
   }
   d.free=true;
  }else{d.free=false}
 }
}
function ghostClear(){
 var d=S.drag;if(!d)return;
 if(d.ghost&&d.ghost.parentNode)d.ghost.parentNode.removeChild(d.ghost);
 if(d.dot&&d.dot.parentNode)d.dot.parentNode.removeChild(d.dot);
 d.ghost=null;d.dot=null;
}
function dragClear(){
 ghostClear();
 if(S.drag&&S.drag.el&&S.drag.el.parentNode)S.drag.el.parentNode.removeChild(S.drag.el);
 S.drag=null;
}
on(document,'pointermove',guard(function(e){if(S.drag)moveDrag(e)}));
on(document,'pointerup',guard(function(e){upAny(e)}));
on(document,'pointercancel',guard(function(){if(S.drag)dragClear()}));

// полка -> цепь
function downShelfGear(e,i){
 if(lock()||(S.stage!==1&&S.stage!==4))return;
 e.preventDefault();
 var item=S.shelf[i];
 startDrag({kind:'gear',ro:item.ro,z:ZOF[item.ro]||12,shelfIdx:i},e);
}
// полка -> труба
function downShelfPipe(e,type){
 if(lock()||S.stage!==2||S.pipeDoneFlag)return;
 e.preventDefault();
 startDrag({kind:type},e);
}
// снятие поставленной шестерни
function downPlacedGear(e,i){
 if(lock())return;
 e.preventDefault();
 var g=S.placed[i];
 S.dragPick={x:g.x,y:g.y};
 S.placed.splice(i,1);
 if(S.stage===4&&S.chainDoneFlag){S.chainDoneFlag=false;S.alarmOn=true}
 renderSheet();
 startDrag({kind:'gear',ro:g.ro,z:g.z,exclIdx:-1,pickFrom:S.dragPick},e);
}
// снятие/поворот секции трубы
function downPlacedSection(e,sg){
 if(lock()||S.stage!==2)return;
 e.preventDefault();
 if(S.pipeDoneFlag){fieldHint('ТРУБА УЖЕ ДОВЕДЕНА — ПУСК ЖДЁТ',true);return}
 startDrag({kind:'sect',sg:sg},e);
}
function upAny(e){
 var d=S.drag;
 if(!d)return;
 var wasTap=d.moved<9;
 if(d.kind==='gear'){
  var fp=fieldPos(e);
  if(d.cand){
   var same=d.pickFrom&&hyp(d.cand.c.x,d.cand.c.y,d.pickFrom.x,d.pickFrom.y)<6;
   S.placed.push({x:d.cand.c.x,y:d.cand.c.y,ro:d.ro,z:d.z});
   if(!same){S.moves++;afterMoves()}
   if(d.shelfIdx!==undefined)S.shelf.splice(d.shelfIdx,1);
   dragClear();
   checkChain();
   renderAll();
  }else{
   if(d.pickFrom){
    S.shelf.push({ro:d.ro});
    dragClear();renderAll();
    if(fp&&fp.inField)fieldHint(failReason(fp,d.ro));
   }else{
    dragClear();
    if(fp&&fp.inField)fieldHint(failReason(fp,d.ro));
    else renderAll();
   }
  }
 }else if(d.kind==='straight'||d.kind==='elbow'){
  if(d.free){
   placeSectionCore(d.kind==='elbow'?'elbow':'straight',d.kind==='elbow'?elbowOptions(DIRS[S.head.exit].opp)[0]:undefined);
  }else{
   var fp2=fieldPos(e);
   dragClear();
   if(fp2&&fp2.inField)fieldHint(cellFree(nextCell())?'СЕКЦИЯ СТАНЕТ ТОЛЬКО В СТЫК — ТАЩИ К КОНЦУ ТРУБЫ':'ЗДЕСЬ ПУТЬ НЕ ПРОЙДЁТ — МЕШАЕТ СТЕНА ИЛИ СЕКЦИЯ');
   else renderAll();
  }
  dragClear();
 }else if(d.kind==='sect'){
  var fp3=fieldPos(e);
  var last=S.path[S.path.length-1];
  var isLast=!!(last&&d.sg&&last.c===d.sg.c&&last.r===d.sg.r);
  if(wasTap){
   if(!isLast){
    if(fp3&&fp3.inField)fieldHint('СЕРЕДИНУ ПУТИ НЕ ПОВЕРНУТЬ — СНИМИ СЕКЦИИ С КОНЦА');
   }else if(last.type==='elbow'){
    var opts=elbowOptions(last.entry);
    last.exit=last.exit===opts[0]?opts[1]:opts[0];
    S.head.exit=last.exit;
    renderAll();
   }else{
    if(fp3&&fp3.inField)fieldHint('ПРЯМАЯ НЕ ПОВОРАЧИВАЕТСЯ — ОНА СТЫКУЕТСЯ САМА');
   }
  }else{
   if(isLast){
    removeLastSection();
    fieldHint('СЕКЦИЯ СНЯТА — ВЕРНУЛАСЬ НА ПОЛКУ',true);
   }else{
    if(fp3&&fp3.inField)fieldHint('СНИМАЙ С КОНЦА — СНАЧАЛА ПОСЛЕДНЮЮ СЕКЦИЮ');
   }
  }
  dragClear();
 }
}
function checkChain(){
 if(S.chainDoneFlag)return;
 if(chainConnected(chainNodes(-1))){
  S.chainDoneFlag=true;S.chainDoneAt=S.moves;
  if(S.stage===1){
   S.chainLocked=true;
   T.chain=setTimeout(guard(function(){if(S.stage===1){S.stage=2;S.chainLocked=false;renderAll()}}),1200);
  }else if(S.stage===4){
   // пересборка удалась — лампа «АВАРИЯ» зелёная, ждёт ПУСК-2/ПУСК-3 (болванка-13)
   S.alarmOn=false;renderAll();
  }
 }
}

// ============================================================
//  ТЕСТ-ХУКИ (автопрогон сборки)
// ============================================================
var __t={
 version:'5.0.12 · ночь-инженер (болванка-13)',
 niLevel:function(i){loadLevel(i-1,0);return true},
 newVariant:function(){loadLevel(S.lv,S.variant+1);return true},
 state:function(){
  return {lv:LEVELS[S.lv].id,shift:LEVELS[S.lv].shift,stage:S.stage,moves:S.moves,min:S.min,limit:S.limit,
   dead:S.dead,launched:S.launched,stars:S.stars,chainDone:S.chainDoneFlag,pipeDone:S.pipeDoneFlag,
   placed:S.placed.length,need:S.gen.chain.n,path:S.path.length,L:S.gen.pipe.L,
   supply:S.supply,shelf:S.shelf.length,bends:S.gen.pipe.bends,head:{c:S.head.c,r:S.head.r,exit:S.head.exit},
   puskN:S.puskN,won:!!S.won,alarmOn:!!S.alarmOn,alarmPhase:S.alarmPhase,
   calls:S.gen.chain.alarmIdx.length,knocked:S.shelf.filter(function(it){return it.knocked}).length,
   hint:!!LEVELS[S.lv].alarm.hint,plan:S.gen.chain.alarmIdx};
 },
 alarmNow:function(){
  if(S.alarmTimer){clearTimeout(S.alarmTimer);S.alarmTimer=null}
  fireAlarm();
  return {on:!!S.alarmOn,stage:S.stage,knocked:S.shelf.filter(function(it){return it.knocked}).length};
 },
 alarmState:function(){
  return {on:!!S.alarmOn,phase:S.alarmPhase,plan:S.gen.chain.alarmIdx,puskN:S.puskN,won:!!S.won,
   knocked:S.shelf.filter(function(it){return it.knocked}).length,hint:!!LEVELS[S.lv].alarm.hint};
 },
 tryPlaceShelf:function(){
  if(!S.shelf.length)return {placed:false,reason:'полка пуста'};
  var it=S.shelf[0],ro=it.ro;
  var nodes=chainNodes(-1);
  for(var i=0;i<nodes.length;i++){
   var n=nodes[i];
   for(var a=0;a<24;a++){
    var ang=a*Math.PI/12;
    for(var rr=0;rr<3;rr++){
     var R=n.r+ro+rr*2;
     var c={x:n.x+Math.cos(ang)*R,y:n.y+Math.sin(ang)*R};
     if(spotOk(c,ro,null,chainNodes(-1))===true&&meshRing(c,ro)!==null){
      S.placed.push({x:c.x,y:c.y,ro:ro,z:ZOF[ro]||12});
      S.shelf.splice(0,1);
      S.moves++;afterMoves();checkChain();renderAll();
      return {placed:true,moves:S.moves,ro:ro};
     }
    }
   }
  }
  return {placed:false,reason:'нет свободного зацепа'};
 },
 solveChain:function(){
  var ok=true,log=[];
  S.gen.chain.gears.forEach(function(g){
   var has=S.placed.some(function(p){return Math.abs(p.x-g.x)<2&&Math.abs(p.y-g.y)<2&&p.ro===g.ro});
   if(has)return;
   var b=bestSpot({x:g.x+0.01,y:g.y},g.ro,-1);
   if(b&&hyp(b.c.x,b.c.y,g.x,g.y)<2){
    S.placed.push({x:g.x,y:g.y,ro:g.ro,z:g.z});
    S.moves++;
    var kk=S.shelf.findIndex(function(it){return it.ro===g.ro&&it.knocked});
    if(kk<0)kk=S.shelf.findIndex(function(it){return it.ro===g.ro});
    if(kk>=0)S.shelf.splice(kk,1);
    log.push('g ok');
   }else{
    ok=false;
    log.push('g FAIL '+(b?('off='+hyp(b.c.x,b.c.y,g.x,g.y).toFixed(1)):'null'));
   }
  });
  afterMoves();checkChain();renderAll();
  return {ok:ok,done:S.chainDoneFlag,log:log};
 },
 solvePipe:function(){
  var P=S.gen.pipe,ok=true;
  for(var i=S.path.length;i<P.path.length;i++){
   var cell=P.path[i];
   var exit=i<P.path.length-1?dirBetween(cell,P.path[i+1]):'E';
   var type=exit===S.head.exit?'straight':'elbow';
   if(!placeSectionCore(type,exit)){ok=false;break}
  }
  return ok&&S.pipeDoneFlag;
 },
 tapElbow:function(){
  var last=S.path[S.path.length-1];
  if(!last||last.type!=='elbow')return false;
  var opts=elbowOptions(last.entry);
  last.exit=last.exit===opts[0]?opts[1]:opts[0];
  S.head.exit=last.exit;
  renderAll();
  return true;
 },
 badGear:function(){
  var m=S.moves;
  var g0=S.gen.chain.gears[0];
  S.placed.push({x:g0.x,y:g0.y,ro:g0.ro,z:g0.z});
  var v=spotOk({x:g0.x,y:g0.y},30,null,chainNodes(-1));
  S.placed.pop();
  return {rejected:v!==true,movesUnchanged:S.moves===m,reason:v};
 },
 canPlaceAt:function(x,y,ro){return spotOk({x:x,y:y},ro,null,chainNodes(-1))===true},
 step:function(){
  var P=S.gen.pipe,i=S.path.length;
  if(i>=P.path.length)return {done:true};
  var cell=P.path[i];
  var exit=i<P.path.length-1?dirBetween(cell,P.path[i+1]):'E';
  var type=exit===S.head.exit?'straight':'elbow';
  var r=placeSectionCore(type,exit);
  return {ok:r,i:i,cell:cell,head:{c:S.head.c,r:S.head.r,exit:S.head.exit}};
 },
 genDebug:function(li,variant){
  var g=genLevel(li,variant);
  if(!g)return {ok:false,li:li,variant:variant};
  return {ok:true,n:g.chain.n,L:g.pipe.L,bends:g.pipe.bends,
   M:g.chain.M,R:g.chain.R,gears:g.chain.gears,obs:g.chain.obs.length,
   alarmIdx:g.chain.alarmIdx,
   path:g.pipe.path,blocked:Object.keys(g.pipe.bl).length,
   straight:g.pipe.straight,elbowN:g.pipe.elbowN};
 },
 pusk:function(){pusk();return {puskN:S.puskN,launched:S.launched,won:!!S.won,alarmOn:!!S.alarmOn}},
 moves:function(){return S.moves}
};

// ============================================================
//  МОНТИРОВАНИЕ / СНЯТИЕ
// ============================================================
function mount(el,opt){
 MOUNTED=true;
 el.innerHTML=SKEL;
 loadLevel(opt.li,opt.variant);
}
function unmount(){
 MOUNTED=false;
 BIND.forEach(function(b){try{b[0].removeEventListener(b[1],b[2])}catch(e){}});
 BIND=[];
 Object.keys(T).forEach(function(k){if(T[k]){clearTimeout(T[k]);T[k]=null}});
 if(S.hintTimer){clearTimeout(S.hintTimer);S.hintTimer=null}
 if(S.alarmTimer){clearTimeout(S.alarmTimer);S.alarmTimer=null}
 dragClear();
}
return {mount:mount,unmount:unmount,fit:fit,__t:__t,loadLevel:loadLevel};
})();
window.HR_NI=HR_NI;

/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — 5.0.12 · HR_DM — ДЕНЬ · МАСТЕР (смены 8–11)
   Вид — одобренный «ЦЕХ ШЕСТЕРЁН · вид цеха целиком» (болванка-7/9):
   один лист, три стадии: ПЯТНАШКИ -> ТОК (мемори 3 пары) -> ПУСК.
   Пятнашки: цветная шестерня = №1, цифра на каждой = место в цепи;
   в ПАЗ встаёт только СОСЕД ПАЗа (тап, тяни шестерню или тяни ПАЗ);
   собрано, когда цепь читается строго 1-2-3-4-5 и №5 стоит на
   «ЦЕЛИ» — тогда привод занимает ПАЗ и всё крутится.
   Рост: смена 8-9 — поле 3×3 (8 шестерён + паз), смена 10-11 —
   4×4 (15 + паз). Раскладка всегда решаемая (скрамбл легальными
   ходами от собранного листа; минимум считает решатель BFS).
   Пятнашки — из болванки-9 (М1/М2), цель цепи — по одобренному
   правилу дня (как в болванке-14). Ток 3 пары, пуск — из болванки-9.
   Звёзды: 3 — минимум решателя, 2 — почти, 1 — сдал; без лимита.
   ============================================================ */
var HR_DM=(function(){

// ---------- утилиты ----------
function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
function shuffle(r,arr){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function norm180(a){a=((a%360)+540)%360-180;return a}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function svgPoint(svg,e){var pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse())}

// ---------- шестерня (болванка-9) ----------
function P(a,r){return (r*Math.cos(a)).toFixed(2)+','+(r*Math.sin(a)).toFixed(2)}
function toothPath(Z,rt,rr){var d='';for(var i=0;i<Z;i++){var a=Math.PI*2*i/Z,h0=Math.PI*2/Z*.28,h1=Math.PI*2/Z*.15;
 d+='M'+P(a-h0,rr)+' L'+P(a-h1,rt)+' L'+P(a+h1,rt)+' L'+P(a+h0,rr)+' Z '}return d}
function gearInner(Z,tip,vn,phi,cc){
 var root=tip-4,s=Math.max(.5,root/44.4),swT=Math.max(1.1,1.9*s),swB=Math.max(1.6,3.1*s),swH=Math.max(1.4,2.4*s);
 var body,dark,edge,hub;
 if(cc==='c'){body='#c05a3a';dark='#8a3a22';edge='#5c2a12';hub='#4a1c0e'}
 else{body=vn?'#c9962f':'#d4a437';dark=vn?'#8a6420':'#a97f2a';edge='#5c4312';hub='#6e4f16'}
 var g='<path d="'+toothPath(Z,tip,root)+'" fill="'+body+'" stroke="'+edge+'" stroke-width="'+swT.toFixed(2)+'"/>';
 g+='<circle r="'+root.toFixed(1)+'" fill="'+body+'" stroke="'+edge+'" stroke-width="'+swB.toFixed(2)+'"/>';
 if(root>=26){var w=root*.19,h=root*.62;
  [45,135,225,315].forEach(function(a){g+='<rect x="'+(-w/2).toFixed(1)+'" y="'+(-h).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="'+(w/2).toFixed(1)+'" fill="'+dark+'" transform="rotate('+a+')"/>'});}
 g+='<circle r="'+(root*.514).toFixed(1)+'" fill="'+dark+'" stroke="'+edge+'" stroke-width="'+swH.toFixed(2)+'"/>';
 g+='<circle r="'+(root*.351).toFixed(1)+'" fill="'+hub+'" stroke="'+edge+'" stroke-width="'+swH.toFixed(2)+'"/>';
 g+='<rect x="'+(-root*.1215).toFixed(1)+'" y="'+(-root*.1215).toFixed(1)+'" width="'+(root*.243).toFixed(1)+'" height="'+(root*.243).toFixed(1)+'" rx="2.4" fill="'+edge+'" transform="rotate(45)"/>';
 return '<g transform="rotate('+(phi||0)+')">'+g+'</g>';
}

// ---------- предохранители (болванка-9) ----------
var MEMT=['tube','plate','cer','plate','tube','cer'];
function fuseSVG(t){
 if(t==='tube')return '<g stroke="#2e3542" stroke-width="2.4" fill="#f1e9d7"><rect x="12" y="27" width="34" height="13" rx="6.5"/><circle cx="12" cy="33.5" r="5" fill="#c9962f"/><circle cx="46" cy="33.5" r="5" fill="#c9962f"/><path d="M17 33.5h24m-6-4 6 4-6 4" fill="none" stroke="#b8860b" stroke-width="2.2"/></g>';
 if(t==='plate')return '<g stroke="#2e3542" stroke-width="2.4" fill="#f1e9d7"><rect x="10" y="20" width="38" height="20" rx="3"/><rect x="16" y="40" width="6" height="12" fill="#c9962f"/><rect x="36" y="40" width="6" height="12" fill="#c9962f"/><line x1="10" y1="27" x2="48" y2="27" stroke="#b8860b" stroke-width="2.4"/><line x1="10" y1="33" x2="48" y2="33" stroke="#b8860b" stroke-width="2.4"/></g>';
 return '<g stroke="#2e3542" stroke-width="2.4" fill="#f1e9d7"><rect x="14" y="18" width="30" height="28" rx="7"/><rect x="24" y="10" width="10" height="8" fill="#c9962f"/><rect x="24" y="46" width="10" height="8" fill="#c9962f"/><line x1="14" y1="32" x2="44" y2="32" stroke="#b8860b" stroke-width="2.4"/></g>';
}

// ---------- конфиги уровней (смены 8–11) ----------
var ZGZ=20;
var CFG={
 3:{pitch:120,tip:64},
 4:{pitch:92,tip:50}
};
var LEVELS=[
 {id:'ДМ1',shift:8,size:3,scramble:40,floor:2,
  sub:'вид цеха целиком: вся цепочка на одном листе — сборка → ток → пуск • пятнашки М1: поле 3×3 (8 шестерён + паз) • раскладка всегда решаемая'},
 {id:'ДМ2',shift:9,size:3,scramble:70,floor:5,
  sub:'вид цеха целиком: пятнашки М1 3×3 — разброс шире • в ПАЗ — только сосед ПАЗа • цепь строго 1-2-3-4-5 к «ЦЕЛИ»'},
 {id:'ДМ3',shift:10,size:4,scramble:80,floor:8,
  sub:'вид цеха целиком: пятнашки М2 — поле 4×4 (15 шестерён + паз) • цепь 1-2-3-4-5, №5 на «ЦЕЛИ»'},
 {id:'ДМ4',shift:11,size:4,scramble:120,floor:12,
  sub:'вид цеха целиком: пятнашки М2 4×4 — самый широкий разброс • собери цепь к «ЦЕЛИ» без лимита — звёзды за минимум решателя'}
];

// ---------- решатель (как в болванке-14, цель без паз-правила) ----------
function rcOf(size,i){return {r:(i/size)|0,c:i%size}}
function adjN(size,a,b){var ra=(a/size)|0,ca=a%size,rb=(b/size)|0,cb=b%size;return Math.abs(ra-rb)+Math.abs(ca-cb)===1}
function nbOf(size){
 var n=[],NC=size*size;
 for(var i=0;i<NC;i++){
  var r=(i/size)|0,c=i%M2(size),a=[];
  if(r>0)a.push(i-size);if(r<size-1)a.push(i+size);
  if(c>0)a.push(i-1);if(c<size-1)a.push(i+1);
  n.push(a);
 }
 return n;
}
function M2(s){return s}
function goalQ(p,cel,size){
 if(p[4]!==cel)return false;
 if(!adjN(size,p[0],p[1])||!adjN(size,p[1],p[2])||!adjN(size,p[2],p[3])||!adjN(size,p[3],p[4]))return false;
 return true;
}
function stepState(p,n){
 var out=p.slice();
 for(var j=0;j<5;j++)if(out[j]===n){out[j]=p[5];break}
 out[5]=n;
 return out;
}
function bfsSolve(startP,cel,size){
 var NB=nbOf(size),NC=size*size;
 var BDIST=new Uint8Array(1<<24);
 function keyOf(p){return p[0]|(p[1]<<4)|(p[2]<<8)|(p[3]<<12)|(p[4]<<16)|(p[5]<<20)}
 function decode(k){return [k&15,(k>>4)&15,(k>>8)&15,(k>>12)&15,(k>>16)&15,(k>>20)&15]}
 if(goalQ(startP,cel,size))return {min:0,plan:[]};
 var start=keyOf(startP);
 BDIST[start]=1;
 var q=[start],head=0,goalK=-1,goalD=0;
 while(head<q.length){
  var cur=q[head++],d=BDIST[cur],P=decode(cur),pz=P[5],nb=NB[pz];
  for(var k=0;k<nb.length;k++){
   var q2=stepState(P,nb[k]),kk=keyOf(q2);
   if(BDIST[kk])continue;
   if(goalQ(q2,cel,size)){goalK=kk;goalD=d;break}
   BDIST[kk]=d+1;
   q.push(kk);
   if(q.length>6000000)return null;
  }
  if(goalK>=0)break;
 }
 if(goalK<0)return null;
 var plan=[],cur=goalK,stored=goalD+1;
 while(stored>1){
  var src=(cur>>20)&15;
  plan.push(src);
  var P=decode(cur),prev=-1,bn=NB[src];
  for(var c=0;c<bn.length&&prev<0;c++){
   var cand=stepState(P,bn[c]),ck=keyOf(cand);
   if(BDIST[ck]===stored-1)prev=ck;
  }
  if(prev<0)return null;
  cur=prev;stored--;
 }
 plan.reverse();
 return {min:goalD,plan:plan};
}

// ---------- генератор: от собранного листа скрамбл легальными ходами ----------
function genLevel(li,variant){
 var lv=LEVELS[li],size=lv.size,NC=size*size,NB=nbOf(size);
 for(var attempt=0;attempt<14;attempt++){
  var rng=FEcore.rng(7712+li*1013+variant*271+attempt*7919);
  var cel=ri(rng,0,NC-1);
  var cnb=shuffle(rng,NB[cel]);
  var pazHome=cnb[0];
  var path=[cel],cur=cel,guard=0;
  while(path.length<5&&guard++<80){
   var ns=NB[cur].filter(function(x){return path.indexOf(x)<0&&x!==pazHome});
   if(!ns.length){cur=path[path.length-2];continue}
   var nxt=ns[ri(rng,0,ns.length-1)];
   path.push(nxt);cur=nxt;
  }
  if(path.length<5)continue;
  var rest=[];for(var i=0;i<NC;i++)if(path.indexOf(i)<0&&i!==pazHome)rest.push(i);
  var need=NC-6;
  if(rest.length!==need)continue;
  var fill=[];
  for(var f2=6;f2<NC;f2++)fill.push(f2);
  fill=shuffle(rng,fill);
  var cells=new Array(NC).fill(0);
  for(var t=0;t<5;t++)cells[path[t]]=5-t;
  for(var f=0;f<rest.length;f++)cells[rest[f]]=fill[f];
  cells[pazHome]=0;
  var pos=[0,0,0,0,0,pazHome];
  for(var n2=1;n2<=5;n2++)pos[n2-1]=cells.indexOf(n2);
  var pz=pazHome;
  var slides=lv.scramble+ri(rng,0,20);
  for(var s2=0;s2<slides;s2++){
   var ns2=NB[pz],nn=ns2[ri(rng,0,ns2.length-1)];
   var gi=cells[nn];
   cells[pz]=gi;cells[nn]=0;pz=nn;
  }
  for(var n3=1;n3<=5;n3++)pos[n3-1]=cells.indexOf(n3);
  pos[5]=pz;
  if(goalQ(pos,cel,size))continue;
  var sol=bfsSolve(pos,cel,size);
  if(!sol||sol.min<lv.floor)continue;
  return {lv:li,variant:variant,size:size,cells:cells,cel:cel,paz:pz,chain:path,
   minSlides:sol.min,plan:sol.plan,min:sol.min+6};
 }
 return null;
}

// ---------- состояние ----------
var DM={size:3,svg:null,gears:[],cells:[],paz:0,cel:0,moves:0,om:0,auto:0,solved:false,
 done:[false,false,false],memOpen:[],memDone:[],pairs:0,running:false,launchT:null,
 drive:null,colored:null,gen:null,li:0,variant:0,scale:1,lastT:null,raf:0};
var MOUNTED=false,BIND=[];
function on(target,type,fn){target.addEventListener(type,fn);BIND.push([target,type,fn])}
function guard(fn){return function(){if(!MOUNTED)return;return fn.apply(null,arguments)}}
var DR=null;
function $(id){return document.getElementById(id)}
function el(tag,cls,css){var e=document.createElement(tag);if(cls)e.className=cls;if(css)e.setAttribute('style',css);return e}
function txt(tag,cls,html){var e=el(tag,cls);e.innerHTML=html;return e}

function setGXD(g){g.el.setAttribute('transform','translate('+g.cx.toFixed(2)+' '+g.cy.toFixed(2)+')');
 g.bodyEl.setAttribute('transform','rotate('+g.visPhi.toFixed(2)+')')}
function twD(sc,g,toX,toY,toPhi,dur,cb){g.anim=true;sc.freeze=(sc.freeze||0)+1;
 var fx=g.cx,fy=g.cy,fph=g.visPhi,dd=norm180(toPhi-fph),t0=null;
 function st(t){if(!MOUNTED)return;if(t0===null)t0=t;var q=Math.min(1,(t-t0)/dur);var e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;
  g.cx=fx+(toX-fx)*e;g.cy=fy+(toY-fy)*e;g.visPhi=fph+dd*e;setGXD(g);
  if(q<1)requestAnimationFrame(st);else{g.cx=toX;g.cy=toY;g.visPhi=toPhi;setGXD(g);g.anim=false;sc.freeze=Math.max(0,(sc.freeze||0)-1);if(cb)cb()}}
 requestAnimationFrame(st)}

function hint(sc,i,msg){
 var elh=$( (sc?'dm':'dm')+'Hint'+i );
 if(!elh||!MOUNTED)return;
 elh.textContent=msg;
 elh.classList.add('show');
 clearTimeout(sc._hintT);
 sc._hintT=setTimeout(guard(function(){elh.classList.remove('show')}),2600);
}
function grabStart(){if(DR)endDrag(null,true)}
function cap(elx,e){try{elx.setPointerCapture(e.pointerId)}catch(_){}}

// ---------- геометрия пятнашек ----------
function cellRC(i){var Msz=DM.size;return{r:Math.floor(i/Msz),c:i%Msz}}
function cellXY(i){var cfg=CFG[DM.size],Msz=DM.size,rc=cellRC(i);
 return{x:380+(rc.c-(Msz-1)/2)*cfg.pitch,y:236+(rc.r-(Msz-1)/2)*cfg.pitch}}
function cellPhi(i){var rc=cellRC(i);return (360/ZGZ/2)*((rc.r+rc.c)%2)}
function neighbors(i){var Msz=DM.size,rc=cellRC(i),out=[];
 if(rc.r>0)out.push(i-Msz);if(rc.r<Msz-1)out.push(i+Msz);
 if(rc.c>0)out.push(i-1);if(rc.c<Msz-1)out.push(i+1);return out}
function gearAtCell(i){for(var k=0;k<DM.gears.length;k++)if(DM.gears[k].cell===i)return DM.gears[k];return null}

// ---------- сборка листа ----------
function chainOkNow(){
 var pos=[];
 for(var n=1;n<=5;n++)pos.push(DM.cells.indexOf(n));
 return pos[4]===DM.cel&&adjN(DM.size,pos[0],pos[1])&&adjN(DM.size,pos[1],pos[2])&&adjN(DM.size,pos[2],pos[3])&&adjN(DM.size,pos[3],pos[4]);
}
function dmBuild(){
 var cfg=CFG[DM.size],Msz=DM.size,N=Msz*Msz-1,gen=DM.gen;
 DM.moves=0;DM.om=0;DM.auto=0;DM.solved=false;DM.done=[false,false,false];
 DM.memOpen=[];DM.memDone=[];DM.pairs=0;DM.running=false;
 DM.cells=gen.cells.slice();DM.paz=gen.paz;DM.cel=gen.cel;
 var svg=$('dmAsm');
 var H='<rect x="12" y="12" width="736" height="446" fill="url(#dgrid)" stroke="rgba(46,53,66,.55)" stroke-width="2" rx="6"/>';
 DM.cellEls=[];
 for(var i=0;i<=N;i++){var p=cellXY(i);DM.cellEls.push(p);
  H+='<circle class="pzcell" data-cell="'+i+'" id="dmCellC'+i+'" cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="'+(cfg.tip-4).toFixed(1)+'"/>'}
 var goal=cellXY(gen.cel);
 H+='<g id="dmGoalM"><circle class="pzgoalc" cx="'+goal.x.toFixed(1)+'" cy="'+goal.y.toFixed(1)+'" r="'+(cfg.tip+6).toFixed(1)+'"/>'
  +'<text class="pzgoallbl" x="'+goal.x.toFixed(1)+'" y="'+(goal.y+cfg.tip+24).toFixed(1)+'">ЦЕЛЬ</text></g>'
  +'<text class="pzcap" id="dmPazT" y="4">ПАЗ</text>'
  +'<g id="dmDriveDock"><rect x="30" y="178" width="132" height="116" rx="10" fill="rgba(255,252,242,.5)" stroke="rgba(46,53,66,.4)" stroke-width="2"/>'
  +'<text class="pzcap" x="96" y="170">ПРИВОД ЖДЁТ</text></g>'
  +'<g id="dmDrive" transform="translate(96 236)"><g id="dmDriveG"></g></g>'
  +'<path d="M170 236h40m0 0-8-6m8 6-8 6" stroke="#55606e" stroke-width="2.2" fill="none" stroke-dasharray="5 4"/>'
  +'<text class="slbl" x="380" y="462">МАСТЕР • ПЯТНАШКИ '+Msz+'×'+Msz+' • В ПАЗ — ТОЛЬКО СОСЕД ПАЗа • ЦЕПЬ 1-2-3-4-5 — №5 НА «ЦЕЛИ»</text>';
 svg.innerHTML=H;
 Array.prototype.forEach.call(svg.querySelectorAll('.pzcell'),function(elx){
  elx.addEventListener('pointerdown',function(e){pazCellDown(+elx.getAttribute('data-cell'),e)});
 });
 $('dmDriveG').innerHTML='<g class="gbody"><g transform="scale('+(cfg.tip/57.6).toFixed(3)+')">'+gearInner(18,57.6,0,0)+'</g></g><circle r="12" fill="#c0564f" stroke="#fff" stroke-width="2.4"/>';
 /* плитки-шестерни */
 DM.gears=[];DM.colored=null;
 for(var n=1;n<=N;n++){
  var cellNow=DM.cells.indexOf(n),colored=(n===1);
  var elg=document.createElementNS('http://www.w3.org/2000/svg','g');
  elg.setAttribute('class','gear'+(colored?' gcol':''));
  var br=(cfg.tip*.30).toFixed(1),fs=(cfg.tip*.40).toFixed(0);
  elg.innerHTML='<g class="gbody">'+gearInner(ZGZ,cfg.tip,n%2,0,colored?'c':0)+'</g>'
   +'<g class="nbadge"><circle class="nbc" r="'+br+'"/><text class="nbt" y="'+(cfg.tip*.115).toFixed(1)+'" text-anchor="middle" style="font-size:'+fs+'px">'+n+'</text></g>';
  svg.appendChild(elg);
  var g={n:n,Z:ZGZ,tip:cfg.tip,rp:cfg.tip-4,cell:cellNow,home:n-1,colored:colored,
   cx:cellXY(cellNow).x,cy:cellXY(cellNow).y,phi:cellPhi(cellNow),visPhi:0,
   mounted:true,el:elg,bodyEl:elg.querySelector('.gbody'),anim:false,driven:false,phi0:0,s:1,mul:1};
  g.visPhi=g.phi;setGXD(g);
  if(colored)DM.colored=g;
  elg.addEventListener('pointerdown',function(gg){return function(e){pzDown(gg,e)}}(g));
  DM.gears.push(g);
 }
 DM.drive={drive:true,cell:-1,Z:18,tip:cfg.tip,rp:cfg.tip-4,cx:96,cy:236,phi:0,visPhi:0,
  el:$('dmDrive'),bodyEl:$('dmDriveG').querySelector('.gbody'),anim:false,driven:false,phi0:0,s:1,mul:1};
 dmDots();dmPazDraw();dmHud();
 stageReset();
}
function dmDots(){
 var svg=$('dmAsm');if(!svg)return;
 Array.prototype.forEach.call(svg.querySelectorAll('.pzd'),function(d){d.remove()});
 for(var i=0;i<DM.size*DM.size;i++){var a=gearAtCell(i);if(!a)continue;
  neighbors(i).forEach(function(j){if(j<i)return;var b=gearAtCell(j);if(!b)return;
   var p1=cellXY(i),p2=cellXY(j);
   svg.insertAdjacentHTML('beforeend','<circle class="pzd" cx="'+((p1.x+p2.x)/2).toFixed(1)+'" cy="'+((p1.y+p2.y)/2).toFixed(1)+'" r="4.5"/>')})}
}
function dmPazDraw(){
 var t=$('dmPazT');if(!t)return;
 var p=cellXY(DM.paz);t.setAttribute('x',p.x.toFixed(1));t.setAttribute('y',(p.y+4).toFixed(1));
}
function dmHud(){
 var rc1=cellRC(DM.colored.cell),rc2=cellRC(DM.cel);
 var d=Math.abs(rc1.r-rc2.r)+Math.abs(rc1.c-rc2.c);
 $('dmChain').textContent='ДО ЦЕЛИ: '+d;
 $('dmRoute').textContent='ХОДОВ '+DM.moves+' • ДО ЦЕЛИ '+d+' • МИНИМУМ '+DM.gen.min;
}
function pzDown(g,e){
 e.preventDefault();grabStart();
 if(DM.solved||g.anim)return;
 if(neighbors(g.cell).indexOf(DM.paz)<0){
  hint(DM,0,'КАК В ПЯТНАШКАХ — ХОДИТЬ МОЖНО ТОЛЬКО СОСЕДУ ПАЗа');return}
 var pt=svgPoint($('dmAsm'),e);
 DR={g:g,type:'pz',ox:pt.x-g.cx,oy:pt.y-g.cy,hx:g.cx,hy:g.cy,pid:e.pointerId,stuck:false};
 g.el.classList.add('lift');$('dmAsm').appendChild(g.el);cap(g.el,e);
}
function pazCellDown(i,e){
 if(i!==DM.paz)return;
 e.preventDefault();grabStart();
 if(DM.solved)return;
 var pt=svgPoint($('dmAsm'),e);
 DR={type:'paz',pid:e.pointerId,px:pt.x,py:pt.y};
}
/* точечная сетка листа (болванка-9: url(#dgrid)) */
function ensureGridDefs(){
 if(document.getElementById('dmGridDefs'))return;
 var d=document.createElement('div');
 d.innerHTML='<svg id="dmGridDefs" width="0" height="0" style="position:absolute"><defs>'+
  '<pattern id="dgrid" width="18" height="18" patternUnits="userSpaceOnUse">'+
  '<circle cx="2" cy="2" r="1" fill="rgba(110,132,168,.22)"/></pattern></defs></svg>';
 document.body.appendChild(d);
}
function dmSlide(g){
 var to=DM.paz,from=g.cell;               /* to — куда встаёт шестерня, from — новый ПАЗ */
 DM.cells[to]=g.n;DM.cells[from]=0;       /* массив клеток — как в б14 slideCore */
 DM.paz=from;g.cell=to;DM.moves++;
 var p=cellXY(to),phi=cellPhi(to);
 g.phi=phi;
 twD(DM,g,p.x,p.y,phi,200,function(){
  dmDots();dmPazDraw();dmHud();
  if(!DM.solved&&chainOkNow())dmWin();
 });
}
function dmWin(){
 DM.solved=true;
 var so=cellXY(DM.paz),d=DM.drive;
 var cellEl=$('dmCellC'+DM.paz);if(cellEl)cellEl.style.display='none';
 var pazT=$('dmPazT');if(pazT)pazT.style.display='none';
 $('dmDriveDock').style.opacity=.3;
 d.cell=DM.paz;
 var t0=null,fx=d.cx,fy=d.cy;
 function st(t){if(!MOUNTED){return}if(t0===null)t0=t;var q=Math.min(1,(t-t0)/420);var e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;
  d.cx=fx+(so.x-fx)*e;d.cy=fy+(so.y-fy)*e;setGXD(d);
  if(q<1)requestAnimationFrame(st);else dmSpin()}
 requestAnimationFrame(st);
}
function dmSpin(){
 var d=DM.drive;d.phi0=d.visPhi%360;d.s=1;d.mul=1;d.driven=true;
 var seen={};seen[d.cell]=1;var q=[d];
 function nodeAt(c){return d.cell===c?d:gearAtCell(c)}
 while(q.length){var a=q.shift();
  neighbors(a.cell).forEach(function(nc){
   if(seen[nc])return;var b=nodeAt(nc);if(!b)return;
   seen[nc]=1;b.phi0=b.phi;b.s=-a.s;b.mul=a.mul*a.Z/b.Z;b.driven=true;q.push(b)})
 }
 DM.auto=16;dmDots();dmHud();
 stageUnlock();
 hint(DM,0,'ПРИВОД НА МЕСТЕ — ЦЕПЬ 1-2-3-4-5 У «ЦЕЛИ», ПОДАВАЙ ТОК');
 var wc=$('dmWinChip');if(wc){wc.textContent='ЦЕПОЧКА ЗАРАБОТАЛА';wc.classList.add('show');
  clearTimeout(DM._winT);DM._winT=setTimeout(guard(function(){wc.classList.remove('show')}),2200)}
}
/* анимация вращения (болванка-9 frame, только пятнашки) */
function frame(ts){
 if(!MOUNTED){DM.raf=0;return}
 var dt=DM.lastT?Math.min(.05,(ts-DM.lastT)/1000):0;DM.lastT=ts;
 if(!(DM.freeze>0)&&DM.auto)DM.om=((DM.om+DM.auto*dt)%360+360)%360;
 for(var k=0;k<DM.gears.length;k++){var g=DM.gears[k];
  if(g.driven&&!g.anim){g.visPhi=(g.phi0+g.s*g.mul*DM.om)%360;setGXD(g)}}
 if(DM.drive&&DM.drive.driven&&!DM.drive.anim){
  DM.drive.visPhi=(DM.drive.phi0+DM.drive.s*DM.drive.mul*DM.om)%360;setGXD(DM.drive)}
 DM.raf=requestAnimationFrame(frame);
}

// ---------- перетаскивание (болванка-9: типы pz и paz) ----------
on(window,'pointermove',guard(function(e){
 if(!DR)return;
 if(DR.pid!=null&&e.pointerId!=null&&e.pointerId!==DR.pid)return;
 DR.moved=true;
 var svg=$('dmAsm');if(!svg)return;
 var pt=svgPoint(svg,e);
 if(DR.type==='pz'){
  var g=DR.g,pitch=CFG[DM.size].pitch;
  var fp={x:pt.x-DR.ox,y:pt.y-DR.oy},pazP=cellXY(DM.paz);
  var hot=$('dmCellC'+DM.paz);
  if(DR.stuck){
   if(dist(fp,pazP)>pitch*.8){DR.stuck=false}
   else{g.cx=pazP.x;g.cy=pazP.y;setGXD(g);return}
  }
  g.cx=Math.max(g.tip,Math.min(748-g.tip,fp.x));
  g.cy=Math.max(g.tip,Math.min(452-g.tip,fp.y));
  if(dist({x:g.cx,y:g.cy},pazP)<pitch*.5){DR.stuck=true;g.cx=pazP.x;g.cy=pazP.y}
  setGXD(g);
  if(hot)hot.classList.toggle('hot',DR.stuck||dist({x:g.cx,y:g.cy},pazP)<pitch*.95);
 }else if(DR.type==='paz'){
  var t=$('dmPazT');
  if(t){t.setAttribute('x',pt.x.toFixed(1));t.setAttribute('y',(pt.y+4).toFixed(1))}
  var N=DM.size*DM.size,start=DM.paz;
  for(var ci=0;ci<N;ci++){
   var elc=$('dmCellC'+ci);if(!elc)continue;
   var cp=cellXY(ci);
   elc.classList.toggle('hot',ci!==start&&neighbors(start).indexOf(ci)>=0&&Math.hypot(pt.x-cp.x,pt.y-cp.y)<CFG[DM.size].pitch*.6);
  }
 }
}));
on(window,'pointerup',guard(function(e){endDrag(e,false)}));
on(window,'pointercancel',guard(function(e){endDrag(e,true)}));
on(window,'blur',guard(function(){endDrag(null,true)}));
function endDrag(e,cancelled){
 if(!DR)return;
 if(e&&DR.pid!=null&&e.pointerId!=null&&e.pointerId!==DR.pid)return;
 if(DR.type==='pz'){
  var g=DR.g;g.el.classList.remove('lift');
  var hot=$('dmCellC'+DM.paz);if(hot)hot.classList.remove('hot');
  var pull=Math.hypot(g.cx-DR.hx,g.cy-DR.hy);
  var pd=dist({x:g.cx,y:g.cy},cellXY(DM.paz));
  if(DR.stuck||pull<14||pd<CFG[DM.size].pitch*.62){dmSlide(g)}
  else{twD(DM,g,DR.hx,DR.hy,g.visPhi,220,null);
   hint(DM,0,pd<CFG[DM.size].pitch*1.1?'ТЯНИ В ПАЗ — ПРИМАГНИТИТСЯ':'В ПАЗ — ТОЛЬКО СОСЕД ПАЗа')}
 }else if(DR.type==='paz'){
  var t=$('dmPazT'),start=DM.paz;
  var pt=e?svgPoint($('dmAsm'),e):null;
  if(t){var sp0=cellXY(start);t.setAttribute('x',sp0.x.toFixed(1));t.setAttribute('y',(sp0.y+4).toFixed(1))}
  var N=DM.size*DM.size;
  for(var ci=0;ci<N;ci++){var elc=$('dmCellC'+ci);if(elc)elc.classList.remove('hot')}
  if(!cancelled&&pt){
   var bi=-1,bd=1e9;
   for(var cj=0;cj<N;cj++){var cp=cellXY(cj);var dd=Math.hypot(pt.x-cp.x,pt.y-cp.y);if(dd<bd){bd=dd;bi=cj}}
   var g2=gearAtCell(bi);
   if(bi!==start&&bd<CFG[DM.size].pitch*.62&&g2&&neighbors(start).indexOf(bi)>=0){dmSlide(g2)}
   else hint(DM,0,'В ПАЗ ВСТАЁТ ТОЛЬКО СОСЕД ПАЗа — ТЯНИ ЕГО ТУДА ИЛИ ПАЗ К НЕМУ');
  }
 }
 DR=null;
}

// ---------- стадии листа: ток (мемори 3 пары) и пуск (болванка-9) ----------
function stageMem(){
 var elg=$('dmMem'),H='';
 MEMT.forEach(function(t,i){
  H+='<div class="mcard" data-i="'+i+'"><span class="rivet r1"></span><span class="rivet r2"></span><span class="rivet r3"></span><span class="rivet r4"></span><div class="mq">?</div><svg class="mfuse" viewBox="0 0 58 66">'+fuseSVG(t)+'</svg></div>';
 });
 elg.innerHTML=H;
 Array.prototype.forEach.call(elg.children,function(card){
  card.addEventListener('click',function(){memClick(+card.getAttribute('data-i'))});
 });
}
function memClick(i){
 if(DM.done[1])return;
 var card=$('dmMem').querySelector('.mcard[data-i="'+i+'"]');
 if(!card||card.classList.contains('ok')||card.classList.contains('open'))return;
 if(!DM.solved){hint(DM,1,'СНАЧАЛА СОБЕРИ ЦЕПЬ У «ЦЕЛИ»');return}
 DM.moves++;dmHud();
 card.classList.add('open');DM.memOpen.push(i);
 if(DM.memOpen.length===2){
  var a=DM.memOpen[0],b=DM.memOpen[1];DM.memOpen=[];
  if(MEMT[a]===MEMT[b]){
   [a,b].forEach(function(k){$('dmMem').querySelector('.mcard[data-i="'+k+'"]').classList.add('ok')});
   var ti=-1;for(var k2=0;k2<MEMT.length;k2++){if(MEMT[k2]===MEMT[a]&&DM.memDone[k2]!==true){ti=k2;break}}
   DM.memDone[ti]=true;
   var n=DM.memDone.filter(Boolean).length;
   DM.pairs=n;
   $('dmMemFlow').style.width=(n/3*100)+'%';
   $('dmMemLbl').textContent='пары '+n+'/3 — ток пойдёт по цепи';
   $('dmMemPill').textContent='ПАР '+n+'/3';
   if(n===3)checkMem();
  }else{
   [a,b].forEach(function(k){var c=$('dmMem').querySelector('.mcard[data-i="'+k+'"]');c.classList.add('no')});
   setTimeout(guard(function(){[a,b].forEach(function(k){var c=$('dmMem').querySelector('.mcard[data-i="'+k+'"]');c.classList.remove('open','no')})}),600);
  }
 }
}
function checkMem(){
 DM.done[1]=true;
 stageUnlock2();
 $('dmSep1').classList.add('ride');
 $('dmZ1').classList.add('done');
 $('dmZ2').classList.add('free');
 $('dmPusk').classList.add('ready');
 hint(DM,1,'ТОК ПОДАН — ЖМИ ПУСК');
}
function stageReset(){
 ['dmChip0','dmChip1','dmChip2'].forEach(function(id,i){var e=$(id);if(!e)return;e.classList.toggle('on',i===0);e.classList.remove('done')});
 ['dmZ1','dmZ2'].forEach(function(id){var e=$(id);if(!e)return;e.classList.remove('free','done')});
 var z1=$('dmZ0');if(z1)z1.classList.add('act');
 ['dmSep0','dmSep1'].forEach(function(id){var e=$(id);if(!e)return;e.classList.remove('ride')});
 var w=$('dmWin');if(w)w.classList.remove('show');
 var pk=$('dmPusk');if(pk)pk.classList.remove('ready','run');
 var cv=$('dmConv');if(cv)cv.classList.remove('run');
 var fl=$('dmMemFlow');if(fl)fl.style.width='0%';
 var lb=$('dmMemLbl');if(lb)lb.textContent='пары 0/3 — ток пойдёт по цепи';
 var pl=$('dmMemPill');if(pl)pl.textContent='ПАР 0/3';
}
function stageUnlock(){
 DM.done[0]=true;
 var c0=$('dmChip0');c0.classList.add('done');c0.classList.remove('on');
 $('dmChip1').classList.add('on');
 $('dmSep0').classList.add('ride');
 $('dmZ1').classList.add('free');
}
function stageUnlock2(){
 var c1=$('dmChip1');c1.classList.add('done');c1.classList.remove('on');
 $('dmChip2').classList.add('on');
}
function dmPusk(){
 if(DM.running)return;
 if(!DM.done[1]){hint(DM,2,'СНАЧАЛА ПОДАЙ ТОК');return}
 DM.running=true;
 $('dmConv').classList.add('run');
 var pk=$('dmPusk');
 pk.classList.add('run');pk.classList.remove('ready');
 DM.launchT=setTimeout(guard(function(){
  DM.done[2]=true;
  var c2=$('dmChip2');c2.classList.add('done');c2.classList.remove('on');
  var w=$('dmWin');if(w)w.classList.add('show');
  var st=$('dmStamp');st.className='hstamp';st.textContent='СМЕНА СДАНА · ФЕ-М2 · ДЕНЬ';
  dmFinalStars();
 }),1500);
}
function dmFinalStars(){
 var min=DM.gen.min;
 var extra=Math.max(0,DM.moves-min);
 var stars=extra<=0?3:(extra<=3?2:1);
 $('dmRoute').textContent='ХОДОВ '+DM.moves+' • МИНИМУМ '+min+' • ЗВЁЗДЫ '+stars+'/3';
 if(window.HR)HR.win(stars,'СМЕНА СДАНА · ДЕНЬ · МАСТЕР');
}

// ---------- скелет листа (вид цеха целиком, по б9) ----------
var SKEL=
'<div class="hfitwrap" id="hfitwrap"><div class="hfit" id="hfit">'+
'<div class="hpage">'+
 '<div class="hsheet">'+
  '<div class="hframe"></div>'+
  '<div class="hstrip">'+
   '<div class="hstitle">ЦЕХ ШЕСТЕРЁН • ТЕХПРОЦЕСС СМЕНЫ 8 • МАСТЕР<small id="dmSub"></small></div>'+
   '<div class="hchips">'+
    '<div class="hchip on" id="dmChip0"><div class="n">1</div><div class="t">ПЯТНАШКИ-15<small>как в «игре в 15»</small></div><div class="lamp"></div></div>'+
    '<div class="hchip" id="dmChip1"><div class="n">2</div><div class="t">ТОК<small>щиток на стене</small></div><div class="lamp"></div></div>'+
    '<div class="hchip" id="dmChip2"><div class="n">3</div><div class="t">ПУСК<small>конвейер</small></div><div class="lamp"></div></div>'+
   '</div>'+
  '</div>'+
  '<div class="hzones">'+
   '<div class="hzone hz1 act" id="dmZ0">'+
    '<div class="hzh"><b>1</b>ДОВЕДИ ЦЕПЬ ДО «ЦЕЛИ»</div>'+
    '<div class="hzs">в ПАЗ встаёт только СОСЕД ПАЗа — тапни его, тяни в ПАЗ или тяни сам ПАЗ • цепь 1-2-3-4-5, №5 на «ЦЕЛИ» — привод займёт ПАЗ, цепь закрутится</div>'+
    '<svg id="dmAsm" class="asm" viewBox="0 0 760 470"></svg>'+
    '<div class="dz-side">'+
     '<div class="sampbox"><div class="cap2">ПРАВИЛО — КАК В «ИГРЕ В 15»</div><svg id="dmSample" width="200" height="52" viewBox="0 0 200 52"></svg></div>'+
     '<div class="zcnt"><i class="gd2"></i><span id="dmChain">ДО ЦЕЛИ: 0</span></div>'+
     '<div class="zhint" id="dmHint0"></div>'+
    '</div>'+
   '</div>'+
   '<div class="hsep" id="dmSep0"><svg viewBox="0 0 52 12"><line x1="2" y1="6" x2="42" y2="6" stroke="#55606e" stroke-width="2" stroke-dasharray="5 5"/><path d="M42 1 50 6 42 11" fill="none" stroke="#55606e" stroke-width="2"/></svg><div class="rider"><svg viewBox="-60 -60 120 120"><g transform="scale(.5)">'+gearInner(12,57.6,0,0)+'</g></svg></div><div class="lbl">механизм готов</div></div>'+
   '<div class="hzone hz2" id="dmZ1">'+
    '<div class="hzh"><b>2</b>ПОДАЧА ТОКА</div>'+
    '<div class="hzs">мемори: найди 3 пары предохранителей</div>'+
    '<div class="memgrid" id="dmMem"></div>'+
    '<div class="memflow"><i id="dmMemFlow"></i></div>'+
    '<div class="memlbl" id="dmMemLbl">пары 0/3 — ток пойдёт по цепи</div>'+
    '<div class="zhint" id="dmHint1"></div>'+
    '<div class="lockov" id="dmLock1"><svg width="34" height="40" viewBox="0 0 40 46"><rect x="5" y="20" width="30" height="22" rx="4" fill="rgba(241,233,215,.9)" stroke="#3c4552" stroke-width="2.5"/><path d="M12 20v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#3c4552" stroke-width="2.5"/><circle cx="20" cy="30" r="3.5" fill="#3c4552"/></svg><div class="lt">закрыто — собери механизм</div></div>'+
   '</div>'+
   '<div class="hsep" id="dmSep1"><svg viewBox="0 0 52 12"><line x1="2" y1="6" x2="42" y2="6" stroke="#8a94a3" stroke-width="2" stroke-dasharray="5 5"/><path d="M42 1 50 6 42 11" fill="none" stroke="#8a94a3" stroke-width="2"/></svg><div class="rider"><svg viewBox="-60 -60 120 120"><g transform="scale(.45)">'+gearInner(16,57.6,1,0)+'</g></svg></div><div class="lbl">ток подан</div></div>'+
   '<div class="hzone hz3" id="dmZ2">'+
    '<div class="hzh"><b>3</b>ПУСК</div>'+
    '<div class="hzs">конвейер редукторного цеха</div>'+
    '<div class="convwrap" id="dmConvWrap"><svg class="convsvg" id="dmConv" viewBox="0 0 300 112" aria-hidden="true">'+
     '<rect x="8" y="42" width="284" height="30" rx="15" fill="#fbf6e8" stroke="#2e3542" stroke-width="2.5"/>'+
     '<line x1="22" y1="57" x2="278" y2="57" stroke="#55606e" stroke-width="2.5" stroke-dasharray="10 8"/>'+
     '<g transform="translate(40,88)"><g class="roller"><circle r="8" fill="#f1e9d7" stroke="#2e3542" stroke-width="2"/><path d="M-5 0H5M0 -5V5" stroke="#2e3542" stroke-width="1.6" fill="none"/></g></g>'+
     '<g transform="translate(95,88)"><g class="roller"><circle r="8" fill="#f1e9d7" stroke="#2e3542" stroke-width="2"/><path d="M-5 0H5M0 -5V5" stroke="#2e3542" stroke-width="1.6" fill="none"/></g></g>'+
     '<g transform="translate(150,88)"><g class="roller"><circle r="8" fill="#f1e9d7" stroke="#2e3542" stroke-width="2"/><path d="M-5 0H5M0 -5V5" stroke="#2e3542" stroke-width="1.6" fill="none"/></g></g>'+
     '<g transform="translate(205,88)"><g class="roller"><circle r="8" fill="#f1e9d7" stroke="#2e3542" stroke-width="2"/><path d="M-5 0H5M0 -5V5" stroke="#2e3542" stroke-width="1.6" fill="none"/></g></g>'+
     '<g transform="translate(260,88)"><g class="roller"><circle r="8" fill="#f1e9d7" stroke="#2e3542" stroke-width="2"/><path d="M-5 0H5M0 -5V5" stroke="#2e3542" stroke-width="1.6" fill="none"/></g></g>'+
     '<g transform="translate(70,20)"><g class="cg">'+gearInner(14,34,0,0)+'</g></g>'+
     '<g transform="translate(120,24)"><g class="cg">'+gearInner(10,27,1,0)+'</g></g>'+
     '<g id="dmTrolley" transform="translate(30 42)"><rect x="-16" y="-6" width="32" height="7" rx="2.5" fill="#8a94a3" stroke="#2e3542" stroke-width="1.6"/><g transform="translate(0,-19)">'+gearInner(12,36,0,0)+'</g></g>'+
     '<path d="M40 12h30m0 0-7-5m7 5-7 5" stroke="#55606e" stroke-width="2" fill="none" stroke-dasharray="4 3"/>'+
    '</svg><div style="display:flex;align-items:center;gap:10px"><div class="pusk" id="dmPusk">ПУСК</div><div style="font-size:12.5px;font-weight:800;color:var(--ink3);letter-spacing:.6px;text-transform:uppercase">включается<br>после подачи тока</div></div></div>'+
    '<div class="zhint" id="dmHint2"></div>'+
    '<div class="lockov" id="dmLock2"><svg width="34" height="40" viewBox="0 0 40 46"><rect x="5" y="20" width="30" height="22" rx="4" fill="rgba(241,233,215,.9)" stroke="#3c4552" stroke-width="2.5"/><path d="M12 20v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#3c4552" stroke-width="2.5"/><circle cx="20" cy="30" r="3.5" fill="#3c4552"/></svg><div class="lt">ждёт тока</div></div>'+
   '</div>'+
  '</div>'+
  '<div class="hwinchip" id="dmWin">ЦЕПОЧКА ЗАРАБОТАЛА</div>'+
  '<div class="hstamp" id="dmStamp">ДНЕВНОЙ ЛИСТ · ФЕ-М2 · СМЕНА 8</div>'+
  '<div class="hbbar">'+
   '<div class="hpill" id="dmRoute">ХОДОВ 0 • ДО ЦЕЛИ 0</div>'+
   '<div class="hpill" id="dmMemPill">ПАР 0/3</div>'+
   '<button class="lvbtn act" id="dmReset" style="margin-left:auto">СБРОС · ТА ЖЕ СМЕНА ЗАНОВО</button>'+
  '</div>'+
 '</div>'+
'</div>'+
'</div></div>';

/* образец правила (болванка-9 buildPzSample) */
function buildSample(){
 var sp=$('dmSample');if(!sp)return;
 sp.innerHTML='<rect x="10" y="8" width="36" height="36" rx="7" fill="none" stroke="#b8860b" stroke-width="2.5" stroke-dasharray="5 4"/>'
  +'<text class="pzcap" x="28" y="52" style="font-size:12.5px">ПАЗ</text>'
  +'<path d="M52 26h16m0 0-6-5m6 5-6 5" stroke="#55606e" stroke-width="2.2" fill="none"/>'
  +'<g transform="translate(96 26)">'+gearInner(ZGZ,16,0,0)+'</g>'
  +'<g transform="translate(96 26)"><circle class="nbc" r="7"/><text class="nbt" y="2.5" text-anchor="middle" style="font-size:12.5px">2</text></g>'
  +'<circle cx="74" cy="26" r="4" fill="#2ea44f" stroke="#fff" stroke-width="1.3"/>'
  +'<text class="pzcap" x="146" y="23" style="font-size:12.5px">СОСЕДА ПАЗа</text>'
  +'<text class="pzcap" x="146" y="34" style="font-size:12.5px">ТАПНИ — ВСТАНЕТ В ПАЗ</text>';
}

// ---------- монтирование ----------
function mount(el,opt){
 MOUNTED=true;
 ensureGridDefs();
 var li=opt.li,variant=opt.variant;
 DM.li=li;DM.variant=variant;
 var gen=genLevel(li,variant);
 if(!gen){gen=genLevel(li,0);DM.variant=0}
 DM.gen=gen;
 DM.size=gen.size;
 el.innerHTML=SKEL;
 $('dmSub').textContent=LEVELS[li].sub;
 var ttl=document.querySelector('#hroot .hstitle');
 if(ttl)ttl.childNodes[0].textContent='ЦЕХ ШЕСТЕРЁН • ТЕХПРОЦЕСС СМЕНЫ '+LEVELS[li].shift+' • МАСТЕР';
 var st=$('dmStamp');st.textContent='ДНЕВНОЙ ЛИСТ · ФЕ-М2 · СМЕНА '+LEVELS[li].shift;
 $('dmPusk').addEventListener('click',dmPusk);
 $('dmReset').addEventListener('click',function(){loadLevel()});
 stageMem();
 buildSample();
 dmBuild();
 if(!DM.raf)DM.raf=requestAnimationFrame(frame);
 fit();
}
function loadLevel(){
 var gen=genLevel(DM.li,DM.variant);
 if(!gen)gen=genLevel(DM.li,0);
 DM.gen=gen;DM.size=gen.size;
 dmBuild();
}
function unmount(){
 MOUNTED=false;
 BIND.forEach(function(b){try{b[0].removeEventListener(b[1],b[2])}catch(e){}});
 BIND=[];
 if(DM.launchT){clearTimeout(DM.launchT);DM.launchT=null}
 clearTimeout(DM._hintT);clearTimeout(DM._winT);
 if(DM.raf){cancelAnimationFrame(DM.raf);DM.raf=0}
 DR=null;DM.lastT=null;
}
function fit(){
 var f=$('hfit'),wrap=$('hfitwrap');
 var vp=document.getElementById('viewport');
 if(!f||!wrap||!vp)return;
 var w=1312,h=f.offsetHeight||700;
 var sc=(window.VI_mobFit?VI_mobFit(vp,w,h):Math.min((vp.clientWidth-4)/w,(vp.clientHeight-4)/h,1.12));
 if(!isFinite(sc)||sc<=0.05)sc=1;
 f.style.transform='scale('+sc+')';
 wrap.style.width=(w*sc)+'px';
 wrap.style.height=(h*sc)+'px';
 wrap.style.marginTop=Math.max(0,(vp.clientHeight-h*sc)/2-4)+'px';
}

// ---------- тест-хуки ----------
var __t={
 version:'5.0.12 · день-мастер (болванка-9, вид цеха целиком)',
 dmLevel:function(li,variant){DM.li=li;DM.variant=variant||0;loadLevel();return {ok:true,lv:li}},
 state:function(){
  var pos=[];
  for(var n=1;n<=5;n++)pos.push(DM.cells.indexOf(n));
  return {lv:DM.li,id:LEVELS[DM.li].id,shift:LEVELS[DM.li].shift,size:DM.size,
   moves:DM.moves,min:DM.gen.min,minSlides:DM.gen.minSlides,
   solved:!!DM.solved,chainOk:chainOkNow(),cells:DM.cells.slice(),
   paz:DM.paz,cel:DM.cel,chain:pos,pairs:DM.pairs,tokDone:!!DM.done[1],
   running:!!DM.running,won:!!DM.done[2]};
 },
 genDebug:function(li,variant){
  var g=genLevel(li,variant);
  if(!g)return {ok:false,li:li,variant:variant};
  return {ok:true,li:li,cel:g.cel,paz:g.paz,chain:g.chain,minSlides:g.minSlides,min:g.min,size:g.size};
 },
 slide:function(src){
  if(src===DM.paz||!DM.cells[src])return {ok:false};
  if(neighbors(DM.paz).indexOf(src)<0)return {ok:false};
  dmSlide(gearAtCell(src));
  return {ok:true,moves:DM.moves};
 },
 solvePlan:function(){
  var pos=[];for(var n=1;n<=5;n++)pos.push(DM.cells.indexOf(n));
  pos.push(DM.paz);
  var sol=bfsSolve(pos,DM.cel,DM.size);
  if(!sol)return {ok:false,reason:'решатель не нашёл цель'};
  var slides=0;
  sol.plan.forEach(function(src){
   var g=gearAtCell(src);
   if(g&&neighbors(DM.paz).indexOf(src)>=0){dmSlide(g);slides++}
  });
  return {ok:chainOkNow(),done:DM.solved,slides:slides,need:DM.gen.minSlides};
 },
 solveTok:function(){
  var seen={},guard=0;
  MEMT.forEach(function(t,i){(seen[t]=seen[t]||[]).push(i)});
  Object.keys(seen).forEach(function(t){memClick(seen[t][0]);memClick(seen[t][1])});
  return {ok:!!DM.done[1],pairs:DM.pairs};
 },
 pusk:function(){dmPusk();return {running:DM.running}},
 moves:function(){return DM.moves}
};

return {mount:mount,unmount:unmount,fit:fit,__t:__t};
})();
window.HR_DM=HR_DM;

/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — 5.0.12 · HR_DI — ДЕНЬ · ИНЖЕНЕР «ГИБРИД» (смены 12–15)
   Перенос одобренной болванки-14 (v5.0.10) один в один:
   сборка всегда 4×4 (15 шестерён + ПАЗ); лишние 1/2/2/3 — попытка
   поставить: отказ «ЛИШНЯЯ — НЕ ТРАТЬ ХОД», ход списывается;
   щиток на 4 пары; паз-правило (с ДИ2): привод займёт ПАЗ, только
   когда сосед ПАЗа — №5 на «ЦЕЛИ»; аварийный вызов (с ДИ3): привод
   снят — верни шестерню — ПРИВОД-2, на ДИ4 двойной вызов (ПРИВОД-3);
   лимит = минимум решателя (BFS по сжатому состоянию) + запас
   инженера +2; физика хвата б14 (клон с точкой хвата, доезд 110 мс,
   возврат 160 мс); звёзды: 3 — минимум, 2 — +1, 1 — в лимите.
   Отличия от болванки — только посадка в сборку: раскладка смены
   детерминирована (смена + эпоха сброса), кнопки уровней заменены
   переходом по карте смен, «СБРОС» перезапускает ту же смену,
   победа уходит в общий прогресс игры. Правила не тронуты.
   ============================================================ */
var HR_DI=(function(){

// ---------- утилиты (из болванки-14) ----------
function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
function shuffle(r,arr){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function el(tag,cls,css){var e=document.createElement(tag);if(cls)e.className=cls;if(css)e.setAttribute('style',css);return e}
function txt(tag,cls,html){var e=el(tag,cls);e.innerHTML=html;return e}
function $(id){return document.getElementById(id)}

// ---------- палитры шестерён (одобренные дневные скрины) ----------
var PAL={
 gold:{body:'#d09a2f',st:'#8a6510',ring:'#a67718',key:'#f7ead0',hub:'#a67718'},
 red:{body:'#c0564f',st:'#7e2d24',ring:'#8f3a33',key:'#f2d9d4',hub:'#8f3a33'},
 grey:{body:'#b6ad96',st:'#8d866f',ring:'#948c76',key:'#e8e2cf',hub:'#948c76'},
 dark:{body:'#3c455c',st:'#232b3e',ring:'#2a3348',key:'#c9d2e2',hub:'#c0392b'}
};
function gearSVG(z,ro,pal){
 var p=PAL[pal||'gold'],S=2*ro+6,h=ro+3,rr=ro*0.80,d='';
 for(var i=0;i<z;i++){
  var st=2*Math.PI/z,a=i*st;
  var pt=function(ang,r){return (Math.cos(ang)*r).toFixed(2)+','+(Math.sin(ang)*r).toFixed(2)};
  d+='M'+pt(a+st*0.08,rr)+'L'+pt(a+st*0.22,ro)+'L'+pt(a+st*0.42,ro)+'L'+pt(a+st*0.56,rr)+'L'+pt(a+st*0.92,rr);
 }
 var k=+(ro*0.22).toFixed(1);
 return '<svg width="'+S+'" height="'+S+'" viewBox="'+(-h)+' '+(-h)+' '+S+' '+S+'">'
  +'<circle r="'+rr+'" fill="'+p.body+'" stroke="'+p.st+'" stroke-width="1.6"/>'
  +'<path d="'+d+'" fill="'+p.body+'" stroke="'+p.st+'" stroke-width="1.6"/>'
  +'<circle r="'+(ro*0.62).toFixed(1)+'" fill="none" stroke="'+p.ring+'" stroke-width="2"/>'
  +'<circle r="'+(ro*0.52).toFixed(1)+'" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="3"/>'
  +'<rect x="'+(-k)+'" y="'+(-k)+'" width="'+(2*k)+'" height="'+(2*k)+'" fill="none" stroke="'+p.key+'" stroke-width="2" transform="rotate(45)"/>'
  +'<circle r="'+(ro*0.14).toFixed(1)+'" fill="'+p.hub+'" stroke="'+p.st+'" stroke-width="1.2"/></svg>';
}

// ---------- константы (болванка-14) ----------
var M=4,NC=M*M;
var PITCH=92,TIP=50;
var FIELDW=530,FIELDH=430;
var TRAYX=406,TRAYW=118;
var GX0=(TRAYX-8-(PITCH*(M-1)+2*TIP))/2+TIP,GY0=(FIELDH-(PITCH*(M-1)+2*TIP))/2+TIP;
var TOKSYMS=['10А','16А','20А','25А'];
var CALLMS=1800;
var LEVELS=[
 {id:'ДИ1',shift:12,tray:1,pazRule:false,calls:0,scramble:60,floor:8,
  sub:'смена 12 — вводная: лишняя одна, вызова ещё нет, привод встанет в ПАЗ сразу после цепи и тока'},
 {id:'ДИ2',shift:13,tray:2,pazRule:true,calls:0,scramble:80,floor:10,
  sub:'смена 13 — паз-правило: привод займёт ПАЗ, только когда сосед ПАЗа — №5 на «ЦЕЛИ»'},
 {id:'ДИ3',shift:14,tray:2,pazRule:true,calls:1,scramble:95,floor:12,
  sub:'смена 14 — после пуска аварийный вызов: привод снимается, одну шестерню цепи сдвигает в сторону'},
 {id:'ДИ4',shift:15,tray:3,pazRule:true,calls:2,scramble:110,floor:14,
  sub:'смена 15 — двойной вызов: после ПРИВОД-2 ещё один срыв -> ПРИВОД-3 • лишних три'}
];
function rcOf(i){return {r:(i/M)|0,c:i%M}}
function adj(a,b){var ra=(a/M)|0,ca=a%M,rb=(b/M)|0,cb=b%M;return Math.abs(ra-rb)+Math.abs(ca-cb)===1}
var NB=(function(){var n=[];for(var i=0;i<NC;i++){var r=(i/M)|0,c=i%M,a=[];if(r>0)a.push(i-M);if(r<M-1)a.push(i+M);if(c>0)a.push(i-1);if(c<M-1)a.push(i+1);n.push(a)}return n})();

// ============================================================
//  РЕШАТЕЛЬ — BFS по сжатому состоянию (болванка-14)
// ============================================================
var BDIST=new Uint8Array(1<<24);
function keyOf(p){return p[0]|(p[1]<<4)|(p[2]<<8)|(p[3]<<12)|(p[4]<<16)|(p[5]<<20)}
function decode(k){return [k&15,(k>>4)&15,(k>>8)&15,(k>>12)&15,(k>>16)&15,(k>>20)&15]}
function goalQ(p,cel,pazRule){
 if(p[4]!==cel)return false;
 if(!adj(p[0],p[1])||!adj(p[1],p[2])||!adj(p[2],p[3])||!adj(p[3],p[4]))return false;
 if(pazRule&&!adj(p[5],cel))return false;
 return true;
}
function stepState(p,n){
 var out=p.slice();
 for(var j=0;j<5;j++)if(out[j]===n){out[j]=p[5];break}
 out[5]=n;
 return out;
}
function bfsSolve(startP,cel,pazRule){
 BDIST.fill(0);
 var start=keyOf(startP);
 if(goalQ(startP,cel,pazRule))return {min:0,plan:[]};
 BDIST[start]=1;
 var q=[start],head=0,goalK=-1,goalD=0;
 while(head<q.length){
  var cur=q[head++],d=BDIST[cur],P=decode(cur),pz=P[5],nb=NB[pz];
  for(var k=0;k<nb.length;k++){
   var q2=stepState(P,nb[k]),kk=keyOf(q2);
   if(BDIST[kk])continue;
   if(goalQ(q2,cel,pazRule)){goalK=kk;goalD=d;break}
   BDIST[kk]=d+1;
   q.push(kk);
   if(q.length>6000000)return null;
  }
  if(goalK>=0)break;
 }
 if(goalK<0)return null;
 var plan=[],cur=goalK,stored=goalD+1;
 while(stored>1){
  var src=(cur>>20)&15;
  plan.push(src);
  var P=decode(cur),prev=-1,bn=NB[src];
  for(var c=0;c<bn.length&&prev<0;c++){
   var cand=stepState(P,bn[c]),ck=keyOf(cand);
   if(BDIST[ck]===stored-1)prev=ck;
  }
  if(prev<0)return null;
  cur=prev;stored--;
 }
 plan.reverse();
 return {min:goalD,plan:plan};
}

// ============================================================
//  ГЕНЕРАТОР — от собранного листа обратными ходами (болванка-14)
// ============================================================
function genLevel(li,variant){
 var lv=LEVELS[li];
 var rng=FEcore.rng(9173+li*1013+variant*271);
 for(var attempt=0;attempt<14;attempt++){
  var cel=ri(rng,0,NC-1);
  var cnb=shuffle(rng,NB[cel]);
  var pazHome=cnb[0];
  var path=[cel],cur=cel,guard=0;
  while(path.length<5&&guard++<80){
   var ns=NB[cur].filter(function(x){return path.indexOf(x)<0&&x!==pazHome});
   if(!ns.length){cur=path[path.length-2];continue}
   var nxt=ns[ri(rng,0,ns.length-1)];
   path.push(nxt);cur=nxt;
  }
  if(path.length<5)continue;
  var rest=[];for(var i=0;i<NC;i++)if(path.indexOf(i)<0&&i!==pazHome)rest.push(i);
  if(rest.length!==10)continue;
  var fill=shuffle(rng,[6,7,8,9,10,11,12,13,14,15]);
  var cells=new Array(NC).fill(0);
  for(var t=0;t<5;t++)cells[path[t]]=5-t;
  for(var f=0;f<rest.length;f++)cells[rest[f]]=fill[f];
  cells[pazHome]=0;
  var pos=[0,0,0,0,0,pazHome];
  for(var n2=1;n2<=5;n2++)pos[n2-1]=cells.indexOf(n2);
  var pz=pazHome;
  var slides=lv.scramble+ri(rng,0,20);
  for(var s2=0;s2<slides;s2++){
   var ns2=NB[pz],nn=ns2[ri(rng,0,ns2.length-1)];
   var gi=cells[nn];
   cells[pz]=gi;cells[nn]=0;pz=nn;
  }
  for(var n3=1;n3<=5;n3++)pos[n3-1]=cells.indexOf(n3);
  pos[5]=pz;
  if(goalQ(pos,cel,lv.pazRule))continue;
  var sol=bfsSolve(pos,cel,lv.pazRule);
  if(!sol||sol.min<lv.floor)continue;
  var deck=shuffle(rng,[0,0,1,1,2,2,3,3]);
  return {lv:li,variant:variant,cells:cells,cel:cel,paz:pz,pos:pos,
   chain:path,trayN:lv.tray,deck:deck,
   minSlides:sol.min,plan:sol.plan,
   min:sol.min+8+lv.calls,limit:sol.min+8+lv.calls+4};/*P2: дневной запас Хроноса 4*/
 }
 return null;
}

// ---------- состояние ----------
var S={lv:0,variant:0,gen:null,cells:[],paz:0,moves:0,
 tokOpen:[],tokMatch:[],tokChecking:false,tokPairs:0,tokDone:false,
 chainOk:false,pazOk:false,
 driveIn:'dock',callActive:false,shifted:0,puskN:0,callsDone:0,callTimer:null,
 won:false,stars:0,dead:false,flashT:null,drag:null};
var MOUNTED=false,BIND=[];
function on(target,type,fn){target.addEventListener(type,fn);BIND.push([target,type,fn])}
function guard(fn){return function(){if(!MOUNTED)return;return fn.apply(null,arguments)}}

function chainCheck(){
 var g=S.gen,pos=[];
 for(var n=1;n<=5;n++)pos.push(S.cells.indexOf(n));
 S.chainOk=pos[4]===S.gen.cel&&adj(pos[0],pos[1])&&adj(pos[1],pos[2])&&adj(pos[2],pos[3])&&adj(pos[3],pos[4])&&!S.callActive;
 S.pazOk=adj(S.paz,S.gen.cel);
 return S.chainOk;
}

function loadLevel(li,variant){
 S.lv=li;S.variant=variant;
 S.gen=genLevel(li,variant);
 if(!S.gen){S.gen=genLevel(li,0);S.variant=0}
 resetState();
 buildBoardDom();buildTokDom();buildLvbar();
 renderAll();
}
function resetState(){
 S.cells=S.gen.cells.slice();S.paz=S.gen.paz;
 S.moves=0;S.tokOpen=[];S.tokMatch=[];S.tokChecking=false;S.tokPairs=0;S.tokDone=false;
 S.driveIn='dock';S.callActive=false;S.shifted=0;S.puskN=0;S.callsDone=0;
 S.won=false;S.stars=0;S.dead=false;S.drag=null;
 if(S.callTimer){clearTimeout(S.callTimer);S.callTimer=null}
 chainCheck();
}

// ============================================================
//  РЕНДЕР (болванка-14)
// ============================================================
var DOM={};
function cellXY(i){var rc=rcOf(i);return {x:GX0+rc.c*PITCH,y:GY0+rc.r*PITCH}}

function buildBoardDom(){
 var f=$('boardfield');f.innerHTML='';
 DOM.dots=el('div');DOM.dots.setAttribute('style','position:absolute;inset:0;pointer-events:none');
 DOM.pazc=el('div','pazc');DOM.pazl=txt('div','pazl','ПАЗ');
 DOM.celc=el('div','celc');DOM.cellChip=txt('div','cell','ЦЕЛЬ');
 DOM.trayBox=el('div','traybox');DOM.trayLab=txt('div','traylab','ЛИШНИЕ');DOM.traySub=txt('div','traysub','выглядит рабочей —<br>в цепи её нет');
 DOM.trayGears=[];
 for(var t=0;t<S.gen.trayN;t++){
  var tg=el('div','tgear');tg.innerHTML=gearSVG(12,26,'grey');
  tg.setAttribute('style','width:58px;height:58px;left:'+(TRAYX+(TRAYW-58)/2)+'px;top:'+(46+t*84)+'px');
  tg.__tray=t;DOM.trayGears.push(tg);
 }
 DOM.gears={};
 for(var n=1;n<=15;n++){
  var g=el('div','gt');g.innerHTML=gearSVG(14,TIP,n===1?'red':'gold');
  g.setAttribute('style','width:106px;height:106px');
  var bd=txt('div','bdg',''+n);bd.setAttribute('style','left:36px;top:36px;width:34px;height:34px;font-size:21px');
  g.appendChild(bd);g.__n=n;
  DOM.gears[n]=g;
 }
 DOM.drive=el('div','gdrive');DOM.drive.innerHTML=gearSVG(16,24,'dark');
 DOM.drive.setAttribute('style','width:54px;height:54px;display:none');
 DOM.drvl=txt('div','drvl','ПРИВОД-1');DOM.drvl.setAttribute('style','display:none');
 DOM.sdvz=txt('div','sdvz','СДВИНУЛА');DOM.sdvz.setAttribute('style','display:none');
 DOM.sdvzC=el('div');DOM.sdvzC.setAttribute('style','position:absolute;border:2.5px dashed #e34a3f;border-radius:50%;display:none;z-index:5;pointer-events:none');
 DOM.fhint=el('div','fhint');DOM.fhint.setAttribute('style','display:none');
 f.appendChild(DOM.pazc);f.appendChild(DOM.pazl);f.appendChild(DOM.celc);f.appendChild(DOM.cellChip);
 f.appendChild(DOM.trayBox);f.appendChild(DOM.trayLab);f.appendChild(DOM.traySub);
 DOM.trayGears.forEach(function(t){f.appendChild(t)});
 f.appendChild(DOM.dots);
 for(var n2=1;n2<=15;n2++)f.appendChild(DOM.gears[n2]);
 f.appendChild(DOM.sdvzC);f.appendChild(DOM.sdvz);
 f.appendChild(DOM.drive);f.appendChild(DOM.drvl);
 f.appendChild(DOM.fhint);
 $('dockGear').innerHTML=gearSVG(16,22,'dark');
 $('dockGear').style.width='50px';$('dockGear').style.height='50px';
 bindBoardEvents();
}
function buildTokDom(){
 var tg=$('tokgrid');tg.innerHTML='';
 S.domCards=[];
 S.gen.deck.forEach(function(sym,i){
  var c=txt('div','fcard','?');c.__i=i;
  c.addEventListener('click',function(){openCard(i)});
  tg.appendChild(c);S.domCards.push(c);
 });
}
function buildLvbar(){
 var b=$('lvbar');b.innerHTML='';
 var rb=txt('button','lvbtn act','СБРОС · ТА ЖЕ СМЕНА ЗАНОВО');
 rb.addEventListener('click',function(){resetLevel()});
 b.appendChild(rb);
 var info=txt('span','lvinfo','ДЕНЬ · ИНЖЕНЕР · ГИБРИД · ЛИМИТ = МИНИМУМ РЕШАТЕЛЯ + ЗАПАС ИНЖЕНЕРА +4 · ГЕНЕРАЦИЯ ОТ СОБРАННОГО ЛИСТА');
 b.appendChild(info);
}
function resetLevel(){resetState();renderAll()}

function renderAll(){
 if(!MOUNTED)return;
 renderBoard();renderTok();renderPusk();renderChips();
}
function renderBoard(){
 var g=S.gen;
 var pp=cellXY(S.paz),pc=cellXY(g.cel);
 DOM.pazc.setAttribute('style','left:'+(pp.x-48)+'px;top:'+(pp.y-48)+'px;width:96px;height:96px');
 DOM.pazl.setAttribute('style','left:'+(pp.x)+'px;top:'+(pp.y-6)+'px;transform:translateX(-50%)');
 DOM.celc.setAttribute('style','left:'+(pc.x-56)+'px;top:'+(pc.y-56)+'px;width:112px;height:112px');
 DOM.cellChip.setAttribute('style','left:'+(pc.x)+'px;top:'+(pc.y+TIP+2)+'px');
 DOM.trayBox.setAttribute('style','left:'+TRAYX+'px;top:8px;width:'+TRAYW+'px;height:'+(FIELDH-16)+'px');
 DOM.trayLab.setAttribute('style','left:'+TRAYX+'px;top:14px;width:'+TRAYW+'px');
 DOM.traySub.setAttribute('style','left:'+(TRAYX+6)+'px;top:'+(g.trayN===1?162:46+g.trayN*84-6)+'px;width:'+(TRAYW-12)+'px');
 DOM.trayGears.forEach(function(tg,i){
  var lift=(S.flashLish&&i===0)?'transform:translate(-4px,-16px) rotate(-7deg);':'';
  tg.setAttribute('style','width:58px;height:58px;left:'+(TRAYX+(TRAYW-58)/2-4)+'px;top:'+(46+i*84)+'px;'+lift);
 });
 for(var n=1;n<=15;n++){
  var gi=S.cells.indexOf(n),elg=DOM.gears[n],p=cellXY(gi);
  var off=(S.callActive&&S.shifted===n)?'transform:translate('+(S.shiftDX|0)+'px,'+(S.shiftDY|0)+'px);':'transform:none;';
  elg.setAttribute('style','width:106px;height:106px;left:'+(p.x-53)+'px;top:'+(p.y-53)+'px;'+off);
 }
 var h='';
 for(var i=0;i<NC;i++){
  if(!S.cells[i])continue;
  var rc=rcOf(i);
  [[0,1],[1,0]].forEach(function(dv){
   var r2=rc.r+dv[0],c2=rc.c+dv[1];if(r2>=M||c2>=M)return;
   var j=r2*M+c2;if(!S.cells[j])return;
   var a=cellXY(i),b2=cellXY(j);
   h+='<div class="mdot" style="left:'+((a.x+b2.x)/2-5)+'px;top:'+((a.y+b2.y)/2-5)+'px"></div>';
  });
 }
 DOM.dots.innerHTML=h;
 if(S.callActive&&S.shifted){
  var sp=cellXY(S.cells.indexOf(S.shifted));
  DOM.sdvz.setAttribute('style','display:block;left:'+(sp.x)+'px;top:'+(sp.y-34)+'px');
  DOM.sdvzC.setAttribute('style','display:block;left:'+(sp.x-TIP+4)+'px;top:'+(sp.y-TIP+4)+'px;width:'+((TIP-4)*2)+'px;height:'+((TIP-4)*2)+'px');
 }else{DOM.sdvz.style.display='none';DOM.sdvzC.style.display='none'}
 if(S.driveIn==='paz'){
  DOM.drive.style.display='block';
  DOM.drive.setAttribute('style','width:54px;height:54px;left:'+(pp.x-27)+'px;top:'+(pp.y-27)+'px');
  DOM.drvl.style.display='block';
  DOM.drvl.setAttribute('style','left:'+(pp.x+TIP-2)+'px;top:'+(pp.y-9)+'px');
  DOM.drvl.textContent='ПРИВОД-'+Math.max(1,S.puskN);
 }else{DOM.drive.style.display='none';DOM.drvl.style.display='none'}
 $('dockGear').style.opacity=S.driveIn==='paz'?'.3':'1';
}
function renderTok(){
 var g=S.gen;
 S.domCards.forEach(function(c,i){
  var sym=g.deck[i];
  var matched=S.tokMatch.indexOf(i)>=0,open=S.tokOpen.indexOf(i)>=0;
  c.className='fcard'+(matched?' match':open?' open':'');
  c.innerHTML=(matched||open)?TOKSYMS[sym]+(matched?'<span class="para">ПАРА</span>':''):'?';
 });
 $('toklock').style.display=(!S.chainOk&&!S.tokDone)?'flex':'none';
 $('toklock').firstElementChild.textContent=S.tokDone?'ТОК ПОДАН':'ЗАКРЫТО — СОВЕРИ МЕХАНИЗМ';
}
function renderPusk(){
 var g=S.gen,btn=$('puskbtn');
 var ready=S.tokDone&&S.chainOk&&S.pazOk&&S.driveIn==='dock'&&!S.callActive;
 $('puskTitle').textContent=(S.puskN>0&&!S.won)?'ПУСК — ПРИВОД-'+(S.puskN+1):'ПУСК';
 btn.textContent=S.callActive?'ПРИВОД-'+(S.puskN+1):(S.puskN>0&&!S.won?'ПРИВОД-'+(S.puskN+1):'ПУСК');
 btn.className='pusk'+(ready?' on':'');
 $('albanner').style.display=S.callActive?'block':'none';
 if(S.callActive)$('albanner').innerHTML='АВАРИЙНЫЙ ВЫЗОВ<br>ПРИВОД СНЯТ — ВЕРНИ ШЕСТЕРНЮ ЦЕПИ';
 $('conv').className='conv'+(S.driveIn==='paz'?' hot':'');
 $('puskafter').textContent=S.won?'ВЫЗОВ '+(g.calls?'1/1 ОТРАБОТАН':'')+' — СМЕНА СДАНА':
  S.callActive?'СБОРКА ВСТАНЕТ — ЖМИ ПРИВОД-'+(S.puskN+1):
  S.driveIn==='paz'?'КОНВЕЙЕР КРУТИТСЯ':
  S.tokDone?(S.chainOk?(S.pazOk?'ТОК ПОДАН — ЖМИ ПУСК':'СОСЕД ПАЗа — №5 НА «ЦЕЛИ»'):'СНАЧАЛА ДОВЕДИ ЦЕПЬ ДО ЦЕЛИ'):
  S.chainOk?'ТОК НЕ ПОДАН • ПАР '+S.tokPairs+'/4':'ВКЛЮЧИТСЯ ПОСЛЕ ПОДАЧИ ТОКА';
 $('starsEl').style.display=S.won?'block':'none';
 if(S.won)$('starsEl').innerHTML='★★★'.slice(0,S.stars)+'<span class="off">'+'★'.repeat(3-S.stars)+'</span>';
 $('pusklock').style.display=(S.won||S.tokDone||S.driveIn==='paz'||S.callActive)?'none':'flex';
 $('pusklock').firstElementChild.textContent='ЖДЁТ ТОКА';
 $('cardPusk').className='card'+(S.won?' doneb':S.callActive?' redb':S.driveIn==='paz'?' active':S.tokDone?' active':' muted');
 $('puskDoneChip').style.display=S.won?'block':'none';
}
function renderChips(){
 var g=S.gen,lv=LEVELS[S.lv];
 $('nchip').textContent='СМЕНА '+lv.shift+' · ИНЖЕНЕР · ГИБРИД';
 $('shshift').textContent='СМЕНА '+lv.shift;
 $('sh-sub').textContent=lv.sub;
 $('stamp').textContent=S.won?'СМЕНА СДАНА':'ДНЕВНОЙ ЛИСТ · ФЕ-М2 · СМЕНА '+lv.shift;
 $('stamp').className='stamp'+(S.won?' win':'');
 $('pillMoves').textContent='ХОДОВ '+S.moves+'/'+g.limit;
 $('pillMoves').className='gpill'+(S.dead?' warn':S.moves>=g.limit-1?' warn':'');
 $('pillLimit').textContent='ЛИМИТ '+g.limit+' · ЗАПАС ИНЖЕНЕРА +'+(g.limit-g.min);
 $('pillLimit').className='gpill '+(S.dead||S.moves>g.min?'warn':'');
 $('hmoves').textContent='ХОДОВ '+S.moves+' · ЛИМИТ '+g.limit;
 $('cardAsm').className='card big'+(S.chainOk?' doneb':' active');
 $('asmDone').style.display=S.chainOk?'block':'none';
 var h='';
 h+='<div class="stch '+(S.chainOk?'doneb':'on')+'"><span class="sb">'+(S.chainOk?'✓':'1')+'</span>'+(S.chainOk?'СДАНО ✓':'СБОРКА М2')+'<small>+ лишние • лимит</small></div>';
 h+='<div class="stch '+(S.tokDone?'doneb':S.chainOk?'on':'')+'"><span class="sb">'+(S.tokDone?'✓':'2')+'</span>'+(S.tokDone?'ТОК ПОДАН ✓':'ТОК')+'<small>4 пары</small></div>';
 h+='<div class="stch '+(S.won?'doneb':S.callActive?'redb':S.driveIn==='paz'?'on':'')+'"><span class="sb">'+(S.won?'✓':'3')+'</span>'+(S.won?'СМЕНА СДАНА ✓':S.callActive?'ВЫЗОВ':'ПУСК')+'<small>'+(S.callActive?'привод снят':'конвейер')+'</small></div>';
 $('stagechips').innerHTML=h;
 var dm=$('dockMini');
 dm.className='mini'+(S.callActive?' redb':S.driveIn==='paz'?' goodb':'');
 $('dockLab').textContent=S.callActive?'ПРИВОД СНЯТ':S.driveIn==='paz'?'ПРИВОД В ПАЗЕ':'ПРИВОД ЖДЁТ';
 $('dockLab').style.color=S.callActive?'#a32418':S.driveIn==='paz'?'#2e7d4f':'#5a5142';
 $('dockSub').textContent=S.callActive?'вернёшь шестерню — займёт ПАЗ снова':S.driveIn==='paz'?'конвейер крутится':'займёт ПАЗ, когда №5 встанет у «ЦЕЛИ»';
 $('chipRoute').textContent='ХОДОВ '+S.moves+'/'+g.limit+' • ЗАПАС +'+(g.limit-g.min);
 $('chipRoute').className='lchip'+(S.dead?' warn':'');
 $('chipShift').textContent='ПАР '+S.tokPairs+'/4'+(S.callActive?' • ЦЕПЬ СОРВАНА — №'+S.shifted+' В СТОРОНЕ':'');
 $('chipShift').className='lchip'+(S.callActive?' warn':S.tokDone?' good':'');
 var hint=chipHintText();
 $('chipHint').textContent=hint;
 $('chipHint').className='lchip'+(S.callActive?' warn':S.won?' good':'');
 $('chipRight').textContent='ИНЖЕНЕР • день '+lv.shift+'/15';
 var bn=$('banner');
 if(S.won){bn.style.display='block';bn.className='banner win';bn.innerHTML='СМЕНА СДАНА<small>звёзды '+S.stars+'/3 • ходов '+S.moves+' из '+g.limit+' • минимум '+g.min+'</small>'}
 else if(S.dead){bn.style.display='block';bn.className='banner';bn.innerHTML='ЛИМИТ ХОДОВ ИСЧЕРПАН<small>жми «СБРОС» внизу — раскладка решаемая</small>'}
 else bn.style.display='none';
}
function chipHintText(){
 if(S.won)return 'СМЕНА СДАНА • звёзды '+S.stars+'/3 • вызов отработан';
 if(S.dead)return 'ЛИМИТ ИСЧЕРПАН — ЖМИ «СБРОС»';
 if(S.callActive)return 'АВАРИЙНЫЙ ВЫЗОВ: верни шестерню №'+S.shifted+' на место — это 1 ход';
 if(!S.chainOk)return 'Веди цепь цветной №1 → 2 → 3 → 4 → 5 к «ЦЕЛИ» • в ПАЗ — только сосед ПАза';
 if(!S.tokDone)return 'Найди 4 пары предохранителей — каждое открытие = 1 ход';
 if(S.driveIn==='dock')return S.pazOk?'Ток подан, цепь у «ЦЕЛИ» — ЖМИ ПУСК':'Сосед ПАЗа должен быть №5 — доведи цепь к «ЦЕЛИ»';
 return 'Конвейер работает';
}

// ---------- подсказка на поле ----------
function flash(msg,ok){if(window.FEcore)FEcore.sfx(ok?'click':'err');
 if(!MOUNTED)return;
 var f=$('boardfield');
 DOM.fhint.textContent=msg;
 DOM.fhint.className='fhint'+(ok?' ok':'');
 DOM.fhint.style.display='block';
 clearTimeout(S.flashT);
 S.flashT=setTimeout(guard(function(){DOM.fhint.style.display='none'}),1900);
}
function flashLishnya(){S.flashLish=true;setTimeout(guard(function(){S.flashLish=false;renderBoard()}),1400)}

// ============================================================
//  ДЕЙСТВИЯ (болванка-14)
// ============================================================
function addMove(n){
 S.moves+=(n||0);
 if(!S.won&&S.moves>=S.gen.limit){S.dead=true;renderAll();return true}
 return false;
}
function slideCore(src){
 if(S.dead||S.won)return false;
 if(S.callActive)return false;
 if(src===S.paz)return false;
 if(!adj(src,S.paz))return false;
 var gi=S.cells[src];if(!gi)return false;
 S.cells[S.paz]=gi;S.cells[src]=0;S.paz=src;
 var dead=addMove(1);
 chainCheck();
 if(!dead&&S.chainOk&&!S.tokDone)flash('ЦЕПЬ 1-5 У «ЦЕЛИ» — ПОДАВАЙ ТОК',true);
 if(!dead&&S.chainOk&&S.tokDone&&S.pazOk&&LEVELS[S.lv].pazRule)flash('СОСЕД ПАЗа — №5: ЖМИ ПУСК',true);
 renderAll();
 return true;
}
function openCard(i,fast){
 if(S.dead||S.won||S.tokDone||S.tokChecking)return {taken:false,reason:'закрыто'};
 if(!S.chainOk)return {taken:false,reason:'ЗАКРЫТО — СОВЕРИ МЕХАНИЗМ'};
 var c=S.domCards[i];
 if(S.tokMatch.indexOf(i)>=0||S.tokOpen.indexOf(i)>=0)return {taken:false,reason:'открыта'};
 addMove(1);
 S.tokOpen.push(i);
 var other=-1;
 if(S.tokOpen.length===2){
  var a=S.gen.deck[S.tokOpen[0]],b=S.gen.deck[S.tokOpen[1]];
  if(a===b){
   S.tokMatch=S.tokMatch.concat(S.tokOpen);
   S.tokPairs++;S.tokOpen=[];
   if(S.tokPairs===4){S.tokDone=true;flash('ТОК ПОДАН — ЖМИ ПУСК',true)}
   else flash('ПАРА! '+TOKSYMS[a]+' — найди ещё '+(4-S.tokPairs),true);
  }else{
   S.tokChecking=true;
   flash('НЕ ТА ПАРА — запомни карты',false);
   var pair=S.tokOpen.slice();
   if(fast){S.tokOpen=S.tokOpen.filter(function(x){return pair.indexOf(x)<0});S.tokChecking=false}
   else setTimeout(guard(function(){
    S.tokOpen=S.tokOpen.filter(function(x){return pair.indexOf(x)<0});
    S.tokChecking=false;renderTok();
   }),700);
  }
 }
 var dead=addMove(0);
 renderAll();
 return {taken:true,pairs:S.tokPairs};
}
function tryTray(){
 if(S.dead||S.won)return {taken:false,reason:'смена закрыта'};
 var m=S.moves,dead=addMove(1);
 flash('ЛИШНЯЯ — НЕ ТРАТЬ ХОД • ХОД СПИСАН',false);
 flashLishnya();
 renderAll();
 return {taken:true,moves:S.moves,wasted:S.moves-m};
}
function restoreShifted(){
 if(!S.callActive||!S.shifted)return {ok:false,reason:'нет вызова'};
 if(S.dead)return {ok:false,reason:'лимит'};
 addMove(1);
 S.callActive=false;S.shifted=0;
 chainCheck();
 flash('ЦЕПЬ ВСТАЛА — ЖМИ ПРИВОД-'+(S.puskN+1),true);
 renderAll();
 return {ok:true,moves:S.moves};
}
function pickShifted(){
 var cand=[2,3,4].filter(function(n){return n!==S.lastShifted&&S.cells.indexOf(n)>=0});
 if(!cand.length)cand=[1,2,3,4,5].filter(function(n){return n!==S.lastShifted});
 var rr=FEcore.rng((Date.now()&0xffff)^(S.moves*7919|0));
 return cand[ri(rr,0,cand.length-1)];
}
function doCall(){
 S.callActive=true;
 S.callsDone++;
 S.shifted=pickShifted();
 S.lastShifted=S.shifted;
 S.driveIn='dock';
 var sp=cellXY(S.cells.indexOf(S.shifted)),pp=cellXY(S.paz);
 if(adj(S.cells.indexOf(S.shifted),S.paz)){S.shiftDX=(pp.x-sp.x)*0.42;S.shiftDY=(pp.y-sp.y)*0.5}
 else{S.shiftDX=26;S.shiftDY=30}
 chainCheck();
 renderAll();
}
function puskCore(){
 if(S.dead)return {refused:true,reason:'ЛИМИТ ХОДОВ ИСЧЕРПАН — ЖМИ «СБРОС»'};
 if(S.won)return {refused:true,reason:'смена уже сдана'};
 if(S.callActive)return {refused:true,reason:'верни шестерню №'+S.shifted+' на место'};
 if(S.driveIn==='paz')return {refused:true,reason:'конвейер уже работает'};
 if(!S.chainOk)return {refused:true,reason:'СНАЧАЛА ДОВЕДИ ЦЕПЬ ДО ЦЕЛИ'};
 if(LEVELS[S.lv].pazRule&&!S.pazOk)return {refused:true,reason:'СНАЧАЛА ДОВЕДИ ЦЕПЬ ДО ЦЕЛИ'};
 if(!S.tokDone)return {refused:true,reason:'СНАЧАЛА ПОДАЙ ТОК'};
 S.puskN++;
 S.driveIn='paz';
 chainCheck();
 renderAll();
 var callsLeft=LEVELS[S.lv].calls-S.callsDone;
 if(callsLeft>0){
  S.callTimer=setTimeout(guard(function(){S.callTimer=null;if(!S.won&&!S.dead)doCall()}),CALLMS);
  return {puskN:S.puskN,launched:true,won:false,callPending:true};
 }
 winCore();
 return {puskN:S.puskN,launched:true,won:S.won,stars:S.stars};
}
function winCore(){
 S.won=true;S.callActive=false;
 S.stars=S.moves<=S.gen.min?3:S.moves<=S.gen.min+1?2:1;
 renderAll();
 if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · ДЕНЬ · ИНЖЕНЕР');
}
function flyDrive(cb){
 var dm=$('dockMini');
 if(!dm)return cb&&cb();
 dm.style.transition='none';
 dm.style.boxShadow='0 0 0 3px rgba(184,134,11,.4)';
 setTimeout(guard(function(){dm.style.boxShadow='none'}),420);
 if(cb)cb();
}

// ============================================================
//  ВЗАИМОДЕЙСТВИЯ МЫШЬЮ/ПАЛЬЦЕМ (болванка-14: физика хвата)
// ============================================================
function fieldPoint(e){
 var f=$('boardfield').getBoundingClientRect(),sc=f.width/FIELDW;
 return {x:(e.clientX-f.left)/sc,y:(e.clientY-f.top)/sc,sc:sc,f:f};
}
function screenOfCell(i){
 var f=$('boardfield').getBoundingClientRect(),sc=f.width/FIELDW,p=cellXY(i);
 return {x:f.left+p.x*sc,y:f.top+p.y*sc};
}
function elemCenter(elm){
 var r=elm.getBoundingClientRect();
 return {x:r.left+r.width/2,y:r.top+r.height/2};
}
function makeClone(svg,px,py,size){
 var d=el('div','gdrag');
 d.__w=size;d.__h=size;
 d.setAttribute('style','left:'+(px-size/2)+'px;top:'+(py-size/2)+'px;width:'+size+'px;height:'+size+'px');
 d.innerHTML=svg;
 document.body.appendChild(d);
 return d;
}
function landClone(cl,x,y,ms,fade){
 if(!cl)return;
 cl.style.transition='left '+ms+'ms ease-out,top '+ms+'ms ease-out'+(fade?',opacity '+ms+'ms ease-out':'');
 if(fade)cl.style.opacity='0';
 cl.style.left=(x-cl.__w/2)+'px';
 cl.style.top=(y-cl.__h/2)+'px';
 setTimeout(function(){if(cl.parentNode)cl.remove()},ms+60);
}
function bindBoardEvents(){
 var f=$('boardfield');
 if(f.__bound)return;
 f.__bound=true;
 f.addEventListener('pointerdown',function(e){
  if(S.drag)return;
  var gt=e.target.closest?e.target.closest('.gt'):null;
  var tg=e.target.closest?e.target.closest('.tgear'):null;
  if(!gt&&!tg)return;
  if(gt){
   var n=gt.__n,gi=S.cells.indexOf(n);
   if(S.won)return;
   if(S.dead){flash('ЛИМИТ ИСЧЕРПАН — ЖМИ «СБРОС»',false);return}
   if(S.callActive){
    if(n===S.shifted)restoreShifted();
    else flash('СНАЧАЛА ВЕРНИ ШЕСТЕРНЮ №'+S.shifted+' НА МЕСТО',false);
    return;
   }
   if(gi===S.paz)return;
   if(!adj(gi,S.paz)){flash('В ПАЗ — ТОЛЬКО СОСЕД ПАЗа',false);return}
   var c=elemCenter(DOM.gears[n]);
   S.drag={type:'gear',n:n,gi:gi,x0:e.clientX,y0:e.clientY,moved:false,clone:null,
     cx:c.x,cy:c.y,gx:e.clientX-c.x,gy:e.clientY-c.y,pazAtDrag:S.paz};
   DOM.gears[n].style.opacity='.55';
   document.body.classList.add('dragging');
   try{f.setPointerCapture(e.pointerId)}catch(_){}
   e.preventDefault();
  }else{
   if(S.won||S.dead)return;
   var c2=elemCenter(tg);
   S.drag={type:'tray',idx:tg.__tray,x0:e.clientX,y0:e.clientY,moved:false,clone:null,
     cx:c2.x,cy:c2.y,gx:e.clientX-c2.x,gy:e.clientY-c2.y};
   tg.style.opacity='.55';
   document.body.classList.add('dragging');
   try{f.setPointerCapture(e.pointerId)}catch(_){}
   e.preventDefault();
  }
 });
 f.addEventListener('pointermove',function(e){
  var d=S.drag;if(!d)return;
  var dist=Math.abs(e.clientX-d.x0)+Math.abs(e.clientY-d.y0);
  if(!d.moved&&dist>7){
   d.moved=true;
   var fr=$('boardfield').getBoundingClientRect();d.sc=fr.width/FIELDW;
   if(d.type==='gear'){
    d.clone=makeClone(gearSVG(14,TIP,d.n===1?'red':'gold'),d.cx,d.cy,106*d.sc);
    var b=txt('div','bdg',''+d.n);
    b.setAttribute('style','left:'+(53*d.sc-17*d.sc)+'px;top:'+(36*d.sc)+'px;width:'+(34*d.sc)+'px;height:'+(34*d.sc)+'px;font-size:'+(21*d.sc)+'px');
    d.clone.appendChild(b);
    DOM.gears[d.n].style.opacity='.25';
   }else{
    d.clone=makeClone(gearSVG(12,26,'grey'),d.cx,d.cy,58*d.sc);
    DOM.trayGears[d.idx].style.opacity='.25';
   }
  }
  if(d.moved&&d.clone){
   d.clone.style.left=((e.clientX-d.gx)-d.clone.__w/2)+'px';
   d.clone.style.top=((e.clientY-d.gy)-d.clone.__h/2)+'px';
  }
 });
 function finish(e){
  var d=S.drag;if(!d)return;
  S.drag=null;
  document.body.classList.remove('dragging');
  var pt=fieldPoint(e);
  if(d.type==='gear'){
   if(!d.moved){DOM.gears[d.n].style.opacity='1';slideCore(d.gi);return}
   var best=-1,bd=1e9;
   for(var i=0;i<NC;i++){
    var p=cellXY(i),dd=Math.hypot(p.x-pt.x,p.y-pt.y);
    if(dd<bd){bd=dd;best=i}
   }
   if(best===S.paz&&adj(d.gi,S.paz)&&bd<PITCH*0.75){
    var t=screenOfCell(d.pazAtDrag);
    landClone(d.clone,t.x,t.y,110,true);
    DOM.gears[d.n].style.opacity='1';
    slideCore(d.gi);
   }else{
    var s=screenOfCell(d.gi);
    landClone(d.clone,s.x,s.y,160,false);
    var gn=d.n;
    setTimeout(guard(function(){if(DOM.gears[gn])DOM.gears[gn].style.opacity='1'}),160);
    if(best===S.paz)flash('ТЯНИ В ПАЗ — СОСЕД ПАЗа ВСТАНЕТ',false);
    renderBoard();
   }
  }else{
   if(pt.x>=0&&pt.x<=FIELDW&&pt.y>=0&&pt.y<=FIELDH&&pt.x<TRAYX){
    tryTray();
   }else flash('ЛИШНЯЯ ОСТАЛАСЬ В НАБОРЕ',true);
   var tg2=DOM.trayGears[d.idx],tc=tg2?elemCenter(tg2):null;
   if(tc)landClone(d.clone,tc.x,tc.y,160,false);
   var ti=d.idx;
   setTimeout(guard(function(){if(DOM.trayGears[ti])DOM.trayGears[ti].style.opacity='1'}),160);
  }
 }
 f.addEventListener('pointerup',finish);
 f.addEventListener('pointercancel',finish);
 $('puskbtn').addEventListener('click',function(){
  var r=puskCore();
  if(r&&r.refused)flash(r.reason,false);
 });
}
function fit(){
 var f=$('fit'),wrap=$('fitwrap');
 var vp=document.getElementById('viewport');
 if(!f||!wrap||!vp)return;
 var w=1312,h=f.offsetHeight||760;
 var sc=(window.VI_mobFit?VI_mobFit(vp,w,h):Math.min((vp.clientWidth-4)/w,(vp.clientHeight-4)/h,1.12));
 if(!isFinite(sc)||sc<=0.05)sc=1;
 f.style.transform='scale('+sc+')';
 wrap.style.width=(w*sc)+'px';
 wrap.style.height=(h*sc)+'px';
 wrap.style.marginTop=Math.max(0,(vp.clientHeight-h*sc)/2-4)+'px';
}

// ============================================================
//  ХУКИ ТЕСТА (автопрогон сборки)
// ============================================================
var __t={
 version:'5.0.12 · день-инженер (болванка-14)',
 diLevel:function(li,variant){loadLevel(li,variant||0);return {ok:true,lv:li,variant:S.variant}},
 newVariant:function(){loadLevel(S.lv,(S.variant+1)%8);return {lv:S.lv,variant:S.variant}},
 reset:function(){resetLevel();return {ok:true}},
 state:function(){
  var lv=LEVELS[S.lv],pos=[];
  for(var n=1;n<=5;n++)pos.push(S.cells.indexOf(n));
  return {lv:S.lv,id:lv.id,shift:lv.shift,variant:S.variant,
   moves:S.moves,limit:S.gen.limit,min:S.gen.min,minSlides:S.gen.minSlides,
   stage:S.won?'win':S.callActive?'call':S.driveIn==='paz'?'run':S.tokDone?'ready':S.chainOk?'tok':'asm',
   cells:S.cells.slice(),paz:S.paz,cel:S.gen.cel,chain:pos,
   chainOk:!!S.chainOk,pazOk:!!S.pazOk,pazRule:!!lv.pazRule,
   calls:lv.calls,callsDone:S.callsDone,puskN:S.puskN,
   tokPairs:S.tokPairs,tokDone:!!S.tokDone,
   shifted:S.shifted||0,won:!!S.won,stars:S.stars,dead:!!S.dead,trayN:lv.trayN};
 },
 genDebug:function(li,variant){
  var g=genLevel(li,variant);
  if(!g)return {ok:false,li:li,variant:variant};
  return {ok:true,li:li,variant:variant,cel:g.cel,paz:g.paz,chain:g.chain,
   trayN:g.trayN,minSlides:g.minSlides,min:g.min,limit:g.limit,
   calls:LEVELS[li].calls,pazRule:LEVELS[li].pazRule,pairs:4,shift:LEVELS[li].shift,
   deckOk:g.deck.length===8};
 },
 solvePlan:function(){
  var pos=[];for(var n=1;n<=5;n++)pos.push(S.cells.indexOf(n));
  pos.push(S.paz);
  var sol=bfsSolve(pos,S.gen.cel,LEVELS[S.lv].pazRule);
  if(!sol)return {ok:false,reason:'решатель не нашёл цель из текущего состояния'};
  var slides=0,log=[];
  sol.plan.forEach(function(src){
   var ok=slideCore(src);if(ok){slides++;log.push(src)}
  });
  chainCheck();renderAll();
  return {ok:S.chainOk,done:S.chainOk,slides:slides,need:S.gen.minSlides};
 },
 placeChain:function(){return window.__t.solvePlan()},
 peekPlan:function(){
  var pos=[];for(var n=1;n<=5;n++)pos.push(S.cells.indexOf(n));
  pos.push(S.paz);
  var sol=bfsSolve(pos,S.gen.cel,LEVELS[S.lv].pazRule);
  return {ok:!!sol,plan:sol?sol.plan:null,min:sol?sol.min:null};
 },
 solveTok:function(){
  var opened=0,guard=0;
  while(S.tokPairs<4&&guard++<30){
   for(var sym=0;sym<4;sym++){
    var idx=[0,1,2,3,4,5,6,7].filter(function(i){return S.gen.deck[i]===sym&&S.tokMatch.indexOf(i)<0&&S.tokOpen.indexOf(i)<0});
    if(idx.length>=2){
     openCard(idx[0],true);openCard(idx[1],true);opened+=2;
    }
   }
   if(S.tokOpen.length===1)openCard(S.tokOpen[0],true);
   if(S.tokPairs>=4)break;
   if(guard>25)break;
  }
  renderAll();
  return {ok:S.tokDone,pairs:S.tokPairs,opened:opened};
 },
 pusk:function(){return puskCore()},
 callNow:function(){
  if(S.callTimer){clearTimeout(S.callTimer);S.callTimer=null}
  if(S.won||S.callActive||LEVELS[S.lv].calls<=S.callsDone)return {on:S.callActive,shifted:S.shifted,none:true};
  doCall();
  return {on:S.callActive,shifted:S.shifted};
 },
 restoreShifted:function(){return restoreShifted()},
 tryTray:function(){return tryTray()},
 pazSet:function(cell){
  if(S.callActive)return {ok:false,reason:'вызов активен'};
  if(cell<0||cell>=NC||cell===S.paz||!S.cells[cell])return {ok:false,reason:'клетка не подходит'};
  var gi=S.cells[cell];
  S.cells[S.paz]=gi;S.cells[cell]=0;S.paz=cell;
  chainCheck();renderAll();
  return {ok:true,paz:S.paz};
 },
 wasteSlide:function(){
  var nb=NB[S.paz],src=nb[0];
  slideCore(src);slideCore(S.paz);
  return {moves:S.moves};
 },
 _deck:function(){return S.gen.deck.slice()},
 _tok:function(){return {open:S.tokOpen.slice(),match:S.tokMatch.slice(),checking:S.tokChecking,pairs:S.tokPairs,dead:S.dead,moves:S.moves,limit:S.gen.limit}},
 _openCard:function(i,fast){return openCard(i,fast)}
};

// ---------- скелет листа (болванка-14, p2) ----------
var SKEL=
'<div class="fitwrap" id="fitwrap"><div class="fit" id="fit">'+
'<div class="screen" id="hrs1">'+
 '<div class="sheetwrap">'+
  '<div class="loop"><i class="ar a1"></i><i class="ar a2"></i></div>'+
  '<div class="sheet">'+
   '<div class="shead">'+
    '<div><b>ЦЕХ ШЕСТЕРЁН · <em>ИНЖЕНЕР · ГИБРИД</em> · <span id="shshift">СМЕНА 12</span></b><span id="sh-sub"></span></div>'+
    '<div class="sright">'+
     '<div class="stagechips" id="stagechips"></div>'+
     '<div class="pillrow"><span class="gpill" id="pillMoves">ХОДОВ 0/26</span><span class="gpill warn" id="pillLimit">ЛИМИТ 26 · ЗАПАС ИНЖЕНЕРА +4</span></div>'+
    '</div>'+
   '</div>'+
   '<div class="sbody" id="sbody">'+
    '<div class="card big" id="cardAsm">'+
     '<div class="donechip" id="asmDone">СДАНО ✓</div>'+
     '<div class="ctitle"><span class="badge">1</span> <b>ПЯТНАШКИ М2 4×4 С ЛИШНИМИ</b></div>'+
     '<div class="csub">поле 4×4: 15 шестерён + ПАЗ • в ПАЗ — только СОСЕД ПАЗа • веди цепь цветной №1 → 2 → 3 → 4 → 5 к «ЦЕЛИ» — тогда привод займёт ПАЗ</div>'+
     '<div class="frow">'+
      '<div class="field" id="boardfield" style="width:530px;height:430px"></div>'+
      '<div class="minis">'+
       '<div class="mini" id="dockMini"><span id="dockGear" style="display:inline-block"></span><div class="mt" id="dockLab">ПРИВОД ЖДЁТ</div><div class="ms" id="dockSub">займёт ПАЗ, когда №5 встанет у «ЦЕЛИ»</div></div>'+
       '<div class="mini"><div class="mt">ПРАВИЛО ПАЗА</div><div class="ms">в ПАЗ — только сосед ПАза • раньше времени — отказ: «сначала доведи цепь до ЦЕЛИ»</div></div>'+
       '<div class="mini"><div class="mt" style="font-size:12.5px;white-space:nowrap" id="hmoves">ХОДОВ 0 · ЛИМИТ 26</div><div class="ms">минимум решателя + запас инженера: +4</div></div>'+
      '</div>'+
     '</div>'+
    '</div>'+
    '<div class="rcol">'+
     '<div class="card" id="cardTok">'+
      '<div class="donechip" id="tokDoneChip">ТОК ПОДАН ✓</div>'+
      '<div class="ctitle"><span class="badge">2</span> <b>ПОДАЧА ТОКА</b></div>'+
      '<div class="csub">мемори: открывай по две — пары предохранителей • не та пара — подсказка • открытие = 1 ход</div>'+
      '<div class="tokgrid" id="tokgrid"></div>'+
      '<div class="lock" id="toklock"><span>ЗАКРЫТО — СОВЕРИ МЕХАНИЗМ</span></div>'+
     '</div>'+
     '<div class="card" id="cardPusk">'+
      '<div class="donechip" id="puskDoneChip">СДАНО ✓</div>'+
      '<div class="ctitle"><span class="badge">3</span> <b id="puskTitle">ПУСК</b></div>'+
      '<div class="albanner" id="albanner" style="display:none"></div>'+
      '<div class="conv" id="conv"><i class="cbox" style="left:16px"></i><i class="cbox" style="left:52px"></i><i class="cbox" style="left:88px"></i></div>'+
      '<div style="text-align:center"><button class="pusk" id="puskbtn">ПУСК</button></div>'+
      '<div class="after" id="puskafter">ВКЛЮЧИТСЯ ПОСЛЕ ПОДАЧИ ТОКА</div>'+
      '<div class="stars" id="starsEl" style="display:none"></div>'+
      '<div class="lock" id="pusklock"><span>ЖДЁТ ТОКА</span></div>'+
     '</div>'+
    '</div>'+
   '</div>'+
   '<div class="stamp" id="stamp">ДНЕВНОЙ ЛИСТ · ФЕ-М2 · СМЕНА 12</div>'+
   '<div class="banner" id="banner" style="display:none"></div>'+
  '</div>'+
 '</div>'+
 '<div class="lvbar" id="lvbar"></div>'+
 '<div class="chips">'+
  '<div class="lchip" id="chipRoute"></div>'+
  '<div class="lchip" id="chipShift"></div>'+
  '<div class="lchip" id="chipHint"></div>'+
  '<div class="rchip" id="chipRight"></div>'+
 '</div>'+
'</div>'+
'</div></div>';

function mount(el,opt){
 MOUNTED=true;
 el.innerHTML=SKEL;
 loadLevel(opt.li,opt.variant);
}
function unmount(){
 MOUNTED=false;
 BIND.forEach(function(b){try{b[0].removeEventListener(b[1],b[2])}catch(e){}});
 BIND=[];
 if(S.callTimer){clearTimeout(S.callTimer);S.callTimer=null}
 if(S.flashT){clearTimeout(S.flashT);S.flashT=null}
 S.drag=null;
 document.body.classList.remove('dragging');
}
return {mount:mount,unmount:unmount,fit:fit,__t:__t,loadLevel:loadLevel};
})();
window.HR_DI=HR_DI;

/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — 5.0.12 · ЦЕХ №1 СЛАДКИЙ ШТАМП (смены 8–15)
   SS_CSS — хром одобренных скринов v2 (scoped под #hroot.ss*)
   ============================================================ */
/* SS_CSS — хром ЦЕХА №1 СЛАДКИЙ ШТАМП (автосборка из одобренных скринов v2) */
window.SS_CSS="#hroot.ssnm,#hroot.ssni,#hroot.ssdm,#hroot.ssdi{\n  --page:#0b1626; --ink:#e8edf6; --chipbg:#1c2438; --chipbd:#33405e;\n  --amber:#f5b301; --amber2:#ffc83d; --blue:#2563eb; --green:#2fae62; --hot:#f59e0b;\n  --paper:#f8f1de; --bpInk:#3a4256; --bpGrid:#a9b7d3;\n  --cream:#f3ead6; --cream2:#f8f1df; --creambd:#d8c9a3; --creamtx:#5a5142; --creamsub:#94896e;\n}\n#hroot.ssnm *,#hroot.ssni *,#hroot.ssdm *,#hroot.ssdi *,#hroot.ssnm,#hroot.ssni,#hroot.ssdm,#hroot.ssdi{margin:0;padding:0;box-sizing:border-box;font-family:\"DejaVu Sans\",\"Segoe UI\",Roboto,Arial,sans-serif}\n#hroot .ssfitwrap{position:relative;margin:0 auto}\n#hroot .ssfit{width:1312px;transform-origin:0 0}\n#hroot.ssnm .screen,#hroot.ssni .screen,#hroot.ssdm .screen,#hroot.ssdi .screen{width:1280px;margin:0 auto;padding:8px 0 4px;position:relative}\n#hroot.ssnm .cap small,#hroot.ssni .cap small,#hroot.ssdm .cap small,#hroot.ssdi .cap small{color:#7f8db0;font-weight:normal}\n#hroot.ssnm /* ---------- ШАПКА (день) ---------- */\n.pc,#hroot.ssni /* ---------- ШАПКА (день) ---------- */\n.pc,#hroot.ssdm /* ---------- ШАПКА (день) ---------- */\n.pc,#hroot.ssdi /* ---------- ШАПКА (день) ---------- */\n.pc{background:var(--page);padding:4px 16px 8px}\n#hroot.ssnm .hdr,#hroot.ssni .hdr,#hroot.ssdm .hdr,#hroot.ssdi .hdr{display:flex;align-items:center;flex-wrap:wrap;gap:7px 6px;padding:9px 2px 11px}\n#hroot.ssnm .hlog,#hroot.ssni .hlog,#hroot.ssdm .hlog,#hroot.ssdi .hlog{display:flex;align-items:center;gap:9px;flex:none}\n#hroot.ssnm .hgear,#hroot.ssni .hgear,#hroot.ssdm .hgear,#hroot.ssdi .hgear{width:32px;height:32px;flex:none}\n#hroot.ssnm .htitle,#hroot.ssni .htitle,#hroot.ssdm .htitle,#hroot.ssdi .htitle{color:#fff;font-weight:800;font-size:16px;letter-spacing:.5px;line-height:1.15;white-space:nowrap}\n#hroot.ssnm .hsub,#hroot.ssni .hsub,#hroot.ssdm .hsub,#hroot.ssdi .hsub{color:#8fa3c8;font-size:12.5px;letter-spacing:.4px;white-space:nowrap}\n#hroot.ssdm .htitle,#hroot.ssdi .htitle{color:#2a2016}\n#hroot.ssdm .hsub,#hroot.ssdi .hsub{color:#8a7a5e}\n#hroot.ssnm .vchip,#hroot.ssni .vchip,#hroot.ssdm .vchip,#hroot.ssdi .vchip{color:#8fa3c8;border:1px solid var(--chipbd);background:var(--chipbg);font-size:12.5px;padding:4px 8px;border-radius:10px;white-space:nowrap}\n#hroot.ssdm .vchip,#hroot.ssdi .vchip{color:#8a7a5e;border-color:#cbb98d;background:#fffaf0}\n#hroot.ssnm .ic,#hroot.ssni .ic,#hroot.ssdm .ic,#hroot.ssdi .ic{width:32px;height:28px;border-radius:7px;border:none;color:#fff;font-size:13px;font-weight:bold;line-height:1;flex:none}\n#hroot.ssnm .ic.g,#hroot.ssni .ic.g,#hroot.ssdm .ic.g,#hroot.ssdi .ic.g{background:#2f9a4c}\n#hroot.ssnm .ic.o,#hroot.ssni .ic.o,#hroot.ssdm .ic.o,#hroot.ssdi .ic.o{background:#e8963c}\n#hroot.ssnm .ic.b,#hroot.ssni .ic.b,#hroot.ssdm .ic.b,#hroot.ssdi .ic.b{background:#2c4f8f}\n#hroot.ssnm .ic.p,#hroot.ssni .ic.p,#hroot.ssdm .ic.p,#hroot.ssdi .ic.p{background:#7c5cbf}\n#hroot.ssnm .fchip,#hroot.ssni .fchip,#hroot.ssdm .fchip,#hroot.ssdi .fchip{color:#aebadb;background:#141b30;border:1px solid var(--chipbd);font-size:12.5px;padding:5px 10px;border-radius:16px;white-space:nowrap}\n#hroot.ssnm .fchip.on,#hroot.ssni .fchip.on,#hroot.ssdm .fchip.on,#hroot.ssdi .fchip.on{background:var(--blue);border-color:var(--blue);color:#fff;font-weight:bold}\n#hroot.ssdm .fchip,#hroot.ssdi .fchip{color:#2a2016;background:#fffaf0;border-color:#b8a888}\n#hroot.ssdm .fchip.on,#hroot.ssdi .fchip.on{background:#e2691d;border-color:#e2691d;color:#fff}\n#hroot.ssnm .fchip.on,#hroot.ssni .fchip.on{background:#5aa2e8;border-color:#5aa2e8;color:#0b1220;font-weight:bold}\n#hroot.ssnm .nchip,#hroot.ssni .nchip,#hroot.ssdm .nchip,#hroot.ssdi .nchip{display:flex;align-items:center;gap:6px;background:#22344d;border:2px solid #3c5c96;color:#ffcf5c;font-size:12.5px;font-weight:bold;padding:4px 10px;border-radius:999px;white-space:nowrap;letter-spacing:1px}\n#hroot.ssnm .endchip,#hroot.ssni .endchip,#hroot.ssdm .endchip,#hroot.ssdi .endchip{background:#3a1512;border:2px solid #e34a3f;color:#ff9a80;font-size:12.5px;font-weight:bold;padding:4px 9px;border-radius:999px;white-space:nowrap}\n#hroot.ssnm .bag,#hroot.ssni .bag,#hroot.ssdm .bag,#hroot.ssdi .bag{background:#141b30;border:1px solid var(--chipbd);color:#e8edf6;font-size:12.5px;font-weight:bold;padding:7px 16px;border-radius:10px;letter-spacing:1px;white-space:nowrap}\n#hroot.ssdm .bag,#hroot.ssdi .bag{background:#fffaf0;border-color:#6b5d3f;color:#2a2016}\n#hroot.ssdm .nchip,#hroot.ssdi .nchip{display:none}\n#hroot.ssdm .endchip,#hroot.ssdi .endchip{display:none}\n#hroot.ssnm .nchip,#hroot.ssni .nchip{display:flex}\n#hroot.ssnm .endchip,#hroot.ssni .endchip{display:block}\n#hroot.ssnm .spacer,#hroot.ssni .spacer,#hroot.ssdm .spacer,#hroot.ssdi .spacer{flex:1}\n#hroot.ssnm /* ---------- ЛЕНТА-ЛИСТ (общее) ---------- */\n.sheetwrap,#hroot.ssni /* ---------- ЛЕНТА-ЛИСТ (общее) ---------- */\n.sheetwrap,#hroot.ssdm /* ---------- ЛЕНТА-ЛИСТ (общее) ---------- */\n.sheetwrap,#hroot.ssdi /* ---------- ЛЕНТА-ЛИСТ (общее) ---------- */\n.sheetwrap{position:relative;padding:22px 30px}\n#hroot.ssnm .loop,#hroot.ssni .loop,#hroot.ssdm .loop,#hroot.ssdi .loop{position:absolute;inset:6px 12px;border:2px dashed #4a5a7e;border-radius:18px;pointer-events:none}\n#hroot.ssnm .ar,#hroot.ssni .ar,#hroot.ssdm .ar,#hroot.ssdi .ar{position:absolute;width:0;height:0;border-left:9px solid #6a7a9a;border-top:6px solid transparent;border-bottom:6px solid transparent}\n#hroot.ssnm .a1,#hroot.ssni .a1,#hroot.ssdm .a1,#hroot.ssdi .a1{top:-4px;left:560px}\n#hroot.ssnm .a2,#hroot.ssni .a2,#hroot.ssdm .a2,#hroot.ssdi .a2{bottom:-4px;left:560px;transform:rotate(180deg)}\n#hroot.ssnm .sheet,#hroot.ssni .sheet,#hroot.ssdm .sheet,#hroot.ssdi .sheet{position:relative;background:var(--paper);border:2px solid #51698f;border-radius:10px;padding:14px 16px 12px;\n background-image:repeating-linear-gradient(0deg,rgba(169,183,211,.42) 0 1px,transparent 1px 8px),repeating-linear-gradient(90deg,rgba(169,183,211,.42) 0 1px,transparent 1px 8px),repeating-linear-gradient(0deg,rgba(169,183,211,.5) 0 1.4px,transparent 1.4px 40px),repeating-linear-gradient(90deg,rgba(169,183,211,.5) 0 1.4px,transparent 1.4px 40px)}\n#hroot.ssnm .shead,#hroot.ssni .shead,#hroot.ssdm .shead,#hroot.ssdi .shead{display:flex;justify-content:space-between;align-items:flex-start;padding:2px 4px 10px;gap:14px}\n#hroot.ssnm .shead b,#hroot.ssni .shead b,#hroot.ssdm .shead b,#hroot.ssdi .shead b{color:var(--bpInk);font-size:15px;letter-spacing:.5px}\n#hroot.ssnm .shead b em,#hroot.ssni .shead b em,#hroot.ssdm .shead b em,#hroot.ssdi .shead b em{color:#b8860b;font-style:normal}\n#hroot.ssnm .shead>div:first-child>span,#hroot.ssni .shead>div:first-child>span,#hroot.ssdm .shead>div:first-child>span,#hroot.ssdi .shead>div:first-child>span{display:block;color:#7d8699;font-size:12.5px;margin-top:3px}\n#hroot.ssnm .zoom,#hroot.ssni .zoom,#hroot.ssdm .zoom,#hroot.ssdi .zoom{background:#e9dfc6;border:1px solid #b9a97f;border-radius:12px;color:#6b6049;font-size:12.5px;padding:4px 12px;font-weight:bold;flex:none}\n#hroot.ssnm .sbody,#hroot.ssni .sbody,#hroot.ssdm .sbody,#hroot.ssdi .sbody{display:flex;gap:16px}\n#hroot.ssnm .badge,#hroot.ssni .badge,#hroot.ssdm .badge,#hroot.ssdi .badge{display:inline-flex;width:20px;height:20px;border-radius:50%;background:var(--amber);color:#fff;font-size:12.5px;font-weight:bold;align-items:center;justify-content:center;flex:none}\n#hroot.ssnm .card,#hroot.ssni .card,#hroot.ssdm .card,#hroot.ssdi .card{position:relative;background:var(--cream2);border:2px solid #e2d3ac;border-radius:10px;padding:10px 12px}\n#hroot.ssnm .card.active,#hroot.ssni .card.active,#hroot.ssdm .card.active,#hroot.ssdi .card.active{border-color:var(--amber);box-shadow:0 0 0 3px rgba(245,179,1,.25)}\n#hroot.ssnm .card.muted,#hroot.ssni .card.muted,#hroot.ssdm .card.muted,#hroot.ssdi .card.muted{background:#d9d4c4;border-color:#b3ab94;color:#7a7460}\n#hroot.ssnm .card.muted .ctitle b,#hroot.ssni .card.muted .ctitle b,#hroot.ssdm .card.muted .ctitle b,#hroot.ssdi .card.muted .ctitle b{color:#7a7460}\n#hroot.ssnm .card.doneb,#hroot.ssni .card.doneb,#hroot.ssdm .card.doneb,#hroot.ssdi .card.doneb{border-color:#9fd6b4}\n#hroot.ssnm .ctitle,#hroot.ssni .ctitle,#hroot.ssdm .ctitle,#hroot.ssdi .ctitle{display:flex;align-items:center;gap:8px;color:var(--bpInk);font-size:14px}\n#hroot.ssnm .ctitle b,#hroot.ssni .ctitle b,#hroot.ssdm .ctitle b,#hroot.ssdi .ctitle b{letter-spacing:.5px}\n#hroot.ssnm .csub,#hroot.ssni .csub,#hroot.ssdm .csub,#hroot.ssdi .csub{color:#7d8699;font-size:12.5px;margin:3px 0 8px 28px}\n#hroot.ssnm .card.big,#hroot.ssni .card.big,#hroot.ssdm .card.big,#hroot.ssdi .card.big{width:640px;flex:none}\n#hroot.ssnm .rcol,#hroot.ssni .rcol,#hroot.ssdm .rcol,#hroot.ssdi .rcol{flex:1;display:flex;flex-direction:column;gap:12px}\n#hroot.ssnm .donechip,#hroot.ssni .donechip,#hroot.ssdm .donechip,#hroot.ssdi .donechip{position:absolute;top:-11px;right:10px;background:var(--green);color:#fff;font-size:12.5px;font-weight:bold;padding:3px 10px;border-radius:10px;letter-spacing:.5px}\n#hroot.ssnm .okbanner,#hroot.ssni .okbanner,#hroot.ssdm .okbanner,#hroot.ssdi .okbanner{background:var(--green);color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:6px 10px;text-align:center;letter-spacing:.5px;margin-bottom:8px}\n#hroot.ssnm .albanner,#hroot.ssni .albanner,#hroot.ssdm .albanner,#hroot.ssdi .albanner{background:#e34a3f;color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:5px 8px;text-align:center;letter-spacing:.4px;margin-bottom:8px;box-shadow:0 0 12px rgba(227,74,63,.5);line-height:1.4}\n#hroot.ssnm /* ---------- поле стадии ---------- */\n.frow,#hroot.ssni /* ---------- поле стадии ---------- */\n.frow,#hroot.ssdm /* ---------- поле стадии ---------- */\n.frow,#hroot.ssdi /* ---------- поле стадии ---------- */\n.frow{display:flex;gap:10px}\n#hroot.ssnm .field,#hroot.ssni .field,#hroot.ssdm .field,#hroot.ssdi .field{position:relative;background:#fffdf6;border:1.5px dashed #cbb98d;border-radius:8px;overflow:hidden;flex:none;\n background-image:linear-gradient(rgba(90,110,160,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(90,110,160,.10) 1px,transparent 1px);background-size:34px 34px}\n#hroot.ssnm .minis,#hroot.ssni .minis,#hroot.ssdm .minis,#hroot.ssdi .minis{flex:1;display:flex;flex-direction:column;gap:8px}\n#hroot.ssnm .mini,#hroot.ssni .mini,#hroot.ssdm .mini,#hroot.ssdi .mini{background:rgba(255,255,255,.5);border:1px solid var(--creambd);border-radius:8px;padding:6px 8px;text-align:center}\n#hroot.ssnm .mini .mt,#hroot.ssni .mini .mt,#hroot.ssdm .mini .mt,#hroot.ssdi .mini .mt{color:var(--creamtx);font-size:12.5px;font-weight:bold;letter-spacing:.3px;margin-top:3px}\n#hroot.ssnm .mini .ms,#hroot.ssni .mini .ms,#hroot.ssdm .mini .ms,#hroot.ssdi .mini .ms{color:var(--creamsub);font-size:12.5px;margin-top:1px;line-height:1.45}\n#hroot.ssnm .mini.redb,#hroot.ssni .mini.redb,#hroot.ssdm .mini.redb,#hroot.ssdi .mini.redb{border-color:#e34a3f;background:rgba(227,74,63,.08)}\n#hroot.ssnm .mini.redb .mt,#hroot.ssni .mini.redb .mt,#hroot.ssdm .mini.redb .mt,#hroot.ssdi .mini.redb .mt{color:#a32418}\n#hroot.ssnm .moves,#hroot.ssni .moves,#hroot.ssdm .moves,#hroot.ssdi .moves{display:inline-block;background:#f1e7cd;border:1.5px solid #b9a97f;border-radius:12px;color:#5a5142;font-size:12.5px;font-weight:bold;padding:5px 14px;margin-top:8px}\n#hroot.ssnm .lmoves,#hroot.ssni .lmoves,#hroot.ssdm .lmoves,#hroot.ssdi .lmoves{display:inline-block;background:#1c2438;border:1.5px solid #33405e;border-radius:12px;color:#c9d2e2;font-size:12.5px;font-weight:bold;padding:5px 14px;margin-top:8px}\n#hroot.ssnm .rulep,#hroot.ssni .rulep,#hroot.ssdm .rulep,#hroot.ssdi .rulep{background:#f8f1df;border:1.5px solid #d8c9a3;border-radius:10px;padding:8px 12px;display:flex;align-items:center;gap:12px}\n#hroot.ssnm .rulep .rt,#hroot.ssni .rulep .rt,#hroot.ssdm .rulep .rt,#hroot.ssdi .rulep .rt{color:#5a5142;font-size:12.5px;font-weight:bold;letter-spacing:.4px;white-space:nowrap}\n#hroot.ssnm .rulep .rs,#hroot.ssni .rulep .rs,#hroot.ssdm .rulep .rs,#hroot.ssdi .rulep .rs{color:#94896e;font-size:12.5px;line-height:1.5}\n#hroot.ssnm .pbar,#hroot.ssni .pbar,#hroot.ssdm .pbar,#hroot.ssdi .pbar{background:#eef4ea;border:1.5px solid #9fd6b4;border-radius:12px;color:#2e7d4f;font-size:12.5px;font-weight:bold;padding:6px 12px;letter-spacing:.4px}\n#hroot.ssnm .pbar i,#hroot.ssni .pbar i,#hroot.ssdm .pbar i,#hroot.ssdi .pbar i{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--green);margin-right:7px}\n#hroot.ssnm /* ---------- карусель-циферблат ---------- */\n.dial,#hroot.ssni /* ---------- карусель-циферблат ---------- */\n.dial,#hroot.ssdm /* ---------- карусель-циферблат ---------- */\n.dial,#hroot.ssdi /* ---------- карусель-циферблат ---------- */\n.dial{position:relative;width:190px;height:190px;margin:0 auto;background:var(--cream2);border:2px solid #e2d3ac;border-radius:50%}\n#hroot.ssnm .lamp,#hroot.ssni .lamp,#hroot.ssdm .lamp,#hroot.ssdi .lamp{position:absolute;width:12px;height:12px;border-radius:50%;background:#cfc7ae;border:1.5px solid #a99f83}\n#hroot.ssnm .lamp.on,#hroot.ssni .lamp.on,#hroot.ssdm .lamp.on,#hroot.ssdi .lamp.on{background:var(--amber);border-color:#c9920a;box-shadow:0 0 8px rgba(245,179,1,.8)}\n#hroot.ssnm .lamp.al,#hroot.ssni .lamp.al,#hroot.ssdm .lamp.al,#hroot.ssdi .lamp.al{background:#e34a3f;border-color:#a32418;box-shadow:0 0 10px rgba(227,74,63,.9)}\n#hroot.ssnm .lamp.lt,#hroot.ssni .lamp.lt,#hroot.ssdm .lamp.lt,#hroot.ssdi .lamp.lt{top:12px;left:89px}\n#hroot.ssnm .lamp.ll,#hroot.ssni .lamp.ll,#hroot.ssdm .lamp.ll,#hroot.ssdi .lamp.ll{top:118px;left:26px}\n#hroot.ssnm .lamp.lr,#hroot.ssni .lamp.lr,#hroot.ssdm .lamp.lr,#hroot.ssdi .lamp.lr{top:118px;right:26px}\n#hroot.ssnm .lamp.lb,#hroot.ssni .lamp.lb,#hroot.ssdm .lamp.lb,#hroot.ssdi .lamp.lb{bottom:12px;left:89px}\n#hroot.ssnm .dl,#hroot.ssni .dl,#hroot.ssdm .dl,#hroot.ssdi .dl{position:absolute;font-size:12.5px;font-weight:bold;color:#6b6049;letter-spacing:.5px}\n#hroot.ssnm .dl.t,#hroot.ssni .dl.t,#hroot.ssdm .dl.t,#hroot.ssdi .dl.t{top:30px;left:0;right:0;text-align:center}\n#hroot.ssnm .dl.l,#hroot.ssni .dl.l,#hroot.ssdm .dl.l,#hroot.ssdi .dl.l{bottom:44px;left:26px}\n#hroot.ssnm .dl.r,#hroot.ssni .dl.r,#hroot.ssdm .dl.r,#hroot.ssdi .dl.r{bottom:44px;right:22px}\n#hroot.ssnm .dl.b,#hroot.ssni .dl.b,#hroot.ssdm .dl.b,#hroot.ssdi .dl.b{bottom:30px;left:0;right:0;text-align:center;color:#e34a3f}\n#hroot.ssnm .dl.on,#hroot.ssni .dl.on,#hroot.ssdm .dl.on,#hroot.ssdi .dl.on{color:#b98a1e}\n#hroot.ssnm .dcenter,#hroot.ssni .dcenter,#hroot.ssdm .dcenter,#hroot.ssdi .dcenter{position:absolute;top:72px;left:76px}\n#hroot.ssnm .needle,#hroot.ssni .needle,#hroot.ssdm .needle,#hroot.ssdi .needle{position:absolute;left:89px;top:20px;width:4px;height:50px;background:var(--amber);border-radius:2px;transform-origin:2px 72px}\n#hroot.ssnm .dcap,#hroot.ssni .dcap,#hroot.ssdm .dcap,#hroot.ssdi .dcap{position:absolute;bottom:14px;left:0;right:0;text-align:center;color:#b98a1e;font-size:12.5px;font-weight:bold;letter-spacing:1px}\n#hroot.ssnm .dstat,#hroot.ssni .dstat,#hroot.ssdm .dstat,#hroot.ssdi .dstat{text-align:center;color:#7d8699;font-size:12.5px;margin-top:6px}\n#hroot.ssnm /* ---------- замок,#hroot.ssni /* ---------- замок,#hroot.ssdm /* ---------- замок,#hroot.ssdi /* ---------- замок,#hroot.ssnm пуск,#hroot.ssni пуск,#hroot.ssdm пуск,#hroot.ssdi пуск,#hroot.ssnm конвейер ---------- */\n.lock,#hroot.ssni конвейер ---------- */\n.lock,#hroot.ssdm конвейер ---------- */\n.lock,#hroot.ssdi конвейер ---------- */\n.lock{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(217,212,196,.55);border-radius:8px}\n#hroot.ssnm .lock span,#hroot.ssni .lock span,#hroot.ssdm .lock span,#hroot.ssdi .lock span{background:var(--cream2);border:1.5px solid #b9a97f;color:#5a5142;font-size:12.5px;font-weight:bold;padding:6px 12px;border-radius:10px}\n#hroot.ssnm .pusk,#hroot.ssni .pusk,#hroot.ssdm .pusk,#hroot.ssdi .pusk{display:inline-block;background:#8b93a5;color:#e5e9f0;border:none;border-radius:12px;font-size:13px;font-weight:bold;padding:9px 22px;letter-spacing:1px}\n#hroot.ssnm .pusk.on,#hroot.ssni .pusk.on,#hroot.ssdm .pusk.on,#hroot.ssdi .pusk.on{background:var(--green);color:#fff;box-shadow:0 0 12px rgba(47,174,98,.5)}\n#hroot.ssnm .after,#hroot.ssni .after,#hroot.ssdm .after,#hroot.ssdi .after{color:#7d8699;font-size:12.5px;font-weight:bold;letter-spacing:.4px;margin-top:6px;text-align:center}\n#hroot.ssnm .conv,#hroot.ssni .conv,#hroot.ssdm .conv,#hroot.ssdi .conv{position:relative;height:36px;margin:8px 4px 4px;background:linear-gradient(#c9c2ad,#b3ab94);border:2px solid #8d866f;border-radius:8px;overflow:hidden}\n#hroot.ssnm .conv:before,#hroot.ssni .conv:before,#hroot.ssdm .conv:before,#hroot.ssdi .conv:before{content:\"\";position:absolute;left:6px;right:6px;top:14px;height:6px;border-radius:4px;background:repeating-linear-gradient(90deg,#8d866f 0 6px,#b3ab94 6px 14px)}\n#hroot.ssnm /* ---------- полка и штамп ---------- */\n.shelf,#hroot.ssni /* ---------- полка и штамп ---------- */\n.shelf,#hroot.ssdm /* ---------- полка и штамп ---------- */\n.shelf,#hroot.ssdi /* ---------- полка и штамп ---------- */\n.shelf{display:flex;align-items:center;gap:12px;background:#efe5cc;border:1.5px dashed #b9a97f;border-radius:10px;padding:8px 14px;margin-top:12px;min-height:64px;padding-right:225px}\n#hroot.ssnm .sdone,#hroot.ssni .sdone,#hroot.ssdm .sdone,#hroot.ssdi .sdone{border:1.5px solid #b9a97f;border-radius:8px;color:#6b6049;font-size:12.5px;font-weight:bold;padding:5px 8px;text-align:center;line-height:1.4;letter-spacing:.3px}\n#hroot.ssnm .schip,#hroot.ssni .schip,#hroot.ssdm .schip,#hroot.ssdi .schip{background:var(--cream2);border:1.5px solid #b9a97f;border-radius:12px;color:#5a5142;font-size:12.5px;font-weight:bold;padding:5px 12px;white-space:nowrap}\n#hroot.ssnm .schip.ok,#hroot.ssni .schip.ok,#hroot.ssdm .schip.ok,#hroot.ssdi .schip.ok{border-color:#2fae62;color:#2fae62}\n#hroot.ssnm .schip.now,#hroot.ssni .schip.now,#hroot.ssdm .schip.now,#hroot.ssdi .schip.now{border-color:var(--amber);color:#b98a1e}\n#hroot.ssnm .schip.bad,#hroot.ssni .schip.bad,#hroot.ssdm .schip.bad,#hroot.ssdi .schip.bad{border-color:#e34a3f;color:#a32418}\n#hroot.ssnm .shint,#hroot.ssni .shint,#hroot.ssdm .shint,#hroot.ssdi .shint{margin-left:auto;color:#7d8699;font-size:12.5px;letter-spacing:.4px;text-align:right;line-height:1.5;max-width:300px}\n#hroot.ssnm .stamp,#hroot.ssni .stamp,#hroot.ssdm .stamp,#hroot.ssdi .stamp{position:absolute;right:26px;bottom:20px;color:#8b93a5;border:2px solid #8b93a5;border-radius:6px;font-size:12.5px;font-weight:bold;letter-spacing:1px;padding:5px 12px;transform:rotate(-5deg);background:rgba(248,241,222,.72);pointer-events:none;z-index:5}\n#hroot.ssnm /* ---------- нижние чипы ---------- */\n.chips,#hroot.ssni /* ---------- нижние чипы ---------- */\n.chips,#hroot.ssdm /* ---------- нижние чипы ---------- */\n.chips,#hroot.ssdi /* ---------- нижние чипы ---------- */\n.chips{display:flex;gap:8px;padding:10px 2px 2px;align-items:center}\n#hroot.ssnm .lchip,#hroot.ssni .lchip,#hroot.ssdm .lchip,#hroot.ssdi .lchip{background:#141b30;border:1px solid var(--chipbd);color:#aebadb;font-size:12.5px;padding:5px 12px;border-radius:14px}\n#hroot.ssnm .lchip.red,#hroot.ssni .lchip.red,#hroot.ssdm .lchip.red,#hroot.ssdi .lchip.red{border-color:#e25822;color:#ff9a70}\n#hroot.ssnm .rchip,#hroot.ssni .rchip,#hroot.ssdm .rchip,#hroot.ssdi .rchip{margin-left:auto;background:#141b30;border:1px solid var(--chipbd);color:#aebadb;font-size:12.5px;padding:5px 12px;border-radius:14px}\n#hroot.ssnm .statline,#hroot.ssni .statline,#hroot.ssdm .statline,#hroot.ssdi .statline{display:flex;align-items:center;padding:10px 2px 0;color:#8fa3c8;font-size:12.5px;letter-spacing:1px;font-weight:bold;justify-content:flex-end}\n#hroot.ssdm .lchip,#hroot.ssdi .lchip,#hroot.ssdm .rchip,#hroot.ssdi .rchip{background:#fffaf0;border-color:#cbb98d;color:#6b5d3f}\n#hroot.ssdm .statline,#hroot.ssdi .statline{color:#8a7a5e}\n#hroot.ssnm .sbrosrow,#hroot.ssni .sbrosrow,#hroot.ssdm .sbrosrow,#hroot.ssdi .sbrosrow{display:flex;align-items:center;gap:10px;padding:10px 2px 0}\n#hroot.ssnm .sbros,#hroot.ssni .sbros,#hroot.ssdm .sbros,#hroot.ssdi .sbros{background:#2a2016;color:#f5ecd9;border:none;border-radius:10px;font-size:12.5px;font-weight:bold;padding:9px 16px;letter-spacing:.6px}\n#hroot.ssnm .sbros.amber,#hroot.ssni .sbros.amber,#hroot.ssdm .sbros.amber,#hroot.ssdi .sbros.amber{background:var(--amber);color:#3a2c00;box-shadow:0 0 0 1px #c9920a}\n#hroot.ssnm /* ---------- дневной ТЕХПРОЦЕСС (день-мастер) ---------- */\n.day .pc,#hroot.ssni /* ---------- дневной ТЕХПРОЦЕСС (день-мастер) ---------- */\n.day .pc,#hroot.ssdm /* ---------- дневной ТЕХПРОЦЕСС (день-мастер) ---------- */\n.day .pc,#hroot.ssdi /* ---------- дневной ТЕХПРОЦЕСС (день-мастер) ---------- */\n.day .pc{background:#f5ecd9}\n#hroot.ssnm .zoomrow,#hroot.ssni .zoomrow,#hroot.ssdm .zoomrow,#hroot.ssdi .zoomrow{display:flex;justify-content:flex-end;padding:10px 26px 0}\n#hroot.ssnm .zoompill,#hroot.ssni .zoompill,#hroot.ssdm .zoompill,#hroot.ssdi .zoompill{display:inline-flex;align-items:center;gap:10px;background:#fffaf0;border:1.5px solid #b8a888;border-radius:12px;color:#5a5142;font-size:13px;font-weight:bold;padding:7px 14px;box-shadow:0 1px 3px rgba(90,70,40,.18)}\n#hroot.ssnm .zoompill b,#hroot.ssni .zoompill b,#hroot.ssdm .zoompill b,#hroot.ssdi .zoompill b{font-weight:800}\n#hroot.ssnm .proc,#hroot.ssni .proc,#hroot.ssdm .proc,#hroot.ssdi .proc{margin:10px 24px 6px;background:#f6efdd;border:2px solid #6b5d3f;border-radius:14px;padding:14px 18px 12px;box-shadow:0 2px 8px rgba(90,70,40,.14)}\n#hroot.ssnm .phead,#hroot.ssni .phead,#hroot.ssdm .phead,#hroot.ssdi .phead{display:flex;justify-content:space-between;gap:14px;padding-bottom:12px}\n#hroot.ssnm .phead b,#hroot.ssni .phead b,#hroot.ssdm .phead b,#hroot.ssdi .phead b{color:#3a3122;font-size:15.5px;letter-spacing:.4px}\n#hroot.ssnm .phead .ps,#hroot.ssni .phead .ps,#hroot.ssdm .phead .ps,#hroot.ssdi .phead .ps{display:block;color:#94896e;font-size:12.5px;margin-top:4px;line-height:1.5;max-width:660px}\n#hroot.ssnm .pchiprow,#hroot.ssni .pchiprow,#hroot.ssdm .pchiprow,#hroot.ssdi .pchiprow{display:flex;gap:10px;flex:none}\n#hroot.ssnm .pchip,#hroot.ssni .pchip,#hroot.ssdm .pchip,#hroot.ssdi .pchip{position:relative;display:flex;align-items:center;gap:9px;background:#f7f2e2;border:2px solid #cbb98d;border-radius:12px;padding:7px 13px;min-width:150px;color:#6b6049}\n#hroot.ssnm .pchip .pb,#hroot.ssni .pchip .pb,#hroot.ssdm .pchip .pb,#hroot.ssdi .pchip .pb{display:inline-flex;width:22px;height:22px;border-radius:50%;background:#cbb98d;color:#fff;font-size:12.5px;font-weight:bold;align-items:center;justify-content:center;flex:none}\n#hroot.ssnm .pchip b,#hroot.ssni .pchip b,#hroot.ssdm .pchip b,#hroot.ssdi .pchip b{font-size:12.5px;letter-spacing:.4px;display:block}\n#hroot.ssnm .pchip small,#hroot.ssni .pchip small,#hroot.ssdm .pchip small,#hroot.ssdi .pchip small{display:block;color:#94896e;font-size:12.5px;margin-top:1px}\n#hroot.ssnm .pchip.on,#hroot.ssni .pchip.on,#hroot.ssdm .pchip.on,#hroot.ssdi .pchip.on{background:#fdf6e0;border-color:#e2b21e;box-shadow:0 0 0 3px rgba(245,179,1,.22);color:#5a5142}\n#hroot.ssnm .pchip.on .pb,#hroot.ssni .pchip.on .pb,#hroot.ssdm .pchip.on .pb,#hroot.ssdi .pchip.on .pb{background:#3a3122}\n#hroot.ssnm .pchip.doneb,#hroot.ssni .pchip.doneb,#hroot.ssdm .pchip.doneb,#hroot.ssdi .pchip.doneb{border-color:#9fd6b4;color:#2e7d4f}\n#hroot.ssnm .pchip.doneb .pb,#hroot.ssni .pchip.doneb .pb,#hroot.ssdm .pchip.doneb .pb,#hroot.ssdi .pchip.doneb .pb{background:#2fae62}\n#hroot.ssnm .pbody,#hroot.ssni .pbody,#hroot.ssdm .pbody,#hroot.ssdi .pbody{display:flex;gap:0;align-items:stretch}\n#hroot.ssnm .pcard,#hroot.ssni .pcard,#hroot.ssdm .pcard,#hroot.ssdi .pcard{background:#f1e8d0;border:1.5px solid #cdbf9a;border-radius:12px;padding:12px 14px;position:relative}\n#hroot.ssnm .pcard.active,#hroot.ssni .pcard.active,#hroot.ssdm .pcard.active,#hroot.ssdi .pcard.active{background:#f8f1df;border-color:#cdbf9a;box-shadow:0 0 0 2px rgba(226,178,30,.35)}\n#hroot.ssnm .pcard.doneb,#hroot.ssni .pcard.doneb,#hroot.ssdm .pcard.doneb,#hroot.ssdi .pcard.doneb{border-color:#9fd6b4;background:#f2f4ea}\n#hroot.ssnm .pcard.muted,#hroot.ssni .pcard.muted,#hroot.ssdm .pcard.muted,#hroot.ssdi .pcard.muted{background:#e6dfc9;border-color:#c2b691;color:#8a8266}\n#hroot.ssnm .pcard.muted .ptitle b,#hroot.ssni .pcard.muted .ptitle b,#hroot.ssdm .pcard.muted .ptitle b,#hroot.ssdi .pcard.muted .ptitle b{color:#8a8266}\n#hroot.ssnm .pcard.s1,#hroot.ssni .pcard.s1,#hroot.ssdm .pcard.s1,#hroot.ssdi .pcard.s1{width:562px;flex:none}\n#hroot.ssnm .pcard.s2,#hroot.ssni .pcard.s2,#hroot.ssdm .pcard.s2,#hroot.ssdi .pcard.s2{flex:1}\n#hroot.ssnm .pcard.s3,#hroot.ssni .pcard.s3,#hroot.ssdm .pcard.s3,#hroot.ssdi .pcard.s3{width:252px;flex:none}\n#hroot.ssnm .ptitle,#hroot.ssni .ptitle,#hroot.ssdm .ptitle,#hroot.ssdi .ptitle{display:flex;align-items:center;gap:9px;color:#3a3122;font-size:13.5px}\n#hroot.ssnm .ptitle .pb2,#hroot.ssni .ptitle .pb2,#hroot.ssdm .ptitle .pb2,#hroot.ssdi .ptitle .pb2{display:inline-flex;width:22px;height:22px;border-radius:50%;background:#3a3122;color:#fff;font-size:12.5px;font-weight:bold;align-items:center;justify-content:center;flex:none}\n#hroot.ssnm .ptitle .pb2.g,#hroot.ssni .ptitle .pb2.g,#hroot.ssdm .ptitle .pb2.g,#hroot.ssdi .ptitle .pb2.g{background:var(--amber)}\n#hroot.ssnm .psub,#hroot.ssni .psub,#hroot.ssdm .psub,#hroot.ssdi .psub{color:#94896e;font-size:12.5px;line-height:1.5;margin:4px 0 10px 31px}\n#hroot.ssnm .parrow,#hroot.ssni .parrow,#hroot.ssdm .parrow,#hroot.ssdi .parrow{width:92px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}\n#hroot.ssnm .parrow .pl,#hroot.ssni .parrow .pl,#hroot.ssdm .parrow .pl,#hroot.ssdi .parrow .pl{color:#94896e;font-size:12.5px;font-weight:bold;letter-spacing:.4px;text-align:center}\n#hroot.ssnm .parrow .pline,#hroot.ssni .parrow .pline,#hroot.ssdm .parrow .pline,#hroot.ssdi .parrow .pline{color:#b9a97f;font-size:16px;letter-spacing:-1px;font-weight:bold}\n#hroot.ssnm .parrow .plk,#hroot.ssni .parrow .plk,#hroot.ssdm .parrow .plk,#hroot.ssdi .parrow .plk{display:inline-flex;align-items:center;gap:4px;background:#f7f2e2;border:1.5px solid #b9a97f;color:#6b6049;font-size:12.5px;font-weight:bold;padding:4px 7px;border-radius:9px;text-align:center;max-width:88px;line-height:1.35}\n#hroot.ssnm .parrow.ok .plk,#hroot.ssni .parrow.ok .plk,#hroot.ssdm .parrow.ok .plk,#hroot.ssdi .parrow.ok .plk{border-color:#2fae62;color:#2e7d4f}\n#hroot.ssnm .parrow .lkic,#hroot.ssni .parrow .lkic,#hroot.ssdm .parrow .lkic,#hroot.ssdi .parrow .lkic{width:10px;height:10px}\n#hroot.ssnm .pfoot,#hroot.ssni .pfoot,#hroot.ssdm .pfoot,#hroot.ssdi .pfoot{display:flex;align-items:center;gap:10px;padding-top:12px}\n#hroot.ssnm .mchip,#hroot.ssni .mchip,#hroot.ssdm .mchip,#hroot.ssdi .mchip{background:#f1e7cd;border:1.5px solid #b9a97f;border-radius:12px;color:#5a5142;font-size:12.5px;font-weight:bold;padding:7px 14px;white-space:nowrap}\n#hroot.ssnm .pfoot .sbros,#hroot.ssni .pfoot .sbros,#hroot.ssdm .pfoot .sbros,#hroot.ssdi .pfoot .sbros{margin-left:auto}\n#hroot.ssnm /* ---------- большая сцена (ночь,#hroot.ssni /* ---------- большая сцена (ночь,#hroot.ssdm /* ---------- большая сцена (ночь,#hroot.ssdi /* ---------- большая сцена (ночь,#hroot.ssnm история) ---------- */\n.story,#hroot.ssni история) ---------- */\n.story,#hroot.ssdm история) ---------- */\n.story,#hroot.ssdi история) ---------- */\n.story{display:flex;gap:12px;align-items:center;background:#101c30;border:2px solid #2c5c96;border-radius:12px;padding:10px 16px;margin:6px 24px 2px;max-width:760px}\n#hroot.ssnm .story .sav,#hroot.ssni .story .sav,#hroot.ssdm .story .sav,#hroot.ssdi .story .sav{width:42px;height:42px;border-radius:10px;background:#1c2c48;border:2px solid #3c5c96;flex:none;display:flex;align-items:center;justify-content:center}\n#hroot.ssnm .story .sn,#hroot.ssni .story .sn,#hroot.ssdm .story .sn,#hroot.ssdi .story .sn{color:#ffcf5c;font-size:12.5px;font-weight:bold;letter-spacing:1px}\n#hroot.ssnm .story .st,#hroot.ssni .story .st,#hroot.ssdm .story .st,#hroot.ssdi .story .st{color:#cfe4ff;font-size:12.5px;line-height:1.45;margin-top:2px}\n#hroot.ssnm /* ---------- дневной лист (день-инженер) ---------- */\n.day .sheet.daylist,#hroot.ssni /* ---------- дневной лист (день-инженер) ---------- */\n.day .sheet.daylist,#hroot.ssdm /* ---------- дневной лист (день-инженер) ---------- */\n.day .sheet.daylist,#hroot.ssdi /* ---------- дневной лист (день-инженер) ---------- */\n.day .sheet.daylist{background:#f6ead0;border-color:#cbb78a;\n background-image:linear-gradient(rgba(110,132,168,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(110,132,168,.13) 1px,transparent 1px);background-size:26px 26px}\n#hroot.ssnm .bigch,#hroot.ssni .bigch,#hroot.ssdm .bigch,#hroot.ssdi .bigch{position:relative;display:flex;align-items:center;gap:9px;background:#f7f2e2;border:2px solid #cbb98d;border-radius:12px;padding:8px 14px;min-width:150px;color:#6b6049}\n#hroot.ssnm .bigch .bb,#hroot.ssni .bigch .bb,#hroot.ssdm .bigch .bb,#hroot.ssdi .bigch .bb{position:absolute;top:-12px;left:14px;display:inline-flex;width:24px;height:24px;border-radius:50%;background:#cbb98d;color:#fff;font-size:12.5px;font-weight:bold;align-items:center;justify-content:center}\n#hroot.ssnm .bigch b,#hroot.ssni .bigch b,#hroot.ssdm .bigch b,#hroot.ssdi .bigch b{font-size:13px;letter-spacing:.4px;display:block}\n#hroot.ssnm .bigch small,#hroot.ssni .bigch small,#hroot.ssdm .bigch small,#hroot.ssdi .bigch small{display:block;color:#94896e;font-size:12.5px;margin-top:2px}\n#hroot.ssnm .bigch.on,#hroot.ssni .bigch.on,#hroot.ssdm .bigch.on,#hroot.ssdi .bigch.on{background:#fdf6e0;border-color:#e2b21e;box-shadow:0 0 0 3px rgba(245,179,1,.25);color:#5a5142}\n#hroot.ssnm .bigch.on .bb,#hroot.ssni .bigch.on .bb,#hroot.ssdm .bigch.on .bb,#hroot.ssdi .bigch.on .bb{background:#3a3122}\n#hroot.ssnm /* ---------- сладкие детали ---------- */\n.plate,#hroot.ssni /* ---------- сладкие детали ---------- */\n.plate,#hroot.ssdm /* ---------- сладкие детали ---------- */\n.plate,#hroot.ssdi /* ---------- сладкие детали ---------- */\n.plate{position:absolute;background:linear-gradient(#e3d4ab,#d3c092);border:2px solid #b39c6a;border-radius:12px}\n#hroot.ssnm .slot,#hroot.ssni .slot,#hroot.ssdm .slot,#hroot.ssdi .slot{position:absolute}\n#hroot.ssnm .slot svg,#hroot.ssni .slot svg,#hroot.ssdm .slot svg,#hroot.ssdi .slot svg{display:block}\n#hroot.ssnm .slot.ok:after,#hroot.ssni .slot.ok:after,#hroot.ssdm .slot.ok:after,#hroot.ssdi .slot.ok:after{content:\"\";position:absolute;right:-7px;top:-7px;width:16px;height:16px;border-radius:50%;background:#2fae62;border:2px solid #fff;z-index:3}\n#hroot.ssnm .shelfrow,#hroot.ssni .shelfrow,#hroot.ssdm .shelfrow,#hroot.ssdi .shelfrow{position:absolute;background:linear-gradient(#d9c9a0,#c4b183);border:2px solid #a89264;border-radius:8px}\n#hroot.ssnm .mat,#hroot.ssni .mat,#hroot.ssdm .mat,#hroot.ssdi .mat{position:absolute}\n#hroot.ssnm .mtag,#hroot.ssni .mtag,#hroot.ssdm .mtag,#hroot.ssdi .mtag{position:absolute;top:-14px;left:50%;transform:translateX(-50%);background:#e34a3f;color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:2px 7px;white-space:nowrap;letter-spacing:.4px;z-index:4}\n#hroot.ssnm .sdvz,#hroot.ssni .sdvz,#hroot.ssdm .sdvz,#hroot.ssdi .sdvz{position:absolute;background:#e34a3f;color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:1px 7px;z-index:8;white-space:nowrap}\n#hroot.ssnm .cookie,#hroot.ssni .cookie,#hroot.ssdm .cookie,#hroot.ssdi .cookie{position:absolute;border-radius:50%}\n#hroot.ssnm .burnt,#hroot.ssni .burnt,#hroot.ssdm .burnt,#hroot.ssdi .burnt{background:radial-gradient(circle at 35% 30%,#7a6448,#4c3a26 70%);border:3px solid #33261a}\n#hroot.ssnm .gauge,#hroot.ssni .gauge,#hroot.ssdm .gauge,#hroot.ssdi .gauge{position:absolute}\n#hroot.ssnm .gauge .face,#hroot.ssni .gauge .face,#hroot.ssdm .gauge .face,#hroot.ssdi .gauge .face{fill:#f8f1df;stroke:#b9a97f;stroke-width:3}\n#hroot.ssnm .gauge .tick,#hroot.ssni .gauge .tick,#hroot.ssdm .gauge .tick,#hroot.ssdi .gauge .tick{stroke:#a89264;stroke-width:2}\n#hroot.ssnm .gauge .ndl,#hroot.ssni .gauge .ndl,#hroot.ssdm .gauge .ndl,#hroot.ssdi .gauge .ndl{stroke:#a32418;stroke-width:3;stroke-linecap:round}\n#hroot.ssnm .gauge .capc,#hroot.ssni .gauge .capc,#hroot.ssdm .gauge .capc,#hroot.ssdi .gauge .capc{fill:#5a5142}\n#hroot.ssnm .gauge .ring,#hroot.ssni .gauge .ring,#hroot.ssdm .gauge .ring,#hroot.ssdi .gauge .ring{fill:none;stroke:#e34a3f;stroke-width:2.5;stroke-dasharray:7 6}\n#hroot.ssnm .gtag,#hroot.ssni .gtag,#hroot.ssdm .gtag,#hroot.ssdi .gtag{position:absolute;background:#e9dfc6;border:1px solid #b9a97f;color:#5a5142;font-size:12.5px;font-weight:bold;border-radius:7px;padding:1px 6px;white-space:nowrap;z-index:4}\n#hroot.ssnm .gtag.red,#hroot.ssni .gtag.red,#hroot.ssdm .gtag.red,#hroot.ssdi .gtag.red{background:#e34a3f;border-color:#e34a3f;color:#fff}\n#hroot.ssnm .wheel,#hroot.ssni .wheel,#hroot.ssdm .wheel,#hroot.ssdi .wheel{position:absolute}\n#hroot.ssnm .whlab,#hroot.ssni .whlab,#hroot.ssdm .whlab,#hroot.ssdi .whlab{position:absolute;background:#b8860b;color:#fff;font-size:12.5px;font-weight:bold;border-radius:8px;padding:2px 8px;white-space:nowrap;z-index:4}\n#hroot.ssnm .gate,#hroot.ssni .gate,#hroot.ssdm .gate,#hroot.ssdi .gate{position:absolute;width:36px;background:linear-gradient(90deg,#9aa4bd,#5a657f 50%,#9aa4bd);border:2px solid #232b3e;border-radius:8px;overflow:hidden}\n#hroot.ssnm .gate .rail,#hroot.ssni .gate .rail,#hroot.ssdm .gate .rail,#hroot.ssdi .gate .rail{position:absolute;left:50%;width:4px;top:6px;bottom:6px;margin-left:-2px;background:#39445c;border-radius:2px}\n#hroot.ssnm .gate .hd,#hroot.ssni .gate .hd,#hroot.ssdm .gate .hd,#hroot.ssdi .gate .hd{position:absolute;left:1px;right:1px;height:16px;background:linear-gradient(#e8a90c,#c9920a);border:2px solid #8a6d1d;border-radius:6px}\n#hroot.ssnm .gate.open .hd,#hroot.ssni .gate.open .hd,#hroot.ssdm .gate.open .hd,#hroot.ssdi .gate.open .hd{background:linear-gradient(#5fd08a,#2fae62);border-color:#1d7a43}\n#hroot.ssnm .gate.dead,#hroot.ssni .gate.dead,#hroot.ssdm .gate.dead,#hroot.ssdi .gate.dead{border-style:dashed;background:rgba(154,164,189,.25)}\n#hroot.ssnm .glab,#hroot.ssni .glab,#hroot.ssdm .glab,#hroot.ssdi .glab{position:absolute;background:#1c2438;border:1px solid #33405e;color:#c9d2e2;font-size:12.5px;font-weight:bold;border-radius:7px;padding:2px 7px;z-index:4}\n#hroot.ssnm .pipe,#hroot.ssni .pipe,#hroot.ssdm .pipe,#hroot.ssdi .pipe{position:absolute;border-top:5px dashed #8fa3c8;z-index:1}\n#hroot.ssnm .steam,#hroot.ssni .steam,#hroot.ssdm .steam,#hroot.ssdi .steam{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.85),rgba(255,255,255,0) 70%);filter:blur(1px)}\n#hroot.ssnm .oven,#hroot.ssni .oven,#hroot.ssdm .oven,#hroot.ssdi .oven{position:absolute;background:linear-gradient(#3c455c,#2a3348);border:3px solid #232b3e;border-radius:12px}\n#hroot.ssnm .oven .win,#hroot.ssni .oven .win,#hroot.ssdm .oven .win,#hroot.ssdi .oven .win{position:absolute;background:radial-gradient(circle at 50% 65%,#ff9d3c,#e2691d 55%,#a33b0f);border:3px solid #1c2430;border-radius:10px}\n#hroot.ssnm .fhint,#hroot.ssni .fhint,#hroot.ssdm .fhint,#hroot.ssdi .fhint{position:absolute;left:50%;top:8px;transform:translateX(-50%);color:#e25822;font-size:12.5px;font-weight:bold;letter-spacing:.5px;background:rgba(248,241,223,.9);border:1.5px solid #e25822;border-radius:10px;padding:3px 10px;white-space:nowrap;z-index:9}\n#hroot.ssnm .fhint.ok,#hroot.ssni .fhint.ok,#hroot.ssdm .fhint.ok,#hroot.ssdi .fhint.ok{color:#2e7d4f;border-color:#2fae62}\n#hroot.ssnm .conv.hot,#hroot.ssni .conv.hot,#hroot.ssdm .conv.hot,#hroot.ssdi .conv.hot{background:linear-gradient(#d8d2bd,#c2bba4)}\n/* ---------- SS: добавки ---------- */\n#hroot.ssnm .stamp.win,#hroot.ssni .stamp.win,#hroot.ssdm .stamp.win,#hroot.ssdi .stamp.win{color:#2fae62;border-color:#2fae62}\n#hroot.ssnm .ssdrag,#hroot.ssni .ssdrag,#hroot.ssdm .ssdrag,#hroot.ssdi .ssdrag{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}\n#hroot.ssnm .ssstars,#hroot.ssni .ssstars,#hroot.ssdm .ssstars,#hroot.ssdi .ssstars{text-align:center;color:#b98a1e;font-size:18px;letter-spacing:6px;margin-top:6px;font-weight:bold}\n#hroot.ssnm .proc .albanner,#hroot.ssni .proc .albanner,#hroot.ssdm .proc .albanner,#hroot.ssdi .proc .albanner{margin:8px 4px 4px}\n#hroot.ssnm .ssfield .fhint,#hroot.ssni .ssfield .fhint,#hroot.ssdm .ssfield .fhint,#hroot.ssdi .ssfield .fhint{top:10px}\n#hroot.ssnm .rel,#hroot.ssni .rel,#hroot.ssdm .rel,#hroot.ssdi .rel{position:relative}\n#hroot.ssnm .card .lock,#hroot.ssni .card .lock,#hroot.ssdm .card .lock,#hroot.ssdi .card .lock{z-index:6}\n#hroot.ssnm button,#hroot.ssni button,#hroot.ssdm button,#hroot.ssdi button{cursor:pointer}\n\n/* ---------- 5.0.13: живые подсказки ---------- */\n@keyframes ssPulseGold{0%,100%{box-shadow:0 0 0 3px rgba(245,179,1,.95),0 0 16px 5px rgba(245,179,1,.55)}50%{box-shadow:0 0 0 7px rgba(245,179,1,.28),0 0 22px 9px rgba(245,179,1,.22)}}\n@keyframes ssBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}\n@keyframes ssPulseRed{0%,100%{box-shadow:0 0 0 3px rgba(227,74,63,.95),0 0 16px 5px rgba(227,74,63,.55)}50%{box-shadow:0 0 0 7px rgba(227,74,63,.3),0 0 22px 9px rgba(227,74,63,.25)}}\n#hroot.ssnm .mat.next,#hroot.ssni .mat.next,#hroot.ssdm .mat.next,#hroot.ssdi .mat.next{animation:ssPulseGold 1.1s infinite,ssBob 1.1s infinite;border-radius:10px;cursor:pointer}\n#hroot.ssnm .slot.target,#hroot.ssni .slot.target,#hroot.ssdm .slot.target,#hroot.ssdi .slot.target{animation:ssPulseGold 1.5s infinite;border-radius:10px}\n#hroot.ssnm .slot,#hroot.ssni .slot,#hroot.ssdm .slot,#hroot.ssdi .slot{pointer-events:none}\n#hroot.ssnm .slot.target:after,#hroot.ssni .slot.target:after,#hroot.ssdm .slot.target:after,#hroot.ssdi .slot.target:after{content:'СЮДА';position:absolute;left:50%;bottom:2px;transform:translateX(-50%);font-size:12.5px;font-weight:bold;color:#7a5c00;background:#ffe9a8;border:1px solid #d8b446;border-radius:7px;padding:1px 6px;letter-spacing:.5px;z-index:5;white-space:nowrap}\n#hroot.ssnm .wheel.next,#hroot.ssni .wheel.next,#hroot.ssdm .wheel.next,#hroot.ssdi .wheel.next{animation:ssPulseGold 1.2s infinite;border-radius:50%}\n#hroot.ssnm .gauge.dead,#hroot.ssni .gauge.dead,#hroot.ssdm .gauge.dead,#hroot.ssdi .gauge.dead{animation:ssPulseRed 1s infinite;border-radius:50%}\n#hroot.ssnm .gate.now,#hroot.ssni .gate.now,#hroot.ssdm .gate.now,#hroot.ssdi .gate.now{animation:ssPulseGold 1.2s infinite}\n#hroot.ssnm .gate.idle2,#hroot.ssni .gate.idle2,#hroot.ssdm .gate.idle2,#hroot.ssdi .gate.idle2{opacity:.72}\n#hroot.ssnm .gate.knock,#hroot.ssni .gate.knock,#hroot.ssdm .gate.knock,#hroot.ssdi .gate.knock{animation:ssPulseRed 1s infinite}\n#hroot.ssnm .glab.now,#hroot.ssni .glab.now,#hroot.ssdm .glab.now,#hroot.ssdi .glab.now{color:#f5b301;font-weight:bold}\n#hroot.ssnm .glab.red,#hroot.ssni .glab.red,#hroot.ssdm .glab.red,#hroot.ssdi .glab.red{color:#ff7a70;font-weight:bold}\n#hroot.ssnm .whlab.amber,#hroot.ssni .whlab.amber,#hroot.ssdm .whlab.amber,#hroot.ssdi .whlab.amber{background:#c9920a}\n#hroot.ssnm .shouthint,#hroot.ssni .shouthint,#hroot.ssdm .shouthint,#hroot.ssdi .shouthint{margin:8px 4px 0;padding:7px 12px;background:#fff3cf;border:1.5px solid #d8b446;border-radius:10px;color:#7a5c00;font-weight:bold;font-size:12.5px;letter-spacing:.3px}\n#hroot.ssnm .shouthint,#hroot.ssni .shouthint{background:#1c2438;border-color:#f5b301;color:#ffc83d}\n#hroot.ssnm .heatbar,#hroot.ssni .heatbar,#hroot.ssdm .heatbar,#hroot.ssdi .heatbar{position:absolute;height:10px;background:#3a4256;border:1px solid #6b7a99;border-radius:6px;overflow:hidden}\n#hroot.ssnm .heatbar i,#hroot.ssni .heatbar i,#hroot.ssdm .heatbar i,#hroot.ssdi .heatbar i{display:block;height:100%;background:linear-gradient(90deg,#e34a3f,#f5b301)}\n#hroot.ssnm .pusk.ready,#hroot.ssni .pusk.ready,#hroot.ssdm .pusk.ready,#hroot.ssdi .pusk.ready{animation:ssPulseGold 1.3s infinite}\n#hroot.ssnm .cookie.burnt,#hroot.ssni .cookie.burnt,#hroot.ssdm .cookie.burnt,#hroot.ssdi .cookie.burnt{animation:ssPulseRed 1.1s infinite;cursor:pointer}\n#hroot.ssnm .albanner small,#hroot.ssni .albanner small,#hroot.ssdm .albanner small,#hroot.ssdi .albanner small{display:block;margin-top:3px;font-weight:normal;line-height:1.4}\n#hroot.ssnm #ssheat,#hroot.ssni #ssheat,#hroot.ssdm #ssheat,#hroot.ssdi #ssheat{white-space:normal;width:114px;text-align:center;line-height:1.35;top:230px;left:290px}\n/* ============================================================\n   5.0.13+ P1: ДЕНЬ цеха №1 — КРЕМ + САХАР + ЯГОДЫ.\n   Перекрывает ночную краску у дневных хромов (.ssdm/.ssdi).\n   Ночь (.ssnm/.ssni) не тронута — она одобренная.\n   ============================================================ */\n#hroot.ssdm,#hroot.ssdi{--page:#f7ecda;--ink:#3a3122;--chipbg:#fffdf6;--chipbd:#e0d3b8;--paper:#fdf6ea;--bpInk:#3a3122;--bpGrid:#e2d3b4;--amber:#e2a600;--accBerry:#d94f70}\n#hroot.ssdm .pc,#hroot.ssdi .pc{background:var(--page)}\n#hroot.ssdm .htitle,#hroot.ssdi .htitle{color:#2a2016}\n#hroot.ssdm .hsub,#hroot.ssdi .hsub{color:#8a7a5e}\n#hroot.ssdm .cap small,#hroot.ssdi .cap small{color:#94896e}\n#hroot.ssdm .sheet,#hroot.ssdi .sheet{background:#fdf6ea;border-color:#cbb78a;box-shadow:0 16px 40px rgba(122,86,40,.16);\n background-image:repeating-linear-gradient(0deg,rgba(190,160,100,.13) 0 1px,transparent 1px 8px),repeating-linear-gradient(90deg,rgba(190,160,100,.13) 0 1px,transparent 1px 8px)}\n#hroot.ssdm .loop,#hroot.ssdi .loop{border-color:#c9b285}\n#hroot.ssdm .ar,#hroot.ssdi .ar{border-left-color:#a98f5c}\n#hroot.ssdm .mchip,#hroot.ssdi .mchip{background:#fffdf6;border:1px solid #d8c9a3;color:#6b5d3f}\n#hroot.ssdm .statline,#hroot.ssdi .statline{color:#94896e}\n#hroot.ssdm .banner,#hroot.ssdi .banner{background:#c2507a;color:#fff;box-shadow:0 8px 22px rgba(194,80,122,.35)}\n#hroot.ssdm .pchip.on,#hroot.ssdi .pchip.on,#hroot.ssdm .bigch.on,#hroot.ssdi .bigch.on{border-color:#d94f70;box-shadow:0 0 0 3px rgba(217,79,112,.22);color:#5a5142}\n#hroot.ssdm .card.active,#hroot.ssdi .card.active,#hroot.ssdm .pcard.active,#hroot.ssdi .pcard.active{border-color:#d94f70;box-shadow:0 0 0 2px rgba(217,79,112,.28)}\n@keyframes ssPulseBerry{0%,100%{box-shadow:0 0 0 3px rgba(217,79,112,.9),0 0 16px 5px rgba(217,79,112,.5)}50%{box-shadow:0 0 0 7px rgba(217,79,112,.25),0 0 22px 9px rgba(217,79,112,.2)}}\n#hroot.ssdm .mat.next,#hroot.ssdi .mat.next,#hroot.ssdm .slot.target,#hroot.ssdi .slot.target{animation:ssPulseBerry 1.1s infinite,ssBob 1.1s infinite}\n#hroot.ssdm .slot.target:after,#hroot.ssdi .slot.target:after{color:#c2507a}\n#hroot.ssdm .ssstars,#hroot.ssdi .ssstars{color:#c2507a}\n#hroot.ssdm .cookie,#hroot.ssdi .cookie{box-shadow:0 2px 0 rgba(122,86,40,.25)}\n#hroot.ssdm .mtag,#hroot.ssdi .mtag{background:#d0356b}\n#hroot.ssdm .fhint,#hroot.ssdi .fhint{color:#c2507a}\n#hroot.ssdm .fhint.ok,#hroot.ssdi .fhint.ok{color:#2e7d4f}\n/* конец дневных добавок цеха №1 */";
window.SS_ENSURE_CSS=function(){
 if(window.__ssCssDone)return;
 window.__ssCssDone=true;
 var s=document.createElement("style");s.id="ssCss";s.textContent=window.SS_CSS||"";
 document.head.appendChild(s);
};

/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — 5.0.13 · SS_DAY — ЦЕХ №1 СЛАДКИЙ ШТАМП, ДЕНЬ (смены 8–15)
   Перенос одобренных скринов v2 (д1/д2/д3) в сборку один в один:
   МАСТЕР 8–11  (листы Д1..Д4, хром «техпроцесс» — .proc):
     МАТРИЦЫ ПО КАРТЕ (форма-в-форму: силуэт в своё гнездо, внахлёст нельзя)
     -> РЕГУЛИРОВКА ПРЕССА (маховик: тап = +1 деление, риска из листа)
     -> ПУСК (линия глазировки). Лимит = минимум решателя + 4 (запас мастера).
   ИНЖЕНЕР 12–15 (листы ДИ1..ДИ4, хром «дневной лист» — .sheet.daylist):
     + лишние матрицы «ЛИШНЯЯ» (отказ: ход списывается, верни на полку),
     + БРАК на ленте (снять пережжённое печенье тапом, 1 ход),
     + ПРЕСС ЗАЯЛ: вызов -> ПРЕСС-2; на последней смене двойной -> ПРЕСС-3.
     Лимит = минимум решателя + 4 (запас инженера/мастера, P0/P2).
   Раскладка детерминирована (смена + эпоха сброса). СБРОС — та же смена.
   ============================================================ */
var SS_DAY=(function(){

function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
function shuffle(r,arr){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function $(id){return document.getElementById(id)}
function el(tag,cls,css){var e=document.createElement(tag);if(cls)e.className=cls;if(css)e.setAttribute('style',css);return e}
function txt(tag,cls,html,css){var e=el(tag,cls,css);e.innerHTML=html;return e}

/* ---------- силуэты печенья: звезда / круг / сердце / квадрат ---------- */
var SHAPES=['star','circle','heart','square'];
var SHPATH={
 star:'M26 3 L32 19 L49 19 L35 29 L40 46 L26 36 L12 46 L17 29 L3 19 L20 19 Z',
 heart:'M26 46 C10 34 4 24 10 14 C15 6 24 8 26 16 C28 8 37 6 42 14 C48 24 42 34 26 46 Z'
};
var SHNAME={star:'ЗВЕЗДА',circle:'КРУГ',heart:'СЕРДЦЕ',square:'КВАДРАТ'};
function shapeSVG(sh,filled,px){
 px=px||56;
 var fill=filled?'#e8b23a':'none',stk=filled?'#a97f2a':'#b8860b';
 var dash=filled?'':' stroke-dasharray="6 5"';
 var dots=filled?'<circle cx="18" cy="20" r="2.2" fill="#6e4f16" opacity=".75"/><circle cx="32" cy="30" r="2.2" fill="#6e4f16" opacity=".75"/>':'';
 var b='';
 if(sh==='circle')b='<circle cx="26" cy="26" r="21" fill="'+fill+'" stroke="'+stk+'" stroke-width="3"'+dash+'/>';
 else if(sh==='square')b='<rect x="6" y="6" width="40" height="40" rx="9" fill="'+fill+'" stroke="'+stk+'" stroke-width="3"'+dash+'/>';
 else b='<path d="'+SHPATH[sh]+'" fill="'+fill+'" stroke="'+stk+'" stroke-width="3"'+dash+'/>';
 return '<svg width="'+px+'" height="'+px+'" viewBox="0 0 52 52">'+b+dots+'</svg>';
}

/* ---------- листы ---------- */
var LV_D=[
 {id:'Д1',shift:8, n:6, cols:3, riska:6, map:{star:2,circle:2,heart:1,square:1},
  sub:'вид цеха целиком: вся смена на одном листе — матрицы → регулировка → пуск • М1: поле 3×2 (6 матриц по карте) • раскладка всегда решаемая'},
 {id:'Д2',shift:9, n:8, cols:4, riska:5, map:{star:2,circle:2,heart:2,square:2},
  sub:'партия больше: 8 матриц в два ряда • риска ниже — маховик не докручивай'},
 {id:'Д3',shift:10,n:9, cols:5, riska:7, map:{star:3,circle:2,heart:2,square:2},
  sub:'девять гнёзд в два ряда • риска 7 — самый длинный маховик'},
 {id:'Д4',shift:11,n:10,cols:5, riska:6, map:{star:3,circle:3,heart:2,square:2},
  sub:'десять гнёзд — самая широкая карта • этой партией закрывается пояс мастера'}
];
var LV_DI=[
 {id:'ДИ1',shift:12,n:6,extra:1,burnt:1,calls:0,riskas:[6],map:{star:2,circle:2,heart:1,square:1},
  sub:'смена 12 — вводная: лишняя одна, вызов ещё нет • пресс встанет в ПАЗ сразу после матриц и регулировки'},
 {id:'ДИ2',shift:13,n:6,extra:2,burnt:2,calls:1,riskas:[5,4],map:{star:2,circle:2,heart:1,square:1},
  sub:'смена 13 — пресс зажимает: вызови ПРЕСС-2 и доведи вторую риску'},
 {id:'ДИ3',shift:14,n:6,extra:2,burnt:2,calls:1,riskas:[6,5],map:{star:2,circle:2,heart:1,square:1},
  sub:'смена 14 — лишние и брак по максимуму • вызов ПРЕСС-2 с двумя рисками'},
 {id:'ДИ4',shift:15,n:6,extra:2,burnt:2,calls:2,riskas:[5,4,3],map:{star:2,circle:2,heart:1,square:1},
  sub:'смена 15 — двойной вызов: ПРЕСС-2 и ПРЕСС-3 • закрой инженерный пояс цеха №1'}
];
var ZAPAS_M=4,ZAPAS_I=4;/*P0/P2: дневной запас 4 — 3 ошибки прощаются; ночь ниже — своя константа*/

/* ---------- состояние ---------- */
var S={mode:'mas',idx:0,variant:0,stage:1,moves:0,dead:false,won:false,stars:0,flashKeep:false,
 min:0,limit:0,slots:[],shelf:[],burnt:[],riskas:[],riskaIdx:0,wheel:0,
 jam:false,placedN:0,burntLeft:0,s1At:0,s2At:0,scale:1,lv:null,gen:null,lastReject:false,drag:null,lost:0};
var MOUNTED=false,BIND=[];
var T={};
var coarse=false;try{coarse=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window)}catch(e2){coarse=false}
function on(t,type,fn){t.addEventListener(type,fn);BIND.push([t,type,fn])}
function guard(fn){return function(){if(!MOUNTED)return;return fn.apply(null,arguments)}}

/* ---------- генерация: от сид-а, всегда решаемая ---------- */
function genLevel(mode,idx,variant){
 var lv=(mode==='mas')?LV_D[idx]:LV_DI[idx];
 var rng=FEcore.rng(3172+idx*173+variant*997+(mode==='eng'?53:0));
 var g={lv:lv,slots:[],shelf:[],burnt:[]};
 var pool=[];
 SHAPES.forEach(function(sh){for(var k=0;k<lv.map[sh];k++)pool.push(sh)});
 pool=shuffle(rng,pool);
 for(var i=0;i<lv.n;i++)g.slots.push({shape:pool[i],placed:false});
 var shelf=[];
 pool.forEach(function(s){shelf.push({shape:s,extra:false})});
 for(var e=0;e<(lv.extra||0);e++){
  var sh2=SHAPES[ri(rng,0,3)];
  shelf.splice(ri(rng,0,shelf.length),0,{shape:sh2,extra:true});
 }
 g.shelf=shelf;
 var bt=[];
 for(var b2=0;b2<(lv.burnt||0);b2++)bt.push({removed:false,x:56+b2*118+ri(rng,0,22)});
 g.burnt=bt;
 g.riskas=(lv.riskas||[lv.riska]).slice();
 g.min=lv.n+(lv.burnt||0)+g.riskas.reduce(function(s,r){return s+r},0)+(lv.calls||0);
 g.limit=g.min+((mode==='mas')?ZAPAS_M:ZAPAS_I);
 return g;
}

function loadLevel(mode,idx,variant){
 var gen=genLevel(mode,idx,variant);
 S.mode=mode;S.idx=idx;S.variant=variant;S.gen=gen;S.lv=gen.lv;
 S.stage=1;S.moves=0;S.dead=false;S.won=false;S.stars=0;S.lastReject=false;S.flashKeep=false;
 S.slots=gen.slots;S.shelf=gen.shelf;S.burnt=gen.burnt;S.riskas=gen.riskas;
 S.riskaIdx=0;S.wheel=0;S.jam=false;S.min=gen.min;S.limit=gen.limit;
 S.placedN=0;S.burntLeft=gen.burnt.length;S.s1At=0;S.s2At=0;S.lost=0;
 renderAll();
}

/* ---------- ходы/звёзды ---------- */
function afterMoves(){if(S.moves>S.limit&&!S.won)S.dead=true}
function calcStars(){if(S.moves<=S.min)return 3;if(S.moves<=S.min+2)return 2;return 1}
function s1Done(){return S.placedN>=S.gen.lv.n&&S.burntLeft<=0}
function nextShape(){for(var i=0;i<S.slots.length;i++){if(!S.slots[i].placed)return S.slots[i].shape}return null}
function flyGhost(shape,fromXY,toXY){
 var gEl=el('div','ssdrag');
 gEl.innerHTML=shapeSVG(shape,true,46);
 gEl.style.left=fromXY.x+'px';gEl.style.top=fromXY.y+'px';
 gEl.style.transform='translate(-50%,-50%)';
 gEl.style.transition='left .3s ease,top .3s ease';
 document.body.appendChild(gEl);
 requestAnimationFrame(function(){gEl.style.left=toXY.x+'px';gEl.style.top=toXY.y+'px'});
 setTimeout(guard(function(){if(gEl&&gEl.parentNode)gEl.parentNode.removeChild(gEl)}),340);
}
function tapPlace(m,si,srcRect){
 var free=-1;
 S.slots.forEach(function(sl,i){if(!sl.placed&&sl.shape===m.shape&&free<0)free=i});
 if(free<0){renderAll();fieldHint('СВОБОДНОГО ГНЕЗДА ДЛЯ '+SHNAME[m.shape]+' НЕТ — СМОТРИ ПОДСВЕТКУ',false);return}
 S.slots[free].placed=true;
 S.shelf.splice(si,1);
 if(window.FEcore)FEcore.sfx('place');
 S.placedN++;S.moves++;S.lastReject=false;
 afterMoves();
 var dead=S.dead,done1=s1Done();
 if(done1&&S.stage===1){S.stage=2;S.s1At=S.moves}
 renderAll();
 if(!dead){
  if(done1)flashBanner('МАТРИЦЫ ГОТОВЫ — ТЕПЕРЬ МАХОВИК<small>тап по маховику = плюс 1 деление · стрелку ровно до риски '+S.riskas[0]+'</small>');
  var f=document.getElementById('ssfield');
  var sl=f?f.querySelectorAll('.slot')[free]:null;
  if(sl){var r=sl.getBoundingClientRect();flyGhost(m.shape,{x:srcRect.left+srcRect.width/2,y:srcRect.top+srcRect.height/2},{x:r.left+r.width/2,y:r.top+r.height/2})}
  else fieldHint(SHNAME[m.shape]+' ВСТАЛА В СВОЁ ГНЕЗДО',true);
 }else fieldHint(SHNAME[m.shape]+' ВСТАЛА В СВОЁ ГНЕЗДО',true);
}

/* ---------- подсказка на активном поле ---------- */
function fieldHint(msg,ok){
 var f=document.querySelector('#hroot .pcard.active .ssfield, #hroot .card.active .ssfield, #hroot .ssfield');
 if(!f||!MOUNTED)return;
 var h=f.querySelector('.fhint');
 if(!h){h=el('div','fhint');f.appendChild(h)}
 h.textContent=msg;
 h.className='fhint'+(ok?' ok':'');
 h.style.display='block';
 if(S.hintT)clearTimeout(S.hintT);
 S.hintT=setTimeout(guard(function(){h.style.display='none'}),2100);
}
function flashBanner(html){
 var b=$('ssal');
 if(!b||!MOUNTED)return;
 b.innerHTML=html;b.style.display='block';
 S.flashKeep=true;
 if(S.alT)clearTimeout(S.alT);
 S.alT=setTimeout(guard(function(){
  S.flashKeep=false;
  var ab=$('ssal');
  if(ab&&!S.dead&&!S.jam)ab.style.display='none';
 }),2600);
}

/* ============================================================
   СКЕЛЕТ ЛИСТА (день): мастер — техпроцесс; инженер — дневной лист
   ============================================================ */
function skeleton(mode){
 if(mode==='mas')return ('<div class="ssfitwrap" id="ssfitwrap"><div class="ssfit" id="ssfit">'+
'<div class="screen">'+
 '<div class="zoomrow"><div class="zoompill">− <b id="sszoom">100%</b> + <span>↺</span></div></div>'+
 '<div class="proc">'+
  '<div class="phead">'+
   '<div><b id="sstitle">ЦЕХ ПРЯНИЧНЫЙ • ТЕХПРОЦЕСС СМЕНЫ 8 • МАСТЕР</b><span class="ps" id="sssub"></span></div>'+
   '<div class="pchiprow">'+
    '<div class="pchip" id="ssp0"><span class="pb">1</span><div><b>МАТРИЦЫ</b><small>по карте</small></div></div>'+
    '<div class="pchip" id="ssp1"><span class="pb">2</span><div><b>ПРЕСС</b><small>маховик</small></div></div>'+
    '<div class="pchip" id="ssp2"><span class="pb">3</span><div><b>ПУСК</b><small>лента</small></div></div>'+
   '</div>'+
  '</div>'+
  '<div class="pbody" id="ssbody"></div>'+
  '<div class="pfoot">'+
   '<span class="mchip" id="ssm1"></span>'+
   '<span class="mchip" id="ssm2"></span>'+
   '<button class="sbros" id="sssbros">СБРОС • ТА ЖЕ СМЕНА ЗАНОВО</button>'+
  '</div>'+
 '</div>'+
 '<div class="albanner" id="ssal" style="display:none"></div>'+
'</div></div></div>');
 return ('<div class="ssfitwrap" id="ssfitwrap"><div class="ssfit" id="ssfit">'+
'<div class="screen">'+
 '<div class="sheetwrap">'+
  '<div class="loop"><i class="ar a1"></i><i class="ar a2"></i></div>'+
  '<div class="sheet daylist">'+
   '<div style="text-align:center;padding:2px 4px 10px">'+
    '<b style="color:#3a3122;font-size:16px;letter-spacing:.5px" id="sstitle">ЦЕХ ПРЯНИЧНЫЙ • ИНЖЕНЕР • ГИБРИД • СМЕНА 12</b>'+
    '<div style="color:#94896e;font-size:12.5px;margin-top:3px" id="sssub"></div>'+
   '</div>'+
   '<div style="display:flex;justify-content:flex-end;gap:10px;align-items:flex-start;padding:0 4px 12px">'+
    '<div class="bigch" id="ssp0"><span class="bb">1</span><div><b>МАТРИЦЫ М2</b><small>+ лишние • брак</small></div></div>'+
    '<div class="bigch" id="ssp1"><span class="bb">2</span><div><b>ПРЕСС</b><small>маховик • вызов</small></div></div>'+
    '<div class="bigch" id="ssp2"><span class="bb">3</span><div><b>ПУСК</b><small>лента</small></div></div>'+
   '</div>'+
   '<div style="display:flex;justify-content:flex-end;gap:8px;padding:0 4px 12px">'+
    '<span class="mchip" id="ssm1"></span>'+
    '<span class="mchip" id="ssm2"></span>'+
   '</div>'+
   '<div class="sbody" id="ssbody"></div>'+
   '<div class="stamp" id="ssstamp">ДНЕВНОЙ ЛИСТ • ФЕ-01 • СМЕНА 12</div>'+
  '</div>'+
 '</div>'+
 '<div class="sbrosrow"><button class="sbros" id="sssbros">СБРОС • ТА ЖЕ СМЕНА ЗАНОВО</button><div style="flex:1"></div><div class="statline" style="padding:0">ДЕНЬ • ИНЖЕНЕР • ГИБРИД • ЛИМИТ = МИНИМУМ РЕШАТЕЛЯ + ЗАПАС ИНЖЕНЕРА +4 • ГЕНЕРАЦИЯ ОТ СОБРАННОГО ЛИСТА</div></div>'+
 '<div class="albanner" id="ssal" style="display:none"></div>'+
 '<div class="chips">'+
  '<div class="lchip" id="ssc0"></div>'+
  '<div class="lchip" id="ssc1"></div>'+
  '<div class="lchip" id="ssc2"></div>'+
  '<div class="rchip" id="ssc3"></div>'+
 '</div>'+
'</div></div></div>');
}

/* ---------- геометрия полей ---------- */
function mGeom(n,cols){
 var rows=Math.ceil(n/cols);
 var pitchX=Math.min(152,Math.floor((498-80-56)/Math.max(1,cols-1)));
 var pitchY=66,plateTop=14,plateLeft=16;
 var slots=[];
 for(var i=0;i<n;i++){
  var r=Math.floor(i/cols),c=i%cols;
  var inRow=(r<rows-1)?cols:(n-(rows-1)*cols);
  var x0=plateLeft+(498-inRow*pitchX)/2;
  slots.push({x:x0+c*pitchX,y:plateTop+30+r*pitchY});
 }
 var shelfTop=plateTop+(rows-1)*pitchY+56+16;
 return {slots:slots,plateTop:plateTop,plateLeft:plateLeft,plateW:498,
  plateH:(rows-1)*pitchY+56+18,shelfTop:shelfTop,fieldH:shelfTop+42+30};
}
function geom(mode){
 if(mode==='mas')return mGeom(S.gen.lv.n,S.gen.lv.cols);
 /* инженер: 6 гнёзд на подложке 3×2, под ней полка и лента */
 var slots=[],n=6;
 for(var i=0;i<n;i++){
  var r=Math.floor(i/3),c=i%3;
  slots.push({x:36+c*118,y:40+r*62});
 }
 return {slots:slots,plateTop:14,plateLeft:16,plateW:376,plateH:122,shelfTop:150,fieldH:0};
}

/* ---------- большая карточка 1: МАТРИЦЫ ---------- */
function cardMat(){
 var gen=S.gen,lv=S.gen.lv,mode=S.mode;
 var card=el('div','pcard s1'+(S.stage===1?' active':' doneb'));
 card.style.position='relative';
 if(mode==='mas'&&S.stage>1)card.style.width='380px';
 var tt=el('div','ptitle');
 var badge1=(S.stage===1)
  ?'<span class="pb2 g">1</span>'
  :'<span class="pb2" style="background:#2fae62">1</span>';
 tt.innerHTML=badge1+'<b>МАТРИЦЫ ПО КАРТЕ</b>';
 card.appendChild(tt);
 var mapT=[];
 SHAPES.forEach(function(sh){if(lv.map[sh])mapT.push(SHNAME[sh]+' '+lv.map[sh])});
 if(S.stage===1){
  card.appendChild(txt('div','psub',
   'тапни матрицу на полке — она сама улетит в своё гнездо · внахлёст нельзя · карта смены: '+mapT.join(' · ')));
  var g=geom(mode);
  var field=el('div','field ssfield','width:530px;height:'+g.fieldH+'px');
  field.id='ssfield';
  field.appendChild(el('div','plate','left:'+g.plateLeft+'px;top:'+g.plateTop+'px;width:'+g.plateW+'px;height:'+g.plateH+'px'));
  field.appendChild(txt('div','gtag',null,'left:24px;top:16px')).textContent='МАТРИЦ '+S.placedN+'/'+lv.n;
  var needSh=nextShape();
  g.slots.forEach(function(p,i){
   var tgt=(!S.slots[i].placed&&needSh&&S.slots[i].shape===needSh)?' target':'';
   var sl=el('div','slot'+(S.slots[i].placed?' ok':'')+tgt,'left:'+p.x+'px;top:'+p.y+'px');
   sl.innerHTML=shapeSVG(S.slots[i].shape,true);
   sl.title='ПАЗ '+SHNAME[S.slots[i].shape]+(tgt?' — СЮДА встанет '+SHNAME[needSh]:'');
   field.appendChild(sl);
  });
  field.appendChild(el('div','shelfrow','left:16px;top:'+g.shelfTop+'px;width:498px;height:42px'));
  field.appendChild(txt('div','gtag',null,'left:22px;top:'+(g.shelfTop+46)+'px')).textContent='ПОЛКА МАТРИЦ';
  S.shelf.forEach(function(m,i){
   var hot=(needSh&&!m.extra&&m.shape===needSh)?' next':'';
   var sp=el('div','mat'+hot,'left:'+(34+i*54)+'px;top:'+(g.shelfTop+3)+'px');
   sp.innerHTML=shapeSVG(m.shape,true,36);
   sp.title=SHNAME[m.shape]+(hot?' — ТАПНИ МЕНЯ, сама встанет в гнездо':'');
   sp.addEventListener('pointerdown',guard(function(e){downMat(e,i)}));
   field.appendChild(sp);
  });
  card.appendChild(field);
  card.appendChild(txt('div','shouthint',null,'width:530px')).textContent=
   'ПОДСКАЗКА: тапни подсвеченную матрицу на полке — она сама улетит в подсвеченное гнездо';
  card.appendChild(el('div','rulep','margin-top:10px;width:530px')).innerHTML=
   '<div><div class="rt">ПРАВИЛО — ФОРМА-В-ФОРМУ</div><div class="rs">свой силуэт в своё гнездо · внахлёст нельзя — матрица не встанет · тап или перетаскивание — оба работают</div></div>';
  card.appendChild(txt('div','pbar','margin-top:10px;width:530px')).innerHTML='<i></i>МАТРИЦ: '+S.placedN+' ИЗ '+lv.n;
 }else{
  /* компакт (макет д2): сданные матрицы рядом мелкими силуэтами */
  var dc=el('div','donechip');dc.textContent='СТАДИЯ СДАНА';card.appendChild(dc);
  card.appendChild(txt('div','psub',lv.n+' из '+lv.n+' — форма-в-форму, внахлёст не встал ни разу'));
  var row=el('div','','display:flex;gap:10px;padding:8px 4px 14px;align-items:center;flex-wrap:wrap');
  S.slots.forEach(function(s){row.innerHTML+=shapeSVG(s.shape,true,42)});
  card.appendChild(row);
  card.appendChild(txt('div','okbanner','МАТРИЦЫ '+lv.n+'/'+lv.n+' — ПРЕСС ГОТОВ К НАСТРОЙКЕ'));
 }
 return card;
}

/* ---------- большая карточка 1 для ИНЖЕНЕРА (дневной лист): матрицы с лишними и браком ---------- */
function cardMatEng(){
 var lv=S.gen.lv,mode='eng';
 var card=el('div','card big'+(S.stage===1?' active':' doneb'));
 card.style.position='relative';
 var tt=el('div','ctitle');
 tt.innerHTML='<span class="badge">1</span><b>МАТРИЦЫ С ЛИШНИМИ</b>';
 card.appendChild(tt);
 card.appendChild(txt('div','csub',S.stage===1?(lv.sub||''):'матрицы в пазах · брак с ленты снят'));
 var g=geom('eng');
 var field=el('div','field ssfield','width:408px;height:340px');
 field.id='ssfield';
 field.appendChild(el('div','plate','left:'+g.plateLeft+'px;top:'+g.plateTop+'px;width:'+g.plateW+'px;height:'+g.plateH+'px'));
 field.appendChild(txt('div','gtag',null,'left:24px;top:16px')).textContent='МАТРИЦ '+S.placedN+'/'+lv.n;
 var needShE=nextShape();
 g.slots.forEach(function(p,i){
  var tgt=(!S.slots[i].placed&&needShE&&S.slots[i].shape===needShE)?' target':'';
  var sl=el('div','slot'+(S.slots[i].placed?' ok':'')+tgt,'left:'+p.x+'px;top:'+p.y+'px');
  sl.innerHTML=shapeSVG(S.slots[i].shape,true);
  sl.title='ПАЗ '+SHNAME[S.slots[i].shape]+(tgt?' — СЮДА встанет '+SHNAME[needShE]:'');
  field.appendChild(sl);
 });
 field.appendChild(el('div','shelfrow','left:16px;top:'+g.shelfTop+'px;width:376px;height:42px'));
 field.appendChild(txt('div','gtag',null,'left:22px;top:'+(g.shelfTop+46)+'px')).textContent='ПОЛКА МАТРИЦ';
 S.shelf.forEach(function(m,i){
  var hot=(needShE&&!m.extra&&m.shape===needShE)?' next':'';
  var sp=el('div','mat'+hot,'left:'+(34+i*54)+'px;top:'+(g.shelfTop+3)+'px');
  sp.innerHTML=shapeSVG(m.shape,true,36);
  sp.title=SHNAME[m.shape]+(m.extra?' · ЛИШНЯЯ — не по карте, не трогай':(hot?' — ТАПНИ МЕНЯ, сама встанет в гнездо':''));
  if(m.extra){
   var tg=el('div','mtag');tg.textContent='ЛИШНЯЯ';
   tg.style.left='12px';sp.appendChild(tg);
  }
  sp.addEventListener('pointerdown',guard(function(e){downMat(e,i)}));
  field.appendChild(sp);
 });
 var conv=el('div','conv','position:absolute;left:14px;top:212px;width:380px;margin:0');
 for(var ok2=0;ok2<3;ok2++){
  conv.appendChild(el('div','cookie','left:'+(30+ok2*124)+'px;top:7px;width:20px;height:20px;background:'+(ok2%2?'#9be09b':'#e8b23a')+';border:2px solid #a97f2a'));
 }
 S.burnt.forEach(function(b,i){
  if(b.removed)return;
  var ck=el('div','cookie burnt','left:'+b.x+'px;top:6px;width:22px;height:22px;cursor:pointer');
  var tg=el('div','mtag');tg.textContent='БРАК';tg.style.top='-20px';ck.appendChild(tg);
  ck.addEventListener('pointerdown',guard(function(e){downBurnt(e,i)}));
  conv.appendChild(ck);
 });
 field.appendChild(conv);
 if(S.burntLeft>0&&S.stage===1)field.appendChild(txt('div','gtag red',null,'left:150px;top:254px')).textContent='ТАПНИ — СНИМИ С ЛЕНТЫ';
 field.appendChild(txt('div','gtag',null,'left:14px;top:284px')).textContent='СЛОТ ОТГРУЗКИ →';
 var frow=el('div','frow');
 var minis=el('div','minis');
 minis.innerHTML=
  '<div class="mini"><div class="mt">ЛИШНИЕ'+(S.lost>0?' • ПОТЕРЯНО ХОДОВ: '+S.lost:'')+'</div><div class="ms">выглядят рабочей — в карте её нет · лишняя тап/тащ — ход списан</div></div>'
 +'<div class="mini"><div class="mt">БРАК НА ЛЕНТЕ</div><div class="ms">осталось снять: '+S.burntLeft+' · каждый съём = 1 ход</div></div>'
 +'<div class="mini"><div class="mt">ХОДОВ '+S.moves+' • ЛИМИТ '+S.limit+'</div><div class="ms">минимум решателя '+S.min+' + запас инженера +'+(S.limit-S.min)+(S.lost>0?' • ПОТЕРЯНО ХОДОВ: '+S.lost:'')+'</div></div>';
 frow.appendChild(field);frow.appendChild(minis);
 card.appendChild(frow);
 card.appendChild(txt('div','shouthint')).textContent=(S.burntLeft>0
  ?'ПОДСКАЗКА: сначала тапни БРАК на ленте (мигает красным) · потом тапай подсвеченную матрицу — сама улетит в гнездо · ЛИШНЮЮ не трогай'
  :'ПОДСКАЗКА: тапни подсвеченную матрицу на полке — сама улетит в подсвеченное гнездо · ЛИШНЮЮ не трогай');
 return card;
}

/* ---------- карточка 2: РЕГУЛИРОВКА ПРЕССА ---------- */
function gaugeSVG(cur,K,px,noAbs){
 px=px||300;
 var h=Math.round(px*180/320);
 var s='<svg'+(noAbs?'':' style="position:absolute;left:40px;top:36px"')+' width="'+px+'" height="'+h+'" viewBox="0 0 320 180">';
 s+='<path d="M40,160 A120,120 0 0 1 280,160" fill="none" stroke="#cbb98d" stroke-width="9"/>';
 for(var k=0;k<=8;k++){
  var a=Math.PI*(1-k/8),cx=160+120*Math.cos(a),cy=160-120*Math.sin(a);
  var x1=160+110*Math.cos(a),y1=160-110*Math.sin(a);
  var hot=(k===K),col=hot?'#e34a3f':'#a89264',w=hot?4:3;
  s+='<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+cx.toFixed(1)+'" y2="'+cy.toFixed(1)+'" stroke="'+col+'" stroke-width="'+w+'"/>';
  if(k%2===0){
   var tx=160+136*Math.cos(a),ty=160-136*Math.sin(a);
   s+='<text x="'+tx.toFixed(0)+'" y="'+(ty+4).toFixed(0)+'" font-size="11" font-weight="bold" fill="'+(hot?'#e34a3f':'#8a8065')+'" text-anchor="middle">'+k+'</text>';
  }
 }
 var ar=Math.PI*(1-cur/8),nx=160+100*Math.cos(ar),ny=160-100*Math.sin(ar);
 s+='<line x1="160" y1="160" x2="'+nx.toFixed(1)+'" y2="'+ny.toFixed(1)+'" stroke="#2fae62" stroke-width="5" stroke-linecap="round"/>';
 s+='<circle cx="160" cy="160" r="8" fill="#5a5142"/></svg>';
 return s;
}
function cardPress(){
 var mode=S.mode,lv=S.gen.lv;
 var K=S.riskas[Math.min(S.riskaIdx,S.riskas.length-1)];
 var card=el('div',(mode==='mas'?'pcard s2':'card')+(S.stage===2?' active':(S.stage>2?' doneb':' muted')));
 card.style.position='relative';
 var tt=el('div',(mode==='mas'?'ptitle':'ctitle'));
 var badge2=(mode==='mas')
  ?(S.stage===2
    ?'<span class="pb2 g">2</span>'
    :(S.stage>2
      ?'<span class="pb2" style="background:#2fae62">2</span>'
      :'<span class="pb2">2</span>'))
  :'<span class="badge">2</span>';
 tt.innerHTML=badge2+'<b>'+(S.jam?'ПРЕСС ЗАЯЛ — ВЫЗОВ':'РЕГУЛИРОВКА ПРЕССА'+(mode==='eng'?' — МАХОВИК':''))+'</b>';
 card.appendChild(tt);
 var riskaTxt=S.riskas.length>1?('риска '+(S.riskaIdx+1)+' из '+S.riskas.length+' — деление '+K):('риска из листа — деление '+K);
 var cs=txt('div',(mode==='mas'?'psub':'csub'),
  S.jam?'пресс зажал форму — вызывай ПРЕСС-'+(S.riskaIdx+2)+', после вызова маховик пойдёт с нуля до новой риски'
  :(mode==='mas'?(S.stage===2?'КРУТИ МАХОВИК: тап = плюс 1 деление · доведи стрелку ровно до красной риски '+K:'маховик: стрелка ровно на риске '+K+' из листа')
  :('КРУТИ МАХОВИК: тап = плюс 1 деление · стрелку ровно до риски · '+riskaTxt)));
 card.appendChild(cs);
 if(mode==='eng'&&S.stage===2&&S.jam){
  card.appendChild(txt('div','albanner','ПРЕСС ЗАЯЛ • форма зажата — вызов ПРЕСС-'+(S.riskaIdx+2)+' это 1 ход'));
 }
 if(mode==='mas'&&S.stage!==2){
  /* компакт (макеты д1/д2): маленький маховик и шкала */
  var prev=el('div','','display:flex;align-items:center;gap:12px;padding:6px 4px 10px');
  prev.innerHTML='<svg width="58" height="58" viewBox="0 0 84 84"><circle cx="42" cy="42" r="32" fill="#47506a" stroke="#232b3e" stroke-width="3"/><line x1="42" y1="12" x2="42" y2="72" stroke="#2a3348" stroke-width="5"/><line x1="16" y1="27" x2="68" y2="57" stroke="#2a3348" stroke-width="5"/><line x1="16" y1="57" x2="68" y2="27" stroke="#2a3348" stroke-width="5"/><circle cx="42" cy="42" r="8" fill="#c9d2e2"/></svg>'
   +gaugeSVG(S.stage>2?K:S.wheel,K,110,true);
  card.appendChild(prev);
  if(S.stage>2)card.appendChild(txt('div','okbanner','СТРЕЛКА НА РИСКЕ '+K+' — ПРЕСС НАСТРОЕН'));
  var lk=card.appendChild(el('div','lock'));
  lk.appendChild(txt('span',null,S.stage<2?'СНАЧАЛА — МАТРИЦЫ':'ЖДЁТ ПУСКА'));
  return card;
 }
 var field=el('div','field ssfield','width:'+(mode==='mas'?'388px':'408px')+';height:'+(mode==='mas'?'292px':'252px')+';position:relative');
 var wrapg=el('div','','position:relative;width:100%;height:100%');
 wrapg.innerHTML=gaugeSVG(S.wheel,K,mode==='mas'?300:330);
 field.appendChild(wrapg);
 var wheel=el('div','wheel'+((mode==='mas')&&S.stage===2&&!S.jam&&!S.dead&&!S.won?' next':''),'left:'+(mode==='mas'?'44px':'300px')+';top:'+(mode==='mas'?'210px':'162px')+';width:'+(mode==='mas'?'60px':'56px')+';height:'+(mode==='mas'?'60px':'56px')+';cursor:pointer;border-radius:50%');
 wheel.innerHTML='<svg width="'+(mode==='mas'?60:56)+'" height="'+(mode==='mas'?60:56)+'" viewBox="0 0 84 84"><circle cx="42" cy="42" r="32" fill="#47506a" stroke="#232b3e" stroke-width="3"/><line x1="42" y1="12" x2="42" y2="72" stroke="#2a3348" stroke-width="5"/><line x1="16" y1="27" x2="68" y2="57" stroke="#2a3348" stroke-width="5"/><line x1="16" y1="57" x2="68" y2="27" stroke="#2a3348" stroke-width="5"/><circle cx="42" cy="42" r="8" fill="#c9d2e2"/><circle cx="42" cy="12" r="6" fill="#f5b301" stroke="#c9920a" stroke-width="2"/></svg>';
 wheel.id='sswheel';
 field.appendChild(wheel);
 field.appendChild(txt('div','whlab',null,'left:'+(mode==='mas'?'110px':'292px')+';top:'+(mode==='mas'?'216px':'226px'))).textContent=(mode==='mas')?'МАХОВИК ПРЕССА':'МАХОВИК — ТАП +1';
 if(mode==='mas')field.appendChild(txt('div','whlab amber',null,'left:110px;top:234px')).textContent='ТАП — ПЛЮС 1 ДЕЛЕНИЕ';
 field.appendChild(txt('div','gtag',null,(mode==='mas')?'left:110px;top:256px':'left:24px;top:216px')).textContent='РИСКА — ДЕЛЕНИЕ '+K+(S.riskas.length>1?(' (№'+(S.riskaIdx+1)+')'):'');
 card.appendChild(field);
 wheel.addEventListener('pointerdown',guard(function(e){
  e.preventDefault();
  if(S.dead||S.won)return;
  if(S.stage<2){fieldHint('СНАЧАЛА — МАТРИЦЫ ПО КАРТЕ: тапай подсвеченные на полке',false);return}
  if(S.jam){fieldHint('ПРЕСС ЗАЯЛ — сначала вызов ПРЕСС-'+(S.riskaIdx+2),false);return}
  if(S.stage>2){fieldHint('СТРЕЛКА УЖЕ НА РИСКЕ — жми ПУСК',true);return}
  tapWheel();
 }));
 if(mode==='mas'){
  card.appendChild(el('div','rulep','margin-top:10px;width:388px')).innerHTML=
   '<div><div class="rt">ПРАВИЛО — РИСКА ИЗ ЛИСТА</div><div class="rs">у каждой смены своя риска: смена '+lv.shift+' — деление '+K+' · тап по маховику — плюс одно деление</div></div>';
  card.appendChild(txt('div','pbar','margin-top:10px;width:388px')).innerHTML='<i></i>СТРЕЛКА: '+S.wheel+' ИЗ '+K;
 }else{
  var minis=el('div','minis');
  if(S.jam){
   minis.innerHTML='<div class="mini redb"><div class="mt">ПРЕСС ЗАЯЛ</div><div class="ms">форма зажата — вызов это 1 ход · после вызова маховик с нуля, риска — деление '+S.riskas[Math.min(S.riskaIdx+1,S.riskas.length-1)]+'</div><button class="pusk on" id="sscall" style="margin-top:6px;cursor:pointer">ВЫЗОВ · ПРЕСС-'+(S.riskaIdx+2)+'</button></div>';
  }else{
   minis.innerHTML=
    '<div class="mini"><div class="mt">ПРАВИЛО КАРТЫ</div><div class="ms">'+riskaTxt+' · тап — плюс одно деление</div></div>'
   +'<div class="mini"><div class="mt">ХОДОВ '+S.moves+' • ЛИМИТ '+S.limit+'</div><div class="ms">минимум решателя '+S.min+' + запас инженера +'+(S.limit-S.min)+(S.lost>0?' • ПОТЕРЯНО ХОДОВ: '+S.lost:'')+'</div></div>';
  }
  card.appendChild(minis);
 }
 if(S.stage<2||(S.stage>2&&!S.jam&&!S.won)){
  var lk=card.appendChild(el('div','lock'));
  lk.appendChild(txt('span',null,S.stage<2?'СНАЧАЛА — МАТРИЦЫ':'СТАДИЯ СДАНА'));
 }
 if(S.stage===2&&S.jam){
  var cbtn=$('sscall');
  /* обработчик вешается после вставки в DOM — в renderAll */
 }
 return card;
}

/* ---------- карточка 3: ПУСК ---------- */
function cardPusk(){
 var mode=S.mode;
 var card=el('div',(mode==='mas'?'pcard s3':'card')+(S.won?' doneb active':(S.stage===3?' active':' muted')));
 var tt=el('div',(mode==='mas'?'ptitle':'ctitle'));
 tt.innerHTML='<span class="'+(mode==='mas'?('pb2'+(S.stage===3?' g':'')):'badge')+'">3</span><b>ПУСК</b>';
 card.appendChild(tt);
 card.appendChild(txt('div',(mode==='mas'?'psub':'csub'),'линия глазировки: лента, печенье, пар'));
 var conv=el('div','conv'+(S.won?' hot':''));
 for(var i=0;i<(S.won?4:2);i++){
  conv.appendChild(el('div','cookie','left:'+(18+i*38)+'px;top:6px;width:18px;height:18px;background:'+(i%2?'#9be09b':'#e8b23a')+';border:2px solid #a97f2a'));
 }
 card.appendChild(conv);
 if(S.won){
  card.appendChild(txt('div','okbanner','СМЕНА СДАНА — '+S.stars+' ЗВЕЗДЫ · ходов: '+S.moves+' · минимум решателя: '+S.min));
  var st='';for(var s2=0;s2<3;s2++)st+=s2<S.stars?'★':'☆';
  card.appendChild(txt('div','ssstars',st));
  var pb=el('div','','text-align:center;margin-top:6px');
  pb.innerHTML='<button class="pusk on">ПУСК ДАН</button>';
  card.appendChild(pb);
  card.appendChild(txt('div','after','ЛИНИЯ ГЛАЗИРОВКИ РАБОТАЕТ · ЦЕХ ПРЯНИЧНЫЙ'));
 }else if(S.stage===3){
  var pb2=el('div','','text-align:center;margin-top:8px');
  var b=el('button','pusk on ready','');b.id='sspusk';b.textContent='ПУСК';
  pb2.appendChild(b);
  card.appendChild(pb2);
  card.appendChild(txt('div','after','МАТРИЦЫ В ПАЗАХ · ПРЕСС НА РИСКЕ — ЖМИ ПУСК'));
 }else{
  var pb3=el('div','','text-align:center');
  pb3.innerHTML='<button class="pusk">ПУСК</button>';
  card.appendChild(pb3);
  card.appendChild(txt('div','after','включится после регулировки'));
  card.appendChild(el('div','lock')).appendChild(txt('span',null,'ЖДЁТ РЕГУЛИРОВКИ'));
  var bx3=pb3.querySelector('button');
  if(bx3)bx3.addEventListener('pointerdown',guard(function(ev){if(ev&&ev.preventDefault)ev.preventDefault();
   fieldHint('ПУСК ОТКРОЕТСЯ ПОСЛЕ МАХОВИКА — сначала матрицы и риска '+S.riskas[Math.min(S.riskaIdx,S.riskas.length-1)],false);
  }));
 }
 return card;
}

/* ---------- рендер ---------- */
function renderAll(){
 if(!MOUNTED)return;
 var mode=S.mode,lv=S.gen.lv;
 $('sstitle').textContent=mode==='mas'
  ?('ЦЕХ ПРЯНИЧНЫЙ • ТЕХПРОЦЕСС СМЕНЫ '+lv.shift+' • МАСТЕР')
  :('ЦЕХ ПРЯНИЧНЫЙ • ИНЖЕНЕР • ГИБРИД • СМЕНА '+lv.shift);
 $('sssub').textContent=mode==='mas'?lv.sub:(s1Done()?'матрицы в пазах, брак снят — осталась регулировка и пуск':lv.sub);
 var chips=[$('ssp0'),$('ssp1'),$('ssp2')];
 chips.forEach(function(c,i){
  c.className=(mode==='mas'?'pchip':'bigch')+(S.stage===i+1&&!S.won?' on':'')+
   ((i+1<S.stage||(S.won&&i<2))?' doneb':'');
 });
 var sb=$('ssbody');sb.innerHTML='';
 if(mode==='mas'){
  sb.appendChild(cardMat());
  var ar1=el('div','parrow'+(s1Done()?' ok':''));
  ar1.innerHTML='<span class="pl">МАТРИЦЫ<br>ГОТОВЫ</span><span class="pline">— — →</span><span class="plk">'+(s1Done()?'✓ ОТКРЫТО':'СОБЕРИ МАТРИЦЫ')+'</span>';
  sb.appendChild(ar1);
  sb.appendChild(cardPress());
  var ar2=el('div','parrow'+(S.stage>2?' ok':''));
  ar2.innerHTML='<span class="pl">ПРЕСС<br>НАСТРОЕН</span><span class="pline">— — →</span><span class="plk">'+(S.stage>2?'✓ ОТКРЫТО':'ЖДЁТ РЕГУЛИРОВКИ')+'</span>';
  sb.appendChild(ar2);
  sb.appendChild(cardPusk());
  $('ssm1').textContent='ХОДОВ '+S.moves+' • ЛИМИТ '+S.limit+' • МИНИМУМ '+S.min;
  $('ssm2').textContent=S.stage===1?'ТАПНИ МАТРИЦУ — САМА ВСТАНЕТ • внахлёст нельзя':(S.stage===2?'ТАП ПО МАХОВИКУ — ПЛЮС 1 ДЕЛЕНИЕ • до риски '+S.riskas[Math.min(S.riskaIdx,S.riskas.length-1)]:'Линия глазировки: печенье и пар');
 }else{
  var big=(S.stage===1)?cardMatEng():cardPress();
  sb.appendChild(big);
  var rc=el('div','rcol');
  rc.appendChild((S.stage===1)?cardPress():cardMatEng());
  rc.appendChild(cardPusk());
  sb.appendChild(rc);
  $('ssm1').textContent='ХОДОВ '+S.moves+'/'+S.limit;
  $('ssm2').textContent='ЛИМИТ '+S.limit+' • ЗАПАС ИНЖЕНЕРА +'+(S.limit-S.min)+(S.lost>0?' • ПОТЕРЯНО ХОДОВ: '+S.lost:'');
  $('ssc0').textContent=S.lastReject?'ОТКАЗ: ЛИШНЯЯ — ХОД СПИСАН':'Лишние верни на полку • брак сними тапом';
  $('ssc0').className='lchip'+(S.lastReject?' red':'');
  $('ssc1').textContent='ИНЖЕНЕР • день '+lv.shift+'/15';
  $('ssc2').textContent=S.riskas.length>1?('Вызовы: ПРЕСС-'+(S.riskaIdx+2)+(S.jam?' — ЖДИ':'')+' • риск: '+S.riskas.length):'Маховик: риска — деление '+S.riskas[0];
  $('ssc3').textContent='ИНЖЕНЕР • ГИБРИД • ЛИСТ '+lv.id+' • 1:1';
 }
 var st=$('ssstamp');
 if(st)st.textContent='ДНЕВНОЙ ЛИСТ • ФЕ-01 • СМЕНА '+lv.shift;
 /* баннер: провал — постоянно, зажим — постоянно, остальное решает flashBanner */
 var ab=$('ssal');
 if(ab){
  if(S.dead){
   ab.style.display='block';
   ab.innerHTML='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>ходов: '+S.moves+' · лимит: '+S.limit+' · жми «СБРОС» внизу — раскладка решаемая</small>';
  }else if(!S.jam&&!S.flashKeep){
   ab.style.display='none';
  }
 }
 /* обработчики кнопок после вставки */
 var call=$('sscall');
 if(call)call.addEventListener('click',guard(function(e){e&&e.preventDefault();callPress()}));
 var pk=$('sspusk');
 if(pk)pk.addEventListener('click',guard(function(e){e&&e.preventDefault();pusk()}));
 var sb2=$('sssbros');
 if(sb2&&!sb2._bound){sb2._bound=true;sb2.addEventListener('click',guard(function(){loadLevel(S.mode,S.idx,S.variant)}))}
 fit();
}

/* ---------- действия ---------- */
function downMat(e,si){
 if(S.dead||S.won||S.stage!==1)return;
 e.preventDefault();
 var m=S.shelf[si];
 if(!m)return;
 var gEl=el('div','ssdrag');
 gEl.innerHTML=shapeSVG(m.shape,true,44);
 document.body.appendChild(gEl);
 var rect0=e.currentTarget?e.currentTarget.getBoundingClientRect():null;
 S.drag={kind:'mat',si:si,el:gEl,moved:0,sx:e.clientX,sy:e.clientY,srcRect:rect0};
 moveDrag(e);
}
function downBurnt(e,bi){
 if(S.dead||S.won||S.stage!==1)return;
 e.preventDefault();
 var b=S.burnt[bi];
 if(!b||b.removed)return;
 b.removed=true;S.burntLeft--;S.moves++;afterMoves();
 if(S.dead){renderAll();return}
 fieldHint('БРАК СНЯТ С ЛЕНТЫ · ХОДОВ: '+S.moves,true);
 if(s1Done()&&S.stage===1){
  S.stage=2;S.s1At=S.moves;
  fieldHint('МАТРИЦЫ В ПАЗАХ, БРАК СНЯТ — РЕГУЛИРОВКА ПРЕССА ОТКРЫТА',true);
 }
 renderAll();
}
function moveDrag(e){
 var d=S.drag;if(!d)return;
 d.moved+=Math.abs(e.clientX-(d.lx||d.sx))+Math.abs(e.clientY-(d.ly||d.sy));
 d.lx=e.clientX;d.ly=e.clientY;
 d.el.style.left=e.clientX+'px';d.el.style.top=e.clientY+'px';
 d.el.style.transform='translate(-50%,-50%)';
}
function upDrag(e){
 var d=S.drag;if(!d)return;
 var m=S.shelf[d.si];
 if(!m){dragClear();return}
 /* ТАП (5.0.13): тапнул матрицу — она сама улетает в своё гнездо */
 if(d.moved<(coarse?26:14)){
  dragClear();
  var srcRect=d.srcRect||{left:e.clientX,top:e.clientY,width:0,height:0};
  if(m.extra){
   S.moves++;S.lost++;afterMoves();S.lastReject=true;
   if(!S.dead){if(window.FEcore)FEcore.sfx('err');flashBanner('ЛИШНЯЯ — ХОД СПИСАН<small>она помечена «ЛИШНЯЯ» — тапать и тащить её нельзя · потеряно ходов: '+S.lost+'</small>')}
   renderAll();
   return;
  }
  tapPlace(m,d.si,srcRect);
  return;
 }
 /* лишняя: отказ — ход списан, матрица возвращается на полку */
 if(m.extra){
  S.moves++;S.lost++;afterMoves();
  S.lastReject=true;
  dragClear();
  if(!S.dead){if(window.FEcore)FEcore.sfx('err');flashBanner('ЛИШНЯЯ — ХОД СПИСАН<small>матрица не по карте — верни её на полку и не трать ход · потеряно ходов: '+S.lost+'</small>')}
  renderAll();
  return;
 }
 /* рабочая: своё гнездо? */
 var slot=-1,bd=1e9;
 var g=geom(S.mode);
 var f=document.getElementById('ssfield');
 if(f){
  var fr=f.getBoundingClientRect();
  var sc=S.scale||1;
  var px=(e.clientX-fr.left)/sc,py=(e.clientY-fr.top)/sc;
  S.slots.forEach(function(sl,i){
   if(sl.placed)return;
   if(sl.shape!==m.shape)return;
   var p=g.slots[i];
   var dd=Math.hypot(px-(p.x+28),py-(p.y+28));
   if(dd<bd){bd=dd;slot=i}
  });
 }
 if(slot>=0&&bd<80){
  S.slots[slot].placed=true;
  S.shelf.splice(d.si,1);
  S.placedN++;S.moves++;S.lastReject=false;
  afterMoves();
  dragClear();
  if(S.dead){renderAll();return}
  if(s1Done()&&S.stage===1){
   S.stage=2;S.s1At=S.moves;
   fieldHint('МАТРИЦЫ '+S.gen.lv.n+' ИЗ '+S.gen.lv.n+' — РЕГУЛИРОВКА ПРЕССА ОТКРЫТА',true);
  }else{
   fieldHint(SHNAME[m.shape]+' В СВОЁ ГНЕЗДО',true);
  }
  renderAll();
 }else{
  dragClear();
  fieldHint('ВНАХЛЁСТ НЕЛЬЗЯ — МАТРИЦА ВСТАЁТ ТОЛЬКО В СВОЙ СИЛУЭТ');
  renderAll();
 }
}
function dragClear(){
 if(S.drag&&S.drag.el&&S.drag.el.parentNode)S.drag.el.parentNode.removeChild(S.drag.el);
 S.drag=null;
}
function tapWheel(){
 if(S.dead||S.won||S.stage!==2||S.jam)return;
 var K=S.riskas[S.riskaIdx];
 S.wheel++;S.moves++;afterMoves();
 if(S.dead){renderAll();return}
 if(S.wheel>=K){
  if(S.riskaIdx<S.riskas.length-1){
   S.jam=true;
   flashBanner('ПРЕСС ЗАЯЛ • форма зажата<small>вызов ПРЕСС-'+(S.riskaIdx+2)+' — это 1 ход · после вызова маховик с нуля</small>');
   fieldHint('СТРЕЛКА НА РИСКЕ '+K+' — НО ПРЕСС ЗАЯЛ',false);
  }else{
   S.riskaIdx++;S.jam=false;
   S.stage=3;S.s2At=S.moves;
   fieldHint('СТРЕЛКА НА РИСКЕ '+K+' — МОЖНО ПУСКАТЬ',true);
  }
 }
 renderAll();
}
function callPress(){
 if(S.dead||S.won||!S.jam)return;
 S.jam=false;S.wheel=0;S.riskaIdx++;
 S.moves++;afterMoves();
 if(!S.dead)flashBanner('ВЫЗОВ ПРИНЯТ — ПРЕСС-'+(S.riskaIdx+1)+'<small>маховик с нуля, риска — деление '+S.riskas[S.riskaIdx]+'</small>');
 renderAll();
}
function pusk(){
 if(S.dead||S.stage!==3||S.won)return;
 S.won=true;S.stars=calcStars();
 renderAll();
 if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · ДЕНЬ · '+(S.mode==='mas'?'МАСТЕР':'ИНЖЕНЕР'));
}

/* ---------- глобальные слушатели (регистрируются в mount — см. ниже) ---------- */
function bindDoc(){
 on(document,'pointermove',guard(function(e){if(S.drag)moveDrag(e)}));
 on(document,'pointerup',guard(function(e){if(S.drag)upDrag(e)}));
 on(document,'pointercancel',guard(function(){dragClear()}));
}

/* ---------- подгон ---------- */
function fit(){
 var f=$('ssfit'),wrap=$('ssfitwrap');
 var vp=document.getElementById('viewport');
 if(!f||!wrap||!vp)return;
 var w=1312,h=f.offsetHeight||760;
 var s=(window.VI_mobFit?VI_mobFit(vp,w,h):Math.min((vp.clientWidth-4)/w,(vp.clientHeight-4)/h,1.12));
 if(!isFinite(s)||s<=0.05)s=1;
 S.scale=s;
 f.style.transform='scale('+s+')';
 wrap.style.width=(w*s)+'px';
 wrap.style.height=(h*s)+'px';
 wrap.style.marginTop=Math.max(0,(vp.clientHeight-h*s)/2-4)+'px';
 var zc=$('sszoom');if(zc)zc.textContent=Math.round(s*100)+'%';
}

/* ---------- тест-хуки ---------- */
function burntTestRemove(){
 var i=-1;
 for(var k=0;k<S.burnt.length;k++)if(!S.burnt[k].removed){i=k;break}
 if(i<0)return {ok:false};
 S.burnt[i].removed=true;S.burntLeft--;S.moves++;afterMoves();
 if(s1Done()&&S.stage===1){S.stage=2;S.s1At=S.moves}
 renderAll();
 return {ok:true,moves:S.moves};
}
var __t={
 version:'5.0.13 · день (мастер Д1-Д4 / инженер ДИ1-ДИ4) · тап-матрицы, подсветка, говорящий маховик',
 level:function(idx,variant,mode){
  loadLevel(mode||(S.mode||'mas'),idx,variant||0);
  return true;
 },
 state:function(){
  return {mode:S.mode,lv:S.lv.id,shift:S.lv.shift,stage:S.stage,moves:S.moves,min:S.min,limit:S.limit,
   dead:S.dead,won:S.won,stars:S.stars,placed:S.placedN,need:S.gen.lv.n,burntLeft:S.burntLeft,
   wheel:S.wheel,riskaIdx:S.riskaIdx,riskas:S.riskas,jam:S.jam,shelf:S.shelf.length,
   extras:S.shelf.filter(function(m){return m.extra}).length,
   shelfShapes:S.shelf.map(function(m){return {shape:m.shape,extra:m.extra}}),
   slotShapes:S.slots.map(function(s){return {shape:s.shape,placed:s.placed}})};
 },
 genDebug:function(mode,idx,variant){
  var g=genLevel(mode,idx,variant||0);
  return {ok:true,id:g.lv.id,shift:g.lv.shift,min:g.min,limit:g.limit,slots:g.slots.length,
   order:g.slots.map(function(s){return s.shape}).join(''),
   shelf:g.shelf.map(function(m){return m.shape+(m.extra?'*':'')}).join(''),
   burnt:g.burnt.map(function(b){return b.x}).join(','),
   extras:g.shelf.filter(function(m){return m.extra}).length,burntN:g.burnt.length,
   riskas:g.riskas,calls:g.lv.calls||0};
 },
 placeMat:function(si){ /* честный путь постановки (как upDrag) */
  var m=S.shelf[si];if(!m)return {ok:false,reason:'нет матрицы'};
  if(m.extra)return {ok:false,reason:'лишняя'};
  var free=-1;
  S.slots.forEach(function(sl,i){if(!sl.placed&&sl.shape===m.shape&&free<0)free=i});
  if(free<0)return {ok:false,reason:'нет гнезда'};
  S.slots[free].placed=true;S.shelf.splice(si,1);
  S.placedN++;S.moves++;S.lastReject=false;afterMoves();
  if(s1Done()&&S.stage===1){S.stage=2;S.s1At=S.moves}
  renderAll();
  return {ok:true,slot:free};
 },
 rejectExtra:function(si){
  var m=S.shelf[si];
  if(!m||!m.extra)return {ok:false};
  S.moves++;S.lost++;afterMoves();S.lastReject=true;renderAll();
  return {ok:true,moves:S.moves,dead:S.dead,lost:S.lost};
 },
 removeBurnt:function(){return burntTestRemove()},
 tapWheel:function(){var w=S.wheel;tapWheel();return {ok:true,wheel:S.wheel,moves:S.moves}},
 callPress:function(){callPress();return {ok:!S.jam,riskaIdx:S.riskaIdx,moves:S.moves}},
 pusk:function(){pusk();return S.won},
 dragging:function(){return !!(S.drag)},
 pos:function(what,i){
  var root=$('ssfit');if(!root)return null;
  function ctr(elx){
   if(!elx)return null;
   var r=elx.getBoundingClientRect();
   return {x:r.left+r.width/2,y:r.top+r.height/2};
  }
  if(what==='mat'){var mats=root.querySelectorAll('.mat');return ctr(mats[i||0])}
  if(what==='slot'){var sls=root.querySelectorAll('.slot');return ctr(sls[i||0])}
  if(what==='wheel')return ctr(root.querySelector('#sswheel'));
  if(what==='burnt'){var cs=root.querySelectorAll('.cookie.burnt');return ctr(cs[i||0])}
  if(what==='pusk')return ctr(root.querySelector('#sspusk'));
  if(what==='call')return ctr(root.querySelector('#sscall'));
  if(what==='sbros')return ctr($('sssbros'));
  return null;
 },
 moves:function(){return S.moves}
};

/* ---------- монтирование ---------- */
function mount(el,opt){
 MOUNTED=true;
 var mode=(opt.n<=11)?'mas':'eng';
 if(window.SS_ENSURE_CSS)window.SS_ENSURE_CSS();
 bindDoc();
 el.innerHTML=skeleton(mode);
 loadLevel(mode,opt.li,opt.variant);
}
function unmount(){
 MOUNTED=false;
 BIND.forEach(function(b){try{b[0].removeEventListener(b[1],b[2])}catch(e){}});
 BIND=[];
 Object.keys(T).forEach(function(k){if(T[k]){clearTimeout(T[k]);T[k]=null}});
 if(S.hintT){clearTimeout(S.hintT);S.hintT=null}
 if(S.alT){clearTimeout(S.alT);S.alT=null}
 dragClear();
}
return {mount:mount,unmount:unmount,fit:fit,__t:__t};
})();
window.SS_DAY=SS_DAY;

/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — 5.0.13 · SS_NIGHT — ЦЕХ №1 СЛАДКИЙ ШТАМП, НОЧЬ (смены 8–15)
   Перенос одобренных скринов v2 (н1/н2/н3) в сборку один в один
   (хром — ночная смена игры: тёмная рама, чертёжный лист, штамп НОЧНОЙ ЧЕРТЁЖ):
   МАСТЕР 8–11 (листы Н1..Н4):
     ПЕЧЬ — СЛОМАННЫЙ МАНОМЕТР (четыре прибора, один врёт: стрелка упала — тапни;
       вентиль добавит жар: тап = +15°, до риски Т° 180, недокрут печь не примет)
     -> ПАРОВЫЕ ЗАСЛОНКИ (три ползунка — порядок из листа; неверная ручка
        встанет на место — без списания, у мастера лишних нет)
     -> ПУСК (ночная линия: лента, печенье, пар). Лимит = минимум + 4.
   ИНЖЕНЕР 12–15 (листы НИ1..НИ4):
     + ЛИШНЯЯ ручка (не из листа — тап списывает ход),
     + СИРЕНА — срыв дозатора: после ПУСК сирена срывает ручку — верни на место,
       срыв бесплатный; после пересборки ПУСК-2; на последней смене двойной
       вызов -> ПУСК-3. Лимит = минимум + 2.
   Раскладка детерминирована (смена + эпоха сброса). СБРОС — та же смена.
   ============================================================ */
var SS_NIGHT=(function(){

function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
function $(id){return document.getElementById(id)}
function el(tag,cls,css){var e=document.createElement(tag);if(cls)e.className=cls;if(css)e.setAttribute('style',css);return e}
function txt(tag,cls,html,css){var e=el(tag,cls,css);e.innerHTML=html;return e}

/* ---------- листы ---------- */
var LV_N=[
 {id:'Н1',shift:8, broken:0, T0:120, steps:4, order:[31,33,32], extras:0, calls:0},
 {id:'Н2',shift:9, broken:1, T0:105, steps:5, order:[32,31,33], extras:0, calls:0},
 {id:'Н3',shift:10,broken:2, T0:120, steps:6, order:[33,31,32], extras:0, calls:0},
 {id:'Н4',shift:11,broken:3, T0:135, steps:3, order:[31,32,33], extras:0, calls:0},
 {id:'НИ1',shift:12,broken:0,T0:120, steps:4, order:[31,33,32], extras:1, calls:1},
 {id:'НИ2',shift:13,broken:1,T0:105, steps:5, order:[32,31,33], extras:1, calls:1},
 {id:'НИ3',shift:14,broken:2,T0:120, steps:5, order:[33,31,32], extras:1, calls:1},
 {id:'НИ4',shift:15,broken:3,T0:120, steps:4, order:[32,33,31], extras:1, calls:2}
];
var ZAPAS_M=4,ZAPAS_I=2;

/* ---------- состояние ---------- */
var S={mode:'mas',idx:0,variant:0,stage:1,moves:0,dead:false,won:false,stars:0,flashKeep:false,
 min:0,limit:0,anomalyDone:false,heat:0,gates:[],order:[],opens:0,
 puskN:0,waveN:0,knocked:-1,ovenAt:0,scale:1,lv:null,gen:null,drag:null};
var MOUNTED=false,BIND=[];
var T={};
function on(t,type,fn){t.addEventListener(type,fn);BIND.push([t,type,fn])}
function guard(fn){return function(){if(!MOUNTED)return;return fn.apply(null,arguments)}}

function genLevel(mode,idx,variant){
 var lv=LV_N[(mode==='mas')?idx:idx+4];
 var rng=FEcore.rng(4211+idx*191+variant*997+(mode==='eng'?77:0));
 var g={lv:lv,gates:[]};
 var lefts=(mode==='mas')?[70,180,290]:[44,150,256,362];
 var nums=(mode==='mas')?[31,32,33]:[31,32,33,34];
 var hdBase=[16,100,64];
 for(var i=0;i<nums.length;i++){
  var extra=(mode==='eng'&&i>=3&&i<3+lv.extras);
  /* раскладка от эпохи сброса: ручки и позиции слегка гуляют, правила те же */
  g.gates.push({num:nums[i],left:lefts[i]+ri(rng,0,8),hd:hdBase[ri(rng,0,2)],extra:extra,open:false,knocked:false});
 }
 g.min=1+lv.steps+3;
 g.limit=g.min+((mode==='mas')?ZAPAS_M:ZAPAS_I);
 g.order=lv.order.slice();
 return g;
}

function loadLevel(mode,idx,variant){
 var gen=genLevel(mode,idx,variant);
 S.mode=mode;S.idx=idx;S.variant=variant;S.gen=gen;S.lv=gen.lv;
 S.stage=1;S.moves=0;S.dead=false;S.won=false;S.stars=0;S.flashKeep=false;
 S.anomalyDone=false;S.heat=gen.lv.T0;S.gates=gen.gates;S.order=gen.order;
 S.opens=0;S.puskN=0;S.waveN=0;S.knocked=-1;S.ovenAt=0;S.min=gen.min;S.limit=gen.limit;
 renderAll();
}

function afterMoves(){if(S.moves>S.limit&&!S.won)S.dead=true}
function calcStars(){if(S.moves<=S.min)return 3;if(S.moves<=S.min+2)return 2;return 1}
function nextNum(){ /* какая ручка сейчас по порядку листа */
 for(var i=0;i<S.order.length;i++){
  var g=gateByNum(S.order[i]);
  if(g&&!g.open&&!g.knocked)return S.order[i];
 }
 return -1;
}
function gateByNum(n){for(var i=0;i<S.gates.length;i++)if(S.gates[i].num===n)return S.gates[i];return null}
function openCount(){var k=0;S.gates.forEach(function(g){if(g.open&&!g.knocked)k++});return k}

function fieldHint(msg,ok){
 var f=document.querySelector('#hroot .card.active .ssfield, #hroot .ssfield');
 if(!f||!MOUNTED)return;
 var h=f.querySelector('.fhint');
 if(!h){h=el('div','fhint');f.appendChild(h)}
 h.textContent=msg;
 h.className='fhint'+(ok?' ok':'');
 h.style.display='block';
 if(S.hintT)clearTimeout(S.hintT);
 S.hintT=setTimeout(guard(function(){h.style.display='none'}),2100);
}
function flashBanner(html){
 var b=$('ssal');
 if(!b||!MOUNTED)return;
 b.innerHTML=html;b.style.display='block';
 S.flashKeep=true;
 if(S.alT)clearTimeout(S.alT);
 S.alT=setTimeout(guard(function(){
  S.flashKeep=false;
  var ab=$('ssal');
  if(ab&&!S.dead&&!waveOn())ab.style.display='none';
 }),3000);
}

/* ============================================================
   СКЕЛЕТ (ночь: чертёжный лист, как в эталоне)
   ============================================================ */
function skeleton(){
 return ('<div class="ssfitwrap" id="ssfitwrap"><div class="ssfit" id="ssfit">'+
'<div class="screen">'+
 '<div class="sheetwrap">'+
  '<div class="loop"><i class="ar a1"></i><i class="ar a2"></i></div>'+
  '<div class="sheet">'+
   '<div class="shead">'+
    '<div><b>ЦЕХ ПРЯНИЧНЫЙ • <em id="sswhich">НОЧЬ • МАСТЕР</em> • <span id="ssshift">СМЕНА 8</span></b><span id="sssub"></span></div>'+
    '<div class="zoom" id="sszoom">100% • ПОДГОН</div>'+
   '</div>'+
   '<div class="sbody" id="ssbody"></div>'+
   '<div class="shelf" id="ssshelf"></div>'+
   '<div class="stamp" id="ssstamp">НОЧНОЙ ЧЕРТЁЖ • ФЕ-01 • СМЕНА 8</div>'+
  '</div>'+
 '</div>'+
 '<div class="sbrosrow"><button class="sbros amber" id="sssbros">СБРОС • ТА ЖЕ СМЕНА ЗАНОВО</button><div style="flex:1"></div><div class="statline" id="ssstat" style="padding:0"></div></div>'+
 '<div class="albanner" id="ssal" style="display:none"></div>'+
 '<div class="chips">'+
  '<div class="lchip" id="ssc0"></div>'+
  '<div class="lchip" id="ssc1"></div>'+
  '<div class="lchip" id="ssc2"></div>'+
  '<div class="lchip" id="ssc3"></div>'+
  '<div class="rchip" id="ssc4"></div>'+
 '</div>'+
'</div></div></div>');
}

/* ---------- приборы печи ---------- */
function gaugeSVG(i,broken,fixed){
 var ndl;
 if(broken&&!fixed)ndl='x1="28" y1="28" x2="14" y2="40"';
 else if(broken&&fixed)ndl='x1="28" y1="28" x2="38" y2="17"';
 else ndl=['x1="28" y1="28" x2="38" y2="17"','x1="28" y1="28" x2="20" y2="38"','x1="28" y1="28" x2="40" y2="36"','x1="28" y1="28" x2="36" y2="40"'][i%4];
 return '<svg width="56" height="56" viewBox="0 0 56 56">'
  +(broken&&!fixed?'<circle class="ring" cx="28" cy="28" r="26"/>':'')
  +'<circle class="face" cx="28" cy="28" r="23"/>'
  +'<line class="tick" x1="28" y1="7" x2="28" y2="13"/><line class="tick" x1="11" y1="17" x2="16" y2="20"/><line class="tick" x1="45" y1="17" x2="40" y2="20"/>'
  +'<line class="ndl" '+ndl+'/><circle class="capc" cx="28" cy="28" r="3.4"/></svg>';
}
function cardOven(){
 var lv=S.lv,mode=S.mode;
 var card=el('div','card big active');
 var tt=el('div','ctitle');
 tt.innerHTML='<span class="badge">1</span> <b>ПЕЧЬ — СЛОМАННЫЙ МАНОМЕТР</b>';
 card.appendChild(tt);
 card.appendChild(txt('div','csub',S.anomalyDone
  ?'аномалия найдена · вентиль: тап — плюс 15°, доведи жар до риски Т° 180'
  :'четыре прибора, один врёт: сломанный МИГАЕТ КРАСНЫМ — тапни его · потом вентиль до Т° 180'));
 var frow=el('div','frow');
 var f=el('div','field ssfield','width:408px;height:340px');
 f.id='ssfield';
 f.appendChild(txt('div','gtag',null,'left:306px;top:16px')).textContent='ЦЕЛЬ Т° 180';
 f.appendChild(el('div','oven','left:12px;top:50px;width:280px;height:252px'))
  .appendChild(el('div','win','left:32px;top:126px;width:238px;height:112px'));
 f.appendChild(el('div','steam','left:60px;top:132px;width:40px;height:26px'));
 f.appendChild(el('div','steam','left:150px;top:118px;width:34px;height:22px'));
 f.appendChild(el('div','steam','left:240px;top:140px;width:28px;height:18px'));
 var labels=['Т° 175','Т° ---','P 2.4','Т° 168'];
 for(var i=0;i<4;i++){
  var brk=(i===lv.broken);
  var g=el('div','gauge'+(brk&&!S.anomalyDone?' dead':''),'left:'+(36+i*68)+'px;top:66px');
  g.innerHTML=gaugeSVG(i,brk,S.anomalyDone);
  if(brk&&!S.anomalyDone){
   g.style.cursor='pointer';g.title='МАНОМЕТР СЛОМАН — СТРЕЛКА УПАЛА: ТАПНИ МЕНЯ';
   g.addEventListener('pointerdown',guard(function(e){e.preventDefault();tapAnomaly()}));
  }
  f.appendChild(g);
  var lab=(brk&&!S.anomalyDone)?'ТАПНИ МЕНЯ':(brk?'ЗАМЕНЁН':labels[i]);
  f.appendChild(txt('div',brk&&S.anomalyDone?'gtag':'gtag'+(brk?' red':''),null,'left:'+(40+i*68)+'px;top:128px')).textContent=lab;
 }
 var ventHot=S.stage===1&&S.anomalyDone&&S.heat<180;
 var wheel=el('div','wheel'+(ventHot?' next':''),'left:302px;top:104px;width:94px;height:94px;cursor:pointer;border-radius:50%;'+(S.stage===1&&!S.anomalyDone?'opacity:.5;':''));
 wheel.innerHTML='<svg width="88" height="88" viewBox="0 0 84 84" style="margin:3px"><circle cx="42" cy="42" r="34" fill="#47506a" stroke="#232b3e" stroke-width="3"/><circle cx="42" cy="42" r="22" fill="none" stroke="#2a3348" stroke-width="6"/><line x1="42" y1="12" x2="42" y2="72" stroke="#2a3348" stroke-width="5"/><line x1="16" y1="27" x2="68" y2="57" stroke="#2a3348" stroke-width="5"/><line x1="16" y1="57" x2="68" y2="27" stroke="#2a3348" stroke-width="5"/><circle cx="42" cy="42" r="9" fill="#c9d2e2"/></svg>';
 wheel.id='ssvent';
 f.appendChild(wheel);
 f.appendChild(txt('div','whlab',null,'left:296px;top:206px')).textContent=ventHot?'ВЕНТИЛЬ — ТАП +15°':'ВЕНТИЛЬ ПЕЧИ';
 if(S.stage===1){
  var vlab=txt('div','gtag',null,'left:290px;top:230px');
  vlab.id='ssheat';
  vlab.textContent=S.anomalyDone?(S.heat>=180?'ЖАР ПОДАН — Т° 180 · ПАР ЖДЁТ ЗАСЛОНКИ':('ЖАР Т° '+S.heat+' → 180 — ТАПАЙ ВЕНТИЛЬ')):'СНАЧАЛА — СЛОМАННЫЙ ПРИБОР (мигает красным)';
  f.appendChild(vlab);
  var hb=el('div','heatbar','left:290px;top:282px;width:114px');
  hb.innerHTML='<i style="width:'+Math.round(Math.min(1,S.heat/180)*100)+'%"></i>';
  f.appendChild(hb);
 }
 var minis=el('div','minis');
 minis.innerHTML=
  '<div class="mini'+(S.anomalyDone?'':' redb')+'"><div class="mt">АНОМАЛИЯ</div><div class="ms">'+(S.anomalyDone?'прибор заменён — аномалия устранена':'один прибор врёт: стрелка упала на ноль — тапни его')+'</div></div>'
 +'<div class="mini"><div class="mt">ВЕНТИЛЬ — ЖАР</div><div class="ms">тап — плюс 15° · доведи жар до риски Т° 180 · недокрут печь не примет</div></div>'
 +'<div class="mini"><div class="mt">ХОДОВ '+S.moves+' · ЛИМИТ '+S.limit+'</div><div class="ms">минимум решателя '+S.min+' + запас '+(mode==='mas'?'мастера +4':'инженера +2')+'</div></div>';
 frow.appendChild(f);frow.appendChild(minis);
 card.appendChild(frow);
 return card;
}
function tapAnomaly(){
 if(S.dead||S.won||S.stage!==1||S.anomalyDone)return;
 S.anomalyDone=true;S.moves++;afterMoves();
 if(S.dead){renderAll();return}
 fieldHint('АНОМАЛИЯ НАЙДЕНА — ПРИБОР ЗАМЕНЁН',true);
 renderAll();
}
function tapVent(){
 if(S.dead||S.won||S.stage!==1)return;
 if(!S.anomalyDone){renderAll();fieldHint('СНАЧАЛА ТАПНИ СЛОМАННЫЙ МАНОМЕТР — он мигает красным',false);return}
 if(S.heat>=180){renderAll();fieldHint('ВЕНТИЛЬ НА РИСКЕ — ЖАР УЖЕ 180, ЖДИ ЗАСЛОНКИ',true);return}
 S.heat+=15;S.moves++;afterMoves();
 if(S.dead){renderAll();return}
 if(S.heat>=180){
  fieldHint('ПЕЧЬ — ЖАР ПОДАН (Т° 180)',true);
  T.oven=setTimeout(guard(function(){if(S.stage===1&&!S.dead){S.stage=2;S.ovenAt=S.moves;renderAll()}}),900);
 }else{
  fieldHint('ЖАР Т° '+S.heat+' — ДО ВЕДИ ДО 180',true);
 }
 renderAll();
}

/* ---------- заслонки ---------- */
function gateOrderTxt(){
 var t='';
 S.order.forEach(function(n,i){t+=(i>0?' → ':'')+n});
 return t;
}
function cardGates(){
 var mode=S.mode,lv=S.lv;
 var card=el('div','card big'+((S.stage===2||S.stage===4)?' active':''));
 var tt=el('div','ctitle');
 tt.innerHTML='<span class="badge" style="background:'+(S.stage===4?'#e34a3f':'#f5b301')+'">'+(S.stage===4?'4':'2')+'</span> <b>'+(S.stage===4?'АВАРИЙНЫЙ ВЫЗОВ':'ПАРОВЫЕ ЗАСЛОНКИ'+(mode==='eng'?' • ЛИШНИЕ':''))+'</b>';
 card.appendChild(tt);
 card.appendChild(txt('div','csub',S.stage===4
  ?(S.knocked>=0
    ?'сирена: дозатор сорвал ручку '+S.gates[S.knocked].num+' — верни на место, срыв бесплатный · дальше ПУСК-'+(S.puskN+1)
    :'ручка вернулась на место — жми ПУСК-'+(S.puskN+1))
  :(mode==='eng'?'четыре ручки — одна не из листа · лишнюю не трогай: ход спишется':'выводи ручки ровно в порядке листа — не в свой черёд встанет на место')));
 var frow=el('div','frow');
 var f=el('div','field ssfield','width:408px;height:340px');
 if(S.stage===2)f.id='ssfield';
 f.appendChild(txt('div','fhint ok','top:10px')).textContent='ПОРЯДОК ИЗ ЛИСТА: '+gateOrderTxt()+' — СВЕТИТСЯ СЛЕДУЮЩАЯ';
 f.appendChild(el('div','pipe','left:70px;top:74px;width:110px'));
 f.appendChild(el('div','pipe','left:180px;top:74px;width:110px'));
 f.appendChild(el('div','pipe','left:290px;top:74px;width:100px'));
 f.appendChild(el('div','steam','left:330px;top:54px;width:36px;height:22px'));
 var nxt=nextNum();
 S.gates.forEach(function(g,i){
  var cls='gate';
  if(g.open&&!g.knocked)cls+=' open';
  else if(g.knocked)cls+=' dead knock';
  else if(g.extra)cls+=' dead';
  else if(S.stage===2&&g.num===nxt)cls+=' now';
  else cls+=' idle2';
  var gd=el('div',cls,'left:'+g.left+'px;top:90px;height:156px;cursor:pointer');
  gd.innerHTML='<div class="rail"></div>'+(g.knocked?'':'<div class="hd" style="top:'+g.hd+'px"></div>');
  gd.id='ssgate'+i;
  gd.title='РУЧКА '+g.num+(g.extra?' — ЛИШНЯЯ, НЕ ИЗ ЛИСТА':(cls.indexOf(' now')>=0?' — СЕЙЧАС ЕЁ ЧЕРЁД':''));
  if(g.extra){
   var tg=el('div','mtag');tg.textContent='ЛИШНЯЯ';tg.style.top='-12px';gd.appendChild(tg);
  }
  if(!g.knocked)gd.addEventListener('pointerdown',guard(function(e){e.preventDefault();tapGate(i)}));
  f.appendChild(gd);
  var state=g.knocked?'ВЕРНИ МЕНЯ — ТАП':g.extra?'НЕ ИЗ ЛИСТА':g.open?'ОТКРЫТА':(g.num===nxt?'СЕЙЧАС №'+(S.order.indexOf(g.num)+1):'ЖДЁТ');
  var gl=txt('div','glab'+(g.knocked?' red':((!g.open&&!g.knocked&&!g.extra&&g.num===nxt)?' now':'')),null,'left:'+(g.left-4)+'px;top:254px');
  gl.textContent=g.num+' • '+state;
  f.appendChild(gl);
 });
 if(S.opens>0&&S.stage>=2)f.appendChild(txt('div','gtag',null,'left:96px;top:286px')).textContent='пар пошёл в печь';
 var minis=el('div','minis');
 if(S.stage===4){
  minis.innerHTML=
   (S.knocked>=0
    ?'<div class="mini"><div class="mt">СИРЕНА — СРЫВ</div><div class="ms">дозатор сорвал ручку '+S.gates[S.knocked].num+' • верни на место — срыв не списывает ходы</div></div>'
    :'<div class="mini"><div class="mt">СИРЕНА</div><div class="ms">ручка вернулась — срыв отработан бесплатно</div></div>')
  +'<div class="mini redb"><div class="mt">ЛИШНЯЯ РУЧКА</div><div class="ms">не из листа — не трогай: лишний ход списывается</div></div>'
  +'<div class="mini"><div class="mt">ПУСК-'+(S.puskN+1)+'</div><div class="ms">после пересборки пуск дублируется — смена сдаётся пуском</div></div>'
  +'<span class="lmoves">ХОДОВ '+S.moves+' • ЛИМИТ '+S.limit+'</span>';
 }else{
  minis.innerHTML=
   '<div class="mini"><div class="mt">ПОРЯДОК ИЗ ЛИСТА</div><div class="ms">выводи ручки ровно в порядке '+gateOrderTxt()+' — не в свой черёд не встанет</div></div>'
  +(mode==='eng'?'<div class="mini redb"><div class="mt">ЛИШНЯЯ РУЧКА '+S.gates.filter(function(g){return g.extra}).map(function(g){return g.num}).join(' и ')+'</div><div class="ms">не из листа — не трогай: лишний ход списывается</div></div>'
   :'<div class="mini"><div class="mt">ПАР</div><div class="ms">верная ручка — пар пошёл в печь · неверная — ручка вернётся на место</div></div>')
  +'<div class="mini"><div class="mt">ХОДОВ '+S.moves+' · ЛИМИТ '+S.limit+'</div><div class="ms">минимум решателя '+S.min+' + запас '+(mode==='mas'?'мастера +4':'инженера +2')+'</div></div>'
  +'<span class="lmoves">ХОДОВ '+S.moves+' · ЛИМИТ '+S.limit+'</span>';
 }
 frow.appendChild(f);frow.appendChild(minis);
 card.appendChild(frow);
 return card;
}
function tapGate(i){
 if(S.dead||S.won||S.stage!==2)return;
 var g=S.gates[i];
 if(!g)return;
 if(g.extra){
  S.moves++;afterMoves();
  if(S.dead){renderAll();return}
  if(window.FEcore)FEcore.sfx('err');
  flashBanner('ЛИШНЯЯ РУЧКА '+g.num+' — ХОД СПИСАН<small>ручка не из листа — не трогай её</small>');
  renderAll();
  return;
 }
 if(g.knocked){renderAll();fieldHint('РУЧКА СОРВАНА СИРЕНОЙ — ЭТО СТАДИЯ ВЫЗОВА');return}
 if(g.open){renderAll();fieldHint('РУЧКА '+g.num+' УЖЕ ОТКРЫТА',true);return}
 var nxt=nextNum();
 if(g.num!==nxt){
  renderAll();
  fieldHint('НЕ В СВОЙ ЧЕРЁД — СВЕТИТСЯ РУЧКА '+nxt+' · '+g.num+' ВЕРНУЛАСЬ НА МЕСТО');
  return;
 }
 g.open=true;S.opens++;S.moves++;afterMoves();
 if(S.dead){renderAll();return}
 if(openCount()>=3){
  fieldHint('ВСЕ ТРИ РУЧКИ — ПО ПОРЯДКУ ЛИСТА',true);
  T.gates=setTimeout(guard(function(){if(S.stage===2&&!S.dead){S.stage=3;renderAll()}}),800);
 }else{
  fieldHint('РУЧКА '+g.num+' ОТКРЫТА — ПАР ПОШЁЛ',true);
 }
 renderAll();
}

/* ---------- пуск / сирена ---------- */
function cardPusk(){
 var mode=S.mode;
 var active=S.stage===3||S.stage===4;
 var card=el('div','card'+(active?' active':' muted'));
 var tt=el('div','ctitle');
 if(S.won)tt.innerHTML='<span class="badge" style="background:#2fae62">3</span> <b>ПУСК-'+S.puskN+' — СМЕНА СДАНА</b>';
 else if(S.stage===4)tt.innerHTML='<span class="badge" style="background:#2fae62">3</span> <b>ЦЕПЬ ВСТАЛА — ЖМИ ПУСК-'+(S.puskN+1)+'</b>';
 else tt.innerHTML='<span class="badge">3</span> <b>ПУСК</b>';
 card.appendChild(tt);
 card.appendChild(txt('div','csub',S.won?'вызов отработан — смена сдана, после ПУСК-'+S.puskN+' — утро':
  S.stage===4?'ночная линия ждёт: ручка вернулась — жми ПУСК-'+(S.puskN+1):
  'ночная линия: лента, печенье, пар'));
 var conv=el('div','conv'+((active&&openCount()>=3)||S.won?' hot':''));
 if(S.won||active){
  for(var i=0;i<3;i++)conv.appendChild(el('div','cookie','left:'+(18+i*38)+'px;top:6px;width:18px;height:18px;background:'+(i%2?'#9be09b':'#e8b23a')+';border:2px solid #a97f2a'));
 }
 card.appendChild(conv);
 if(S.won){
  card.appendChild(txt('div','okbanner','СМЕНА СДАНА — '+S.stars+' ЗВЕЗДЫ · ходов: '+S.moves+' · минимум решателя: '+S.min));
  var st='';for(var s2=0;s2<3;s2++)st+=s2<S.stars?'★':'☆';
  card.appendChild(txt('div','ssstars',st));
  var pb=el('div','','text-align:center;margin-top:6px');
  pb.innerHTML='<button class="pusk on">ПУСК-'+S.puskN+' ДАН</button>';
  card.appendChild(pb);
  card.appendChild(txt('div','after','ЛИНИЯ ГЛАЗИРОВКИ РАБОТАЕТ · УТРО БЛИЗКО'));
 }else if(S.stage===4){
  var btn=!waveOn();
  var pb2=el('div','','text-align:center;margin-top:8px');
  pb2.innerHTML='<button class="pusk'+(btn?' on':'')+'" id="sspusk" '+(btn?'':'disabled style="opacity:.5;cursor:default"')+'>'+(btn?'ПУСК-'+(S.puskN+1):'ВЕРНИ РУЧКУ')+'</button>';
  card.appendChild(pb2);
  card.appendChild(txt('div','after','двойной вызов — смена сдаётся после пусков'));
 }else if(S.stage===3){
  var pb3=el('div','','text-align:center;margin-top:8px');
  pb3.innerHTML='<button class="pusk on ready" id="sspusk">ПУСК</button>';
  card.appendChild(pb3);
  card.appendChild(txt('div','after',mode==='eng'?'у инженера после пуска бывает вызов — слушай цех':'жми пуск — линия глазировки заработает'));
 }else{
  var pb4=el('div','','text-align:center');
  pb4.innerHTML='<button class="pusk">ПУСК</button>';
  card.appendChild(pb4);
  card.appendChild(txt('div','after','включится после заслонок'));
  card.appendChild(el('div','lock')).appendChild(txt('span',null,'ЖДЁТ ЗАСЛОНКИ'));
  var bx4=pb4.querySelector('button');
  if(bx4)bx4.addEventListener('pointerdown',guard(function(ev){if(ev&&ev.preventDefault)ev.preventDefault();
   fieldHint('ПУСК ОТКРОЕТСЯ ПОСЛЕ ЗАСЛОНКИ — выводи ручки по порядку: '+gateOrderTxt(),false);
  }));
 }
 return card;
}
function waveOn(){return S.stage===4&&S.knocked>=0}
function tapPusk(){
 if(S.dead||S.won)return;
 if(S.stage===3){
  S.puskN=1;
  if(S.gen.lv.calls>0){
   startWave();
  }else{
   S.won=true;S.stars=calcStars();
   if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · НОЧЬ · МАСТЕР');
  }
  renderAll();
 }else if(S.stage===4&&!waveOn()){
  if(S.puskN<S.gen.lv.calls){
   S.puskN++;
   startWave();
  }else{
   S.won=true;S.stars=calcStars();
   if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · НОЧЬ · ИНЖЕНЕР');
  }
  renderAll();
 }
}
function startWave(){
 S.stage=4;S.waveN++;
 var rng=FEcore.rng(911+S.idx*57+S.variant*13+S.waveN*7);
 var openIdx=[];
 S.gates.forEach(function(g,i){if(g.open&&!g.knocked&&!g.extra)openIdx.push(i)});
 if(!openIdx.length)openIdx=[0];
 var pick=openIdx[ri(rng,0,openIdx.length-1)];
 S.gates[pick].knocked=true;S.gates[pick].open=false;S.knocked=pick;
 if(window.FEcore)FEcore.sfx('err');
 flashBanner('СИРЕНА — ДОЗАТОР СОРВАЛ РУЧКУ '+S.gates[pick].num+'<small>верни ручку на место — срыв бесплатный</small>');
}
function tapKnocked(){
 if(!waveOn()||S.dead||S.won)return;
 var g=S.gates[S.knocked];
 if(!g)return;
 g.knocked=false;g.open=true;S.knocked=-1;
 fieldHint('РУЧКА '+g.num+' НА МЕСТЕ — ЖМИ ПУСК-'+(S.puskN+1),true);
 renderAll();
}

/* ---------- карусель (rcol) ---------- */
function rcol(){
 var mode=S.mode,lv=S.lv;
 var col=el('div','rcol');
 var dc=el('div','card');
 var dial=el('div','dial');
 var stageN=(S.stage===4)?3:S.stage;
 var lt=el('i','lamp lt'+(stageN>=1?' on':''));
 var lr=el('i','lamp lr'+(stageN>=2?' on':''));
 var ll=el('i','lamp ll'+(stageN>=3&&!S.won?' on':''));
 dial.appendChild(lt);dial.appendChild(lr);dial.appendChild(ll);
 if(mode==='eng'){
  var lb=el('i','lamp lb'+(S.stage===4?' al on':''));
  dial.appendChild(lb);
 }
 var t1=el('span','dl t'+(stageN>=1?' on':''));t1.textContent='ПЕЧЬ';dial.appendChild(t1);
 var t2=el('span','dl r'+(stageN>=2?' on':''));t2.textContent='ЗАСЛОНКИ';dial.appendChild(t2);
 var t3=el('span','dl l'+(stageN>=3?' on':''));t3.textContent='ПУСК';dial.appendChild(t3);
 if(mode==='eng'){var t4=el('span','dl b'+(S.stage===4?'':''));t4.textContent='СИРЕНА';dial.appendChild(t4)}
 var dcen=el('div','dcenter');dcen.innerHTML='<svg width="38" height="38" viewBox="0 0 52 52"><circle cx="26" cy="26" r="21" fill="#e8b23a" stroke="#a97f2a" stroke-width="3"/><circle cx="18" cy="20" r="2.2" fill="#6e4f16" opacity=".75"/><circle cx="32" cy="30" r="2.2" fill="#6e4f16" opacity=".75"/></svg>';
 dial.appendChild(dcen);
 var nd=el('i','needle','transform:rotate('+(stageN===1?0:stageN===2?120:-90)+'deg)');
 dial.appendChild(nd);
 dial.appendChild(txt('div','dcap','КАРУСЕЛЬ СМЕНЫ'));
 dc.appendChild(dial);
 dc.appendChild(txt('div','dstat',S.stage===1?'стадия 1 — печь на панели':S.stage===2?'стадия 2 — заслонки на трубопроводе':S.stage===4?'четвёртая лампа — сирена дозатора':'круг замкнулся — все стадии сданы'));
 col.appendChild(dc);
 /* печь (карточка 1) */
 if(S.stage===1){
  var cm=el('div','card muted');
  cm.innerHTML='<div class="ctitle"><span class="badge" style="background:#a99f83">2</span> <b>ПАРОВЫЕ ЗАСЛОНКИ</b></div><div class="csub">три ползунка — порядок из листа: '+gateOrderTxt()+'</div>';
  var w=el('div','','position:relative;height:60px;margin:2px 8px');
  for(var gi=0;gi<3;gi++)w.appendChild(el('div','gate','left:'+(14+gi*52)+'px;top:2px;width:24px;height:56px')).innerHTML='<div class="rail"></div><div class="hd" style="top:34px"></div>';
  cm.appendChild(w);
  cm.appendChild(el('div','lock')).appendChild(txt('span',null,'СНАЧАЛА — СТАДИЯ 1'));
  col.appendChild(cm);
  var cp=el('div','card muted');
  cp.innerHTML='<div class="ctitle"><span class="badge" style="background:#a99f83">3</span> <b>ПУСК</b></div><div class="csub">ночная линия: лента, печенье, пар</div><div class="conv" style="margin:2px 8px 8px"></div><div class="lock"><span>ЖДЁТ ЗАСЛОНКИ</span></div>';
  col.appendChild(cp);
 }else{
  var cd=el('div','card doneb');
  cd.style.position='relative';
  cd.innerHTML='<div class="donechip">СДАНО</div><div class="ctitle"><span class="badge" style="background:#2fae62">1</span> <b>ПЕЧЬ — СЛОМАННЫЙ МАНОМЕТР</b></div><div class="csub">аномалия найдена · жар подан вентилем до Т° 180</div>';
  cd.appendChild(txt('div','okbanner','ПЕЧЬ — ЖАР ПОДАН'));
  col.appendChild(cd);
  if(S.stage===2){
   col.appendChild(el('div','card muted')).innerHTML='<div class="ctitle"><span class="badge" style="background:#a99f83">3</span> <b>ПУСК</b></div><div class="csub">ночная линия: лента, печенье, пар</div><div class="conv" style="margin:2px 8px 8px"></div><span class="pusk" style="margin:0 8px 8px">ПУСК</span><div class="after">включится после заслонок</div><div class="lock"><span>ЖДЁТ ЗАСЛОНКИ</span></div>';
  }else{
   col.appendChild(cardPusk());
  }
 }
 return col;
}

/* ---------- полка ---------- */
function renderShelf(){
 var sh=$('ssshelf');
 if(!sh)return;
 sh.innerHTML='';
 sh.appendChild(txt('div','sdone','СДАННЫЕ<br>СТАДИИ'));
 if(S.stage===1){
  sh.appendChild(txt('div','schip',S.anomalyDone?'ПЕЧЬ — ЖАР '+S.heat+'/180':'ПЕЧЬ — АНОМАЛИЯ 0/1'));
  var w=el('div','','display:flex;gap:8px;align-items:center');
  for(var gi=0;gi<3;gi++)w.appendChild(el('div','gate','position:relative;width:26px;height:22px')).innerHTML='<div class="hd" style="top:1px"></div>';
  sh.appendChild(w);
  sh.appendChild(txt('div','shint','полка · ручки заслонок — выведи в порядке листа<br>вентиль добавит жар до риски Т° 180'));
 }else if(S.stage===2){
  var nxt=nextNum();
  S.gates.forEach(function(g){
   if(g.extra)return;
   var st=g.open?'ОТКРЫТА':(g.num===nxt?'СЕЙЧАС':'ЖДЁТ');
   sh.appendChild(txt('div','schip'+(g.open?' ok':(g.num===nxt?' now':'')),g.num+' — '+st));
  });
  sh.appendChild(txt('div','shint','полка · ручки — выводи по порядку листа<br>'+(S.mode==='eng'?'лишняя ручка не из листа — не трогай':'лишних нет — на смене мастера всё по карте')));
 }else{
  S.gates.forEach(function(g){
   if(g.extra)return;
   var st=g.knocked?'СОРВАНА: ВЕРНИ':g.open?'ОК':'ЖДЁТ';
   sh.appendChild(txt('div','schip'+(g.knocked?' bad':(g.open?' ok':'')),g.num+' — '+st));
  });
  S.gates.forEach(function(g){
   if(g.extra)sh.appendChild(txt('div','schip bad',g.num+' — ЛИШНЯЯ'));
  });
  sh.appendChild(txt('div','shint','полка · сорванные ручки верни на место — бесплатно<br>лишние ручки не трогай • сирена придёт после пуска'));
 }
}

/* ---------- рендер ---------- */
function subText(){
 if(S.stage===1){
  if(!S.anomalyDone)return 'СМЕНА '+S.lv.shift+' · печь спит — сломанный манометр МИГАЕТ КРАСНЫМ: тапни его, потом вентиль до Т° 180';
  if(S.heat<180)return 'прибор заменён — ТАПАЙ ВЕНТИЛЬ: тап = плюс 15°, доведи жар до риски Т° 180';
  return 'жар подан — пар ждёт заслонок';
 }
 if(S.stage===2)return 'жар подан — СВЕТИТСЯ СЛЕДУЮЩАЯ РУЧКА: выводи ровно в порядке листа '+gateOrderTxt();
 if(S.stage===4)return 'сирена • срыв дозатора — верни ручку на место, срыв бесплатный · ПУСК-'+(S.puskN+1);
 if(S.won)return 'вызов отработан — смена сдана, после ПУСК-'+S.puskN+' — утро';
 return 'пуск дан — линия глазировки работает';
}
function renderAll(){
 if(!MOUNTED)return;
 var mode=S.mode,lv=S.lv;
 $('sswhich').textContent='НОЧЬ • '+(mode==='mas'?'МАСТЕР':'ИНЖЕНЕР');
 $('ssshift').textContent='СМЕНА '+lv.shift;
 $('sssub').textContent=subText();
 $('ssstat').textContent=mode==='mas'
  ?'НОЧЬ • МАСТЕР • ПЕЧЬ → ЗАСЛОНКИ → ПУСК • РЕШАТЕЛЬ СЧИТАЕТ ЛИМИТ'
  :'НОЧЬ • ИНЖЕНЕР • ПЕЧЬ → ЗАСЛОНКИ → ПУСК-2 • РЕШАТЕЛЬ СЧИТАЕТ ЛИМИТ';
 var sb=$('ssbody');sb.innerHTML='';
 if(S.stage===1)sb.appendChild(cardOven());
 else sb.appendChild(cardGates());
 sb.appendChild(rcol());
 renderShelf();
 var st=$('ssstamp');
 if(S.won){st.className='stamp win';st.textContent='СМЕНА СДАНА • ФЕ-01 • НОЧЬ'}
 else{st.className='stamp';st.textContent='НОЧНОЙ ЧЕРТЁЖ • ФЕ-01 • СМЕНА '+lv.shift}
 $('ssc0').textContent='Маршрут: печь '+(S.anomalyDone?'1/1':'0/1')+' · заслонки '+openCount()+'/3'+(S.waveN>0?' · волна '+S.waveN+'/'+S.gen.lv.calls:'');
 $('ssc1').textContent=(mode==='mas'?'МАСТЕР':'ИНЖЕНЕР')+' • ночь '+lv.shift+'/15';
 $('ssc2').textContent='Ходы: '+S.moves+' • лимит '+S.limit;
 $('ssc2').className='lchip'+(S.dead?' red':'');
 $('ssc3').textContent=mode==='mas'
  ?(S.stage===1?'Сломанный манометр мигает — тапни • вентиль до Т° 180':'Светится следующая ручка — порядок '+gateOrderTxt())
  :(S.stage===4?'Срыв бесплатный • лишняя ручка списывает ход':'Сирена придёт после пуска • лишние ручки не трогай');
 $('ssc4').textContent='НОЧНАЯ СМЕНА • ЛИНИЯ ГЛАЗИРОВКИ • ЛИСТ '+lv.id+' • 1:1';
 var ab=$('ssal');
 if(ab){
  if(S.dead){
   ab.style.display='block';
   ab.innerHTML='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>ходов: '+S.moves+' · лимит: '+S.limit+' · жми «СБРОС» внизу — раскладка решаемая</small>';
  }else if(!waveOn()&&!S.flashKeep){
   ab.style.display='none';
  }
 }
 var pk=$('sspusk');
 if(pk)pk.addEventListener('click',guard(function(e){e&&e.preventDefault();tapPusk()}));
 var sb2=$('sssbros');
 if(sb2&&!sb2._bound){sb2._bound=true;sb2.addEventListener('click',guard(function(){loadLevel(S.mode,S.idx,S.variant)}))}
 /* вентиль слушается всегда на стадии 1 */
 var vent=$('ssvent');
 if(vent)vent.addEventListener('pointerdown',guard(function(e){e.preventDefault();tapVent()}));
 /* сорванная ручка: тап по полю ручки (гейт без hd) */
 if(waveOn()){
  var gd=$('ssgate'+S.knocked);
  if(gd)gd.addEventListener('pointerdown',guard(function(e){e.preventDefault();tapKnocked()}));
 }
 fit();
}

/* ---------- подгон ---------- */
function fit(){
 var f=$('ssfit'),wrap=$('ssfitwrap');
 var vp=document.getElementById('viewport');
 if(!f||!wrap||!vp)return;
 var w=1312,h=f.offsetHeight||760;
 var s=(window.VI_mobFit?VI_mobFit(vp,w,h):Math.min((vp.clientWidth-4)/w,(vp.clientHeight-4)/h,1.12));
 if(!isFinite(s)||s<=0.05)s=1;
 S.scale=s;
 f.style.transform='scale('+s+')';
 wrap.style.width=(w*s)+'px';
 wrap.style.height=(h*s)+'px';
 wrap.style.marginTop=Math.max(0,(vp.clientHeight-h*s)/2-4)+'px';
 var zc=$('sszoom');if(zc)zc.textContent=Math.round(s*100)+'% • ПОДГОН';
}

/* ---------- тест-хуки ---------- */
var __t={
 version:'5.0.13 · ночь (мастер Н1-Н4 / инженер НИ1-НИ4) · мигающий прибор, говорящий вентиль, светящаяся ручка',
 level:function(idx,variant,mode){
  loadLevel(mode||(S.mode||'mas'),idx,variant||0);
  return true;
 },
 state:function(){
  return {mode:S.mode,lv:S.lv.id,shift:S.lv.shift,stage:S.stage,moves:S.moves,min:S.min,limit:S.limit,
   dead:S.dead,won:S.won,stars:S.stars,anomaly:S.anomalyDone,heat:S.heat,steps:S.lv.steps,
   opens:openCount(),order:S.order,extras:S.gates.filter(function(g){return g.extra}).length,
   broken:S.lv.broken,calls:S.gen.lv.calls,puskN:S.puskN,waveN:S.waveN,knocked:S.knocked,
   gates:S.gates.map(function(g){return {num:g.num,extra:g.extra,open:g.open,knocked:g.knocked}})};
 },
 genDebug:function(mode,idx,variant){
  var g=genLevel(mode,idx,variant||0);
  return {ok:true,id:g.lv.id,shift:g.lv.shift,min:g.min,limit:g.limit,order:g.order,
   gates:g.gates.map(function(x){return x.num+(x.extra?'*':'')+':'+x.hd}).join(''),
   extras:g.gates.filter(function(x){return x.extra}).length,calls:g.lv.calls,steps:g.lv.steps};
 },
 tapAnomaly:function(){tapAnomaly();return S.anomalyDone},
 ventLeft:function(){return Math.max(0,(180-S.heat)/15)},
 tapVent:function(){var h=S.heat;tapVent();return {ok:true,heat:S.heat,moves:S.moves}},
 tapGate:function(i){var o=S.opens;tapGate(i);return {ok:S.opens>o,opens:S.opens,moves:S.moves}},
 tapExtra:function(i){
  var g=S.gates[i];
  if(!g||!g.extra)return {ok:false};
  var m=S.moves;tapGate(i);
  return {ok:true,penalty:S.moves-m,dead:S.dead};
 },
 tapWrong:function(i){
  var g=S.gates[i];
  if(!g||g.extra||g.open)return {ok:false};
  var m=S.moves;var o=S.opens;tapGate(i);
  return {ok:true,penalty:S.moves-m,opensDelta:S.opens-o};
 },
 pusk:function(){tapPusk();return {won:S.won,stage:S.stage,puskN:S.puskN}},
 restore:function(){if(waveOn()){tapKnocked();return true}return false},
 dragging:function(){return !!(S.drag)},
 pusk2:function(){if(S.stage===4){tapPusk();return {won:S.won,puskN:S.puskN}}return null},
 pos:function(what,i){
  var root=$('ssfit');if(!root)return null;
  function ctr(elx){
   if(!elx)return null;
   var r=elx.getBoundingClientRect();
   return {x:r.left+r.width/2,y:r.top+r.height/2};
  }
  if(what==='gauge'){var gs=root.querySelectorAll('.gauge');return ctr(gs[i||0])}
  if(what==='vent')return ctr(root.querySelector('#ssvent'));
  if(what==='gate'){var gds=root.querySelectorAll('#ssbody .gate');return ctr(gds[i||0])}
  if(what==='pusk')return ctr(root.querySelector('#sspusk'));
  if(what==='sbros')return ctr($('sssbros'));
  return null;
 },
 moves:function(){return S.moves}
};

/* ---------- монтирование ---------- */
function mount(el,opt){
 MOUNTED=true;
 var mode=(opt.n<=11)?'mas':'eng';
 if(window.SS_ENSURE_CSS)window.SS_ENSURE_CSS();
 el.innerHTML=skeleton();
 loadLevel(mode,opt.li,opt.variant);
}
function unmount(){
 MOUNTED=false;
 BIND.forEach(function(b){try{b[0].removeEventListener(b[1],b[2])}catch(e){}});
 BIND=[];
 Object.keys(T).forEach(function(k){if(T[k]){clearTimeout(T[k]);T[k]=null}});
 if(S.hintT){clearTimeout(S.hintT);S.hintT=null}
 if(S.alT){clearTimeout(S.alT);S.alT=null}
}
return {mount:mount,unmount:unmount,fit:fit,__t:__t};
})();
window.SS_NIGHT=SS_NIGHT;


/* ============================================================
   P3 — ПИЛОТНЫЕ МЕХАНИКИ f3/f4/f5 ВЫНЕСЕНЫ В fe_pilots.js (5.0.17):
     PV9    · Вольтаж-9     · «ПАМЯТЬ ЩИТКА»    — смены 8-14, 7 уровней
     PMILK  · Молочный Двор · «РАЗВОДКА ТРУБ»   — смены 8-14, 7 уровней
     PSTEEL · Стальград     · «КОТЁЛ · ДАВЛЕНИЕ»— смены 8-14, 7 уровней
   Диспетчер HR.enter подключает их по cfg.pilot (factories.js).
   ============================================================ */
