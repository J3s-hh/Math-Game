/* ===== HUB: main menu, game list, game popup, settings, patience meter ===== */
const SET=Object.assign({sfx:.8,mus:.6},(()=>{try{return JSON.parse(localStorage.getItem('fc.settings'))||{}}catch(e){return{}}})());
const saveSet=()=>{try{localStorage.setItem('fc.settings',JSON.stringify(SET))}catch(e){}};
const applySet=()=>{Snd.setSfx(SET.sfx);Snd.setMus(SET.mus)};
applySet();

/* Add a new game = add one object here. Games with src: open in their own page (games/<id>/index.html). */
const GAMES=[
  {id:'traffic',icon:'🚦',name:'Function City',tag:'Traffic Control',
   desc:'Control the traffic! Evaluate functions, pick the right road for piecewise rules, and solve for x. 10 levels.',
   play:()=>levels(),tut:()=>tutorial()},
  {id:'cards',icon:'🃏',name:'Function Cards',tag:'Stack & Score',
   desc:'Drag function cards to add, subtract, multiply and compose them to hit the target. 10 levels.',
   src:'games/cards/index.html'},
  {id:'trig',icon:'🚂',name:'Sequence Express ',tag:'Train Express',
   desc:'Rescue the hiker! Build sin, cos, tan and their reciprocals from the sides of a right triangle. 8 levels.',
   src:'games/trig/index.html'}
];

function openGames(){
  show('games');const l=$('glist');l.innerHTML='';
  GAMES.forEach(g=>{
    const b=document.createElement('button');b.className='gcard';
    b.innerHTML=`<span class="gic">${g.icon}</span><span><b>${g.name}</b><small>${g.tag}</small></span>`;
    b.onclick=()=>{Snd.tap();openPop(g)};l.appendChild(b);
  });
}
function openPop(g){
  const hasTut=!!g.tut;
  $('pbox').innerHTML=`<span class="gic">${g.icon}</span><h3>${g.name}</h3><p>${g.desc}</p>
    <button class="btn big" id="pPlay" style="font-size:1.6rem;padding:12px">▶ PLAY</button>
    <button class="btn ghost" id="pTut" ${hasTut?'':'disabled'}>${hasTut?'❓ TUTORIAL':'❓ TUTORIAL (soon)'}</button>
    <button class="btn ghost" id="pClose" style="padding:8px">Close</button>`;
  $('pop').classList.add('on');
  $('pClose').onclick=()=>{Snd.tap();$('pop').classList.remove('on')};
  $('pPlay').onclick=()=>{Snd.tap();$('pop').classList.remove('on');g.src?openExt(g):g.play()};
  if(hasTut)$('pTut').onclick=()=>{Snd.tap();$('pop').classList.remove('on');g.tut()};
}
function openExt(g){
  show('ext');const f=$('xf');f.src=g.src;
  f.onload=()=>{try{ /* make the game's sound follow the Settings slider (needs a web server, e.g. Live Server) */
    const w=f.contentWindow,o=w.tone;if(o&&!w.__vol){w.__vol=1;w.tone=(a,b,c,d,v)=>o(a,b,c,d,(v==null?.16:v)*SET.sfx)}}catch(e){}};
}
$('xBack').onclick=()=>{Snd.tap();$('xf').src='about:blank';openGames()};

/* main menu */
$('bPlay').onclick=()=>{Snd.init();Snd.tap();openGames()};
$('bSet').onclick=()=>{Snd.init();Snd.tap();show('settings')};
$('gBack').onclick=()=>{Snd.tap();home()};
$('sBack').onclick=()=>{Snd.tap();home()};
$('bBack').onclick=()=>{Snd.tap();openGames()};   /* Traffic levels -> games list */

/* settings sliders */
[['sfx','sfxv','setSfx'],['mus','musv','setMus']].forEach(([k,lab,fn])=>{
  const el=$(k);el.value=Math.round(SET[k]*100);$(lab).textContent=el.value+'%';
  el.oninput=()=>{SET[k]=el.value/100;$(lab).textContent=el.value+'%';Snd[fn](SET[k]);saveSet()};
  el.onchange=()=>{Snd.init();Snd.tap();if(k==='mus')Snd.music()};
});

/* patience meter: grace period, then slowly drains green -> red. Runs for Traffic only. */
let patT=null;
function setPat(p){$('patbar').style.width=p*100+'%';$('patbar').style.background=`hsl(${p*120} 80% 50%)`;$('pface').textContent=p>.6?'😊':p>.3?'😐':'😠'}
function patStop(){clearInterval(patT);patT=null}
function patStart(){
  patStop();setPat(1);
  const grace=L.theme==='night'?6000:8000,span=15000,t0=Date.now();let honked=0;
  patT=setInterval(()=>{
    const e=Date.now()-t0-grace;if(e<0)return;
    const p=Math.max(0,1-e/span);setPat(p);
    if(p<.35&&!honked){honked=1;Snd.honk()}
    if(p===0){patStop();miss=true;streak=0;jams++;Snd.bad();flash('r');upd();
      say('The traffic is getting impatient! Take a breath and re-read the sign.',true)}
  },200);
}
