// ─────────────────────────────────────────────────────────────
// 조선 어전회의 — 게임 본체 (React 클래스 컴포넌트)
// scripts/port-from-source.mjs 가 source/logic.js + source/template.html 에서 생성한 뒤 손으로 다듬는 파일.
// 원본 로직(메서드 이름·state 모양)은 그대로 두었다. 원격 모둠 메시지 형식과 채점 결과가 원본과 같아야 한다.
// 게임 데이터는 ./data.js, 교사용 설정값은 ./config.js 에서 고친다.
// ─────────────────────────────────────────────────────────────
import React, { Fragment } from 'react';
import Peer from 'peerjs';
import * as D from './data.js';
import { CONFIG } from './config.js';
import { asset } from '../lib/asset.js';
import { I, L, S } from '../lib/tpl.jsx';
import './hover.css';

// 원본의 window.__res(키, 기본 경로) 대신: public/ 아래 그림 경로를 배포 경로에 맞춘다.
const res = (_key, fallback) => asset(fallback);

export default class Game extends React.Component {
  static defaultProps = CONFIG;
  static ORGS = D.ORGS;
  static CONCEPTS = D.CONCEPTS;
  static SCORING = D.SCORING;
  static QUESTIONS = D.QUESTIONS;
  static STEPS = D.STEPS;
  static EXCHANGES = D.EXCHANGES;
  static THREADS = D.THREADS;
  static MEMBERS = D.MEMBERS;
  static ABSORB = D.ABSORB;
  static KING_MOD = D.KING_MOD;
  static KING_WEAK = D.KING_WEAK;
  static KING_R1 = D.KING_R1;
  static KING_R3 = D.KING_R3;
  static MODERN = D.MODERN;
  static GOALQ = D.GOALQ;
  static EDICT = D.EDICT;

  logRef = React.createRef();
  gid = 0;
  state = this.fresh();

