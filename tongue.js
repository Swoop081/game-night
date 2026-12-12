/* =================== TONGUE TWISTER ===================
   Pure TV game. A grid of 8 pictures whose names sound alike. Everyone shouts the grid at the TV, in order.
   Five rounds per word set, getting more mixed up each time (1/5 .. 5/5). No scoring, no phones, no voice detection.
   Remote friendly: OK / Enter starts and advances. */
(function(){
const ICONS=window.TT_ICONS,SETS=window.TT_SETS;
if(!ICONS||!SETS)return;
const CFG={pace:1.0};
try{const j=JSON.parse(localStorage.getItem("gn.tt")||"null");if(j&&typeof j.pace==="number")CFG.pace=j.pace}catch(e){}
const saveCfg=()=>{try{localStorage.setItem("gn.tt",JSON.stringify(CFG))}catch(e){}};
const FONT='"Oxanium","Big Shoulders Display",Impact,sans-serif';
const $$=id=>document.getElementById(id);

const css=`
#tt,#ttSetup{background:radial-gradient(110% 90% at 50% 0%,#4a2a8a 0%,#231552 55%,#0a0720 100%);position:absolute;overflow:hidden}
#tt .btn,#ttSetup .btn{border-radius:0;border:0;box-shadow:none;font-family:${FONT};letter-spacing:.14em;text-transform:uppercase}
#tt .btn.ghost,#ttSetup .btn.ghost{background:rgba(0,0,0,.4)}
#tt .btn.gold,#ttSetup .btn.gold{background:#33d17a;color:#06260f}
#tt .floorbar{padding:1.2vmin 2vmin;gap:2vmin;flex:none}
#tt .brand{font-family:${FONT};letter-spacing:.2em;font-size:clamp(.8rem,2vmin,1.2rem)}
#ttStage{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vmin;padding:0 2vmin 3vmin}
.ttround{font-family:${FONT};font-weight:900;color:#fff;font-size:clamp(2rem,8vmin,5rem);line-height:1;letter-spacing:.04em;text-shadow:0 .6vmin 0 rgba(0,0,0,.45)}
.ttpaper{background:#f6f3ec;padding:1.6vmin;border-radius:1.6vmin;box-shadow:0 2vmin 6vmin rgba(0,0,0,.55);width:min(92vw,calc((100vh - 34vmin) * 1.9));position:relative}
.ttgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:1.2vmin}
.ttcell{background:#fff;border:.45vmin solid #222;aspect-ratio:1;display:grid;place-items:center;padding:.8vmin;box-sizing:border-box;position:relative;transition:transform .12s,box-shadow .12s,border-color .12s}
.ttcell svg{width:100%;height:100%;display:block}
.ttcell.on{border-color:#22c55e;box-shadow:0 0 0 1vmin #22c55e,0 0 5vmin rgba(34,197,94,.9);transform:scale(1.07);z-index:2}
.ttcell.past{opacity:.55}
.ttcount{position:absolute;inset:0;display:grid;place-items:center;background:rgba(20,10,50,.78);border-radius:1.6vmin;z-index:5;font-family:${FONT};font-weight:900;color:#fff;font-size:clamp(6rem,40vmin,26rem);line-height:1;text-shadow:0 1vmin 0 rgba(0,0,0,.5)}
.ttcount.go{color:#33d17a}
.ttrow{display:flex;min-height:clamp(2.6rem,7vmin,4.2rem);align-items:center;gap:1.4vmin;flex-wrap:wrap;justify-content:center}
.ttsub{font-family:${FONT};font-weight:800;text-transform:uppercase;letter-spacing:.2em;color:#d7c9ff;font-size:clamp(.8rem,2.4vmin,1.4rem)}
.ttbig{font-family:${FONT};font-weight:900;text-transform:uppercase;color:#fff;font-size:clamp(2rem,9vmin,6rem);line-height:1;text-align:center}
#playTT{background:linear-gradient(160deg,#4a2a8a,#0a0720)!important;border-color:#33d17a!important}
#playTT .ttart{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:8px 10px;width:100%;box-sizing:border-box}
#playTT .ttart i{background:#fff;border-radius:6px;aspect-ratio:1;display:block;padding:2px;box-sizing:border-box}
#playTT .ttart svg{width:100%;height:100%;display:block}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const hub=document.querySelector(".games");if(!hub)return;
const svg=w=>`<svg viewBox="0 0 100 100" aria-hidden="true">${ICONS[w]||""}</svg>`;
const tile=document.createElement("button");tile.className="game live";tile.id="playTT";
tile.innerHTML=`<span class="art"><span class="ttart">${["star","car","jar","star","jar","star","car","car"].map(w=>`<i>${svg(w)}</i>`).join("")}</span><span class="pill">Play</span></span><h2>Tongue Twister</h2><p>Shout the pictures at the TV, in order.</p>`;
hub.insertBefore(tile,hub.children[1]||null);
const hn=hub.children.length;hub.classList.remove("five","six","seven");if(hn>=7)hub.classList.add("seven");
const app=$("app");
const secS=document.createElement("section");secS.className="screen";secS.id="ttSetup";secS.hidden=true;
const sec=document.createElement("section");sec.className="screen";sec.id="tt";sec.hidden=true;
app.insertBefore(secS,$("overlay"));app.insertBefore(sec,$("overlay"));
sec.innerHTML=`<div class="floorbar"><span class="brand">GAME NIGHT<small>TONGUE TWISTER</small></span><span class="spacer"></span><button class="btn ghost" id="ttQuit">Quit</button></div><div id="ttStage"></div>`;
tile.onclick=()=>{ac();openSetup()};
$("ttQuit").onclick=()=>{stop();show("hub")};

const PACES=[1.5,1.0,0.65,0];
const paceLabel=v=>v===0?"Off":v>=1.5?"Slow":v>=1?"Medium":"Fast";
function openSetup(){
  secS.innerHTML=`<div class="topbar"><button class="btn ghost" id="ttBack">← Back</button><h2>Tongue Twister</h2><button class="btn gold" id="ttStart">Start</button></div>
  <div class="setup-grid"><div class="panel">
    <div class="field"><span class="eyebrow">How to play</span><ul class="rules">
      <li>Eight pictures come up on the TV. Everyone <b>shouts what they see, in order</b>, left to right then the next row. No phones needed.</li>
      <li>The names all sound alike, so it gets tangled. Each word set has 5 rounds, and every round is more mixed up than the last.</li>
      <li>Press OK to start each round and to go to the next one. A green marker steps along the pictures to set the pace.</li></ul></div>
    <div class="field"><span class="eyebrow">Marker speed</span><div class="seg" id="ttPaceSeg"></div></div>
    <div class="field"><span class="eyebrow">Sound</span><div class="seg" id="ttSoundSeg"></div></div>
  </div></div>`;
  seg($("ttPaceSeg"),PACES,()=>CFG.pace,v=>{CFG.pace=v;saveCfg()},paceLabel);
  seg($("ttSoundSeg"),[true,false],()=>S.prefs.sound,v=>S.prefs.sound=v,onOff);
  $("ttBack").onclick=()=>show("hub");$("ttStart").onclick=()=>{ac();begin()};
  show("ttSetup");
  setTimeout(()=>{const b=$("ttStart");b&&b.focus({preventScroll:true})},60);
}

/* ---------- state ---------- */
const TT={ph:"idle",set:null,round:0,grids:[],idx:-1,tm:null,deck:[],sn:0};
const stop=()=>{clearInterval(TT.tm);TT.tm=null;TT.ph="idle"};
const sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* five grids, easy to messy. each is 8 word indexes */
function buildGrids(n){
  const w=shuf([...Array(n).keys()]);
  const g=[];
  g.push([w[0],w[0],w[0],w[0],w[1],w[1],w[1],w[1]]);
  const a=w[Math.min(2,n-1)]===w[0]?w[1]:w[Math.min(2,n-1)],b=w[1];
  g.push([w[0],w[0],b,b,w[0],w[0],b,b]);
  const blocks=n===4?[2,2,2,2]:[3,3,2];
  const o=shuf([...Array(n).keys()]);let r3=[];o.forEach((x,i)=>{for(let k=0;k<blocks[i];k++)r3.push(x)});
  g.push(r3);
  const cyc=shuf([...Array(n).keys()]);const r4=[];for(let i=0;i<8;i++)r4.push(cyc[i%n]);
  g.push(r4);
  let r5,tries=0;
  do{const pool=[];const cnt=n===4?[2,2,2,2]:[3,3,2];shuf([...Array(n).keys()]).forEach((x,i)=>{for(let k=0;k<cnt[i];k++)pool.push(x)});r5=shuf(pool);tries++}
  while(tries<60&&(r5.some((x,i)=>i>1&&x===r5[i-1]&&x===r5[i-2])||r5.every((x,i)=>x===r4[i])||r5.filter((x,i)=>i&&x===r5[i-1]).length>2));
  g.push(r5);
  return g;
}
function pickSet(){
  if(!TT.deck.length)TT.deck=shuf(SETS.map((_,i)=>i));
  return SETS[TT.deck.pop()];
}

function begin(){
  save();show("tt");stop();
  TT.set=shuf(pickSet());TT.grids=buildGrids(TT.set.length);TT.round=0;TT.sn++;
  ready();
}
function gridHTML(g,marker){
  return `<div class="ttpaper"><div class="ttgrid">${g.map((wi,i)=>`<div class="ttcell${i===marker?" on":""}${marker>i?" past":""}" id="ttc${i}">${svg(TT.set[wi])}</div>`).join("")}</div></div>`;
}
function ready(){
  TT.ph="ready";TT.idx=-1;TT.sn++;
  const g=TT.grids[TT.round];
  $("ttStage").innerHTML=`<div class="ttround">${TT.round+1}/5</div>${gridHTML(g,-1)}
    <div class="ttrow"><button class="btn gold" id="ttGo">${CFG.pace?"Start":"Show next"}</button></div>`;
  $("ttGo").onclick=()=>CFG.pace?run():finish();
  setTimeout(()=>{const b=$("ttGo");b&&b.focus({preventScroll:true})},60);
}
function mark(i){
  document.querySelectorAll(".ttcell").forEach((c,k)=>{c.classList.toggle("on",k===i);c.classList.toggle("past",k<i)});
}
function run(){
  if(TT.ph!=="ready")return;
  TT.ph="run";TT.idx=-1;
  const btn=$("ttGo");if(btn)btn.parentElement.innerHTML=`<div class="ttsub">Get ready</div>`;
  const mult=[1,.7,.6,.5,.5][TT.round]||.5;
  const pace=CFG.pace*mult;
  const paper=document.querySelector("#ttStage .ttpaper");
  const ov=document.createElement("div");ov.className="ttcount";paper.appendChild(ov);
  let c=3;
  const tick=()=>{
    if(TT.ph!=="run")return;
    if(c>0){ov.textContent=c;ov.className="ttcount";sfx("tick");c--;TT.tm=setTimeout(tick,800);return}
    ov.textContent="GO!";ov.className="ttcount go";sfx("go");
    TT.tm=setTimeout(()=>{ov.remove();const r=document.querySelector("#ttStage .ttrow");if(r)r.innerHTML=`<div class="ttsub">Shout it!</div>`;start()},450);
  };
  tick();
  function start(){
  let i=0;
  const step=()=>{
    if(TT.ph!=="run")return;
    if(i>=8){clearInterval(TT.tm);TT.tm=null;mark(-1);document.querySelectorAll(".ttcell").forEach(c=>c.classList.remove("past"));return finish()}
    mark(i);TT.idx=i;i++;
  };
  step();if(TT.ph==="run")TT.tm=setTimeout(function loop(){step();if(TT.ph==="run")TT.tm=setTimeout(loop,pace*1000)},pace*1000);
  }
}
function finish(){
  clearTimeout(TT.tm);TT.tm=null;
  TT.ph="done";TT.sn++;
  const last=TT.round>=4;
  const row=document.querySelector("#ttStage .ttrow");
  if(row)row.innerHTML=`<button class="btn ghost" id="ttAgain">Again</button><button class="btn gold" id="ttNext">${last?"New word set":"Next round"}</button>`;
  $("ttAgain").onclick=()=>{ready()};
  $("ttNext").onclick=()=>{if(last)return begin();TT.round++;ready()};
  sfx("ok");
  setTimeout(()=>{const b=$("ttNext");b&&b.focus({preventScroll:true})},60);
}

/* ---------- phone companion: nothing to do on phones ---------- */
const active=()=>{const e=$("tt");return !!e&&!e.hidden};
function sceneFor(ph){
  return {th:"tt",scores:[],btns:[],sn:TT.sn,me:0,head:{e:"Tongue Twister",t:"Look at the TV",s:"Shout the pictures. No phones needed."}};
}
window.__TT={TT,CFG,sceneFor,act(){},text(){},active,buildGrids,SETS};
})();
