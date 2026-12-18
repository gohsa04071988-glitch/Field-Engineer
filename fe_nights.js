/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0.18 · fe_nights.js (v1) · НОВЫЙ ФАЙЛ
   НОЧНЫЕ МЕХАНИКИ ТРЁХ ЗАВОДОВ — мастер-пояс 8–14 (li = n-8, 0..6).
   До 5.0.18 ночи f3/f4/f5 были базовым цехом; теперь у каждого завода
   своя УНИКАЛЬНАЯ ночная механика — по одной на смену, как у Хроноса
   (HR_NM/HR_NI) и Сладкого (SS_NIGHT). Вёрстка — ЕДИНЫЙ каркас листа
   из fe_core.js (тот же, что у дневных пилотов), тема — ночная:
   тёмный экран + светлый чертёжный лист в палитре завода (P1).

   NV9   · Вольтаж-9     · «ЩИТ ЗАЗЕМЛЕНИЯ»  — логика (анти-сапёр наоборот):
       тап по рубильнику переключает его И СОСЕДЕЙ крестом; зажги все
       лампы контура. Сетка 3×3 → 4×4 (li≥2) → 5×5 (li≥5).
       Минимум считает РЕШАТЕЛЬ (Гаусс над GF(2) + перебор тихих
       паттернов) — всегда решаемо, лимит = минимум + 4.
   NMILK · Молочный Двор · «ПЕРЕЛИВ БАКОВ»   — классическая задача на
       отмер: тап = перелить из бака в бак «до края или до дна».
       Баки 8/5/3 → 10/6/5 → 12/8/5 → 16/9/7; цель своя на каждый
       уровень. Минимум считает РЕШАТЕЛЬ (BFS по состояниям) —
       всегда решаемо, лимит = минимум + 4.
   NSTEEL· Стальград     · «ПОРЯДОК ЗАКАЛОК» — логика следствий:
       на листе техправила «А — только после Б»; выставь ВСЕ операции
       в допустимом порядке. Ошибка — ход списан. Минимум = число
       операций, лимит = операций + 4 (4 ошибки прощаются).

   Звёзды 3/2/1 (3★ = уложился в минимум, 2★ = минимум+2, 1★ — сдал),
   СБРОС — та же смена, ГПСЧ — общий FEcore.rng, звуки — FEcore.sfx.
   Ночи 15–21 f3/f4/f5 и ночи f1/f2 НЕ тронуты; СОМОВ-код ночи не тронут.
   ============================================================ */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.nights=1;/*страж версии*/

