/* ============================================================
   ВЫЕЗДНОЙ ИНЖЕНЕР — сборка 5.0 · scenes.js
   Вся арт-графика: эмблема, иконки меню, дневные детали,
   ночные чертёжные элементы, лица, сцена знакомства, дело мастера.
   Всё один в один из одобренной болванки v8.
   ============================================================ */
window.VI_HAVE=window.VI_HAVE||{};VI_HAVE.scenes=13;/*страж версии*/

/* ---------- шестерня-путь ---------- */
function P(cx,cy,a,r){return (cx+r*Math.cos(a)).toFixed(2)+','+(cy+r*Math.sin(a)).toFixed(2)}
function gearPath(teeth){var cx=50,cy=50,r1=48,r2=37,d='';for(var i=0;i<teeth;i++){var a=Math.PI*2*i/teeth,h0=Math.PI*2/teeth*.28,h1=Math.PI*2/teeth*.15;d+='M'+P(cx,cy,a-h0,r2)+' L'+P(cx,cy,a-h1,r1)+' L'+P(cx,cy,a+h1,r1)+' L'+P(cx,cy,a+h0,r2)+' Z '}return d}

/* ---------- дневные детали ---------- */
function svgGear(o){var sp=[],i;for(i=0;i<4;i++){sp.push('<rect x="46.5" y="22" width="7" height="28" rx="3.5" fill="'+o.rim+'" transform="rotate('+(45+i*90)+' 50 50)"/>')}
 var inner='<path d="'+gearPath(o.teeth||8)+'" fill="'+o.body+'" stroke="'+o.stroke+'" stroke-width="1.6"/><circle cx="50" cy="50" r="37" fill="'+o.body+'" stroke="'+o.stroke+'" stroke-width="2.6"/>'+sp.join('')+'<circle cx="50" cy="50" r="19" fill="'+o.rim+'" stroke="'+o.stroke+'" stroke-width="2"/><circle cx="50" cy="50" r="13" fill="'+o.hub+'" stroke="'+o.stroke+'" stroke-width="2"/><rect x="45.5" y="45.5" width="9" height="9" rx="2" fill="'+o.stroke+'" transform="rotate(45 50 50)"/>';
 if(o.phase)inner='<g transform="rotate('+o.phase+' 50 50)">'+inner+'</g>';
 return '<svg viewBox="0 0 100 100">'+inner+'</svg>'}
function svgStick(color,dir){var head=color;
 var g='<rect x="10" y="41" width="72" height="18" rx="9" fill="'+color+'"/><rect x="10" y="41" width="72" height="18" rx="9" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/><rect x="36" y="44" width="20" height="5" rx="2.5" fill="#fff" opacity=".75"/><rect x="36" y="51" width="20" height="5" rx="2.5" fill="#fff" opacity=".45"/><circle cx="86" cy="50" r="10" fill="'+head+'" stroke="rgba(0,0,0,.3)" stroke-width="2"/><circle cx="83" cy="46" r="3" fill="#fff" opacity=".6"/>';
 if(dir==='L')g='<g transform="scale(-1 1) translate(-100 0)">'+g+'</g>';
 return '<svg viewBox="0 0 100 100">'+g+'</svg>'}
