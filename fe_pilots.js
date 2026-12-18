/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0.18 · fe_pilots.js (v2)
   P3 — УНИКАЛЬНЫЕ МЕХАНИКИ МАСТЕР-ПОЯСА ТРЁХ ЗАВОДОВ (день 8–14).
   Вынесены из engine.js (монолит → отдельный модуль). Смена 8 —
   ровно та же, что в 5.0.13–5.0.16 (сид и параметры не тронуты),
   смены 9–14 — рост сложности по лестнице li = n-8 (0..6):

   PV9   · Вольтаж-9     · «ПАМЯТЬ ЩИТКА»     — порядок предохранителей
       5+li позиций (5..11), показ всё быстрее (720→450 мс).
   PMILK · Молочный Двор · «РАЗВОДКА ТРУБ»    — тап = поворот трубы
       сетка 4×4 → 5×5 (li≥3) → 6×6 (li=6), минимум считает решатель,
       лимит = минимум решателя + 4 — всегда решаемо.
   PSTEEL· Стальград     · «КОТЁЛ · ДАВЛЕНИЕ» — штурвал +0.8, ПУСК
       в зелёном окне: окно уже (±0.5→±0.2), пар травит чаще
       (1.7с→0.98с), порог перегруза ниже (8.5→7.9).

   Общий лист-чертёж, СБРОС — та же смена, звёзды 3/2/1
   (3★ = минимум, 2★ = минимум+2, 1★ — сдал). Лимит = минимум + 4.
   ГПСЧ — общий FEcore.rng (была локальная копия).
   НОВОЕ (5.0.18): каркас листа (pSkel/pFit/pAfter/pWin) ПЕРЕНЕСЁН
   в fe_core.js — единая вёрстка для дневных пилотов и ночных
   механик fe_nights.js (копия каркаса в этом файле удалена).
   ============================================================ */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.pilots=2;/*страж версии*/

