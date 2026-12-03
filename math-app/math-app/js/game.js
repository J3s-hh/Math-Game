const $=id=>document.getElementById(id);
const fmt=n=>String(n).replace('-','−');
const sh=v=>v===null?'Undefined':fmt(v);
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const FALLBACK='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="100"><text y="80" font-size="80">🚗</text></svg>');
const store={get(){try{return JSON.parse(localStorage.getItem('fc.traffic')||'{}')}catch(e){return{}}},set(o){try{localStorage.setItem('fc.traffic',JSON.stringify(o))}catch(e){}}};
const prog=Object.assign({stars:{},best:{}},store.get());
let L,li=0,ci=0,score=0,jams=0,clicks=0,oks=0,streak=0,miss=false,sm=false,locked=true,vc=0,log=[];

/* ---------- screens & HUD ---------- */
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id))}
function say(t,bad){$('msg').textContent=t;$('msg').className=bad?'bad':''}
function light(s){$('light').className=s}
function upd(){
  $('hScore').textContent=score;$('hJams').textContent=jams;
  $('hStreak').textContent='🔥 '+streak;$('hStreak').classList.toggle('hot',streak>=3);
  const f=Math.max(0,100-jams*12);$('flowbar').style.width=f+'%';
  $('flowbar').style.background=f>60?'var(--mint)':f>30?'var(--sun)':'var(--pink)';
}
function home(){show('home')}
function levels(){patStop();
  show('levels');const g=$('grid');g.innerHTML='';let done=0;
  LEVELS.forEach((lv,i)=>{
    const s=prog.stars[i]||0,open=i===0||prog.stars[i-1]>0;if(s)done++;
    const b=document.createElement('button');b.className='tile'+(open?'':' lock');b.disabled=!open;
    b.innerHTML=`<span class="num">${open?i+1:'🔒'}</span><span class="mini">${[1,2,3].map(k=>`<i class="${k<=s?'on':''}">★</i>`).join('')}</span>`;
    b.onclick=()=>{Snd.init();Snd.tap();start(i)};g.appendChild(b);
  });
  $('lprog').textContent=done+'/'+LEVELS.length+' completed';
}
$('bPlay').onclick=()=>{Snd.init();Snd.tap();levels()};
$('bBack').onclick=()=>{Snd.tap();home()};
$('bExit').onclick=()=>{Snd.tap();levels()};
document.querySelectorAll('.tgs').forEach(b=>b.onclick=()=>{const on=Snd.toggleSfx();document.querySelectorAll('.tgs').forEach(x=>x.textContent=on?'🔊':'🔇')});
document.querySelectorAll('.tgm').forEach(b=>b.onclick=()=>{Snd.init();const on=Snd.toggleMusic();document.querySelectorAll('.tgm').forEach(x=>x.textContent=on?'🎵':'🔕')});

/* ---------- effects ---------- */
function burst(el=$('scene')){
  const cols=['#ffd23f','#2ee6c5','#ff5c8a','#fff'];
  for(let i=0;i<28;i++){const d=document.createElement('div');d.className='conf';d.style.background=cols[i%4];
    d.style.setProperty('--dx',(Math.random()*320-160)+'px');d.style.setProperty('--dy',(Math.random()*-220-20)+'px');
    el.appendChild(d);setTimeout(()=>d.remove(),1200)}
}
function pop(t){const p=document.createElement('div');p.className='pop';p.textContent=t;$('scene').appendChild(p);setTimeout(()=>p.remove(),1100)}
function flash(c){const f=$('flash');f.className='';void f.offsetWidth;f.className=c}
function puffs(ms){
  const end=Date.now()+ms,iv=setInterval(()=>{
    if(Date.now()>end)return clearInterval(iv);
    const r=$('vbox').getBoundingClientRect(),s=$('scene').getBoundingClientRect(),d=document.createElement('i');
    d.className='puff';d.style.left=(r.left-s.left+(+$('vimg').dataset.l||0)+6)+'px';d.style.top=(r.bottom-s.top-28)+'px';
    $('fx').appendChild(d);setTimeout(()=>d.remove(),700)},70);
}

/* ---------- vehicle image: auto-trim transparent padding so it sits on the road ---------- */
function trim(img){
  try{
    const w=img.naturalWidth,h=img.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
    const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,w,h).data;let t=-1,b=-1,l=-1;
    for(let y=0;y<h;y++)for(let i=0;i<w;i++)if(d[(y*w+i)*4+3]>40){if(t<0)t=y;b=y;if(l<0||i<l)l=i;break}
    if(t<0)return;const k=img.clientHeight/h;
    img.dataset.l=l*k;img.style.marginTop=(-t*k)+'px';img.style.marginBottom=(-(h-1-b)*k)+'px';
  }catch(e){}
}
function setVeh(v){
  const img=$('vimg');img.style.marginTop=img.style.marginBottom='';img.dataset.l=0;
  img.onerror=()=>{img.onerror=null;img.src=FALLBACK};img.onload=()=>trim(img);
  img.style.height=v.h+'px';img.style.transform=v.flip?'scaleX(-1)':'';img.src=encodeURI(v.src);
}