window.N_CSS=
/* ---------- общая ночь: тёмный экран + светлый чертёжный лист ---------- */
"#hroot.nv9,#hroot.nmilk,#hroot.nsteel{--np:#0a0e1c;--nink:#e8edf6;--nsub:#8fa3c8;--nchip:#1c2438;--nchipbd:#33405e}\n"+
"#hroot.nv9{--paper:#e9f0fa;--grid:rgba(120,150,200,.16);--bd:#9db4d6;--ink:#24344e;--sub:#5b6b85;--acc:#1f5fd0;--acc2:#ffd94d}\n"+
"#hroot.nmilk{--paper:#eef4f9;--grid:rgba(110,150,200,.16);--bd:#a9c2dc;--ink:#3d4a60;--sub:#6b7a95;--acc:#4a7fb5;--acc2:#8fd0ff}\n"+
"#hroot.nsteel{--paper:#e6e9ee;--grid:rgba(110,120,145,.18);--bd:#9aa8ba;--ink:#2c3644;--sub:#5c6878;--acc:#e2691d;--acc2:#ff8c3a}\n"+
'#hroot.nv9 *,#hroot.nmilk *,#hroot.nsteel *,#hroot.nv9,#hroot.nmilk,#hroot.nsteel{margin:0;padding:0;box-sizing:border-box;font-family:"DejaVu Sans","Segoe UI",Roboto,Arial,sans-serif}\n'+
"#hroot.nv9 .pfitwrap,#hroot.nmilk .pfitwrap,#hroot.nsteel .pfitwrap{position:relative;margin:0 auto}\n"+
"#hroot.nv9 .pfit,#hroot.nmilk .pfit,#hroot.nsteel .pfit{width:1312px;transform-origin:0 0}\n"+
"#hroot.nv9 .pscreen,#hroot.nmilk .pscreen,#hroot.nsteel .pscreen{width:1280px;margin:0 auto;padding:6px 0 10px;position:relative;background:radial-gradient(ellipse 90% 60% at 50% 0%,#12203a,var(--np) 72%);min-height:660px;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.55);border:1px solid rgba(60,92,150,.4)}\n"+
"#hroot.nv9 .ptop,#hroot.nmilk .ptop,#hroot.nsteel .ptop{display:flex;align-items:center;gap:12px;padding:12px 22px 4px}\n"+
'#hroot.nv9 .ptop b,#hroot.nmilk .ptop b,#hroot.nsteel .ptop b{color:var(--nink);font-size:16px;letter-spacing:.5px}\n'+
'#hroot.nv9 .psub,#hroot.nmilk .psub,#hroot.nsteel .psub{color:var(--nsub);font-size:12.5px;display:block}\n'+
"#hroot.nv9 .ppills,#hroot.nmilk .ppills,#hroot.nsteel .ppills{margin-left:auto;display:flex;gap:8px}\n"+
'#hroot.nv9 .ppill,#hroot.nmilk .ppill,#hroot.nsteel .ppill{background:var(--nchip);border:1.5px solid var(--nchipbd);color:#cfe0ff;border-radius:999px;padding:4px 12px;font-size:12.5px;font-weight:bold}\n'+
'#hroot.nv9 .ppill.warn,#hroot.nmilk .ppill.warn,#hroot.nsteel .ppill.warn{border-color:#e25822;color:#ffb193}\n'+
"#hroot.nv9 .psheet,#hroot.nmilk .psheet,#hroot.nsteel .psheet{position:relative;margin:6px 26px 8px;background:var(--paper);border:2px solid var(--bd);border-radius:12px;padding:14px 18px 12px;box-shadow:0 16px 40px rgba(0,0,0,.4);background-image:repeating-linear-gradient(0deg,var(--grid) 0 1px,transparent 1px 9px),repeating-linear-gradient(90deg,var(--grid) 0 1px,transparent 1px 9px)}\n"+
'#hroot.nv9 .psheetT,#hroot.nmilk .psheetT,#hroot.nsteel .psheetT{color:var(--ink);font-size:15px;font-weight:800;letter-spacing:.4px;text-align:center}\n'+
'#hroot.nv9 .psheetS,#hroot.nmilk .psheetS,#hroot.nsteel .psheetS{color:var(--sub);font-size:12.5px;text-align:center;margin-top:3px}\n'+
"#hroot.nv9 .plegend,#hroot.nmilk .plegend,#hroot.nsteel .plegend{display:flex;justify-content:center;gap:8px;margin:10px 0 2px;min-height:26px;flex-wrap:wrap;align-items:center}\n"+
"#hroot.nv9 .pfield,#hroot.nmilk .pfield,#hroot.nsteel .pfield{position:relative;margin:8px auto 4px}\n"+
"#hroot.nv9 .pfoot,#hroot.nmilk .pfoot,#hroot.nsteel .pfoot{display:flex;align-items:center;gap:12px;padding:8px 26px 10px}\n"+
'#hroot.nv9 .pbros,#hroot.nmilk .pbros,#hroot.nsteel .pbros{background:#2a2016;color:#f5ecd9;border:none;border-radius:10px;font-size:13px;font-weight:bold;padding:9px 16px;cursor:pointer;font-family:inherit}\n'+
'#hroot.nv9 .phint,#hroot.nmilk .phint,#hroot.nsteel .phint{color:var(--nsub);font-size:12.5px}\n'+
"#hroot.nv9 .pal,#hroot.nmilk .pal,#hroot.nsteel .pal{position:absolute;left:26px;right:26px;top:60px;z-index:6;background:#c2507a;color:#fff;border-radius:10px;padding:10px 14px;font-weight:bold;font-size:13.5px;text-align:center;box-shadow:0 10px 26px rgba(0,0,0,.3)}\n"+
'#hroot.nv9 .pal small,#hroot.nmilk .pal small,#hroot.nsteel .pal small{display:block;font-weight:normal;font-size:12.5px;margin-top:3px}\n'+
'#hroot.nv9 .pal.win,#hroot.nmilk .pal.win,#hroot.nsteel .pal.win{background:#2fae62}\n'+
"#hroot.nv9 .pstamp,#hroot.nmilk .pstamp,#hroot.nsteel .pstamp{position:absolute;right:30px;bottom:12px;color:#8b93a5;border:2px solid #8b93a5;border-radius:6px;font-size:12.5px;padding:4px 10px;transform:rotate(-3deg);letter-spacing:.6px;background:rgba(255,253,246,.6)}\n"+
"#hroot.nv9 .nleg,#hroot.nmilk .nleg,#hroot.nsteel .nleg{color:var(--sub);font-size:12.5px;font-weight:bold;align-self:center}\n"+
"#hroot.nv9 .nleg b,#hroot.nmilk .nleg b,#hroot.nsteel .nleg b{color:var(--ink)}\n"+
/* ---------- NV9 · ЩИТ ЗАЗЕМЛЕНИЯ ---------- */
'#hroot.nv9 .ngrid,#hroot.nmilk .ngrid,#hroot.nsteel .ngrid{display:grid;gap:12px;justify-content:center;padding:10px 0 6px}\n'+
'#hroot.nv9 .ng3{grid-template-columns:repeat(3,120px)}\n'+
'#hroot.nv9 .ng4{grid-template-columns:repeat(4,112px)}\n'+
'#hroot.nv9 .ng5{grid-template-columns:repeat(5,104px)}\n'+
'#hroot.nv9 .sw,#hroot.nmilk .sw,#hroot.nsteel .sw{position:relative;height:106px;border-radius:12px;background:#f2f5fa;border:2px solid #b9c4d8;cursor:pointer;box-shadow:0 3px 0 rgba(30,40,60,.18)}\n'+
'#hroot.nv9 .sw .lamp,#hroot.nmilk .sw .lamp,#hroot.nsteel .sw .lamp{position:absolute;left:50%;top:13px;transform:translateX(-50%);width:36px;height:36px;border-radius:50%;background:#d7dfe8;border:2.5px solid rgba(0,0,0,.28);transition:background .15s}\n'+
'#hroot.nv9 .sw.on .lamp,#hroot.nmilk .sw.on .lamp,#hroot.nsteel .sw.on .lamp{background:var(--acc2);box-shadow:0 0 0 4px rgba(255,217,77,.32),0 0 18px 6px rgba(255,217,77,.42)}\n'+
'#hroot.nv9 .sw .lever,#hroot.nmilk .sw .lever,#hroot.nsteel .sw .lever{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);width:36px;height:26px;border-radius:7px;background:linear-gradient(#5a6b85,#47536b)}\n'+
'#hroot.nv9 .sw .lever:after,#hroot.nmilk .sw .lever:after,#hroot.nsteel .sw .lever:after{content:"";position:absolute;left:3px;top:3px;width:14px;height:20px;border-radius:4px;background:#e8edf4;transition:transform .15s ease}\n'+
'#hroot.nv9 .sw.on .lever:after,#hroot.nmilk .sw.on .lever:after,#hroot.nsteel .sw.on .lever:after{transform:translateX(16px);background:#ffe9a8}\n'+
'#hroot.nv9 .sw .num,#hroot.nmilk .sw .num,#hroot.nsteel .sw .num{position:absolute;right:7px;top:5px;color:#5b6b85;font-size:12.5px;font-weight:bold}\n'+
/* ---------- NMILK · ПЕРЕЛИВ БАКОВ ---------- */
'#hroot.nv9 .ntanks,#hroot.nmilk .ntanks,#hroot.nsteel .ntanks{display:flex;gap:30px;justify-content:center;align-items:flex-end;padding:6px 0 0}\n'+
'#hroot.nv9 .ntank,#hroot.nmilk .ntank,#hroot.nsteel .ntank{width:140px;text-align:center}\n'+
'#hroot.nv9 .ntank svg,#hroot.nmilk .ntank svg,#hroot.nsteel .ntank svg{display:block;margin:0 auto}\n'+
'#hroot.nv9 .ntank .ntl,#hroot.nmilk .ntank .ntl,#hroot.nsteel .ntank .ntl{color:var(--ink);font-size:12.5px;font-weight:bold;margin-top:4px}\n'+
'#hroot.nv9 .ntank .ntv,#hroot.nmilk .ntank .ntv,#hroot.nsteel .ntank .ntv{color:var(--sub);font-size:12.5px}\n'+
'#hroot.nv9 .npours,#hroot.nmilk .npours,#hroot.nsteel .npours{display:grid;grid-template-columns:repeat(3,140px);gap:8px;justify-content:center;padding:10px 0 2px}\n'+
'#hroot.nv9 .npour,#hroot.nmilk .npour,#hroot.nsteel .npour{background:#fffdf6;border:2px solid var(--bd);color:var(--ink);border-radius:10px;padding:9px 6px;font-weight:bold;font-size:13px;cursor:pointer;font-family:inherit}\n'+
'#hroot.nv9 .npour:hover,#hroot.nmilk .npour:hover,#hroot.nsteel .npour:hover{border-color:var(--acc)}\n'+
'#hroot.nv9 .npour.off,#hroot.nmilk .npour.off,#hroot.nsteel .npour.off{opacity:.4}\n'+
/* ---------- NSTEEL · ПОРЯДОК ЗАКАЛОК ---------- */
'#hroot.nv9 .nrules,#hroot.nmilk .nrules,#hroot.nsteel .nrules{margin:4px auto 6px;max-width:1080px;background:#fffdf6;border:1.5px dashed var(--bd);border-radius:10px;padding:8px 14px;text-align:left}\n'+
'#hroot.nv9 .nrl,#hroot.nmilk .nrl,#hroot.nsteel .nrl{color:var(--ink);font-size:12.5px;line-height:1.6}\n'+
'#hroot.nv9 .nrl b,#hroot.nmilk .nrl b,#hroot.nsteel .nrl b{color:var(--acc)}\n'+
'#hroot.nv9 .nops,#hroot.nmilk .nops,#hroot.nsteel .nops{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:8px 0 4px;max-width:1000px;margin:0 auto}\n'+
'#hroot.nv9 .nop,#hroot.nmilk .nop,#hroot.nsteel .nop{background:#f2f0ec;border:2px solid var(--bd);color:var(--ink);border-radius:10px;padding:12px 16px;font-weight:800;font-size:13px;cursor:pointer;box-shadow:0 3px 0 rgba(30,40,60,.18);font-family:inherit}\n'+
'#hroot.nv9 .nop.ready,#hroot.nmilk .nop.ready,#hroot.nsteel .nop.ready{border-color:var(--acc);animation:nPulse 1.4s infinite}\n'+
'#hroot.nv9 .nop.done,#hroot.nmilk .nop.done,#hroot.nsteel .nop.done{opacity:.45;border-color:#2fae62;background:#e9f5ee;text-decoration:line-through;cursor:default;animation:none}\n'+
'@keyframes nPulse{0%,100%{box-shadow:0 0 0 3px rgba(226,105,29,.16)}50%{box-shadow:0 0 0 7px rgba(226,105,29,.05)}}\n';