window.P_CSS="#hroot.pv9,#hroot.pmilk,#hroot.psteel{--pg:#eef3fb;--ink:#24344e;--acc:#1f5fd0;--acc2:#f5c518;--paper:#fdf6ea;--bd:#9db4d6}\n"+
"#hroot.pmilk{--pg:#f0f6fb;--ink:#3d4a60;--acc:#4a7fb5;--acc2:#e08fb3;--paper:#fdf6ea;--bd:#a9c2dc}\n"+
"#hroot.psteel{--pg:#e8eaee;--ink:#2c3644;--acc:#e2691d;--acc2:#ff8c3a;--paper:#f2f0ec;--bd:#9aa8ba}\n"+
'#hroot.pv9 *,#hroot.pmilk *,#hroot.psteel *,#hroot.pv9,#hroot.pmilk,#hroot.psteel{margin:0;padding:0;box-sizing:border-box;font-family:"DejaVu Sans","Segoe UI",Roboto,Arial,sans-serif}\n'+
"#hroot.pv9 .pfitwrap,#hroot.pmilk .pfitwrap,#hroot.psteel .pfitwrap{position:relative;margin:0 auto}\n"+
"#hroot.pv9 .pfit,#hroot.pmilk .pfit,#hroot.psteel .pfit{width:1312px;transform-origin:0 0}\n"+
"#hroot.pv9 .pscreen,#hroot.pmilk .pscreen,#hroot.psteel .pscreen{width:1280px;margin:0 auto;padding:6px 0 10px;position:relative;background:var(--pg);min-height:660px;border-radius:16px;box-shadow:0 20px 50px rgba(30,45,80,.18)}\n"+
"#hroot.pv9 .ptop,#hroot.pmilk .ptop,#hroot.psteel .ptop{display:flex;align-items:center;gap:12px;padding:12px 22px 4px}\n"+
'#hroot.pv9 .ptop b,#hroot.pmilk .ptop b,#hroot.psteel .ptop b{color:var(--ink);font-size:16px;letter-spacing:.5px}\n'+
'#hroot.pv9 .psub,#hroot.pmilk .psub,#hroot.psteel .psub{color:#5b6b85;font-size:12.5px;display:block}\n'+
"#hroot.pv9 .ppills,#hroot.pmilk .ppills,#hroot.psteel .ppills{margin-left:auto;display:flex;gap:8px}\n"+
'#hroot.pv9 .ppill,#hroot.pmilk .ppill,#hroot.psteel .ppill{background:#fffdf6;border:1.5px solid var(--bd);color:var(--ink);border-radius:999px;padding:4px 12px;font-size:12.5px;font-weight:bold}\n'+
'#hroot.pv9 .ppill.warn,#hroot.pmilk .ppill.warn,#hroot.psteel .ppill.warn{border-color:#e25822;color:#c2410c}\n'+
"#hroot.pv9 .psheet,#hroot.pmilk .psheet,#hroot.psteel .psheet{position:relative;margin:6px 26px 8px;background:var(--paper);border:2px solid var(--bd);border-radius:12px;padding:14px 18px 12px;box-shadow:0 16px 40px rgba(40,60,100,.14);background-image:repeating-linear-gradient(0deg,rgba(120,150,200,.12) 0 1px,transparent 1px 9px),repeating-linear-gradient(90deg,rgba(120,150,200,.12) 0 1px,transparent 1px 9px)}\n"+
'#hroot.pv9 .psheetT,#hroot.pmilk .psheetT,#hroot.psteel .psheetT{color:var(--ink);font-size:15px;font-weight:800;letter-spacing:.4px;text-align:center}\n'+
'#hroot.pv9 .psheetS,#hroot.pmilk .psheetS,#hroot.psteel .psheetS{color:#6b7a95;font-size:12.5px;text-align:center;margin-top:3px}\n'+
"#hroot.pv9 .plegend,#hroot.pmilk .plegend,#hroot.psteel .plegend{display:flex;justify-content:center;gap:8px;margin:10px 0 2px;min-height:26px}\n"+
'.pdot{width:22px;height:22px;border-radius:50%;border:2px solid rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;color:#fff;font-size:12.5px;font-weight:800}\n'+
"#hroot.pv9 .pfield,#hroot.pmilk .pfield,#hroot.psteel .pfield{position:relative;margin:8px auto 4px}\n"+
"#hroot.pv9 .pfoot,#hroot.pmilk .pfoot,#hroot.psteel .pfoot{display:flex;align-items:center;gap:12px;padding:8px 26px 10px}\n"+
'.pbros{background:#2a2016;color:#f5ecd9;border:none;border-radius:10px;font-size:13px;font-weight:bold;padding:9px 16px;cursor:pointer;font-family:inherit}\n'+
'.phint{color:#6b7a95;font-size:12.5px}\n'+
"#hroot.pv9 .pal,#hroot.pmilk .pal,#hroot.psteel .pal{position:absolute;left:26px;right:26px;top:60px;z-index:6;background:#c2507a;color:#fff;border-radius:10px;padding:10px 14px;font-weight:bold;font-size:13.5px;text-align:center;box-shadow:0 10px 26px rgba(0,0,0,.3)}\n"+
'.pal small{display:block;font-weight:normal;font-size:12.5px;margin-top:3px}\n'+
'.pal.win{background:#2fae62}\n'+
'.pgrid9{display:grid;grid-template-columns:repeat(4,132px);gap:12px;justify-content:center;padding:8px 0 6px}\n'+
'.fu{width:132px;height:92px;border-radius:10px;background:#f2f4f8;border:2px solid #b9c4d8;position:relative;cursor:pointer;box-shadow:0 3px 0 rgba(30,40,60,.2)}\n'+
'.fu .flg{position:absolute;left:14px;top:12px;width:26px;height:44px;border-radius:6px;border:2px solid rgba(0,0,0,.3)}\n'+
'.fu.c0 .flg{background:#d0352c}.fu.c1 .flg{background:#2f6fd6}.fu.c2 .flg{background:#2ea44f}.fu.c3 .flg{background:#e2a600}\n'+
'.fu .fn{position:absolute;right:8px;bottom:6px;color:#5b6b85;font-size:12.5px;font-weight:bold}\n'+
'.fu.lit{box-shadow:0 0 0 4px rgba(245,197,24,.9),0 0 22px 8px rgba(245,197,24,.45);transform:translateY(-3px)}\n'+
'.fu.done{border-color:#2fae62;box-shadow:0 0 0 3px rgba(47,174,98,.4)}\n'+
'@keyframes pShake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}\n'+
'.pgrid4{display:grid;grid-template-columns:repeat(4,96px);gap:10px;justify-content:center;padding:8px 0 6px}\n'+
'.pgrid5{display:grid;grid-template-columns:repeat(5,96px);gap:10px;justify-content:center;padding:8px 0 6px}\n'+
'.pgrid6{display:grid;grid-template-columns:repeat(6,96px);gap:10px;justify-content:center;padding:8px 0 6px}\n'+
'.pp{width:96px;height:96px;border-radius:10px;background:#eef4fa;border:2px solid #b9d0e4;position:relative;cursor:pointer}\n'+
'.pp svg{position:absolute;left:0;top:0}\n'+
'.pp.blank{background:#e3e8ee;cursor:default;border-style:dashed}\n'+
'.pp.pathc{border-color:var(--acc)}\n'+
'.pp.ok{border-color:#2fae62;box-shadow:0 0 0 3px rgba(47,174,98,.35)}\n'+
'.pp i.rot{position:absolute;inset:0;transition:transform .18s ease}\n'+
'.psteelbox{display:flex;gap:30px;justify-content:center;align-items:flex-start;padding:10px 0 8px}\n'+
'.wheelbtn{width:120px;height:120px;border-radius:50%;background:radial-gradient(#e8edf4,#a9b6c8);border:4px solid #5a6b85;cursor:pointer;position:relative;box-shadow:0 6px 0 rgba(30,40,60,.3);font-family:inherit}\n'+
'.wheelbtn:active{transform:translateY(3px);box-shadow:0 3px 0 rgba(30,40,60,.3)}\n'+
'.wheelbtn:after{content:"";position:absolute;left:50%;top:50%;width:88px;height:14px;transform:translate(-50%,-50%);background:repeating-linear-gradient(90deg,#5a6b85 0 12px,#e8edf4 12px 24px);border-radius:6px}\n'+
'.wheelbtn:before{content:"";position:absolute;left:50%;top:50%;width:14px;height:88px;transform:translate(-50%,-50%);background:repeating-linear-gradient(0deg,#5a6b85 0 12px,#e8edf4 12px 24px);border-radius:6px}\n'+
'.wheelbtn span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2;color:#2c3644;font-size:12.5px;font-weight:800;letter-spacing:.5px}\n'+
'.ppusk{background:#8b93a5;color:#e5e9f0;border:none;border-radius:12px;font-size:14px;font-weight:800;padding:12px 30px;letter-spacing:1px;font-family:inherit}\n'+
'.ppusk.on{background:#2fae62;color:#fff;cursor:pointer;animation:pPulse 1.2s infinite}\n'+
'@keyframes pPulse{0%,100%{box-shadow:0 0 0 3px rgba(47,174,98,.5)}50%{box-shadow:0 0 0 8px rgba(47,174,98,.15)}}\n'+
'.pstamp{position:absolute;right:30px;bottom:12px;color:#8b93a5;border:2px solid #8b93a5;border-radius:6px;font-size:12.5px;padding:4px 10px;transform:rotate(-3deg);letter-spacing:.6px;background:rgba(255,253,246,.6)}\n';
window.P_ENSURE_CSS=function(){
 if(window.__pCssDone)return;
 window.__pCssDone=true;
 var s=document.createElement('style');s.id='pCss';s.textContent=window.P_CSS||'';
 document.head.appendChild(s);
};

