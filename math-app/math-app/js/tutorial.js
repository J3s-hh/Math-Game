/* ===== GUIDED TUTORIAL: edit the TUT list to change the steps (English) =====
   text = guide message | car = new car enters {x, fn} | sign = custom sign html (else the car's function)
   hl = glow 'xtag' or 'sign' | pick = tap-to-answer {opts:[[label, 1 if correct]], roads:true for road buttons, miss:hint}
   leave = car drives away after the correct answer | end = last step */
const rs=(rule,x)=>`<span class="fn">Rule:</span><span class="big">${rule}</span><span style="opacity:.5">|</span><span class="fn">x =</span><span class="big">${fmt(x)}</span>`;
const TUT=[
 {car:{x:2,fn:'add3'},text:'Hi! I am your Traffic Guide. Let me show you how to control the traffic in Function City.'},
 {text:'A car arrived! The number above it is called x. It is the car’s input.',hl:'xtag'},
 {text:'This sign shows the rule. It tells you what to do with x.',hl:'sign'},
 {sign:'<span class="big">2</span><span class="fn">➜</span><span class="big">x + 3</span><span class="fn">➜</span><span class="big">?</span>',
  text:'A function is like a machine: an input goes in, the rule works on it, and an output comes out.'},
 {sign:rs('x + 3',2),text:'Your turn! Replace x with 2. What is 2 + 3?',pick:{opts:[[3],[4],[5,1]],miss:'Not quite. Start at 2 and count 3 steps up.'},leave:1},
 {car:{x:-1,fn:'add3'},sign:rs('x + 3',-1),text:'Negative numbers work the same way. Replace x with −1. What is −1 + 3?',
  pick:{opts:[[1],[2,1],[4]],miss:'Start at −1 and move 3 steps to the right.'},leave:1},
 {car:{x:-2,fn:'pw1'},text:'Now the sign has two rules! This is a piecewise function. Each rule has a condition that tells you when to use it.',hl:'sign'},
 {text:'This car has x = −2. Check the conditions. Is −2 less than 0? Choose the road.',
  pick:{roads:1,opts:[['⬅ x < 0',1],['x ≥ 0 ➡']],miss:'Check again: is −2 less than 0? Yes, it is.'}},
 {sign:rs('x + 5',-2),text:'Good route! Now use the rule for that road. What is −2 + 5?',
  pick:{opts:[[-4],[3,1],[7]],miss:'Use x + 5. Replace x with −2.'},leave:1},
 {car:{x:0,fn:'pw1'},text:'Tip: watch the boundaries! This car has x = 0. Which road includes 0?',
  pick:{roads:1,opts:[['⬅ x < 0'],['x ≥ 0 ➡',1]],miss:'The sign ≥ means “greater than or equal to”, so 0 belongs here.'}},
 {sign:rs('2x',0),text:'Use the rule 2x with x = 0. What is 2 × 0?',pick:{opts:[[2],[0,1],[5]],miss:'Anything multiplied by 0 is 0.'},leave:1},
 {end:1,text:'Great job, Traffic Controller! Remember: 1) Read x. 2) Pick the road if there are conditions. 3) Calculate with the rule.'}
];
let ts=0,T={};
function hudMode(t){['hScore','hJams'].forEach(id=>$(id).parentElement.style.display=t?'none':'');$('hStreak').style.display=t?'none':'';$('flowwrap').style.display=t?'none':''}
function tsay(t,bad){say(t,bad);$('msg').classList.add('tutm')}
function enterCar(x){
  const car=$('car'),img=$('vimg'),v=ASSETS.vehicles[vc++%ASSETS.vehicles.length];
  setVeh(v);
  $('xtag').textContent='x = '+fmt(x);car.className='reset';void car.offsetWidth;Snd.honk();Snd.engine();
  requestAnimationFrame(()=>{car.className='in mv';puffs(900);setTimeout(()=>car.classList.remove('mv'),900)});
}
function tutorial(){
  hudMode(true);$('scene').dataset.t='day';show('game');ts=0;light('go');
  $('car').className='reset';$('choices').innerHTML='';Snd.music();tstep();
}
function tnext(ms){setTimeout(()=>{ts++;tstep()},ms)}
function tstep(){
  const s=TUT[ts],box=$('choices');
  $('hLevel').textContent=`Tutorial · ${ts+1}/${TUT.length}`;
  $('xtag').classList.remove('pulse');$('sign').classList.remove('pulse');
  if(s.car){T=s.car;enterCar(T.x)}
  if(s.sign)$('sign').innerHTML=s.sign;else if(s.car)renderSign(FUNCS[T.fn]);
  tsay(s.text);if(s.hl)$(s.hl).classList.add('pulse');
  box.innerHTML='';box.className=s.pick&&s.pick.roads?'r':'';
  if(s.pick){
    const btns=[];
    s.pick.opts.forEach(([l,ok],i)=>{
      const b=document.createElement('button');b.className='btn';b.textContent=typeof l==='number'?fmt(l):l;btns.push([b,ok]);
      b.onclick=()=>{
        Snd.tap();
        if(!ok){Snd.bad();b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),400);
          tsay('Try again! '+s.pick.miss,true);btns.forEach(([x,o])=>o&&x.classList.add('pulse'));return}
        btns.forEach(([x])=>x.onclick=null);b.classList.remove('pulse');b.classList.add('good');Snd.ok();
        if(s.pick.roads){$('car').className=(i?'R':'L')+' mv';puffs(700);setTimeout(()=>$('car').classList.remove('mv'),700);tnext(900)}
        else if(s.leave){burst();flash('g');pop('Correct!');tsay('Correct! Nice work.');
          setTimeout(()=>{$('car').className='out mv';puffs(900);Snd.engine()},600);tnext(1700)}
        else tnext(600);
      };
      box.appendChild(b);
    });
  }else if(s.end){
    prog.tutorial=true;store.set(prog);Snd.win();setTimeout(burst,200);
    box.className='';
    box.innerHTML='<button class="btn nx" id="t1">▶ Level 1</button><button class="btn ghost" id="t2">↻ Replay</button><button class="btn ghost" id="t3">☰ Menu</button>';
    $('t1').onclick=()=>{Snd.tap();start(0)};$('t2').onclick=()=>{Snd.tap();tutorial()};$('t3').onclick=()=>{Snd.tap();home()};
  }else{
    box.innerHTML='<button class="btn nx pulse" id="tn">Next ▶</button>';
    $('tn').onclick=()=>{Snd.tap();ts++;tstep()};
  }
}