/* ---------- game flow ---------- */
function start(i){patStop();
  li=i;L=LEVELS[i];ci=0;score=0;jams=0;clicks=0;oks=0;streak=0;log=[];
  hudMode(false);$('scene').dataset.t=L.theme||'day';show('game');upd();light('go');
  $('car').className='reset';$('sign').innerHTML='';$('choices').innerHTML='';
  $('hLevel').textContent='Lv '+(i+1);say(L.intro);Snd.music();
  setTimeout(()=>pop(L.name),300);setTimeout(nextCar,1500);
}
function renderSign(fn){
  $('sign').innerHTML=fn.length===1
    ?`<span class="fn">f(x) =</span><span class="big">${fn[0].rule}</span>`
    :`<span class="fn">f(x) =</span><span class="brace">{</span><div>${fn.map(p=>`<div class="row"><span>${p.rule}</span><span>${p.cond}</span></div>`).join('')}</div>`;
}
const compSign=C=>`<div class="two"><div><span class="fn">f(x) =</span> <b class="big">${C.f.rule}</b></div><div><span class="fn">g(x) =</span> <b class="big">${C.g.rule}</b></div></div>`;
function compPiece(c){
  const C=COMPS[c.comp],x=c.x,g=C.g.f(x);
  return{rule:'f(g(x))',f:v=>C.f.f(C.g.f(v)),alt:v=>C.g.f(C.f.f(v)),
    sign:compSign(C)+`<span class="big">f(g(${fmt(x)})) = ?</span>`,
    h:()=>`First g(${fmt(x)}) = ${fmt(g)}. Then f(${fmt(g)}) = ?`,
    l:(x,a)=>`g(${fmt(x)}) = ${fmt(g)}, then f(${fmt(g)}) = ${fmt(a)}`};
}
function nextCar(){
  if(ci>=L.cars.length)return finish();
  const c=L.cars[ci],car=$('car'),img=$('vimg'),v=ASSETS.vehicles[vc++%ASSETS.vehicles.length];
  miss=false;locked=true;light('stop');$('choices').innerHTML='';
  setVeh(v);
  $('hLevel').textContent=`Lv ${li+1} · ${ci+1}/${L.cars.length}`;
  $('xtag').textContent=c.y!==undefined?'f(x) = '+fmt(c.y):'x = '+fmt(c.x);
  if(c.comp)$('sign').innerHTML=compSign(COMPS[c.comp]);else renderSign(FUNCS[c.fn]);
  say('Incoming vehicle...');car.className='reset';void car.offsetWidth;Snd.honk();Snd.engine();
  requestAnimationFrame(()=>{car.className='in mv';puffs(900);setTimeout(()=>car.classList.remove('mv'),900)});
  setTimeout(()=>{
    light('go');locked=false;patStart();
    if(c.comp){say(c.hint||`Find f(g(${fmt(c.x)})). Do g first!`);answers(c,compPiece(c))}
    else if(c.y!==undefined){say(c.hint||'Work backwards: which x gives this output?');typein(c)}
    else{const fn=FUNCS[c.fn];
      if(fn.length>1){say(c.twist||c.hint||'Which road is open? Check the condition.');roads(c,fn)}
      else{say(c.hint||(fn[0].dom?'Can x be used here? Watch the denominator!':'Evaluate f('+fmt(c.x)+')'));answers(c,fn[0])}}
  },1000);
}
function roads(c,fn){
  sm=false;const box=$('choices');box.className='r';box.innerHTML='';
  fn.forEach((p,i)=>{
    const b=document.createElement('button');b.className='btn';
    b.textContent=(i===0?'⬅ ':'')+p.cond+(i===fn.length-1?' ➡':'');
    b.onclick=()=>{
      if(locked)return;Snd.tap();clicks++;
      if(p.test(c.x)){
        locked=true;oks++;Snd.ok();b.classList.add('good');
        $('car').className=(fn.length===2?(i?'R':'L'):['L','M','R'][i])+' mv';puffs(700);
        setTimeout(()=>$('car').classList.remove('mv'),700);
        say('Good route! Now evaluate it.');setTimeout(()=>answers(c,p),800);
      }else wrong(b,`Is ${fmt(c.x)} ${p.cond}? Check again.`,`x = ${fmt(c.x)} fits ${fn.find(q=>q.test(c.x)).cond}`,c);
    };
    box.appendChild(b);
  });
}
function answers(c,p){
  sm=false;const x=c.x,ans=p.f(x),set=new Set([ans]),box=$('choices');
  (c.comp?[p.alt]:FUNCS[c.fn].map(q=>q.f)).forEach(f=>set.add(f(x)));
  if(p.dom)set.add(null);
  for(const d of [1,-1,2,-2,3])if(set.size<3)set.add((ans||0)+d);
  let rest=[...set].filter(v=>v!==ans);
  rest=(p.dom&&ans!==null)?[null,...shuffle(rest.filter(v=>v!==null))]:shuffle(rest);
  const sub=p.rule.replace(/x/g,'('+fmt(x)+')');
  box.className='';box.innerHTML='';
  $('sign').innerHTML=p.sign||`<span class="fn">Rule:</span><span class="big">${p.rule}</span><span style="opacity:.5">|</span><span class="fn">x =</span><span class="big">${fmt(x)}</span>`;
  shuffle([ans,...rest.slice(0,2)]).forEach(v=>{
    const b=document.createElement('button');b.className='btn';b.textContent=sh(v);if(v===null)b.style.fontSize='1.2rem';
    b.onclick=()=>{
      if(locked)return;Snd.tap();clicks++;
      if(v===ans){locked=true;oks++;b.classList.add('good');correct()}
      else wrong(b,p.h?p.h():`Replace x with ${fmt(x)}: ${sub} = ?`,p.l?p.l(x,ans):`${sub} = ${sh(ans)}`,c);
    };
    box.appendChild(b);
  });
  locked=false;
}
function typein(c){
  sm=false;const box=$('choices'),rule=FUNCS[c.fn][0].rule;
  box.className='t';
  box.innerHTML='<input id="ti" type="text" inputmode="numeric" autocomplete="off" placeholder="x = ?"><button class="btn" id="neg">±</button><button class="btn go" id="ok">OK</button>';
  const ti=$('ti');
  $('neg').onclick=()=>{Snd.tap();ti.value=ti.value.startsWith('-')?ti.value.slice(1):'-'+ti.value;ti.focus()};
  const submit=()=>{
    if(locked)return;const v=parseInt(ti.value.replace('−','-'),10);if(isNaN(v))return;
    Snd.tap();clicks++;
    if(v===c.ans){locked=true;oks++;ti.classList.add('good');correct()}
    else{wrong(ti,`Solve ${rule} = ${fmt(c.y)}. Undo the steps one by one.`,`${rule} = ${fmt(c.y)}, so x = ${fmt(c.ans)}`,c);ti.value=''}
  };
  $('ok').onclick=submit;ti.onkeydown=e=>{if(e.key==='Enter')submit()};
  locked=false;
}
function correct(){patStop();
  const gain=miss?50:150,combo=(!miss&&streak>=2)?50:0;
  streak=miss?0:streak+1;score+=gain+combo;
  Snd.ok();if(combo)setTimeout(Snd.coin,250);
  burst();flash('g');pop('+'+(gain+combo)+(combo?' Combo!':!miss?' Perfect!':''));
  say('Correct!');$('choices').innerHTML='';upd();
  setTimeout(()=>{$('car').className='out mv';puffs(900);Snd.engine()},600);
  setTimeout(()=>{ci++;nextCar()},1700);
}
function wrong(btn,hint,logText,c){
  if(!sm){log.push({x:c.x!==undefined?'x = '+fmt(c.x):'f(x) = '+fmt(c.y),t:logText});sm=true}
  miss=true;streak=0;jams++;Snd.bad();flash('r');
  btn.classList.add('wrong');setTimeout(()=>btn.classList.remove('wrong'),400);
  const a=$('app'),vb=$('vbox');a.classList.remove('shake');void a.offsetWidth;a.classList.add('shake');
  vb.classList.remove('jolt');void vb.offsetWidth;vb.classList.add('jolt');
  light('stop');setTimeout(()=>light('go'),700);
  say('Traffic jam! Hint: '+hint,true);upd();
}
function finish(){
  const acc=clicks?Math.round(oks/clicks*100):100,stars=acc>=90?3:acc>=70?2:1;
  prog.stars[li]=Math.max(prog.stars[li]||0,stars);prog.best[li]=Math.max(prog.best[li]||0,score);store.set(prog);
  show('end');Snd.win();
  $('end').innerHTML=`<h2 class="gold">COMPLETED</h2>
    <div class="stars">${[1,2,3].map(i=>`<span class="st${i<=stars?' on':''}" style="animation-delay:${.3+i*.35}s">★</span>`).join('')}</div>
    <div class="stats"><div><b>${score}</b>Score</div><div><b>${acc}%</b>Accuracy</div><div><b>${jams}</b>Jams</div></div>
    <ul class="box"><li><b>What you learned</b></li>${L.learned.map(t=>`<li>✔ ${t}</li>`).join('')}</ul>
    ${log.length?`<ul class="box"><li><b>Review your mistakes</b></li>${log.slice(0,3).map(m=>`<li>${m.x}: ${m.t}</li>`).join('')}</ul>`:''}
    <div class="row3"><button class="btn ghost" id="br">↻ Retry</button><button class="btn ghost" id="bm">☰ Menu</button>
    <button class="btn" id="bn">${LEVELS[li+1]?'Next ▶':'Finish ★'}</button></div>`;
  for(let i=1;i<=stars;i++)setTimeout(Snd.coin,300+i*350);
  $('br').onclick=()=>{Snd.tap();start(li)};$('bm').onclick=()=>{Snd.tap();levels()};
  $('bn').onclick=()=>{Snd.tap();LEVELS[li+1]?start(li+1):levels()};
  setTimeout(()=>burst($('end')),200);
}
home();