/* ---------- общий каркас пилота ----------
   5.0.18: ЕДИНЫЙ каркас листа живёт в fe_core.js (FEcore.sheet /
   fitSheet / afterMoves / winSheet) — тот же, что у ночных механик
   fe_nights.js. Локальные имена сохранены — код механик не тронут. */
var pEl=FEcore.sheetEl,pSkel=FEcore.sheet,pFit=FEcore.fitSheet,pAfter=FEcore.afterMoves,pWin=FEcore.winSheet;

/* ============ PV9 · ВОЛЬТАЖ-9 · ПАМЯТЬ ЩИТКА ============ */
var PV9=(function(){
 var FU_COLORS=['#d0352c','#2f6fd6','#2ea44f','#e2a600'];
 var CLS=['c0','c1','c2','c3'];
 var S={phase:'',seq:[],pos:0,moves:0,min:5,limit:9,lost:0,dead:false,won:false,stars:0,idx:0,variant:0,n:8,showT:720,gapT:160};
 var MOUNTED=false,T={};
 /* лестница сложности 8–14 (li 0..6): смена 8 — как в 5.0.13–5.0.16 */
 function tune(li){
  li=Math.max(0,Math.min(6,li|0));
  return {len:5+li,show:720-li*45,gap:160-li*10};
 }
 function $(id){return document.getElementById(id)}
 function clearT(){Object.keys(T).forEach(function(k){if(T[k]){clearTimeout(T[k]);T[k]=null}})}
 function hint(msg,ok){var h=$('phint');if(h&&!h.hasAttribute('data-fe-dummy')){h.textContent=msg;h.style.color=ok?'#2e7d4f':'#c2410c'}}
 function flash(html,win){var b=$('pal');if(!b||b.hasAttribute('data-fe-dummy'))return;b.innerHTML=html;b.className='pal'+(win?' win':'');b.style.display='block';
  if(T.b)clearTimeout(T.b);
  T.b=setTimeout(function(){if(!S.dead&&!S.won)b.style.display='none'},2400)}
 function paint(){
  $('ppMoves').textContent='ХОДОВ '+S.moves;
  $('ppLimit').textContent='ЛИМИТ '+S.limit+' • МИНИМУМ '+S.min;
  var pl=$('ppLost');
  if(S.lost>0){pl.style.display='';pl.textContent='ПОТЕРЯНО ХОДОВ: '+S.lost}else pl.style.display='none';
  var f=$('pfield');
  if(S.won){
   $('pshT').textContent='ЩИТОК ПОД НАПРЯЖЕНИЕМ — ЛИНИЯ ЖИВА';
   $('pshS').textContent='порядок удержан в памяти • звёзды: '+S.stars+'/3';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:44px">&#9889;</div><div style="color:#2e7d4f;font-weight:800;margin-top:8px">СТАНОК ЗАПУЩЕН • СМЕНА СДАНА</div></div>';
   pPalBuild();
   return;
  }
  if(S.dead){
   $('pshT').textContent='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА';
   $('pshS').textContent='жми «СБРОС» — порядок тот же, раскладка решаемая';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:40px">&#10227;</div><div style="color:#c2410c;font-weight:800;margin-top:8px">ХОДОВ: '+S.moves+' • ЛИМИТ: '+S.limit+'</div></div>';
   return;
  }
  f.innerHTML='<div class="pgrid9" id="grid9"></div>';
  var g=$('grid9');
  for(var j=0;j<12;j++){(function(jx){
   var d=pEl('div','fu '+CLS[jx%4]);
   d.id='fu'+jx;
   d.innerHTML='<span class="flg"></span><span class="fn">'+(jx+1)+'</span>';
   if(S.phase==='input'&&jx<S.pos)d.classList.add('done');
   d.addEventListener('pointerdown',function(e){e.preventDefault();tapFuse(jx)});
   g.appendChild(d);
  })(j)}
  pPalBuild();
 }
 function pPalBuild(){
  var lg=$('plegend');
  if(!lg||lg.hasAttribute('data-fe-dummy'))return;
  lg.innerHTML='';
  if(S.phase==='show'){
   var t=pEl('div',null,'color:#6b7a95;font-size:12.5px;font-weight:bold');
   t.textContent='ЗАПОМНИ ПОРЯДОК — щиток мигает';
   lg.appendChild(t);
  }else{
   S.seq.forEach(function(ix,k){
    var d=pEl('div','pdot');d.style.background=FU_COLORS[ix%4];d.textContent=k+1;
    lg.appendChild(d);
   });
   var lab=pEl('div',null,'color:#6b7a95;font-size:12.5px;align-self:center;margin-left:8px');
   lab.textContent='← порядок из листа';
   lg.appendChild(lab);
  }
 }
 function runShow(k){
  if(!MOUNTED)return;
  if(k>=S.seq.length){S.phase='input';paint();hint('ПОВТОРИ ПОРЯДОК — тапай предохранители',true);return}
  var d=$('fu'+S.seq[k]);
  if(d)d.classList.add('lit');
  if(window.FEcore)FEcore.sfx('tick');
  T.h1=setTimeout(function(){var d2=$('fu'+S.seq[k]);if(d2)d2.classList.remove('lit');
   T.h2=setTimeout(function(){runShow(k+1)},S.gapT)},S.showT);
 }
 function tapFuse(i){
  if(!MOUNTED||S.dead||S.won)return;
  if(S.phase!=='input'){hint('щиток ещё показывает — смотри',false);return}
  var d=$('fu'+i);
  if(i===S.seq[S.pos]){
   if(d)d.classList.add('done');
   S.pos++;S.moves++;
   if(window.FEcore)FEcore.sfx('place');
   hint('верно — дальше',true);
   if(S.pos>=S.seq.length){
    S.won=true;S.stars=S.moves<=S.min?3:(S.moves<=S.min+2?2:1);paint();
    flash('СМЕНА СДАНА • '+S.stars+' &#9733;<small>ходов: '+S.moves+' • минимум: '+S.min+'</small>',true);
    pWin();
    if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · ДЕНЬ · ПАМЯТЬ ЩИТКА');
   }
  }else{
   S.moves++;S.lost++;
   if(window.FEcore)FEcore.sfx('err');
   if(pAfter(S.moves,S.limit)){S.dead=true;paint();flash('ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>ходов: '+S.moves+' • лимит: '+S.limit+' • жми «СБРОС»</small>',false);return}
   flash('МИМО — ХОД СПИСАН<small>порядок в листе не сбился · потеряно ходов: '+S.lost+'</small>',false);
   paint();
  }
 }
 function init(){
  var t=tune(S.idx);
  S.min=t.len;S.limit=t.len+4;S.showT=t.show;S.gapT=t.gap;
  var r=FEcore.rng(7011+S.idx*173+S.variant);
  var pool=[];for(var i=0;i<12;i++)pool.push(i);
  for(var k=pool.length-1;k>0;k--){var j=Math.floor(r()*(k+1)),tp=pool[k];pool[k]=pool[j];pool[j]=tp}
  S.seq=pool.slice(0,t.len);
  S.pos=0;S.moves=0;S.lost=0;S.dead=false;S.won=false;S.stars=0;S.phase='show';
  paint();
  clearT();
  T.s0=setTimeout(function(){runShow(0)},700);
 }
 function mount(el,opt){
  MOUNTED=true;S.idx=opt.li||0;S.variant=opt.variant||0;S.n=opt.n||8;
  window.P_ENSURE_CSS();
  var t=tune(S.idx); /* 5.0.17-фикс: подзаголовок считает tune ДО init, иначе писал «5» на всех уровнях */
  pSkel(el,'ВОЛЬТАЖ-9 • ПАМЯТЬ ЩИТКА • СМЕНА '+S.n,
   'дневной лист • U=380 • уровень '+(S.idx+1)+'/7 • '+t.len+' предохранителей по памяти'+(S.idx>0?' • показ всё быстрее':''),
   'ДНЕВНОЙ ЛИСТ • ФЕ-03 • ПАМЯТЬ ЩИТКА • 1:1');
  init();
  $('pbros').addEventListener('click',function(){init()});
  setTimeout(function(){pFit(el)},30);
 }
 function unmount(){MOUNTED=false;clearT()}
 function fit(){pFit(document.getElementById('hroot'))}
 return {mount:mount,unmount:unmount,fit:fit,__t:{
  version:'5.0.18 P3 · PV9 память щитка · 7 уровней',
  state:function(){return {lv:'PV9',phase:S.phase,seq:S.seq.slice(),pos:S.pos,moves:S.moves,min:S.min,limit:S.limit,lost:S.lost,dead:S.dead,won:S.won,stars:S.stars}},
  tapFuse:tapFuse,
  moves:function(){return S.moves}
 }};
})();
window.PV9=PV9;