function svgPipeH(m1,m2){return '<svg viewBox="0 0 100 100"><rect x="10" y="38" width="80" height="24" rx="7" fill="'+m1+'" stroke="#2f3338" stroke-width="2"/><rect x="12" y="41" width="76" height="6" rx="3" fill="'+m2+'"/><rect x="3" y="29" width="13" height="42" rx="4" fill="#565c63" stroke="#2f3338" stroke-width="2"/><rect x="84" y="29" width="13" height="42" rx="4" fill="#565c63" stroke="#2f3338" stroke-width="2"/><circle cx="9.5" cy="35" r="1.8" fill="#2f3338"/><circle cx="9.5" cy="65" r="1.8" fill="#2f3338"/><circle cx="90.5" cy="35" r="1.8" fill="#2f3338"/><circle cx="90.5" cy="65" r="1.8" fill="#2f3338"/></svg>'}
function svgPipeE(m1,m2){return '<svg viewBox="0 0 100 100"><rect x="8" y="38" width="50" height="24" rx="7" fill="'+m1+'" stroke="#2f3338" stroke-width="2"/><rect x="40" y="38" width="24" height="54" rx="7" fill="'+m1+'" stroke="#2f3338" stroke-width="2"/><rect x="10" y="41" width="44" height="6" rx="3" fill="'+m2+'"/><rect x="43" y="40" width="6" height="48" rx="3" fill="'+m2+'"/><rect x="2" y="29" width="13" height="42" rx="4" fill="#565c63" stroke="#2f3338" stroke-width="2"/><rect x="31" y="85" width="42" height="13" rx="4" fill="#565c63" stroke="#2f3338" stroke-width="2"/><circle cx="8.5" cy="35" r="1.8" fill="#2f3338"/><circle cx="8.5" cy="65" r="1.8" fill="#2f3338"/><circle cx="37" cy="91" r="1.8" fill="#2f3338"/><circle cx="67" cy="91" r="1.8" fill="#2f3338"/></svg>'}
function svgCableH(wire){return '<svg viewBox="0 0 100 100"><path d="M24 36 C 38 12, 62 12, 76 36" fill="none" stroke="'+wire+'" stroke-width="7" stroke-linecap="round"/><rect x="15" y="34" width="18" height="34" rx="6" fill="#f0f0f0" stroke="#8f8f8f" stroke-width="2"/><rect x="15" y="30" width="18" height="9" rx="3" fill="'+wire+'" stroke="#33517f" stroke-width="1.5"/><rect x="67" y="34" width="18" height="34" rx="6" fill="#f0f0f0" stroke="#8f8f8f" stroke-width="2"/><rect x="67" y="30" width="18" height="9" rx="3" fill="'+wire+'" stroke="#33517f" stroke-width="1.5"/></svg>'}
function svgCableE(wire){return '<svg viewBox="0 0 100 100"><path d="M22 36 C 40 26, 58 42, 60 84" fill="none" stroke="'+wire+'" stroke-width="7" stroke-linecap="round"/><rect x="13" y="34" width="18" height="34" rx="6" fill="#f0f0f0" stroke="#8f8f8f" stroke-width="2"/><rect x="13" y="30" width="18" height="9" rx="3" fill="'+wire+'" stroke="#33517f" stroke-width="1.5"/><rect x="52" y="72" width="18" height="24" rx="6" fill="#f0f0f0" stroke="#8f8f8f" stroke-width="2" transform="rotate(90 61 84)"/><rect x="53" y="66" width="24" height="9" rx="3" fill="'+wire+'" stroke="#33517f" stroke-width="1.5" transform="rotate(90 65 70)"/></svg>'}
function svgCheese(uid,band,dir){return '<svg viewBox="0 0 100 100"><clipPath id="chq'+uid+'"><rect x="16" y="26" width="68" height="50" rx="14"/></clipPath><rect x="16" y="26" width="68" height="50" rx="14" fill="#fff3d6"/><rect x="16" y="45" width="68" height="13" fill="'+band+'" opacity=".92" clip-path="url(#chq'+uid+')"/><rect x="16" y="26" width="68" height="50" rx="14" fill="none" stroke="#d8b878" stroke-width="2.5"/>'+arrow(dir,'#b8862a',6)+'</svg>'}
function svgBulb(){return '<svg viewBox="0 0 40 40"><circle cx="20" cy="17" r="10" fill="#ffd94d" stroke="#c99a00" stroke-width="2"/><rect x="16" y="27" width="8" height="7" rx="2" fill="#8a8f98"/><path d="M20 2 L20 6 M34 17 L30 17 M6 17 L10 17 M30 7 L27 10 M10 7 L13 10" stroke="#e2a600" stroke-width="2.4" stroke-linecap="round"/></svg>'}
function arrow(dir,stroke,w){return '<g transform="rotate('+(dir||0)+' 50 50)"><path d="M38 42 L54 50 L38 58" fill="none" stroke="'+stroke+'" stroke-width="'+(w||6)+'" stroke-linecap="round" stroke-linejoin="round"/></g>'}

/* ---------- ночные детали: МЕТАЛЛ НА ВАТМАНЕ ----------
   Ночь = светлый лист ватмана на тёмном столе (стиль листа — в CSS).
   Деталь — объёмный предмет, лежащий НА листе: тёмная сталь с металлическим
   градиентом (верх ловит свет лампы, низ в тени), белый блик по верхней кромке,
   боковая грань-толщина 5 ед., толстый тёмный контур.
   Падающую тень на бумагу даёт CSS (.tile): контактная тень у кромки +
   длинная мягкая — деталь «лежит» на листе, а не нарисована на нём.
   Миллиметровка, рамка, штамп, размеры и пропсы остаются рисунком тушью. */
function bpVolInit(){
 /* важно: document.getElementById в этой сборке переопределён щитом
    (возвращает манекен, даже если элемента нет) — ищем через querySelector */
 if(document.querySelector('#bpVolDefs'))return;
 var d=document.createElement('div');
 d.innerHTML='<svg id="bpVolDefs" width="0" height="0" style="position:absolute"><defs>'+
  '<linearGradient id="bpMetG" x1="0" y1="0" x2="0" y2="1">'+
  '<stop offset="0" stop-color="#8491a5"/>'+
  '<stop offset=".34" stop-color="#525f72"/>'+
  '<stop offset=".62" stop-color="#39424f"/>'+
  '<stop offset="1" stop-color="#1d232c"/>'+
  '</linearGradient>'+
  '<linearGradient id="bpHiG" x1="0" y1="0" x2="0" y2="1">'+
  '<stop offset="0" stop-color="#ffffff" stop-opacity=".5"/>'+
  '<stop offset=".2" stop-color="#ffffff" stop-opacity=".16"/>'+
  '<stop offset=".45" stop-color="#ffffff" stop-opacity="0"/>'+
  '</linearGradient></defs></svg>';
 document.body.appendChild(d);
}
/* тело детали: сталь + блик + толстый тёмный контур */
function bpShape(a){return '<'+a+' fill="url(#bpMetG)" stroke="#141920" stroke-width="2.6"/><'+a+' fill="url(#bpHiG)"/>'}
/* толщина: силуэт, сдвинутый вниз — видна боковая грань детали */
function bpSide(a){return '<'+a+' fill="#0c1016" opacity=".95" transform="translate(0 5)"/>'}
function bpHatch(x,y,step,n,len,c){var s='',i;for(i=0;i<n;i++){s+='<path d="M'+(x+i*step)+' '+y+' l'+len+' '+len+'" stroke="'+(c||'currentColor')+'" stroke-width="1.5" fill="none" opacity=".5"/>'}return s}
function bpDim(tx,ty,txt){return '<text x="'+tx+'" y="'+ty+'" font-size="8.5" fill="currentColor" font-family="Arial">'+txt+'</text><path d="M'+(tx-3)+' '+(ty-3)+' l-10 -10" stroke="currentColor" stroke-width="1" fill="none"/>'}
function bpArrow(dir,c){return '<g transform="rotate('+(dir||0)+' 50 50)"><path d="M36 42 L56 50 L36 58" fill="none" stroke="'+(c||'currentColor')+'" stroke-width="2.6" stroke-dasharray="4 3"/></g>'}
function bpGear(phase){bpVolInit();
 var GP=gearPath(8);
 var inner=bpSide('path d="'+GP+'"')+bpShape('path d="'+GP+'"')+
  '<path d="'+GP+'" fill="none" stroke="#141920" stroke-width="3.2"/>'+
  bpShape('circle cx="50" cy="50" r="37"')+
  '<circle cx="50" cy="50" r="37" fill="none" stroke="#141920" stroke-width="3"/><circle cx="50" cy="50" r="19" fill="none" stroke="#141920" stroke-width="2.4"/>'+bpHatch(38,62,7,4,9,'rgba(255,255,255,.42)')+'<rect x="45" y="45" width="10" height="10" rx="2" fill="none" stroke="#141920" stroke-width="2.4" transform="rotate(45 50 50)"/>'+bpDim(78,30,'\u00d8120');
 if(phase)inner='<g transform="rotate('+phase+' 50 50)">'+inner+'</g>';
 return '<svg viewBox="0 0 100 100">'+inner+'</svg>'}