  fresh(extra) {
    return { screen:0, maxStep:0, mode:null, teams:[], activeTeam:0, pending:null, prepTeam:0, prepTab:'A',
      timeLeft:this.prepSecs(), timerOn:false, timeUp:false, roundLeft:0, roundOn:false, roundUp:false, inbox:[], typing:null, thinking:null, autoPaused:false, showDetail:false, council:null, councilUsed:{}, showHints:false, quiz:{}, events:[], spk:{}, missionView:null, round:1, turnIdx:0, log:[], drafts:[],
      showScale:false, resultTeam:0, modalOrg:null, preview:false, previewTab:'org', conceptQ:'', confirmReset:false, pendingMode:null,
      reflection:'', script:null, gq:{}, essay:{}, essayOpen:{}, narrow: typeof window!=='undefined' && window.innerWidth<820, ...(extra||{}) };
  }
  prepSecs(){ return Math.max(1, Number(this.props && this.props.prepMinutes) || 10) * 60; }
  roundSecs(r){ const p=this.props||{}; const v=[0, p.r1Minutes??6, p.r2Minutes??8, p.r3Minutes??3][r]; return Math.max(1, Number(v)||3) * 60; }
  speedF(){ const m={'느리게':1.5,'보통':1,'빠르게':0.45}; return m[this.props && this.props.aiSpeed] || 1; }
  readGap(t){ return Math.min(9000, Math.max(2600, String(t||'').length*55)) * this.speedF(); }
  // 자동 진행 대표의 말: '왕'을 '전하'로, 문장 끝을 조선 어투로
  say(t){ return this.joseon(String(t||'').replace(/(^|[\s(“"])왕(에게|께)(?=\s)/g,'$1전하께').replace(/(^|[\s(“"])왕의(?=\s)/g,'$1전하의').replace(/(^|[\s(“"])왕을(?=\s)/g,'$1전하를').replace(/(^|[\s(“"])왕이(?=\s)/g,'$1전하께서').replace(/(^|[\s(“"])왕은(?=\s)/g,'$1전하께서는')); }
  newTeam(name){ return { name, org:null, ans:{q1:'',q2:'',q3:'',q4:'',q5:''}, sugg:false, speech:'', r1:'', r3:'', r2:null }; }

  // 타이머·자동 진행은 lifecycle에 의존하지 않고 interval로 구동한다(자동 진행 멈춤 버그 수정).
  ensureTimers(){
    if(typeof window==='undefined') return;
    if(this.iv && this.ivOwner===this) return;
    clearInterval(this.iv); clearInterval(this.iv2); if(this.onResize) window.removeEventListener('resize',this.onResize);
    this.ivOwner=this;
    this.onResize=()=>{ const n=window.innerWidth<820; if(n!==this.state.narrow) this.setState({narrow:n}); };
    window.addEventListener('resize',this.onResize);
    this.iv=setInterval(()=>{ try{ this.tickSec(); }catch(e){ console.error(e); } },1000);
    this.iv2=setInterval(()=>{ try{ this.tickAuto(); }catch(e){ console.error(e); } },200);
  }
  componentDidMount(){ this.ensureTimers(); }
  componentWillUnmount(){ window.removeEventListener('resize',this.onResize); clearInterval(this.iv); clearInterval(this.iv2); this.iv=null; if(window.GugakBGM) window.GugakBGM.stop(); }
  tickSec(){
    this.setState(s=>{ const p={};
      if(s.council){ const l=s.council.left-1; if(l<=0){ p.council=null; p.autoPaused=false; p.roundOn=s.roundLeft>0; p.log=[...s.log,{kind:'king', text:'숙의를 마쳤으면 이어서 아뢰라.'}]; } else p.council={...s.council, left:l}; return p; }
      if(s.timerOn && s.timeLeft>0){ p.timeLeft=s.timeLeft-1; if(p.timeLeft===0){ p.timerOn=false; p.timeUp=true; } }
      if(s.screen===4 && s.roundOn && s.roundLeft>0){ p.roundLeft=s.roundLeft-1; if(p.roundLeft===0){ p.roundOn=false; p.roundUp=true; p.log=[...s.log,{kind:'king', text:'이번 차례의 제한 시간이 다 되었다. 남은 발언은 짧게 마무리하라.'}]; } }
      return Object.keys(p).length ? p : null; });
  }
  // 자동 진행: 생각(잠시 멈춤) → 한 글자씩 말하기 → 읽을 시간 → 다음 발언
  nextAutoEntry(st){
    if(st.inbox && st.inbox.length) return { entry:st.inbox[0], inbox:true };
    const t=this.queue(st.round, st)[st.turnIdx];
    if(t && t.kind==='auto') return { entry:t.entries[0], inbox:false };
    return null;
  }
  // ===== 음성 낭독 =====
  // 남성 한국어 음성을 우선 고르고, 없으면 낮은 음높이로 근엄하게 만든다. 기구마다 음높이·속도를 달리한다.
  koVoices(){
    const all=(window.speechSynthesis.getVoices()||[]).filter(x=>/^ko/i.test(x.lang)||/korean|한국/i.test(x.name));
    const male=all.filter(x=>/injoon|hyunsu|minsang|jeonghun|bongjin|gookmin|seoyeon_m|male|남성|남자/i.test(x.name));
    return { male, all };
  }
  isMobile(){ return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1); }
  // 모바일은 첫 음성을 반드시 사용자 터치 안에서 내야 이후 자동 낭독이 허용된다.
  unlockTts(){
    const ss=window.speechSynthesis; if(!ss) return;
    try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
    try{ ss.cancel(); ss.resume(); const u=new SpeechSynthesisUtterance('음성을 켭니다'); u.lang='ko-KR'; u.volume=1; u.rate=1; u.pitch=1;
      const v=this.koVoices().all[0]; if(v) u.voice=v; ss.speak(u); this.ttsUnlocked=true; }catch(e){}
    if(!this.voiceHook){ this.voiceHook=true; try{ ss.addEventListener ? ss.addEventListener('voiceschanged',()=>{}) : (ss.onvoiceschanged=()=>{}); }catch(e){} }
  }
  splitSpeech(t){ const parts=(t.match(/[^.!?。…]+[.!?。…]*/g)||[t]).map(x=>x.trim()).filter(Boolean); const out=[]; let cur='';
    parts.forEach(p=>{ if((cur+' '+p).length>110 && cur){ out.push(cur); cur=p; } else cur=cur?cur+' '+p:p; }); if(cur) out.push(cur); return out; }
  speak(e){
    if(!this.tts || typeof window==='undefined' || !window.speechSynthesis || !e || e.kind==='player') return;
    try{ const ss=window.speechSynthesis; const mob=this.isMobile();
      if(ss.speaking||ss.pending) ss.cancel();
      const txt=String(e.text).replace(/[“”"]/g,'').replace(/\([^)]*\)/g,'');
      const u=new SpeechSynthesisUtterance(txt); u.lang='ko-KR';
      const {male,all}=this.koVoices(); const oi=e.org?this.constructor.ORGS.findIndex(o=>o.id===e.org):-1;
      const pool = male.length ? male : all;
      if(pool.length) u.voice = e.kind==='king' ? pool[0] : pool[(oi+1)%pool.length];
      // 기구별 개성: 의정부(느리고 묵직), 6조(실무적·빠름), 승정원(또렷), 의금부(낮고 엄함), 사헌부(단호), 사간원(힘찬 간언), 홍문관(학자풍), 춘추관(차분), 한성부(소탈), 성균관(온화)
      const PM=[0.72,0.88,0.95,0.6,0.8,0.9,0.84,0.78,0.92,0.86], PF=[0.22,0.38,0.45,0.08,0.3,0.42,0.33,0.26,0.4,0.36], R=[0.82,1.05,0.98,0.8,0.95,1.02,0.88,0.86,1.0,0.9];
      const k=oi<0?0:oi;
      u.pitch = e.kind==='king' ? (male.length?0.55:0.02) : (male.length?PM[k]:PF[k]);
      u.rate = (e.kind==='king' ? 0.74 : R[k]) / Math.max(.6,this.speedF());
      u.volume = 1;
      // 모바일 엔진은 음높이 0.5 미만·긴 문장에서 소리를 내지 않거나 중간에 끊긴다 → 범위를 좁히고 문장 단위로 나눠 읽는다.
      if(mob){ u.pitch=Math.max(0.6,Math.min(1.6,u.pitch)); u.rate=Math.max(0.7,Math.min(1.5,u.rate)); }
      const chunks = mob ? this.splitSpeech(txt) : [txt];
      const id=(this.speakId=(this.speakId||0)+1);
      const utts=chunks.map((c,i)=>{ const x=new SpeechSynthesisUtterance(c); x.lang=u.lang; if(u.voice) x.voice=u.voice; x.pitch=u.pitch; x.rate=u.rate; x.volume=1;
        x.onend=()=>{ if(i===chunks.length-1 && this.speakId===id) this.speaking=false; }; x.onerror=()=>{ if(this.speakId===id) this.speaking=false; }; return x; });
      this.speaking=true;
      const go=()=>{ try{ ss.resume(); utts.forEach(x=>ss.speak(x)); }catch(_){ this.speaking=false; } };
      if(mob) go(); else setTimeout(go,80);
    }catch(err){ this.speaking=false; }
  }
  pushKing(text){ const e={kind:'king', text}; this.speak(e); return e; }
  stopSpeak(){ this.speaking=false; this.speakId=(this.speakId||0)+1; try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){} }
  toggleTts(){ this.tts=!this.tts; if(!this.tts) this.stopSpeak(); else { try{ window.speechSynthesis.getVoices(); }catch(e){} this.unlockTts(); } this.forceUpdate(); }
  // ===== 숙의(타임) =====
  openCouncil(ti){
    const s=this.state, used=(s.councilUsed||{})[ti]||0, max=Math.max(0,Number(this.props&&this.props.councilMax)||2);
    if(used>=max || s.council) return;
    const secs=Math.max(15,Number(this.props&&this.props.councilSeconds)||60);
    this.stopSpeak();
    const o=this.org(s.teams[ti].org), M=this.constructor.MEMBERS[o.id]||['낭관','좌랑'];
    const kl=this.pushKing(`${o.title}${this.josa(o.title,'이','가')} 숙의를 청하니, 잠시 기다리겠노라.`);
    this.setState(st=>({ council:{team:ti, left:secs, n:used+1, asked:0, depth:{}, draft:'', chat:[{who:M[0], text:`대표 영감, 무엇을 의논하시렵니까? 우리 관청이 하는 일, 없어지면 생길 문제, 다른 기구와의 차이, 성리학과의 관련, 재정 문제 가운데 무엇이든 물어 주시옵소서.`}]},
      councilUsed:{...(st.councilUsed||{}), [ti]:used+1}, roundOn:false, autoPaused:true, log:[...st.log, kl] }));
  }
  kbAnswer(q, own){
    const C=this.constructor; const stop=new Set(['무엇','무슨','어떤','어떻게','어느','우리','기구','관청','대표','그리고','하는','있는','차이','다른','같은','대해','대하여','알려','주시오','주세요','설명','뭐야','뭔가','무엇인가','무엇이오','인가','점은','점이']);
    const tok=String(q).split(/[^가-힣A-Za-z0-9]+/).map(w=>w.replace(/(이란|란|에서|으로서|으로|로서|로|은|는|이|가|을|를|과|와|의|에|도|만|하고|이랑|랑|인가요|인가|인지|입니까|이오|요)$/,'')).filter(w=>w.length>=2 && !stop.has(w));
    if(!tok.length) return null;
    const pool=[]; const add=(t,w)=>String(t||'').split(/(?<=[.!?])\s+/).forEach(x=>{ x=x.trim(); if(x) pool.push({x,w}); });
    C.ORGS.forEach(o=>{ const w=o.id===own.id?1.3:1; [o.one,o.detail,o.status,o.relation,o.problem,o.neo,o.finance,...o.args].forEach(t=>add(t,w)); o.counters.forEach(c=>add(c.reply,w*1.2)); });
    C.CONCEPTS.forEach(c=>add(c.name+'은 '+c.desc,1.1));
    const wantsDiff=/차이|다르|다른|구분|비교/.test(q);
    let best=null;
    pool.forEach(p=>{ let sc=0, hit=0; tok.forEach(t=>{ if(this.has(p.x,t)){ sc+= t.length>=3?1.6:1; hit++; } }); if(wantsDiff && /다르|차이|반면|구분|이고,/.test(p.x)) sc+=0.8; sc*=p.w; if(hit && (!best||sc>best.sc)) best={...p,sc,hit}; });
    if(!best || best.hit<Math.min(2,tok.length)) return null;
    return best.x;
  }
  // ===== 숙의: 질문에 등장한 기구·개념·의도를 읽어 그 질문에 맞는 답을 만든다 =====
  mentions(q,x){ return this.alias(x).some(a=>this.has(q,a)); }
  first(t){ return (String(t||'').split(/(?<=[.!?])\s+/)[0]||'').trim(); }
  attackersOf(x){ return [...new Set(x.counters.map(k=>this.org(k.by).name))].join(', '); }
  allyAdvice(x,o){ const J=(w,a,b)=>w+this.josa(w,a,b);
    return `${J(x.name,'을','를')} 살리려면, 둘째 논박의 우리 차례에 ‘옹호’를 골라 ${J(x.name,'을','를')} 지목하시옵소서. 옹호를 받은 기구에는 존속 권점(○)이 하나 더해지옵니다. 옹호할 때는 ${x.name}만의 일(${x.keys.slice(0,3).join('·')})과, 없어지면 생길 일 — ${this.first(x.problem)} — 을 짚으면 힘이 실리옵니다. ${J(x.name,'을','를')} 공격해 올 만한 곳은 ${this.attackersOf(x)}이니, 그들과 무엇이 다른지도 함께 말씀하시지요. 물론 우리 ${o.name}도 살아남아야 비밀 어명을 이루옵니다.`; }
  toppleAdvice(x,o){ const J=(w,a,b)=>w+this.josa(w,a,b); const k=x.counters.find(c=>c.by===o.id)||x.counters[0], bn=this.org(k.by).name;
    return `${J(x.name,'은','는')} ${x.one}이옵니다. 가장 약한 고리는 ‘${J(bn,'과','와')} 기능이 겹친다’는 점이옵니다. 곧 “${k.attack}”라는 논리이옵니다. 둘째 논박에서 ‘반박’을 골라 ${J(x.name,'을','를')} 지목하되, 겹치는 기구 이름(${bn})과 겹치는 일을 반드시 함께 넣어야 혁파 권점(●●)에 오르옵니다. 다만 그쪽은 “${this.first(k.reply)}” 하고 맞설 것이니, 그다음 수까지 준비하시옵소서.`; }
  diffAdvice(o,x){ const J=(w,a,b)=>w+this.josa(w,a,b); const k1=o.counters.find(c=>c.by===x.id), k2=x.counters.find(c=>c.by===o.id);
    let a=`저희 ${J(o.name,'은','는')} ${o.one}이고, ${J(x.name,'은','는')} ${x.one}이옵니다.`;
    if(k1) a+=` ${J(x.name,'이','가')} 우리 일을 대신하겠다고 나오면 이렇게 가를 수 있사옵니다: “${k1.reply}”`;
    if(k2) a+=` 반대로 우리가 ${x.name}의 일을 넘본다는 말에는 그쪽이 “${this.first(k2.reply)}” 하고 답할 것이옵니다.`;
    if(!k1 && !k2){ const rel=[o.relation,x.relation].find(r=>this.mentions(r,x)||this.mentions(r,o));
      a+= rel ? ` ${rel}` : ` 두 기구는 맡은 일이 크게 겹치지 않아 서로를 공격할 근거는 약하옵니다. ‘${o.keys[0]}’과 ‘${x.keys[0]}’, 곧 무엇을 대상으로 일하는지를 견주어 보시지요.`; }
    return a; }
  missionAdvice(t,o){ const C=this.constructor, m=t.mission; if(!m) return '비밀 어명은 토론이 시작되면 내려지옵니다.';
    const mo=m.org?this.org(m.org):null, head=`대표 영감께 내려진 비밀 어명은 “${this.missionText(m)}”이옵니다. `;
    if(m.type==='ally') return head+this.allyAdvice(mo,o);
    if(m.type==='topple') return head+'혁파는 혁파 지수(●−○)가 큰 세 곳에 내려지옵니다. '+this.toppleAdvice(mo,o);
    if(m.type==='persuade'){ const tg=C.ORGS.filter(x=>x.counters.some(k=>k.by===o.id)).map(x=>x.name);
      return head+`둘째 논박의 우리 차례에 ‘반박’을 고르고, 실제로 우리와 기능이 겹치는 기구를 지목해 그 기구 이름과 겹치는 일을 넣어 20자 넘게 말씀하시면 전하께서 동의하시옵니다. 우리 ${o.name}${this.josa(o.name,'이','가')} 근거를 들어 반박할 수 있는 곳은 ${tg.join(', ')||'자료에 뚜렷하지 않으니 기능이 가까운 곳'}이옵니다.`; }
    return head+`존속 권점 ○가 7개 넘게 필요하옵니다. 진언·결언에 ① 고유한 일(${o.keys.slice(0,3).join('·')}) ② 없을 때 생길 문제 ③ 다른 기구와의 차이(“~와 달리”) ④ 성리학이나 재정과의 연결을 모두 담고, 둘째 논박에서 지적을 받으면 차이를 들어 답하시옵소서.`; }
  councilRule(q,o,t,c){
    const C=this.constructor, J=(w,a,b)=>w+this.josa(w,a,b), has=re=>re.test(q), d=k=>(c.depth[k]||0);
    const cp=C.CONCEPTS.find(k=>this.has(q,k.name.replace(/\(.*\)/,''))) || (this.has(q,'삼사')?C.CONCEPTS[4]:null) || (this.has(q,'간쟁')?C.CONCEPTS[6]:null);
    const qx=cp ? this.norm(q).replace(this.norm(cp.name.replace(/\(.*\)/,'')),'') : q;
    const selfNamed=this.mentions(qx,o);
    let xs=C.ORGS.filter(x=>x.id!==o.id && this.mentions(qx,x));
    const I={ diff:has(/차이|다르|다른|구분|비교|겹치|중복|대신/), atk:has(/공격|반박|약점|허점|혁파시|없애려면|무너|떨어뜨|깎/), ally:has(/함께|같이|살리|살아남|도와|돕|옹호|지키|편들|동맹/),
      func:has(/무슨\s*일|무엇을\s*하|하는\s*일|역할|기능|맡|뭐\s*하|어떤\s*곳|어떤\s*기구|뭐야|무엇인/), prob:has(/없으면|없어지|폐지|사라지|혁파되면|곤란|문제/), neo:has(/성리학|유교|유학|이념|왕도|민본|덕치|명분/),
      fin:has(/재정|돈|비용|국고|절감|겸직|아끼|예산|살림/), modern:has(/오늘날|현대|요즘|지금으로|대한민국|현재|비유/), who:has(/누가|어느\s*기구가|어떤\s*기구가|나설/), mission:has(/미션|비밀|어명|이기려면|승리/),
      how:has(/어떻게|뭐라고|무엇을\s*말|전략|방법|요령|팁|해야/), hist:has(/태종|세종|세조|성종|연산군|중종|직계제|서사제|역사|실제로|시대/) };
    const m=t.mission||{}, mo=m.org?this.org(m.org):null;
    if(xs.length>=2 && selfNamed) xs=[o,...xs];
    if(xs.length===1 && selfNamed && !I.ally && !I.atk) return {key:'o-'+xs[0].id, text:this.diffAdvice(o,xs[0])};
    if(xs.length>=2){ const [x,y]=xs; const k=x.counters.find(z=>z.by===y.id)||y.counters.find(z=>z.by===x.id);
      return {key:'cmp', text: xs.slice(0,3).map(z=>`${J(z.name,'은','는')} ${z.one}이옵니다.`).join(' ')+(k?` 둘이 겹친다는 말에는 이렇게 가를 수 있사옵니다: “${k.reply}”`:' 두 기구는 일하는 대상과 범위가 서로 달라, 겹친다고 몰아붙이기는 어렵사옵니다.')}; }
    if(xs.length===1){ const x=xs[0], key='o-'+x.id, isM=mo&&mo.id===x.id; let a;
      if(I.ally || (isM&&m.type==='ally'&&!I.atk&&!I.func&&!I.diff)) a=this.allyAdvice(x,o);
      else if(I.atk || (isM&&m.type==='topple'&&!I.func&&!I.diff)) a=this.toppleAdvice(x,o);
      else if(I.diff) a=this.diffAdvice(o,x);
      else if(I.modern) a=`${J(x.name,'은','는')} 오늘날로 치면 ${x.modern.like}에 가깝사옵니다. ${x.modern.same} 다만 ${x.modern.diff}`;
      else if(I.prob){ const ab=(C.ABSORB[x.id]||[])[0]; a=`${J(x.name,'이','가')} 없어지면 ${x.problem}`+(ab?` 혁파된다면 그 일은 ${this.org(ab[0]).name} 쪽으로 넘어갈 공산이 크옵니다.`:''); }
      else if(I.neo) a=`${x.name}의 경우, ${x.neo}`; else if(I.fin) a=`${x.name}의 경우, ${x.finance}`;
      else if(I.who) a=`${J(x.name,'을','를')} 공격해 올 만한 곳은 ${this.attackersOf(x)}이옵니다. `+x.counters.map(k=>`${this.org(k.by).name}: “${k.attack}”`).join(' ');
      else if(I.hist) a=`${x.name}의 위상은 이러하였사옵니다. ${x.status}`;
      else { a = d(key)===0 ? `${J(x.name,'은','는')} ${x.one}이옵니다. ${x.detail}` : `${x.status} ${x.relation}`;
        if(d(key)===0 && o.counters.some(z=>z.by===x.id)) a+=` 그리고 ${J(x.name,'은','는')} 우리 일과 겹친다며 공격해 올 수 있는 곳이니 눈여겨보시옵소서.`; }
      if(isM && !I.ally && !I.atk && !I.mission) a+= m.type==='ally' ? ' 이 기구는 비밀 어명에서 함께 살아남아야 할 곳이니, 옹호할 방법도 물어 주시옵소서.' : (m.type==='topple' ? ' 이 기구는 비밀 어명에서 혁파되게 해야 할 곳이니, 약점도 물어 주시옵소서.' : '');
      return {key, text:a}; }
    if(I.mission || (I.how && has(/이기|미션|어명/))) return {key:'mis', text:this.missionAdvice(t,o)};
    if(cp && !I.prob) return {key:'cp', text:`${cp.name}${this.josa(cp.name.replace(/\(.*\)/,''),'이란','란')} ${cp.desc} 관련 기구: ${cp.link}.`};
    if(I.who || I.diff){ const n=d('who');
      if(n===0) return {key:'who', text:`우리 일을 대신하겠다고 나설 만한 곳은 ${this.attackersOf(o)}이옵니다. `+o.counters.map(k=>`${this.org(k.by).name}${this.josa(this.org(k.by).name,'은','는')} “${k.attack}” 하고 나올 수 있사옵니다.`).join(' ')+' 어느 기구와의 차이가 궁금한지 이름을 들어 물어 주시면 답을 함께 세우겠사옵니다.'};
      const k=o.counters[(n-1)%o.counters.length]; return {key:'who', text:`${this.org(k.by).name}의 공격에는 이렇게 맞서시옵소서: “${k.reply}”`}; }
    if(I.modern) return {key:'mod', text:`우리 ${J(o.name,'은','는')} 오늘날로 치면 ${o.modern.like}에 가깝사옵니다. ${o.modern.same} 다만 ${o.modern.diff}`};
    if(I.hist) return {key:'hist', text:`${o.status}`+(has(/직계제|서사제|태종|세종|세조/)?` ${C.CONCEPTS[9].desc} ${C.CONCEPTS[10].desc}`:'')};
    if(I.prob) return {key:'prob', text: d('prob')===0 ? `우리가 없어지면 ${o.problem}` : `${o.args[d('prob')%o.args.length]} 그러니 우리가 사라지면 그 빈자리를 메울 곳이 없사옵니다.`};
    if(I.neo) return {key:'neo', text:o.neo};
    if(I.fin) return {key:'fin', text:o.finance};
    if(I.func){ const n=d('func'); return {key:'func', text: n===0 ? o.detail : n===1 ? `${o.status} 우리 일을 드러내는 낱말은 ${o.keys.slice(0,5).join('·')}이옵니다.` : o.args.join(' ')}; }
    if(I.how){ const r=this.state.round||1;
      return {key:'how', text: r===1 ? `첫째 진언에서는 ① 우리만의 일(${o.keys.slice(0,3).join('·')}) ② 없을 때 생길 문제 ③ 대신하겠다고 나설 기구(${this.attackersOf(o)})와의 차이 ④ 성리학이나 재정과의 연결, 이 넷을 담으시면 존속 권점이 고루 쌓이옵니다.`
        : r===2 ? '둘째 논박에서 공격을 받으면 “그 기구는 ○○을 대상으로 하고, 저희는 △△을 대상으로 하옵니다”처럼 대상과 범위의 차이를 들어 답하시옵소서. 우리 차례에는 실제로 기능이 겹치는 기구를 그 이름과 함께 짚어야 반박이 권점에 오르옵니다.'
        : '셋째 결언은 짧게, 우리만의 일 하나와 없을 때의 문제 하나를 분명히 남기시옵소서. 앞서 받은 공격이 있다면 그 차이를 한 번 더 못 박으시면 좋사옵니다.'}; }
    const kb=this.kbAnswer(q,o); if(kb) return {key:'kb', text:this.say(kb)};
    return {key:'none', text:`그 물음에 꼭 맞는 답은 저희 자료에 없사옵니다. 이렇게 물어 보시면 도움이 되겠사옵니다: “${mo?mo.name+'의 약점은?':'사헌부와 우리는 무엇이 다른가?'}”, “우리가 없어지면 누가 곤란한가?”, “오늘날로 치면 어떤 기관인가?”`};
  }
  councilPrompt(q,o,t,c,rule,who){
    const C=this.constructor, xs=C.ORGS.filter(x=>x.id!==o.id && this.mentions(q,x));
    const brief=x=>`[${x.name}] 기능: ${x.one}. ${x.detail} 위상: ${x.status} 관계: ${x.relation} 폐지 시 문제: ${x.problem} 성리학: ${x.neo} 재정: ${x.finance} 예상 공격과 대응: ${x.counters.map(k=>`${this.org(k.by).name}의 공격 "${k.attack}" → 대응 "${k.reply}"`).join(' / ')} 오늘날 비유: ${x.modern.like}`;
    const hist=c.chat.slice(-6).map(m=>`${m.me?'대표':m.who}: ${m.text}`).join('\n');
    return `너는 조선 ${o.name}의 관원(${who})이다. 고등학교 1학년 학생이 ${o.name}의 대표로 어전회의 토론 게임에 참여해 숙의(작전 회의)를 하고 있다. 학생의 질문에 정확히 답하라.
규칙:
- 질문에 직접 답한다. 질문과 관계없는 일반론은 말하지 않는다. 다른 기구에 대해 물으면 그 기구에 대해 답한다.
- 아래 자료와 고등학교 한국사 수준의 확실한 사실만 쓴다. 확실하지 않으면 모른다고 한다.
- 3~5문장, 쉬운 말에 조선 관원 말투(~하옵니다, ~사옵니다). 학생을 '대표 영감'이라 불러도 된다.
- 완성된 발언문을 대신 써 주지 말고, 근거와 방향을 짚어 준다.
- 게임 규칙: 혁파 지수(혁파 권점● − 존속 권점○)가 큰 세 기구가 혁파된다. 둘째 논박에서 다른 기구를 '반박'(기능이 겹치는 기구 이름과 기능을 짚어야 유효, 대상에 ●●)하거나 '옹호'(대상에 ○+1)할 수 있다.
- 대표의 비밀 어명(히든 미션): ${this.missionText(t.mission)}
- 지금 토론 차례: ${['','첫째 진언(입론)','둘째 논박','셋째 결언'][this.state.round]||''}
자료:
${brief(o)}
${xs.map(brief).join('\n')}
참고 답(규칙 기반, 필요하면 활용): ${rule.text}
최근 대화:
${hist}
대표의 질문: ${q}
관원의 답(말만 출력):`;
  }
  councilAsk(text){
    const s=this.state, c=s.council; if(!c) return; text=String(text||'').trim(); if(!text) return;
    if(c.chat.some(m=>m.pending)) return;
    const t=s.teams[c.team], o=this.org(t.org), C=this.constructor, M=C.MEMBERS[o.id]||['낭관','좌랑'];
    const maxQ=Math.max(3, Number(this.props&&this.props.councilQuestions)||8);
    const chat=[...c.chat, {who:'나', me:true, text}];
    if(c.asked>=maxQ){ chat.push({who:M[1], text:'이번 숙의에서 나눌 말은 이만하면 넉넉하옵니다. 이제 어전으로 돌아가 아뢰시지요.'}); this.setState({council:{...c, chat, draft:''}}); return; }
    const who=M[(c.asked+1)%2];
    let rule; try{ rule=this.councilRule(text,o,t,c); rule={...rule, text:this.say(rule.text)}; }catch(e){ console.error('councilRule',e); rule={key:'none', text:'다시 한번 물어 주시옵소서.'}; }
    const base={...c, draft:'', asked:c.asked+1, depth:{...c.depth, [rule.key]:(c.depth[rule.key]||0)+1}};
    const useAI = !(this.props && this.props.councilAI===false) && typeof window!=='undefined' && window.claude && typeof window.claude.complete==='function';
    if(!useAI){ this.setState({council:{...base, chat:[...chat, {who, text:rule.text}]}}); return; }
    this.setState({council:{...base, chat:[...chat, {who, text:'(관원이 자료를 살피며 답을 가다듬고 있습니다…)', pending:true}]}});
    const gid=this.gid, prompt=this.councilPrompt(text,o,t,c,rule,who);
    Promise.race([window.claude.complete(prompt), new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),15000))])
      .then(a=>String(a||'').trim()||rule.text).catch(()=>rule.text)
      .then(a=>{ if(this.gid!==gid) return; this.setState(st=>st.council ? {council:{...st.council, chat:st.council.chat.map(m=>m.pending?{who, text:a}:m)}} : null); });
  }
  // ===== 자동 진행 대사 생성(게임마다 달라짐) =====
  rng(seed){ let a=(seed>>>0)||1; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
  pickR(r,a){ return a[Math.floor(r()*a.length)%a.length]; }
  shuffleR(r,a){ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  fillK(tpl,o){ return tpl.replace(/\{tn\}/g, o.title+this.josa(o.title,'은','는')).replace(/\{n\}/g, o.name); }
  genOpening(o,r){
    const op=this.pickR(r,['전하, ','전하, 황공하오나 아뢰옵니다. ',`전하, 소신 ${o.title}이옵니다. `,'전하, 부디 들어 주시옵소서. ']);
    const strong=r()>0.35, args=this.shuffleR(r,o.args), parts=[];
    parts.push(r()<0.5 ? `저희 ${o.name}${this.josa(o.name,'은','는')} ${o.one}입니다.` : o.detail);
    parts.push(args[0]); if(strong) parts.push(args[1]);
    parts.push(this.pickR(r,['저희가 없으면 ','저희를 없애시면 ','만약 저희가 사라진다면 '])+o.problem);
    if(strong || r()<0.35) parts.push(o.relation);
    const x=r(); if(x<0.4) parts.push(o.neo); else if(x<0.75) parts.push(o.finance);
    return op+this.say(parts.join(' '))+' '+this.pickR(r,['부디 통촉하여 주시옵소서.','깊이 헤아려 주시옵소서.','저희 관청을 남겨 주시옵소서.']);
  }
  genClosing(o,r){ const a=this.pickR(r,o.args);
    return this.say(this.pickR(r,[o.closing, `${a} ${o.closing}`, `마지막으로 아뢰옵니다. ${o.problem} ${o.closing}`, `${o.finance} ${o.closing}`])); }
  genRe(tg,by,c,v){ const J=(w,a,b)=>w+this.josa(w,a,b), kw=c.keys[0]||tg.keys[0];
    const T=[`허나 ${by.name}에서도 ‘${kw}’ 같은 일을 이미 다루고 있사옵니다. 굳이 ${J(tg.name,'을','를')} 따로 둘 까닭이 무엇이옵니까?`,
      `방금의 답은 이름만 다를 뿐이옵니다. 그 일을 ${J(by.name,'이','가')} 아우르면 국고도 아끼고 일도 한곳으로 모이지 않사옵니까?`,
      `${tg.title}께 다시 묻사옵니다. ${J(tg.name,'이','가')} 사라진다 한들 ${J(by.name,'이','가')} 있는데 무엇이 그리 곤란하겠사옵니까?`];
    return T[v%T.length]; }
  genFin(tg,by){ return this.say(`${by.name}의 일과 저희 일은 그 대상과 범위가 다르옵니다. 저희 ${tg.name}${this.josa(tg.name,'은','는')} ${tg.one}입니다. ${tg.problem}`); }
  weakReply(v){ const W=['저희는 오랫동안 맡은 일을 충실히 해 왔사옵니다. 하루아침에 없애시면 조정이 어지러워지옵니다.','그 말씀은 지나치옵니다. 저희가 하는 일은 결코 가볍지 않사옵니다.','저희 관청이 없어지면 백성이 불편해질 것이옵니다. 부디 헤아려 주시옵소서.','조상 대대로 이어 온 관청을 어찌 없애겠사옵니까. 거두어 주시옵소서.']; return W[v%W.length]; }
  buildScript(teams, seed){
    const C=this.constructor, r=this.rng(seed), own={}; (teams||[]).forEach((t,i)=>{ if(t.org) own[t.org]=i; });
    const ai={}; C.ORGS.forEach(o=>{ ai[o.id]={ r1:this.genOpening(o,r), r3:this.genClosing(o,r) }; });
    const cnt={}, plan=[];
    this.shuffleR(r, C.ORGS).forEach(tg=>{
      const cands=this.shuffleR(r, tg.counters.map((c,ci)=>({c,ci})).filter(x=>own[x.c.by]===undefined)); if(!cands.length) return;
      cands.sort((a,b)=>(cnt[a.c.by]||0)-(cnt[b.c.by]||0)); const x=cands[0]; cnt[x.c.by]=(cnt[x.c.by]||0)+1;
      plan.push({target:tg.id, ci:x.ci, by:x.c.by, full:true, q:r(), q2:r(), v:Math.floor(r()*1000)}); });
    const pool=this.shuffleR(r, C.ORGS.flatMap(tg=>tg.counters.map((c,ci)=>({target:tg.id, ci, by:c.by}))).filter(x=>own[x.by]===undefined && !plan.some(p=>p.target===x.target && p.ci===x.ci)));
    const exN=3+Math.floor(r()*2), ex=[];
    for(const x of pool){ if(ex.length>=exN) break; if(ex.some(e=>e.target===x.target)) continue; ex.push({...x, full:false, q:r(), q2:1, v:Math.floor(r()*1000)}); }
    return { seed, ai, plan:[...plan.slice(0,6), ...ex.slice(0,2), ...plan.slice(6), ...ex.slice(2)] };
  }
  councilAskOld(text){
    const s=this.state, c=s.council; if(!c) return; text=String(text||'').trim(); if(!text) return;
    const maxQ=6; const t=s.teams[c.team], o=this.org(t.org), C=this.constructor, M=C.MEMBERS[o.id]||['낭관','좌랑'];
    const chat=[...c.chat, {who:'나', me:true, text}];
    if(c.asked>=maxQ){ chat.push({who:M[1], text:'이번 숙의에서 나눌 말은 이만하면 넉넉하옵니다. 이제 어전으로 돌아가 아뢰시지요.'}); this.setState({council:{...c, chat, draft:''}}); return; }
    const other=C.ORGS.find(x=>x.id!==o.id && this.alias(x).some(a=>this.has(text,a)));
    const has=re=>re.test(text);
    let topic = other ? 'alt' : has(/대신|겹치|중복|차이|다른\s*기구|공격|반박|상대|누가/) ? 'alt' : has(/없으면|없애|폐지|사라|문제|곤란|피해/) ? 'prob' : has(/성리학|유교|유학|이념|왕도|민본|덕치|명분/) ? 'neo' : has(/재정|돈|비용|국고|절감|겸직|아끼|예산/) ? 'fin' : has(/하는\s*일|기능|역할|맡|무엇을|무슨\s*일|고유/) ? 'func' : 'none';
    const dk = topic==='alt' && other ? 'alt-'+other.id : topic; const dep=(c.depth[dk]||0)+1;
    const attackers=[...new Set(o.counters.map(k=>this.org(k.by).name))].join(', ');
    let ans;
    const kb=this.kbAnswer(text,o);
    if(kb){ ans=this.say(kb); topic='kb'; }
    else if(topic==='func') ans = dep===1 ? '우리 관청에서 날마다 하는 일을 떠올려 보시지요. 무엇을 다루고, 누구를 상대하옵니까?' : dep===2 ? `‘${o.keys[0]}’, ‘${o.keys[1]}’ 같은 말이 우리 일을 가장 잘 드러내지 않겠사옵니까?` : this.say(o.detail);
    else if(topic==='prob') ans = dep===1 ? '우리가 사라지면 누가 가장 먼저 곤란해지겠사옵니까? 전하이옵니까, 관리이옵니까, 백성이옵니까?' : this.say(o.problem);
    else if(topic==='neo') ans = dep===1 ? '성리학이 중히 여기는 왕도, 민본, 덕치, 명분 가운데 우리 일과 닿는 것이 무엇이겠사옵니까?' : this.say(o.neo);
    else if(topic==='fin') ans = dep===1 ? '우리 관청을 없애면 실제로 얼마나 아낄 수 있겠사옵니까? 아끼는 것보다 잃는 것이 크지 않사옵니까?' : this.say(o.finance);
    else if(topic==='alt'){
      if(other){ const k=o.counters.find(x=>x.by===other.id);
        ans = k ? (dep===1 ? `${other.name}${this.josa(other.name,'과','와')} 우리는 무엇을 ‘대상’으로 삼는지가 다르지 않사옵니까? 그 차이를 짚어 보시지요.` : this.say(k.reply))
                : `${other.name}${this.josa(other.name,'은','는')} 우리와 하는 일이 크게 겹치지 않사옵니다. 오히려 ${attackers} 쪽을 경계하셔야 하옵니다.`;
      } else ans = dep===1 ? '누가 우리 일을 대신할 수 있다고 나설 것 같사옵니까? 기구 이름을 들어 물어 주시면 함께 따져 보겠사옵니다.' : `${attackers}${this.josa(attackers,'이','가')} 그리 나올 수 있사옵니다. 각 기구와 무엇이 다른지 하나씩 물어 보시지요.`;
    } else ans = '무엇이 궁금하신지 조금 더 분명히 물어 주시옵소서. 하는 일, 없어질 때의 문제, 다른 기구와의 차이, 성리학, 재정 가운데 무엇이옵니까?';
    chat.push({who:M[(c.asked+1)%2], text:ans});
    this.setState({council:{...c, chat, draft:'', asked:c.asked+(topic==='none'?0:1), depth:{...c.depth,[dk]:dep}}});
  }
  closeCouncil(){ this.setState({council:null, roundOn:this.state.roundLeft>0, autoPaused:false}); }
  tickAuto(){
    const s=this.state; if(s.screen!==4 || s.autoPaused || s.council) return;
    if(this.speaking && !s.typing) return;
    const now=Date.now(), f=this.speedF();
    if(s.typing){
      const e=s.log[s.typing.i]; if(!e){ this.setState({typing:null}); return; }
      const n=s.typing.n+Math.max(1,Math.round(3/f));
      if(n>=e.text.length){ this.waitUntil=now+this.readGap(e.text); this.setState({typing:null}); }
      else this.setState({typing:{i:s.typing.i, n}});
      return;
    }
    if(now<(this.waitUntil||0)) return;
    const nx=this.nextAutoEntry(s); if(!nx) return;
    if(!s.thinking){ this.thinkUntil=now+(nx.entry.kind==='king'?1000:2400)*f; this.setState({thinking:{kind:nx.entry.kind, org:nx.entry.org||null}}); return; }
    if(now<(this.thinkUntil||0)) return;
    this.setState(st=>{ const n2=this.nextAutoEntry(st); if(!n2) return {thinking:null};
      this.speak(n2.entry);
      const p={ thinking:null, log:[...st.log, n2.entry], typing:{i:st.log.length, n:0}, ...this.recordEntry(st, n2.entry) };
      if(n2.inbox) p.inbox=st.inbox.slice(1); else p.turnIdx=st.turnIdx+1;
      return p; });
  }
  recordEntry(st,e){ const r={};
    if(e.sp) r.spk={...(st.spk||{}), [e.org]:{...((st.spk||{})[e.org]||{}), [e.sp]:e.text}};
    if(e.ev){ const ev={...e.ev, text:e.text}; if(ev.t==='def') ev.ok=this.defOk(e.text); r.events=[...(st.events||[]), ev]; }
    return r; }
  advance(){
    const s=this.state; this.waitUntil=0; this.thinkUntil=0; this.stopSpeak();
    if(s.typing){ this.setState({typing:null}); return; }
    if(!s.thinking){ const nx=this.nextAutoEntry(s); if(nx) this.setState({thinking:{kind:nx.entry.kind, org:nx.entry.org||null}}); }
  }
  scrollLog(){
    const el=this.logRef.current; if(!el) return;
    const k=this.state.log.length+'-'+this.state.screen+'-'+(this.state.typing?this.state.typing.n:'')+'-'+(this.state.thinking?1:0);
    if(this.lastScroll!==k){ this.lastScroll=k; requestAnimationFrame(()=>{ if(this.logRef.current) this.logRef.current.scrollTop=this.logRef.current.scrollHeight; }); }
  }
  toggleBgm(){
    const B=window.GugakBGM; if(!B) return;
    const p=this.props||{}; const vol=p.bgmVolume??0.5;
    if(this.bgm){ B.stop(); this.bgm=false; } else { B.start(vol, p.bgmUrl||''); this.bgm=true; this.bgmMode=null; }
    this.forceUpdate();
  }
  // ===== 조선 어투 변환 =====
  jong(ch){ const c=(ch||'').charCodeAt(0)-0xAC00; return (c>=0 && c<=11171) ? c%28 : -1; }
  stripJong(ch){ const c=ch.charCodeAt(0); return String.fromCharCode(c-((c-0xAC00)%28)); }
  joseonEnd(s){
    if(/(옵니다|옵나이다|소서|나이다|옵니까|오리까|이까)$/.test(s)) return s;
    const L=s.length, last=s[L-1], pre=s[L-2]||'';
    if(/습니다$/.test(s)) return s.replace(/습니다$/,'사옵니다');
    if(/니다$/.test(s)){ const p=s[L-3]; if(this.jong(p)===17) return s.slice(0,-3)+this.stripJong(p)+'옵니다'; return s; }
    if(/(이에요|예요)$/.test(s)) return s.replace(/(이에요|예요)$/,'이옵니다');
    if(/해요$/.test(s)) return s.replace(/해요$/,'하옵니다');
    if(/돼요$/.test(s)) return s.replace(/돼요$/,'되옵니다');
    if(/[아어여]요$/.test(s)) return s.slice(0,-2)+'사옵니다';
    if(/[니지죠]요?$/.test(s) && last==='요') return s.slice(0,-1)+'사옵니다';
    if(last==='오') return s.slice(0,-1)+'옵니다';
    if(last==='소' && this.jong(pre)>0) return s.slice(0,-1)+'사옵니다';
    if(/는다$/.test(s)) return s.slice(0,-2)+'사옵니다';
    if(last==='다'){
      if(pre==='이') return s.slice(0,-1)+'옵니다';
      const j=this.jong(pre);
      if(j===4) return s.slice(0,-2)+this.stripJong(pre)+'옵니다';
      if(j>0) return s.slice(0,-1)+'사옵니다';
      if(['하','크','되','쁘','프','르','쓰'].includes(pre)) return s.slice(0,-1)+'옵니다';
      if(j===0) return s.slice(0,-1)+'이옵니다';
      return s;
    }
    if(last==='음') return s.slice(0,-1)+'사옵니다';
    if(this.jong(last)===16) return s.slice(0,-1)+this.stripJong(last)+'옵니다';
    if('고며서면게지니나도만를을에의와과로요'.includes(last)) return s;
    if(this.jong(last)>=0) return s+'이옵니다';
    return s;
  }
  joseon(text){
    if(!text) return '';
    let t=String(text).replace(/우리는/g,'저희는').replace(/우리가/g,'저희가').replace(/우리 /g,'저희 ').replace(/(^|\s)나는 /g,'$1소신은 ').replace(/(^|\s)내가 /g,'$1소신이 ');
    const out=[]; const re=/[^.!?\n]+[.!?]*/g; let m;
    while((m=re.exec(t))){ let seg=m[0].trim(); if(!seg) continue;
      const pm=seg.match(/[.!?]+$/); const punct=pm?pm[0]:'.'; let body=pm?seg.slice(0,-pm[0].length).trim():seg;
      if(punct.includes('?')){ out.push(body+'?'); continue; }
      out.push(this.joseonEnd(body)+(punct.includes('!')?'!':'.')); }
    return out.join(' ');
  }

  // ===== 도우미 =====
  org(id){ return this.constructor.ORGS.find(o=>o.id===id); }
  norm(t){ return String(t||'').replace(/\s+/g,''); }
  has(t,k){ return this.norm(t).includes(this.norm(k)); }
  alias(o){ return o.alias || [o.name]; }
  josa(w,a,b){ const c=w.charCodeAt(w.length-1)-0xAC00; return (c>=0 && c<=11171 && c%28) ? a : b; }
  ownerMap(){ const m={}; this.state.teams.forEach((t,i)=>{ if(t.org) m[t.org]=i; }); return m; }
  suggest(o){ return { q1:o.detail, q2:o.problem, q3:o.counters[0].reply, q4:o.neo, q5:o.finance }; }
  makeSpeech(t){ const o=this.org(t.org); if(!o) return ''; const a=t.ans; const body=this.say(['q1','q2','q3','q4','q5'].map(k=>a[k].trim()).filter(Boolean).join('\n'));
    return `전하, ${o.title}${this.josa(o.title,'으로','로')}서 아뢰옵니다. ${body}${body?' ':''}부디 통촉하여 주시옵소서.`; }
  aiSpeech(o){ return `저희 ${o.name}${this.josa(o.name,'은','는')} ${o.one}이옵니다. ${o.args[0]} 저희가 없으면 ${o.problem}`; }
  updTeam(i,fn){ this.setState(s=>({ teams:s.teams.map((t,k)=>k===i?{...t,...fn(t)}:t) })); }
  updDraft(i,patch){ this.setState(s=>({ drafts:s.drafts.map((d,k)=>k===i?{...d,...patch}:d) })); }
  go(n){ this.setState(s=>({ screen:n, maxStep:Math.max(s.maxStep,n) })); if(typeof window!=='undefined') window.scrollTo(0,0); }

  // ===== 흐름 =====
  startMode(m){
    if(this.state.mode && this.state.maxStep>=1){ this.setState({confirmReset:true, pendingMode:m}); return; }
    const teams = m==='single' ? [this.newTeam('나')] : (m==='remote' ? [] : [this.newTeam('1팀'),this.newTeam('2팀')]);
    this.setState({ mode:m, teams, activeTeam:0, pending:null, screen:1, maxStep:1 });
  }
  doReset(){
    const m=this.state.pendingMode; this.stopHost(); this.gid++; clearTimeout(this.tm); this.tm=null;
    this.setState(this.fresh({ narrow:this.state.narrow }), ()=>{ if(m) this.startMode(m); });
  }
  setTeamCount(n){
    if(this.state.maxStep>=4) return;
    n=Math.max(2,Math.min(10,n));
    this.setState(s=>{ let t=s.teams.slice(0,n); while(t.length<n) t.push(this.newTeam(`${t.length+1}팀`)); return { teams:t, activeTeam:Math.min(s.activeTeam,n-1) }; });
  }
  pick(id){ if(this.state.maxStep>=4 || this.state.mode==='remote') return; const own=this.ownerMap(); if(own[id]!==undefined && own[id]!==this.state.activeTeam) return; this.setState({pending:id}); }
  confirmPick(){
    const s=this.state; if(!s.pending || s.maxStep>=4) return;
    const teams=s.teams.map((t,i)=>i===s.activeTeam?(t.org===s.pending?t:{...this.newTeam(t.name), cid:t.cid, org:s.pending}):t);
    if(s.mode==='single'){ const tt=teams; this.setState({teams:tt, pending:null, timeLeft: s.maxStep>=3 ? s.timeLeft : this.prepSecs(), timerOn:true, timeUp:false, prepTeam:0, prepTab:'A'}, ()=>this.go(3)); return; }
    const next=teams.findIndex(t=>!t.org);
    this.setState({ teams, activeTeam: next>=0?next:s.activeTeam, pending: null });
  }
  goPrep(){
    const s=this.state; if(!(s.teams.length && s.teams.every(t=>t.org))) return;
    if(s.maxStep<3) this.setState({ timeLeft:this.prepSecs(), timerOn:true, timeUp:false, prepTeam:0, prepTab:'A' });
    this.go(3);
  }
  enterDebate(){
    const s=this.state;
    if(s.maxStep>=4){ this.go(4); return; }
    const drafts=s.teams.map(t=>({ r1: t.speech || this.makeSpeech(t), r3:'', resp:'', rr:'', target:null, type:'반박', text:'' }));
    this.waitUntil=0; this.thinkUntil=0;
    const teams=this.assignMissions(s.teams.map(t=>({...t, mission:null})));
    const script=this.buildScript(teams, (Date.now()%1000000)+Math.floor(Math.random()*1000)+1);
    this.setState({ teams, script, events:[], spk:{}, missionOpen:s.mode==='single', drafts, timerOn:false, round:1, turnIdx:0, roundLeft:this.roundSecs(1), roundOn:true, roundUp:false, log:[this.pushKing('어전회의를 시작한다. 첫째 진언(입론)이다. 의정부부터 차례로 기구가 필요한 이유를 아뢰라. 또한 각 기구의 대표에게는 따로 비밀 어명(히든 미션)을 내렸으니, 그것까지 이루어야 하리라.')] }, ()=>this.go(4));
  }

  queue(round, st){
    const C=this.constructor, s=st||this.state, own={}, out=[];
    s.teams.forEach((t,i)=>{ if(t.org) own[t.org]=i; });
    const A=(kind,org,text,x)=>({kind:'auto', org:org||null, entries:[{kind, org:org||undefined, text, ...(x||{})}]});
    const ATK=(by,target)=>({ev:{t:'atk', by, target, valid:true}}), DEF=(org)=>({ev:{t:'def', org}});
    const P=s.script || this.buildScript(s.teams, 7);
    if(round===1 || round===3){
      const r=this.rng(P.seed+round*7919);
      C.ORGS.forEach((o,i)=>{ const ti=own[o.id];
        if(i>0 && r()<0.4) out.push(A('king', null, this.fillK(this.pickR(r, round===1?C.KING_R1:C.KING_R3), o)));
        if(ti!==undefined) out.push({kind:'p1', org:o.id, team:ti});
        else out.push(A('ai', o.id, (P.ai[o.id]||{})[round===1?'r1':'r3'] || this.say(o.closing), {sp: round===1?'r1':'r3'})); });
    } else if(round===2){
      // 열 기구가 모두 한 번 이상 공격받고 답하며, 자동 진행 기구는 모두 한 번 이상 공격에 나선다(발언 기회 균등)
      const r=this.rng(P.seed+2*7919); let k=0;
      P.plan.forEach(p=>{
        const tg=this.org(p.target), c=tg.counters[p.ci], by=this.org(p.by), tOwn=own[p.target];
        if(!c || own[p.by]!==undefined) return;
        const th=C.THREADS.find(x=>x.target===p.target && x.ci===p.ci);
        const re=th ? th.re : this.genRe(tg,by,c,p.v);
        const op=['전하, ','전하, 아뢰옵니다. ','황공하오나 한 말씀 올리옵니다. ','전하, 감히 아뢰옵니다. '][p.v%4];
        const atk=`${op}${tg.name}에 대하여 아뢰옵니다. ${this.say(c.attack)}`;
        if(tOwn!==undefined){
          out.push(A('ai', p.by, `${atk} ${tg.title}${this.josa(tg.title,'은','는')} 이에 어찌 답하겠소?`, ATK(p.by,p.target)));
          out.push(A('king', null, `${tg.title}${this.josa(tg.title,'은','는')} ${by.title}의 논박에 답하라.`));
          out.push({kind:'p2a', org:p.target, team:tOwn, by:p.by, attack:this.say(c.attack)});
          if(p.full){ out.push(A('ai', p.by, re, ATK(p.by,p.target))); out.push({kind:'p2b', org:p.target, team:tOwn, by:p.by, attack:re}); }
        } else {
          out.push(A('ai', p.by, atk, ATK(p.by,p.target)));
          const weak=p.q<0.3;
          out.push(A('ai', p.target, weak ? this.weakReply(p.v) : this.say(c.reply), DEF(p.target)));
          if(weak && r()<0.7) out.push(A('king', null, this.pickR(r, C.KING_WEAK)));
          if(p.full){ out.push(A('ai', p.by, re, ATK(p.by,p.target)));
            const weak2=p.q2<0.3; out.push(A('ai', p.target, weak2 ? this.weakReply(p.v+1) : (th ? th.fin : this.genFin(tg,by)), DEF(p.target))); }
        }
        if(k%2===1) out.push(A('king', null, this.pickR(r, C.KING_MOD)));
        k++;
      });
      s.teams.forEach((t,ti)=>{ const o=this.org(t.org); if(!o) return;
        out.push(A('king', null, `이제 ${o.title}${this.josa(o.title,'은','는')} 다른 기구 하나를 골라 반박하거나 옹호하라. 기능이 실제로 겹치는 곳을 짚은 반박만 권점에 올리겠다.`));
        out.push({kind:'p2act', org:o.id, team:ti}); });
    }
    return out;
  }

  submitP1(over){
    const s=this.state, t=this.queue(s.round)[s.turnIdx]; if(!t || t.kind!=='p1') return;
    const key=s.round===1?'r1':'r3'; const text=String(over!=null?over:(s.drafts[t.team][key]||'')).trim(); if(!text) return;
    this.setState(st=>({ teams:st.teams.map((x,i)=>i===t.team?{...x,[key]:text}:x), log:[...st.log,{kind:'player', org:t.org, team:t.team, text}], turnIdx:st.turnIdx+1 }));
  }
  isOverlap(targetId,text,myId){
    const tg=this.org(targetId); if(!tg) return false;
    return tg.counters.some(c=> c.by===myId || this.alias(this.org(c.by)).some(a=>this.has(text,a)));
  }
  bestReply(tg,text){
    let best=null, bs=0;
    tg.counters.forEach(c=>{ let sc=c.keys.filter(k=>this.has(text,k)).length + 2*this.alias(this.org(c.by)).filter(a=>this.has(text,a)).length; if(sc>bs){bs=sc;best=c;} });
    return best ? best.reply : `${tg.args[1]} 그러니 우리 기구의 역할은 다른 곳이 대신하기 어렵소.`;
  }
  submitResp(kind, over){
    const s=this.state, t=this.queue(s.round)[s.turnIdx]; if(!t || t.kind!==kind) return;
    const key = kind==='p2a' ? 'resp' : 'rr';
    const text=String(over!=null?over:(s.drafts[t.team][key]||'')).trim();
    const ents = text ? [{kind:'player', org:t.org, team:t.team, text:`[${kind==='p2a'?'대응':'재대응'}] ${text}`}] : [this.pushKing('답이 없으니 다음으로 넘어가겠다.')];
    this.waitUntil=Date.now()+1200;
    const ev={t:'def', org:t.org, text, ok:this.defOk(text)};
    this.setState(st=>({ teams:st.teams.map((x,i)=>i===t.team?{...x, r2:{...(x.r2||{}), [key]:text}}:x), log:[...st.log,...ents], events:[...(st.events||[]), ev], turnIdx:st.turnIdx+1 }));
  }
  submitP2(over){
    const s=this.state, C=this.constructor, t=this.queue(s.round)[s.turnIdx]; if(!t || t.kind!=='p2act') return;
    const d=over||s.drafts[t.team]; if(!d.target) return;
    const me=this.org(t.org), tg=this.org(d.target), own=this.ownerMap();
    const text=(d.text||'').trim();
    const valid = d.type==='반박' && this.norm(text).length>=C.SCORING.minLen && this.isOverlap(d.target,text,t.org);
    const inbox=[];
    const tOwner=own[d.target];
    if(tOwner!==undefined) inbox.push({kind:'king', text:`${tg.title}${this.josa(tg.title,'은','는')} 셋째 결언에서 답할 수 있다.`});
    else inbox.push({kind:'ai', org:d.target, text: this.say(d.type==='반박' ? this.bestReply(tg,text) : `${me.title}의 지지에 감사하옵니다. ${tg.args[2]}`), ...(d.type==='반박'?{ev:{t:'def', org:d.target}}:{})});
    if(d.type==='반박') inbox.push({kind:'king', text: valid ? '기능이 겹치는 지점을 짚은 반박이다. 권점에 올리겠다.' : '반박은 들었으나, 기능이 겹치는 기구를 근거로 짚지 못했거나 내용이 짧다. 권점에는 올리지 않겠다.'});
    this.waitUntil=Date.now()+1200;
    this.setState(st=>({ teams:st.teams.map((x,i)=>i===t.team?{...x, r2:{...(x.r2||{}), target:d.target, type:d.type, text, valid}}:x),
      log:[...st.log,{kind:'player', org:t.org, team:t.team, text:`[${d.type} → ${tg.name}] ${text||'(내용 없음)'}`}], inbox:[...(st.inbox||[]),...inbox], turnIdx:st.turnIdx+1,
      events:[...(st.events||[]), d.type==='반박' ? {t:'atk', by:t.org, target:d.target, valid, text} : {t:'sup', by:t.org, target:d.target, text}] }));
  }
  skipTurn(){
    const s=this.state, cur=this.queue(s.round)[s.turnIdx]; if(!cur || cur.team===undefined) return;
    const o=this.org(cur.org), ke=this.pushKing(`${o.title}${this.josa(o.title,'이','가')} 자리에 없으니 다음 순서로 넘어가겠다.`);
    if(s.council && s.council.team===cur.team) this.closeCouncil();
    this.waitUntil=Date.now()+1200;
    this.setState(st=>({ log:[...st.log, ke], turnIdx:st.turnIdx+1 }));
  }
  nextRound(){
    const s=this.state;
    if(s.round<3){ const r=s.round+1;
      const msg = r===2 ? '둘째 논박을 시작한다. 기능이 겹친다고 여기는 기구를 서로 논박하고, 논박을 받은 기구는 답하라. 말이 오가며 근거가 드러날 것이다.' : '셋째 결언(최종 변론)이다. 각 기구는 한두 문장으로 마무리하라.';
      this.waitUntil=0; this.thinkUntil=0;
      const ke=this.pushKing(`${msg} 제한 시간은 ${Math.round(this.roundSecs(r)/60)}분이다.`); this.setState(st=>({ round:r, turnIdx:0, roundLeft:this.roundSecs(r), roundOn:true, roundUp:false, log:[...st.log,ke] }));
    } else {
      if(s.maxStep<5) this.setState(st=>({ roundOn:false, log:[...st.log,{kind:'king', text:'모든 의견을 들었다. 이제 저울에 올려 판정하겠다.'}] }));
      this.go(5);
    }
  }

  // ===== 히든 미션 =====
  assignMissions(teams){
    const C=this.constructor; const others=id=>C.ORGS.filter(o=>o.id!==id);
    return teams.map(t=>{ if(t.mission || !t.org) return t; const r=Math.random(); let m;
      if(r<0.3){ const p=others(t.org); m={type:'ally', org:p[Math.floor(Math.random()*p.length)].id}; }
      else if(r<0.6){ const p=others(t.org).filter(o=>o.base>=5); m={type:'topple', org:p[Math.floor(Math.random()*p.length)].id}; }
      else if(r<0.8) m={type:'persuade'}; else m={type:'eloquent'};
      return {...t, mission:m}; });
  }
  missionText(m){ if(!m) return '—'; const n=m.org?this.org(m.org).name:''; return m.type==='ally' ? `${n}${this.josa(n,'과','와')} 함께 살아남기` : m.type==='topple' ? `${n}${this.josa(n,'이','가')} 혁파되게 하기` : m.type==='persuade' ? '둘째 논박에서 기능이 겹치는 곳을 정확히 짚어 연산군의 동의 얻기' : '존속 권점(○) 7개 이상 얻기'; }
  missionDone(t,vv){ const m=t.mission; if(!m) return false; const ab=vv.abs.map(r=>r.o.id);
    if(m.type==='ally') return !ab.includes(m.org) && !ab.includes(t.org); if(m.type==='topple') return ab.includes(m.org);
    if(m.type==='persuade') return !!(t.r2 && t.r2.valid); return this.scoreTeam(t).keep>=7; }
  // ===== 채점 =====
  // ===== 권점 채점: 열 기구 모두 '실제로 한 발언'을 같은 기준으로 채점한다 =====
  defOk(text){ const S=this.constructor.SCORING; return this.norm(text).length>=S.minLen && (S.contrastWords.some(w=>this.has(text,w)) || this.constructor.ORGS.some(x=>this.alias(x).some(a=>this.has(text,a)))); }
  scoreOrg(id, st){
    const C=this.constructor, S=C.SCORING; st=st||this.state;
    const zero={ total:0, keep:0, cut:0, idx:0, items:[], mis:[], kws:[], hits:0, defs:0, by:[] };
    const o=this.org(id); if(!o) return zero;
    try{
      const t=st.teams.find(x=>x.org===id), sp=(st.spk||{})[id]||{};
      const said = t ? [t.r1,t.r3].join(' ') : [sp.r1,sp.r3].join(' ');
      const ok=this.norm(said).length>=S.minLen, items=[];
      let kws=[]; if(ok){ kws=o.keys.filter(k=>this.has(said,k)); kws=kws.filter(k=>!kws.some(k2=>k2!==k && this.norm(k2).includes(this.norm(k)))); }
      items.push({key:'func', label:'고유한 일을 밝힘', got:Math.min(S.funcMax,kws.length), max:S.funcMax});
      const ph = ok ? [...new Set([...S.probWords,...o.probKeys])].filter(k=>this.has(said,k)) : [];
      items.push({key:'prob', label:'없을 때 생길 문제', got:Math.min(S.probMax,ph.length), max:S.probMax});
      let alt=0; if(ok){ if(C.ORGS.some(x=>x.id!==id && this.alias(x).some(a=>this.has(said,a)))) alt++; if(S.contrastWords.some(w=>this.has(said,w))) alt++; }
      items.push({key:'alt', label:'다른 기구와 다른 점', got:Math.min(S.altMax,alt), max:S.altMax});
      const neo = ok && [...S.neoWords,...S.finWords].some(w=>this.has(said,w)) ? 1 : 0;
      items.push({key:'neo', label:'통치 이념·재정과 연결', got:neo, max:1});
      const ev=st.events||[];
      const atk=ev.filter(e=>e.t==='atk' && e.target===id && e.valid);
      const hits=Math.min(S.hitMax, atk.length);
      const defs=Math.min(S.r2Max, atk.length, ev.filter(e=>e.t==='def' && e.org===id && e.ok).length);
      items.push({key:'r2', label:'지적에 맞선 답변', got:defs, max:S.r2Max});
      const sup=Math.min(1, ev.filter(e=>e.t==='sup' && e.target===id).length);
      if(sup) items.push({key:'sup', label:'다른 기구의 옹호', got:sup, max:1});
      const sents=[said, ...ev.filter(e=>e.t==='def' && e.org===id).map(e=>e.text||'')].join('\n').split(/[.!?。\n]/);
      const mis=[], seen={};
      C.ORGS.forEach(x=>{ if(x.id===id) return; x.mis.forEach(kw=>{ if(seen[kw]) return;
        if(sents.some(se=>this.has(se,kw) && !this.alias(x).some(a=>this.has(se,a)) && !S.contrastWords.some(w=>this.has(se,w)))){ seen[kw]=1; mis.push({kw, owner:x.name}); } }); });
      const keep=Math.min(10, items.reduce((a,b)=>a+b.got,0)), cut=hits*2+mis.length;
      return { total:keep, keep, cut, idx:cut-keep, items, mis, kws, hits, defs, by:[...new Set(atk.map(e=>e.by))] };
    }catch(e){ console.error('scoreOrg',e); return zero; }
  }
  scoreTeam(t){ return this.scoreOrg(t && t.org); }
  // ===== 확인 문제(호스트·참가 기기 공용) =====
  quizSet(ro){
    const C=this.constructor, qOrgs=C.ORGS.filter(o=>o.id!==ro.id), base=Math.max(0,C.ORGS.indexOf(ro)), pickO=k=>qOrgs[(base+k*3)%qOrgs.length];
    const Q=[
      {q:`${ro.name}의 기능으로 옳은 것은?`, opts:[ro.one,pickO(1).one,pickO(2).one,pickO(3).one], ans:0, why:`${ro.name}: ${ro.detail}`},
      {q:'왕의 잘못과 정책에 대해 바른말(간쟁)을 올리는 것을 주된 일로 삼은 기구는?', opts:['사헌부','사간원','승정원','의금부'], ans:1, why:'사간원은 왕을 향한 간쟁, 사헌부는 관리를 향한 감찰을 맡아 구분된다.'},
      {q:'6조 직계제에 대한 설명으로 옳은 것은?', opts:['의정부가 6조 업무를 먼저 심의한 뒤 왕에게 올리는 방식','6조가 의정부를 거치지 않고 왕에게 직접 보고하는 방식','홍문관이 경연을 주관하는 제도','사헌부·사간원이 관리 임명에 동의하는 제도'], ans:1, why:'6조 직계제는 왕권을 강화하는 운영(태종·세조), 의정부 서사제는 재상 합의를 강화하는 운영(세종)이다.'},
      C.GOALQ[Math.min(C.GOALQ.length-1, Number(this.props&&this.props.goalQuestion)||1)]  // 학습목표 선택형 1문항(기본: 연산군·중종반정 사례)
    ];
    return Q.map((x,qi)=>{ const order=[0,1,2,3].map(j=>(j+base+qi)%4); return { q:x.q, box:x.box||'', why:x.why, opts:order.map(j=>x.opts[j]), ans:order.indexOf(x.ans) }; });
  }
  essaySet(){ return [{ id:'e1', q:'태종·세조 때의 6조 직계제와 세종 때의 의정부 서사제를 비교하고, 이처럼 운영 방식이 바뀐 까닭을 당시의 정치 상황과 연결하여 서술하시오.',
    cond:'조건: ① 두 운영 방식의 차이 ② 각 왕이 그 방식을 택한 까닭 ③ ‘정치 상황에 따라 제도가 변한다’는 결론 — 3~5문장',
    model:'6조 직계제는 6조가 의정부를 거치지 않고 왕에게 바로 보고하는 방식이고, 의정부 서사제는 의정부가 6조의 일을 먼저 심의한 뒤 왕에게 올리는 방식이다. 태종과 세조는 왕자의 난·계유정난처럼 힘으로 왕위에 올라 왕권을 굳힐 필요가 컸기 때문에 6조 직계제를 택했다. 반면 세종은 이미 안정된 왕권 위에서 재상들의 합의를 살려 국정을 운영하고자 의정부 서사제를 시행했다. 이처럼 같은 기구라도 왕권과 신권의 관계라는 정치 상황에 따라 운영 방식이 달라졌다.',
    checks:[{text:'두 운영 방식의 차이(직접 보고 / 의정부의 심의)를 밝혔다', keys:['직접','거치지','심의','먼저']},{text:'왕권 강화·안정 등 정치 상황과 연결했다', keys:['왕권','강화','안정','계유정난','왕자의 난','즉위']},{text:'재상(신권)과의 관계를 언급했다', keys:['재상','신권','합의','정승','신하']},{text:'제도가 상황에 따라 변한다는 결론을 냈다', keys:['상황','따라','변화','변한','달라','바뀌']}] }]; }
  verdict(){
    const C=this.constructor, s=this.state;
    const N=Math.max(1,Math.min(5,Number(this.props&&this.props.abolishCount)||3));
    try{
      const own=this.ownerMap();
      const rows=C.ORGS.map((o,i)=>{ const sc=this.scoreOrg(o.id); return { o, i, ti:own[o.id], sc, keep:sc.keep, cut:sc.cut, hits:sc.hits, idx:sc.idx }; });
      const sorted=[...rows].sort((a,b)=> b.idx-a.idx || b.cut-a.cut || a.keep-b.keep || a.i-b.i); sorted.forEach((r,k)=>r.rank=k+1);
      return { rows, sorted, abs:sorted.slice(0,N), ab:sorted[0], tie: !!(sorted[N] && sorted[N].idx===sorted[N-1].idx) };
    }catch(e){ console.error('verdict',e); const rows=C.ORGS.map((o,i)=>({o,i,ti:undefined,sc:{items:[],mis:[],kws:[],by:[]},keep:0,cut:0,hits:0,idx:0,rank:i+1})); return { rows, sorted:rows, abs:rows.slice(0,N), ab:rows[0], tie:false }; }
  }
  feedback(t,sc){
    const tips={ func:'기구의 고유 기능을 나타내는 용어를 넣어 설명해 보자.', prob:'기구가 없어지면 ‘무엇이 어떻게’ 나빠지는지 구체적인 결과로 써 보자.', alt:'대신할 수 있다고 공격받을 만한 기구 이름을 들고, 기능의 대상·범위 차이를 밝혀 보자.', neo:'성리학의 왕도정치·민본·덕치나 재정 문제와 기구의 역할을 연결해 보자.', r2:'기능이 겹친다는 지적을 받으면 대상·범위의 차이를 들어 바로 답해 보자.', sup:'' };
    const goods={ func:'자기 기구의 고유 기능을 정확한 용어로 설명했다', prob:'폐지 시 생길 구체적인 문제를 제시했다.', alt:'다른 기구와의 기능 차이를 들어 대체 불가를 논증했다.', neo:'통치 이념이나 재정 문제와 기구의 역할을 연결했다.', r2:'기능이 겹친다는 지적에 차이를 들어 답했다.', sup:'다른 기구의 옹호를 이끌어 냈다.' };
    const it=[...sc.items].map(x=>({...x, r:x.max?x.got/x.max:0}));
    const good=it.filter(x=>x.got>0).sort((a,b)=>b.r-a.r).slice(0,2).map(x=>({text: x.key==='func' ? `${goods.func}(${sc.kws.slice(0,4).join(', ')}).` : goods[x.key]}));
    while(good.length<2) good.push({text: good.length===0 ? '세 차례의 토론 절차에 끝까지 참여했다.' : '자기 기구의 입장에서 발언을 완성해 제출했다.'});
    const bad=it.filter(x=>x.r<1).sort((a,b)=>a.r-b.r).slice(0,2).map(x=>({text: x.key==='func' && x.capped ? '추천 논거를 그대로 써서 고유 기능 점수가 2점으로 제한되었다. 자기 말로 다듬어 보자.' : tips[x.key]}));
    while(bad.length<2) bad.push({text: bad.length===0 ? '추천 논거를 넘어 실제 시기별 사례(예: 태종·세종 때의 운영 변화)를 더해 보자.' : '상대 기구의 입장에서 가장 강한 반론을 먼저 떠올려 보자.'});
    return { good, bad };
  }

  // ===== 원격 모둠(참여 코드) — 호스트 =====
  startHost(){
    if(this.peer || typeof window==='undefined') return;
    const P=Peer; if(!P){ this.setState({netErr:'연결 모듈을 불러오지 못했습니다. 인터넷 연결을 확인하세요.'}); return; }
    const code=String(Math.floor(100000+Math.random()*900000));
    const peer=new P('joseon-eojeon-'+code); this.peer=peer; this.conns={}; this.lastSent={};
    peer.on('open',()=>this.setState({netReady:true, netErr:''}));
    peer.on('disconnected',()=>{ try{ if(!peer.destroyed) peer.reconnect(); }catch(_){} });
    peer.on('error',e=>{ if(e && e.type==='unavailable-id'){ try{peer.destroy();}catch(_){} this.peer=null; this.startHost(); } else this.setState({netErr:'연결 오류: '+((e&&e.type)||e)}); });
    peer.on('connection',conn=>{ conn.on('data',d=>{ try{ this.onMsg(conn,d); }catch(err){ console.error(err); } }); conn.on('close',()=>{ if(conn.cid && this.conns[conn.cid]===conn) delete this.conns[conn.cid]; this.forceUpdate(); }); });
    this.setState({code, netReady:false});
  }
  stopHost(){ try{ this.peer && this.peer.destroy(); }catch(_){} this.peer=null; this.conns={}; }
  onMsg(conn,d){
    const s=this.state; if(!d || !d.t) return;
    if(d.t==='join'){
      conn.cid=d.cid; this.conns[d.cid]=conn; this.lastSent[d.cid]='';
      let ti=s.teams.findIndex(t=>t.cid===d.cid);
      const nm=String(d.name||'').trim().slice(0,12);
      if(ti<0 && nm){ const k=s.teams.findIndex(t=>t.name===nm && !(t.cid && this.conns[t.cid] && this.conns[t.cid]!==conn && this.conns[t.cid].open)); if(k>=0 && s.maxStep>=3){ ti=k; this.updTeam(k,()=>({cid:d.cid})); } }
      if(ti>=0){ conn.send({t:'rejoined'}); if(s.screen>=3) this.setState(st=>({log: st.screen===4 ? [...st.log, this.pushKing(`${st.teams[ti].name}이(가) 다시 자리에 돌아왔노라.`)] : st.log})); this.forceUpdate(); return; }
      if(ti<0){
        if(s.maxStep>=3){ conn.send({t:'err', msg:'이미 토론 준비가 시작되어 새로 참가할 수 없습니다.'}); return; }
        if(s.teams.length>=10){ conn.send({t:'err', msg:'참가 팀이 10팀으로 가득 찼습니다.'}); return; }
        const name=String(d.name||'').trim().slice(0,12) || `${s.teams.length+1}팀`;
        this.setState({teams:[...s.teams, {...this.newTeam(name), cid:d.cid}]});
      }
      return;
    }
    const ti=s.teams.findIndex(t=>t.cid===conn.cid); if(ti<0) return;
    const t=s.teams[ti], own=this.ownerMap();
    if(d.t==='pick'){ if(s.maxStep>=4) return; if(own[d.org]!==undefined && own[d.org]!==ti) return; this.updTeam(ti,()=>({org:d.org})); }
    else if(d.t==='ans'){ if(s.maxStep>=4) return; this.updTeam(ti,x=>({ans:{...x.ans,[d.key]:String(d.val||'')}})); }
    else if(d.t==='speech'){ if(s.maxStep>=4) return; this.updTeam(ti,()=>({speech:String(d.val||'')})); }
    else if(d.t==='submit'){
      const cur=this.queue(s.round)[s.turnIdx]; if(s.screen!==4 || !cur || cur.team!==ti || cur.kind!==d.kind) return;
      if(d.kind==='p1') this.submitP1(d.text);
      else if(d.kind==='p2a' || d.kind==='p2b') this.submitResp(d.kind, d.text||'');
      else if(d.kind==='p2act') this.submitP2({target:d.target, type:d.type==='옹호'?'옹호':'반박', text:d.text||''});
    }
    else if(d.t==='council'){ if(s.screen===4) this.openCouncil(ti); }
    else if(d.t==='ask'){ if(s.council && s.council.team===ti) this.councilAsk(d.text); }
    else if(d.t==='endCouncil'){ if(s.council && s.council.team===ti) this.closeCouncil(); }
  }
  clientView(ti){
    const s=this.state, C=this.constructor, t=s.teams[ti]; if(!t) return null;
    const o=this.org(t.org), own=this.ownerMap();
    const phase=['lobby','lobby','select','prep','debate','verdict','result'][s.screen]||'lobby';
    const v={phase, name:t.name, org:t.org||null, orgName:o?o.name:'', title:o?o.title:'', hanja:o?o.hanja:''};
    if(phase==='select' || phase==='lobby') v.orgs=C.ORGS.map(x=>({id:x.id, name:x.name, hanja:x.hanja, cat:x.cat, one:x.one, taken: own[x.id]!==undefined && own[x.id]!==ti, mine:t.org===x.id}));
    const fmt=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
    if(phase==='prep' && o){
      v.prep={ timer:fmt(s.timeLeft), questions:C.QUESTIONS, detail:o.detail, status:o.status, relation:o.relation, modern:o.modern,
        clues:[`실마리 낱말: ${o.keys.slice(0,2).join(', ')} …`,'이 기구가 없으면 누가, 무엇이 곤란해질까?',`공격해 올 만한 기구: ${[...new Set(o.counters.map(c=>this.org(c.by).name))].join(', ')} — 무엇이 다른가?`,'성리학의 어떤 가치(왕도·민본·덕치·명분)와 닿아 있는가?','겸직·절감 효과·더 큰 손실 중 무엇을 근거로 삼을까?'],
        built: this.makeSpeech(t), ans: t.ans, speech: t.speech };
    }
    if(phase==='debate' && o){
      const qu=this.queue(s.round), cur=qu[s.turnIdx]; const busy=!!(s.typing||s.thinking||(s.inbox&&s.inbox.length));
      const kings=s.log.filter(e=>e.kind==='king');
      const mine = cur && cur.team===ti && !busy && !s.council;
      const cMax=Math.max(0,Number(this.props&&this.props.councilMax)||2), used=(s.councilUsed||{})[ti]||0;
      v.debate={ round:['','첫째 진언','둘째 논박','셋째 결언'][s.round], timer:fmt(s.roundLeft), kingLine: kings.length?kings[kings.length-1].text:'',
        recent: s.log.slice(-6).map((e,k,arr)=>{ const gi=s.log.length-arr.length+k; const typing=s.typing && s.typing.i===gi; return { id:gi, kind:e.kind, label: e.kind==='king'?'연산군':(e.kind==='player'?`${this.org(e.org).title} (${(s.teams[e.team]||{}).name})`:this.org(e.org).title), text: typing ? e.text.slice(0,s.typing.n) : e.text, typing }; }),
        thinking: s.thinking ? (s.thinking.org ? `${this.org(s.thinking.org).title}${this.josa(this.org(s.thinking.org).title,'이','가')} 아뢸 말을 가다듬고 있습니다` : '연산군이 좌중을 둘러봅니다') : '',
        mission: this.missionText(t.mission),
        turn: mine ? { kind:cur.kind, key:`${s.round}-${s.turnIdx}`, attack:cur.attack||'', by: cur.by?this.org(cur.by).title:'', draft: cur.kind==='p1' ? (s.round===1 ? (t.speech||this.makeSpeech(t)) : '') : '', targets:C.ORGS.filter(x=>x.id!==o.id).map(x=>({id:x.id,name:x.name})) } : null,
        council: s.council && s.council.team===ti ? { chat:s.council.chat, left:fmt(s.council.left) } : null,
        otherCouncil: !!(s.council && s.council.team!==ti),
        councilLeft: Math.max(0,cMax-used), canCouncil: !s.council && used<cMax };
    }
    if(phase==='verdict' || phase==='result'){
      const vv=this.verdict(); const sc=this.scoreTeam(t);
      const ok=this.missionDone(t,vv), win=!vv.abs.some(r=>r.o.id===t.org); v.result={ abolished: vv.abs.map(r=>r.o.name).join('·'), win: win&&ok, survived: win, mission:this.missionText(t.mission), missionOk:ok, grade: win&&ok?'승리':'패배', score: sc.keep };
      if(o) v.check={ quiz:this.quizSet(o), essay:this.essaySet()[0], goalText:'정치 제도는 시대적 맥락과 정치 상황에 따라 형성·변화함을 이해한다.' };
    }
    return v;
  }
  broadcast(){
    if(!this.peer) return;
    this.state.teams.forEach((t,ti)=>{ const c=t.cid && this.conns[t.cid]; if(!c || !c.open) return;
      const v=this.clientView(ti); const j=JSON.stringify(v); if(this.lastSent[t.cid]===j) return; this.lastSent[t.cid]=j; try{ c.send({t:'view', v}); }catch(_){} });
  }

  renderVals(){
    const C=this.constructor, S=C.SCORING, s=this.state, T=s.teams, isRemote=s.mode==='remote', isGroup=s.mode==='group'||isRemote, own=this.ownerMap();
    const steps=C.STEPS.map((label,i)=>({ label, num:i+1, disabled:i>s.maxStep, go:()=>this.go(i),
      bg: i===s.screen?'linear-gradient(#9b1010,#650606)':'transparent', fg: i===s.screen?'#f8ecc8':(i<=s.maxStep?'#f3e2b3':'#7d6f5c'), bd: i===s.screen?'#D4AF37':(i<=s.maxStep?'rgba(212,175,55,.5)':'rgba(212,175,55,.18)') }));
    // 선택
    const selLocked=s.maxStep>=4, at=T[s.activeTeam]||{name:''};
    const cards=C.ORGS.map(o=>{ const ow=own[o.id]; const other=ow!==undefined && ow!==s.activeTeam; const sel=s.pending===o.id; const mine=ow===s.activeTeam && ow!==undefined;
      return { ...o, portrait:res('off-'+o.id,`art/off-${o.id}.jpg`), onClick:()=>this.pick(o.id), disabled:selLocked||other, bd: sel?'#D4AF37':(mine?'#2E6B5E':'#a88a5a'), sh: sel?'0 0 0 3px #D4AF37,0 8px 18px rgba(80,50,10,.35)':(mine?'0 0 0 2px #2E6B5E':'0 2px 6px rgba(80,50,10,.18)'), bg: sel?'linear-gradient(#fffaf0,#f6e9c8)':'linear-gradient(#fbf5e6,#efe3c6)', op: other?0.45:1, hasTag: ow!==undefined, tag: ow!==undefined ? (isGroup?`${T[ow].name} 선택`:'선택한 기구') : '' }; });
    const pend=this.org(s.pending)||{}; const pendPortrait=s.pending?res('off-'+s.pending,`art/off-${s.pending}.jpg`):'';
    const allAssigned=T.length>0 && T.every(t=>t.org);
    const teamRows=T.map((t,i)=>({ num:i+1, name:t.name, lock:selLocked, onName:e=>{ const v=e.target.value; this.updTeam(i,()=>({name:v})); }, status: t.org?`${this.org(t.org).name} 선택`:'아직 선택 안 함', onActivate:()=>this.setState({activeTeam:i, pending:t.org||null}), bg:i===s.activeTeam?'#8B0000':'#fbf4e2', fg:i===s.activeTeam?'#f8ecc8':'#8B0000', bd:i===s.activeTeam?'#D4AF37':'#a88a5a', btnLabel:i===s.activeTeam?'선택 중':'이 팀 차례로' }));
    // 준비
    const pt=T[s.prepTeam]||T[0]||this.newTeam(''), po=this.org(pt.org)||C.ORGS[0];
    const prepLocked=s.maxStep>=4 || isRemote;
    const info=o=>[{label:'한 줄 기능',text:o.one},{label:'상세 기능',text:o.detail},{label:'제도적 위상',text:o.status},{label:'다른 기구와의 관계',text:o.relation},{label:'폐지 시 예상 문제',text:o.problem}];
    const q=s.conceptQ.trim();
    const conceptList=C.CONCEPTS.filter(c=>!q || this.has(c.name+c.desc+c.link,q));
    const questions=C.QUESTIONS.map((text,k)=>{ const key='q'+(k+1), v=pt.ans[key]||'', len=this.norm(v).length;
      return { num:k+1, text, value:v, onChange:e=>{ const val=e.target.value; this.updTeam(s.prepTeam,t=>({ans:{...t.ans,[key]:val}})); }, count:len,
        status: len===0?'빈칸':(len<S.minLen?'20자 미만 — 이 항목은 채점 시 0점':'채점 가능'), sc: len===0?'#8B0000':(len<S.minLen?'#7a5200':'#2E6B5E') }; });
    const blanks=T.map(t=>({t, n:Object.values(t.ans).filter(v=>!v.trim()).length})).filter(x=>x.n>0);
    const blankNote = isGroup ? `빈칸 안내: ${blanks.map(x=>`${x.t.name} ${x.n}개`).join(', ')}. 빈칸이 있어도 입장할 수 있지만, 빈 문항은 채점에서 0점입니다.` : `빈칸이 ${blanks[0]?blanks[0].n:0}개 있습니다. 그대로 입장할 수 있지만, 빈 문항은 채점에서 0점입니다.`;
    const mm=Math.floor(s.timeLeft/60), ss=s.timeLeft%60;
    const tabsDef=[['A','A. 내 기구'],['B','B. 다른 기구'],['C','C. 개념 사전'],['D','D. 논거 작성']];
    const compareRows=C.ORGS.map(o=>({ ...o, need:o.args[0], mine: o.id===pt.org?'· 내 기구':'', rowBg: o.id===pt.org?'rgba(46,107,94,.12)':'transparent', bd: o.id===pt.org?'var(--teal)':'rgba(139,0,0,.22)', onClick:()=>this.setState({modalOrg:o.id}) }));
    // 토론
    const qu=this.queue(s.round), cur=qu[s.turnIdx];
    const typingE = s.typing ? s.log[s.typing.i] : null;
    const busy = !!(s.typing || s.thinking || (s.inbox && s.inbox.length));
    const spk = s.thinking ? s.thinking.org : (typingE ? typingE.org : (cur?cur.org:null)), done=new Set(s.log.filter(e=>e.org).map(e=>e.org));
    const seats=C.ORGS.map(o=>{ const ow=own[o.id]; const on=o.id===spk;
      return { hanja:o.hanja, av:res('av-'+o.id,`art/av-${o.id}.jpg`), name:o.name, owner: ow!==undefined ? `${o.title} · ${T[ow].name}` : `${o.title} · 자동 진행`, bg: on?'linear-gradient(#fff3c8,#f0d98a)':(ow!==undefined?'linear-gradient(#fbf2dc,#efd9c8)':'linear-gradient(#f4ead3,#e6d8b8)'), bd: on?'#D4AF37':(ow!==undefined?'#8B0000':'#8a6a3a'), sh: on?'0 0 0 2px #D4AF37,0 0 18px rgba(212,175,55,.55)':'none' }; });
    const logView=s.log.map(e=>{
      if(e.kind==='king') return { align:'center', lAlign:'center', lbg:'#3d0603', bg:'#24160f', fg:'#f3e2b3', bd:'rgba(212,175,55,.7)', lc:'#D4AF37', label:'왕 (진행)', text:e.text };
      const o=this.org(e.org);
      if(e.kind==='player') return { align:'flex-end', lAlign:'end', lbg:'#7a0c0c', bg:'linear-gradient(160deg,#fbf2dc,#f0e2c2)', fg:'#1A1A1A', bd:'#8B0000', lc:'#f8ecc8', label:`${o.name} 대표 (플레이어 · ${(T[e.team]||{}).name})`, text:e.text };
      return { align:'flex-start', lAlign:'start', lbg:'#140c09', bg:'linear-gradient(160deg,#ece8de,#dcd6c8)', fg:'#1A1A1A', bd:'#8a8270', lc:'#f3e2b3', label:`${o.name} 대표 (자동 진행)`, text:e.text }; });
    const av=id=>id?res('av-'+id,`art/av-${id}.jpg`):res('av-king','art/av-king.jpg');
    const logList=s.log.map((e,i)=>{ const o=e.org?this.org(e.org):null;
      const text = (s.typing && s.typing.i===i) ? e.text.slice(0,s.typing.n) : e.text;
      const oi = o ? C.ORGS.indexOf(o) : 0;
      return { isKing:e.kind==='king', isAI:e.kind==='ai', isPlayer:e.kind==='player', text, typingOn: !!(s.typing && s.typing.i===i),
        label: e.kind==='king' ? '연산군' : (e.kind==='player' ? `${o.title} · ${(T[e.team]||{}).name} (플레이어)` : `${o.title} (자동 진행)`),
        hanja: o ? o.hanja : '王', av: av(o&&o.id) }; });
    const thinkOrg = s.thinking && s.thinking.org ? this.org(s.thinking.org) : null;
    const ti=cur && cur.team!==undefined ? cur.team : 0, d=s.drafts[ti]||{}, curOrg=this.org(cur&&cur.org)||C.ORGS[0];
    const bgmMode = s.screen===4 ? 'tense' : (s.screen>=5 ? 'solemn' : 'calm');
    if(this.bgm && window.GugakBGM && window.GugakBGM.setMode && this.bgmMode!==bgmMode){ this.bgmMode=bgmMode; window.GugakBGM.setMode(bgmMode); }
    // 교지(판정문) 줄글
    const vv=this.verdict(), AB=vv.abs, abIds=AB.map(r=>r.o.id), abNames=AB.map(r=>r.o.name).join('·');
    const absorb=id=>{ const c=(C.ABSORB[id]||[]).find(([to])=>!abIds.includes(to)); return c ? c[1] : '그 맡던 일은 남은 관청이 나누어 맡도록 하라'; };
    const edict=[];
    edict.push({text:'과인이 나라의 곳간이 비어 감을 근심하여 조정의 여러 기구 가운데 몇을 덜고자 하였노라. 이에 열 기구의 대표가 어전에 나아와 저마다 그 쓰임을 아뢰었느니라.'});
    edict.push({text:'경들이 아뢴 말 가운데 그 관청만의 소임을 분명히 밝힌 것은 존속의 근거로 삼고, 다른 관청과 소임이 겹친다는 지적을 받고도 그 다름을 넉넉히 밝히지 못한 것은 혁파의 근거로 삼았노라.'});
    AB.forEach(r=>{ const nm=r.o.name, js=this.josa(nm,'은','는'), byT=r.sc.by.map(b=>this.org(b).title);
      const why = r.hits ? ((byT.length? byT.join('·')+this.josa(byT[byT.length-1],'으로','로')+'부터 ' : '')+'그 소임이 다른 관청과 겹친다는 지적을 받았으나, '+(r.sc.defs<r.hits?'그 지적을 다 물리치지 못하였고':'답한 말이 그 관청만의 소임을 넉넉히 드러내지 못하였고'))
                       : '그 관청만의 소임을 밝힌 말이 다른 관청에 미치지 못하였고';
      edict.push({text: nm+js+' '+why+', 그 일은 다른 관청이 맡을 수 있다고 보았노라.'}); });
    edict.push({text:'하여 '+abNames+' '+AB.length+'곳을 혁파하노니, '+AB.map(r=>absorb(r.o.id)).join('. ')+'.'});
    edict.push({text:'다만 이는 이번 어전회의에 한한 처분이니, 남은 기구의 신료들은 더욱 맡은 바에 힘써 나라를 바로 세우라. 이에 교시하노라.'});
    const dKey=s.round===1?'r1':'r3';
    const roundNames=['','첫째 진언(陳言) · 입론','둘째 논박(論駁) · 반박과 재반론','셋째 결언(結言) · 최종 변론'];
    // 판정
    const v=vv, abo=AB[0].o;
    const rankOf=id=>(v.sorted.find(r=>r.o.id===id)||{}).rank||0;
    const vReason='혁파 지수 = 혁파 권점(●) − 존속 권점(○). 이 값이 큰 순서대로 '+AB.length+'곳을 골랐다: '+AB.map(r=>r.o.name+'(● '+r.cut+' − ○ '+r.keep+' = '+r.idx+')').join(', ')+'.'+(v.tie?' 값이 같으면 ●이 많은 쪽, 그래도 같으면 ○이 적은 쪽, 그래도 같으면 기구 목록 순서를 따랐다.':'');
    const vSummary=[
      {text:'존속 권점(○, 최대 10개): 진언·결언에서 ① 그 기구만의 고유한 일을 밝혔는지(최대 3) ② 없을 때 생길 문제를 말했는지(최대 2) ③ 다른 기구와 무엇이 다른지 짚었는지(최대 2) ④ 통치 이념이나 재정과 연결했는지(1) ⑤ 기능이 겹친다는 지적에 차이를 들어 답했는지(최대 2) ⑥ 다른 기구의 옹호를 받았는지(1)'},
      {text:'혁파 권점(●): 둘째 논박에서 “기능이 겹친다”는 타당한 지적을 받을 때마다 ●● (최대 3번), 다른 기구의 일을 자기 일처럼 말한 곳마다 ●'},
      {text:'자동 진행 기구도 사람 플레이어와 똑같이, 토론에서 실제로 한 말만 가지고 채점했다.'}
    ];
    const vOverlap=AB.map(r=>{ const byN=r.sc.by.map(b=>this.org(b).name); return r.o.name+': '+(r.hits ? byN.join('·')+(byN.length?'에게서 ':'')+'기능이 겹친다는 지적을 '+r.hits+'번 받았고, 차이를 들어 답한 것은 '+r.sc.defs+'번이었다.' : '기능 중복 지적은 받지 않았지만, 존속 권점이 '+r.keep+'개로 적었다.'); }).join('  ');
    const vImpact=T.filter(t=>t.org).map(t=>{ const r=v.rows.find(x=>x.o.id===t.org);
      return {text: t.name+'('+r.o.name+'): ○ '+r.keep+'개 · ● '+r.cut+'개 → 혁파 지수 '+r.idx+' (10곳 가운데 '+rankOf(t.org)+'번째로 높음, 위의 '+AB.length+'곳이 혁파). '+(abIds.includes(t.org)?'혁파되었다.':'살아남았다.')}; });
    const scaleRows=v.sorted.map(r=>({ rank:r.rank, name:r.o.name, owner: r.ti!==undefined ? T[r.ti].name : '자동 진행', keep:'○'.repeat(r.keep)+' '+r.keep, cut:(r.cut?'●'.repeat(r.cut)+' ':'')+r.cut, hits:r.hits, calc: r.cut+' − '+r.keep+' = '+r.idx, bg: abIds.includes(r.o.id)?'#8B0000':(r.ti!==undefined?'#f3dccf':'#fbf4e2'), fg: abIds.includes(r.o.id)?'#F5F2EB':'#1A1A1A' }));
    const scoreDetail=T.filter(t=>t.org).map(t=>{ const sc=this.scoreTeam(t); return { title: t.name+'의 존속 권점 (○ '+sc.keep+'개)', text: sc.items.map(i=>i.label+' '+i.got+'/'+i.max).join(' · ') + (sc.mis.length?' · 기능 혼동 ● '+sc.mis.length:'') }; });
    const rt=T[s.resultTeam]||T[0]||this.newTeam(''), ro=this.org(rt.org)||C.ORGS[0], rsc=this.scoreTeam(rt), fb=this.feedback(rt,rsc), surv=!abIds.includes(rt.org);
    const mOk=this.missionDone(rt,vv), win=surv&&mOk, grade= win?'승리':'패배';
    const rInterp=[]; if(rt.r2 && rt.r2.target && rt.r2.type==='반박' && !rt.r2.valid && this.norm(rt.r2.text).length>=S.minLen) rInterp.push({text: this.org(rt.r2.target).name+'에 대한 반박은 사실에 근거했을 수 있으나, 실제로 기능이 겹치는 곳을 짚지 않아 권점에 넣지 않았다. 어떤 기구와 기능이 겹치는지 구체적으로 짚어 보자.'});
    const logText=s.log.map(e=>e.text).join(' ');
    const tagSet=new Set([...ro.tags,...AB.flatMap(r=>r.o.tags)]);
    const rConcepts=C.CONCEPTS.filter(c=>tagSet.has(c.name) || this.has(logText,c.name.replace(/\(.*\)/,'')));
    const teamResults=T.map((t,i)=>{ const sv=!abIds.includes(t.org), ok=this.missionDone(t,vv); return { name:t.name, org:(this.org(t.org)||{}).name, score:this.scoreTeam(t).keep, status: (sv&&ok?'승리':'패배') + (sv?' · 생존':' · 혁파') + (ok?' · 미션 달성':' · 미션 실패'), sc: sv&&ok?'#2E6B5E':'#8B0000', bd: i===s.resultTeam?'#D4AF37':'#8a6a3a', onClick:()=>this.setState({resultTeam:i}) }; });
    const tabBtn=(on)=>({ bg:on?'linear-gradient(#2a1a12,#140c09)':'transparent', fg:on?'#f3e2b3':'#3a2a1c', bd:on?'#D4AF37':'rgba(90,60,30,.45)' });
    this.ensureTimers(); this.scrollLog();
    if(s.mode==='remote' && !this.peer && !s.netErr) this.startHost();
    if(this.peer && !this.bt) this.bt=setTimeout(()=>{ this.bt=null; this.broadcast(); },180);
    const rmm=Math.floor(s.roundLeft/60), rss=s.roundLeft%60;
    const kings=s.log.filter(e=>e.kind==='king');
    const fmtT=(n)=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;

    // 숙의(타임) 힌트: 1회차는 실마리, 2회차는 예상 공격
    const cTeam = s.council ? T[s.council.team] : null, cOrg = cTeam ? this.org(cTeam.org) : null;
    const councilHints = !cOrg ? [] : (s.council.n===1
      ? [{title:'고유 기능 실마리', text:`이 낱말들을 넣어 말해 보라: ${cOrg.keys.slice(0,4).join(' · ')}`},{title:'다른 기구와의 관계', text:cOrg.relation},{title:'폐지되면?', text:cOrg.problem}]
      : [{title:`예상 공격 (${this.org(cOrg.counters[1].by).name})`, text:cOrg.counters[1].attack},{title:'대응 실마리', text:cOrg.counters[1].reply},{title:'재정 논거', text:cOrg.finance}]);
    const myTi = T.findIndex(t=>t.org===(cur&&cur.org));
    const ctrTeam = cur && cur.team!==undefined ? cur.team : (isGroup ? -1 : 0);
    const cMax=Math.max(0,Number(this.props&&this.props.councilMax)||2), cUsed=(s.councilUsed||{})[ctrTeam]||0;
    // 준비 탭 실마리(완성 문장 대신 생각할 거리)
    const clue=[`실마리 낱말: ${po.keys.slice(0,2).join(', ')} …`,`이 기구가 없으면 누가, 무엇이 곤란해질까?`,`공격해 올 만한 기구: ${[...new Set(po.counters.map(c=>this.org(c.by).name))].join(', ')} — 무엇이 다른가?`,'성리학의 어떤 가치(왕도·민본·덕치·명분)와 닿아 있는가?','겸직·절감 효과·더 큰 손실 중 무엇을 근거로 삼을까?'];
    // 확인 문제: 내용 점검 3 + 학습목표 선택형 1 + 서술형 1 (원격 모둠 기기에도 같은 문제를 보낸다)
    const QS=this.quizSet(ro), ES=this.essaySet();
    const mkQ=(x,qi,num)=>{ const pick=s.quiz[qi];
      return { num, q:x.q, box:x.box, hasBox:!!x.box, answered: pick!==undefined, why:x.why, verdict: pick===x.ans?'정답':'다시 생각해 보자',
        opts: x.opts.map((text,j)=>({ text, onClick:()=>this.setState(st=>({quiz:{...st.quiz,[qi]:j}})),
          bg: pick===undefined?'#fbf4e2':(j===x.ans?'#2E6B5E':(j===pick?'#8B0000':'#fbf4e2')), fg: pick!==undefined && (j===x.ans||j===pick)?'#F5F2EB':'#1A1A1A' })) }; };
    const quiz=QS.slice(0,3).map((x,i)=>mkQ(x,i,i+1)), goalQuiz=[mkQ(QS[3],3,1)];

    const essays=ES.map((e,i)=>{ const v=(s.essay||{})[e.id]||'', open=!!(s.essayOpen||{})[e.id];
      return { num:i+1, q:e.q, cond:e.cond, value:v, count:this.norm(v).length, model:e.model, open, btn: open?'예시 답안 닫기':'예시 답안·점검 기준 보기',
        onChange:ev=>{ const val=ev.target.value; this.setState(st=>({essay:{...(st.essay||{}),[e.id]:val}})); },
        toggle:()=>this.setState(st=>({essayOpen:{...(st.essayOpen||{}),[e.id]:!open}})),
        checks:e.checks.map(x=>({text:x.text, mark: v.trim() && x.keys.some(k=>this.has(v,k)) ? '✔' : '○'})) }; });
    const gm=cTeam && cTeam.mission, gmo=gm && gm.org ? this.org(gm.org) : null;
    const misQ=!gm ? null : gm.type==='ally' ? `${gmo.name}${this.josa(gmo.name,'과','와')} 함께 살아남으려면?` : gm.type==='topple' ? `${gmo.name}의 약점은 무엇인가?` : gm.type==='persuade' ? '어느 기구를 반박해야 전하께서 동의하실까?' : '존속 권점을 7개 넘게 받으려면?';
    const joinBase = String((this.props&&this.props.joinUrl)||'').trim(); const remoteUrl = joinBase ? joinBase + (joinBase.includes('?')?'&':'?') + 'code=' + (s.code||'') : '';
    return {
      hasJoinUrl: !!joinBase, noJoinUrl: !joinBase, qrSrc: joinBase ? 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data='+encodeURIComponent(remoteUrl) : '', isRemote, notRemote: !isRemote, localGroup: isGroup && !isRemote, hostCode: s.code||'······', netReady: !!s.netReady, netErr: s.netErr||'', remoteUrl, joinedCount: T.length,
      lobbyTeams: T.map(t=>({ name:t.name, org: t.org?this.org(t.org).name:'기구 고르는 중…', on: !!(t.cid && this.conns && this.conns[t.cid] && this.conns[t.cid].open), dot: (t.cid && this.conns && this.conns[t.cid] && this.conns[t.cid].open)?'#7fd39a':'#b0a28a' })),
      startRemote:()=>this.startMode('remote'), startLocalGroup:()=>this.startMode('group'),
      remoteWait: isRemote && !!cur && cur.team!==undefined && !busy, remoteWaitText: cur && cur.team!==undefined && T[cur.team] ? `${T[cur.team].name}(${curOrg.title})의 기기에서 입력을 기다리는 중입니다…`+((T[cur.team].cid && this.conns && this.conns[T[cur.team].cid] && this.conns[T[cur.team].cid].open)?'':' (연결 끊김 — 재접속을 기다리거나 건너뛰세요)') : '', skipTurn:()=>this.skipTurn(),
      missionChip: s.mode==='single' && T[0] ? this.missionText(T[0].mission) : '', showMissionChip: s.mode==='single' && !!(T[0]&&T[0].mission),
      showMissionBtn: s.mode==='group' && !!cur && cur.team!==undefined && !busy, missionBtn: cur && cur.team!==undefined && T[cur.team] ? `${T[cur.team].name}의 히든 미션 확인` : '', openMission:()=>this.setState({missionView: cur && cur.team}), 
      missionModal: s.missionView!=null && s.missionView!==false && !!T[s.missionView], missionModalTeam: T[s.missionView]?T[s.missionView].name:'', missionModalText: T[s.missionView]?this.missionText(T[s.missionView].mission):'', closeMission:()=>this.setState({missionView:null}),
      councilChat: s.council ? s.council.chat.map(m=>({ who:m.who==='나'?'대표':m.who, text:m.text, me:!!m.me, al: m.me?'flex-end':'flex-start', bg: m.me?'#fbf0d6':'#ece6d8', bd: m.me?'#8B0000':'#8a8270' })) : [],
      councilDraft: s.council ? (s.council.draft||'') : '', onCouncilDraft:e=>this.setState({council:{...s.council, draft:e.target.value}}), sendCouncil:()=>this.councilAsk(s.council&&s.council.draft),
      councilLocalInput: !!s.council && !isRemote, councilQs: ['우리 기구의 고유한 일은?','없어지면 무엇이 곤란해지나?','누가 우리 일을 대신하겠다고 나설까?','오늘날로 치면 어떤 기관인가?', misQ].filter(Boolean).map(q=>({q, onClick:()=>this.setState({council:{...s.council, draft:q}})})),
      ttsLabel: this.tts ? '음성 끄기' : '음성 켜기', ttsDot: this.tts ? '#7fd39a' : '#6b5a4c', toggleTts:()=>this.toggleTts(),
      councilOpen: !!s.council, councilTeam: cTeam?cTeam.name:'', councilOrg: cOrg?cOrg.name:'', councilLeft: s.council?fmtT(s.council.left):'', councilN: s.council?s.council.n:0, councilHints, closeCouncil:()=>this.closeCouncil(),
      canCouncil: !isRemote && ctrTeam>=0 && cUsed<cMax && !s.council, councilBtn:`숙의 청하기 (${Math.max(0,cMax-cUsed)}회 남음)`, askCouncil:()=>this.openCouncil(ctrTeam),
      clueList: clue.map(text=>({text})), showHints:s.showHints, toggleHints:()=>this.setState({showHints:!s.showHints}), hintBtn: s.showHints?'실마리 숨기기':'실마리 보기',
      quiz, quizScore: `${QS.slice(0,3).filter((x,i)=>s.quiz[i]===x.ans).length} / 3`,
      bgmLabel: this.bgm ? '배경음악 끄기' : '배경음악 켜기', bgmDot: this.bgm ? '#7fd39a' : '#6b5a4c', bgmOn: !!this.bgm, toggleBgm:()=>this.toggleBgm(),
      roundTimerText: fmtT(s.roundLeft), roundTimerBtn: s.roundOn ? '일시정지' : '재개', roundTimerColor: s.roundLeft<=30 ? '#ff9b85' : '#f3e2b3',
      toggleRoundTimer:()=>this.setState({ roundOn: s.roundLeft>0 ? !s.roundOn : false }), extendRound:()=>this.setState({ roundLeft:s.roundLeft+60, roundUp:false, roundOn:true }), roundUp:s.roundUp,
      kingLine: kings.length ? kings[kings.length-1].text : '어전회의를 시작한다.',
      roundDots: qu.map((x,i)=>({ bg: i<s.turnIdx ? '#D4AF37' : (i===s.turnIdx ? '#f3e2b3' : 'transparent'), sz: i===s.turnIdx ? '11px' : '8px' })),
      advanceNow:()=>this.advance(), 
      polishDraft:()=>this.updDraft(ti,{[dKey]: this.say(d[dKey]||'')}),
      polishSpeech:()=>this.updTeam(s.prepTeam,t=>({speech:this.say(t.speech)})),
      steps, askReset:()=>this.setState({confirmReset:true, pendingMode:null}), cancelReset:()=>this.setState({confirmReset:false, pendingMode:null}), doReset:()=>this.doReset(), confirmOpen:s.confirmReset,
      isStart:s.screen===0, isIntro:s.screen===1, isSelect:s.screen===2, isPrep:s.screen===3, isDebate:s.screen===4, isVerdict:s.screen===5, isResult:s.screen===6, isGroup,
      startSingle:()=>this.startMode('single'), startGroup:()=>this.startMode('group'), openPreview:()=>this.setState({preview:true}),
      inProgress: !!s.mode && s.maxStep>=1, resume:()=>this.go(s.maxStep),
      groupRule: isGroup ? '모둠 모드에서는 각 모둠이 자기 기구의 생존과 히든 미션으로 결과를 받는다.' : '',
      modeLabel: isGroup ? `모둠 모드 (${T.length}팀)` : '싱글 모드', goSelect:()=>this.go(2),
      selLocked, cards, pend, pendPortrait, hasPending:!!s.pending, confirmPick:()=>this.confirmPick(), cancelPick:()=>this.setState({pending:null}), openPendDetail:()=>this.setState({modalOrg:s.pending}),
      confirmLabel: isGroup ? `${at.name}: 이 기구의 대표로 참여하기` : '이 기구의 대표로 참여하기',
      teamRows, teamCount:T.length, teamMinus:()=>this.setTeamCount(T.length-1), teamPlus:()=>this.setTeamCount(T.length+1), activeTeamName:at.name,
      showToPrep: (isGroup && allAssigned && (!isRemote || T.length>=1)) || (!isGroup && selLocked), toPrepLabel: selLocked?'토론 준비로 돌아가기':'모든 팀 선택 완료 — 토론 준비 시작', goPrep:()=>this.goPrep(),
      prepTeams: T.map((t,i)=>({ label:`${t.name} · ${(this.org(t.org)||{}).name||''}`, onClick:()=>this.setState({prepTeam:i}), bg: i===s.prepTeam?'#8B0000':'#140c09', dfg:'#f3e2b3' })),
      po, poPortrait:res('off-'+po.id,`art/off-${po.id}.jpg`), prepTeamName:pt.name, canReselect: !isRemote && s.maxStep<4, reselect:()=>this.go(2), timerText:`${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`, timerColor: s.timeLeft<=60?'#ff9b85':'#f3e2b3',
      timerBtn: s.timerOn?'일시정지':'시작', toggleTimer:()=>this.setState(st=>({timerOn: st.timeLeft>0 ? !st.timerOn : false})),
      extendTimer:()=>this.setState(st=>({timeLeft:st.timeLeft+120, timeUp:false})), timeUp:s.timeUp,
      tabs: tabsDef.map(([k,label])=>({ label, onClick:()=>this.setState({prepTab:k}), ...tabBtn(s.prepTab===k) })),
      tabA:s.prepTab==='A', tabB:s.prepTab==='B', tabC:s.prepTab==='C', tabD:s.prepTab==='D',
      myInfo:info(po).slice(0,4), myArgs:po.args.map(text=>({text})), myCounters:po.counters.map(c=>({...c, byName:this.org(c.by).name})), myTags:po.tags.map(text=>({text})),
      compareRows, conceptQ:s.conceptQ, onConceptQ:e=>this.setState({conceptQ:e.target.value}), conceptList, noConcept:conceptList.length===0,
      prepLocked, questions, usedSuggest:pt.sugg,
      fillSuggest:()=>{ const sg=this.suggest(po); this.updTeam(s.prepTeam,()=>({ans:{...sg}, sugg:true})); },
      buildSpeech:()=>this.updTeam(s.prepTeam,t=>({speech:this.makeSpeech(t)})),
      speech:pt.speech, onSpeech:e=>{ const val=e.target.value; this.updTeam(s.prepTeam,()=>({speech:val})); },
      hasBlanks:blanks.length>0, blankNote, enterDebate:()=>this.enterDebate(), enterLabel: prepLocked?'토론장으로 돌아가기':'준비 완료 및 토론 입장',
      roundLabel:roundNames[s.round], turnLabel: cur ? `순서 ${s.turnIdx+1} / ${qu.length} · 남은 순서 ${qu.length-s.turnIdx-1}` : '이번 차례의 발언이 모두 끝났습니다',
      roundPills:[1,2,3].map(r=>({ label:['','진언','논박','결언'][r], bg: r===s.round?'#D4AF37':'transparent', fg: r===s.round?'#1A1A1A':'#f3e2b3' })),
      seats, seatsLeft:seats.slice(0,5), seatsRight:seats.slice(5), logView, logRef:this.logRef,
      debateCols: s.narrow?'minmax(0,1fr)':'180px minmax(0,1fr) 180px', sideDisplay: s.narrow?'none':'flex', chipDisplay: s.narrow?'flex':'none',
      logList, edict, showDetail:s.showDetail, toggleDetail:()=>this.setState({showDetail:!s.showDetail}), detailBtn: s.showDetail?'자세한 판정 근거 닫기':'자세한 판정 근거 보기',
      thinkingOn: !!s.thinking, thinkKing: !!(s.thinking && s.thinking.kind==='king'), thinkLabel: thinkOrg ? `${thinkOrg.title}${this.josa(thinkOrg.title,'이','가')} 아뢸 말을 가다듬고 있습니다` : '연산군이 좌중을 둘러봅니다', thinkHanja: thinkOrg ? thinkOrg.hanja : '王',
      autoPauseLabel: s.autoPaused ? '자동 진행 계속' : '잠시 멈춤', toggleAutoPause:()=>this.setState({autoPaused:!s.autoPaused}),
      actAuto: busy || (!!cur && cur.kind==='auto'), nextName: s.thinking ? (thinkOrg?thinkOrg.title:'연산군') : (typingE ? (typingE.kind==='king'?'연산군':this.org(typingE.org).title) : (cur && cur.kind==='auto' ? (cur.entries[0].kind==='king'?'연산군':curOrg.title) : '')),
      autoStatus: typingE ? '아뢰는 중' : (s.thinking ? '발언 준비 중' : '다음 순서'),
      actP1: !isRemote && !busy && !!cur && cur.kind==='p1', actP2: !isRemote && !busy && !!cur && cur.kind==='p2act', actP2a: !isRemote && !busy && !!cur && (cur.kind==='p2a' || cur.kind==='p2b'), actRoundEnd: !cur && !busy,
      p2aTitle: cur && cur.kind==='p2b' ? `${(this.org(cur.by)||{}).name}의 재반론에 다시 답하기` : `${(this.org(cur&&cur.by)||{}).name}의 논박에 답하기`,
      p2aVal: cur && cur.kind==='p2b' ? (d.rr||'') : (d.resp||''), onP2a:e=>this.updDraft(ti, cur && cur.kind==='p2b' ? {rr:e.target.value} : {resp:e.target.value}),
      submitP2a:()=>this.submitResp(cur && cur.kind), p2aSkip: !!cur && cur.kind==='p2b', skipP2a:()=>{ this.updDraft(ti,{rr:''}); setTimeout(()=>this.submitResp('p2b'),0); },
      polishP2a:()=>{ const k=cur && cur.kind==='p2b'?'rr':'resp'; this.updDraft(ti,{[k]:this.joseon(d[k]||'')}); },
      polishAct:()=>this.updDraft(ti,{text:this.joseon(d.text||'')}),
      actTeamName: cur && cur.team!==undefined ? (isGroup ? `${T[cur.team].name} · ${curOrg.title}` : curOrg.title) : '', actOrgTitle: curOrg.title,
      actHint: s.round===1 ? '준비한 주장문을 불러와 다듬은 뒤 제출하세요.' : '한두 문장으로 최종 변론을 마무리하세요.',
      draftVal: d[dKey]||'', onDraft:e=>this.updDraft(ti,{[dKey]:e.target.value}),
      loadLabel: s.round===1?'준비한 주장문 불러오기':'최종 변론 예시 불러오기',
      onLoadDraft:()=>{ const t=T[ti]; this.updDraft(ti,{[dKey]: s.round===1 ? (t.speech||this.makeSpeech(t)) : curOrg.closing}); },
      submitP1:()=>this.submitP1(), p1Disabled: !(d[dKey]||'').trim(),
      attackText: (cur && cur.attack) || '', respVal:d.resp||'', onResp:e=>this.updDraft(ti,{resp:e.target.value}),
      typeOpts:['반박','옹호'].map(x=>({ label:x, onClick:()=>this.updDraft(ti,{type:x}), bg: d.type===x?'#8B0000':'#fbf4e2', fg: d.type===x?'#F5F2EB':'#8B0000' })),
      targetOpts:C.ORGS.filter(o=>o.id!==curOrg.id).map(o=>({ name:o.name, onClick:()=>this.updDraft(ti,{target:o.id}), bg: d.target===o.id?'#2E6B5E':'#fbf4e2', fg: d.target===o.id?'#F5F2EB':'#1A1A1A', bd: d.target===o.id?'#2E6B5E':'#8a6a3a' })),
      actTextVal:d.text||'', onActText:e=>this.updDraft(ti,{text:e.target.value}),
      actPlaceholder: d.type==='옹호' ? '예: 이 기구는 ○○ 기능을 맡아 나라에 꼭 필요하다' : '예: 이 기구는 ○○가 대신할 수 있다. 왜냐하면 …',
      submitP2:()=>this.submitP2(), p2Disabled: !d.target,
      roundEndMsg: s.round<3 ? `${roundNames[s.round]}이 끝났다. 다음 차례로 넘어가라.` : '세 차례의 토론이 모두 끝났다. 연산군의 판정을 들을 차례다.',
      nextRoundLabel: s.round<3 ? `${['','','둘째 논박','셋째 결언'][s.round+1]} 시작` : '연산군의 판정 듣기', nextRound:()=>this.nextRound(),
      ab:{name:abNames, hanja:AB[0].o.hanja}, abList:AB.map(r=>({name:r.o.name, hanja:r.o.hanja})), abCount:AB.length, vReason, vSummary, vOverlap, vImpact, scaleRows, scoreDetail, showScale:s.showScale,
      scaleBtn: s.showScale?'권점부 닫기':'권점부 보기', toggleScale:()=>this.setState(st=>({showScale:!st.showScale})), goResult:()=>this.go(6),
      teamResults, rBanner: win?'살아남고 히든 미션까지 이루었습니다':(surv?'살아남았으나 히든 미션을 이루지 못했습니다':'우리 기구가 혁파되었습니다'), rWord: grade, rImgFilter: win?'none':'grayscale(1) brightness(.75)', rAccent: win?'#D4AF37':'#d8d4cc', rBg: win?'radial-gradient(ellipse at 50% 30%,rgba(190,40,20,.55),transparent 70%),linear-gradient(#4a0c08,#1a0806)':'radial-gradient(ellipse at 50% 30%,rgba(120,120,120,.35),transparent 70%),linear-gradient(#2a2826,#0e0d0c)',
      rLine: ro.title+' · 히든 미션 「'+this.missionText(rt.mission)+'」 '+(mOk?'달성':'미달성')+' · 혁파된 기구: '+abNames, gradeRule: '승리 = 우리 기구 생존 + 히든 미션 달성 · 둘 중 하나라도 이루지 못하면 패배',
      rScore:rsc.keep, rGood:fb.good, rTips:fb.bad, rMis:rsc.mis.map(m=>({text:`‘${m.kw}’은(는) ${m.owner}의 고유 기능·직함이다. ${ro.name}의 기능으로 주장하면 혼동이 된다.`})), hasMis:rsc.mis.length>0,
      rInterp, hasInterp:rInterp.length>0, rUsedSuggest:rt.sugg, ro, rConcepts,
      reflection:s.reflection, onReflection:e=>this.setState({reflection:e.target.value}),
      retry:()=>{ this.gid++; clearTimeout(this.tm); this.tm=null; const teams=T.map(t=>({...this.newTeam(t.name), org:t.org, cid:t.cid}));
        this.setState(this.fresh({ narrow:s.narrow, mode:s.mode, teams, screen:3, maxStep:3, timerOn:true, timeLeft:this.prepSecs() })); window.scrollTo(0,0); },
      otherGame:()=>{ this.stopHost(); this.gid++; clearTimeout(this.tm); this.tm=null; this.setState(this.fresh({ narrow:s.narrow })); window.scrollTo(0,0); },
      previewOpen:s.preview, closePreview:()=>this.setState({preview:false}), stop:e=>e.stopPropagation(),
      previewTabs:[['org','정치기구 10'],['concept','개념 사전 11']].map(([k,label])=>({ label, onClick:()=>this.setState({previewTab:k}), ...tabBtn(s.previewTab===k) })),
      previewOrgTab:s.previewTab==='org', previewConceptTab:s.previewTab==='concept',
      modalOpen:!!s.modalOrg, closeOrg:()=>this.setState({modalOrg:null}), mo:this.org(s.modalOrg)||C.ORGS[0], moPortrait:res('off-'+(this.org(s.modalOrg)||C.ORGS[0]).id,`art/off-${(this.org(s.modalOrg)||C.ORGS[0]).id}.jpg`),
      moInfo:(()=>{ const mo=this.org(s.modalOrg)||C.ORGS[0]; return [...info(mo).slice(0,4), {label:'오늘날로 치면', text:`${mo.modern.like} — ${mo.modern.same}`}]; })(),
      goalQuiz, goalScore:`${s.quiz[3]===QS[3].ans?1:0} / 1`, essays
    };
  }

  render() {
    const R = { ...this.props, ...this.renderVals() };
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <header style={{ background: "linear-gradient(#1c110c,#0e0806)", borderBottom: "1px solid rgba(212,175,55,.5)" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "10px 16px", display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <div style={{ flex: "none", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", background: "#7a0c0c", border: "1px solid #D4AF37", color: "#f3e2b3", fontFamily: "'Song Myung','Gungsuh','궁서',serif", fontSize: "20px", boxShadow: "inset 0 0 0 2px #7a0c0c,inset 0 0 0 3px rgba(212,175,55,.5)" }}>王</div>
            <div style={{ flex: "none", whiteSpace: "nowrap", fontFamily: "'Song Myung','Gungsuh','궁서',serif", fontSize: "21px", color: "#D4AF37", letterSpacing: ".06em" }}>조선 어전회의</div>
            <div style={{ minWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "13px", color: "#cdbd98" }}>생존의 칼날 위에 선 정치기구</div>
            <div style={{ flex: "1" }}></div>
            <button onClick={R.toggleBgm} style={{ flex: "none", whiteSpace: "nowrap", background: "transparent", color: "#f3e2b3", border: "1px solid rgba(212,175,55,.6)", padding: "8px 14px", borderRadius: "2px", fontSize: "14px", cursor: "pointer", minHeight: "40px", display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: `${S(R.bgmDot)}` }}></span>{I(R.bgmLabel)}</button>
            <button onClick={R.toggleTts} style={{ flex: "none", whiteSpace: "nowrap", background: "transparent", color: "#f3e2b3", border: "1px solid rgba(212,175,55,.6)", padding: "8px 14px", borderRadius: "2px", fontSize: "14px", cursor: "pointer", minHeight: "40px", display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: `${S(R.ttsDot)}` }}></span>{I(R.ttsLabel)}</button>
            <button onClick={R.askReset} style={{ flex: "none", whiteSpace: "nowrap", background: "transparent", color: "#f3e2b3", border: "1px solid rgba(212,175,55,.6)", padding: "8px 14px", borderRadius: "2px", fontSize: "14px", cursor: "pointer", minHeight: "40px" }}>새 게임</button>
          </div>
          <div style={{ height: "8px", background: "repeating-linear-gradient(90deg,#2E6B5E 0 12px,#D4AF37 12px 15px,#8B0000 15px 27px,#F5F2EB 27px 30px,#1f4a41 30px 36px,#F5F2EB 36px 39px)", opacity: ".9" }}></div>
          <nav style={{ maxWidth: "1200px", margin: "0 auto", padding: "8px 16px", display: "flex", gap: "6px", overflowX: "auto" }}>
            {L(R.steps).map((st, $i) => (
              <Fragment key={$i}>
                <button onClick={st?.go} disabled={st?.disabled} style={{ flex: "none", display: "flex", alignItems: "center", gap: "6px", padding: "6px 12px", borderRadius: "2px", border: `1px solid ${S(st?.bd)}`, background: `${S(st?.bg)}`, color: `${S(st?.fg)}`, fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap", minHeight: "34px" }}><span style={{ fontFamily: "'Song Myung',serif" }}>{I(st?.num)}</span><span>{I(st?.label)}</span></button>
              </Fragment>
            ))}
          </nav>
        </header>
        <main style={{ flex: "1", width: "100%", maxWidth: "1200px", margin: "0 auto", padding: "22px 16px 56px" }}>
          {R.isStart ? (
            <>
              <section style={{ display: "grid", gap: "22px", animation: "fadeUp .5s ease-out" }}>
                <div style={{ position: "relative", height: "clamp(460px,66vh,640px)", overflow: "hidden", border: "1px solid rgba(212,175,55,.55)", boxShadow: "0 0 0 4px #0e0806,0 0 0 5px rgba(212,175,55,.3),0 20px 50px rgba(0,0,0,.6)", background: "linear-gradient(180deg,#2a1610 0%,#3b1f15 45%,#1a0f0b 100%)" }}>
                  <img src={asset("art/bg-geunjeongjeon.jpg")} alt="근정전 어전" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%" }} />
                  {" "}
                  <div style={{ position: "absolute", inset: "0", background: "radial-gradient(ellipse 60% 55% at 50% 42%,rgba(14,8,6,.25),rgba(14,8,6,.72) 75%),linear-gradient(0deg,rgba(14,8,6,.9),transparent 40%)" }}></div>
                  {" "}
                  <div style={{ position: "absolute", left: "0", right: "0", top: "20%", textAlign: "center", padding: "0 8%" }}>
                    <div style={{ fontFamily: "'Song Myung','Gungsuh','궁서',serif", color: "#D4AF37", fontSize: "clamp(16px,2.4vw,22px)", letterSpacing: ".3em", textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>朝鮮 御前會議</div>
                    {" "}
                    <h1 style={{ margin: "8px 0 0", fontFamily: "'Song Myung','Gungsuh','궁서',serif", fontWeight: "400", color: "#f8ecc8", fontSize: "clamp(34px,6.6vw,74px)", lineHeight: "1.15", textWrap: "balance", textShadow: "0 3px 14px rgba(0,0,0,.85)" }}>조선 어전회의</h1>
                    {" "}
                    <div style={{ margin: "14px auto 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "14px", color: "#f3e2b3", fontFamily: "'Song Myung','Gungsuh','궁서',serif", fontSize: "clamp(19px,3vw,30px)", letterSpacing: ".06em", textShadow: "0 2px 8px rgba(0,0,0,.85)" }}>
                      <span style={{ width: "clamp(24px,6vw,70px)", height: "1px", background: "#D4AF37" }}></span>
                      생존의 칼날 위에 선 정치기구
                      <span style={{ width: "clamp(24px,6vw,70px)", height: "1px", background: "#D4AF37" }}></span>
                    </div>
                  </div>
                  {" "}
                  <div style={{ position: "absolute", left: "0", right: "0", bottom: "22px", display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap", padding: "0 16px" }}>
                    <button onClick={R.startSingle} style={{ background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", border: "1px solid #D4AF37", boxShadow: "inset 0 0 0 2px #650606,inset 0 0 0 3px rgba(212,175,55,.45),0 6px 16px rgba(0,0,0,.5)", padding: "13px 28px", fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "19px", letterSpacing: ".08em", cursor: "pointer", minHeight: "50px", borderRadius: "2px" }}>싱글 모드</button>
                    <button onClick={R.startRemote} style={{ background: "linear-gradient(#2a1a12,#140c09)", color: "#f3e2b3", border: "1px solid #D4AF37", boxShadow: "inset 0 0 0 2px #140c09,inset 0 0 0 3px rgba(212,175,55,.4),0 6px 16px rgba(0,0,0,.5)", padding: "13px 28px", fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "19px", letterSpacing: ".08em", cursor: "pointer", minHeight: "50px", borderRadius: "2px" }}>모둠 모드 (참여 코드)</button>
                    <button onClick={R.openPreview} style={{ background: "rgba(20,12,9,.75)", color: "#f3e2b3", border: "1px solid rgba(212,175,55,.6)", padding: "13px 20px", fontSize: "16px", cursor: "pointer", minHeight: "50px", borderRadius: "2px" }}>정치기구·개념 미리보기</button>
                    {R.inProgress ? (
                      <>
                        <button onClick={R.resume} style={{ background: "rgba(20,12,9,.75)", color: "#f3e2b3", border: "1px dashed rgba(212,175,55,.7)", padding: "13px 20px", fontSize: "16px", cursor: "pointer", minHeight: "50px", borderRadius: "2px" }}>진행 중인 게임으로</button>
                      </>
                    ) : null}
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "16px" }}>
                  <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.55)", outlineOffset: "-7px", boxShadow: "inset 0 0 40px rgba(120,80,30,.18),0 10px 30px rgba(0,0,0,.45)", padding: "24px" }}>
                    <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", color: "#8B0000", fontSize: "22px", marginBottom: "10px" }}>게임 소개</div>
                    {" "}
                    <p style={{ margin: "0", lineHeight: "1.85", fontSize: "16px", textWrap: "pretty" }}>
                      왕이 재정난을 이유로 조정의 정치기구 세 곳을 혁파하겠다고 선언했다. 너는 한 기구의 대표가 되어 그 기구가 왜 필요한지 역사적 사실을 근거로 설득하고, 다른 기구 대표들과 세 차례에 걸쳐 토론한다. 왕은 공개된 규칙(권점부)에 따라 폐지할 기구를 정한다.
                    </p>
                  </div>
                  <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.55)", outlineOffset: "-7px", boxShadow: "inset 0 0 40px rgba(120,80,30,.18),0 10px 30px rgba(0,0,0,.45)", padding: "24px" }}>
                    <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", color: "#8B0000", fontSize: "22px", marginBottom: "10px" }}>학습목표</div>
                    {" "}
                    <ol style={{ margin: "0", paddingLeft: "20px", lineHeight: "1.85", fontSize: "16px", display: "grid", gap: "4px" }}>
                      <li>조선 주요 정치기구의 기능과 특징을 이해한다.</li>
                      <li>정치 제도는 시대적 맥락과 정치 상황에 따라 형성·변화함을 이해한다.</li>
                      <li>역사적 사실을 근거로 주장을 구성하고 다른 주장과 비교·평가한다.</li>
                    </ol>
                  </div>
                </div>
                <div style={{ border: "1px solid rgba(212,175,55,.45)", background: "rgba(20,12,9,.7)", color: "#efe3c6", padding: "14px 18px", fontSize: "15px", lineHeight: "1.75" }}>※ 이 상황은 정치기구의 기능을 탐구하기 위한 가상 설정이며 역사적 사실이 아니다. 게임 속 연산군은 실제 연산군의 성격이나 폭정을 그대로 묘사하지 않으며, 제시된 논거를 공개된 기준으로 판정하는 심판 역할만 한다.</div>
              </section>
            </>
          ) : null}
          {R.isIntro ? (
            <>
              <section style={{ display: "grid", gap: "22px" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "14px", padding: "8px 28px", background: "linear-gradient(#2a1a12,#120b08)", border: "1px solid #D4AF37", boxShadow: "0 0 0 3px #120b08,0 0 0 4px rgba(212,175,55,.55),0 6px 18px rgba(0,0,0,.5)", color: "#f3e2b3", fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "24px", letterSpacing: ".14em", whiteSpace: "nowrap" }}>
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                    가상 상황
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: "22px", alignItems: "stretch" }}>
                  <div style={{ position: "relative", minHeight: "380px", overflow: "hidden", border: "1px solid rgba(212,175,55,.55)", boxShadow: "0 0 0 4px #0e0806,0 0 0 5px rgba(212,175,55,.3)", background: "#2a0806" }}>
                    <div style={{ position: "absolute", inset: "0", background: `url("${asset('art/yeonsangun.jpg')}") center/cover`, filter: "blur(14px) brightness(.5)", transform: "scale(1.15)" }}></div>
                    {" "}
                    <img src={asset("art/yeonsangun.jpg")} alt="어좌에 앉은 연산군" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%" }} />
                    {" "}
                    <div style={{ position: "absolute", inset: "0", background: "linear-gradient(0deg,rgba(14,8,6,.85),transparent 40%)" }}></div>
                  </div>
                  <div style={{ display: "grid", alignContent: "start" }}>
                    <div style={{ height: "18px", borderRadius: "9px", background: "linear-gradient(180deg,#7a4a24,#3d2210)", boxShadow: "0 2px 4px rgba(0,0,0,.5)" }}></div>
                    <div style={{ margin: "0 12px", padding: "26px clamp(18px,4vw,38px)", background: "linear-gradient(90deg,#e8dbbd,#f8f0dc 14%,#f8f0dc 86%,#e8dbbd)", color: "#1A1A1A", animation: "unroll 1.1s ease-out both" }}>
                      <div style={{ textAlign: "center", fontFamily: "'Song Myung','Gungsuh',serif", color: "#8B0000", fontSize: "30px", letterSpacing: ".2em" }}>御命<span style={{ fontSize: "20px", letterSpacing: "0" }}>(어명)</span></div>
                      {" "}
                      <div style={{ marginBottom: "12px" }}></div>
                      {" "}
                      <p style={{ margin: "0", fontSize: "18px", lineHeight: "2.05", textWrap: "pretty" }}>
                        “나라의 재정이 어려우니 조정의 정치기구 중 하나를 폐지하겠다. 각 기구의 대표는 자신이 맡은 기구가 왜 필요한지 설명하고, 나라의 운영에 어떤 역할을 하는지 설득하라. 모든 의견을 듣고 가장 폐지해도 문제가 적다고 판단되는 기구 하나를 선택하겠다.”
                      </p>
                      {" "}
                      <div style={{ textAlign: "right", marginTop: "12px", fontFamily: "'Song Myung','Gungsuh',serif", color: "#8B0000", fontSize: "19px" }}>— 연산군</div>
                    </div>
                    <div style={{ height: "18px", borderRadius: "9px", background: "linear-gradient(180deg,#7a4a24,#3d2210)", boxShadow: "0 2px 4px rgba(0,0,0,.5)" }}></div>
                  </div>
                </div>
                <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.55)", outlineOffset: "-7px", boxShadow: "inset 0 0 40px rgba(120,80,30,.18),0 10px 30px rgba(0,0,0,.45)", padding: "24px", display: "grid", gap: "10px" }}>
                  <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", color: "#8B0000", fontSize: "22px" }}>과제와 승패 규칙</div>
                  <ul style={{ margin: "0", paddingLeft: "20px", lineHeight: "1.85", fontSize: "16px", display: "grid", gap: "4px" }}>
                    <li>열 기구 중 하나의 대표가 되어 그 기구의 존속 필요성을 근거를 들어 주장한다.</li>
                    <li>토론은 세 차례로 열린다: 진언(입론) → 논박(반박·재반론) → 결언(최종 변론). 차례마다 제한 시간이 있다.</li>
                    <li>
                      <b>연산군은 열 기구 가운데 세 곳을 혁파한다.</b>
                      {" 토론이 시작되면 각 기구에 비밀 어명("}
                      <b>히든 미션</b>
                      {")이 하나씩 내려진다. "}
                      <b>내 기구가 살아남고 히든 미션까지 이루어야 승리</b>
                      {", 하나라도 못 이루면 패배다. "}{I(R.groupRule)}
                    </li>
                    <li>판정은 ‘권점부(圈點簿)’로 한다. 조선에서 인재를 고를 때 이름 아래 둥근 점(권점)을 찍어 헤아렸듯, 기구마다 토론에서 한 말을 보고 존속 권점(○)과 혁파 권점(●)을 찍는다. 열 기구 모두 같은 기준이며 무작위 요소는 없다.</li>
                  </ul>
                  <div style={{ fontSize: "14px", color: "#4a3a28" }}>{"현재 모드: "}<b>{I(R.modeLabel)}</b>{" · ※ 이 상황은 정치기구의 기능을 탐구하기 위한 가상 설정이며 역사적 사실이 아니다."}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <button onClick={R.goSelect} style={{ background: "linear-gradient(#2a1a12,#140c09)", color: "#f3e2b3", border: "1px solid #D4AF37", boxShadow: "inset 0 0 0 2px #140c09,inset 0 0 0 3px rgba(212,175,55,.4),0 6px 16px rgba(0,0,0,.5)", padding: "13px 34px", fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "19px", letterSpacing: ".1em", cursor: "pointer", minHeight: "50px", borderRadius: "2px" }}>다음으로 — 기구 선택</button>
                </div>
              </section>
            </>
          ) : null}
          {R.isSelect ? (
            <>
              <section style={{ display: "grid", gap: "18px" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "14px", padding: "8px 28px", background: "linear-gradient(#2a1a12,#120b08)", border: "1px solid #D4AF37", boxShadow: "0 0 0 3px #120b08,0 0 0 4px rgba(212,175,55,.55),0 6px 18px rgba(0,0,0,.5)", color: "#f3e2b3", fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "24px", letterSpacing: ".14em", whiteSpace: "nowrap" }}>
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                    정치기구 선택
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                  </div>
                </div>
                {R.selLocked ? (
                  <>
                    <div style={{ border: "1px solid #c9a94a", background: "rgba(80,60,10,.35)", color: "#f3e2b3", padding: "10px 14px", fontSize: "15px" }}>토론이 시작되어 기구 선택은 보기 전용입니다. 바꾸려면 결과 화면의 [다른 기구·모드 선택하기] 또는 [새 게임]을 이용하세요.</div>
                  </>
                ) : null}
                {R.isRemote ? (
                  <>
                    <div style={{ border: "1px solid #D4AF37", background: "linear-gradient(#22150f,#120b08)", boxShadow: "0 0 0 4px #0e0806,0 0 0 5px rgba(212,175,55,.3)", padding: "clamp(16px,3vw,28px)", display: "grid", gap: "14px", color: "#efe3c6" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "18px", alignItems: "center" }}>
                        <div style={{ display: "grid", gap: "6px", justifyItems: "center", textAlign: "center" }}>
                          <div style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#D4AF37" }}>참여 코드</div>
                          <div style={{ fontFamily: "'Song Myung',serif", fontSize: "clamp(48px,9vw,84px)", letterSpacing: ".12em", color: "#f8ecc8", lineHeight: "1", fontVariantNumeric: "tabular-nums" }}>{I(R.hostCode)}</div>
                          {R.netReady ? (
                            <>
                              <div style={{ fontSize: "13px", color: "#7fd39a" }}>● 참가 대기 중</div>
                            </>
                          ) : null}
                          {R.netErr ? (
                            <>
                              <div style={{ fontSize: "13px", color: "#ff9b85" }}>{I(R.netErr)}</div>
                            </>
                          ) : null}
                        </div>
                        <div style={{ display: "grid", gap: "8px", fontSize: "15px", lineHeight: "1.7" }}>
                          <div>
                            <b style={{ color: "#D4AF37" }}>학생 참가 방법</b>
                            <br />
                            ① 각 모둠 기기에서 참가 화면을 연다 → ② 참여 코드와 모둠 이름을 입력한다 → ③ 맡을 기구를 고른다.
                          </div>
                          {R.hasJoinUrl ? (
                            <>
                              <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                                <div role="img" aria-label="참가 QR 코드" style={{ flex: "none", width: "120px", height: "120px", background: `#fff url(${S(R.qrSrc)}) center/112px no-repeat` }}></div>
                                <div style={{ fontSize: "13px", color: "#cdbd98", wordBreak: "break-all", minWidth: "0", flex: "1" }}>
                                  QR을 찍으면 코드가 자동 입력됩니다.
                                  <br />
                                  <a href={R.remoteUrl} target="_blank">{I(R.remoteUrl)}</a>
                                </div>
                              </div>
                            </>
                          ) : null}
                          {R.noJoinUrl ? (
                            <>
                              <div style={{ fontSize: "13px", color: "#f3c9a0", lineHeight: "1.7", background: "rgba(139,0,0,.25)", border: "1px solid rgba(212,175,55,.4)", padding: "8px 10px" }}>
                                {"참가 화면이 아직 공개 주소에 올라가 있지 않습니다. 배포용 참가 화면 파일을 공개 웹 주소(예: Netlify Drop, GitHub Pages, 학교 홈페이지)에 올린 뒤, 그 주소를 오른쪽 위 Tweaks의 "}
                                <b>joinUrl</b>
                                에 넣으면 이곳에 주소와 QR 코드가 나타납니다.
                              </div>
                            </>
                          ) : null}
                        </div>
                      </div>
                      <div style={{ fontFamily: "'Song Myung',serif", fontSize: "17px", color: "#D4AF37" }}>참가한 모둠 ({I(R.joinedCount)}/10)</div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,210px),1fr))", gap: "8px" }}>
                        {L(R.lobbyTeams).map((t, $i) => (
                          <Fragment key={$i}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 12px", background: "#f4ead3", color: "#1A1A1A", border: "1px solid #8a6a3a" }}>
                              <span style={{ width: "9px", height: "9px", borderRadius: "50%", background: `${S(t?.dot)}`, flex: "none" }}></span>
                              <b style={{ fontFamily: "'Song Myung',serif" }}>{I(t?.name)}</b>
                              <span style={{ fontSize: "13px", color: "#4a3a28" }}>{I(t?.org)}</span>
                            </div>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  </>
                ) : null}
                {R.localGroup ? (
                  <>
                    <div style={{ border: "1px solid rgba(212,175,55,.45)", background: "rgba(20,12,9,.75)", padding: "16px", display: "grid", gap: "12px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", color: "#efe3c6" }}>
                        <b style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#D4AF37" }}>팀 구성</b>
                        <button onClick={R.teamMinus} disabled={R.selLocked} style={{ width: "40px", height: "40px", border: "1px solid #D4AF37", background: "#140c09", color: "#f3e2b3", fontSize: "18px", cursor: "pointer" }}>−</button>
                        <span style={{ minWidth: "48px", textAlign: "center", fontSize: "18px", fontWeight: "700" }}>{I(R.teamCount)}팀</span>
                        <button onClick={R.teamPlus} disabled={R.selLocked} style={{ width: "40px", height: "40px", border: "1px solid #D4AF37", background: "#140c09", color: "#f3e2b3", fontSize: "18px", cursor: "pointer" }}>+</button>
                        <span style={{ fontSize: "13px", color: "#cdbd98" }}>2~10팀 · 같은 기구는 중복 선택할 수 없습니다.</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,250px),1fr))", gap: "8px" }}>
                        {L(R.teamRows).map((t, $i) => (
                          <Fragment key={$i}>
                            <div style={{ display: "grid", gap: "6px", padding: "10px", border: `1px solid ${S(t?.bd)}`, background: "#f4ead3", color: "#1A1A1A" }}>
                              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                                <span style={{ fontSize: "13px", flex: "none" }}>{I(t?.num)}팀</span>
                                <input value={t?.name ?? ''} onChange={t?.onName} disabled={t?.lock} style={{ flex: "1", minWidth: "0", padding: "8px", border: "1px solid #8a6a3a", fontSize: "15px" }} />
                              </div>
                              <div style={{ display: "flex", gap: "6px", alignItems: "center", justifyContent: "space-between" }}>
                                <span style={{ fontSize: "13px" }}>{I(t?.status)}</span>
                                <button onClick={t?.onActivate} disabled={t?.lock} style={{ padding: "6px 10px", border: "1px solid #8B0000", background: `${S(t?.bg)}`, color: `${S(t?.fg)}`, fontSize: "13px", cursor: "pointer", minHeight: "36px" }}>{I(t?.btnLabel)}</button>
                              </div>
                            </div>
                          </Fragment>
                        ))}
                      </div>
                      <div style={{ fontFamily: "'Song Myung',serif", fontSize: "22px", color: "#f3e2b3" }}>{"지금 선택하는 팀: "}<span style={{ color: "#D4AF37" }}>{I(R.activeTeamName)}</span></div>
                    </div>
                  </>
                ) : null}
                <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.55)", outlineOffset: "-8px", boxShadow: "inset 0 0 50px rgba(120,80,30,.2),0 14px 36px rgba(0,0,0,.5)", padding: "clamp(16px,3vw,28px)", display: "grid", gap: "14px" }}>
                  <div style={{ textAlign: "center", fontSize: "15px", color: "#4a3a28" }}>토론에 참여할 정치기구를 선택하세요. 확정 전에는 바꿀 수 있습니다.</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,180px),1fr))", gap: "12px" }}>
                    {L(R.cards).map((c, $i) => (
                      <Fragment key={$i}>
                        <button onClick={c?.onClick} disabled={c?.disabled} style={{ position: "relative", textAlign: "center", display: "grid", justifyItems: "center", gap: "8px", padding: "16px 12px 14px", border: `1px solid ${S(c?.bd)}`, background: `${S(c?.bg)}`, boxShadow: `${S(c?.sh)}`, opacity: `${S(c?.op)}`, cursor: "pointer", color: "#1A1A1A", outline: "1px solid rgba(138,106,58,.35)", outlineOffset: "-5px", transition: "transform .15s,box-shadow .15s" }} className="dc-hover-1">
                          <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "22px", color: "#1A1A1A" }}>{I(c?.name)}</div>
                          <div style={{ fontSize: "12px", color: "#5a4a36" }}>({I(c?.cat)})</div>
                          <div style={{ position: "relative", width: "100%", aspectRatio: "1/1", maxWidth: "150px", border: "1px solid #8a6a3a", outline: "1px solid rgba(212,175,55,.6)", outlineOffset: "2px", background: `#3a2a1c url(${S(c?.portrait)}) 50% 15%/cover no-repeat` }}>
                            <span style={{ position: "absolute", right: "-6px", bottom: "-6px", width: "30px", height: "30px", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 35% 30%,#a8201a,#6d0a06)", color: "#f8ecc8", fontFamily: "'Song Myung',serif", fontSize: "17px", boxShadow: "inset 0 0 0 2px rgba(212,175,55,.75)" }}>{I(c?.hanja)}</span>
                          </div>
                          <div style={{ fontSize: "13px", lineHeight: "1.55", color: "#2e2a24", textWrap: "pretty" }}>{I(c?.one)}</div>
                          {c?.hasTag ? (
                            <>
                              <div style={{ fontSize: "12px", fontWeight: "700", color: "#f8ecc8", background: "#8B0000", padding: "2px 8px" }}>{I(c?.tag)}</div>
                            </>
                          ) : null}
                        </button>
                      </Fragment>
                    ))}
                  </div>
                </div>
                {R.hasPending ? (
                  <>
                    <div style={{ background: "linear-gradient(160deg,#f8f0dc,#ecdfc2)", color: "#1A1A1A", border: "1px solid #8B0000", outline: "1px solid rgba(139,0,0,.4)", outlineOffset: "-7px", boxShadow: "0 14px 36px rgba(0,0,0,.5)", padding: "22px", display: "grid", gap: "10px", animation: "fadeUp .25s ease-out" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
                        <div role="img" aria-label={R.pend?.name} style={{ width: "72px", height: "72px", flex: "none", background: `#3a2a1c url(${S(R.pendPortrait)}) 50% 15%/cover no-repeat`, border: "2px solid #D4AF37" }}></div>
                        <div>
                          <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "26px", color: "#8B0000" }}>{I(R.pend?.name)}</div>
                          <div style={{ fontSize: "14px" }}>{I(R.pend?.cat)}{" · 대표 직함: "}{I(R.pend?.title)}</div>
                        </div>
                      </div>
                      <p style={{ margin: "0", lineHeight: "1.8", fontSize: "15px" }}><b>상세 기능</b>{" — "}{I(R.pend?.detail)}</p>
                      <p style={{ margin: "0", lineHeight: "1.8", fontSize: "15px" }}><b>제도적 위상</b>{" — "}{I(R.pend?.status)}</p>
                      <p style={{ margin: "0", lineHeight: "1.8", fontSize: "15px" }}><b>다른 기구와의 관계</b>{" — "}{I(R.pend?.relation)}</p>
                      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        <button onClick={R.confirmPick} disabled={R.selLocked} style={{ background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", border: "1px solid #D4AF37", boxShadow: "inset 0 0 0 2px #650606,inset 0 0 0 3px rgba(212,175,55,.45)", padding: "12px 22px", fontFamily: "'Song Myung',serif", fontSize: "18px", cursor: "pointer", minHeight: "48px", borderRadius: "2px" }}>{I(R.confirmLabel)}</button>
                        <button onClick={R.cancelPick} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "10px 16px", fontSize: "15px", cursor: "pointer", minHeight: "48px", borderRadius: "2px" }}>다른 기구 고르기</button>
                        <button onClick={R.openPendDetail} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "10px 16px", fontSize: "15px", cursor: "pointer", minHeight: "48px", borderRadius: "2px" }}>자세히 보기</button>
                      </div>
                    </div>
                  </>
                ) : null}
                {R.showToPrep ? (
                  <>
                    <div style={{ textAlign: "center" }}>
                      <button onClick={R.goPrep} style={{ background: "linear-gradient(#2a1a12,#140c09)", color: "#f3e2b3", border: "1px solid #D4AF37", boxShadow: "inset 0 0 0 2px #140c09,inset 0 0 0 3px rgba(212,175,55,.4)", padding: "13px 30px", fontFamily: "'Song Myung',serif", fontSize: "19px", cursor: "pointer", minHeight: "50px", borderRadius: "2px" }}>{I(R.toPrepLabel)}</button>
                    </div>
                  </>
                ) : null}
              </section>
            </>
          ) : null}
          {R.isPrep ? (
            <>
              <section style={{ display: "grid", gap: "16px" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "14px", padding: "8px 28px", background: "linear-gradient(#2a1a12,#120b08)", border: "1px solid #D4AF37", boxShadow: "0 0 0 3px #120b08,0 0 0 4px rgba(212,175,55,.55),0 6px 18px rgba(0,0,0,.5)", color: "#f3e2b3", fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "24px", letterSpacing: ".14em", whiteSpace: "nowrap" }}>
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                    토론 준비
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                  </div>
                </div>
                {R.isGroup ? (
                  <>
                    <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "2px" }}>
                      {L(R.prepTeams).map((t, $i) => (
                        <Fragment key={$i}>
                          <button onClick={t?.onClick} style={{ flex: "none", padding: "8px 14px", border: "1px solid #D4AF37", background: `${S(t?.bg)}`, color: `${S(t?.dfg)}`, fontSize: "14px", cursor: "pointer", minHeight: "40px" }}>{I(t?.label)}</button>
                        </Fragment>
                      ))}
                    </div>
                  </>
                ) : null}
                <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.55)", outlineOffset: "-8px", boxShadow: "inset 0 0 50px rgba(120,80,30,.2),0 14px 36px rgba(0,0,0,.5)", display: "grid" }}>
                  <div style={{ padding: "clamp(16px,3vw,26px) clamp(16px,3vw,26px) 0", display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
                    <div role="img" aria-label={R.po?.name} style={{ width: "84px", height: "84px", flex: "none", background: `#3a2a1c url(${S(R.poPortrait)}) 50% 15%/cover no-repeat`, border: "2px solid #D4AF37" }}></div>
                    <div style={{ flex: "1", minWidth: "180px" }}>
                      <div style={{ fontSize: "13px", color: "#5a4a36", display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                        {I(R.prepTeamName)}{" · 선택한 정치기구"}
                        {R.canReselect ? (
                          <>
                            <button onClick={R.reselect} style={{ padding: "3px 10px", border: "1px solid #8a6a3a", background: "#fbf4e2", color: "#1A1A1A", fontSize: "12px", cursor: "pointer" }}>기구 다시 고르기</button>
                          </>
                        ) : null}
                      </div>
                      {" "}
                      <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "28px", color: "#1A1A1A" }}>{I(R.po?.name)}{" "}<span style={{ fontSize: "16px", color: "#5a4a36" }}>({I(R.po?.cat)})</span></div>
                      {" "}
                      <div style={{ fontSize: "14px", color: "#8B0000" }}>{"대표 직함: "}{I(R.po?.title)}</div>
                    </div>
                  </div>
                  <div style={{ padding: "14px clamp(16px,3vw,26px) 0", display: "flex", gap: "4px", borderBottom: "1px solid #8a6a3a", overflowX: "auto" }}>
                    {L(R.tabs).map((tb, $i) => (
                      <Fragment key={$i}>
                        <button onClick={tb?.onClick} style={{ flex: "none", padding: "10px 16px", border: `1px solid ${S(tb?.bd)}`, borderBottom: "none", background: `${S(tb?.bg)}`, color: `${S(tb?.fg)}`, fontFamily: "'Song Myung',serif", fontSize: "16px", cursor: "pointer", minHeight: "44px", whiteSpace: "nowrap" }}>{I(tb?.label)}</button>
                      </Fragment>
                    ))}
                  </div>
                  <div style={{ padding: "clamp(16px,3vw,26px)" }}>
                    {R.tabA ? (
                      <>
                        {" "}
                        <div style={{ display: "grid", gap: "14px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "14px 22px" }}>
                            {L(R.myInfo).map((m, $i) => (
                              <Fragment key={$i}>
                                <div style={{ borderTop: "1px solid rgba(138,106,58,.5)", paddingTop: "8px" }}>
                                  <div style={{ fontFamily: "'Song Myung',serif", fontSize: "16px", color: "#8B0000", marginBottom: "4px" }}>{I(m?.label)}</div>
                                  {" "}
                                  <div style={{ fontSize: "15px", lineHeight: "1.8" }}>{I(m?.text)}</div>
                                </div>
                              </Fragment>
                            ))}
                          </div>
                          <div style={{ display: "grid", gap: "10px", background: "#1f3d36", color: "#F5F2EB", border: "1px solid #2E6B5E", outline: "1px solid rgba(245,242,235,.25)", outlineOffset: "-5px", padding: "16px 18px" }}>
                            <div style={{ display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap" }}>
                              <span style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#f3e2b3" }}>오늘날로 치면?</span>
                              <span style={{ fontSize: "20px", fontWeight: "700" }}>{I(R.po?.modern?.like)}</span>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: "8px 20px", fontSize: "15px", lineHeight: "1.75" }}>
                              <div><b style={{ color: "#bfe3d6" }}>닮은 점</b>{" — "}{I(R.po?.modern?.same)}</div>
                              <div><b style={{ color: "#f3c9b8" }}>다른 점</b>{" — "}{I(R.po?.modern?.diff)}</div>
                            </div>
                            <div style={{ fontSize: "13px", color: "#d6e6df" }}>※ 이해를 돕기 위한 비유입니다. 조선은 왕이 다스리는 나라, 대한민국은 국민이 주인인 민주공화국이라 똑같지는 않습니다.</div>
                          </div>
                          <div style={{ fontSize: "14px", lineHeight: "1.7", background: "rgba(212,175,55,.12)", border: "1px dashed #8a6a3a", padding: "10px 14px" }}>
                            {"존속 논거와 예상 공격은 스스로 찾아보세요. 토론 중 "}
                            <b>[숙의 청하기]</b>
                            를 쓰면 기구 구성원과 의논하며 실마리를 얻을 수 있습니다.
                          </div>
                          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                            <span style={{ fontSize: "14px", color: "#4a3a28" }}>주요 개념</span>
                            {L(R.myTags).map((g, $i) => (
                              <Fragment key={$i}>
                                <span style={{ fontSize: "13px", padding: "4px 10px", background: "#2E6B5E", color: "#F5F2EB" }}>{I(g?.text)}</span>
                              </Fragment>
                            ))}
                          </div>
                        </div>
                        {" "}
                      </>
                    ) : null}
                    {" "}
                    {R.tabB ? (
                      <>
                        {" "}
                        <div style={{ display: "grid", gap: "0" }}>
                          <div style={{ fontSize: "14px", color: "#4a3a28", marginBottom: "8px" }}>다른 정치기구 정보 훑어보기 — 항목을 누르면 상세 정보가 열립니다.</div>
                          {L(R.compareRows).map((r, $i) => (
                            <Fragment key={$i}>
                              <button onClick={r?.onClick} style={{ textAlign: "left", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: "4px 16px", padding: "10px 8px", border: "none", borderBottom: "1px solid rgba(138,106,58,.45)", background: `${S(r?.rowBg)}`, cursor: "pointer", color: "#1A1A1A" }} className="dc-hover-2">
                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                  <span style={{ width: "28px", height: "28px", flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: "#8B0000", color: "#f8ecc8", fontFamily: "'Song Myung',serif" }}>{I(r?.hanja)}</span>
                                  <b style={{ fontFamily: "'Song Myung',serif", fontSize: "17px" }}>{I(r?.name)}</b>
                                  <span style={{ fontSize: "12px", color: "#2E6B5E" }}>{I(r?.mine)}</span>
                                </div>
                                <div style={{ fontSize: "14px", lineHeight: "1.6" }}><span style={{ color: "#2E6B5E", fontWeight: "700" }}>{"핵심 기능 "}</span>{I(r?.one)}</div>
                                <div style={{ fontSize: "14px", lineHeight: "1.6" }}>
                                  <span style={{ color: "#8B0000", fontWeight: "700" }}>{"오늘날로 치면 "}</span>
                                  {I(r?.modern?.like)}
                                </div>
                              </button>
                            </Fragment>
                          ))}
                        </div>
                        {" "}
                      </>
                    ) : null}
                    {" "}
                    {R.tabC ? (
                      <>
                        {" "}
                        <div style={{ display: "grid", gap: "8px" }}>
                          <input value={R.conceptQ ?? ''} onChange={R.onConceptQ} placeholder="개념 검색 (예: 경연, 감찰)" style={{ width: "100%", padding: "12px", border: "1px solid #8a6a3a", fontSize: "16px" }} />
                          {L(R.conceptList).map((c, $i) => (
                            <Fragment key={$i}>
                              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: "4px 16px", padding: "10px 4px", borderBottom: "1px solid rgba(138,106,58,.45)" }}>
                                <b style={{ fontFamily: "'Song Myung',serif", fontSize: "17px", color: "#8B0000" }}>{I(c?.name)}</b>
                                <div style={{ fontSize: "15px", lineHeight: "1.7" }}>
                                  {I(c?.desc)}
                                  <div style={{ fontSize: "13px", color: "#2E6B5E" }}>{"관련 기구: "}{I(c?.link)}</div>
                                </div>
                              </div>
                            </Fragment>
                          ))}
                          {R.noConcept ? (
                            <>
                              <div style={{ fontSize: "15px" }}>검색 결과가 없습니다.</div>
                            </>
                          ) : null}
                        </div>
                        {" "}
                      </>
                    ) : null}
                    {" "}
                    {R.tabD ? (
                      <>
                        {" "}
                        <div style={{ display: "grid", gap: "14px" }}>
                          {R.prepLocked ? (
                            <>
                              <div style={{ background: "#f3e6c4", border: "1px solid #c9a94a", padding: "10px 14px", fontSize: "15px" }}>토론이 시작되어 논거는 제출된 상태로 고정되었습니다(보기 전용).</div>
                            </>
                          ) : null}
                          {R.showHints ? (
                            <>
                              <div style={{ display: "grid", gap: "4px", background: "rgba(212,175,55,.12)", border: "1px dashed #8a6a3a", padding: "10px 14px", fontSize: "14px", lineHeight: "1.7" }}>
                                <b style={{ fontFamily: "'Song Myung',serif", color: "#8B0000" }}>생각의 실마리 (완성된 답이 아니라 생각할 거리)</b>
                                {L(R.clueList).map((c, $i) => (
                                  <Fragment key={$i}>
                                    <div>{"· "}{I(c?.text)}</div>
                                  </Fragment>
                                ))}
                              </div>
                            </>
                          ) : null}
                          {L(R.questions).map((q, $i) => (
                            <Fragment key={$i}>
                              <label style={{ display: "grid", gap: "6px" }}>
                                <span style={{ fontFamily: "'Song Myung',serif", fontSize: "17px", color: "#1A1A1A" }}>{I(q?.num)}{". "}{I(q?.text)}</span>
                                <textarea value={q?.value ?? ''} onChange={q?.onChange} disabled={R.prepLocked} placeholder="여기에 근거를 들어 써 보세요." style={{ width: "100%", minHeight: "90px", padding: "12px", border: "1px solid #6b4f2a", background: "#fffdf6", color: "#1A1A1A", fontSize: "16px", lineHeight: "1.65", resize: "vertical", boxShadow: "inset 0 1px 3px rgba(60,40,10,.15)" }}></textarea>
                                <span style={{ fontSize: "13px", color: `${S(q?.sc)}`, fontWeight: "600" }}>{I(q?.count)}{"자 · "}{I(q?.status)}</span>
                              </label>
                            </Fragment>
                          ))}
                          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                            <button onClick={R.toggleHints} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "10px 16px", fontSize: "15px", cursor: "pointer", minHeight: "44px", whiteSpace: "nowrap" }}>{I(R.hintBtn)}</button>
                            <button onClick={R.buildSpeech} disabled={R.prepLocked} style={{ background: "linear-gradient(#2a1a12,#140c09)", color: "#f3e2b3", border: "1px solid #D4AF37", padding: "10px 18px", fontFamily: "'Song Myung',serif", fontSize: "16px", cursor: "pointer", minHeight: "44px", whiteSpace: "nowrap" }}>주장문 만들기</button>
                          </div>
                          {R.usedSuggest ? (
                            <>
                              <div style={{ fontSize: "14px", color: "#5a3d00", background: "#f7eccd", border: "1px solid #d9bf7a", padding: "8px 12px" }}>추천 논거를 사용했습니다. 자신의 말로 다듬으면 더 좋은 논거가 됩니다. (1번 문항을 수정 없이 그대로 쓰면 ‘고유 기능 정확성’은 최대 2점)</div>
                            </>
                          ) : null}
                          <label style={{ display: "grid", gap: "6px" }}>
                            <span style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#8B0000" }}>주장문 — 첫째 진언(입론) 발언</span>
                            <textarea value={R.speech ?? ''} onChange={R.onSpeech} disabled={R.prepLocked} placeholder="[주장문 만들기]를 누르면 5개 답이 조선 어투의 한 발언문으로 합쳐집니다. 자유롭게 고쳐 쓰세요." style={{ width: "100%", minHeight: "170px", padding: "12px", border: "1px solid #8B0000", background: "#fffdf6", color: "#1A1A1A", fontSize: "16px", lineHeight: "1.75", resize: "vertical", boxShadow: "inset 0 1px 3px rgba(60,40,10,.15)" }}></textarea>
                          </label>
                          <div>
                            <button onClick={R.polishSpeech} disabled={R.prepLocked} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "8px 14px", fontSize: "14px", cursor: "pointer", minHeight: "40px" }}>고쳐 쓴 주장문을 조선 어투로 다시 다듬기</button>
                          </div>
                        </div>
                        {" "}
                      </>
                    ) : null}
                  </div>
                  <div style={{ background: "linear-gradient(#22150f,#120b08)", color: "#f3e2b3", padding: "12px clamp(14px,3vw,22px)", display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", borderTop: "1px solid #D4AF37" }}>
                    <span style={{ fontFamily: "'Song Myung',serif", fontSize: "16px" }}>토론 준비 시간</span>
                    <span style={{ fontSize: "26px", fontWeight: "700", fontVariantNumeric: "tabular-nums", color: `${S(R.timerColor)}` }}>{I(R.timerText)}</span>
                    <button onClick={R.toggleTimer} style={{ padding: "6px 12px", border: "1px solid rgba(212,175,55,.6)", background: "transparent", color: "#f3e2b3", fontSize: "14px", cursor: "pointer", minHeight: "38px" }}>{I(R.timerBtn)}</button>
                    <button onClick={R.extendTimer} style={{ padding: "6px 12px", border: "1px solid rgba(212,175,55,.6)", background: "transparent", color: "#f3e2b3", fontSize: "14px", cursor: "pointer", minHeight: "38px" }}>+2분 연장</button>
                    <div style={{ flex: "1" }}></div>
                    <button onClick={R.enterDebate} style={{ background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", border: "1px solid #D4AF37", boxShadow: "inset 0 0 0 2px #650606,inset 0 0 0 3px rgba(212,175,55,.45)", padding: "11px 24px", fontFamily: "'Song Myung',serif", fontSize: "18px", cursor: "pointer", minHeight: "46px" }}>{I(R.enterLabel)}</button>
                  </div>
                </div>
                {R.timeUp ? (
                  <>
                    <div style={{ border: "1px solid #c9a94a", background: "rgba(80,60,10,.35)", color: "#f3e2b3", padding: "10px 14px", fontSize: "15px" }}>준비 시간이 끝났습니다. 작성한 내용은 그대로 남아 있으며, 계속 작성하거나 원할 때 토론에 입장할 수 있습니다.</div>
                  </>
                ) : null}
                {R.hasBlanks ? (
                  <>
                    <div style={{ fontSize: "14px", color: "#e8cf8a" }}>{I(R.blankNote)}</div>
                  </>
                ) : null}
              </section>
            </>
          ) : null}
          {R.isDebate ? (
            <>
              <section style={{ display: "grid", gap: "14px" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "14px", padding: "8px 28px", background: "linear-gradient(#2a1a12,#120b08)", border: "1px solid #D4AF37", boxShadow: "0 0 0 3px #120b08,0 0 0 4px rgba(212,175,55,.55),0 6px 18px rgba(0,0,0,.5)", color: "#f3e2b3", fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "24px", letterSpacing: ".14em", whiteSpace: "nowrap" }}>
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                    본 토론
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                  </div>
                </div>
                <div style={{ position: "relative", overflow: "hidden", minHeight: "clamp(220px,30vw,320px)", border: "1px solid rgba(212,175,55,.55)", boxShadow: "0 0 0 4px #0e0806,0 0 0 5px rgba(212,175,55,.3)", background: "#1a0a07" }}>
                  <img src={asset("art/bg-geunjeongjeon.jpg")} alt="근정전 어전" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 45%" }} />
                  {" "}
                  <img src={asset("art/yeonsangun.jpg")} alt="연산군" style={{ position: "absolute", right: "16px", bottom: "0", height: "88%", maxWidth: "38%", objectFit: "cover", objectPosition: "50% 20%", border: "2px solid #D4AF37", borderBottom: "none", boxShadow: "0 0 30px rgba(0,0,0,.6)" }} />
                  {" "}
                  <div style={{ position: "absolute", inset: "0", background: "linear-gradient(270deg,rgba(14,8,6,.1) 0%,rgba(14,8,6,.35) 40%,rgba(14,8,6,.82) 70%,rgba(14,8,6,.92) 100%),linear-gradient(0deg,rgba(14,8,6,.6),transparent 40%)" }}></div>
                  {" "}
                  <div style={{ position: "relative", display: "grid", gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)", gap: "14px", padding: "16px", minHeight: "inherit", alignItems: "end" }}>
                    <div style={{ display: "grid", gap: "10px", alignContent: "space-between", height: "100%" }}>
                      <div style={{ display: "flex", justifyContent: "flex-start", alignItems: "center", gap: "8px", flexWrap: "wrap", color: "#f3e2b3" }}>
                        <span style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#D4AF37", whiteSpace: "nowrap" }}>{I(R.roundLabel)}</span>
                        <span style={{ fontSize: "22px", fontWeight: "700", fontVariantNumeric: "tabular-nums", color: `${S(R.roundTimerColor)}` }}>{I(R.roundTimerText)}</span>
                        <button onClick={R.toggleRoundTimer} style={{ padding: "4px 8px", border: "1px solid rgba(212,175,55,.6)", background: "rgba(20,12,9,.6)", color: "#f3e2b3", fontSize: "12px", cursor: "pointer", minHeight: "32px", whiteSpace: "nowrap" }}>{I(R.roundTimerBtn)}</button>
                        <button onClick={R.extendRound} style={{ padding: "4px 8px", border: "1px solid rgba(212,175,55,.6)", background: "rgba(20,12,9,.6)", color: "#f3e2b3", fontSize: "12px", cursor: "pointer", minHeight: "32px", whiteSpace: "nowrap" }}>+1분</button>
                      </div>
                      <div style={{ position: "relative", background: "linear-gradient(160deg,#fbf4e2,#efe2c4)", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "12px 16px", borderRadius: "14px", boxShadow: "0 8px 20px rgba(0,0,0,.5)" }}>
                        <div style={{ position: "absolute", right: "-9px", top: "22px", width: "16px", height: "16px", background: "#f5ebd2", borderRight: "1px solid #8a6a3a", borderTop: "1px solid #8a6a3a", transform: "rotate(45deg)" }}></div>
                        {" "}
                        <div style={{ fontSize: "12px", color: "#8B0000", fontWeight: "700", marginBottom: "2px" }}>연산군 (어전회의 주재)</div>
                        {" "}
                        <div style={{ fontSize: "16px", lineHeight: "1.7", color: "#1A1A1A" }}>{I(R.kingLine)}</div>
                      </div>
                    </div>
                    <div></div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", flexWrap: "wrap", color: "#cdbd98", fontSize: "13px" }}>
                  {L(R.roundPills).map((p, $i) => (
                    <Fragment key={$i}>
                      <span style={{ padding: "3px 10px", border: "1px solid #D4AF37", background: `${S(p?.bg)}`, color: `${S(p?.fg)}`, fontSize: "13px", whiteSpace: "nowrap" }}>{I(p?.label)}</span>
                    </Fragment>
                  ))}
                  <span>{I(R.turnLabel)}</span>
                </div>
                <div style={{ display: `${S(R.chipDisplay)}`, gap: "6px", overflowX: "auto", paddingBottom: "4px" }}>
                  {L(R.seats).map((z, $i) => (
                    <Fragment key={$i}>
                      {" "}
                      <div style={{ flex: "none", display: "flex", alignItems: "center", gap: "6px", padding: "6px 10px", border: `1px solid ${S(z?.bd)}`, background: `${S(z?.bg)}`, fontSize: "13px", color: "#1A1A1A", boxShadow: `${S(z?.sh)}` }}>
                        <b style={{ fontFamily: "'Song Myung',serif" }}>{I(z?.name)}</b>
                        <span style={{ fontSize: "11px" }}>{I(z?.owner)}</span>
                      </div>
                      {" "}
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: `${S(R.debateCols)}`, gap: "14px", alignItems: "start" }}>
                  <div style={{ display: `${S(R.sideDisplay)}`, flexDirection: "column", gap: "8px" }}>
                    {L(R.seatsLeft).map((z, $i) => (
                      <Fragment key={$i}>
                        {" "}
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px", border: `1px solid ${S(z?.bd)}`, background: `${S(z?.bg)}`, boxShadow: `${S(z?.sh)}`, color: "#1A1A1A" }}>
                          <div role="img" aria-label={z?.name} style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: `#3a2a1c url(${S(z?.av)}) center/cover no-repeat`, border: `2px solid ${S(z?.bd)}` }}></div>
                          <div style={{ minWidth: "0" }}>
                            <div style={{ fontFamily: "'Song Myung',serif", fontSize: "16px" }}>{I(z?.name)}</div>
                            <div style={{ fontSize: "11px", color: "#3d372f" }}>{I(z?.owner)}</div>
                          </div>
                        </div>
                        {" "}
                      </Fragment>
                    ))}
                  </div>
                  <div style={{ display: "grid", gap: "12px", minWidth: "0" }}>
                    <div ref={R.logRef} style={{ height: "min(480px,58vh)", overflowY: "auto", background: "linear-gradient(rgba(20,12,9,.85),rgba(30,16,10,.9))", border: "1px solid rgba(212,175,55,.45)", padding: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
                      {L(R.logList).map((e, $i) => (
                        <Fragment key={$i}>
                          {e?.isKing ? (
                            <>
                              <div style={{ display: "flex", justifyContent: "center", gap: "10px", alignItems: "flex-start", animation: "fadeUp .3s ease-out" }}>
                                <img src={asset("art/av-king.jpg")} alt="왕" style={{ width: "44px", height: "44px", flex: "none", borderRadius: "50%", objectFit: "cover", border: "2px solid #D4AF37", boxShadow: "0 2px 8px rgba(0,0,0,.5)" }} />
                                <div style={{ maxWidth: "80%", padding: "10px 14px", borderRadius: "10px", background: "#fbf4e2", color: "#1A1A1A", border: "2px solid #D4AF37", boxShadow: "0 4px 12px rgba(0,0,0,.4)" }}>
                                  <div style={{ fontSize: "12px", fontWeight: "700", color: "#8B0000", marginBottom: "2px", fontFamily: "'Song Myung',serif" }}>연산군</div>
                                  {" "}
                                  <div style={{ fontSize: "15px", lineHeight: "1.75", color: "#1A1A1A", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{I(e?.text)}</div>
                                </div>
                              </div>
                            </>
                          ) : null}
                          {e?.isAI ? (
                            <>
                              <div style={{ display: "flex", justifyContent: "flex-start", gap: "10px", alignItems: "flex-start", animation: "fadeUp .3s ease-out" }}>
                                <div style={{ position: "relative", flex: "none", width: "44px", height: "44px" }}>
                                  <div role="img" aria-label="신하" style={{ width: "44px", height: "44px", borderRadius: "50%", background: `#3a2a1c url(${S(e?.av)}) center/cover no-repeat`, border: "2px solid #a89a80", boxShadow: "0 2px 8px rgba(0,0,0,.5)" }}></div>
                                  {" "}
                                  <span style={{ position: "absolute", right: "-4px", bottom: "-4px", width: "20px", height: "20px", display: "flex", alignItems: "center", justifyContent: "center", background: "#7a0c0c", color: "#f8ecc8", fontFamily: "'Song Myung',serif", fontSize: "12px", border: "1px solid #D4AF37" }}>{I(e?.hanja)}</span>
                                </div>
                                <div style={{ maxWidth: "84%", padding: "10px 14px", borderRadius: "10px", background: "#ece6d8", color: "#1A1A1A", border: "1px solid #8a8270", boxShadow: "0 4px 12px rgba(0,0,0,.35)" }}>
                                  <div style={{ fontSize: "12px", fontWeight: "700", color: "#2E6B5E", marginBottom: "2px", fontFamily: "'Song Myung',serif" }}>{I(e?.label)}</div>
                                  {" "}
                                  <div style={{ fontSize: "15px", lineHeight: "1.75", color: "#1A1A1A", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{I(e?.text)}</div>
                                </div>
                              </div>
                            </>
                          ) : null}
                          {e?.isPlayer ? (
                            <>
                              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", alignItems: "flex-start", animation: "fadeUp .3s ease-out" }}>
                                <div style={{ maxWidth: "84%", padding: "10px 14px", borderRadius: "10px", background: "#fbf0d6", color: "#1A1A1A", border: "2px solid #8B0000", boxShadow: "0 4px 12px rgba(0,0,0,.35)" }}>
                                  <div style={{ fontSize: "12px", fontWeight: "700", color: "#8B0000", marginBottom: "2px", fontFamily: "'Song Myung',serif" }}>{I(e?.label)}</div>
                                  {" "}
                                  <div style={{ fontSize: "15px", lineHeight: "1.75", color: "#1A1A1A", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{I(e?.text)}</div>
                                </div>
                                <div style={{ position: "relative", flex: "none", width: "44px", height: "44px" }}>
                                  <div role="img" aria-label="플레이어" style={{ width: "44px", height: "44px", borderRadius: "50%", background: `#3a2a1c url(${S(e?.av)}) center/cover no-repeat`, border: "2px solid #D4AF37", boxShadow: "0 2px 8px rgba(0,0,0,.5)" }}></div>
                                  <span style={{ position: "absolute", left: "-4px", bottom: "-4px", width: "20px", height: "20px", display: "flex", alignItems: "center", justifyContent: "center", background: "#7a0c0c", color: "#f8ecc8", fontFamily: "'Song Myung',serif", fontSize: "12px", border: "1px solid #D4AF37" }}>{I(e?.hanja)}</span>
                                </div>
                              </div>
                            </>
                          ) : null}
                        </Fragment>
                      ))}
                      {R.thinkingOn ? (
                        <>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#e8dcc0", fontSize: "14px", padding: "4px 6px" }}>
                            <span style={{ width: "30px", height: "30px", flex: "none", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: "#3d0603", color: "#D4AF37", border: "1px solid #D4AF37", fontFamily: "'Song Myung',serif", fontSize: "14px" }}>{I(R.thinkHanja)}</span>
                            <span>{I(R.thinkLabel)}</span>
                            <span style={{ display: "inline-flex", gap: "4px" }}>
                              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#D4AF37", animation: "dot 1.2s infinite" }}></span>
                              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#D4AF37", animation: "dot 1.2s .2s infinite" }}></span>
                              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#D4AF37", animation: "dot 1.2s .4s infinite" }}></span>
                            </span>
                          </div>
                        </>
                      ) : null}
                    </div>
                    <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.5)", outlineOffset: "-6px", padding: "16px", display: "grid", gap: "10px" }}>
                      <div style={{ display: "flex", justifyContent: "center", gap: "6px", alignItems: "center", flexWrap: "wrap", minHeight: "12px" }}>
                        {L(R.roundDots).map((dt, $i) => (
                          <Fragment key={$i}>
                            <span style={{ width: `${S(dt?.sz)}`, height: `${S(dt?.sz)}`, borderRadius: "50%", border: "1px solid #8a6a3a", background: `${S(dt?.bg)}` }}></span>
                          </Fragment>
                        ))}
                      </div>
                      {R.showMissionChip ? (
                        <>
                          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", background: "#1a110d", color: "#f3e2b3", border: "1px solid #D4AF37", padding: "8px 12px", fontSize: "14px" }}>
                            <b style={{ fontFamily: "'Song Myung',serif", color: "#D4AF37", fontWeight: "400", fontSize: "16px" }}>히든 미션 (비밀 어명)</b>
                            <span>{I(R.missionChip)}</span>
                          </div>
                        </>
                      ) : null}
                      {R.showMissionBtn ? (
                        <>
                          <div style={{ display: "flex", justifyContent: "flex-start" }}>
                            <button onClick={R.openMission} style={{ background: "#1a110d", color: "#f3e2b3", border: "1px solid #D4AF37", padding: "8px 14px", fontSize: "14px", cursor: "pointer", minHeight: "40px", whiteSpace: "nowrap" }}>{I(R.missionBtn)}</button>
                          </div>
                        </>
                      ) : null}
                      {R.canCouncil ? (
                        <>
                          <div style={{ display: "flex", justifyContent: "flex-end" }}>
                            <button onClick={R.askCouncil} style={{ background: "#2E6B5E", color: "#F5F2EB", border: "1px solid #D4AF37", padding: "8px 14px", fontFamily: "'Song Myung',serif", fontSize: "15px", cursor: "pointer", minHeight: "40px", whiteSpace: "nowrap" }}>{I(R.councilBtn)}</button>
                          </div>
                        </>
                      ) : null}
                      {R.roundUp ? (
                        <>
                          <div style={{ fontSize: "14px", color: "#7a1a00", background: "#f6dcd2", border: "1px solid #c98a7a", padding: "6px 10px" }}>이번 차례의 제한 시간이 지났습니다. 남은 발언은 짧게 마무리하세요. (진행은 막지 않습니다)</div>
                        </>
                      ) : null}
                      {R.actAuto ? (
                        <>
                          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                            <div style={{ fontSize: "15px", flex: "1", minWidth: "200px", color: "#1A1A1A" }}>
                              {I(R.autoStatus)}{": "}
                              <b>{I(R.nextName)}</b>
                              {" "}
                              <span style={{ fontSize: "13px", color: "#4a3a28" }}>(자동 진행 · 준비된 기구 자료에 따라 발언)</span>
                            </div>
                            <button onClick={R.toggleAutoPause} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "10px 14px", fontSize: "15px", cursor: "pointer", minHeight: "44px", whiteSpace: "nowrap" }}>{I(R.autoPauseLabel)}</button>
                            <button onClick={R.advanceNow} style={{ background: "linear-gradient(#2a1a12,#140c09)", color: "#f3e2b3", border: "1px solid #D4AF37", padding: "10px 20px", fontFamily: "'Song Myung',serif", fontSize: "17px", cursor: "pointer", minHeight: "44px", whiteSpace: "nowrap" }}>다음 발언</button>
                          </div>
                        </>
                      ) : null}
                      {R.actP1 ? (
                        <>
                          <div style={{ display: "grid", gap: "8px" }}>
                            <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "28px", color: "#8B0000" }}>{I(R.actTeamName)}{" 차례"}</div>
                            <div style={{ fontSize: "14px" }}>{I(R.actOrgTitle)}{" · "}{I(R.actHint)}</div>
                            <textarea value={R.draftVal ?? ''} onChange={R.onDraft} style={{ width: "100%", minHeight: "130px", padding: "12px", border: "1px solid #8B0000", background: "#fffdf6", color: "#1A1A1A", fontSize: "16px", lineHeight: "1.75", resize: "vertical" }}></textarea>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              <button onClick={R.onLoadDraft} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "10px 14px", fontSize: "15px", cursor: "pointer", minHeight: "44px" }}>{I(R.loadLabel)}</button>
                              <button onClick={R.polishDraft} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "10px 14px", fontSize: "15px", cursor: "pointer", minHeight: "44px" }}>조선 어투로 다듬기</button>
                              <button onClick={R.submitP1} disabled={R.p1Disabled} style={{ background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", border: "1px solid #D4AF37", padding: "10px 22px", fontFamily: "'Song Myung',serif", fontSize: "17px", cursor: "pointer", minHeight: "44px" }}>발언 제출 (기록에 고정)</button>
                            </div>
                          </div>
                        </>
                      ) : null}
                      {R.remoteWait ? (
                        <>
                          <div style={{ display: "flex", gap: "10px", alignItems: "center", fontSize: "16px", color: "#1A1A1A" }}>
                            <span style={{ display: "inline-flex", gap: "4px" }}>
                              <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#8B0000", animation: "dot 1.2s infinite" }}></span>
                              <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#8B0000", animation: "dot 1.2s .2s infinite" }}></span>
                              <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#8B0000", animation: "dot 1.2s .4s infinite" }}></span>
                            </span>
                            <span style={{ flex: "1" }}>{I(R.remoteWaitText)}</span>
                            <button onClick={R.skipTurn} style={{ flex: "none", padding: "8px 12px", border: "1px dashed #8B0000", background: "#fbf4e2", color: "#8B0000", fontSize: "14px", cursor: "pointer", minHeight: "40px", whiteSpace: "nowrap" }}>이 순서 건너뛰기</button>
                          </div>
                        </>
                      ) : null}
                      {R.actP2a ? (
                        <>
                          <div style={{ display: "grid", gap: "8px" }}>
                            <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "28px", color: "#8B0000" }}>{I(R.actTeamName)}{" 차례"}</div>
                            <div style={{ fontFamily: "'Song Myung',serif", fontSize: "17px", color: "#1A1A1A" }}>{I(R.p2aTitle)}</div>
                            <div style={{ fontSize: "14px", background: "#efe3c6", padding: "8px 10px", lineHeight: "1.7", color: "#1A1A1A" }}><b>상대의 말</b>{" — "}{I(R.attackText)}</div>
                            <textarea value={R.p2aVal ?? ''} onChange={R.onP2a} placeholder="기능의 대상·범위 차이를 들어 답해 보세요." style={{ width: "100%", minHeight: "96px", padding: "12px", border: "1px solid #8B0000", background: "#fffdf6", color: "#1A1A1A", fontSize: "16px", lineHeight: "1.7", resize: "vertical" }}></textarea>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              <button onClick={R.polishP2a} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "10px 14px", fontSize: "15px", cursor: "pointer", minHeight: "44px" }}>조선 어투로 다듬기</button>
                              <button onClick={R.submitP2a} style={{ background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", border: "1px solid #D4AF37", padding: "10px 22px", fontFamily: "'Song Myung',serif", fontSize: "17px", cursor: "pointer", minHeight: "44px" }}>답변 제출 (기록에 고정)</button>
                              {R.p2aSkip ? (
                                <>
                                  <button onClick={R.skipP2a} style={{ background: "transparent", color: "#4a3a28", border: "1px dashed #8a6a3a", padding: "10px 14px", fontSize: "14px", cursor: "pointer", minHeight: "44px" }}>답하지 않고 넘기기</button>
                                </>
                              ) : null}
                            </div>
                          </div>
                        </>
                      ) : null}
                      {R.actP2 ? (
                        <>
                          <div style={{ display: "grid", gap: "10px" }}>
                            <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "28px", color: "#8B0000" }}>{I(R.actTeamName)}{" 차례"}</div>
                            <div style={{ display: "grid", gap: "6px" }}>
                              <span style={{ fontFamily: "'Song Myung',serif", fontSize: "16px" }}>자유 논박 — 다른 기구 하나를 골라 반박하거나 옹호하기</span>
                              <div style={{ display: "flex", gap: "6px" }}>
                                {L(R.typeOpts).map((o, $i) => (
                                  <Fragment key={$i}>
                                    <button onClick={o?.onClick} style={{ padding: "8px 16px", border: "1px solid #8B0000", background: `${S(o?.bg)}`, color: `${S(o?.fg)}`, fontSize: "15px", cursor: "pointer", minHeight: "40px" }}>{I(o?.label)}</button>
                                  </Fragment>
                                ))}
                              </div>
                              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                {L(R.targetOpts).map((o, $i) => (
                                  <Fragment key={$i}>
                                    <button onClick={o?.onClick} style={{ padding: "6px 12px", border: `1px solid ${S(o?.bd)}`, background: `${S(o?.bg)}`, color: `${S(o?.fg)}`, fontSize: "14px", cursor: "pointer", minHeight: "38px" }}>{I(o?.name)}</button>
                                  </Fragment>
                                ))}
                              </div>
                              <textarea value={R.actTextVal ?? ''} onChange={R.onActText} placeholder={R.actPlaceholder} style={{ width: "100%", minHeight: "80px", padding: "10px 12px", border: "1px solid #6b4f2a", background: "#fffdf6", color: "#1A1A1A", fontSize: "15px", lineHeight: "1.65", resize: "vertical" }}></textarea>
                            </div>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              <button onClick={R.polishAct} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "10px 14px", fontSize: "15px", cursor: "pointer", minHeight: "44px" }}>조선 어투로 다듬기</button>
                              <button onClick={R.submitP2} disabled={R.p2Disabled} style={{ background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", border: "1px solid #D4AF37", padding: "10px 22px", fontFamily: "'Song Myung',serif", fontSize: "17px", cursor: "pointer", minHeight: "44px" }}>발언 제출 (기록에 고정)</button>
                            </div>
                          </div>
                        </>
                      ) : null}
                      {R.actRoundEnd ? (
                        <>
                          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                            <div style={{ fontSize: "15px", flex: "1", minWidth: "200px" }}>{I(R.roundEndMsg)}</div>
                            <button onClick={R.nextRound} style={{ background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", border: "1px solid #D4AF37", padding: "11px 24px", fontFamily: "'Song Myung',serif", fontSize: "18px", cursor: "pointer", minHeight: "46px" }}>{I(R.nextRoundLabel)}</button>
                          </div>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <div style={{ display: `${S(R.sideDisplay)}`, flexDirection: "column", gap: "8px" }}>
                    {L(R.seatsRight).map((z, $i) => (
                      <Fragment key={$i}>
                        {" "}
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px", border: `1px solid ${S(z?.bd)}`, background: `${S(z?.bg)}`, boxShadow: `${S(z?.sh)}`, color: "#1A1A1A" }}>
                          <div role="img" aria-label={z?.name} style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: `#3a2a1c url(${S(z?.av)}) center/cover no-repeat`, border: `2px solid ${S(z?.bd)}` }}></div>
                          <div style={{ minWidth: "0" }}>
                            <div style={{ fontFamily: "'Song Myung',serif", fontSize: "16px" }}>{I(z?.name)}</div>
                            <div style={{ fontSize: "11px", color: "#3d372f" }}>{I(z?.owner)}</div>
                          </div>
                        </div>
                        {" "}
                      </Fragment>
                    ))}
                  </div>
                </div>
                <div style={{ fontSize: "13px", color: "#cdbd98", textAlign: "center" }}>‘자동 진행’ 대표는 미리 정해진 기구 자료에 따라 발언하는 규칙 기반 대표입니다.</div>
              </section>
            </>
          ) : null}
          {R.isVerdict ? (
            <>
              <section style={{ display: "grid", gap: "18px", maxWidth: "940px", margin: "0 auto", width: "100%" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "14px", padding: "8px 28px", background: "linear-gradient(#2a1a12,#120b08)", border: "1px solid #D4AF37", boxShadow: "0 0 0 3px #120b08,0 0 0 4px rgba(212,175,55,.55),0 6px 18px rgba(0,0,0,.5)", color: "#f3e2b3", fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "24px", letterSpacing: ".12em", whiteSpace: "nowrap" }}>
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                    토론 종료 · 연산군의 판정
                    <span style={{ width: "7px", height: "7px", background: "#D4AF37", transform: "rotate(45deg)" }}></span>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(110px,200px) minmax(0,1fr)", gap: "16px", alignItems: "center" }}>
                  <div style={{ position: "relative", aspectRatio: "1/1", overflow: "hidden", border: "1px solid #D4AF37", boxShadow: "0 0 0 4px #0e0806,0 0 0 5px rgba(212,175,55,.3)" }}>
                    <img src={asset("art/yeonsangun.jpg")} alt="판정을 내리는 연산군" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 10%" }} />
                  </div>
                  <div style={{ position: "relative", background: "linear-gradient(160deg,#fbf4e2,#efe2c4)", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "16px 20px", borderRadius: "14px", boxShadow: "0 8px 20px rgba(0,0,0,.5)", fontSize: "17px", lineHeight: "1.8" }}>
                    <div style={{ position: "absolute", left: "-9px", top: "50%", width: "16px", height: "16px", background: "#f7ecd4", borderLeft: "1px solid #8a6a3a", borderBottom: "1px solid #8a6a3a", transform: "translateY(-50%) rotate(45deg)" }}></div>
                    {" 경들의 말을 모두 들었노라. 나라의 곳간을 헤아려, 이제 과인의 뜻을 교지로 밝히겠노라. "}
                  </div>
                </div>
                <div style={{ background: "linear-gradient(#7a0c0c,#4a0505)", padding: "10px", border: "1px solid #D4AF37", boxShadow: "0 18px 40px rgba(0,0,0,.6)", animation: "fadeUp .45s ease-out" }}>
                  <div style={{ background: "linear-gradient(160deg,#fbf4e2,#efe2c4 60%,#e6d5b2)", color: "#1A1A1A", border: "1px solid #D4AF37", outline: "1px solid rgba(139,0,0,.45)", outlineOffset: "-9px", padding: "clamp(20px,4vw,40px)", display: "grid", gap: "18px" }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "42px", letterSpacing: ".5em", color: "#8B0000", paddingLeft: ".5em" }}>敎旨</div>
                      {" "}
                      <div style={{ fontSize: "14px", color: "#5a4a36" }}>어명 — 폐지할 기구를 정하노라</div>
                    </div>
                    <div style={{ textAlign: "center", display: "grid", justifyItems: "center", gap: "8px" }}>
                      <div style={{ fontSize: "14px", color: "#4a3a28" }}>연산군이 혁파할 정치기구 ({I(R.abCount)}곳)</div>
                      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
                        {L(R.abList).map((a, $i) => (
                          <Fragment key={$i}>
                            <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 22px", border: "2px solid #8a6a3a", outline: "1px solid #8a6a3a", outlineOffset: "3px", background: "rgba(255,250,236,.7)" }}>
                              <div style={{ width: "46px", height: "46px", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 35% 30%,#a8201a,#6d0a06)", color: "#f8ecc8", fontFamily: "'Song Myung',serif", fontSize: "26px", borderRadius: "4px", boxShadow: "inset 0 0 0 3px rgba(212,175,55,.75)" }}>{I(a?.hanja)}</div>
                              <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "clamp(26px,5vw,36px)", color: "#1A1A1A", letterSpacing: ".08em" }}>{I(a?.name)}</div>
                            </div>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: "grid", gap: "12px", fontFamily: "'Noto Serif KR','Batang',serif", fontSize: "17px", lineHeight: "2.05", color: "#1A1A1A", textWrap: "pretty", padding: "4px clamp(0px,2vw,16px)" }}>
                      {L(R.edict).map((p, $i) => (
                        <Fragment key={$i}>
                          <p style={{ margin: "0", textIndent: "1em" }}>{I(p?.text)}</p>
                        </Fragment>
                      ))}
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <button onClick={R.toggleDetail} style={{ background: "#fbf4e2", color: "#1A1A1A", border: "1px solid #8a6a3a", padding: "10px 18px", fontSize: "15px", cursor: "pointer", minHeight: "44px" }}>{I(R.detailBtn)}</button>
                    </div>
                    {R.showDetail ? (
                      <>
                        <div style={{ display: "grid", gap: "16px", background: "rgba(255,250,236,.6)", border: "1px dashed #8a6a3a", padding: "16px" }}>
                          <div style={{ fontSize: "13px", color: "#4a3a28" }}>아래는 교사·학생이 판정 과정을 확인할 수 있도록 공개하는 규칙 기반 계산 근거입니다.</div>
                          <div style={{ borderTop: "1px solid rgba(138,106,58,.5)", paddingTop: "10px" }}>
                            <div style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#8B0000", marginBottom: "4px" }}>선정 이유</div>
                            <div style={{ lineHeight: "1.9", fontSize: "16px" }}>{I(R.vReason)}</div>
                          </div>
                          <div style={{ borderTop: "1px solid rgba(138,106,58,.5)", paddingTop: "10px" }}>
                            <div style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#8B0000", marginBottom: "4px" }}>권점을 찍는 기준</div>
                            {" "}
                            <ul style={{ margin: "0", paddingLeft: "20px", lineHeight: "1.85", fontSize: "15px", display: "grid", gap: "2px" }}>
                              {L(R.vSummary).map((v, $i) => (
                                <Fragment key={$i}>
                                  <li>{I(v?.text)}</li>
                                </Fragment>
                              ))}
                            </ul>
                          </div>
                          <div style={{ borderTop: "1px solid rgba(138,106,58,.5)", paddingTop: "10px" }}>
                            <div style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#8B0000", marginBottom: "4px" }}>혁파된 기구가 받은 지적과 답변</div>
                            <div style={{ lineHeight: "1.9", fontSize: "15px" }}>{I(R.vOverlap)}</div>
                          </div>
                          <div style={{ borderTop: "1px solid rgba(138,106,58,.5)", paddingTop: "10px" }}>
                            <div style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#8B0000", marginBottom: "4px" }}>우리 기구의 권점</div>
                            {" "}
                            <ul style={{ margin: "0", paddingLeft: "20px", lineHeight: "1.85", fontSize: "15px", display: "grid", gap: "2px" }}>
                              {L(R.vImpact).map((v, $i) => (
                                <Fragment key={$i}>
                                  <li>{I(v?.text)}</li>
                                </Fragment>
                              ))}
                            </ul>
                          </div>
                          <div style={{ fontSize: "14px", background: "#2b211b", color: "#F5F2EB", padding: "10px 14px", lineHeight: "1.75" }}>이 판정은 공개된 규칙(권점부)에 따른 계산 결과이며, AI의 자유 판단이 아니다. 같은 입력이면 언제나 같은 결과가 나온다.</div>
                          <div>
                            <button onClick={R.toggleScale} style={{ background: "linear-gradient(#2a1a12,#140c09)", color: "#f3e2b3", border: "1px solid #D4AF37", padding: "10px 18px", fontFamily: "'Song Myung',serif", fontSize: "16px", cursor: "pointer", minHeight: "44px" }}>{I(R.scaleBtn)}</button>
                          </div>
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
                  <button onClick={R.goResult} style={{ background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", border: "1px solid #D4AF37", padding: "12px 24px", fontFamily: "'Song Myung',serif", fontSize: "18px", cursor: "pointer", minHeight: "48px" }}>결과·학습 정리 보기</button>
                </div>
                {R.showScale ? (
                  <>
                    <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.5)", outlineOffset: "-6px", padding: "20px", display: "grid", gap: "10px" }}>
                      <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "24px", color: "#8B0000" }}>권점부(圈點簿)</div>
                      <div style={{ fontSize: "15px", lineHeight: "1.75" }}>
                        {"조선에서는 홍문관 관원 후보를 고를 때 대신들이 이름 아래 둥근 점(권점)을 찍어 그 수를 헤아렸다. 이 게임도 열 기구 모두에게 "}
                        <b>토론에서 실제로 한 말</b>
                        만 보고 같은 기준으로 권점을 찍는다.
                        <br />
                        {"· "}
                        <b>존속 권점 ○</b>
                        {" — 고유한 일 · 없을 때의 문제 · 다른 기구와의 차이 · 통치 이념·재정 연결 · 지적에 맞선 답변 · 다른 기구의 옹호 (최대 10개)"}
                        <br />
                        {"· "}
                        <b>혁파 권점 ●</b>
                        {" — “기능이 겹친다”는 타당한 지적 1번마다 ●● (최대 3번), 기능 혼동 1곳마다 ●"}
                        <br />
                        {"· "}
                        <b>혁파 지수 = ● − ○</b>
                        . 이 값이 큰 순서대로 세 곳을 혁파한다. 같으면 ●이 많은 쪽, 그다음 ○이 적은 쪽, 그다음 목록 순서.
                      </div>
                      <div style={{ overflowX: "auto" }}>
                        <div style={{ minWidth: "680px", display: "grid", gap: "2px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "44px 1fr 1fr 1.3fr 1.3fr .8fr 1.2fr", gap: "6px", padding: "8px", background: "#1A1A1A", color: "#F5F2EB", fontSize: "13px", fontWeight: "700" }}>
                            <span>순위</span>
                            <span>기구</span>
                            <span>담당</span>
                            <span>존속 ○</span>
                            <span>혁파 ●</span>
                            <span>중복 지적</span>
                            <span>● − ○</span>
                          </div>
                          {L(R.scaleRows).map((r, $i) => (
                            <Fragment key={$i}>
                              <div style={{ display: "grid", gridTemplateColumns: "44px 1fr 1fr 1.3fr 1.3fr .8fr 1.2fr", gap: "6px", padding: "8px", background: `${S(r?.bg)}`, color: `${S(r?.fg)}`, fontSize: "14px", fontVariantNumeric: "tabular-nums" }}>
                                <span>{I(r?.rank)}</span>
                                <b>{I(r?.name)}</b>
                                <span>{I(r?.owner)}</span>
                                <span style={{ letterSpacing: "-1px" }}>{I(r?.keep)}</span>
                                <span style={{ letterSpacing: "-1px" }}>{I(r?.cut)}</span>
                                <span>{I(r?.hits)}번</span>
                                <b>{I(r?.calc)}</b>
                              </div>
                            </Fragment>
                          ))}
                        </div>
                      </div>
                      {L(R.scoreDetail).map((d, $i) => (
                        <Fragment key={$i}>
                          <div style={{ fontSize: "14px", lineHeight: "1.7", background: "#efe3c6", padding: "10px 12px" }}><b>{I(d?.title)}</b><br />{I(d?.text)}</div>
                        </Fragment>
                      ))}
                      <div style={{ fontSize: "13px", color: "#4a3a28" }}>※ 권점은 이번 토론의 발언만으로 매긴 것이며, 기구의 역사적 중요도를 판정한 것이 아니다.</div>
                    </div>
                  </>
                ) : null}
              </section>
            </>
          ) : null}
          {R.isResult ? (
            <>
              <section style={{ display: "grid", gap: "18px" }}>
                {R.isGroup ? (
                  <>
                    <div style={{ display: "grid", gap: "6px" }}>
                      <div style={{ fontSize: "14px", color: "#cdbd98" }}>팀을 누르면 그 팀의 학습 피드백을 봅니다.</div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,200px),1fr))", gap: "8px" }}>
                        {L(R.teamResults).map((t, $i) => (
                          <Fragment key={$i}>
                            <button onClick={t?.onClick} style={{ textAlign: "left", padding: "10px 12px", border: `2px solid ${S(t?.bd)}`, background: "#f4ead3", cursor: "pointer", color: "#1A1A1A", display: "grid", gap: "2px" }}>
                              <b style={{ fontFamily: "'Song Myung',serif", fontSize: "17px" }}>{I(t?.name)}</b>
                              <span style={{ fontSize: "13px" }}>{I(t?.org)}{" · 논거 "}{I(t?.score)}점</span>
                              <span style={{ fontWeight: "700", color: `${S(t?.sc)}` }}>{I(t?.status)}</span>
                            </button>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  </>
                ) : null}
                <div style={{ position: "relative", overflow: "hidden", border: "1px solid rgba(212,175,55,.55)", boxShadow: "0 0 0 4px #0e0806,0 0 0 5px rgba(212,175,55,.3),0 20px 50px rgba(0,0,0,.6)", background: `${S(R.rBg)}`, padding: "clamp(28px,5vw,54px) 18px", textAlign: "center", animation: "fadeUp .45s ease-out" }}>
                  <img src={asset("art/bg-geunjeongjeon.jpg")} alt="" style={{ position: "absolute", left: "0", top: "0", height: "100%", width: "clamp(80px,22%,240px)", objectFit: "cover", objectPosition: "0% 50%", filter: `${S(R.rImgFilter)}`, opacity: ".55", WebkitMaskImage: "linear-gradient(90deg,#000 40%,transparent)", maskImage: "linear-gradient(90deg,#000 40%,transparent)" }} />
                  {" "}
                  <img src={asset("art/bg-geunjeongjeon.jpg")} alt="" style={{ position: "absolute", right: "0", top: "0", height: "100%", width: "clamp(80px,22%,240px)", objectFit: "cover", objectPosition: "100% 50%", filter: `${S(R.rImgFilter)}`, opacity: ".55", WebkitMaskImage: "linear-gradient(270deg,#000 40%,transparent)", maskImage: "linear-gradient(270deg,#000 40%,transparent)" }} />
                  {" "}
                  <div style={{ position: "relative", display: "inline-flex", alignItems: "center", padding: "6px 26px", background: "linear-gradient(#2a1a12,#120b08)", border: "1px solid #D4AF37", color: "#f3e2b3", fontFamily: "'Song Myung',serif", fontSize: "20px", letterSpacing: ".3em", whiteSpace: "nowrap" }}>결과</div>
                  {" "}
                  <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: "clamp(10px,3vw,28px)", marginTop: "14px" }}>
                    <span style={{ width: "clamp(30px,8vw,90px)", height: "2px", background: `${S(R.rAccent)}` }}></span>
                    <div style={{ fontFamily: "'Song Myung','Gungsuh',serif", fontSize: "clamp(64px,14vw,128px)", lineHeight: "1", color: `${S(R.rAccent)}`, letterSpacing: ".08em", whiteSpace: "nowrap", textShadow: "0 4px 18px rgba(0,0,0,.6)" }}>{I(R.rWord)}</div>
                    <span style={{ width: "clamp(30px,8vw,90px)", height: "2px", background: `${S(R.rAccent)}` }}></span>
                  </div>
                  {" "}
                  <div style={{ position: "relative", margin: "16px auto 0", maxWidth: "640px", fontFamily: "'Song Myung',serif", fontSize: "clamp(19px,3vw,26px)", lineHeight: "1.5", color: `${S(R.rAccent)}`, wordBreak: "keep-all", textWrap: "balance" }}>{I(R.rBanner)}</div>
                  {" "}
                  <div style={{ position: "relative", margin: "8px auto 0", maxWidth: "640px", fontSize: "15px", lineHeight: "1.7", color: "#efe3c6", wordBreak: "keep-all", textWrap: "balance" }}>{I(R.rLine)}</div>
                  {" "}
                  <div style={{ position: "relative", margin: "6px auto 0", maxWidth: "640px", fontSize: "12px", lineHeight: "1.6", color: "#cdbd98" }}>{I(R.gradeRule)}</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: "16px" }}>
                  <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.5)", outlineOffset: "-7px", boxShadow: "0 10px 30px rgba(0,0,0,.45)", padding: "22px", display: "grid", gap: "12px", alignContent: "start" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                      <div style={{ fontFamily: "'Song Myung',serif", color: "#8B0000", fontSize: "22px" }}>논거 평가</div>
                      <b style={{ fontSize: "22px" }}>{I(R.rScore)}{" / 10점"}</b>
                    </div>
                    <div>
                      <div style={{ fontWeight: "700", color: "#2E6B5E", fontSize: "14px" }}>잘한 점</div>
                      <ul style={{ margin: "4px 0 0", paddingLeft: "20px", lineHeight: "1.75", fontSize: "15px" }}>
                        {L(R.rGood).map((g, $i) => (
                          <Fragment key={$i}>
                            <li>{I(g?.text)}</li>
                          </Fragment>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div style={{ fontWeight: "700", color: "#8B0000", fontSize: "14px" }}>보완할 점</div>
                      <ul style={{ margin: "4px 0 0", paddingLeft: "20px", lineHeight: "1.75", fontSize: "15px" }}>
                        {L(R.rTips).map((g, $i) => (
                          <Fragment key={$i}>
                            <li>{I(g?.text)}</li>
                          </Fragment>
                        ))}
                      </ul>
                    </div>
                    {R.hasMis ? (
                      <>
                        <div style={{ background: "#f6dcd2", border: "1px solid #c98a7a", padding: "10px 12px", fontSize: "14px", lineHeight: "1.7" }}>
                          <b>사실 오류(기능 혼동, 건당 −1점)</b>
                          {L(R.rMis).map((m, $i) => (
                            <Fragment key={$i}>
                              <div>{"· "}{I(m?.text)}</div>
                            </Fragment>
                          ))}
                        </div>
                      </>
                    ) : null}
                    {R.hasInterp ? (
                      <>
                        <div style={{ background: "#efe3c6", border: "1px solid #c9b27a", padding: "10px 12px", fontSize: "14px", lineHeight: "1.7" }}>
                          <b>해석의 차이(감점 아님)</b>
                          {L(R.rInterp).map((m, $i) => (
                            <Fragment key={$i}>
                              <div>{"· "}{I(m?.text)}</div>
                            </Fragment>
                          ))}
                        </div>
                      </>
                    ) : null}
                    {R.rUsedSuggest ? (
                      <>
                        <div style={{ fontSize: "14px", color: "#5a3d00", background: "#f7eccd", border: "1px solid #d9bf7a", padding: "8px 12px" }}>추천 논거를 사용했다. 추천 논거를 직접 다듬어 자기 말로 쓰면 더 좋다.</div>
                      </>
                    ) : null}
                    <div style={{ fontSize: "13px", color: "#4a3a28", lineHeight: "1.65" }}>승패는 게임 규칙에 따른 결과일 뿐 학습 성취의 절대 평가가 아니다. 근거를 어떻게 세우고 비교했는지가 더 중요하다.</div>
                  </div>
                  <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.5)", outlineOffset: "-7px", boxShadow: "0 10px 30px rgba(0,0,0,.45)", padding: "22px", display: "grid", gap: "10px", alignContent: "start" }}>
                    <div style={{ fontFamily: "'Song Myung',serif", color: "#8B0000", fontSize: "22px" }}>{I(R.ro?.name)}의 핵심 기능 정리</div>
                    <div style={{ fontSize: "16px", fontWeight: "700" }}>{I(R.ro?.one)}</div>
                    <div style={{ fontSize: "15px", lineHeight: "1.8" }}>{I(R.ro?.detail)}</div>
                    <div style={{ fontSize: "15px", lineHeight: "1.8" }}><b>관계</b>{" — "}{I(R.ro?.relation)}</div>
                    <div style={{ fontSize: "14px", lineHeight: "1.75", color: "#3d372f" }}>{"※ 기구의 기능과 위상은 시기에 따라 달라졌다. "}{I(R.ro?.status)}</div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: "16px" }}>
                  <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.5)", outlineOffset: "-7px", boxShadow: "0 10px 30px rgba(0,0,0,.45)", padding: "22px", display: "grid", gap: "6px", alignContent: "start" }}>
                    <div style={{ fontFamily: "'Song Myung',serif", color: "#8B0000", fontSize: "22px", marginBottom: "4px" }}>이번 판에 등장한 핵심 개념</div>
                    {L(R.rConcepts).map((c, $i) => (
                      <Fragment key={$i}>
                        <div style={{ display: "grid", gridTemplateColumns: "minmax(110px,150px) minmax(0,1fr)", gap: "10px", padding: "6px 0", borderBottom: "1px solid rgba(138,106,58,.4)" }}>
                          <b style={{ fontFamily: "'Song Myung',serif", fontSize: "15px" }}>{I(c?.name)}</b>
                          <span style={{ fontSize: "14px", lineHeight: "1.6" }}>{I(c?.desc)}</span>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                  <div style={{ background: "linear-gradient(#22150f,#120b08)", color: "#efe3c6", border: "1px solid #D4AF37", boxShadow: "0 0 0 4px #0e0806,0 0 0 5px rgba(212,175,55,.3)", padding: "22px", display: "grid", gap: "10px", alignContent: "start" }}>
                    <div style={{ fontFamily: "'Song Myung',serif", color: "#D4AF37", fontSize: "22px" }}>역사 속 실제</div>
                    <p style={{ margin: "0", lineHeight: "1.9", fontSize: "16px" }}>실제 연산군은 1504년 무렵 사간원과 홍문관을 혁파하고 경연을 중단하는 등 왕을 견제하는 기구를 없앴다. 1506년 중종반정 이후 이 기구들은 복구되었다.</p>
                    <p style={{ margin: "0", lineHeight: "1.8", fontSize: "14px", color: "#cdbd98" }}>이번 게임의 판정({I(R.ab?.name)}{" 폐지)은 공개된 규칙에 따른 계산 결과이며, 실제 역사와 다르다. 게임 속 상황 역시 가상 설정이며 역사적 사실이 아니다."}</p>
                    <label style={{ display: "grid", gap: "6px" }}>
                      <span style={{ fontFamily: "'Song Myung',serif", fontSize: "18px", color: "#f3e2b3" }}>성찰 질문 — 왕이 견제 기구를 없애려 한 이유는 무엇이고, 그 결과는 어땠을까?</span>
                      <textarea value={R.reflection ?? ''} onChange={R.onReflection} placeholder="자유롭게 생각을 적어 보세요. (채점하지 않습니다)" style={{ width: "100%", minHeight: "100px", padding: "10px 12px", border: "1px solid #D4AF37", background: "#fbf4e2", color: "#1A1A1A", fontSize: "15px", lineHeight: "1.65", resize: "vertical" }}></textarea>
                    </label>
                  </div>
                </div>
                <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.5)", outlineOffset: "-7px", boxShadow: "0 10px 30px rgba(0,0,0,.45)", padding: "22px", display: "grid", gap: "14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                    <div style={{ fontFamily: "'Song Myung',serif", color: "#8B0000", fontSize: "22px" }}>내용 점검 — 세 문항</div>
                    <b style={{ fontSize: "18px" }}>{I(R.quizScore)}</b>
                  </div>
                  {L(R.quiz).map((qz, $i) => (
                    <Fragment key={$i}>
                      <div style={{ display: "grid", gap: "8px", borderTop: "1px solid rgba(138,106,58,.45)", paddingTop: "10px" }}>
                        <div style={{ fontSize: "16px", fontWeight: "700" }}>{I(qz?.num)}{". "}{I(qz?.q)}</div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: "6px" }}>
                          {L(qz?.opts).map((op, $i) => (
                            <Fragment key={$i}>
                              <button onClick={op?.onClick} style={{ textAlign: "left", padding: "10px 12px", border: "1px solid #8a6a3a", background: `${S(op?.bg)}`, color: `${S(op?.fg)}`, fontSize: "15px", lineHeight: "1.5", cursor: "pointer", minHeight: "44px" }}>{I(op?.text)}</button>
                            </Fragment>
                          ))}
                        </div>
                        {qz?.answered ? (
                          <>
                            <div style={{ fontSize: "14px", lineHeight: "1.7", background: "#efe3c6", padding: "8px 12px" }}><b>{I(qz?.verdict)}</b>{" — "}{I(qz?.why)}</div>
                          </>
                        ) : null}
                      </div>
                    </Fragment>
                  ))}
                </div>
                <div style={{ background: "linear-gradient(160deg,#f6ecd6,#ecdfc2 60%,#e4d3b0)", color: "#1A1A1A", border: "1px solid #8a6a3a", outline: "1px solid rgba(138,106,58,.5)", outlineOffset: "-7px", boxShadow: "0 10px 30px rgba(0,0,0,.45)", padding: "22px", display: "grid", gap: "16px" }}>
                  <div style={{ display: "grid", gap: "4px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                      <div style={{ fontFamily: "'Song Myung',serif", color: "#8B0000", fontSize: "22px" }}>학습목표 점검 — 제도는 왜 바뀌는가</div>
                      <b style={{ fontSize: "18px" }}>{"선택형 "}{I(R.goalScore)}</b>
                    </div>
                    <div style={{ fontSize: "15px", lineHeight: "1.7", color: "#3d372f" }}>학습목표 2: 정치 제도는 시대적 맥락과 정치 상황에 따라 형성·변화함을 이해한다.</div>
                  </div>
                  <div style={{ display: "grid", gap: "4px" }}><div style={{ fontFamily: "'Song Myung',serif", fontSize: "19px", color: "#2E6B5E" }}>선택형</div></div>
                  {L(R.goalQuiz).map((qz, $i) => (
                    <Fragment key={$i}>
                      <div style={{ display: "grid", gap: "8px", borderTop: "1px solid rgba(138,106,58,.45)", paddingTop: "10px" }}>
                        <div style={{ fontSize: "16px", fontWeight: "700", lineHeight: "1.6" }}>{I(qz?.num)}{". "}{I(qz?.q)}</div>
                        {qz?.hasBox ? (
                          <>
                            <div style={{ fontSize: "15px", lineHeight: "1.75", background: "#fbf4e2", border: "1px solid #a88a5a", padding: "10px 14px" }}>{I(qz?.box)}</div>
                          </>
                        ) : null}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "6px" }}>
                          {L(qz?.opts).map((op, $i) => (
                            <Fragment key={$i}>
                              <button onClick={op?.onClick} style={{ textAlign: "left", padding: "10px 12px", border: "1px solid #8a6a3a", background: `${S(op?.bg)}`, color: `${S(op?.fg)}`, fontSize: "15px", lineHeight: "1.5", cursor: "pointer", minHeight: "44px" }}>{I(op?.text)}</button>
                            </Fragment>
                          ))}
                        </div>
                        {qz?.answered ? (
                          <>
                            <div style={{ fontSize: "14px", lineHeight: "1.7", background: "#efe3c6", padding: "8px 12px" }}><b>{I(qz?.verdict)}</b>{" — "}{I(qz?.why)}</div>
                          </>
                        ) : null}
                      </div>
                    </Fragment>
                  ))}
                  <div style={{ fontFamily: "'Song Myung',serif", fontSize: "19px", color: "#2E6B5E", borderTop: "2px solid #8a6a3a", paddingTop: "12px" }}>서술형</div>
                  {L(R.essays).map((es, $i) => (
                    <Fragment key={$i}>
                      <div style={{ display: "grid", gap: "8px" }}>
                        <div style={{ fontSize: "16px", fontWeight: "700", lineHeight: "1.6" }}>{I(es?.num)}{". "}{I(es?.q)}</div>
                        <div style={{ fontSize: "14px", color: "#4a3a28" }}>{I(es?.cond)}</div>
                        <textarea value={es?.value ?? ''} onChange={es?.onChange} placeholder="여기에 서술하세요." style={{ width: "100%", minHeight: "120px", padding: "12px", border: "1px solid #6b4f2a", background: "#fffdf6", color: "#1A1A1A", fontSize: "16px", lineHeight: "1.7", resize: "vertical" }}></textarea>
                        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "13px", color: "#4a3a28" }}>{I(es?.count)}자</span>
                          <button onClick={es?.toggle} style={{ padding: "8px 14px", border: "1px solid #8a6a3a", background: "#fbf4e2", color: "#1A1A1A", fontSize: "14px", cursor: "pointer", minHeight: "40px" }}>{I(es?.btn)}</button>
                        </div>
                        {es?.open ? (
                          <>
                            <div style={{ display: "grid", gap: "8px", background: "#efe3c6", border: "1px solid #c9b27a", padding: "12px 14px", fontSize: "15px", lineHeight: "1.75" }}>
                              <div><b>예시 답안</b>{" — "}{I(es?.model)}</div>
                              <div style={{ display: "grid", gap: "2px" }}>
                                <b>스스로 점검하기</b>
                                {L(es?.checks).map((ck, $i) => (
                                  <Fragment key={$i}>
                                    <div>{I(ck?.mark)}{" "}{I(ck?.text)}</div>
                                  </Fragment>
                                ))}
                              </div>
                            </div>
                          </>
                        ) : null}
                      </div>
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
                  <button onClick={R.retry} style={{ background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", border: "1px solid #D4AF37", boxShadow: "inset 0 0 0 2px #650606,inset 0 0 0 3px rgba(212,175,55,.45)", padding: "13px 26px", fontFamily: "'Song Myung',serif", fontSize: "18px", cursor: "pointer", minHeight: "50px" }}>다시 도전하기 (같은 기구)</button>
                  <button onClick={R.otherGame} style={{ background: "linear-gradient(#2a1a12,#140c09)", color: "#f3e2b3", border: "1px solid #D4AF37", padding: "13px 26px", fontFamily: "'Song Myung',serif", fontSize: "18px", cursor: "pointer", minHeight: "50px" }}>다른 기구·모드 선택하기</button>
                </div>
              </section>
            </>
          ) : null}
        </main>
        {R.previewOpen ? (
          <>
            <div onClick={R.closePreview} style={{ position: "fixed", inset: "0", background: "rgba(10,6,4,.75)", zIndex: "40", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px" }}>
              <div onClick={R.stop} style={{ width: "100%", maxWidth: "780px", maxHeight: "88vh", overflowY: "auto", background: "linear-gradient(160deg,#f6ecd6,#ecdfc2)", color: "#1A1A1A", border: "1px solid #D4AF37", outline: "1px solid rgba(138,106,58,.5)", outlineOffset: "-7px", padding: "22px", display: "grid", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <b style={{ flex: "1", fontFamily: "'Song Myung',serif", fontSize: "24px", color: "#8B0000", fontWeight: "400" }}>정치기구·개념 미리보기</b>
                  <button onClick={R.closePreview} style={{ padding: "8px 14px", border: "1px solid #8a6a3a", background: "#fbf4e2", color: "#1A1A1A", cursor: "pointer", minHeight: "40px" }}>닫기</button>
                </div>
                <div style={{ display: "flex", gap: "6px" }}>
                  {L(R.previewTabs).map((tb, $i) => (
                    <Fragment key={$i}>
                      <button onClick={tb?.onClick} style={{ padding: "8px 16px", border: `1px solid ${S(tb?.bd)}`, background: `${S(tb?.bg)}`, color: `${S(tb?.fg)}`, cursor: "pointer", fontFamily: "'Song Myung',serif", fontSize: "16px", minHeight: "40px" }}>{I(tb?.label)}</button>
                    </Fragment>
                  ))}
                </div>
                {R.previewOrgTab ? (
                  <>
                    <div style={{ display: "grid", gap: "0" }}>
                      {L(R.compareRows).map((r, $i) => (
                        <Fragment key={$i}>
                          <button onClick={r?.onClick} style={{ textAlign: "left", display: "flex", gap: "12px", alignItems: "center", padding: "10px 6px", border: "none", borderBottom: "1px solid rgba(138,106,58,.45)", background: "transparent", cursor: "pointer", color: "#1A1A1A" }} className="dc-hover-2">
                            <span style={{ width: "36px", height: "36px", flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 35% 30%,#a8201a,#6d0a06)", color: "#f8ecc8", fontFamily: "'Song Myung',serif", fontSize: "19px", boxShadow: "inset 0 0 0 2px rgba(212,175,55,.6)" }}>{I(r?.hanja)}</span>
                            <span style={{ minWidth: "0" }}>
                              <b style={{ fontFamily: "'Song Myung',serif", fontSize: "17px", fontWeight: "400" }}>{I(r?.name)}</b>
                              {" "}
                              <span style={{ fontSize: "12px", color: "#2E6B5E" }}>{I(r?.cat)}</span>
                              <br />
                              <span style={{ fontSize: "14px" }}>{I(r?.one)}</span>
                            </span>
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </>
                ) : null}
                {R.previewConceptTab ? (
                  <>
                    <div style={{ display: "grid", gap: "8px" }}>
                      <input value={R.conceptQ ?? ''} onChange={R.onConceptQ} placeholder="개념 검색" style={{ width: "100%", padding: "10px", border: "1px solid #8a6a3a", fontSize: "16px" }} />
                      {L(R.conceptList).map((c, $i) => (
                        <Fragment key={$i}>
                          <div style={{ padding: "8px 4px", borderBottom: "1px solid rgba(138,106,58,.45)" }}>
                            <b style={{ fontFamily: "'Song Myung',serif", fontSize: "17px", color: "#8B0000", fontWeight: "400" }}>{I(c?.name)}</b>
                            <div style={{ fontSize: "15px", lineHeight: "1.7" }}>{I(c?.desc)}</div>
                            <div style={{ fontSize: "13px", color: "#2E6B5E" }}>{"관련 기구: "}{I(c?.link)}</div>
                          </div>
                        </Fragment>
                      ))}
                      {R.noConcept ? (
                        <>
                          <div style={{ fontSize: "15px" }}>검색 결과가 없습니다.</div>
                        </>
                      ) : null}
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
        {R.modalOpen ? (
          <>
            <div onClick={R.closeOrg} style={{ position: "fixed", inset: "0", background: "rgba(10,6,4,.75)", zIndex: "50", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px" }}>
              <div onClick={R.stop} style={{ width: "100%", maxWidth: "700px", maxHeight: "88vh", overflowY: "auto", background: "linear-gradient(160deg,#fbf4e2,#ecdfc2)", color: "#1A1A1A", border: "1px solid #8B0000", outline: "1px solid rgba(139,0,0,.4)", outlineOffset: "-7px", padding: "22px", display: "grid", gap: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div role="img" aria-label={R.mo?.name} style={{ width: "72px", height: "72px", flex: "none", background: `#3a2a1c url(${S(R.moPortrait)}) 50% 15%/cover no-repeat`, border: "2px solid #D4AF37" }}></div>
                  <div style={{ flex: "1", minWidth: "0" }}>
                    <div style={{ fontFamily: "'Song Myung',serif", fontSize: "26px", color: "#8B0000" }}>{I(R.mo?.name)}</div>
                    <div style={{ fontSize: "13px" }}>{I(R.mo?.cat)}{" · "}{I(R.mo?.title)}</div>
                  </div>
                  <button onClick={R.closeOrg} style={{ padding: "8px 14px", border: "1px solid #8a6a3a", background: "#fbf4e2", color: "#1A1A1A", cursor: "pointer", minHeight: "40px" }}>닫기</button>
                </div>
                {L(R.moInfo).map((m, $i) => (
                  <Fragment key={$i}>
                    <div style={{ borderTop: "1px solid rgba(138,106,58,.45)", paddingTop: "6px" }}>
                      <div style={{ fontFamily: "'Song Myung',serif", fontSize: "15px", color: "#2E6B5E" }}>{I(m?.label)}</div>
                      <div style={{ fontSize: "15px", lineHeight: "1.75" }}>{I(m?.text)}</div>
                    </div>
                  </Fragment>
                ))}
                <div style={{ fontSize: "14px", lineHeight: "1.7", background: "rgba(212,175,55,.12)", border: "1px dashed #8a6a3a", padding: "8px 12px" }}>이 기구가 왜 필요한지는 스스로 생각해 보세요. 토론 중 [숙의 청하기]로 관원들과 의논할 수 있습니다.</div>
              </div>
            </div>
          </>
        ) : null}
        {R.councilOpen ? (
          <>
            <div style={{ position: "fixed", inset: "0", background: "rgba(10,6,4,.8)", zIndex: "55", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px" }}>
              <div style={{ width: "100%", maxWidth: "620px", maxHeight: "88vh", overflowY: "auto", background: "linear-gradient(160deg,#fbf4e2,#ecdfc2)", color: "#1A1A1A", border: "1px solid #D4AF37", outline: "1px solid rgba(46,107,94,.5)", outlineOffset: "-7px", padding: "24px", display: "grid", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <b style={{ flex: "1", fontFamily: "'Song Myung',serif", fontSize: "24px", color: "#2E6B5E", fontWeight: "400" }}>{"숙의(熟議) — "}{I(R.councilTeam)}{" · "}{I(R.councilOrg)}</b>
                  <span style={{ fontSize: "26px", fontWeight: "700", fontVariantNumeric: "tabular-nums", color: "#8B0000" }}>{I(R.councilLeft)}</span>
                </div>
                <div style={{ fontSize: "15px", lineHeight: "1.7" }}>토론이 멈춰 있습니다. 관원들에게 무엇이든 물어보세요. 우리 기구뿐 아니라 다른 기구의 기능, 두 기구의 차이, 히든 미션을 이룰 방법까지 함께 의논합니다.</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "44vh", overflowY: "auto", background: "rgba(20,12,9,.06)", padding: "10px", border: "1px solid rgba(138,106,58,.4)" }}>
                  {L(R.councilChat).map((m, $i) => (
                    <Fragment key={$i}>
                      <div style={{ display: "flex", justifyContent: `${S(m?.al)}` }}>
                        <div style={{ maxWidth: "86%", padding: "8px 12px", borderRadius: "10px", background: `${S(m?.bg)}`, border: `1px solid ${S(m?.bd)}`, color: "#1A1A1A" }}>
                          <div style={{ fontSize: "12px", fontWeight: "700", color: "#2E6B5E", fontFamily: "'Song Myung',serif" }}>{I(m?.who)}</div>
                          <div style={{ fontSize: "15px", lineHeight: "1.7" }}>{I(m?.text)}</div>
                        </div>
                      </div>
                    </Fragment>
                  ))}
                </div>
                {R.councilLocalInput ? (
                  <>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {L(R.councilQs).map((c, $i) => (
                        <Fragment key={$i}>
                          <button onClick={c?.onClick} style={{ padding: "6px 10px", border: "1px solid #8a6a3a", background: "#fbf4e2", color: "#1A1A1A", fontSize: "13px", cursor: "pointer", minHeight: "34px" }}>{I(c?.q)}</button>
                        </Fragment>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input value={R.councilDraft ?? ''} onChange={R.onCouncilDraft} placeholder="관원에게 물을 말 (예: 사헌부와 우리는 무엇이 다른가?)" style={{ flex: "1", minWidth: "0", padding: "10px 12px", border: "1px solid #6b4f2a", fontSize: "15px" }} />
                      <button onClick={R.sendCouncil} style={{ flex: "none", padding: "10px 16px", border: "1px solid #D4AF37", background: "#2E6B5E", color: "#F5F2EB", cursor: "pointer", fontFamily: "'Song Myung',serif", fontSize: "16px", minHeight: "44px", whiteSpace: "nowrap" }}>묻기</button>
                    </div>
                  </>
                ) : null}
                {R.isRemote ? (
                  <>
                    <div style={{ fontSize: "14px", color: "#4a3a28" }}>이 숙의는 해당 모둠의 기기에서 진행 중입니다.</div>
                  </>
                ) : null}
                <div style={{ textAlign: "right" }}>
                  <button onClick={R.closeCouncil} style={{ padding: "10px 18px", border: "1px solid #D4AF37", background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", cursor: "pointer", fontFamily: "'Song Myung',serif", fontSize: "17px", minHeight: "44px" }}>숙의 마치고 돌아가기</button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {R.missionModal ? (
          <>
            <div style={{ position: "fixed", inset: "0", background: "rgba(10,6,4,.92)", zIndex: "58", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px" }}>
              <div style={{ width: "100%", maxWidth: "460px", background: "linear-gradient(160deg,#fbf4e2,#ecdfc2)", color: "#1A1A1A", border: "1px solid #D4AF37", outline: "1px solid rgba(139,0,0,.4)", outlineOffset: "-7px", padding: "26px", display: "grid", gap: "14px", textAlign: "center" }}>
                <div style={{ fontFamily: "'Song Myung',serif", fontSize: "24px", color: "#8B0000" }}>{"비밀 어명 — "}{I(R.missionModalTeam)}</div>
                <div style={{ fontSize: "13px", color: "#4a3a28" }}>다른 모둠은 화면을 보지 마세요.</div>
                <div style={{ fontFamily: "'Song Myung',serif", fontSize: "22px", lineHeight: "1.6" }}>{I(R.missionModalText)}</div>
                <button onClick={R.closeMission} style={{ justifySelf: "center", padding: "10px 20px", border: "1px solid #D4AF37", background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", cursor: "pointer", fontFamily: "'Song Myung',serif", fontSize: "17px", minHeight: "44px" }}>확인하고 닫기</button>
              </div>
            </div>
          </>
        ) : null}
        {R.confirmOpen ? (
          <>
            <div style={{ position: "fixed", inset: "0", background: "rgba(10,6,4,.75)", zIndex: "60", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px" }}>
              <div style={{ width: "100%", maxWidth: "440px", background: "linear-gradient(160deg,#fbf4e2,#ecdfc2)", color: "#1A1A1A", border: "1px solid #D4AF37", outline: "1px solid rgba(139,0,0,.4)", outlineOffset: "-7px", padding: "24px", display: "grid", gap: "14px" }}>
                <b style={{ fontFamily: "'Song Myung',serif", fontSize: "24px", color: "#8B0000", fontWeight: "400" }}>새 게임을 시작할까요?</b>
                <div style={{ fontSize: "15px", lineHeight: "1.7" }}>지금까지 선택한 기구, 작성한 논거, 토론 기록이 모두 지워집니다.</div>
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", flexWrap: "wrap" }}>
                  <button onClick={R.cancelReset} style={{ padding: "10px 16px", border: "1px solid #8a6a3a", background: "#fbf4e2", color: "#1A1A1A", cursor: "pointer", fontSize: "15px", minHeight: "44px" }}>취소</button>
                  <button onClick={R.doReset} style={{ padding: "10px 18px", border: "1px solid #D4AF37", background: "linear-gradient(#9b1010,#650606)", color: "#f8ecc8", cursor: "pointer", fontFamily: "'Song Myung',serif", fontSize: "17px", minHeight: "44px" }}>새 게임 시작</button>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    );
  }
}
