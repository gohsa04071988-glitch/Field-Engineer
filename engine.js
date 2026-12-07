/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0.4 · engine.js
   Движок цеха: маршрут-змейка, детали, тап — деталь сразу на место,
   стыки, провода, зум (кнопки/колесо/щипок/двойной тап), победа, звёзды.
   НОВОЕ (5.0.4):
   — ПЕРЕТАСКИВАНИЯ ЦЕХА БОЛЬШЕ НЕТ: единственный способ двигать вид — зум
     (кнопки +/−, колесо, щипок двумя пальцами, двойной тап — сброс зума).
   — ЗВЁЗДЫ за смену: 3 — сдано без лишних тапов, 2 — не более 3 лишних, 1 — сдано.
     Число звёзд уходит в app.js через window.FEsaveStars(stars).
   ============================================================ */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.engine=14;/*страж версии*/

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
 '<span>'+tierOf(CUR.cfg.n).name+' · смена '+CUR.cfg.n+'/21</span>'+
 '<span>Ходы: '+CUR.moves+'</span>'+
 '<span class="tip">'+tipTxt+'</span>';
 var stage=document.getElementById('stage');
 var live=okJ===CUR.joints.length&&okT===CUR.tiles.length;
 stage.classList.toggle('live',live);
 var w=document.getElementById('winchip');
 if(live&&!CUR.won){
  CUR.won=true;
  w.classList.add('on');
  setTimeout(function(){w.classList.remove('on')},2200);
  /* ЗВЁЗДЫ: лишние тапы = сделано − нужно минимум */
  var extra=Math.max(0,(+CUR.moves)-CUR.need);
  var stars=extra<=0?3:(extra<=3?2:1);
  if(window.FEsaveStars)try{FEsaveStars(stars)}catch(e){}
  if(window.FEonWin)FEonWin();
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
    hintMark();return; /* не по ходу — встряска и лампочка на нужной */
   }
  }
 }
 var cur=norm(+t.dataset.cur),target=norm(+t.dataset.target);
 if(cur===target){t.classList.add('deny');setTimeout(function(){t.classList.remove('deny')},340);return}
 t.dataset.cur=String(target);
 t.querySelector('.tile-inner').style.transform='rotate('+target+'deg)';
 t.classList.remove('wrong','hl');t.classList.add('snapok');
 setTimeout(function(){t.classList.remove('snapok')},700);
 CUR.moves=String((+CUR.moves)+1);
 hintMark();
 updateHud();refreshArrows();
}
/* ржавая деталь — убрать в ящик одним тапом */
function removeRusty(t){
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
 if(e.target.closest&&e.target.closest('.screen'))return; /* экраны (меню/лицевая) листаются сами */
 e.preventDefault();
 var r=vp.getBoundingClientRect();
 zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*0.0012));
},{passive:false});
/* ЦЕХ БЕЗ ПЕРЕТАСКИВАНИЯ (решение 5.0.4): одиночный палец/мышь вид НЕ двигают.
   Остались: зум кнопками +/−, колесо, щипок ДВУМЯ пальцами, двойной тап — сброс. */
var ptrs=new Map(),lastDist=0,lastMid=null;
vp.addEventListener('pointerdown',function(e){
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
