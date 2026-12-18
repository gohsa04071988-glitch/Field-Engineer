/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0.17 · factories.js
   5 заводов. В 5.0.12 поменян ТОЛЬКО ЦЕХ №2 · ХРОНОС-М:
   смены 8–15 — одобренные механики (день-мастер / день-инженер /
   ночь-мастер / ночь-инженер, 15 смен = 7 + 4 + 4).
   Остальные цеха — ровно как были: 21 смена = 7+7+7.
   Смена 1 каждого завода — точная конфигурация одобренной болванки v8.
   Смены 2–21 (у Хроноса 2–7) строит детерминированный генератор.
   ЭПОХА СБРОСА (vi_reset_epoch_v1): после сброса раскладки новые;
   у новых цехов Хроноса раскладка = смена + эпоха (вариант 0 —
   точные раскладки одобренных болванок 12/13/14).
   ============================================================ */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.factories=16;/*страж версии*/

/* ---------- этапы сложности: 21 смена завода = 7+7+7 ----------
   5.0.12: у Хроноса-М (цех №2) своя лестница — 15 смен = 7+4+4
   по одобренному переносу (новичок как был, мастер 8–11, инженер 12–15). */
var TIERS=[
 {name:'НОВИЧОК',cls:'nov',a:1,b:7},
 {name:'МАСТЕР',cls:'mas',a:8,b:14},
 {name:'ИНЖЕНЕР',cls:'eng',a:15,b:21}
];
var TIERS2=[
 {name:'НОВИЧОК',cls:'nov',a:1,b:7},
 {name:'МАСТЕР',cls:'mas',a:8,b:11},
 {name:'ИНЖЕНЕР',cls:'eng',a:12,b:15}
];
function tiersOf(fk){return (fk==='f1'||fk==='f2')?TIERS2:TIERS}
function maxN(fk){return (fk==='f1'||fk==='f2')?15:21}
function doneN(fk){return (fk==='f1'||fk==='f2')?16:22}
function tierOf(n,fk){
 n=Math.max(1,Math.min(21,n|0));
 var T=(fk==='f1'||fk==='f2')?TIERS2:TIERS;
 for(var i=0;i<T.length;i++){if(n<=T[i].b)return T[i]}
 return T[T.length-1];
}