function bpPipe(kind){bpVolInit();var s='<svg viewBox="0 0 100 100">';
 if(kind==='E'){
  s+=bpSide('rect x="8" y="38" width="50" height="24"')+bpSide('rect x="40" y="62" width="24" height="30"');
  s+=bpShape('rect x="8" y="38" width="50" height="24"')+bpShape('rect x="40" y="62" width="24" height="30"');
  s+='<path d="M8 62 L8 38 L58 38" fill="none" stroke="#141920" stroke-width="3"/><path d="M52 38 L52 92" fill="none" stroke="#141920" stroke-width="3"/>'+bpHatch(16,66,6,3,8,'rgba(255,255,255,.42)');
 }
 else{s+=bpSide('rect x="10" y="38" width="80" height="24" rx="7"');
  s+=bpShape('rect x="10" y="38" width="80" height="24" rx="7"');
  s+='<rect x="10" y="38" width="80" height="24" rx="7" fill="none" stroke="#141920" stroke-width="3.2"/>'+bpHatch(20,60,9,5,7,'rgba(255,255,255,.42)');}
 s+=bpShape('rect x="3" y="29" width="13" height="42" rx="4"')+'<rect x="3" y="29" width="13" height="42" rx="4" fill="none" stroke="#141920" stroke-width="3"/><circle cx="9.5" cy="35" r="1.8" fill="#141920"/><circle cx="9.5" cy="65" r="1.8" fill="#141920"/>';
 if(kind==='E'){s+=bpShape('rect x="31" y="85" width="42" height="13" rx="4"')+'<rect x="31" y="85" width="42" height="13" rx="4" fill="none" stroke="#141920" stroke-width="3"/><circle cx="37" cy="91" r="1.8" fill="#141920"/><circle cx="67" cy="91" r="1.8" fill="#141920"/>'+bpDim(72,20,'Dy=100');}
 else{s+=bpShape('rect x="84" y="29" width="13" height="42" rx="4"')+'<rect x="84" y="29" width="13" height="42" rx="4" fill="none" stroke="#141920" stroke-width="3"/><circle cx="90.5" cy="35" r="1.8" fill="#141920"/><circle cx="90.5" cy="65" r="1.8" fill="#141920"/>'+bpDim(66,20,'Dy=100');}
 return s+'</svg>'}
function bpCable(kind){bpVolInit();var s='<svg viewBox="0 0 100 100">';
 if(kind==='E'){var w='M22 36 C 40 26, 58 42, 60 84';
  s+='<path d="'+w+'" fill="none" stroke="#141920" stroke-width="10.5" stroke-linecap="round"/>'+
     '<path d="'+w+'" fill="none" stroke="url(#bpMetG)" stroke-width="7" stroke-linecap="round"/>'+
     '<path d="'+w+'" transform="translate(-1.3 -1.9)" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2" stroke-linecap="round"/>';
  s+=bpShape('rect x="13" y="34" width="18" height="34" rx="6"')+'<rect x="13" y="34" width="18" height="34" rx="6" fill="none" stroke="#141920" stroke-width="3"/>';
  s+=bpShape('rect x="52" y="72" width="18" height="24" rx="6" transform="rotate(90 61 84)"')+'<rect x="52" y="72" width="18" height="24" rx="6" fill="none" stroke="#141920" stroke-width="3" transform="rotate(90 61 84)"/>'+bpHatch(16,42,6,4,7,'rgba(255,255,255,.42)');}
 else{var w2='M24 36 C 38 12, 62 12, 76 36';
  s+='<path d="'+w2+'" fill="none" stroke="#141920" stroke-width="10.5" stroke-linecap="round"/>'+
     '<path d="'+w2+'" fill="none" stroke="url(#bpMetG)" stroke-width="7" stroke-linecap="round"/>'+
     '<path d="'+w2+'" transform="translate(-1.3 -1.9)" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2" stroke-linecap="round"/>';
  s+=bpShape('rect x="15" y="34" width="18" height="34" rx="6"')+'<rect x="15" y="34" width="18" height="34" rx="6" fill="none" stroke="#141920" stroke-width="3"/>';
  s+=bpShape('rect x="67" y="34" width="18" height="34" rx="6"')+'<rect x="67" y="34" width="18" height="34" rx="6" fill="none" stroke="#141920" stroke-width="3"/>'+bpHatch(18,42,6,4,7,'rgba(255,255,255,.42)');}
 s+=bpDim(64,16,'U=380')+bpHatch(70,42,6,4,7,'rgba(255,255,255,.42)')+'</svg>';return s}