window.N_ENSURE_CSS=function(){
 if(window.__nCssDone)return;
 window.__nCssDone=true;
 var s=document.createElement('style');s.id='nCss';s.textContent=window.N_CSS||'';
 document.head.appendChild(s);
};

/* ---------- каркас листа — ЕДИНЫЙ, из fe_core.js (5.0.18) ----------
   Ночные механики вёрсткаются тем же скелетом, что и дневные пилоты:
   sheet/fitSheet/afterMoves/winSheet + sheetEl. Копии нет. */
var pEl=FEcore.sheetEl,pSkel=FEcore.sheet,pFit=FEcore.fitSheet,pAfter=FEcore.afterMoves,pWin=FEcore.winSheet;

/* ============ NV9 · ВОЛЬТАЖ-9 · НОЧЬ · ЩИТ ЗАЗЕМЛЕНИЯ ============
   Lights-out: тап по рубильнику — переключает его и соседей крестом.
   Цель — все лампы горят. Решатель: Гаусс над GF(2) + перебор
   тихих паттернов (для 5×5 их <=4) = честный минимум нажатий. */
var NV9=(function(){
 var S={N:3,cur:[],moves:0,min:0,limit:0,lost:0,dead:false,won:false,stars:0,idx:0,variant:0,n:8};
 var MOUNTED=false,T={};
 /* лестница 8–14 (li 0..6): сетка 3×3 → 4×4 (li≥2) → 5×5 (li≥5), насадка гуще */
 function tune(li){
  li=Math.max(0,Math.min(6,li|0));
  return {N:li<2?3:(li<5?4:5),prob:0.38+li*0.028};
 }
 function $(id){return document.getElementById(id)}
 function press(g,i,N){
  g[i]^=1;
  if(i%N>0)g[i-1]^=1;if(i%N<N-1)g[i+1]^=1;
  if(i>=N)g[i-N]^=1;if(i+N<N*N)g[i+N]^=1;
 }
 /* решатель: A·x = b над GF(2), A — кресты; минимум = частное решение
    + перебор свободных (тихих) переменных, их <=4 даже на 5×5 */
 function solveLights(N,b){
  var sz=N*N,rows=[],i,j,k;
  for(i=0;i<sz;i++){
   var row=[],t2;for(t2=0;t2<=sz;t2++)row[t2]=0;
   row[i]=1;
   if(i%N>0)row[i-1]=1;if(i%N<N-1)row[i+1]=1;
   if(i>=N)row[i-N]=1;if(i+N<sz)row[i+N]=1;
   row[sz]=b[i]?1:0;rows.push(row);
  }
  var r=0,where=new Array(sz);
  for(i=0;i<sz;i++)where[i]=-1;
  for(i=0;i<sz&&r<sz;i++){
   var piv=-1;
   for(j=r;j<sz;j++)if(rows[j][i]){piv=j;break}
   if(piv<0)continue;
   var tp=rows[r];rows[r]=rows[piv];rows[piv]=tp;
   for(j=0;j<sz;j++)if(j!==r&&rows[j][i]){for(k=i;k<=sz;k++)rows[j][k]^=rows[r][k]}
   where[i]=r;r++;
  }
  for(j=r;j<sz;j++){var all0=true;for(k=0;k<sz;k++)if(rows[j][k]){all0=false;break}
   if(all0&&rows[j][sz])return {ok:false,min:0,x:null}}
  var x=new Array(sz);
  for(i=0;i<sz;i++)x[i]=where[i]>=0?rows[where[i]][sz]:0;
  /* 5.0.18-аудит M1: честный минимум = частное решение ⊕ ВСЕ векторы
     ядра (тихие паттерны). Вектор ядра для свободной колонки f:
     z[f]=1, пивотные колонки добираются из приведённых строк
     (уравнение пивот-строки: x_c = Σ по свободным колонкам). */
  var free=[];for(i=0;i<sz;i++)if(where[i]<0)free.push(i);
  var ker=[];
  for(var f2=0;f2<free.length;f2++){
   var z=new Array(sz);for(i=0;i<sz;i++)z[i]=0;
   z[free[f2]]=1;
   for(i=0;i<sz;i++){
    var rr=where[i];
    if(rr>=0){
     var s2=0;
     for(k=0;k<free.length;k++)if(rows[rr][free[k]]&&z[free[k]])s2^=1;
     z[i]=s2;
    }
   }
   ker.push(z);
  }
  var best=null,bw=9999,cnt=1<<ker.length;
  for(var m=0;m<cnt;m++){
   var y=x.slice(),w=0;
   for(k=0;k<ker.length;k++)if((m>>k)&1)for(i=0;i<sz;i++)y[i]^=ker[k][i];
   for(k=0;k<sz;k++)w+=y[k]?1:0;
   if(w<bw){bw=w;best=y.slice()}
  }
  return {ok:true,min:bw,x:best};
 }
 function hint(msg,ok){var h=$('phint');if(h&&!h.hasAttribute('data-fe-dummy')){h.textContent=msg;h.style.color=ok?'#2e7d4f':'#c2410c'}}
 function flash(html,win){var b=$('pal');if(!b||b.hasAttribute('data-fe-dummy'))return;b.innerHTML=html;b.className='pal'+(win?' win':'');b.style.display='block';
  if(T.b)clearTimeout(T.b);
  T.b=setTimeout(function(){if(!S.dead&&!S.won)b.style.display='none'},2400)}
 function allOn(){for(var i=0;i<S.cur.length;i++)if(!S.cur[i])return false;return true}
 function paint(){
  $('ppMoves').textContent='ХОДОВ '+S.moves;
  $('ppLimit').textContent='ЛИМИТ '+S.limit+' • МИНИМУМ '+S.min;
  var pl=$('ppLost');
  if(S.lost>0){pl.style.display='';pl.textContent='ПОТЕРЯНО ХОДОВ: '+S.lost}else pl.style.display='none';
  var f=$('pfield');
  if(S.won){
   $('pshT').textContent='КОНТУР ПОД НАПРЯЖЕНИЕМ — ЦЕХ ОСВЕЩЁН';
   $('pshS').textContent='все лампы горят • звёзды: '+S.stars+'/3';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:44px">&#9788;</div><div style="color:#2e7d4f;font-weight:800;margin-top:8px">СВЕТ ВКЛЮЧЁН • СМЕНА СДАНА</div></div>';
   paintLeg();
   return;
  }
  if(S.dead){
   $('pshT').textContent='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА';
   $('pshS').textContent='жми «СБРОС» — тот же щит, раскладка решаемая';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:40px">&#10227;</div><div style="color:#c2410c;font-weight:800;margin-top:8px">ХОДОВ: '+S.moves+' • ЛИМИТ: '+S.limit+'</div></div>';
   return;
  }
  f.innerHTML='<div class="ngrid ng'+S.N+'" id="ngrid"></div>';
  var g=$('ngrid');
  for(var i=0;i<S.N*S.N;i++){(function(ix){
   var d=document.createElement('div');
   d.className='sw'+(S.cur[ix]?' on':'');
   d.id='sw'+ix;
   d.innerHTML='<span class="lamp"></span><span class="lever"></span><span class="num">'+(ix+1)+'</span>';
   d.title='тап — переключить рубильник '+(ix+1)+' и соседей крестом';
   d.addEventListener('pointerdown',function(e){e.preventDefault();tapSwitch(ix)});
   g.appendChild(d);
  })(i)}
  paintLeg();
 }
 function paintLeg(){
  var lg=$('plegend');
  if(!lg||lg.hasAttribute('data-fe-dummy'))return;
  var on=0,i;for(i=0;i<S.cur.length;i++)if(S.cur[i])on++;
  lg.innerHTML='<span class="nleg">ЦЕЛЬ: <b>ВСЕ ЛАМПЫ ГОРЯТ</b> • горит '+on+' из '+S.cur.length+'</span>';
 }
 function tapSwitch(i){
  if(!MOUNTED||S.dead||S.won)return;
  press(S.cur,i,S.N);
  S.moves++;
  if(window.FEcore)FEcore.sfx('click');
  if(allOn()){
   S.won=true;S.stars=S.moves<=S.min?3:(S.moves<=S.min+2?2:1);paint();
   flash('СМЕНА СДАНА • '+S.stars+' &#9733;<small>ходов: '+S.moves+' • минимум решателя: '+S.min+'</small>',true);
   pWin();
   if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · НОЧЬ · ЩИТ ЗАЗЕМЛЕНИЯ');
   return;
  }
  if(FEcore.afterMoves(S.moves,S.limit)){
   S.dead=true;paint();
   flash('ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>ходов: '+S.moves+' • лимит: '+S.limit+' • жми «СБРОС»</small>',false);
   return;
  }
  paint();
  hint('рубильник перекинут — лампы рядом тоже сменились',false);
 }
 function gen(seed,N,prob){
  var r=FEcore.rng(seed),sz=N*N,cur=[],i;
  for(i=0;i<sz;i++)cur[i]=1;
  for(i=0;i<sz;i++)if(r()<prob)press(cur,i,N);
  return cur;
 }
 function init(){
  var t=tune(S.idx);
  S.N=t.N;
  var sol=null,guard=0,seed=9011+S.idx*179+S.variant;
  /* гарантируем содержательность: минимум хотя бы 3 нажатия */
  do{
   S.cur=gen(seed+guard*17,S.N,t.prob);
   var b=S.cur.map(function(v){return v^1});
   sol=solveLights(S.N,b);
   guard++;
  }while((!sol||!sol.ok||sol.min<3)&&guard<50);
  S.min=sol.ok?sol.min:5;S.limit=S.min+4;
  S.moves=0;S.lost=0;S.dead=false;S.won=false;S.stars=0;
  $('pshT').textContent='ЩИТ ЗАЗЕМЛЕНИЯ: ЗАЖГИ ВСЕ ЛАМПЫ КОНТУРА';
  $('pshS').textContent='ночной чертёж • тап по рубильнику переключает его И СОСЕДЕЙ крестом • сетка '+S.N+'×'+S.N+' • лимит: минимум решателя +4';
  paint();
 }
 function mount(el,opt){
  MOUNTED=true;S.idx=opt.li||0;S.variant=opt.variant||0;S.n=opt.n||8;
  window.N_ENSURE_CSS();
  var t=tune(S.idx);
  pSkel(el,'ВОЛЬТАЖ-9 • ☾ ЩИТ ЗАЗЕМЛЕНИЯ • СМЕНА '+S.n,
   'ночной лист • цех обесточен • уровень '+(S.idx+1)+'/7 • сетка '+t.N+'×'+t.N+(S.idx>0?' • рубильников больше':''),
   'НОЧНОЙ ЛИСТ • ФЕ-03 • ЩИТ ЗАЗЕМЛЕНИЯ • 1:1');
  init();
  $('pbros').addEventListener('click',function(){init()});
  setTimeout(function(){pFit(el)},30);
 }
 function unmount(){MOUNTED=false;if(T.b)clearTimeout(T.b)}
 function fit(){pFit(document.getElementById('hroot'))}
 return {mount:mount,unmount:unmount,fit:fit,__t:{
  version:'5.0.18 N4 · NV9 щит заземления · 7 уровней · решатель GF(2)',
  state:function(){return {lv:'NV9',N:S.N,cur:S.cur.slice(),moves:S.moves,min:S.min,limit:S.limit,lost:S.lost,dead:S.dead,won:S.won,stars:S.stars}},
  tapSwitch:tapSwitch,
  solve:solveLights,
  moves:function(){return S.moves}
 }};
})();
window.NV9=NV9;

