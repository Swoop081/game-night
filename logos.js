/* =================== NAME THAT LOGO ===================
   A team logo with no words on the TV. Everyone types the team on their phone at the same time.
   Faster = more points, first right gets a bonus. Hidden catch-up: a very fast answer from someone who is
   ahead sends them to the penalty box at the start of the next logo, and spamming wrong guesses does too.
   The rules screen deliberately does not mention it. */
(function(){
const CFG={n:12,secs:20,lg:"both",easy:1};
try{const j=JSON.parse(localStorage.getItem("gn.lg")||"null");if(j)Object.assign(CFG,j)}catch(e){}
const saveCfg=()=>{try{localStorage.setItem("gn.lg",JSON.stringify(CFG))}catch(e){}};
/* hidden penalty box tuning */
const BOX={fastFrac:.35,fastSecs:5,spamN:3,spamWindow:8000,spamSecs:8};
const FONT='"Oxanium","Big Shoulders Display",Impact,sans-serif';
const $$=id=>document.getElementById(id);
const E=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const DATA=window.LOGO_DATA||[];

const css=`
#lg,#lgSetup{background:radial-gradient(110% 90% at 50% 0%,#1d3a66 0%,#0d1c38 55%,#040913 100%);position:absolute;overflow:hidden;--stage-2:#12294a;--stage-3:#1c3a68;--line:#2f5a99;--gold:#ffb23f;--gold-deep:#d98900;--muted:#9fb6dc}
#lg>*,#lgSetup>*{position:relative;z-index:2}
#lg{padding:0;gap:0}
#lg .floorbar{padding:1.2vmin 2vmin;gap:2vmin;flex:none}
#lg .brand{font-family:${FONT};letter-spacing:.2em;font-size:clamp(.8rem,2vmin,1.2rem)}
#lg .btn,#lgSetup .btn{border-radius:0;border:0;box-shadow:none;font-family:${FONT};letter-spacing:.14em;text-transform:uppercase}
#lg .btn.ghost,#lgSetup .btn.ghost{background:rgba(0,0,0,.4)}
#lg .btn.gold,#lgSetup .btn.gold{background:#ff7a1a;color:#fff}
#lgSetup .topbar h2{color:#ff9a45}
#lgStage{flex:1;min-height:0;display:flex;flex-direction:column;align-items:stretch;gap:1.2vmin;padding:1.2vmin 2.4vmin 1.6vmin}
.lghud{flex:none;display:flex;align-items:center;justify-content:space-between;gap:2vmin;font-family:${FONT};letter-spacing:.2em;text-transform:uppercase;font-weight:800;color:#bcd0f0;font-size:clamp(.8rem,2.2vmin,1.3rem)}
.lgclock{font-family:${FONT};font-weight:800;font-size:clamp(1.8rem,7vmin,4rem);line-height:1;color:#fff;font-variant-numeric:tabular-nums;min-width:2.4ch;text-align:center}
.lgclock.low{background:#e5173f;padding:0 .25em}
.lgleague{padding:.15em .7em;background:#ff7a1a;color:#fff;font-weight:900}
.lgmain{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.6vmin;text-align:center}
.lgcard{background:#fff;border-radius:3vmin;padding:2.4vmin;display:grid;place-items:center;box-shadow:0 0 0 .8vmin rgba(255,122,26,.9),0 2vmin 6vmin rgba(0,0,0,.55);width:min(46vh,70vw);height:min(46vh,70vw)}
.lgcard img{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;display:block}
.lgcard.dim img{opacity:.92}
.lghint{min-height:1.4em;font-family:${FONT};font-weight:900;color:#ffb23f;letter-spacing:.35em;font-size:clamp(1.2rem,4vmin,2.6rem);white-space:pre}
.lgans{font-family:${FONT};font-weight:900;text-transform:uppercase;color:#fff;font-size:clamp(1.8rem,7vmin,4.4rem);line-height:1}
.lgsub{font-family:${FONT};font-weight:800;text-transform:uppercase;letter-spacing:.2em;color:#bcd0f0;font-size:clamp(.8rem,2.4vmin,1.4rem)}
.lgbig{font-family:${FONT};font-weight:900;text-transform:uppercase;color:#fff;font-size:clamp(2rem,9vmin,6rem);line-height:1}
.lgplayers{flex:none;display:flex;gap:.9vmin;justify-content:center;flex-wrap:wrap}
.lgpc{display:flex;align-items:center;gap:.9vmin;padding:.5vmin 1.2vmin .5vmin .5vmin;background:rgba(0,0,0,.45);border-bottom:.5vmin solid var(--pc);font-family:${FONT};font-weight:800;text-transform:uppercase;color:#fff;font-size:clamp(.65rem,1.9vmin,1.1rem);letter-spacing:.06em;white-space:nowrap}
.lgpc img,.lgpc .ini{width:4.6vmin;height:4.6vmin;object-fit:cover;background:#fff;color:#05050f;display:flex;align-items:center;justify-content:center;font-weight:900;flex:none}
.lgpc .s{color:#ffb23f}
.lgpc em{font-style:normal;padding:0 .5em;background:#2a8a4a;color:#fff}
.lgpc.ok{background:rgba(42,138,74,.5)}
.lgpc.box{background:#e5173f}
.lgpc.box em{background:#fff;color:#e5173f}
.lgrank{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:.8vmin;width:min(1100px,100%);max-height:52vh;overflow:auto}
.lgrow{display:flex;align-items:center;gap:1.2vmin;padding:.7vmin 1.4vmin .7vmin .7vmin;background:rgba(0,0,0,.45);border-left:.7vmin solid var(--pc);font-family:${FONT};font-weight:800;text-transform:uppercase;color:#fff;font-size:clamp(.8rem,2.4vmin,1.5rem)}
.lgrow img,.lgrow .ini{width:5vmin;height:5vmin;object-fit:cover;background:#fff;color:#05050f;display:flex;align-items:center;justify-content:center;font-weight:900;flex:none}
.lgrow b{text-align:left;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lgrow .n{color:#ffb23f}.lgrow .d{color:#7dff9b;min-width:3.6ch;text-align:right}
.lgrow.win{background:#ff7a1a}.lgrow.win .n{color:#fff}
#playLG{background:linear-gradient(160deg,#1d3a66,#040913)!important;border-color:#ff7a1a!important}
#playLG .lgart{display:flex;gap:6px;align-items:center;justify-content:center;padding:8px 10px;width:100%}
#playLG .lgart img{width:30%;aspect-ratio:1;background:#fff;border-radius:10px;padding:3px;object-fit:contain}
#lgSetup .rules li{margin:.3em 0}
.lgcard.sm{width:min(30vh,60vw);height:min(30vh,60vw);padding:1.6vmin}
.portrait .lgcard{width:min(40vh,80vw);height:min(40vh,80vw)}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const hub=document.querySelector(".games");if(!hub||!DATA.length)return;
const tile=document.createElement("button");tile.className="game live";tile.id="playLG";
tile.innerHTML=`<span class="art"><span class="lgart"><img alt="" src="logos/nba-chi.svg"><img alt="" src="logos/nhl-bos.svg"><img alt="" src="logos/nba-mia.svg"></span><span class="pill">Play</span></span><h2>Name That Logo</h2><p>No words, just the logo. Type the team.</p>`;
hub.insertBefore(tile,hub.children[1]||null);
const hn=hub.children.length;hub.classList.remove("five","six","seven");if(hn>=7)hub.classList.add("seven");
const app=$("app");
const secS=document.createElement("section");secS.className="screen";secS.id="lgSetup";secS.hidden=true;
const sec=document.createElement("section");sec.className="screen";sec.id="lg";sec.hidden=true;
app.insertBefore(secS,$("overlay"));app.insertBefore(sec,$("overlay"));
sec.innerHTML=`<div class="floorbar"><span class="brand">GAME NIGHT<small>NAME THAT LOGO</small></span><span class="spacer"></span><button class="btn ghost" id="lgQuit">Quit</button></div><div id="lgStage"></div>`;
tile.onclick=()=>{ac();openSetup()};
$("lgQuit").onclick=()=>confirmSheet("Quit this game?","Everyone will be back in the lobby.","Quit",()=>{closeOverlay();endGame();show("hub")});

function openSetup(){
  secS.innerHTML=`<div class="topbar"><button class="btn ghost" id="lgBack">← Back</button><h2>Name That Logo</h2><button class="btn gold" id="lgStart">Start game</button></div>
  <div class="setup-grid"><div class="panel">
    <div class="field"><span class="eyebrow">How to play</span><ul class="rules">
      <li>A team logo appears on the TV with the name taken out. Everybody <b>types the team on their phone</b>. Nickname or city both count.</li>
      <li>The quicker you get it, the more points. The first correct answer gets a bonus.</li>
      <li>Wrong guesses are free, but no spamming. Most points after the last logo wins. 1 to 20 players.</li></ul></div>
    <div class="field"><span class="eyebrow">Logos</span><div class="seg" id="lgNSeg"></div></div>
    <div class="field"><span class="eyebrow">Seconds per logo</span><div class="seg" id="lgSecSeg"></div></div>
    <div class="field"><span class="eyebrow">League</span><div class="seg" id="lgLgSeg"></div></div>
    <div class="field"><span class="eyebrow">Teams</span><div class="seg" id="lgEasySeg"></div></div>
    <div class="field"><span class="eyebrow">Sound</span><div class="seg" id="lgSoundSeg"></div></div>
  </div><div class="panel"><span class="eyebrow">Players</span><div id="lgPlayers" class="hlsetup"><div class="note">Join with your phones. Up to 20 players.</div></div></div></div>`;
  seg($("lgNSeg"),[8,12,16,24],()=>CFG.n,v=>{CFG.n=v;saveCfg()},v=>String(v));
  seg($("lgSecSeg"),[15,20,30],()=>CFG.secs,v=>{CFG.secs=v;saveCfg()},v=>v+"s");
  seg($("lgLgSeg"),["both","NBA","NHL"],()=>CFG.lg,v=>{CFG.lg=v;saveCfg()},v=>v==="both"?"Both":v);
  seg($("lgEasySeg"),[1,0],()=>CFG.easy,v=>{CFG.easy=v;saveCfg()},v=>v?"Well known":"All teams");
  seg($("lgSoundSeg"),[true,false],()=>S.prefs.sound,v=>S.prefs.sound=v,onOff);
  $("lgBack").onclick=()=>show("hub");$("lgStart").onclick=()=>{ac();startGame()};
  show("lgSetup");
}

/* ---------- answer checking ---------- */
const nm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/&/g," and ").replace(/\bst\b\.?/g,"saint").replace(/[^a-z0-9 ]/g," ").replace(/\b(the|a|an|fc)\b/g," ").replace(/\s+/g," ").trim();
const lev=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++)d[i]=[i];for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
function isRight(text,t){
  const h=nm(text);if(!h)return false;
  for(const alt of t.a){
    const a=nm(alt);if(!a)continue;
    if(h===a)return true;
    if(/^\d+$/.test(a))continue;
    if(a.length>=4&&(" "+h+" ").includes(" "+a+" ")&&h.length<=a.length+14)return true;
    const tol=a.length>=9?2:a.length>=5?1:0;
    if(tol&&lev(h,a)<=tol)return true;
  }
  return false;
}
const mask=(name,first)=>name.split(" ").map(w=>w.split("").map((c,i)=>(first&&i===0)?c.toUpperCase():"_").join(" ")).join("   ");

/* ---------- deck (avoids repeating logos from recent games) ---------- */
let SEEN=null;
const seenLoad=()=>{if(SEEN)return SEEN;try{SEEN=new Set(JSON.parse(localStorage.getItem("gn.lg.seen")||"[]"))}catch(e){SEEN=new Set()}return SEEN};
const seenSave=()=>{try{localStorage.setItem("gn.lg.seen",JSON.stringify([...SEEN].slice(-200)))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function buildDeck(){
  let pool=DATA.filter(t=>(CFG.lg==="both"||t.lg===CFG.lg)&&(!CFG.easy||t.e));
  if(pool.length<CFG.n)pool=DATA.filter(t=>CFG.lg==="both"||t.lg===CFG.lg);
  const seen=seenLoad();
  let fresh=pool.filter(t=>!seen.has(t.f));
  if(fresh.length<Math.min(CFG.n,pool.length)){pool.forEach(t=>seen.delete(t.f));fresh=pool}
  const deck=shuf(fresh).slice(0,CFG.n);
  deck.forEach(t=>seen.add(t.f));seenSave();
  return deck;
}

/* ---------- state ---------- */
const LG={players:[],ph:"idle",round:0,deck:[],cur:null,left:0,t0:0,sn:0,T:[],tm:null,last:0,first:null,winner:null};
const clearT=()=>{LG.T.forEach(clearTimeout);LG.T=[];clearInterval(LG.tm);LG.tm=null};
const later=(fn,ms)=>{LG.T.push(setTimeout(fn,ms))};
const phase=p=>{LG.ph=p;LG.sn++};
function endGame(){clearT();LG.ph="idle"}
const av=p=>{try{return avatarSrc(p.slot)}catch(e){return ""}};
const avEl=p=>`<img alt="" src="${esc(av(p))}" onerror="this.outerHTML='<span class=ini>${esc((p.name||"?").charAt(0).toUpperCase())}</span>'">`;
const stage=h=>{$("lgStage").innerHTML=h};
const sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
const byPid=pid=>LG.players.find(p=>p.pid===pid);
const boxLeft=p=>Math.max(0,Math.ceil((p.boxUntil-Date.now())/1000));
const inBox=p=>p.boxUntil>Date.now();

function startGame(){
  const L=window.LINK&&LINK.pull?LINK.pull(1,20):null;
  if(!L||L.length<1){
    openOverlay(`<span class="eyebrow">Name That Logo</span><h2>Need players</h2><p class="score">Press Join with phones on the main menu and scan the code. Up to 20 players.</p><div class="row"><button class="btn gold" id="lgOk">OK</button></div>`);
    $("lgOk").onclick=closeOverlay;return;
  }
  begin(L.slice(0,20).map((p,i)=>({name:p.name,color:DISTINCT[i%DISTINCT.length],slot:i,pid:p.pid,cpu:false})));
}
function begin(list){
  save();show("lg");clearT();
  LG.players=list.map(p=>({...p,score:0,done:false,pts:0,fb:"",fbT:0,wrong:[],boxUntil:0,boxNext:0,hits:0,rt:0}));
  LG.deck=buildDeck();LG.round=0;LG.winner=null;
  phase("intro");
  stage(`<div class="lgmain"><div class="lgsub">Name That Logo</div><div class="lgbig">${LG.deck.length} logos</div><div class="lgsub">No names. Type the team on your phone.</div></div>`);
  sfx("go");
  later(nextRound,3200);
}

/* ---------- rounds ---------- */
function nextRound(){
  clearT();
  if(LG.round>=LG.deck.length)return finish();
  LG.cur=LG.deck[LG.round];LG.round++;
  LG.left=CFG.secs;LG.t0=Date.now();LG.last=Date.now();LG.first=null;
  const now=Date.now();
  LG.players.forEach(p=>{p.done=false;p.pts=0;p.fb="";p.wrong=[];p.rt=0;if(p.boxNext){p.boxUntil=now+p.boxNext*1000;p.boxNext=0}else p.boxUntil=0});
  phase("ask");
  stage(`<div class="lghud"><span>Logo ${LG.round} of ${LG.deck.length}</span><span class="lgclock" id="lgClock">${CFG.secs}</span><span class="lgleague">${LG.cur.lg}</span></div>
    <div class="lgmain"><div class="lgcard"><img id="lgImg" alt="" src="logos/${LG.cur.f}"></div><div class="lghint" id="lgHint"> </div>
      <div class="row"><button class="btn ghost" id="lgSkip">Skip</button></div></div>
    <div class="lgplayers" id="lgPlayers2"></div>`);
  $("lgSkip").onclick=()=>reveal();
  paintChips();
  LG.tm=setInterval(tick,100);
  sfx("go");
  preload();
}
function preload(){const n=LG.deck[LG.round];if(n){const i=new Image();i.src="logos/"+n.f}}
function chipsHTML(sorted,delta){
  const P=sorted?LG.players.slice().sort((a,b)=>b.score-a.score):LG.players;
  return P.map(p=>{
    const b=LG.ph==="ask"&&inBox(p);
    return `<div class="lgpc${p.done?" ok":""}${b?" box":""}" style="--pc:${p.color}">${avEl(p)}<b>${E(p.name)}</b><span class="s">${p.score}</span>${b?`<em>BOX ${boxLeft(p)}</em>`:p.done?`<em>+${p.pts}</em>`:""}</div>`}).join("");
}
function paintChips(){const e=$("lgPlayers2");if(e)e.innerHTML=chipsHTML(LG.ph!=="ask",LG.ph==="reveal")}
function tick(){
  if(LG.ph!=="ask")return;
  const now=Date.now();LG.left=Math.max(0,LG.left-(now-LG.last)/1000);LG.last=now;
  const c=$("lgClock");if(c){c.textContent=Math.ceil(LG.left);c.classList.toggle("low",LG.left<=5)}
  const h=$("lgHint");
  if(h){const el=CFG.secs-LG.left;h.textContent=el>=CFG.secs*.8?mask(LG.cur.a[0],true):el>=CFG.secs*.5?mask(LG.cur.a[0],false):" "}
  LG.players.forEach(p=>{if(p.fb&&now>p.fbT)p.fb=""});
  paintChips();
  if(LG.left<=0)return reveal();
  if(LG.players.every(p=>p.done))reveal(1);
}
function reveal(quick){
  if(LG.ph!=="ask")return;
  clearT();phase("reveal");
  const t=LG.cur,got=LG.players.filter(p=>p.done).length;
  sfx(got?"ok":"buzz");
  stage(`<div class="lghud"><span>Logo ${LG.round} of ${LG.deck.length}</span><span class="lgclock" id="lgClock">${quick?"":""}</span><span class="lgleague">${t.lg}</span></div>
    <div class="lgmain"><div class="lgcard sm"><img alt="" src="logos/${t.f}"></div><div class="lgans">${E(t.a[1]||t.a[0])}</div><div class="lgsub">${got} of ${LG.players.length} got it</div>
      <div class="row"><button class="btn gold" id="lgNext">${LG.round>=LG.deck.length?"Final scores":"Next logo"}</button></div></div>
    <div class="lgplayers" id="lgPlayers2"></div>`);
  paintChips();
  $("lgNext").onclick=()=>{clearT();nextRound()};
  setTimeout(()=>{const b=$("lgNext");b&&b.focus({preventScroll:true})},60);
  later(nextRound,5200);
}

/* ---------- guessing ---------- */
function guess(p,text){
  if(LG.ph!=="ask"||p.done)return;
  if(inBox(p)){p.fb="Penalty box. Wait it out.";p.fbT=Date.now()+1500;return}
  const s=String(text||"").slice(0,40);if(!s.trim())return;
  const now=Date.now(),el=(now-LG.t0)/1000;
  if(isRight(s,LG.cur)){
    const base=Math.round(50+50*LG.left/CFG.secs),bonus=LG.first?0:25;
    if(!LG.first)LG.first=p;
    p.pts=base+bonus;p.score+=p.pts;p.done=true;p.hits++;p.rt=el;
    p.fb="Correct! +"+p.pts+(bonus?" (first)":"");p.fbT=now+60000;
    /* hidden catch-up: fast answer from someone ahead of the pack sits out the start of the next logo */
    const others=LG.players.filter(q=>q!==p),avg=others.length?others.reduce((a,q)=>a+q.score-(q.done?q.pts:0),0)/others.length:0;
    const before=p.score-p.pts;
    if(LG.players.length>1&&el<=CFG.secs*BOX.fastFrac&&before>avg&&LG.round<LG.deck.length)p.boxNext=BOX.fastSecs;
    sfx("ok");
  }else{
    p.wrong=p.wrong.filter(t=>now-t<BOX.spamWindow);p.wrong.push(now);
    if(p.wrong.length>=BOX.spamN){p.wrong=[];p.boxUntil=now+BOX.spamSecs*1000;p.fb="";sfx("buzz")}
    else{p.fb="Not quite";p.fbT=now+1800}
  }
}

/* ---------- results ---------- */
function finish(){
  clearT();phase("end");
  const order=LG.players.slice().sort((a,b)=>b.score-a.score||b.hits-a.hits);
  const w=order[0];LG.winner=w;
  window.LB&&LB.record("lg",LG.players.map(p=>({name:p.name,color:p.color,score:p.score,win:p===w})));
  stage(`<div class="lgmain" style="justify-content:flex-start"><div class="lgsub">Name That Logo · final</div><div class="lgbig">${LG.players.length===1?"You scored "+w.score:E(w.name)+" wins"}</div>
    <div class="lgrank">${order.map((p,i)=>`<div class="lgrow${p===w&&LG.players.length>1?" win":""}" style="--pc:${p.color}">${avEl(p)}<b>${i+1}. ${E(p.name)}</b><span class="n">${p.score}</span><span class="d">${p.hits}/${LG.deck.length}</span></div>`).join("")}</div>
    <div class="row"><button class="btn" id="lgMenu">Game Night menu</button><button class="btn gold" id="lgAgain">Play again</button></div></div>`);
  confetti&&confetti([w.color,"#ff7a1a","#fffdf6"]);sfx("win");
  $("lgMenu").onclick=()=>{stopConfetti();endGame();show("hub")};
  $("lgAgain").onclick=()=>{stopConfetti();begin(LG.players.map(p=>({name:p.name,color:p.color,slot:p.slot,pid:p.pid,cpu:false})))};
  setTimeout(()=>{const b=$("lgAgain");b&&b.focus({preventScroll:true})},60);
}

/* ---------- phone companion ---------- */
const active=()=>{const e=$("lg");return !!e&&!e.hidden&&LG.players.length>0};
function sceneFor(ph){
  const sc=LG.players.map(q=>({n:q.name,s:q.score,c:q.color,on:q.done&&LG.ph==="ask"?1:0,pid:q.pid,av:av(q)}));
  const me=byPid(ph.pid);
  const base={th:"lg",scores:sc,btns:[],sn:LG.sn,me:0};
  if(!me)return {...base,head:{e:"Name That Logo",t:"Watch the TV",s:"You'll be in the next game"}};
  const e=LG.round?`Logo ${LG.round} of ${LG.deck.length}`:"Name That Logo";
  const P=LG.ph;
  if(P==="end")return {...base,head:{e:"Game over",t:LG.winner===me?"YOU WIN!":LG.winner.name+" wins",s:"You scored "+me.score}};
  if(P==="reveal")return {...base,head:{e:"The answer",t:LG.cur.a[1]||LG.cur.a[0],s:me.done?"+"+me.pts+" points":"No points this time"}};
  if(P==="ask"){
    if(inBox(me))return {...base,me:1,head:{e:"PENALTY BOX",t:"Sit tight",s:"Back in "+boxLeft(me)+" seconds"},clock:String(Math.ceil(LG.left))};
    if(me.done)return {...base,me:1,head:{e,t:"Locked in",s:"+"+me.pts+" points. Waiting for the others"},clock:String(Math.ceil(LG.left))};
    return {...base,me:1,head:{e,t:"Name this team",s:LG.cur.lg+" logo. Look at the TV"},clock:String(Math.ceil(LG.left)),inp:{ph:"Type the team"},fb:me.fb||""};
  }
  return {...base,head:{e:"Name That Logo",t:"Get ready",s:"Look at the TV"}};
}
function act(){}
function text(p,v){const me=byPid(p.pid);if(me)guess(me,v)}
window.__LG={LG,CFG,sceneFor,act,text,active,isRight,guess,DATA};
})();