function bpStick(dir){bpVolInit();
 var inner=bpSide('rect x="10" y="41" width="72" height="18" rx="9"')+bpSide('circle cx="86" cy="50" r="10"')+
  bpShape('rect x="10" y="41" width="72" height="18" rx="9"')+
  '<rect x="10" y="41" width="72" height="18" rx="9" fill="none" stroke="#141920" stroke-width="3.2"/>'+bpHatch(24,45,8,5,7,'rgba(255,255,255,.42)')+
  bpShape('circle cx="86" cy="50" r="10"')+
  '<circle cx="86" cy="50" r="10" fill="none" stroke="#141920" stroke-width="3"/><circle cx="86" cy="50" r="4.5" fill="none" stroke="#141920" stroke-width="1.6"/>'+bpDim(28,26,'L=80');
 if(dir==='L')inner='<g transform="scale(-1 1) translate(-100 0)">'+inner+'</g>';
 return '<svg viewBox="0 0 100 100">'+inner+'</svg>'}
function bpCheese(uid,dir){bpVolInit();
 return '<svg viewBox="0 0 100 100">'+
  bpSide('rect x="16" y="26" width="68" height="50" rx="14"')+
  bpShape('rect x="16" y="26" width="68" height="50" rx="14"')+
  '<rect x="16" y="26" width="68" height="50" rx="14" fill="none" stroke="#141920" stroke-width="3.2"/>'+
  '<rect x="16" y="51" width="68" height="13" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.8" stroke-dasharray="6 4"/>'+bpHatch(22,64,8,4,8,'rgba(255,255,255,.42)')+bpArrow(dir,'rgba(255,255,255,.85)')+'</svg>'}
/* ---------- пропсы (печь, вал, рубильник, машина, котёл, отгрузка) ---------- */
function propSVG(kind){var s='<svg viewBox="0 0 120 100">';
 if(kind==='oven'){s+='<rect x="20" y="42" width="80" height="44" rx="7" fill="currentColor" opacity=".2"/><rect x="20" y="42" width="80" height="44" rx="7" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="60" cy="63" r="13" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="46" cy="24" r="5" fill="currentColor" opacity=".5"/><circle cx="60" cy="16" r="6" fill="currentColor" opacity=".4"/><circle cx="74" cy="23" r="4" fill="currentColor" opacity=".5"/>'}
 else if(kind==='shaft'){s+='<rect x="28" y="56" width="64" height="30" rx="5" fill="currentColor" opacity=".2"/><rect x="28" y="56" width="64" height="30" rx="5" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="60" cy="34" r="22" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M60 12 L60 20 M60 48 L60 56 M38 34 L46 34 M74 34 L82 34 M45 19 L51 25 M69 43 L75 49 M45 49 L51 43 M75 19 L69 25" stroke="currentColor" stroke-width="2.5"/>'}
 else if(kind==='lever'){s+='<rect x="32" y="58" width="56" height="28" rx="5" fill="currentColor" opacity=".2"/><rect x="32" y="58" width="56" height="28" rx="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M60 58 L44 24" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="21" r="7" fill="currentColor" opacity=".55"/><path d="M36 45 L56 45" stroke="currentColor" stroke-width="2.5"/>'}
 else if(kind==='truck'){s+='<rect x="12" y="44" width="62" height="30" rx="12" fill="currentColor" opacity=".2"/><rect x="12" y="44" width="62" height="30" rx="12" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="74" y="52" width="26" height="22" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="34" cy="82" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="86" cy="82" r="8" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M28 59 L54 59" stroke="currentColor" stroke-width="2"/>'}
 else if(kind==='boiler'){s+='<rect x="30" y="34" width="60" height="52" rx="15" fill="currentColor" opacity=".2"/><rect x="30" y="34" width="60" height="52" rx="15" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M30 52 L90 52 M30 68 L90 68" stroke="currentColor" stroke-width="1.6"/><path d="M52 88 C 48 80, 56 78, 54 70 C 62 78, 58 82, 66 88" fill="currentColor" opacity=".55"/>'}
 else if(kind==='machine'){s+='<rect x="22" y="42" width="76" height="44" rx="5" fill="currentColor" opacity=".2"/><rect x="22" y="42" width="76" height="44" rx="5" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="56" y="52" width="22" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="86" y="22" width="10" height="20" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="40" cy="30" r="6" fill="currentColor" opacity=".5"/><path d="M40 36 L40 42" stroke="currentColor" stroke-width="2.5"/>'}
 else{s+='<rect x="14" y="70" width="92" height="14" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="46" y="44" width="30" height="26" fill="currentColor" opacity=".2"/><rect x="46" y="44" width="30" height="26" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M61 44 L61 30 M56 36 L61 30 L66 36" stroke="currentColor" stroke-width="2.5" fill="none"/>'}
 return s+'</svg>'}