/* ---------- конфиг заводов ---------- */
var FACT={
 f1:{name:'Сладкий штамп',scene:'scene-sweet',cls:'',band:1,stripes:1,step:90,
  start:{kind:'oven',x:75,label:'ПЕЧЬ'},end:{kind:'dock',x:1205,label:'СЛОТ ОТГРУЗКИ'},
  dimsT:[['ЛЕНТА B=560',180,140],['ОПОРНЫЙ РЯД — 8',830,120]],
  stampT:'ФЕ-01 • НОЧНАЯ СМЕНА • ЛИНИЯ ГЛАЗИРОВКИ • ЛИСТ 1 • МАСШТАБ 1:1',
  dot:'#e2849b',
  dayArt:function(i){return svgStick(['#ff9fb6','#9be09b','#9ecbff','#ffd166'][i%4])},
  dayArtAlt:function(i){return svgStick(['#ff9fb6','#9be09b','#9ecbff','#ffd166'][i%4],'L')},
  bpArt:function(){return bpStick()},
  bpArtAlt:function(){return bpStick('L')},
  propColor:'#7a4a55',
  story:{who:'worker',name:'РАБОЧИЙ · НОЧНАЯ СМЕНА',text:'«Лента встала в ночь. Сомова уходила последняя — больше никто не признавался.»'}},
 f2:{name:'Хронос-М',scene:'scene-chrono',cls:'gearf',line:1,lw:2,step:45,
  start:{kind:'shaft',x:75,label:'ГЛАВНЫЙ ВАЛ'},end:{kind:'exit',x:1205,label:'ВЫХОД'},
  dimsT:[['МОДУЛЬ 140',170,360],['Z=12',820,120]],
  stampT:'ФЕ-02 • НОЧНАЯ СМЕНА • ЦЕХ ШЕСТЕРЁН • ЛИСТ 1 • МАСШТАБ 1:1',
  dot:'#d4a437',
  dayArt:function(i){return svgGear({teeth:8+(i%3),body:i%2?'#d4a437':'#c9962f',rim:i%2?'#a97f2a':'#8a6420',hub:'#6e4f16',stroke:'#5c4312',phase:(i%2)*22.5})},
  bpArt:function(i){return bpGear((i%2)*22.5)},
  propColor:'#6e5416',
  story:{who:'worker2',name:'ЧАСОВЩИК · ШЁПОТОМ',text:'«В ящик смены Сомовой кто-то подложил записку. Прочитал — и ночь не сплю.»'}},
 f3:{name:'Вольтаж-9',scene:'scene-voltage',cls:'',line:1,lw:3,wires:1,step:90,
  start:{kind:'lever',x:75,label:'РУБИЛЬНИК'},end:{kind:'machine',x:1205,label:'СТАНОК'},
  dimsT:[['U=380',180,560],['L=1120',760,170]],
  stampT:'ФЕ-03 • НОЧНАЯ СМЕНА • ЦЕХ ЭЛЕКТРИКИ • ЛИСТ 1 • МАСШТАБ 1:1',
  dot:'#7fa8c9',
  dayArt:function(i,kind){return kind==='E'?svgCableE(['#d0352c','#2f6fd6','#2ea44f','#e2a600'][i%4]):svgCableH(['#d0352c','#2f6fd6','#2ea44f','#e2a600'][i%4])},
  dayArtAlt:function(i,dir,kind){return this.dayArt(i,dir,kind==='E'?'S':'E')},
  bpArt:function(i,kind){return bpCable(kind)},
  bpArtAlt:function(i,dir,kind){return bpCable(kind==='E'?'S':'E')},
  propColor:'#4a5568',
  story:{who:'worker',name:'ЭЛЕКТРИК · НОЧНАЯ СМЕНА',text:'«Кто-то правил схему уже после подписи мастера. В архиве стоит чужая распечатка.»'}},
 f4:{name:'Молочный Двор',scene:'scene-milk',cls:'',band:1,stripes:1,bw:40,step:90,
  start:{kind:'truck',x:75,label:'ПРИЁМКА'},end:{kind:'dock',x:1205,label:'ОТГРУЗКА'},
  dimsT:[['ПАРТИЯ 40 ШТ',170,190],['L=980',830,330]],
  stampT:'ФЕ-04 • НОЧНАЯ СМЕНА • МОЛОЧНЫЙ ЦЕХ • ЛИСТ 1 • МАСШТАБ 1:1',
  dot:'#9fc3e0',
  dayArt:function(i){return svgCheese('f4'+i,['#7fb3e0','#e08fb3','#8fd0a0','#e2b57e'][i%4],0)},
  dayArtAlt:function(i){return svgCheese('f4'+i+'b',['#7fb3e0','#e08fb3','#8fd0a0','#e2b57e'][i%4],180)},
  bpArt:function(i){return bpCheese('f4'+i,0)},
  bpArtAlt:function(i){return bpCheese('f4'+i+'b',180)},
  propColor:'#6a86a8',
  story:{who:'worker2',name:'СТОРОЖ · НОЧНАЯ СМЕНА',text:'«В журнале смен вырвана страница — именно ночной. Кому надо было прятать одну ночь?»'}},
 f5:{name:'Стальград',scene:'scene-steel',cls:'',line:1,lw:12,step:90,
  start:{kind:'boiler',x:75,label:'КОТЁЛ'},end:{kind:'dock',x:1205,label:'ОТГРУЗКА'},
  dimsT:[['Dy=100',180,560],['P=6 атм',830,170]],
  stampT:'ФЕ-05 • НОЧНАЯ СМЕНА • СТАЛЬНЫЙ ЦЕХ • ЛИСТ 1 • МАСШТАБ 1:1',
  dot:'#8f959c',
  dayArt:function(i,kind){return kind==='E'?svgPipeE(i%2?'#767c84':'#8a9097',i%2?'#9ba1a8':'#b0b6bd'):svgPipeH(i%2?'#767c84':'#8a9097',i%2?'#9ba1a8':'#b0b6bd')},
  dayArtAlt:function(i,dir,kind){return this.dayArt(i,dir,kind==='E'?'S':'E')},
  bpArt:function(i,kind){return bpPipe(kind)},
  bpArtAlt:function(i,dir,kind){return bpPipe(kind==='E'?'S':'E')},
  propColor:'#3d434b',
  story:{who:'worker',name:'ПРОКАТЧИК · НОЧНАЯ СМЕНА',text:'«Ночью в цехе управления горел свет. Контур путали оттуда. Дальше — сам.»'}}
};

