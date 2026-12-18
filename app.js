/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0.18 · app.js
   Экраны, сохранения (vi_prog5), разряды и инструменты,
   МЕНЮ ЗАВОДОВ → КАРТА СМЕН (пояса, звёзды, замки),
   ночной режим строго по коду СОМОВА, ночной прогресс ОТДЕЛЬНЫЙ,
   сюжет только ночью, дело мастера, награды и переходы смен.
   НОВОЕ (5.0.18): ночью мастер-пояс 8-14 f3/f4/f5 — СВОИ ночные механики
   (fe_nights.js: ЩИТ ЗАЗЕМЛЕНИЯ / ПЕРЕЛИВ БАКОВ / ПОРЯДОК ЗАКАЛОК);
   текст ночной карты скажет об этом игроку. Прогресс ночи и ночной
   разговор — без изменений (код СОМОВА не тронут).
   НОВОЕ (5.0.16): ночной разговор после смены 11 ночью теперь реально
   показывается — щит getElementById-пустышка не глотал оверлей.
   НОВОЕ (5.0.17): ПОВТОР ЛЮБОЙ СДАННОЙ СМЕНЫ с карты (startShift больше
   не выбрасывает номер смены; можно пересдавать звёзды — прогресс не
   откатывается); после победы — кнопки «ДАЛЬШЕ ►» и «НА КАРТУ» (голый
   автопереход 1.6 с отменён); ошибки JS — один обработчик в fe_core.js.
   КОНТРАКТ repN (аудит 5.0.17): state.repN — «какую смену открыть»;
   mapProgress — «какая смена сдана». repN ставится ТОЛЬКО в startShift,
   сбрасывается во всех ветках победы (onWin) и всей навигации (renderAll,
   openFactory, parseHash, клики шапки) — рассинхрона нет. Победишь
   повтор (repN < сданных) — только «НА КАРТУ»; победишь текущую —
   «ДАЛЬШЕ ►» на следующую. Хуки: подписка FEcore.on('win',...) вместо
   monkey-patch FEonWin (см. fe_core.js секция 7).
   НОВОЕ (5.0.12): у цеха №2 Хронос-М лестница 15 смен (7+4+4)
   по одобренному переносу; награды цеха: смена 7 → прибор,
   смена 11 → значок мастера, смена 15 → разряд 3 + фазовый ключ;
   старый прогресс Хроноса аккуратно пересаживается на новую
   лестницу (никто не откатывается назад). Остальные цеха — как были.
   ============================================================ */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.app=20;/*страж версии*/