/* ---------- лица ---------- */
function faceSVG(kind){
 var skin='#F2C9A4',torso='#8A93A6',bg='#DDE3EC';
 if(kind==='self')torso='#F08C1E';
 if(kind==='petrovich')torso='#7C8AA0';
 if(kind==='worker'||kind==='worker2')torso='#4E9B8F';
 if(kind==='somova'){torso='#3E4656';bg='#20283A'}
 var hat='';
 if(kind==='petrovich')hat='<path d="M 22 30 A 20 20 0 0 1 62 30 L 62 36 L 22 36 Z" fill="#B9BFC9"/><path d="M 24 38 Q 42 27 60 38 L 60 42 L 24 42 Z" fill="#C9CDD4"/>';
 if(kind==='worker'||kind==='worker2'||kind==='self')hat='<path d="M 20 28 A 22 22 0 0 1 64 28 L 64 34 L 20 34 Z" fill="#FFD34D" stroke="#E8B93A" stroke-width="2"/><rect x="14" y="32" width="56" height="5" rx="2.5" fill="#E8B93A"/><circle cx="34" cy="20" r="4" fill="#FFF3C4"/>';
 if(kind==='somova')hat='<path d="M 18 32 Q 42 8 66 32 L 66 40 L 18 40 Z" fill="#2E3542"/>';
 var eyes='<circle cx="36" cy="46" r="2.4" fill="#2B3242"/><circle cx="50" cy="46" r="2.4" fill="#2B3242"/>';
 if(kind==='somova')eyes='<circle cx="36" cy="46" r="2.6" fill="#FFD166"/><circle cx="50" cy="46" r="2.6" fill="#FFD166"/>';
 return '<svg viewBox="0 0 84 84" style="width:100%;height:100%;display:block"><rect width="84" height="84" fill="'+bg+'"/><rect x="10" y="64" width="64" height="26" rx="8" fill="'+torso+'"/><rect x="28" y="60" width="28" height="8" rx="3" fill="rgba(0,0,0,.15)"/><circle cx="42" cy="44" r="20" fill="'+skin+'"/>'+hat+eyes+'<path d="M 38 54 Q 42 57 46 54" stroke="#2B3242" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
}

/* ---------- механики 5.1: ржавчина и замена брака ---------- */
var RUST_SVG='<svg viewBox="0 0 100 100"><circle cx="28" cy="30" r="10" fill="#b35a1f" opacity=".6"/><circle cx="64" cy="55" r="13" fill="#b35a1f" opacity=".55"/><circle cx="40" cy="72" r="7" fill="#7a3c12" opacity=".65"/><circle cx="76" cy="26" r="6" fill="#7a3c12" opacity=".55"/><path d="M24 36 l8 9 M58 50 l10 12" stroke="#5f2f0e" stroke-width="2.4" opacity=".6"/></svg>';
var SWAP_SVG='<svg viewBox="0 0 24 24"><path d="M5 9 h11 l-3.2 -3.2 M19 15 h-11 l3.2 3.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- эмблема: шестерня как у Егора на скрине — тёмно-серая, оранжевый круг, жёлтая молния ---------- */
function emblem4(){return '<svg viewBox="0 0 100 100"><g class="spin"><path d="'+gearPath(10)+'" fill="#3a3f45" stroke="#24282d" stroke-width="2.2"/><circle cx="50" cy="50" r="36" fill="#4a5057" stroke="#24282d" stroke-width="2.2"/></g><circle cx="50" cy="50" r="24.5" fill="#e2691d" stroke="#a14e13" stroke-width="2.6"/><path d="M55.5 31 L41 51.5 L48.5 51.5 L44.5 69 L61 46 L52.5 46 Z" fill="#ffb43c" stroke="#d97a1e" stroke-width="1.8" stroke-linejoin="round"/></svg>'}

/* ---------- яркие иконки меню ---------- */
var miniGear='<svg viewBox="0 0 100 100"><path d="'+gearPath(9)+'" fill="#fff" opacity=".92"/><circle cx="50" cy="50" r="16" fill="#fff" opacity=".92"/></svg>';
function mIcon(k){
 if(k==='f1')return '<svg viewBox="0 0 100 100"><path d="M6 36 L27 50 L6 64 Z" fill="#d94f75" stroke="#b23a5e" stroke-width="2"/><path d="M94 36 L73 50 L94 64 Z" fill="#d94f75" stroke="#b23a5e" stroke-width="2"/><ellipse cx="50" cy="50" rx="25" ry="18" fill="#ef6a93" stroke="#b23a5e" stroke-width="3"/><path d="M37 36 L45 64" stroke="#fff" stroke-width="6" opacity=".9" stroke-linecap="round"/><path d="M55 36 L63 64" stroke="#fff" stroke-width="6" opacity=".9" stroke-linecap="round"/></svg>';
 if(k==='f2')return '<svg viewBox="0 0 100 100"><path d="'+gearPath(8)+'" fill="#d4a437" stroke="#8a6420" stroke-width="3"/><circle cx="50" cy="50" r="23" fill="#fff3d6" stroke="#8a6420" stroke-width="3"/><path d="M50 50 L50 35 M50 50 L61 57" stroke="#6e4f16" stroke-width="4.5" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#6e4f16"/></svg>';
 if(k==='f3')return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="#2f6fd6" stroke="#1d4a94" stroke-width="3"/><path d="M55 26 L36 54 L47 54 L43 74 L64 46 L53 46 Z" fill="#ffd23f" stroke="#e2a600" stroke-width="2.5" stroke-linejoin="round"/></svg>';
 if(k==='f4')return '<svg viewBox="0 0 100 100"><path d="M32 24 L58 24 L70 38 L70 82 L32 82 Z" fill="#fffdf6" stroke="#2f6fd6" stroke-width="3"/><path d="M58 24 L58 38 L70 38" fill="#bcd9f0" stroke="#2f6fd6" stroke-width="3"/><rect x="38" y="50" width="26" height="6" rx="3" fill="#2f6fd6"/><rect x="38" y="62" width="18" height="5" rx="2.5" fill="#7fb3e0"/></svg>';
 if(k==='f5')return '<svg viewBox="0 0 100 100"><rect x="14" y="38" width="72" height="24" rx="6" fill="#767c84" stroke="#3d434b" stroke-width="3"/><rect x="5" y="31" width="15" height="38" rx="4" fill="#8f959c" stroke="#3d434b" stroke-width="3"/><rect x="80" y="31" width="15" height="38" rx="4" fill="#8f959c" stroke="#3d434b" stroke-width="3"/><circle cx="12.5" cy="40" r="1.8" fill="#3d434b"/><circle cx="12.5" cy="60" r="1.8" fill="#3d434b"/><circle cx="87.5" cy="40" r="1.8" fill="#3d434b"/><circle cx="87.5" cy="60" r="1.8" fill="#3d434b"/></svg>';
 return miniGear;
}

