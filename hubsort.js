/* Main menu order: most play-tested first. Edit ORDER to rearrange. */
(function(){
const ORDER=["playDT","playTakeover","playCR","playWF","playOT","playCH","playCT","playWR","playTP","playBM","playHL","playCD","playFF","playNT","playLG","playPB","playTT","playLB"];
const hub=document.querySelector(".games");if(!hub)return;
const rank=el=>{const i=ORDER.indexOf(el.id);return i<0?(el.classList.contains("soon")?999:500):i};
const kids=[...hub.children].map((el,i)=>({el,i,r:rank(el)})).sort((a,b)=>a.r-b.r||a.i-b.i);
kids.forEach(k=>hub.appendChild(k.el));
})();