/* ---------- смена 1: точные конфигурации болванки v8 ---------- */
var L1CONF={
 f1:{cells:[[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1]],
  targets:[0,0,0,0,0,0,0,0],offs:[0,1,0,3,1,0,3,0],step:90,
  dims:[['ЛЕНТА B=560',180,140],['ОПОРНЫЙ РЯД — 8',830,120],['СМЕНА 1 · ОБУЧЕНИЕ',500,108]]},
 f2:{cells:[[0,2],[1,2],[2,2],[2,1],[3,1],[4,1],[4,0],[5,0],[6,0]],
  targets:[0,0,0,0,0,0,0,0,0],offs:[1,0,0,0,2,0,0,0,1],step:45,
  dims:[['МОДУЛЬ 140',170,360],['Z=12',820,120]]},
 f3:{cells:[[0,3],[1,3],[2,3],[2,2],[3,2],[3,1],[4,1],[5,1],[6,1]],
  targets:[0,0,90,270,0,270,0,0,0],offs:[0,1,0,0,0,0,2,0,1],step:90,
  dims:[['U=380',180,560],['L=1120',760,170]]},
 f4:{cells:[[0,1],[1,1],[2,1],[2,2],[3,2],[4,2],[5,2],[6,2]],
  targets:[0,0,90,0,0,0,0,0],offs:[0,0,1,0,0,0,1,0],step:90,
  dims:[['ПАРТИЯ 40 ШТ',170,190],['L=980',830,330]]},
 f5:{cells:[[0,3],[1,3],[2,3],[2,2],[3,2],[4,2],[4,1],[5,1],[6,1]],
  targets:[0,0,90,270,0,90,270,0,0],offs:[0,0,1,0,0,1,0,0,2],step:90,
  dims:[['Dy=100',180,560],['P=6 атм',830,170]]}
};

/* ---------- детерминированный сид (+ эпоха сброса: после сброса раскладки новые) ---------- */
/* ГПСЧ — единый: window.FEcore.rng (fe_core.js 5.0.17) */
function resetEpoch(){try{return (+localStorage.getItem('vi_reset_epoch_v1'))||0}catch(e){return 0}}
function lvlSeed(fk,n){return 1013904223+fk.charCodeAt(1)*7919+n*104729+resetEpoch()*304250263}

/* ---------- маршрут: 4 формы вместо одной «кишки» ----------
   желоб (как в болванке), лестница, скоба (туда-обратно), змейка в три ряда.
   Любая форма — цепочка соседних клеток: колонки 0–7, ряды 0–3,
   длина 8..(8+vmax) — обещания карточек этапов в меню не ломаются. */