/* ---------- стрелки-подсказки (уровень 1, полупрозрачные, без слов) ---------- */
var CW_ARR='<path d="M18 38.4 A34 34 0 1 1 55.9 83.5" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path d="M44.1 85.6 L56.9 89.4 L54.9 77.6 Z" fill="currentColor"/>';
var CCW_ARR='<path d="M82 38.4 A34 34 0 1 0 44.1 83.5" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path d="M55.9 85.6 L43.1 89.4 L45.1 77.6 Z" fill="currentColor"/>';

/* ---------- кабинет для сцены знакомства ---------- */
function introSVG(){return '<svg viewBox="0 0 320 240"><rect width="320" height="240" fill="#F7EFDD"/><rect x="30" y="34" width="180" height="96" rx="6" fill="#EFE7D2" stroke="#B8A888" stroke-width="2"/><path d="M46 62 L160 62 M46 80 L140 80 M46 98 L150 98 M46 116 L120 116" stroke="#B8A888" stroke-width="2.4"/><circle cx="176" cy="118" r="7" fill="#E2691D"/><circle cx="90" cy="118" r="6" fill="#2E6B4F"/><circle cx="136" cy="118" r="6" fill="#C9932C"/><rect x="226" y="40" width="66" height="84" rx="5" fill="#FFFDF6" stroke="#B8A888" stroke-width="2"/><rect x="234" y="50" width="50" height="20" rx="3" fill="#F2E8D3" stroke="#B8A888"/><circle cx="259" cy="60" r="6" fill="none" stroke="#E2691D" stroke-width="2.4"/><rect x="234" y="78" width="50" height="20" rx="3" fill="#F2E8D3" stroke="#B8A888"/><circle cx="259" cy="88" r="6" fill="none" stroke="#E2691D" stroke-width="2.4"/><rect x="234" y="106" width="50" height="12" rx="3" fill="#F2E8D3" stroke="#B8A888"/><rect x="36" y="164" width="210" height="16" rx="6" fill="#D8C9A8"/><rect x="50" y="180" width="16" height="44" fill="#8A7A5F"/><rect x="216" y="180" width="16" height="44" fill="#8A7A5F"/><rect x="60" y="146" width="66" height="18" rx="3" fill="#FFFDF6" stroke="#B8A888" stroke-width="2"/><circle cx="118" cy="155" r="6" fill="none" stroke="#E2691D" stroke-width="2"/><rect x="140" y="144" width="66" height="20" rx="3" fill="#FFFDF6" stroke="#B8A888" stroke-width="2"/><circle cx="198" cy="154" r="6" fill="none" stroke="#E2691D" stroke-width="2"/><path d="M256 164 L256 128 L272 112" stroke="#5A4A3A" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="276" cy="108" r="10" fill="#FFD34D" stroke="#E2A600" stroke-width="2"/><path d="M20 224 L300 224" stroke="#B8A888" stroke-width="3"/></svg>'}

