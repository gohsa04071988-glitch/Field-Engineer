/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0.5 · app.js
   Экраны, сохранения (vi_prog5), разряды и инструменты,
   МЕНЮ ЗАВОДОВ → КАРТА СМЕН (пояса 7+7+7, звёзды, замки),
   ночной режим строго по коду СОМОВА, ночной прогресс ОТДЕЛЬНЫЙ,
   сюжет только ночью, дело мастера, награды и переходы смен.
   ============================================================ */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.app=14;/*страж версии*/

window.onerror=function(m){window.__err=String(m)};

var state={scr:'main',night:false,mfk:'f1',
 p:{f1:1,f2:1,f3:1,f4:1,f5:1},
 pn:{f1:1,f2:1,f3:1,f4:1,f5:1},
 st:{f1:[],f2:[],f3:[],f4:[],f5:[]},
 stn:{f1:[],f2:[],f3:[],f4:[],f5:[]},
 razr:1,
 tools:{mag:false,key:false,dopusk:false}};

/* ---------- сохранение ---------- */
var SKEY='vi_prog5';
function save(){try{localStorage.setItem(SKEY,JSON.stringify({p:state.p,pn:state.pn,st:state.st,stn:state.stn,razr:state.razr,tools:state.tools}))}catch(e){}}
function load(){
 try{
  var s=JSON.parse(localStorage.getItem(SKEY));
  if(s&&s.p){
   Object.keys(state.p).forEach(function(k){
    if(typeof s.p[k]==='number'&&s.p[k]>=1&&s.p[k]<=22)state.p[k]=s.p[k];
    if(typeof s.pn[k]==='number'&&s.pn[k]>=1&&s.pn[k]<=22)state.pn[k]=s.pn[k];
    state.st[k]=normStars(s.st&&s.st[k]);state.stn[k]=normStars(s.stn&&s.stn[k]);
   });
   state.razr=s.razr||1;
   if(s.tools)Object.keys(state.tools).forEach(function(k){state.tools[k]=!!s.tools[k]});
  }
 }catch(e){}
}
function normStars(a){
 var out=[];if(!a||!a.length)return out;
 for(var i=0;i<21&&i<a.length;i++){var v=+a[i];out.push(v>=1&&v<=3?v:0)}
 return out;
}

/* ---------- гейты: строго по сюжету ---------- */
function gateOf(fk){
 if(fk==='f1')return null;
 if(fk==='f2')return state.razr>=2?null:'ТРЕБУЕТСЯ РАЗРЯД 2';
 if(fk==='f3')return (state.razr>=3&&state.tools.key)?null:'НУЖНЫ РАЗРЯД 3 И ФАЗОВЫЙ КЛЮЧ';
 return state.tools.dopusk?null:'НУЖЕН ДОПУСК · ЗАВЕРШИ ВОЛЬТАЖ-9';
}
var LOCK_SVG='<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8 10 V7 a4 4 0 0 1 8 0 v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';

/* ---------- меню заводов ---------- */
function buildMenu(){
 var ml=document.getElementById('menulist');ml.innerHTML='';
 Object.keys(FACT).forEach(function(k,i){
  var f=FACT[k],gate=gateOf(k),lvl=state.p[k],done=lvl>=22;
  var cur=Math.min(lvl,21);
  var pct=done?100:Math.round((cur-1)/21*100);
  var d=document.createElement('div');d.className='mcard'+(gate?' lock':'');d.dataset.f=k;
  d.innerHTML='<div class="dot" style="background:'+f.dot+'55;border:2.5px solid '+f.dot+'">'+mIcon(k)+'</div>'+
  '<div style="flex:1;min-width:0"><b>'+f.name+'</b><span>'+
  (gate?'Цех №'+(i+1)+' • закрыт':'Цех №'+(i+1)+' • <i class="tn '+tierOf(cur).cls+'">'+(done?'СДАН':tierOf(cur).name)+'</i> • смена '+cur+'/21')+'</span>'+
  (gate?'<div class="lockchip">'+LOCK_SVG+gate+'</div>'
       :'<div class="bar"><i style="width:'+pct+'%;background:'+f.dot+'"></i></div>')+'</div>';
  ml.appendChild(d);
 });
 /* отметки «получено» — считаем от сумки инженера (fe_awards_v1) */
 var aw={tools:{},badges:{}};
 try{
  var raw=JSON.parse(localStorage.getItem('fe_awards_v1')||'null');
  if(raw){aw.tools=raw.tools||{};aw.badges=raw.badges||{}}
 }catch(e){}
 var cntA=function(o){var c=0;['f1','f2','f3','f4','f5'].forEach(function(k){if(o[k])c++});return c};
 var setM=function(id,n){var el=document.getElementById(id);if(!el||el.hasAttribute('data-fe-dummy'))return};
 setM('tmNov',cntA(aw.tools));setM('tmMas',cntA(aw.badges));setM('tmEng',0);
}