/* ============ PMILK · МОЛОЧНЫЙ ДВОР · РАЗВОДКА ТРУБ ============ */
var PMILK=(function(){
 var S={N:4,path:[],base:[],rot:[],correctSet:[],min:0,limit:0,moves:0,lost:0,dead:false,won:false,stars:0,idx:0,variant:0,n:8};
 var MOUNTED=false,T={};
 /* лестница сложности 8–14 (li 0..6): 4×4 → 5×5 (li≥3) → 6×6 (li=6) */
 function tune(li){
  li=Math.max(0,Math.min(6,li|0));
  return {N:li<3?4:(li<6?5:6)};
 }
 function $(id){return document.getElementById(id)}
 var ORDER=['R','D','L','U']; /* по часовой: R→D→L→U→R */
 function rotDir(d,k){return ORDER[(ORDER.indexOf(d)+k)%4]}
 function rotSet(set,k){var out={};Object.keys(set).forEach(function(d){out[rotDir(d,k)]=1});return out}
 function keyOf(o){return Object.keys(o).sort().join(',')}
 function hint(msg,ok){var h=$('phint');if(h&&!h.hasAttribute('data-fe-dummy')){h.textContent=msg;h.style.color=ok?'#2e7d4f':'#c2410c'}}
 function flash(html,win){var b=$('pal');if(!b||b.hasAttribute('data-fe-dummy'))return;b.innerHTML=html;b.className='pal'+(win?' win':'');b.style.display='block';
  if(T.b)clearTimeout(T.b); /* аудит 5.0.17: таймер баннера хранится, как у PV9/PSTEEL */
  T.b=setTimeout(function(){if(!S.dead&&!S.won)b.style.display='none'},2400)}
 function pipeSVG(k){
  var st='#5a6b85',mk='#dfeeff';
  if(k==='L,R')return '<svg width="92" height="92" viewBox="0 0 92 92"><rect x="4" y="38" width="84" height="16" rx="6" fill="'+mk+'" stroke="'+st+'" stroke-width="3"/></svg>';
  if(k==='U,D')return '<svg width="92" height="92" viewBox="0 0 92 92"><rect x="38" y="4" width="16" height="84" rx="6" fill="'+mk+'" stroke="'+st+'" stroke-width="3"/></svg>';
  if(k==='R,D')return '<svg width="92" height="92" viewBox="0 0 92 92"><path d="M88 46 L58 46 Q46 46 46 58 L46 88" fill="none" stroke="'+mk+'" stroke-width="16" stroke-linecap="round"/><path d="M88 46 L58 46 Q46 46 46 58 L46 88" fill="none" stroke="'+st+'" stroke-width="3"/></svg>';
  if(k==='D,L')return '<svg width="92" height="92" viewBox="0 0 92 92"><path d="M46 88 L46 58 Q46 46 34 46 L4 46" fill="none" stroke="'+mk+'" stroke-width="16" stroke-linecap="round"/><path d="M46 88 L46 58 Q46 46 34 46 L4 46" fill="none" stroke="'+st+'" stroke-width="3"/></svg>';
  if(k==='L,U')return '<svg width="92" height="92" viewBox="0 0 92 92"><path d="M4 46 L34 46 Q46 46 46 34 L46 4" fill="none" stroke="'+mk+'" stroke-width="16" stroke-linecap="round"/><path d="M4 46 L34 46 Q46 46 46 34 L46 4" fill="none" stroke="'+st+'" stroke-width="3"/></svg>';
  return '<svg width="92" height="92" viewBox="0 0 92 92"><path d="M46 4 L46 34 Q46 46 58 46 L88 46" fill="none" stroke="'+mk+'" stroke-width="16" stroke-linecap="round"/><path d="M46 4 L46 34 Q46 46 58 46 L88 46" fill="none" stroke="'+st+'" stroke-width="3"/></svg>';
 }
 function paint(){
  $('ppMoves').textContent='ХОДОВ '+S.moves;
  $('ppLimit').textContent='ЛИМИТ '+S.limit+' • МИНИМУМ '+S.min;
  var pl=$('ppLost');
  if(S.lost>0){pl.style.display='';pl.textContent='ПОТЕРЯНО ХОДОВ: '+S.lost}else pl.style.display='none';
  var f=$('pfield');
  if(S.won){
   $('pshT').textContent='МОЛОКО ИДЁТ — РАЗВОДКА ПРАВИЛЬНАЯ';
   $('pshS').textContent='поток без перекрёстков • звёзды: '+S.stars+'/3';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:44px">&#129371;</div><div style="color:#2e7d4f;font-weight:800;margin-top:8px">ПРИЁМКА → ОТГРУЗКА • ЛИНИЯ СОБРАНА</div></div>';
   return;
  }
  if(S.dead){
   $('pshT').textContent='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА';
   $('pshS').textContent='жми «СБРОС» — та же развязка, раскладка решаемая';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:40px">&#10227;</div><div style="color:#c2410c;font-weight:800;margin-top:8px">ХОДОВ: '+S.moves+' • ЛИМИТ: '+S.limit+'</div></div>';
   return;
  }
  f.innerHTML='<div class="pgrid'+S.N+'" id="grid'+S.N+'"></div>';
  var g=$('grid'+S.N);
  var onPath={};S.path.forEach(function(c){onPath[c[0]+','+c[1]]=1});
  for(var y=0;y<S.N;y++)for(var x=0;x<S.N;x++){
   var i=y*S.N+x,d=pEl('div','pp'+(onPath[x+','+y]?' pathc':' blank'));
   d.id='pp'+i;
   if(onPath[x+','+y]){
    var rot=S.rot[i],bs=S.base[i];
    var okCls=keyOf(rotSet(bs,rot))===S.correctSet[i]?' ok':'';
    d.className='pp pathc'+okCls;
    d.innerHTML='<i class="rot" style="transform:rotate('+(rot*90)+'deg)">'+pipeSVG(keyOf(bs))+'</i>';
    d.title='тап — поворот трубы';
    (function(ix){d.addEventListener('pointerdown',function(e){e.preventDefault();tapPipe(ix)})})(i);
   }else{
    d.innerHTML='<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#a9b4c4;font-size:12.5px;font-weight:bold">ГЛУХАЯ</span>';
    d.title='глухая секция — не участвует';
   }
   g.appendChild(d);
  }
 }
 function tapPipe(i){
  if(!MOUNTED||S.dead||S.won)return;
  S.rot[i]=(S.rot[i]+1)%4;S.moves++;
  if(window.FEcore)FEcore.sfx('click');
  if(pAfter(S.moves,S.limit)){S.dead=true;paint();flash('ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>ходов: '+S.moves+' • лимит: '+S.limit+' • жми «СБРОС»</small>',false);return}
  paint();
  var allOk=S.path.every(function(c){var j=c[1]*S.N+c[0];return keyOf(rotSet(S.base[j],S.rot[j]))===S.correctSet[j]});
  if(allOk){
   S.won=true;S.stars=S.moves<=S.min?3:(S.moves<=S.min+2?2:1);paint();
   flash('СМЕНА СДАНА • '+S.stars+' &#9733;<small>ходов: '+S.moves+' • минимум: '+S.min+'</small>',true);
   pWin();
   if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · ДЕНЬ · РАЗВОДКА ТРУБ');
  }else hint('труба повернута — смотри подсветку зелёным',false);
 }
 function init(){
  S.N=tune(S.idx).N;
  var r=FEcore.rng(8321+S.idx*191+S.variant);
  var rows=[];for(var rr0=0;rr0<S.N;rr0++)rows.push(0);rows[0]=1+Math.floor(r()*2);
  for(var c=1;c<S.N;c++){var d=(r()<0.5?-1:0)+(r()<0.5?1:0);rows[c]=Math.max(0,Math.min(S.N-1,rows[c-1]+d))}
  var cells=[[0,rows[0]]];
  for(c=1;c<S.N;c++){
   var from=rows[c-1],to=rows[c],st=from<to?1:-1;
   for(var rr=from;rr!==to;rr+=st)cells.push([c,rr]);
   cells.push([c,to]);
  }
  S.path=cells;
  var onPath={},onPathIdx={};cells.forEach(function(cc,ci){onPath[cc[0]+','+cc[1]]=1;onPathIdx[cc[0]+','+cc[1]]=ci});
  S.base=[];S.correctSet=[];S.rot=[];S.min=0;
  for(var y=0;y<S.N;y++)for(var x=0;x<S.N;x++){
   var i=y*S.N+x;
   if(!onPath[x+','+y]){S.base[i]=null;S.correctSet[i]='';S.rot[i]=0;continue}
   /* P3-фикс: стороны трубы — по ПОРЯДКУ пути (prev/next), а не по соседям сетки:
      соседние по сетке клетки пути могут не быть соединены трубой — иначе кресты */
   var pi=onPathIdx[x+','+y],ccx=[x,y];
   var prv=pi>0?cells[pi-1]:null,nxt=pi<cells.length-1?cells[pi+1]:null;
   var req={};
   if(prv)req[ccx[0]>prv[0]?'L':ccx[0]<prv[0]?'R':ccx[1]>prv[1]?'U':'D']=1;else req['L']=1;
   if(nxt)req[ccx[0]>nxt[0]?'L':ccx[0]<nxt[0]?'R':ccx[1]>nxt[1]?'U':'D']=1;else req['R']=1;
   var kk=keyOf(req),base;
   if(kk==='L,R')base={'L':1,'R':1};
   else if(kk==='U,D')base={'U':1,'D':1};
   else base={'R':1,'D':1};
   S.base[i]=base;S.correctSet[i]=kk;
   S.rot[i]=Math.floor(r()*4);
  }
  /* минимум решателя: до ближайшего правильного положения каждой трубы */
  S.min=0;
  cells.forEach(function(cc){
   var i=cc[1]*S.N+cc[0];
   var matches=[];
   for(var t2=0;t2<4;t2++)if(keyOf(rotSet(S.base[i],t2))===S.correctSet[i])matches.push(t2);
   S.min+=Math.min.apply(null,matches.map(function(k){return (k-S.rot[i]+4)%4}));
  });
  /* гарантируем содержательность: минимум хотя бы 3 тапа */
  if(S.min<3){
   var guard=0;
   while(S.min<3&&guard<40){
    guard++;S.min=0;
    cells.forEach(function(cc){
     var i=cc[1]*S.N+cc[0];
     S.rot[i]=(S.rot[i]+1)%4;
     var matches=[];
     for(var t2=0;t2<4;t2++)if(keyOf(rotSet(S.base[i],t2))===S.correctSet[i])matches.push(t2);
     S.min+=Math.min.apply(null,matches.map(function(k){return (k-S.rot[i]+4)%4}));
    });
   }
  }
  S.limit=S.min+4;S.moves=0;S.lost=0;S.dead=false;S.won=false;S.stars=0;
  $('pshT').textContent='ПРИЁМКА → ОТГРУЗКА: СОБЕРИ ПОТОК БЕЗ ПЕРЕКРЁСТКОВ';
  $('pshS').textContent='контурные трубы — тап = поворот на 90° • зелёная рамка = труба стоит верно • глухие секции не трогай • сетка '+S.N+'×'+S.N+' • лимит: минимум решателя +4';
  paint();
 }
 function mount(el,opt){
  MOUNTED=true;S.idx=opt.li||0;S.variant=opt.variant||0;S.n=opt.n||8;
  window.P_ENSURE_CSS();
  pSkel(el,'МОЛОЧНЫЙ ДВОР • РАЗВОДКА ТРУБ • СМЕНА '+S.n,
   'дневной лист • контур приёмки • уровень '+(S.idx+1)+'/7 • тап = поворот трубы','ДНЕВНОЙ ЛИСТ • ФЕ-04 • РАЗВОДКА ТРУБ • 1:1');
  init();
  $('pbros').addEventListener('click',function(){init()});
  setTimeout(function(){pFit(el)},30);
 }
 function unmount(){MOUNTED=false;if(T.b)clearTimeout(T.b)}
 function fit(){pFit(document.getElementById('hroot'))}
 return {mount:mount,unmount:unmount,fit:fit,__t:{
  version:'5.0.18 P3 · PMILK разводка труб · 7 уровней',
  state:function(){return {lv:'PMILK',N:S.N,pathN:S.path.length,min:S.min,limit:S.limit,moves:S.moves,lost:S.lost,rot:S.rot.slice(),correctSet:S.correctSet.slice(),base:S.base.map(function(b){return b?keyOf(b):null}),dead:S.dead,won:S.won,stars:S.stars}},
  tapPipe:tapPipe,
  moves:function(){return S.moves}
 }};
})();
window.PMILK=PMILK;

