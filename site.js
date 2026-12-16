'use strict';
const one = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const chapters = [
  ['外礁　／　救难台录音','船长把录音带往回倒了半圈。苍鹭头一次听见自己刚醒时的声音。'],
  ['外礁货道　／　次日清晨','昨晚还能赊到的水泵，天一亮，有钱也买不到了。港里的水却还在往上涨。'],
  ['礁湾　／　翌晨','听证会定在明天下午。议会想听苍鹭亲口说说那天的事，可回港的路上，多了三道航迹。'],
  ['外礁岔口　／　早潮','油船都交给引水船了。白鹭却在岔口兜了个圈子，又朝姐姐这边来。']
];
const lines = [
 '选中舰船，展开轮盘，预览机动后的舰位。',
 '对手藏在一片海域里。留意范围的变化，寻找下一轮的线索。',
 '在海图上选定目标，检查这次指令将覆盖的格子。',
 '下达指令，观察双方的行动和海面留下的痕迹。',
 '夜色落在港口，电台里又传来熟悉的声音。',
 '从汐灯港出发，沿着群岛走完四段航程。',
 '留意自己的隐蔽范围，判断下一步会暴露多少行踪。'
];
const tabs=all('.tabset button'), thumbnails=all('.reel button');
const video=one('video'), cinema=one('#cinema'), viewer=one('#viewer');
const sea=one('#waves'), sound=one('#sound');
let current=0, returnSea=false, timer;
function say(text){
 clearTimeout(timer);one('#notice').textContent=text;
 timer=setTimeout(()=>one('#notice').textContent='',4300);
}
function select(group, index) {
 group.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
}
function keypad(buttons){
 buttons.forEach((b,i)=>b.addEventListener('keydown',e=>{
  const target={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:buttons.length-1}[e.key];
  if(target===undefined)return;
  e.preventDefault();
  const next=buttons[(target+buttons.length)%buttons.length];
  next.focus();next.click();
 }));
}
keypad(tabs);keypad(thumbnails);
tabs.forEach((b,i)=>b.addEventListener('click',()=>{
 select(tabs,i);
 const img=one('#scene img');img.src='media/chapter'+(i+1)+'.webp';
 img.alt=b.textContent.substring(2)+'，场景原画';
 one('#scene span').textContent=chapters[i][0];one('#scene p').textContent=chapters[i][1];
}));
function showStill(index) {
 current=(index+thumbnails.length)%thumbnails.length;
 select(thumbnails,current);
 const img=thumbnails[current].querySelector('img');
 const counter=String(current+1).padStart(2,'0')+' / '+String(thumbnails.length).padStart(2,'0');
 one('#expand').href=img.src;
 for (const el of [one('#still'),one('#viewer img')]) {el.src=img.src;el.alt=img.alt;}
 one('.counter').textContent=counter;
 one('.gallery strong').textContent=img.alt;
 one('.gallery figcaption p').textContent=lines[current];
 one('#viewer strong').textContent=counter+'　'+img.alt;
}
thumbnails.forEach((b,i)=>b.addEventListener('click',()=>showStill(i)));
one('#expand').addEventListener('click',e=>{
 if (!viewer.showModal) return;
 e.preventDefault();showStill(current);viewer.showModal();
});
one('#prev').onclick=()=>showStill(current-1);
one('#next').onclick=()=>showStill(current+1);
viewer.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showStill(current+(e.key==='ArrowLeft'?-1:1));}
});
let startX=null;
one('#viewer img').addEventListener('touchstart',e=>{startX=e.touches.length===1?e.touches[0].clientX:null;},{passive:true});
one('#viewer img').addEventListener('touchend',e=>{
 if(startX===null)return;
 const delta=e.changedTouches[0].clientX-startX;
 if(Math.abs(delta)>50)showStill(current+(delta<0?1:-1));
 startX=null;
},{passive:true});
function updateSound() {
 sound.setAttribute('aria-pressed',String(!sea.paused));
 sound.title=sea.paused?'播放海浪声':'暂停海浪声';
}
sea.volume=.58;
sea.addEventListener('play',updateSound);sea.addEventListener('pause',updateSound);
function playSea(){sea.play().catch(()=>{updateSound();say('暂时无法播放海浪声，请稍后重试。');});}
sound.addEventListener('click',()=>sea.paused?playSea():sea.pause());
for(const a of all('.watch'))a.addEventListener('click',e=>{
 if(!cinema.showModal || e.ctrlKey || e.metaKey || e.shiftKey)return;
 e.preventDefault();returnSea=!sea.paused;sea.pause();cinema.showModal();
 video.play().catch(()=>{if(cinema.open)video.controls=true;});
});
cinema.addEventListener('close',()=>{
 video.pause();video.currentTime=0;if(returnSea)playSea();returnSea=false;
});
for(const popup of [cinema,viewer]){
 popup.querySelector('[data-close]').onclick=()=>popup.close();
 popup.addEventListener('click',e=>{
  const r=popup.getBoundingClientRect();
  if(e.target===popup && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) popup.close();
 });
}
if(location.protocol==='https:' || location.protocol==='http:')one('.links a').href='privacy/';