/* ---------- КАРТА СМЕН: 3 пояса · звёзды · замки ---------- */
function starsStr(v){
 v=v||0;var s='';
 for(var i=0;i<3;i++)s+=i<v?'★':'☆';
 return s;
}
function mapProgress(fk){
 return state.night?state.pn[fk]:state.p[fk];
}
function starArr(fk){
 return state.night?(state.stn[fk]||[]):(state.st[fk]||[]);
}
function buildMap(){
 var fk=state.mfk,f=FACT[fk];
 var cur=Math.min(mapProgress(fk),21),done=mapProgress(fk)>=22;
 document.getElementById('mapTitle').textContent=f.name+' · КАРТА СМЕН';
 document.getElementById('mapSub').textContent=state.night
  ?'ночная смена · свой прогресс, отдельный от дня'
  :'21 смена · 3 пояса · звёзды за каждую смену';
 var ml=document.getElementById('maplist');ml.innerHTML='';
 TIERS.forEach(function(t,ti){
  if(ti>0){var lk=document.createElement('div');lk.className='beltlink';ml.appendChild(lk)}
  var row=document.createElement('div');row.className='belt';
  var names={nov:'bNov',mas:'bMas',eng:'bEng'};
  var bh='<div class="beltname '+names[t.cls]+'"><b>'+t.name+'</b><span>СМЕНЫ '+t.a+'–'+t.b+'</span></div>';
  var stars=starArr(fk),nd='';
  for(var n=t.a;n<=t.b;n++){
   var cls,inner,star='';
   if(done||n<cur){cls='done';star='<div class="nstars">'+starsStr(stars[n-1]||0)+'</div>';inner=String(n)}
   else if(n===cur&&!done){cls='cur';star='<div class="nstars">&mdash;</div>';inner=String(n)+'<div class="curb">СЕЙЧАС</div>'}
   else{cls='lock';star='<div class="nstars">&mdash;</div>';inner=String(n)+'<div class="nlock">'+LOCK_SVG+'</div>'}
   nd+='<div class="node '+cls+'"><button class="ncirc" data-n="'+n+'">'+inner+'</button>'+star+'</div>';
  }
  row.innerHTML=bh+'<div class="nodes">'+nd+'</div>';
  ml.appendChild(row);
 });
 var ms=document.getElementById('mapstart');
 ms.textContent=done?'ВСЕ СМЕНЫ СДАНЫ · ПОВТОР СМЕНУ 21':'НАЧАТЬ СМЕНУ '+cur+'/21';
 ms.style.display=done&&cur<1?'none':'inline-block';
 var note=document.getElementById('mapNote');
 note.innerHTML=state.night
  ?'Ночные звёзды — свои, дневные не трогаем: <b>день '+Math.min(state.p[state.mfk],21)+'/21 · ночь '+cur+'/21</b><br>Вход в ночь — по кодовому слову на лицевой · выход из ночи — <b>на лицевую</b>'
  :'Звёзды: <b>3</b> — сдал без лишних тапов · <b>2</b> — почти · <b>1</b> — сдал. Пояса: <b>7+7+7</b> · смена 7 → прибор · смена 14 → значок мастера · смена 21 → разряд';
}

/* ---------- вкладки ---------- */
function buildTabs(){
 var tabsEl=document.getElementById('tabs');
 Object.keys(FACT).forEach(function(k){
  var b=document.createElement('button');b.className='tab';b.dataset.f=k;b.textContent=FACT[k].name;
  tabsEl.appendChild(b);
 });
}