/* ============ NMILK · МОЛОЧНЫЙ ДВОР · НОЧЬ · ПЕРЕЛИВ БАКОВ ============
   Классическая задача на отмер: три бака, тап = перелить «до края
   или до дна». Минимум считает BFS по состояниям — лимит честный. */
var NMILK=(function(){
 var S={caps:[8,5,3],vol:[8,0,0],goal:[4,4,0],min:0,limit:0,moves:0,lost:0,dead:false,won:false,stars:0,idx:0,variant:0,n:8};
 var MOUNTED=false,T={};
 /* лестница 8–14 (li 0..6): баки растут, цель хитрее.
    Все цели ПРОВЕРЕНЫ BFS: достижимость и минимум указан в комментарии.
    Решатель на устройстве игрока пересчитывает минимум сам. */
 var SPECS=[
  {caps:[8,5,3], goals:[[2,5,1],[4,4,0],[6,0,2]]},   /* li 0 · мин 4/7/4 */
  {caps:[8,5,3], goals:[[1,5,2],[7,1,0],[4,1,3]]},   /* li 1 · мин 5/6/7 */
  {caps:[10,6,5],goals:[[3,6,1],[7,0,3],[2,3,5]]},   /* li 2 · мин 5/7/9 */
  {caps:[12,8,5],goals:[[8,4,0],[3,8,1],[6,1,5]]},   /* li 3 · мин 4/6/8 */
  {caps:[12,8,5],goals:[[3,4,5],[6,6,0],[11,1,0]]},  /* li 4 · мин 5/7/8 */
  {caps:[16,9,7],goals:[[5,4,7],[4,9,3],[6,3,7]]},   /* li 5 · мин 6/8/11 */
  {caps:[16,9,7],goals:[[3,9,4],[10,6,0],[3,6,7]]}   /* li 6 · мин 9/11/10 */
 ];
 function tune(li){li=Math.max(0,Math.min(6,li|0));return SPECS[li]}
 function $(id){return document.getElementById(id)}
 /* решатель BFS: состояние = объёмы в баках, переход = перелив.
     Кодировка key() захватывает баки < 64 т (v1,v2 < 64) — при баках
     больше расширить множители (аудит 5.0.18, NOTE N1). */
 function bfsMin(caps,start,goal){
  function key(v){return v[0]*4096+v[1]*64+v[2]}
  var q=[[start,0]],i=0,seen={};seen[key(start)]=1;
  while(i<q.length){
   var st=q[i++],v=st[0],d=st[1];
   if(v[0]===goal[0]&&v[1]===goal[1]&&v[2]===goal[2])return d;
   for(var a=0;a<3;a++)for(var b=0;b<3;b++){
    if(a===b)continue;
    var t=Math.min(v[a],caps[b]-v[b]);
    if(t<=0)continue;
    var w=v.slice();w[a]-=t;w[b]+=t;
    var kk=key(w);
    if(!seen[kk]){seen[kk]=1;q.push([w,d+1])}
   }
  }
  return -1;
 }
 function hint(msg,ok){var h=$('phint');if(h&&!h.hasAttribute('data-fe-dummy')){h.textContent=msg;h.style.color=ok?'#2e7d4f':'#c2410c'}}
 function flash(html,win){var b=$('pal');if(!b||b.hasAttribute('data-fe-dummy'))return;b.innerHTML=html;b.className='pal'+(win?' win':'');b.style.display='block';
  if(T.b)clearTimeout(T.b);
  T.b=setTimeout(function(){if(!S.dead&&!S.won)b.style.display='none'},2400)}
 function tankSVG(i){
  var cap=S.caps[i],vol=S.vol[i];
  var W=104,H=118,top=9,bh=H-top-4;
  var fh=Math.round(bh*vol/cap),y=H-4-fh;
  var s='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">';
  s+='<rect x="4" y="4" width="'+(W-8)+'" height="'+(H-8)+'" rx="10" fill="#ffffff" stroke="#5a6b85" stroke-width="3"/>';
  /* риски каждые 1 т */
  for(var t2=1;t2<cap;t2++){
   var ty=H-4-Math.round(bh*t2/cap);
   s+='<line x1="8" y1="'+ty+'" x2="16" y2="'+ty+'" stroke="#8fa3c8" stroke-width="2"/>';
  }
  if(fh>0)s+='<rect x="8" y="'+y+'" width="'+(W-16)+'" height="'+fh+'" rx="5" fill="#bfe3ff" stroke="#7fb2d8" stroke-width="1.5"/>';
  s+='<rect x="4" y="4" width="'+(W-8)+'" height="'+(H-8)+'" rx="10" fill="none" stroke="#5a6b85" stroke-width="3"/>';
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
   $('pshT').textContent='ПАРТИЯ ОТМЕРЕНА РОВНО — ОТГРУЗКА ГОТОВА';
   $('pshS').textContent='баки по цели • звёзды: '+S.stars+'/3';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:44px">&#129371;</div><div style="color:#2e7d4f;font-weight:800;margin-top:8px">НОЧНАЯ ПАРТИЯ СОБРАНА • СМЕНА СДАНА</div></div>';
   paintLeg();
   return;
  }
  if(S.dead){
   $('pshT').textContent='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА';
   $('pshS').textContent='жми «СБРОС» — те же баки, раскладка решаемая';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:40px">&#10227;</div><div style="color:#c2410c;font-weight:800;margin-top:8px">ХОДОВ: '+S.moves+' • ЛИМИТ: '+S.limit+'</div></div>';
   return;
  }
  var names=['ПРИЁМКА','ДОБАВКА','ОТГРУЗКА'],html='<div class="ntanks">';
  for(var i=0;i<3;i++){
   html+='<div class="ntank"><div class="tankbox">'+tankSVG(i)+'</div>'+
    '<div class="ntl">БАК '+(i+1)+' • '+names[i]+' • '+S.caps[i]+' т</div>'+
    '<div class="ntv">сейчас: '+S.vol[i]+' из '+S.caps[i]+' т</div></div>';
  }
  html+='</div><div class="npours">';
  var pairs=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]];
  pairs.forEach(function(p){
   var can=S.vol[p[0]]>0&&S.vol[p[1]]<S.caps[p[1]];
   html+='<button class="npour'+(can?'':' off')+'" data-p="'+p[0]+'-'+p[1]+'" title="перелить из бака '+(p[0]+1)+' в бак '+(p[1]+1)+' (до края или до дна)">ИЗ '+(p[0]+1)+' &#8594; В '+(p[1]+1)+'</button>';
  });
  html+='</div>';
  f.innerHTML=html;
  var bs=f.querySelectorAll('.npour');
  for(var k=0;k<bs.length;k++)(function(btn){
   btn.addEventListener('pointerdown',function(e){e.preventDefault();tapPour(+btn.dataset.p.split('-')[0],+btn.dataset.p.split('-')[1])});
  })(bs[k]);
  paintLeg();
 }
 function paintLeg(){
  var lg=$('plegend');
  if(!lg||lg.hasAttribute('data-fe-dummy'))return;
  lg.innerHTML='<span class="nleg">ЦЕЛЬ ЛИСТА: <b>Б1 '+S.goal[0]+' т • Б2 '+S.goal[1]+' т • Б3 '+S.goal[2]+' т</b></span>';
 }
 function tapPour(a,b){
  if(!MOUNTED||S.dead||S.won)return;
  var t=Math.min(S.vol[a],S.caps[b]-S.vol[b]);
  if(t<=0){hint('переливать некуда — бак пуст или приёмник полон',false);return}
  S.vol[a]-=t;S.vol[b]+=t;S.moves++;
  if(window.FEcore)FEcore.sfx('click');
  if(S.vol[0]===S.goal[0]&&S.vol[1]===S.goal[1]&&S.vol[2]===S.goal[2]){
   S.won=true;S.stars=S.moves<=S.min?3:(S.moves<=S.min+2?2:1);paint();
   flash('СМЕНА СДАНА • '+S.stars+' &#9733;<small>переливов: '+S.moves+' • минимум решателя: '+S.min+'</small>',true);
   pWin();
   if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · НОЧЬ · ПЕРЕЛИВ БАКОВ');
   return;
  }
  if(FEcore.afterMoves(S.moves,S.limit)){
   S.dead=true;paint();
   flash('ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>переливов: '+S.moves+' • лимит: '+S.limit+' • жми «СБРОС»</small>',false);
   return;
  }
  paint();
  hint('перелил '+t+' т — сверяй с целью из листа',false);
 }
 function init(){
  var sp=tune(S.idx);
  S.caps=sp.caps;
  S.vol=[sp.caps[0],0,0];
  /* цель: первый кандидат (с ротацией от эпохи сброса), у которого
     BFS даёт содержательный минимум 3..15 — всегда решаемо */
  var pick=null,off=S.variant%sp.goals.length;
  /* 5.0.18-аудит M2: явный выбор цели — недостижимые пропускаем,
     берём первую с содержательным минимумом 3..15; если таких нет —
     самая дальняя достижимая. Хитрых веток больше нет. */
  var bestReach=null;
  for(var g2=0;g2<sp.goals.length;g2++){
   var gl=sp.goals[(off+g2)%sp.goals.length];
   var m=bfsMin(S.caps,S.vol,gl);
   if(m<0)continue;
   if(!bestReach||m>bestReach.min)bestReach={goal:gl,min:m};
   if(m>=3&&m<=15){pick={goal:gl,min:m};break}
  }
  if(!pick)pick=bestReach||{goal:[4,4,0],min:bfsMin(S.caps,S.vol,[4,4,0])};
  S.goal=pick.goal;S.min=pick.min;S.limit=S.min+4;
  S.moves=0;S.lost=0;S.dead=false;S.won=false;S.stars=0;
  $('pshT').textContent='ПЕРЕЛИВ БАКОВ: СОБЕРИ ПАРТИЮ ПО ЦЕЛИ ИЗ ЛИСТА';
  $('pshS').textContent='ночной лист • тап = перелить «до края или до дна» • баки '+S.caps[0]+'/'+S.caps[1]+'/'+S.caps[2]+' т • лимит: минимум решателя +4';
  paint();
 }
 function mount(el,opt){
  MOUNTED=true;S.idx=opt.li||0;S.variant=opt.variant||0;S.n=opt.n||8;
  window.N_ENSURE_CSS();
  var sp=tune(S.idx);
  pSkel(el,'МОЛОЧНЫЙ ДВОР • ☾ ПЕРЕЛИВ БАКОВ • СМЕНА '+S.n,
   'ночной лист • ночная отливка партии • уровень '+(S.idx+1)+'/7 • баки '+sp.caps[0]+' / '+sp.caps[1]+' / '+sp.caps[2]+' т',
   'НОЧНОЙ ЛИСТ • ФЕ-04 • ПЕРЕЛИВ БАКОВ • 1:1');
  init();
  $('pbros').addEventListener('click',function(){init()});
  setTimeout(function(){pFit(el)},30);
 }
 function unmount(){MOUNTED=false;if(T.b)clearTimeout(T.b)}
 function fit(){pFit(document.getElementById('hroot'))}
 return {mount:mount,unmount:unmount,fit:fit,__t:{
  version:'5.0.18 N4 · NMILK перелив баков · 7 уровней · решатель BFS',
  state:function(){return {lv:'NMILK',caps:S.caps.slice(),vol:S.vol.slice(),goal:S.goal.slice(),moves:S.moves,min:S.min,limit:S.limit,lost:S.lost,dead:S.dead,won:S.won,stars:S.stars}},
  tapPour:tapPour,
  bfs:bfsMin,
  moves:function(){return S.moves}
 }};
})();
window.NMILK=NMILK;