/* ---------- дело мастера: 4 листа (тексты сборки 4.0) ---------- */
var MF=[
 {label:'ЛИЧНОЕ ДЕЛО · ЛИСТ 1',title:'ИВАН ПЕТРОВИЧ',art:'desk',
  lines:['Тридцать лет в промзоне: от слесаря до диспетчера выездной бригады.','Знает каждый завод по звуку: «Хронос скрипит — значит, шестерню клинит».']},
 {label:'ЛИЧНОЕ ДЕЛО · ЛИСТ 2',title:'МАСТЕР СОМОВА',art:'night',
  lines:['Работала ночами и чинила то, что «чинить нельзя». Линии после неё шли идеально.','Потом старые мастера ушли на пенсию. И в одну ночь все заводы встали разом.']},
 {label:'ЛИЧНОЕ ДЕЛО · ЛИСТ 3',title:'ЗАПИСКА НА КУЛЬМАНЕ',art:'note',
  lines:['«Схемы не ломаются сами. Проверь каждый завод. Как я.»','Подписи нет. Но в кабинете остался журнал — мастер <b class="mfName">Сомовой</b>.']},
 {label:'ЛИЧНОЕ ДЕЛО · ЛИСТ 4',title:'КОНТУР ДОПУСКА',art:'key',
  lines:['Есть старый контур допуска — тайная ветка наряда, которую держали мастера.','Ключ к нему — фамилия мастера, чей журнал остался в кабинете.','Введи её в поле «КОД ДОСТУПА» на этой обложке.']},
 {label:'ДЕЛО МАСТЕРА · УЛИКА 1',title:'СЛАДКИЙ ШТАМП · СЛЕПОК',art:'ev1',
  lines:['Ночная смена сняла с глазировочной формы оттиск клейма.','Такого клейма нет ни в одном журнале цеха — ставил чужой штамп.','Кто-то работал на линии Сладкого штампа после подписи мастера.']},
 {label:'ДЕЛО МАСТЕРА · УЛИКА 2',title:'ХРОНОС-М · ШЕСТЕРНЯ',art:'ev2',
  lines:['Грань шестерни держал ключ — след не из набора цеха.','Размер зева не совпадает ни с одним инструментом Хроноса-М.','Шестерню крутили чужой рукой. Аккуратно. Ночью.']},
 {label:'ДЕЛО МАСТЕРА · УЛИКА 3',title:'ВОЛЬТАЖ-9 · РАСПЕЧАТКА',art:'ev3',
  lines:['Та самая распечатка из архива: чужая правка схемы.','Подпись мастера стоит ДО правки — дату подделали задним числом.','Принтер диспетчерской печатал её ночью, после одиннадцати.']},
 {label:'ДЕЛО МАСТЕРА · УЛИКА 4',title:'МОЛОЧНЫЙ ДВОР · СТРАНИЦА',art:'ev4',
  lines:['Вырванная страница журнала нашлась в приемке.','Единственная за год НОЧНАЯ страница — и та с чужой описью партии.','Числа в описи сходятся с накладной, которой в цехе не было.']},
 {label:'ДЕЛО МАСТЕРА · УЛИКА 5',title:'СТАЛЬГРАД · КОНТУР',art:'ev5',
  lines:['На контуре допуска карандашная метка: «разводить ночью».','Почерк совпадает с пометками на всех пяти заводах.','Одна рука. Один ночной обход. Пять заводов.']},
 {label:'ДЕЛО МАСТЕРА · ИТОГ',title:'ОДНА РУКА',art:'evsum',
  lines:['Слепок, след ключа, распечатка, страница, метка — пять улик, один почерк.','Кто-то ходил по всем пяти заводам одной ночью и правил линии.','«Дальше — сам», — написала она на кульмане. Она права: дальше ты.']}
];
function mfArtSVG(kind){
 if(kind==='desk')return '<svg viewBox="0 0 300 104"><rect x="20" y="10" width="130" height="52" rx="5" fill="#EFE7D2" stroke="#B8A888" stroke-width="2"/><path d="M28 24 L120 24 M28 36 L100 36 M28 48 L110 48" stroke="#B8A888" stroke-width="2"/><circle cx="132" cy="52" r="5" fill="#E2691D"/><circle cx="60" cy="52" r="4" fill="#2E6B4F"/><circle cx="96" cy="52" r="4" fill="#C9932C"/><rect x="40" y="72" width="200" height="12" rx="4" fill="#D8C9A8"/><rect x="52" y="84" width="14" height="14" fill="#8A7A5F"/><rect x="214" y="84" width="14" height="14" fill="#8A7A5F"/><rect x="70" y="60" width="52" height="12" rx="2" fill="#FFFDF6" stroke="#B8A888"/><circle cx="114" cy="66" r="5" fill="none" stroke="#E2691D" stroke-width="2"/><rect x="160" y="58" width="52" height="14" rx="2" fill="#FFFDF6" stroke="#B8A888"/><circle cx="204" cy="65" r="5" fill="none" stroke="#E2691D" stroke-width="2"/><path d="M236 72 L236 46 L252 32" stroke="#5A4A3A" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="256" cy="28" r="8" fill="#FFD34D" stroke="#E2A600" stroke-width="2"/></svg>';
 if(kind==='night')return '<svg viewBox="0 0 300 104"><rect width="300" height="104" rx="8" fill="#12233B"/><rect x="180" y="14" width="90" height="58" rx="4" fill="#0A1524" stroke="#2C5C96" stroke-width="2"/><path d="M225 14 L225 72 M180 43 L270 43" stroke="#2C5C96" stroke-width="2"/><circle cx="204" cy="28" r="1.6" fill="#CFE4FF"/><circle cx="248" cy="24" r="1.6" fill="#CFE4FF"/><circle cx="256" cy="52" r="1.6" fill="#CFE4FF"/><rect x="30" y="40" width="90" height="50" rx="4" fill="#1B2C48" stroke="#2C5C96" stroke-width="2"/><path d="M30 56 L120 56 M30 72 L120 72" stroke="#2C5C96" stroke-width="1.6"/><rect x="140" y="70" width="60" height="16" rx="3" fill="#EFE7D2"/><path d="M146 76 L192 76" stroke="#8A7A5F" stroke-width="2"/><rect x="196" y="64" width="26" height="22" rx="3" fill="#F2EFE6" stroke="#8A7A5F" stroke-width="2"/><path d="M200 70 L218 70 M200 76 L214 76" stroke="#8A7A5F" stroke-width="1.6"/></svg>';
 if(kind==='note')return '<svg viewBox="0 0 300 104"><g transform="rotate(-4 150 52)"><rect x="92" y="16" width="116" height="74" rx="5" fill="#FFFDF6" stroke="#B8A888" stroke-width="2"/><path d="M106 34 L192 34 M106 48 L186 48 M106 62 L178 62" stroke="#8A7A5F" stroke-width="2.4"/><rect x="140" y="10" width="20" height="14" rx="3" fill="none" stroke="#8A7A5F" stroke-width="2.4"/></g><circle cx="236" cy="78" r="14" fill="none" stroke="#C9932C" stroke-width="2" stroke-dasharray="4 3"/><path d="M230 78 L242 78 M236 72 L236 84" stroke="#C9932C" stroke-width="2"/></svg>';
 if(kind==='ev1')return '<svg viewBox="0 0 300 104"><rect x="40" y="18" width="120" height="70" rx="8" fill="#f3c3d3" stroke="#a8596e" stroke-width="3"/><circle cx="100" cy="53" r="26" fill="none" stroke="#a8596e" stroke-width="3"/><circle cx="100" cy="53" r="17" fill="none" stroke="#a8596e" stroke-width="2"/><path d="M88 53 h24 M100 41 v24" stroke="#a8596e" stroke-width="2"/><rect x="176" y="30" width="92" height="48" rx="5" fill="#FFFDF6" stroke="#B8A888" stroke-width="2"/><path d="M186 44 h72 M186 56 h58 M186 68 h64" stroke="#8A7A5F" stroke-width="2"/></svg>';
 if(kind==='ev2')return '<svg viewBox="0 0 300 104"><path d="M50 14 L60 20 L58 32 L68 34 L72 46 L82 46 L86 58 L96 60 L96 72 L84 76 L80 88 L68 86 L62 96 L50 90 L40 96 L32 86 L22 88 L20 76 L12 70 L18 60 L14 50 L24 44 L24 34 L34 32 Z" fill="#d4a437" stroke="#8a6420" stroke-width="3"/><circle cx="55" cy="55" r="17" fill="#a97f2a" stroke="#8a6420" stroke-width="2"/><rect x="128" y="34" width="52" height="10" rx="4" fill="#c9d2e2" stroke="#5a6b8c" stroke-width="2" transform="rotate(-18 154 39)"/><path d="M180 62 h84 M180 74 h64" stroke="#8A7A5F" stroke-width="2"/><rect x="180" y="30" width="92" height="26" rx="4" fill="#FFFDF6" stroke="#B8A888" stroke-width="2"/></svg>';
 if(kind==='ev3')return '<svg viewBox="0 0 300 104"><rect x="34" y="14" width="150" height="80" rx="5" fill="#eaf2fb" stroke="#3a6ea8" stroke-width="3"/><path d="M46 30 h118 M46 44 h96 M46 58 h110 M46 72 h70" stroke="#3a6ea8" stroke-width="2"/><path d="M60 44 l30 14 l26 -22" stroke="#d0352c" stroke-width="3" fill="none"/><rect x="196" y="30" width="86" height="44" rx="5" fill="#FFFDF6" stroke="#B8A888" stroke-width="2"/><path d="M206 42 h66 M206 54 h52" stroke="#8A7A5F" stroke-width="2"/><circle cx="262" cy="66" r="7" fill="none" stroke="#c2507a" stroke-width="2"/></svg>';
 if(kind==='ev4')return '<svg viewBox="0 0 300 104"><rect x="30" y="16" width="110" height="76" rx="5" fill="#f6efdd" stroke="#B8A888" stroke-width="3"/><path d="M30 34 h110" stroke="#B8A888" stroke-width="2"/><path d="M42 48 h80 M42 62 h64 M42 76 h72" stroke="#8A7A5F" stroke-width="2"/><path d="M148 20 q20 -10 34 6 q-16 10 -34 -6" fill="#FFFDF6" stroke="#8A7A5F" stroke-width="2"/><path d="M148 92 q22 12 38 -4" fill="none" stroke="#8A7A5F" stroke-width="2"/><rect x="196" y="30" width="86" height="48" rx="5" fill="#FFFDF6" stroke="#B8A888" stroke-width="2"/><path d="M206 42 h66 M206 54 h50 M206 66 h58" stroke="#8A7A5F" stroke-width="2"/></svg>';
 if(kind==='ev5')return '<svg viewBox="0 0 300 104"><rect x="34" y="14" width="140" height="80" rx="6" fill="#0f2740" stroke="#3a6ea8" stroke-width="3"/><circle cx="80" cy="54" r="24" fill="none" stroke="#7fd4ff" stroke-width="3"/><circle cx="80" cy="54" r="12" fill="none" stroke="#7fd4ff" stroke-width="2"/><path d="M104 54 h34 M138 54 v-18" stroke="#7fd4ff" stroke-width="3"/><rect x="188" y="28" width="90" height="50" rx="5" fill="#FFFDF6" stroke="#B8A888" stroke-width="2"/><path d="M198 42 h64 M198 54 h56" stroke="#8A7A5F" stroke-width="2"/><path d="M204 70 q10 -8 22 -2 q10 6 20 -4" stroke="#c2507a" stroke-width="2.4" fill="none"/></svg>';
 if(kind==='evsum')return '<svg viewBox="0 0 300 104"><rect x="26" y="20" width="56" height="62" rx="6" fill="#f3c3d3" stroke="#a8596e" stroke-width="2.4"/><path d="M94 20 h56 v62 h-56 Z" fill="none" stroke="#a8596e" stroke-width="2.4" transform="rotate(3 122 51)"/><rect x="162" y="18" width="56" height="64" rx="6" fill="#eaf2fb" stroke="#3a6ea8" stroke-width="2.4"/><rect x="228" y="22" width="52" height="60" rx="6" fill="#f6efdd" stroke="#B8A888" stroke-width="2.4"/><path d="M40 96 q100 -22 220 0" stroke="#c2507a" stroke-width="3" fill="none"/><circle cx="150" cy="52" r="16" fill="#FFFDF6" stroke="#c2507a" stroke-width="3"/><path d="M144 52 h12 M150 46 v12" stroke="#c2507a" stroke-width="2"/></svg>';
 return '<svg viewBox="0 0 300 104"><circle cx="110" cy="52" r="24" fill="none" stroke="#C9932C" stroke-width="7"/><circle cx="110" cy="52" r="12" fill="#F2E8D3"/><rect x="134" y="46" width="110" height="12" rx="4" fill="#C9932C"/><rect x="228" y="58" width="12" height="22" rx="3" fill="#C9932C"/><rect x="206" y="58" width="12" height="18" rx="3" fill="#C9932C"/><rect x="40" y="20" width="44" height="60" rx="5" fill="#EFE7D2" stroke="#B8A888" stroke-width="2"/><path d="M48 32 L76 32 M48 44 L70 44 M48 56 L74 56" stroke="#B8A888" stroke-width="2"/></svg>';
}