/* ============ PSTEEL · СТАЛЬГРАД · КОТЁЛ · ДАВЛЕНИЕ ============ */
var PSTEEL=(function(){
 var S={p:0,target:6,lo:5.5,hi:6.5,over:8.5,moves:0,min:8,limit:12,lost:0,dead:false,won:false,stars:0,idx:0,variant:0,n:8,leakMs:1700};
 var MOUNTED=false,T={};
 /* лестница сложности 8–14 (li 0..6): окно уже, пар травит чаще, перегруз ближе */
 function tune(li){
  li=Math.max(0,Math.min(6,li|0));
  var half=0.5-li*0.05;         /* ±0.5 → ±0.2 */
  return {lo:6-half,hi:6+half,over:8.5-li*0.1,leakMs:1700-li*120,min:8+li};
 }
 function $(id){return document.getElementById(id)}
 function hint(msg,ok){var h=$('phint');if(h&&!h.hasAttribute('data-fe-dummy')){h.textContent=msg;h.style.color=ok?'#2e7d4f':'#c2410c'}}
 function flash(html,win){var b=$('pal');if(!b||b.hasAttribute('data-fe-dummy'))return;b.innerHTML=html;b.className='pal'+(win?' win':'');b.style.display='block';
  if(T.f)clearTimeout(T.f);
  T.f=setTimeout(function(){if(!S.dead&&!S.won)b.style.display='none'},2400)}
 function gaugeSVG(){
  var P=S.p,a0=-210,a1=30;
  var ang=a0+(a1-a0)*(Math.max(0,Math.min(10,P))/10);
  function pt(v,r){var a=(a0+(a1-a0)*v/10)*Math.PI/180;return (100+r*Math.cos(a)).toFixed(1)+','+(100+r*Math.sin(a)).toFixed(1)}
  function arc(v1,v2,r){return 'M'+pt(v1,r)+' A'+r+','+r+' 0 0 1 '+pt(v2,r)}
  var s='<svg width="260" height="190" viewBox="0 0 200 170">';
  s+='<path d="'+arc(0,10,78)+'" fill="none" stroke="#a9b6c8" stroke-width="14"/>';
  s+='<path d="'+arc(S.lo,S.hi,78)+'" fill="none" stroke="#2fae62" stroke-width="14"/>';
  s+='<path d="'+arc(S.over,10,78)+'" fill="none" stroke="#d0352c" stroke-width="14"/>';
  for(var v=0;v<=10;v+=1){var a=(a0+(a1-a0)*v/10)*Math.PI/180;
   s+='<line x1="'+(100+70*Math.cos(a)).toFixed(1)+'" y1="'+(100+70*Math.sin(a)).toFixed(1)+'" x2="'+(100+78*Math.cos(a)).toFixed(1)+'" y2="'+(100+78*Math.sin(a)).toFixed(1)+'" stroke="#5a6b85" stroke-width="2"/>';}
  s+='<line x1="100" y1="100" x2="100" y2="30" stroke="#c2410c" stroke-width="4" stroke-linecap="round" transform="rotate('+ang.toFixed(1)+' 100 100)"/>';
  s+='<circle cx="100" cy="100" r="10" fill="#5a6b85"/>';
  s+='<text x="100" y="146" text-anchor="middle" font-size="16" font-weight="bold" fill="#2c3644">'+P.toFixed(1)+' атм</text>';
  s+='</svg>';
  return s;
 }
 function paint(){
  $('ppMoves').textContent='ХОДОВ '+S.moves;
  $('ppLimit').textContent='ЛИМИТ '+S.limit+' • МИНИМУМ '+S.min;
  var pl=$('ppLost');
  if(S.lost>0){pl.style.display='';pl.textContent='ПОТЕРЯНО ХОДОВ: '+S.lost}else pl.style.display='none';
  var f=$('pfield');
  if(S.won){
   $('pshT').textContent='ПАР ПОДАН — ПРОКАТ ИДЁТ';
   $('pshS').textContent='давление удержано • звёзды: '+S.stars+'/3';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:44px">&#128293;</div><div style="color:#2e7d4f;font-weight:800;margin-top:8px">КОТЁЛ В РАБОТЕ • СМЕНА СДАНА</div></div>';
   return;
  }
  if(S.dead){
   $('pshT').textContent='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА';
   $('pshS').textContent='жми «СБРОС» — тот же котёл, раскладка решаемая';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:40px">&#10227;</div><div style="color:#c2410c;font-weight:800;margin-top:8px">ХОДОВ: '+S.moves+' • ЛИМИТ: '+S.limit+'</div></div>';
   return;
  }
  f.innerHTML='<div class="psteelbox">'+
   '<div class="gaugebox" id="gaugebox">'+gaugeSVG()+'</div>'+
   '<div style="display:flex;flex-direction:column;gap:14px;align-items:center">'+
    '<button class="wheelbtn" id="pwheel"><span>ТАП +0.8</span></button>'+
    '<button class="ppusk'+((S.p>=S.lo&&S.p<=S.hi)?' on':'')+'" id="ppusk">ПУСК</button>'+
    '<div style="color:#6b7a95;font-size:12.5px;text-align:center">клапан травит &minus;0.5<br>каждые '+(S.leakMs/1000).toFixed(1)+' с</div>'+
   '</div></div>';
  $('pwheel').addEventListener('pointerdown',function(e){e.preventDefault();tapWheel()});
  $('ppusk').addEventListener('pointerdown',function(e){e.preventDefault();tapPusk()});
 }
 function paintGauge(){
  var gb=$('gaugebox');
  if(gb&&!gb.hasAttribute('data-fe-dummy'))gb.innerHTML=gaugeSVG();
  var pk=$('ppusk');
  if(pk&&!pk.hasAttribute('data-fe-dummy'))pk.className='ppusk'+((S.p>=S.lo&&S.p<=S.hi)?' on':'');
 }
 function leakTick(){
  if(!MOUNTED||S.dead||S.won)return;
  S.p=Math.max(0,S.p-0.5);
  paintGauge();
 }
 function tapWheel(){
  if(!MOUNTED||S.dead||S.won)return;
  S.p=Math.min(10,S.p+0.8);S.moves++;
  if(window.FEcore)FEcore.sfx('click');
  if(pAfter(S.moves,S.limit)){S.dead=true;paint();flash('ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>ходов: '+S.moves+' • лимит: '+S.limit+' • жми «СБРОС»</small>',false);return}
  if(S.p>S.over){
   S.p=3.0;
   if(window.FEcore)FEcore.sfx('err');
   paint();flash('ПЕРЕГРУЗ! ПАР СБРОШЕН ДО 3.0<small>клапан выручил, но ход уже списан · потеряно ходов: '+S.lost+'</small>',false);
   hint('не жми подряд — следи за стрелкой',false);
   return;
  }
  paint();
  if(S.p>=S.lo&&S.p<=S.hi)hint('в окне! жми ПУСК',true);else hint('крути: стрелку в окно '+S.lo+'–'+S.hi,false);
 }
 function tapPusk(){
  if(!MOUNTED||S.dead||S.won)return;
  if(S.p>=S.lo&&S.p<=S.hi){
   S.won=true;S.stars=S.moves<=S.min?3:(S.moves<=S.min+2?2:1);
   paint();
   flash('СМЕНА СДАНА • '+S.stars+' &#9733;<small>ходов: '+S.moves+' • минимум: '+S.min+'</small>',true);
   pWin();
   if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · ДЕНЬ · КОТЁЛ · ДАВЛЕНИЕ');
  }else{hint('ПУСК примет только в зелёном окне '+S.lo+'–'+S.hi,false);flash('ПУСК ОТКЛОНЁН<small>стрелку в зелёное окно — это без списания хода</small>',false)}
 }
 function init(){
  var t=tune(S.idx);
  S.lo=t.lo;S.hi=t.hi;S.over=t.over;S.leakMs=t.leakMs;S.min=t.min;S.limit=t.min+4;
  S.p=0;S.moves=0;S.lost=0;S.dead=false;S.won=false;S.stars=0;
  $('pshT').textContent='КОТЁЛ: ДЕРЖИ ДАВЛЕНИЕ P='+S.target.toFixed(1);
  $('pshS').textContent='зелёное окно '+S.lo+'–'+S.hi+' • тап штурвала +0.8 • пар травит &minus;0.5 каждые '+(S.leakMs/1000).toFixed(1)+' с • перегруз >'+S.over+' — аварийный сброс'+(S.idx>0?' • уровень '+(S.idx+1)+'/7':'');
  paint();
  if(T.l)clearInterval(T.l);
  T.l=setInterval(leakTick,S.leakMs);
 }
 function mount(el,opt){
  MOUNTED=true;S.idx=opt.li||0;S.variant=opt.variant||0;S.n=opt.n||8;
  window.P_ENSURE_CSS();
  pSkel(el,'СТАЛЬГРАД • КОТЁЛ · ДАВЛЕНИЕ • СМЕНА '+S.n,
   'дневной лист • Dy=100 • манометр + штурвал • уровень '+(S.idx+1)+'/7','ДНЕВНОЙ ЛИСТ • ФЕ-05 • КОТЁЛ • 1:1');
  init();
  $('pbros').addEventListener('click',function(){init()});
  setTimeout(function(){pFit(el)},30);
 }
 function unmount(){MOUNTED=false;if(T.l)clearInterval(T.l);if(T.f)clearTimeout(T.f)}
 function fit(){pFit(document.getElementById('hroot'))}
 return {mount:mount,unmount:unmount,fit:fit,__t:{
  version:'5.0.18 P3 · PSTEEL давление · 7 уровней',
  state:function(){return {lv:'PSTEEL',p:+S.p.toFixed(1),lo:S.lo,hi:S.hi,over:S.over,leakMs:S.leakMs,moves:S.moves,min:S.min,limit:S.limit,lost:S.lost,dead:S.dead,won:S.won,stars:S.stars}},
  tapWheel:tapWheel,tapPusk:tapPusk,
  moves:function(){return S.moves}
 }};
})();
window.PSTEEL=PSTEEL;