function genRoute(rnd,vmax){
 var pick=rnd(),cells=null;
 if(pick<0.28)cells=shGutter(rnd,vmax);
 else if(pick<0.52)cells=shStairs(rnd,vmax);
 else if(pick<0.78)cells=shHose(rnd,8,8+vmax);
 else cells=shSnake(rnd,8,8+vmax);
 if(!cells)cells=shGutter(rnd,vmax);
 return cells;
}
function shGutter(rnd,vmax){
 var r0=1+Math.floor(rnd()*2),cells=[[0,r0]],r=r0,V=0,c,d,dirs;
 for(c=1;c<=7;c++){
  if(c>1&&V<vmax&&rnd()<0.62){
   dirs=[];
   if(r>0)dirs.push(-1);
   if(r<3)dirs.push(1);
   if(dirs.length){d=dirs[Math.floor(rnd()*dirs.length)];cells.push([c-1,r+d]);r+=d;V++}
  }
  cells.push([c,r]);
 }
 return cells;
}
function shStairs(rnd,vmax){
 var k=Math.min(vmax,3,1+Math.floor(rnd()*3));
 var down=rnd()<0.5;
 var r0=down?Math.min(3-k,1+Math.floor(rnd()*2)):Math.max(k,1+Math.floor(rnd()*2));
 var r=r0,cells=[[0,r0]],i;
 for(i=0;i<k;i++){cells.push([i,r+(down?1:-1)]);r+=down?1:-1;cells.push([i+1,r])}
 for(i=k+1;i<=7;i++)cells.push([i,r]);
 return cells;
}
function shHose(rnd,Nmin,Nmax){
 var N=Nmin+Math.floor(rnd()*(Nmax-Nmin+1));
 var aMin=Math.ceil((N-1)/2),aMax=Math.min(8,N-3);
 if(aMax<aMin)return null;
 var a=aMin+Math.floor(rnd()*(aMax-aMin+1));
 var b=N-1-a;
 if(b<2||b>a-1)return null;
 var r1=1+Math.floor(rnd()*2),d=rnd()<0.5?-1:1;
 if(r1+d<0||r1+d>3)d=-d;
 var r2=r1+d,cells=[],c;
 for(c=0;c<a;c++)cells.push([c,r1]);
 cells.push([a-1,r2]);
 for(c=a-2;c>=a-1-b;c--)cells.push([c,r2]);
 return cells;
}
function shSnake(rnd,Nmin,Nmax){
 var N=Nmin+Math.floor(rnd()*(Nmax-Nmin+1));
 var a=2+Math.floor(rnd()*3); /* 2..4 */
 var bMin=Math.max(2,Math.ceil((N-8)/2));
 var bMax=Math.min(4,a-1,N-3-a); /* c>=2 */
 if(bMax<bMin)return null;
 var b=bMin+Math.floor(rnd()*(bMax-bMin+1));
 var c=N-1-a-b;
 if(c<2||a-b<0||a-b+c>7)return null;
 var down=rnd()<0.5;
 var r1=down?(rnd()<0.5?0:1):(rnd()<0.5?2:3);
 var r2=down?r1+1:r1-1,r3=down?r1+2:r1-2;
 if(r3<0||r3>3)return null;
 var cells=[],col;
 for(col=0;col<a;col++)cells.push([col,r1]);
 for(col=a-1;col>=a-b;col--)cells.push([col,r2]);
 cells.push([a-b,r3]);
 for(col=a-b+1;col<=a-b+c;col++)cells.push([col,r3]);
 return cells; /* a + b + 1 + c = N */
}

/* целевые повороты: вдоль выхода маршрута. Ход влево — та же горизонтальная
   деталь, что и вправо (0), ход вниз/вверх — повёрнутая (90).
   Последняя клетка продолжает направление входа. */
function targetsFor(fk,cells){
 var t=[],i,d2;
 for(i=0;i<cells.length;i++){
  if(fk==='f1'||fk==='f2'){t.push(0);continue}
  if(i===cells.length-1){
   var pv=cells[i-1];
   d2=(pv[0]!==cells[i][0])?'H':((pv[1]<cells[i][1])?'D':'U');
  }else{
   var nxt=cells[i+1];
   d2=(nxt[0]>cells[i][0])?'R':(nxt[0]<cells[i][0])?'L':(nxt[1]>cells[i][1])?'D':'U';
  }
  t.push((d2==='D'||d2==='U')?90:0);
 }
 return t;
}

/* наружная точка на краю клетки — для печи/котла и отгрузки у концов маршрута */
function edgePt(cell,dir){
 var p=cc(cell[0],cell[1]);
 if(dir==='R')return [p[0]+70,p[1]];
 if(dir==='L')return [p[0]-70,p[1]];
 if(dir==='D')return [p[0],p[1]+70];
 return [p[0],p[1]-70];
}

/* ---------- сборка уровня ----------
   5.0.12: смены 8–15 Хроноса-М отдаются новым цехам (HR_* в engine.js):
   конфиг несёт номер смены, пояс и штамп; раскладку собирает
   модуль механики по сиду (смена + эпоха сброса). */