var state={scr:'main',night:false,mfk:'f1',repN:null,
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
 /* пересадка прогресса Хроноса-М на лестницу 15 смен (5.0.12):
    у завершивших старый инженерный пояс завод закрыт (16),
    у игравших раньше — смена сохранена, никто не откатывается */
 try{
  if(state.p.f1>16)state.p.f1=16;
  if(state.pn.f1>16)state.pn.f1=16;
  if(state.p.f2>16)state.p.f2=16;
  if(state.pn.f2>16)state.pn.f2=16;
  if(window.__viM15!==true){window.__viM15=true;save()} /* аудит 5.0.17: без deprecated arguments.callee */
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
  var f=FACT[k],gate=gateOf(k),lvl=state.p[k],M=maxN(k),done=lvl>=doneN(k);
  var cur=Math.min(lvl,M);
  var pct=done?100:Math.round((cur-1)/M*100);
  var d=document.createElement('div');d.className='mcard'+(gate?' lock':'');d.dataset.f=k;
  d.innerHTML='<div class="dot" style="background:'+f.dot+'55;border:2.5px solid '+f.dot+'">'+mIcon(k)+'</div>'+
  '<div style="flex:1;min-width:0"><b>'+f.name+'</b><span>'+
  (gate?'Цех №'+(i+1)+' • закрыт':'Цех №'+(i+1)+' • <i class="tn '+tierOf(cur,k).cls+'">'+(done?'СДАН':tierOf(cur).name)+'</i> • смена '+cur+'/'+M)+'</span>'+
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
 var fk=state.mfk,f=FACT[fk],M=maxN(fk);
 var cur=Math.min(mapProgress(fk),M),done=mapProgress(fk)>=doneN(fk);
 document.getElementById('mapTitle').textContent=f.name+' · КАРТА СМЕН';
 document.getElementById('mapSub').textContent=state.night
  ?'ночная смена · свой прогресс, отдельный от дня'
  :((fk==='f1'||fk==='f2')?'15 смен · 3 пояса · звёзды за каждую смену':'21 смена · 3 пояса · звёзды за каждую смену');
 var ml=document.getElementById('maplist');ml.innerHTML='';
 tiersOf(fk).forEach(function(t,ti){
  if(ti>0){var lk=document.createElement('div');lk.className='beltlink';ml.appendChild(lk)}
  var row=document.createElement('div');row.className='belt';
  var names={nov:'bNov',mas:'bMas',eng:'bEng'};
  var bh='<div class="beltname '+names[t.cls]+'"><b>'+t.name+'</b><span>СМЕНЫ '+t.a+'–'+t.b+'</span></div>';
  var stars=starArr(fk),nd='';
  for(var n=t.a;n<=t.b;n++){
   var cls,inner,star='',ttip='';
   if(done||n<cur){cls='done';star='<div class="nstars">'+starsStr(stars[n-1]||0)+'</div>';inner=String(n);ttip='Смена '+n+' сдана — тап: повтор и пересдача звёзд'}
   else if(n===cur&&!done){cls='cur';star='<div class="nstars">&mdash;</div>';inner=String(n)+'<div class="curb">СЕЙЧАС</div>';ttip='Смена '+n+' — текущая'}
   else{cls='lock';star='<div class="nstars">&mdash;</div>';inner=String(n)+'<div class="nlock">'+LOCK_SVG+'</div>'}
   nd+='<div class="node '+cls+'"><button class="ncirc" data-n="'+n+'" title="'+ttip+'">'+inner+'</button>'+star+'</div>';
  }
  row.innerHTML=bh+'<div class="nodes">'+nd+'</div>';
  ml.appendChild(row);
 });
 var ms=document.getElementById('mapstart');
 ms.textContent=done?'ВСЕ СМЕНЫ СДАНЫ · ПОВТОР СМЕНУ '+M:'НАЧАТЬ СМЕНУ '+cur+'/'+M;
 ms.style.display='inline-block';
 var note=document.getElementById('mapNote');
 if(state.night){
  note.innerHTML='Ночные звёзды — свои, дневные не трогаем: <b>день '+Math.min(state.p[state.mfk],M)+'/'+M+' · ночь '+cur+'/'+M+'</b><br>Мастер-пояс 8–14 ночью у Вольтаж-9, Молочного Двора и Стальграда — свои ночные механики: <b>ЩИТ ЗАЗЕМЛЕНИЯ / ПЕРЕЛИВ БАКОВ / ПОРЯДОК ЗАКАЛОК</b><br>Вход в ночь — по кодовому слову на лицевой · выход из ночи — <b>на лицевую</b><br>Тап по <b>сданной</b> ночной смене — повтор. Закроешь игру среди ночной смены — сама сессия ночи пропадёт (сданные смены записаны).';
 }else if(fk==='f1'||fk==='f2'){
  note.innerHTML='Звёзды: <b>3</b> — уложился в минимум решателя · <b>2</b> — почти · <b>1</b> — сдал. Пояса '+(fk==='f1'?'Сладкого штампа':'Хроноса-М')+': <b>7+4+4</b> · смена 7 → прибор · смена 11 → значок мастера · смена 15 → '+(fk==='f1'?'разряд 2 + магнитный захват':'разряд')+'.<br>Тап по <b>сданной</b> смене — повтор: можно улучшить звёзды, прогресс не откатится.';
 }else{
  note.innerHTML='Звёзды: <b>3</b> — сдал без лишних тапов · <b>2</b> — почти · <b>1</b> — сдал. Пояса: <b>7+7+7</b> · смена 7 → прибор · смена 14 → значок мастера · смена 21 → разряд. Мастер-пояс 8–14 — уникальные цеха: ПАМЯТЬ ЩИТКА / РАЗВОДКА ТРУБ / КОТЁЛ · ДАВЛЕНИЕ.<br>Тап по <b>сданной</b> смене — повтор: можно улучшить звёзды, прогресс не откатится.';
 }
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
function applyNight(){document.body.classList.toggle('night',state.night);updateStory();if(window.FEcore)FEcore.emit('night')}
function syncHash(){var s='#'+state.scr;if(location.hash!==s)history.replaceState(null,'',s)}
function parseHash(){
 var h=location.hash.replace(/^#/,''),scr=h.split('?')[0]||'main';
 if(scr!=='main'&&scr!=='menu'&&scr!=='map'&&scr!=='intro'&&!FACT[scr])scr='main';
 if(FACT[scr]){state.mfk=scr;scr='map'}
 if(scr==='map'&&gateOf(state.mfk))state.mfk='f1';
 state.repN=null;state.scr=scr;
}
function renderAll(){
 if(window.HR)HR.leave();
 window.__winRep=null;
 var fn0=document.getElementById('fnav');
 if(fn0&&!fn0.hasAttribute('data-fe-dummy'))fn0.remove();
 if(window.__advT){clearTimeout(window.__advT);window.__advT=null}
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
 if(FACT[state.scr]){
  /* 5.0.17: state.repN — повтор выбранной с карты смены; без него — текущая */
  var nn=(state.repN&&state.repN>=1&&state.repN<=maxN(state.scr))
         ?state.repN:Math.min(mapProgress(state.scr),maxN(state.scr));
  renderFactory(state.scr,buildLevel(state.scr,nn));
 }
 applyView();
 if(window.FEcore)FEcore.emit('renderAll');
}
function openFactory(fk,el){
 var g=gateOf(fk);
 if(g){
  if(el){el.classList.remove('deny');void el.offsetWidth;el.classList.add('deny');
   setTimeout(function(){el.classList.remove('deny')},380)}
  return;
 }
 state.mfk=fk;state.repN=null;state.scr='map';syncHash();renderAll();
}
/* старт смены: с карты — по кнопке или по узлу */
function startShift(fk,n){
 n=Math.max(1,Math.min(maxN(fk),n|0));
 state.repN=n; /* 5.0.17: клик по узлу карты теперь открывает ИМЕННО ЭТУ смену (повтор сданных) */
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

/* ---------- ночной разговор: после сдачи смены 11 в ночи (P4, 5.0.13+) ----------
   У каждого завода свой собеседник и своя зацепка к делу мастера.
   Показывается ОДИН раз на завод (флаг в vi_ntalk_v1), только ночью. */
var NT={
 f1:[{who:'worker',name:'РАБОЧИЙ · НОЧНАЯ СМЕНА',text:'«Одиннадцать сдали. Слышал? Лента ушла в ночь ровно — как Сомова учила.»'},
     {who:'self',name:'ИНЖЕНЕР · ЭТО ТЫ',text:'«Кто-то же её выжил с завода. Ровная лента — её школа.»'},
     {who:'worker',name:'РАБОЧИЙ · НОЧНАЯ СМЕНА',text:'«Вот и я про то. На форме остался чужой слепок — глянь в дело мастера. Улика №1.»'}],
 f2:[{who:'worker2',name:'ЧАСОВЩИК · ШЁПОТОМ',text:'«Одиннадцать. Вал встал ровно в зазор — так может только рука мастера.»'},
     {who:'self',name:'ИНЖЕНЕР · ЭТО ТЫ',text:'«Чья рука?»'},
     {who:'worker2',name:'ЧАСОВЩИК · ШЁПОТОМ',text:'«На шестерне след ключа. Чужого. Смотри улику №2 в деле.»'}],
 f3:[{who:'worker',name:'ЭЛЕКТРИК · НОЧНАЯ СМЕНА',text:'«Одиннадцать держат. Но помнишь чужую распечатку? Она ещё тёплая — из принтера диспетчерской.»'},
     {who:'self',name:'ИНЖЕНЕР · ЭТО ТЫ',text:'«Кто печатает схемы после смены?»'},
     {who:'worker',name:'ЭЛЕКТРИК · НОЧНАЯ СМЕНА',text:'«Вот это и узнай. Распечатку я тебе в дело подложил — улика №3.»'}],
 f4:[{who:'worker2',name:'СТОРОЖ · НОЧНАЯ СМЕНА',text:'«Одиннадцать закрыли. Страница журнала не нашлась... но я видел, кто заходил в цех управления.»'},
     {who:'self',name:'ИНЖЕНЕР · ЭТО ТЫ',text:'«Кто?»'},
     {who:'worker2',name:'СТОРОЖ · НОЧНАЯ СМЕНА',text:'«Шёпотом: тот, у кого пропуск без фото. А в приемке нашлась страница — улика №4.»'}],
 f5:[{who:'worker',name:'ПРОКАТЧИК · НОЧНАЯ СМЕНА',text:'«Одиннадцать. Пар чистый, клапан поёт — как при Сомовой.»'},
     {who:'self',name:'ИНЖЕНЕР · ЭТО ТЫ',text:'«Значит, кто-то держит шаблон её рук.»'},
     {who:'worker',name:'ПРОКАТЧИК · НОЧНАЯ СМЕНА',text:'«И метка на контуре свежая: „разводить ночью“. Смотри улику №5.»'}]
};
function ntSeen(){try{return JSON.parse(localStorage.getItem('vi_ntalk_v1')||'{}')}catch(e){return {}}}
function ntMark(fk){try{var s=ntSeen();s[fk]=true;localStorage.setItem('vi_ntalk_v1',JSON.stringify(s))}catch(e){}}
function nightTalk(fk){
 var rows=NT[fk]||NT.f1;
 var ov=document.getElementById('ntOver');
 if(!ov||ov.hasAttribute('data-fe-dummy')){ /*5.0.16: пустышка щита не считается оверлеем*/
  ov=document.createElement('div');ov.id='ntOver';
  ov.style.cssText='position:absolute;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(2,6,12,.72);padding:18px';
  var vp=document.getElementById('viewport');(vp||document.body).appendChild(ov);
 }
 var html='<div style="max-width:640px;width:100%;background:rgba(10,20,36,.96);border:2px solid #2c5c96;border-radius:16px;padding:16px 18px;box-shadow:0 16px 44px rgba(0,0,0,.5)">'+
  '<div style="text-align:center;color:#ffb43c;font-weight:800;letter-spacing:2px;font-size:13px;margin-bottom:12px">☾ НОЧЬ · ПОСЛЕ СМЕНЫ 11</div>';
 rows.forEach(function(r){
  var right=r.who==='self';
  html+='<div style="display:flex;gap:10px;margin:8px 0;flex-direction:'+(right?'row-reverse':'row')+'">'+
   '<div style="width:38px;height:38px;flex:none;border-radius:50%;border:2px solid '+(right?'#2f7a55':'#2c5c96')+';display:flex;align-items:center;justify-content:center;font-size:18px">'+(right?'🧑‍🔧':'🕯')+'</div>'+
   '<div style="max-width:78%">'+
   '<div style="font-size:10.5px;font-weight:bold;letter-spacing:.5px;color:'+(right?'#7bed9f':'#ffb43c')+';margin-bottom:3px">'+r.name+'</div>'+
   '<div style="background:'+(right?'rgba(47,122,85,.16)':'#0d1a2c')+';border:1.5px solid '+(right?'#2f7a55':'#2c5c96')+';border-radius:10px;padding:8px 11px;color:#cfe4ff;font-size:12.5px;line-height:1.55">'+r.text+'</div>'+
   '</div></div>';
 });
 html+='<div style="text-align:center;margin-top:12px"><button id="ntClose" style="background:#2f9a4c;color:#fff;border:none;border-radius:10px;padding:10px 22px;font-weight:800;letter-spacing:1px;font-size:13px;cursor:pointer;font-family:inherit">ЗАПИСАТЬ В ДЕЛО</button></div></div>';
 ov.innerHTML=html;ov.style.display='flex';
 var b=ov.querySelector('#ntClose');
 if(b)b.addEventListener('click',function(){ov.style.display='none'});
}

/* ---------- награды, звёзды и переходы смен ----------
   5.0.12: пороги — по лестнице завода (Хронос-М: 15 смен).
   ЗАФИКСИРОВАНО переноса: смена 7 → прибор, смена 11 → значок
   мастера, смена 15 → разряд 3 + фазовый ключ (открывает Вольтаж-9). */
var REW={f1:'СМЕНА 15 СДАНА • РАЗРЯД 2 • МАГНИТНЫЙ ЗАХВАТ',
         f2:'СМЕНА 15 СДАНА • РАЗРЯД 3 • ФАЗОВЫЙ КЛЮЧ',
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
/* ---------- панель после победы: «ДАЛЬШЕ ►» / «НА КАРТУ» (5.0.17) ----------
   Голый автопереход 1.6 с без отмены убран: таймер остался мягким
   дефолтом, но под плашкой победы есть кнопки. Повтор сданной смены
   (state.repN < текущего прогресса) после победы возвращает на карту. */
function winNav(rep){
 var vp=document.getElementById('viewport');
 var old=document.getElementById('fnav');
 if(old&&!old.hasAttribute('data-fe-dummy'))old.remove();
 var d=document.createElement('div');d.id='fnav';
 d.style.cssText='position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:38;display:flex;gap:10px';
 var bs='';
 if(!rep)bs+='<button id="fnext" style="background:#2f9a4c;color:#fff;border:none;border-radius:10px;padding:11px 24px;font-weight:800;letter-spacing:1px;font-size:14px;cursor:pointer;font-family:inherit">ДАЛЬШЕ &#9654;</button>';
 bs+='<button id="fmap" style="background:#1f3a5f;color:#fff;border:none;border-radius:10px;padding:11px 24px;font-weight:800;letter-spacing:1px;font-size:14px;cursor:pointer;font-family:inherit">НА КАРТУ</button>';
 d.innerHTML=bs;
 (vp||document.body).appendChild(d);
}
function armAdv(ms,fn){
 if(window.__advT)clearTimeout(window.__advT);
 window.__advT=setTimeout(function(){
  window.__advT=null;
  var fnv=document.getElementById('fnav');
  if(fnv&&!fnv.hasAttribute('data-fe-dummy'))fnv.style.display='none';
  fn();
 },ms||1600);
}
function onWin(){
 var fk=state.scr,n=CUR.cfg.n,M=maxN(fk);
 /* повтор пройденной смены: repN стоит и меньше текущего прогресса.
    Флаг запоминается на время победы: после onWin прогресс уже +1,
    пересчёт «repN < прогресс» всегда давал бы «повтор» (баг прогона) */
 var rep=!!state.repN&&state.repN<Math.min(mapProgress(fk),M);
 window.__winRep=rep;
 if(state.night){
  /* ночной прогресс — свой, отдельный: без разрядов, инструментов и сумки */
  if(state.pn[fk]<n+1)state.pn[fk]=Math.min(doneN(fk),n+1);
  if(n>=M)document.getElementById('winchip').textContent='СМЕНА '+M+' СДАНА • НОЧЬ • СВОЙ ПРОГРЕСС';
  if(!rep)state.repN=null; /* аудит 5.0.17: иначе следующая победа считается повтором */
  save();
  if(n===11&&!ntSeen()[fk]){ntMark(fk);setTimeout(function(){nightTalk(fk)},1700)}
  winNav(rep||n>=M); /* аудит 5.0.17: на ночном финале «ДАЛЬШЕ ►» не показываем */
  armAdv(1600,function(){
   if(state.scr===fk&&CUR.cfg&&CUR.cfg.n===n){
    if(rep||n>=M){state.repN=null;state.scr='map';syncHash();renderAll()}
    else{renderFactory(fk,buildLevel(fk,n+1));applyView()}
   }
  });
  return;
 }
 if(n>=M){
  if(state.p[fk]<doneN(fk))state.p[fk]=doneN(fk);
  if(fk==='f1')state.tools.mag=true;
  if(fk==='f2')state.tools.key=true;
  if(fk==='f3')state.tools.dopusk=true;
  if(fk==='f1'&&state.razr<2)state.razr=2;
  if(fk==='f2'&&state.razr<3)state.razr=3;
  document.getElementById('winchip').textContent=REW[fk];
  save();buildMenu();
  winNav(true);
  armAdv(1600,function(){
   if(state.scr===fk){state.repN=null;state.scr='map';syncHash();renderAll()}
  });
 }else{
  if(state.p[fk]===n)state.p[fk]=n+1;
  if(!rep)state.repN=null; /* аудит 5.0.17: цепочка побед 13->14->15 — не повторы */
  save();
  winNav(rep);
  armAdv(1600,function(){
   if(state.scr===fk&&CUR.cfg&&CUR.cfg.n===n){
    if(rep){state.repN=null;state.scr='map';syncHash();renderAll()}
    else{renderFactory(fk,buildLevel(fk,n+1));applyView()}
   }
  });
 }
}

/* ---------- клики навигации ---------- */
document.addEventListener('click',function(e){
 var fb=e.target.closest('#fnext')||e.target.closest('#fmap');
 if(fb){
  if(window.__advT){clearTimeout(window.__advT);window.__advT=null}
  var nv=document.getElementById('fnav');if(nv&&!nv.hasAttribute('data-fe-dummy'))nv.remove();
  var fk2=state.scr,isMap=!!e.target.closest('#fmap'),wasRep=!!window.__winRep;
  window.__winRep=null;
  if(isMap||wasRep){state.repN=null;state.scr='map';syncHash();renderAll()}
  else{state.repN=null;var n2=CUR.cfg&&CUR.cfg.n;if(n2&&n2<maxN(fk2)){renderFactory(fk2,buildLevel(fk2,n2+1));applyView()}else{state.scr='map';syncHash();renderAll()}}
  return;
 }
 if(e.target.closest('#homebtn')){state.repN=null;state.scr='main';syncHash();renderAll();return}
 if(e.target.closest('#menubtn')||e.target.closest('#tomenubtn')){state.repN=null;state.scr='menu';syncHash();renderAll();return}
 if(e.target.closest('#tomainbtn')){state.repN=null;state.scr='main';syncHash();renderAll();return}
 if(e.target.closest('#playbtn')){state.repN=null;state.scr='intro';syncHash();renderAll();return}
 var mc=e.target.closest('.mcard');
 if(mc){openFactory(mc.dataset.f,mc);return}
 var tab=e.target.closest('.tab');
 if(tab){openFactory(tab.dataset.f,tab);return}
 if(e.target.closest('#medal')||e.target.closest('#mLabel')){mfShow();return}
 if(e.target.closest('#okbtn')){tryCode();return}
 var nd=e.target.closest('.ncirc');
 if(nd&&state.scr==='map'){
  var n=+nd.dataset.n;
  var M0=maxN(state.mfk);
  var cur=Math.min(mapProgress(state.mfk),M0),done=mapProgress(state.mfk)>=doneN(state.mfk);
  if(!done&&n>cur){nd.classList.remove('deny');void nd.offsetWidth;nd.classList.add('deny');return}
  startShift(state.mfk,done?M0:n);return;
 }
 if(e.target.closest('#mapstart')){
  var M1=maxN(state.mfk);
  var cur2=Math.min(mapProgress(state.mfk),M1),done2=mapProgress(state.mfk)>=doneN(state.mfk);
  startShift(state.mfk,done2?M1:cur2);return;
 }
});
document.addEventListener('keydown',function(e){
 if(e.key==='Enter'&&document.getElementById('scr-main').classList.contains('on'))tryCode();
});

/* ---------- старт ---------- */
if(window.FEcore)FEcore.on('win',onWin);else window.FEonWin=onWin;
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