/* ---------- экраны ---------- */
function applyNight(){document.body.classList.toggle('night',state.night);updateStory()}
function syncHash(){var s='#'+state.scr;if(location.hash!==s)history.replaceState(null,'',s)}
function parseHash(){
 var h=location.hash.replace(/^#/,''),scr=h.split('?')[0]||'main';
 if(scr!=='main'&&scr!=='menu'&&scr!=='map'&&scr!=='intro'&&!FACT[scr])scr='main';
 if(FACT[scr]){state.mfk=scr;scr='map'}
 if(scr==='map'&&gateOf(state.mfk))state.mfk='f1';
 state.scr=scr;
}
function renderAll(){
 var tabs=document.querySelectorAll('.tab');
 for(var i=0;i<tabs.length;i++){
  tabs[i].classList.toggle('act',tabs[i].dataset.f===state.mfk&&FACT[state.scr]);
  tabs[i].classList.toggle('lock',!!gateOf(tabs[i].dataset.f));
 }
 document.body.classList.toggle('inws',!!FACT[state.scr]);
 document.body.classList.toggle('cover',state.scr==='main');
 document.body.classList.toggle('shownav',state.scr==='menu'||state.scr==='map');
 document.getElementById('scr-main').classList.toggle('on',state.scr==='main');
 document.getElementById('scr-intro').classList.toggle('on',state.scr==='intro');
 document.getElementById('scr-menu').classList.toggle('on',state.scr==='menu');
 document.getElementById('scr-map').classList.toggle('on',state.scr==='map');
 document.getElementById('winchip').textContent='МАРШРУТ СОБРАН';
 applyNight();
 buildMenu();
 if(state.scr==='map')buildMap();
 if(FACT[state.scr])renderFactory(state.scr,buildLevel(state.scr,Math.min(mapProgress(state.scr),21)));
 applyView();
}
function openFactory(fk,el){
 var g=gateOf(fk);
 if(g){
  if(el){el.classList.remove('deny');void el.offsetWidth;el.classList.add('deny');
   setTimeout(function(){el.classList.remove('deny')},380)}
  return;
 }
 state.mfk=fk;state.scr='map';syncHash();renderAll();
}
/* старт смены: с карты — по кнопке или по узлу */
function startShift(fk,n){
 n=Math.max(1,Math.min(21,n|0));
 state.scr=fk;syncHash();renderAll();
}
/* прямые адреса: #master открывает дело мастера */
function handleHashExtras(){
 if(location.hash==='#master'){mfShow()}
 else{document.getElementById('mfOver').style.display='none'}
}

/* ---------- код доступа: строго по слову ---------- */
function tryCode(){
 var inp=document.getElementById('codeInput');
 var v=inp.value.trim().toUpperCase();
 if(v==='СОМОВА'||v==='SOMOVA'){
  state.night=true;applyNight();
  var c=document.getElementById('accessChip');c.classList.add('on');
  setTimeout(function(){c.classList.remove('on')},2800);
 }else{
  var r=document.querySelector('#scr-main .codeRow');
  r.classList.remove('shake');void r.offsetWidth;r.classList.add('shake');
 }
}

/* ---------- сюжет ночи: плашка в цеху (только ночью) ---------- */
function updateStory(){
 var el=document.getElementById('storyP');
 var f=FACT[state.scr];
 if(f&&f.story&&state.night){
  el.innerHTML='<div class="sf">'+faceSVG(f.story.who)+'</div><div><div class="sw">'+f.story.name+'</div><div class="st">'+f.story.text+'</div></div>';
  el.style.display='flex';
 }else el.style.display='none';
}

/* ---------- дело мастера ---------- */
var mfIdx=0,mfBig=false;
function mfShow(){
 mfIdx=0;mfBig=false;
 document.getElementById('mfOver').style.display='flex';
 mfPaint();
}
function mfPaint(){
 var c=MF[mfIdx],last=(mfIdx===MF.length-1),ov=document.getElementById('mfOver');
 ov.innerHTML='<div class="mfCard'+(mfBig?' big':'')+'">'+
 '<button class="mfClose" id="mfClose">✕</button>'+
 '<div class="mfArt">'+mfArtSVG(c.art)+'</div>'+
 '<div class="mfLabel">'+c.label+'</div>'+
 '<div class="mfTitle">'+c.title+'</div>'+
 c.lines.map(function(l){return '<div class="mfLine">'+l+'</div>'}).join('')+
 '<div class="mfNav"><button class="aBtn'+(mfBig?' on':'')+'" id="mfA">А+</button><button class="mfBtn" id="mfGo">'+(last?'ЗАКРЫТЬ ДЕЛО':'ДАЛЕЕ')+'</button></div>'+
 '</div>';
 document.getElementById('mfGo').onclick=function(){mfIdx++;if(mfIdx>=MF.length){ov.style.display='none'}else mfPaint()};
 document.getElementById('mfClose').onclick=function(){ov.style.display='none'};
 document.getElementById('mfA').onclick=function(){mfBig=!mfBig;mfPaint()};
}

/* ---------- награды, звёзды и переходы смен ---------- */
var REW={f1:'СМЕНА 21 СДАНА • РАЗРЯД 2 • МАГНИТНЫЙ ЗАХВАТ',
         f2:'СМЕНА 21 СДАНА • РАЗРЯД 3 • ФАЗОВЫЙ КЛЮЧ',
         f3:'СМЕНА 21 СДАНА • ДОПУСК • НОВАЯ ПРОМЗОНА',
         f4:'СМЕНА 21 СДАНА • ПРОМЗОНА РАБОТАЕТ',
         f5:'СМЕНА 21 СДАНА • ПРОМЗОНА РАБОТАЕТ'};
/* звёзды за смену: пишет engine на победе (день и ночь хранятся отдельно) */
window.FEsaveStars=function(stars){
 var fk=CUR.fk;if(!fk||!CUR.cfg)return;
 var n=CUR.cfg.n,arr=state.night?state.stn:state.st;
 if(!arr[fk])arr[fk]=[];
 if(stars>(arr[fk][n-1]||0))arr[fk][n-1]=stars;
 save();
};
function onWin(){
 var fk=state.scr,n=CUR.cfg.n;
 if(state.night){
  /* ночной прогресс — свой, отдельный: без разрядов, инструментов и сумки */
  if(state.pn[fk]<n+1)state.pn[fk]=Math.min(22,n+1);
  if(n>=21)document.getElementById('winchip').textContent='СМЕНА 21 СДАНА • НОЧЬ • СВОЙ ПРОГРЕСС';
  save();
  if(n<21)setTimeout(function(){
   if(state.scr===fk&&CUR.cfg&&CUR.cfg.n===n){
    renderFactory(fk,buildLevel(fk,n+1));applyView();
   }
  },1600);
  return;
 }
 if(n>=21){
  if(state.p[fk]<22)state.p[fk]=22;
  if(fk==='f1')state.tools.mag=true;
  if(fk==='f2')state.tools.key=true;
  if(fk==='f3')state.tools.dopusk=true;
  if(fk==='f1'&&state.razr<2)state.razr=2;
  if(fk==='f2'&&state.razr<3)state.razr=3;
  document.getElementById('winchip').textContent=REW[fk];
  save();buildMenu();
 }else{
  if(state.p[fk]===n)state.p[fk]=n+1;
  save();
  setTimeout(function(){
   if(state.scr===fk&&CUR.cfg&&CUR.cfg.n===n){
    renderFactory(fk,buildLevel(fk,n+1));applyView();
   }
  },1600);
 }
}

/* ---------- клики навигации ---------- */
document.addEventListener('click',function(e){
 if(e.target.closest('#homebtn')){state.scr='main';syncHash();renderAll();return}
 if(e.target.closest('#menubtn')||e.target.closest('#tomenubtn')){state.scr='menu';syncHash();renderAll();return}
 if(e.target.closest('#tomainbtn')){state.scr='main';syncHash();renderAll();return}
 if(e.target.closest('#playbtn')){state.scr='intro';syncHash();renderAll();return}
 var mc=e.target.closest('.mcard');
 if(mc){openFactory(mc.dataset.f,mc);return}
 var tab=e.target.closest('.tab');
 if(tab){openFactory(tab.dataset.f,tab);return}
 if(e.target.closest('#medal')||e.target.closest('#mLabel')){mfShow();return}
 if(e.target.closest('#okbtn')){tryCode();return}
 var nd=e.target.closest('.ncirc');
 if(nd&&state.scr==='map'){
  var n=+nd.dataset.n;
  var cur=Math.min(mapProgress(state.mfk),21),done=mapProgress(state.mfk)>=22;
  if(!done&&n>cur){nd.classList.remove('deny');void nd.offsetWidth;nd.classList.add('deny');return}
  startShift(state.mfk,done?21:n);return;
 }
 if(e.target.closest('#mapstart')){
  var cur2=Math.min(mapProgress(state.mfk),21),done2=mapProgress(state.mfk)>=22;
  startShift(state.mfk,done2?21:cur2);return;
 }
});
document.addEventListener('keydown',function(e){
 if(e.key==='Enter'&&document.getElementById('scr-main').classList.contains('on'))tryCode();
});

/* ---------- старт ---------- */
window.FEonWin=onWin;
document.getElementById('logo-hdr').innerHTML=emblem4();
document.getElementById('emblem-main').innerHTML=emblem4();
document.getElementById('logo-menu').innerHTML=emblem4();
document.getElementById('medal').innerHTML=faceSVG('petrovich');
document.getElementById('introArt').innerHTML=introSVG();
/* лица собеседников в «Знакомстве» (смена 0) */
document.getElementById('face1').innerHTML=faceSVG('petrovich');
document.getElementById('face2').innerHTML=faceSVG('self');
document.getElementById('face3').innerHTML=faceSVG('petrovich');
buildTabs();
load();
buildMenu();
parseHash();renderAll();handleHashExtras();
window.addEventListener('hashchange',function(){parseHash();renderAll();handleHashExtras()});
