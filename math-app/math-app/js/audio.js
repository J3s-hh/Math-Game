/* Sounds are generated with Web Audio, so no audio files are needed. */
const Snd=(()=>{
  let sv=1,mv=1,ac,sfx=true,mus=true,timer,step=0;
  const ctx=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac};
  function note(f,t,d,type,v,on){
    if(!on||v<=0)return;const a=ctx(),o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;
    o.type=type;o.frequency.setValueAtTime(f,s);g.gain.setValueAtTime(v,s);
    g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(a.destination);o.start(s);o.stop(s+d+.02);
  }
  const S=(f,t,d,type='sine',v=.18)=>note(f,t,d,type,v*sv,sfx);
  const scale=[262,294,330,392,440,523,587,659];
  const tune=[0,2,4,2,5,4,2,1, 0,2,4,7,5,4,2,0];
  return{
    init(){ctx()},setSfx(v){sv=v},setMus(v){mv=v},
    tap:()=>S(520,0,.06,'triangle'),
    ok:()=>[523,659,784].forEach((f,i)=>S(f,i*.08,.2,'triangle')),
    coin:()=>{S(988,0,.08,'square',.07);S(1319,.08,.25,'square',.07)},
    bad:()=>{S(170,0,.25,'sawtooth',.14);S(120,.12,.3,'sawtooth',.14)},
    honk:()=>{[0,.2].forEach(t=>{S(330,t,.14,'square',.06);S(392,t,.14,'square',.06)})},
    engine(){
      if(!sfx)return;const a=ctx(),o=a.createOscillator(),g=a.createGain(),s=a.currentTime;
      o.type='sawtooth';o.frequency.setValueAtTime(70,s);o.frequency.linearRampToValueAtTime(140,s+.8);
      g.gain.setValueAtTime(.05*sv+.0001,s);g.gain.linearRampToValueAtTime(0,s+.9);o.connect(g).connect(a.destination);o.start(s);o.stop(s+.95);
    },
    win:()=>[523,659,784,1047,1319].forEach((f,i)=>S(f,i*.11,.3,'triangle')),
    music(){clearInterval(timer);if(!mus)return;
      timer=setInterval(()=>{const n=tune[step%tune.length];note(scale[n],0,.35,'triangle',.05*mv,mus);
        if(step%4===0)note(scale[n]/2,0,.5,'sine',.07*mv,mus);step++},260)},
    toggleSfx(){sfx=!sfx;return sfx},
    toggleMusic(){mus=!mus;mus?this.music():clearInterval(timer);return mus}
  };
})();