/* ============ NSTEEL · СТАЛЬГРАД · НОЧЬ · ПОРЯДОК ЗАКАЛОК ============
   Логика следствий: на листе техправила «А — только после Б».
   Выставь все операции в допустимом порядке; ошибка — ход списан.
   Минимум = число операций (честно), лимит = операции + 4. */
var NSTEEL=(function(){
 var POOL=['ПЛАВКА','РАЗЛИВ','ПРОКАТ','ОТЖИГ','ЗАКАЛКА','ОТПУСК','ПРАВКА','ШЛИФОВКА','КОНТРОЛЬ ОТК','КЛЕЙМО','УПАКОВКА','ОТГРУЗКА'];
 var S={N:5,ops:[],deps:[],done:[],order:[],moves:0,min:0,limit:0,lost:0,dead:false,won:false,stars:0,idx:0,variant:0,n:8};
 var MOUNTED=false,T={};
 /* лестница 8–14 (li 0..6): операций 5..11, правил больше */
 function tune(li){
  li=Math.max(0,Math.min(6,li|0));
  return {N:5+li,extra:li<2?0:(li<5?2:3)};
 }
 function $(id){return document.getElementById(id)}
 function hint(msg,ok){var h=$('phint');if(!h||h.hasAttribute('data-fe-dummy'))return;h.textContent=msg;h.style.color=ok?'#2e7d4f':'#c2410c'}
 function flash(html,win){var b=$('pal');if(!b||b.hasAttribute('data-fe-dummy'))return;b.innerHTML=html;b.className='pal'+(win?' win':'');b.style.display='block';
  if(T.b)clearTimeout(T.b);
  T.b=setTimeout(function(){if(!S.dead&&!S.won)b.style.display='none'},2400)}
 function depsOf(i){
  var out=[],k;
  for(k=0;k<S.deps.length;k++)if(S.deps[k][0]===i)out.push(S.deps[k][1]);
  return out;
 }
 function ready(i){
  var d=depsOf(i);
  for(var k=0;k<d.length;k++)if(!S.done[d[k]])return false;
  return true;
 }
 function paint(){
  $('ppMoves').textContent='ХОДОВ '+S.moves;
  $('ppLimit').textContent='ЛИМИТ '+S.limit+' • МИНИМУМ '+S.min;
  var pl=$('ppLost');
  if(S.lost>0){pl.style.display='';pl.textContent='ПОТЕРЯНО ХОДОВ: '+S.lost}else pl.style.display='none';
  var f=$('pfield');
  if(S.won){
   $('pshT').textContent='НАРЯД СОБРАН ПО ТЕХПРАВИЛАМ — ПЕЧЬ ГОТОВА';
   $('pshS').textContent='цепочка без нарушений • звёзды: '+S.stars+'/3';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:44px">&#128293;</div><div style="color:#2e7d4f;font-weight:800;margin-top:8px">НАРЯД УТВЕРЖДЁН • СМЕНА СДАНА</div></div>';
   paintLeg();
   return;
  }
  if(S.dead){
   $('pshT').textContent='ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА';
   $('pshS').textContent='жми «СБРОС» — те же правила, порядок существует';
   f.innerHTML='<div style="text-align:center;padding:26px 0"><div style="font-size:40px">&#10227;</div><div style="color:#c2410c;font-weight:800;margin-top:8px">ХОДОВ: '+S.moves+' • ЛИМИТ: '+S.limit+'</div></div>';
   return;
  }
  var html='<div class="nrules">';
  S.deps.forEach(function(d){
   html+='<div class="nrl">&#8226; <b>'+S.ops[d[0]].name+'</b> — только после <b>'+S.ops[d[1]].name+'</b></div>';
  });
  html+='</div><div class="nops">';
  S.disp.forEach(function(ix,k){
   var op=S.ops[ix],cls='nop'+(S.done[ix]?' done':(ready(ix)?' ready':''));
   html+='<button class="'+cls+'" data-i="'+ix+'" title="'+(S.done[ix]?'операция в наряде':(ready(ix)?'«'+op.name+'» — можно ставить в наряд':'«'+op.name+'» — сначала выполни правила из листа'))+'">'+op.name+'</button>';
  });
  html+='</div>';
  f.innerHTML=html;
  var bs=f.querySelectorAll('.nop');
  for(var k2=0;k2<bs.length;k2++)(function(btn){
   btn.addEventListener('pointerdown',function(e){e.preventDefault();tapOp(+btn.dataset.i)});
  })(bs[k2]);
  paintLeg();
 }
 function paintLeg(){
  var lg=$('plegend');
  if(!lg||lg.hasAttribute('data-fe-dummy'))return;
  if(!S.order.length){lg.innerHTML='<span class="nleg">НАРЯД ПУСТ • ставь операции по техправилам</span>';return}
  lg.innerHTML='<span class="nleg">НАРЯД: <b>'+S.order.map(function(ix,k){return (k+1)+'. '+S.ops[ix].name}).join(' &#8594; ')+'</b></span>';
 }
 function tapOp(i){
  if(!MOUNTED||S.dead||S.won)return;
  if(S.done[i])return;
  if(!ready(i)){
   S.moves++;S.lost++;
   if(window.FEcore)FEcore.sfx('err');
   var miss=depsOf(i).filter(function(j){return !S.done[j]}).map(function(j){return '«'+S.ops[j].name+'»'});
   if(FEcore.afterMoves(S.moves,S.limit)){
    S.dead=true;paint();
    flash('ЛИМИТ ХОДОВ ИСЧЕРПАН — СМЕНА ПРОВАЛЕНА<small>ходов: '+S.moves+' • лимит: '+S.limit+' • жми «СБРОС»</small>',false);
    return;
   }
   flash('НЕ ПО ТЕХПРАВИЛАМ — ХОД СПИСАН<small>сначала: '+miss.join(', ')+' • потеряно ходов: '+S.lost+'</small>',false);
   paint();
   return;
  }
  S.done[i]=true;S.order.push(i);S.moves++;
  if(window.FEcore)FEcore.sfx('place');
  if(S.order.length>=S.N){
   S.won=true;S.stars=S.moves<=S.min?3:(S.moves<=S.min+2?2:1);paint();
   flash('СМЕНА СДАНА • '+S.stars+' &#9733;<small>ходов: '+S.moves+' • минимум: '+S.min+' • ошибок: '+S.lost+'</small>',true);
   pWin();
   if(window.HR)HR.win(S.stars,'СМЕНА СДАНА · НОЧЬ · ПОРЯДОК ЗАКАЛОК');
   return;
  }
  paint();
  hint(S.ops[i].name+' — в наряде',true);
 }
 function init(){
  var t=tune(S.idx);
  S.N=t.N;
  var r=FEcore.rng(9411+S.idx*167+S.variant);
  S.ops=[];for(var i=0;i<S.N;i++)S.ops.push({i:i,name:POOL[i]});
  S.deps=[];
  /* базовая цепочка: у каждой операции (кроме первой) есть предшественник */
  for(i=1;i<S.N;i++)S.deps.push([i,Math.floor(r()*i)]);
  /* дополнительные правила — больше чтения листа */
  var added=0,guard=0;
  while(added<t.extra&&guard<40){
   guard++;
   var a=1+Math.floor(r()*(S.N-1)),b2=Math.floor(r()*a);
   var dup=false;
   for(var k=0;k<S.deps.length;k++)if(S.deps[k][0]===a&&S.deps[k][1]===b2){dup=true;break}
   if(!dup){S.deps.push([a,b2]);added++}
  }
  S.deps.sort(function(x,y){return x[0]-y[0]||x[1]-y[1]});
  S.done=[];for(i=0;i<S.N;i++)S.done.push(false);
  S.order=[];
  S.disp=[];
  var idxs=[];for(i=0;i<S.N;i++)idxs.push(i);
  for(var k2=idxs.length-1;k2>0;k2--){var j=Math.floor(r()*(k2+1)),tp=idxs[k2];idxs[k2]=idxs[j];idxs[j]=tp}
  S.disp=idxs;
  S.min=S.N;S.limit=S.N+4;
  S.moves=0;S.lost=0;S.dead=false;S.won=false;S.stars=0;
  $('pshT').textContent='ПОРЯДОК ЗАКАЛОК: СОБЕРИ НАРЯД ПО ТЕХПРАВИЛАМ';
  $('pshS').textContent='ночной лист • '+S.N+' операций • '+S.deps.length+' правил на листе • ошибка списывает ход • лимит: операций + 4';
  paint();
 }
 function mount(el,opt){
  MOUNTED=true;S.idx=opt.li||0;S.variant=opt.variant||0;S.n=opt.n||8;
  window.N_ENSURE_CSS();
  var t=tune(S.idx);
  pSkel(el,'СТАЛЬГРАД • ☾ ПОРЯДОК ЗАКАЛОК • СМЕНА '+S.n,
   'ночной лист • ночной наряд для печи • уровень '+(S.idx+1)+'/7 • '+t.N+' операций',
   'НОЧНОЙ ЛИСТ • ФЕ-05 • ПОРЯДОК ЗАКАЛОК • 1:1');
  init();
  $('pbros').addEventListener('click',function(){init()});
  setTimeout(function(){pFit(el)},30);
 }
 function unmount(){MOUNTED=false;if(T.b)clearTimeout(T.b)}
 function fit(){pFit(document.getElementById('hroot'))}
 return {mount:mount,unmount:unmount,fit:fit,__t:{
  version:'5.0.18 N4 · NSTEEL порядок закалок · 7 уровней · топология',
  state:function(){return {lv:'NSTEEL',N:S.N,deps:S.deps.map(function(d){return d.slice()}),doneN:S.order.length,order:S.order.slice(),moves:S.moves,min:S.min,limit:S.limit,lost:S.lost,dead:S.dead,won:S.won,stars:S.stars}},
  tapOp:tapOp,
  ready:ready,
  moves:function(){return S.moves}
 }};
})();
window.NSTEEL=NSTEEL;
