// 밝은 국악풍 배경음 (Web Audio 합성): 평조(밝은 5음계) · 가야금 뜯는 소리 · 대금 · 장구.
// 실제 음원 URL을 주면 그 파일을 반복 재생한다.
(function(){
  let ctx, master, dry, rev, timer, mT=0, bT=0, step=0, beatN=0, audioEl=null, running=false, mode='calm';
  // calm: 굿거리풍(시작·준비) / tense: 자진모리풍, 빠르고 힘차게(토론) / solemn: 중모리풍, 넉넉하고 따뜻하게(판정·결과)
  const MODES={
    calm:{beat:.42, base:293.66, vel:.11, cycle:12, drums:{0:'D',2:'T',3:'K',5:'T',6:'K',8:'T',9:'K',11:'T'}, voice:'pluck', flute:.35},
    tense:{beat:.27, base:293.66, vel:.095, cycle:12, drums:{0:'D',2:'T',3:'K',4:'T',5:'T',6:'D',8:'T',9:'K',10:'T',11:'T'}, voice:'pluck', flute:.6, kkw:true},
    solemn:{beat:.62, base:261.63, vel:.08, cycle:12, drums:{0:'D',3:'K',6:'T',9:'K'}, voice:'flute', flute:0}
  };
  const SC=[0,2,4,7,9,12,14,16,19,21,24]; // 평조(궁·상·각·치·우) — 밝은 5음계
  const SEQ={
    calm:[[4,1.5],[5,.5],[4,1],[3,1],[4,1],[2,1],[3,1.5],[4,.5],[5,1],[4,3],[5,1],[6,1],[7,1],[6,1.5],[5,.5],[4,1],[3,1],[2,1],[3,1],[4,3],[2,1],[3,1],[4,1],[5,2],[4,1],[3,1],[2,1],[0,1],[2,1],[3,1],[2,3],[-1,1]],
    tense:[[4,1],[5,1],[6,1],[5,1],[4,1],[3,1],[4,2],[5,1],[4,1],[3,1],[2,1],[3,1],[4,1],[5,2],[7,1],[6,1],[5,1],[4,1],[5,1],[6,1],[7,2],[6,1],[5,1],[4,1],[3,1],[2,1],[3,1],[4,3],[-1,1],[7,1],[8,1],[7,1],[6,1],[5,2],[6,1],[7,1],[5,1],[4,1],[3,2],[4,1],[5,1],[4,4]],
    solemn:[[2,2],[3,1],[4,3],[5,2],[4,1],[3,3],[4,2],[5,1],[6,2],[5,1],[4,4],[3,2],[2,1],[3,3],[4,2],[5,1],[4,2],[2,1],[3,4],[-1,2]]
  };
  const hz=(s,b)=>b*Math.pow(2,s/12);
  function impulse(){ const len=ctx.sampleRate*2.2, b=ctx.createBuffer(2,len,ctx.sampleRate);
    for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3); } return b; }
  function setup(){
    const AC=window.AudioContext||window.webkitAudioContext; try{ ctx=new AC({latencyHint:'playback'}); }catch(e){ ctx=new AC(); }
    ctx.onstatechange=()=>{ if(ctx.state==='running' && running) restartClock(); };
    master=ctx.createGain(); master.gain.value=0;
    const comp=ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    rev=ctx.createConvolver(); rev.buffer=impulse(); const rg=ctx.createGain(); rg.gain.value=.32; rev.connect(rg); rg.connect(master);
    dry=ctx.createGain(); dry.gain.value=.85; dry.connect(master);
    // 아주 옅은 지속음(궁·치) — 바닥을 받쳐 주되 어둡지 않게
    [[146.83,.018],[220,.012]].forEach(([f,g])=>{ const o=ctx.createOscillator(); o.type='sine'; o.frequency.value=f;
      const gn=ctx.createGain(); gn.gain.value=g; const l=ctx.createOscillator(); l.frequency.value=.12; const lg=ctx.createGain(); lg.gain.value=g*.5;
      l.connect(lg); lg.connect(gn.gain); o.connect(gn); gn.connect(dry); gn.connect(rev); o.start(); l.start(); });
  }
  // 가야금: 또렷한 뜯음 + 농현(살짝 흔들기)
  function pluck(t,f,dur,vel){
    const o=ctx.createOscillator(); o.type='triangle'; o.frequency.setValueAtTime(f*1.012,t); o.frequency.exponentialRampToValueAtTime(f,t+.06);
    const o2=ctx.createOscillator(); o2.type='sine'; o2.frequency.value=f*2;
    const vib=ctx.createOscillator(); vib.frequency.value=5.2; const vg=ctx.createGain(); vg.gain.setValueAtTime(0,t); vg.gain.linearRampToValueAtTime(f*.012,t+Math.min(.5,dur*.6)); vib.connect(vg); vg.connect(o.frequency);
    const g=ctx.createGain(); const end=t+Math.max(.5,Math.min(2.2,dur*1.4));
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vel,t+.006); g.gain.exponentialRampToValueAtTime(vel*.35,t+.18); g.gain.exponentialRampToValueAtTime(.0005,end);
    const g2=ctx.createGain(); g2.gain.value=.35;
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.setValueAtTime(4200,t); lp.frequency.exponentialRampToValueAtTime(1400,t+.4);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(dry); lp.connect(rev);
    [o,o2,vib].forEach(x=>{ x.start(t); x.stop(end+.05); });
  }
  // 대금: 부드러운 숨결 + 떨림
  function flute(t,f,dur,vel){
    const o=ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(f*.985,t); o.frequency.exponentialRampToValueAtTime(f,t+.12);
    const vib=ctx.createOscillator(); vib.frequency.value=4.8; const vg=ctx.createGain(); vg.gain.setValueAtTime(0,t); vg.gain.linearRampToValueAtTime(f*.018,t+Math.max(.3,dur*.6)); vib.connect(vg); vg.connect(o.frequency);
    const n=ctx.createBufferSource(), b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*Math.max(.3,dur)),ctx.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    n.buffer=b; const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=f*2; bp.Q.value=3; const ng=ctx.createGain(); ng.gain.value=vel*.25;
    const g=ctx.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vel,t+.09); g.gain.setValueAtTime(vel*.9,Math.max(t+.1,t+dur-.12)); g.gain.linearRampToValueAtTime(0,t+dur);
    o.connect(g); n.connect(bp); bp.connect(ng); ng.connect(g); g.connect(dry); g.connect(rev);
    o.start(t); vib.start(t); n.start(t); o.stop(t+dur+.05); vib.stop(t+dur+.05); n.stop(t+dur+.05);
  }
  // 장구: 덩(양편) · 쿵(북편) · 덕(채편)
  function kung(t,v){ const o=ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(70,t+.18);
    const g=ctx.createGain(); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+.45); o.connect(g); g.connect(dry); o.start(t); o.stop(t+.5); }
  function deok(t,v){ const n=ctx.createBufferSource(), b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.06),ctx.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);
    n.buffer=b; const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1900; bp.Q.value=2.5; const g=ctx.createGain(); g.gain.value=v;
    n.connect(bp); bp.connect(g); g.connect(dry); g.connect(rev); n.start(t); }
  function kkw(t,acc){ const o=ctx.createOscillator(); o.type='square'; o.frequency.value=acc?1320:1180; const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=2600; bp.Q.value=4;
    const g=ctx.createGain(); g.gain.setValueAtTime(acc?.028:.016,t); g.gain.exponentialRampToValueAtTime(.0005,t+.12); o.connect(bp); bp.connect(g); g.connect(dry); o.start(t); o.stop(t+.14); }
  function sched(){
    const M=MODES[mode], BT=M.beat, seq=SEQ[mode];
    while(mT<ctx.currentTime+1.5){
      const [ix,beats]=seq[step%seq.length], dur=beats*BT;
      if(ix>=0){ const f=hz(SC[ix],M.base);
        if(M.voice==='pluck'){ pluck(mT,f,dur,M.vel); if(beats>=1.5) pluck(mT+dur*.5,f,dur*.5,M.vel*.45); if(M.flute && (step%8<4)) flute(mT,f*2,Math.max(dur*.95,.2),M.vel*M.flute*.55); }
        else { flute(mT,f*2,Math.max(dur*.96,.3),M.vel); pluck(mT,f,dur,M.vel*.7); }
      }
      mT+=dur; step++;
    }
    while(bT<ctx.currentTime+1.5){
      const k=beatN%M.cycle, hit=M.drums[k];
      if(hit==='D'){ kung(bT,.32); deok(bT,.09); } else if(hit==='K') kung(bT,.2); else if(hit==='T') deok(bT,.07);
      if(M.kkw && k%3===0) kkw(bT,k===0);
      bT+=BT; beatN++;
    }
  }
  // 모바일(특히 iOS) 대응: 무음 스위치에도 들리도록 오디오 세션을 '재생'으로 전환하고, 사용자 터치 안에서 오디오를 깨운다.
  let unlockEl=null;
  function silentWavUrl(){ const sr=8000,n=sr/2,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};
    w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    return URL.createObjectURL(new Blob([b],{type:'audio/wav'})); }
  function unlock(){
    try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
    try{ if(!unlockEl){ unlockEl=document.createElement('audio'); unlockEl.src=silentWavUrl(); unlockEl.loop=true; unlockEl.setAttribute('playsinline',''); unlockEl.preload='auto'; }
      const p=unlockEl.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){}
    if(ctx){ try{ const src=ctx.createBufferSource(); src.buffer=ctx.createBuffer(1,1,22050); src.connect(ctx.destination); src.start(0); }catch(e){}
      if(ctx.state!=='running'){ const p=ctx.resume(); if(p&&p.catch) p.catch(()=>{}); } }
  }
  function rearm(){ if(running && ctx && ctx.state!=='running') unlock(); }
  ['touchend','pointerup','click','keydown'].forEach(ev=>document.addEventListener(ev,rearm,{passive:true}));
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) rearm(); });
  function restartClock(){ if(!ctx) return; mT=bT=ctx.currentTime+0.2; }
  window.GugakBGM={
    start(vol,url){
      vol=Math.max(0,Math.min(1,vol==null?.5:vol)); running=true;
      if(url){ if(!audioEl||audioEl.src!==url){ if(audioEl) audioEl.pause(); audioEl=new Audio(url); audioEl.loop=true; } audioEl.volume=vol; audioEl.play().catch(()=>{}); return; }
      if(!ctx) setup(); unlock();
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value,ctx.currentTime);
      master.gain.linearRampToValueAtTime(vol*0.9,ctx.currentTime+1.5);
      mT=bT=ctx.currentTime+0.2; clearInterval(timer); timer=setInterval(sched,300); sched();
    },
    stop(){
      running=false; if(audioEl) audioEl.pause(); if(unlockEl) unlockEl.pause();
      if(ctx){ master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value,ctx.currentTime); master.gain.linearRampToValueAtTime(0,ctx.currentTime+1); setTimeout(()=>{ if(!running){ clearInterval(timer); } },1100); }
    },
    setMode(m){ if(!MODES[m]||m===mode) return; mode=m; step=0; beatN=0; if(ctx){ mT=bT=Math.max(mT,bT); } },
    setVolume(v){ if(audioEl) audioEl.volume=v; if(ctx&&running) master.gain.linearRampToValueAtTime(v*0.9,ctx.currentTime+0.3); },
    get running(){ return running; }
  };
})();