function buildLevel(fk,n){
 var f=FACT[fk],cfg,i;
 if(fk==='f2'&&n>=8){
  var tr=tiersOf('f2');
  var cls='eng';
  if(n<=11)cls='mas';
  return {n:n,hr:cls,dims:[],stamp:f.stampT.replace('ЛИСТ 1','ЛИСТ '+n)};
 }
 if(fk==='f1'&&n>=8){
  var cls1=(n<=11)?'mas':'eng';
  return {n:n,hr:cls1,dims:[],stamp:f.stampT.replace('ЛИСТ 1','ЛИСТ '+n)};
 }
 if(n===1){
  var c0=L1CONF[fk];
  cfg={cells:c0.cells.map(function(c){return c.slice()}),
       targets:c0.targets.slice(),offs:c0.offs.slice(),step:c0.step,dims:c0.dims.slice()};
 }else{
  var rnd=FEcore.rng(lvlSeed(fk,n));
  var vmax=Math.min(6,1+Math.floor((n-1)/3));
  var cells=genRoute(rnd,vmax);
  var targets=targetsFor(fk,cells);
  var N=cells.length;
  var tier=tierOf(n);
  /* механики этапа: Мастер — порядок от старта; Инженер — ржавчина + брак */
  var nr=0,nc=0;
  if(tier.cls==='eng'){nr=(fk==='f2')?2:1;nc=(fk==='f2')?0:1}
  var pool=[],skip={},q;
  for(i=1;i<N-1;i++)pool.push(i);
  for(i=pool.length-1;i>0;i--){var jj=Math.floor(rnd()*(i+1)),tp=pool[i];pool[i]=pool[jj];pool[jj]=tp}
  var take=function(){
   for(var s=0;s<pool.length;s++){
    var ix=pool[s];
    if(skip[ix]||skip[ix-1]||skip[ix+1])continue;
    skip[ix]=1;return ix;
   }
   return -1;
  };
  var choice=[],rusty=[];
  for(q=0;q<nc;q++){var ci=take();if(ci>=0)choice.push(ci)}
  for(q=0;q<nr;q++){var ri=take();if(ri>=0)rusty.push(ri)}
  var W=Math.min(2+Math.floor((n-1)/3),Math.floor(N*0.45));
  var idxs=[],maxoff=f.step===45?5:3,offs=[];
  for(i=0;i<N;i++){idxs.push(i);offs.push(0)}
  for(i=idxs.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),tmp=idxs[i];idxs[i]=idxs[j];idxs[j]=tmp}
  var cnt=0;
  for(i=0;i<idxs.length&&cnt<W;i++){
   var ix2=idxs[i];
   if(rusty.indexOf(ix2)>=0||choice.indexOf(ix2)>=0)continue;
   offs[ix2]=1+Math.floor(rnd()*maxoff);cnt++;
  }
  var dims=f.dimsT.concat([['СМЕНА '+n,640,618]]);
  cfg={cells:cells.map(function(c){return c.slice()}),targets:targets,offs:offs,step:f.step,dims:dims,
       order:tier.cls==='mas',rusty:rusty,choice:choice,
       propPts:{start:edgePt(cells[0],dirOf(cells[0],cells[1])),
                end:edgePt(cells[N-1],dirOf(cells[N-2],cells[N-1]))}};
 }
 /* P3 (5.0.17): уникальные механики — ВЕСЬ мастер-пояс смен 8-14 трёх заводов
    (в 5.0.13-5.0.16 была только первая смена 8). Уровень li = n-8 (0..6),
    сложность растёт внутри fe_pilots.js; смены 15-21 и все ночи — базовые цеха.
    Вольтаж-9 (f3) — «ПАМЯТЬ ЩИТКА», Молочный Двор (f4) — «РАЗВОДКА ТРУБ»,
    Стальград (f5) — «КОТЁЛ · ДАВЛЕНИЕ». */
 if(n>=8&&n<=14&&(fk==='f3'||fk==='f4'||fk==='f5')){
  cfg.pilot=(fk==='f3')?'fuses':(fk==='f4')?'pipes':'pressure';
 }
 cfg.n=n;
 cfg.stamp=f.stampT.replace('ЛИСТ 1','ЛИСТ '+n);
 /* 5.0.17: базовый цех днём не должен писать «НОЧНАЯ СМЕНА» на штампе */
 if(!(window.state&&state.night))cfg.stamp=cfg.stamp.replace('НОЧНАЯ СМЕНА','ДНЕВНАЯ СМЕНА');
 return cfg;
}
