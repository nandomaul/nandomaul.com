/* PORTO-004 • local interactive playback for the original app documents. */
(()=>{
'use strict';
const project=location.pathname.split('/')[2];
const q=(selector,root=document)=>root.querySelector(selector);
const many=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const match=(s,rx)=>many(s).find(el=>visible(el)&&rx.test([el.innerText,el.title,el.getAttribute('aria-label')].filter(Boolean).join(' ').trim()));
const visible=el=>!!el?.isConnected&&el.getBoundingClientRect().width>0&&getComputedStyle(el).visibility!=='hidden';
const params=new URLSearchParams(location.search);
let lang=params.get('lang')==='id'?'id':'en';
const phrase=(en,id)=>lang==='id'?id:en;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const post=(action)=>{if(parent!==window)parent.postMessage({type:'nm4-demo',project,action},location.origin)};
const state={paused:false,covered:false,active:false,done:false,ended:false};
const host=document.createElement('div');host.id='nm-live';
const root=host.attachShadow({mode:'open'});
root.innerHTML='<style>'+":host{all:initial;font:500 14px/1.4 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;color:#15171a;color-scheme:light}\n*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer;background:none;border:none;outline-offset:3px;touch-action:manipulation}button:focus-visible{outline:3px solid #3b82f6}\n[hidden]{display:none!important}#guard,#start{position:fixed;inset:0;z-index:2147482100;touch-action:none}#guard{pointer-events:auto}\n#start{background:radial-gradient(ellipse at 60% 40%,#fff,#f3f4f2 70%);overflow:auto;touch-action:pan-y}\n.inner{min-height:100%;display:grid;grid-template-rows:auto 1fr auto;gap:16px;margin:auto;width:min(1080px,92%);padding:max(16px,env(safe-area-inset-top)) 0 max(15px,env(safe-area-inset-bottom))}\nheader{display:flex;align-items:center;justify-content:space-between}.word{font-weight:720;font-size:20px;letter-spacing:-.06em;display:flex;align-items:center;gap:9px}.word img{width:108px;height:44px;object-fit:contain;object-position:left}\n#language{font-size:13px;padding:10px 4px}#language:hover{text-decoration:underline}main{align-self:center;text-align:center;padding:12px 0}\nh1{font-weight:680;letter-spacing:-.058em;font-size:clamp(32px,4.5vw,55px);line-height:1.02;margin:0 auto}p{font-size:clamp(13px,1.5vw,16px);color:#595e68;margin:13px auto 27px}\n.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(10px,1.5vw,20px);max-width:680px;margin:auto}\n.grid button{border:1px solid #1216170d;text-align:left;background:#fff;display:flex;flex-direction:column;align-items:stretch;border-radius:24px;padding:8px;box-shadow:0 3px 16px #1f293709;transition:transform .3s,box-shadow .3s;overflow:hidden}\n.grid button:hover{transform:translateY(-3px);box-shadow:0 14px 30px #1f293713}\n.art{border-radius:18px;overflow:hidden;display:grid;place-items:center;position:relative;height:clamp(110px,min(23vw,26dvh),202px);background:#eff0ed}\n.art img{width:90%;height:100%;object-fit:contain;position:absolute;inset:0;margin:auto}\n.art1{background:linear-gradient(130deg,#fff1be,#ffda48)}.art1 img{object-fit:cover;height:84%;width:auto;max-width:60%;border-radius:9px;box-shadow:0 8px 19px #6d540c40;transform:translate(-24%,10%) rotate(-11deg)}\n.art1 img+img{transform:translate(26%,2%) rotate(8deg)}\nstrong{display:block;font-weight:650;letter-spacing:-.035em;font-size:clamp(17px,2vw,22px);line-height:1.12;margin:17px 12px 7px}\nsmall{display:flex;align-items:center;gap:6px;justify-content:space-between;font-size:13px;color:#61646a;margin:auto 12px 8px}\nsmall span{color:#161719;background:#f2f3f2;border-radius:50%;width:29px;height:29px;display:grid;place-items:center;font-size:12px}\nfooter{font-size:12px;color:#686b73}\n#start.blueprint{background-color:#f6f8fc;background-image:radial-gradient(#67819c32 .8px,transparent .8px);background-size:19px 19px}\n.squares{display:grid;place-items:center;font-size:26px;line-height:1;width:34px;height:34px;color:#fff;background:#245aca;border-radius:10px}\n.blueprint .art{background:linear-gradient(125deg,#e7f0ff,#b0cdff)}.blueprint .art2{background:linear-gradient(125deg,#e0e7fd,#ccc5fb)}\n.nodes{display:flex;gap:20%;align-items:center;justify-content:center;width:74%;height:2px;background:#5270b3}\n.nodes i,.paper{width:24%;aspect-ratio:1;flex:none;border-radius:22%;background:#fff;box-shadow:0 6px 12px #27519321;position:relative}\n.nodes i:nth-child(2){background:#245aca;transform:rotate(45deg)}\n.paper{width:33%;aspect-ratio:.82;transform:rotate(9deg);padding:6%;border-radius:12%}.paper i,.paper b{display:block;border-radius:5px;height:8%;margin-bottom:18%;background:#cbc7ff}.paper b{background:#6164ef;width:60%;height:15%}\n#canvas{margin-top:20px;min-height:44px;padding:10px 20px;background:#131820;color:#fff;border-radius:24px}\n#ptr{position:fixed;inset:0 auto auto 0;z-index:2147483645;width:1px;height:1px;pointer-events:none;will-change:transform}\n#ptr svg{filter:drop-shadow(0 3px 3px #12213f40)}#ptr div{position:absolute;width:40px;height:40px;border-radius:50%;background:#358aff4a;border:2px solid #438bff;opacity:0;transform:translate(-50%,-50%)}\n#dock{position:fixed;z-index:2147483600;bottom:max(13px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(490px,calc(100% - 20px));overflow:hidden;color:#fff;background:rgba(22,26,32,.96);box-shadow:0 6px 24px #07132426;border:1px solid #ffffff25;border-radius:19px;backdrop-filter:blur(15px);padding:10px 12px 9px;font-size:13px;line-height:1.35}\n#dock.above{bottom:auto;top:max(9px,env(safe-area-inset-top))}\n#cap{padding:0 3px 7px;font-weight:500;text-wrap:pretty}\n#strip,nav{display:flex;align-items:center;gap:3px}#strip{justify-content:space-between}\n#num{font-size:11px;font-weight:540;font-variant-numeric:tabular-nums;color:#cfdae7;margin-left:4px;white-space:nowrap}\nnav button{min-height:38px;padding:5px 12px;font-size:13px;font-weight:600;border-radius:24px;white-space:nowrap}\nnav button:hover,nav button:focus-visible{background:#ffffff24}\n#free{background:#fff;color:#181e29}#free:hover{background:#e4ecfd}#home{font-size:21px;font-weight:400;min-width:30px;padding:0 5px}\n#bar{height:3px;position:absolute;bottom:0;left:0;background:#86bafe;transition:width .42s}\n@media(max-width:690px){#ptr svg{display:none}#ptr:after{content:\"\";position:absolute;inset:-11px auto auto -11px;width:19px;height:19px;background:#1f73ec90;box-shadow:0 1px 9px #14366942;border:2px solid white;border-radius:50%}\n.grid button{padding:5px;border-radius:18px}.art{border-radius:14px}.grid strong{margin:12px 8px;max-width:13ch}.grid small{margin:0 8px 8px;margin-top:auto;font-size:11px}.grid small span{flex:none;width:22px;height:22px}h1{max-width:14ch}p{margin-bottom:20px}\n#dock{padding:9px 7px 7px;bottom:max(6px,env(safe-area-inset-bottom));width:calc(100% - 12px);max-width:425px;border-radius:16px;font-size:12.5px}\n#cap{padding:0 47px 3px 6px;min-height:33px}#num{position:absolute;top:10px;right:14px}nav{width:100%;justify-content:space-around;gap:0}nav button{font-size:12px;min-height:40px;padding:3px clamp(5px,1.6vw,10px)}\n}\n@media(max-width:354px){nav button{font-size:11px;padding:3px 4px}#home{min-width:24px}.grid small span{display:none}}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n\n#canvas svg{vertical-align:-3px;margin-left:4px}.system .art2{background:white}.system .art2 img{width:100%;object-fit:cover;object-position:54% center}\n.system .art2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-content:center;gap:4px;background:linear-gradient(120deg,#e3e4e3,#c7cbcc);padding:0 6%}\n.system .art2 img{position:static;aspect-ratio:4/5;max-height:90%;border-radius:6px;height:auto;box-shadow:0 5px 10px #12182120;object-position:center}\n.system .art2 img:nth-child(2){transform:translateY(-10%)}\n"+'</style><section id="start" hidden></section><section id="guard" hidden></section><div id="ptr" hidden><div></div><svg width="24" height="30" viewBox="0 0 24 30"><path d="M2 2L21 16.2 13.7 17.4 18.2 26 13.5 28.4 9 19.7 3 25Z" fill="#0c1426" stroke="#fff" stroke-width="1.75" stroke-linejoin="round"/></svg></div><aside id="dock" hidden><div id="cap" role="status"></div><div id="strip"><b id="num"></b><nav><button id="prev" type="button"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 6-6 6 6 6"/></svg></button><button id="next" type="button"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9.5 6 6 6-6 6"/></svg></button><button id="pause"></button><button id="replay"></button><button id="skip"></button><button id="free"></button><button id="home">×</button></nav></div><i id="bar"></i></aside>';
const ui=document.createElement('style');ui.textContent="#start.system h1{max-width:none}\n.tour-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));max-width:860px;gap:14px;margin:auto}\n.tour-grid button{display:grid;grid-template-columns:1fr auto;align-items:center;text-align:left;font-size:clamp(16px,1.85vw,21px);font-weight:620;letter-spacing:-.04em;padding:20px 18px;gap:24px 6px;background:#fff;border-radius:23px;box-shadow:0 5px 20px #1013180c,0 0 0 1px #14161805;transition:transform .24s,box-shadow .24s}\n.tour-grid button span{grid-column:1/-1;display:grid;place-items:center;border-radius:13px;width:42px;height:42px;background:#f4f5f4}\n.tour-grid button>svg{opacity:.55}\n.tour-grid button:hover,.tour-grid button:focus-visible{transform:translateY(-3px);box-shadow:0 12px 25px #15171912}\n.tour-grid button:hover span{background:#161719;color:white}\n#go-back{padding:9px 4px}\n@media(max-width:760px){.tour-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(max-width:600px){\n #start.system .grid{grid-template-columns:1fr;gap:14px;max-width:390px}\n #start.system .grid button{display:grid;grid-template-columns:1fr;gap:0;padding:7px;border-radius:22px;position:relative}\n #start.system .grid .art{height:clamp(103px,min(40vw,19dvh),168px);border-radius:16px}\n #start.system .grid strong{margin:13px 43px 0 10px;font-size:clamp(18px,5.45vw,23px);max-width:none}\n #start.system .grid small{margin:4px 10px 8px;font-size:13px}\n #start.system .grid small span{display:grid;place-items:center;position:absolute;right:16px;bottom:20px;width:33px;height:33px}\n #start.system .art2 img{max-height:82%;width:auto;max-width:100%;height:83%;margin:auto}\n #start.system:not(.choosing) .inner{gap:8px}\n #start.system:not(.choosing) p{margin:10px auto 18px}\n #start.system h1{font-size:clamp(28px,8vw,36px)}\n .tour-grid{grid-template-columns:1fr;gap:10px;max-width:420px}\n .tour-grid button{grid-template-columns:40px 1fr auto;gap:12px;padding:11px 18px 11px 12px;border-radius:18px;font-size:17px}\n .tour-grid button span{grid-column:auto;width:40px;height:40px}\n .choosing .inner{gap:6px}.choosing main{padding:8px 0 14px}\n}\n";ui.textContent+="\n/* Scale only the two choices on the SystemADF desktop welcome screen. */\n@media (min-width:761px) {\n #start.system:not(.choosing) {\n   --hero-unit: clamp(7.6px, min(1.17vw, max(1vw, .68vw + 4.3px), 1.87dvh), 18px);\n }\n #start.system:not(.choosing) .inner {\n   width:min(90%,max(86.5%,calc(76.3 * var(--hero-unit))),1500px);\n   grid-template-rows:auto 1fr;\n   gap:calc(.45 * var(--hero-unit));\n   padding:calc(1.3 * var(--hero-unit)) 0;\n }\n #start.system:not(.choosing) .word img {width:clamp(108px,8.5vw,140px)}\n #start.system:not(.choosing) #language {font-size:clamp(13px,1vw,16px);font-weight:550}\n #start.system:not(.choosing) main {padding:0 0 calc(3 * var(--hero-unit))}\n #start.system:not(.choosing) h1 {\n   font-size:calc(6.05 * var(--hero-unit));\n   line-height:1.03;\n   letter-spacing:-.063em;\n }\n #start.system:not(.choosing) p {\n   font-size:max(15px,calc(1.8 * var(--hero-unit)));\n   font-weight:550;\n   margin:calc(1.35 * var(--hero-unit)) auto calc(2.85 * var(--hero-unit));\n   letter-spacing:-.025em;\n }\n #start.system:not(.choosing) .grid {\n   max-width:calc(76.3 * var(--hero-unit));\n   gap:calc(2.2 * var(--hero-unit));\n }\n #start.system:not(.choosing) .grid button {\n   padding:calc(.9 * var(--hero-unit));\n   border-radius:calc(2.7 * var(--hero-unit));\n }\n #start.system:not(.choosing) .art {\n   height:calc(19.55 * var(--hero-unit));\n   border-radius:calc(1.87 * var(--hero-unit));\n }\n #start.system:not(.choosing) .art1 img {border-radius:var(--hero-unit)}\n #start.system:not(.choosing) .art2 {gap:calc(.45 * var(--hero-unit))}\n #start.system:not(.choosing) .art2 img {border-radius:calc(.7 * var(--hero-unit))}\n #start.system:not(.choosing) .grid strong {\n   font-size:calc(2.42 * var(--hero-unit));\n   letter-spacing:-.043em;\n   margin:calc(1.95 * var(--hero-unit)) calc(1.35 * var(--hero-unit)) calc(.75 * var(--hero-unit));\n }\n #start.system:not(.choosing) .grid small {\n   font-size:max(13px,calc(1.5 * var(--hero-unit)));\n   margin:auto calc(1.35 * var(--hero-unit)) calc(.86 * var(--hero-unit));\n   letter-spacing:-.01em;\n }\n #start.system:not(.choosing) .grid small span {\n   width:calc(3.25 * var(--hero-unit));\n   height:calc(3.25 * var(--hero-unit));\n }\n #start.system:not(.choosing) .grid small svg {width:52%; height:52%}\n}\n";root.append(ui);const navDesign=document.createElement('style')
navDesign.textContent="#guard.moving{display:grid;place-content:center;background:#f5f6f8d9;backdrop-filter:blur(6px);font-size:17px;letter-spacing:-.04em;color:#171b20}\n#guard.moving:before{content:'';border:2px solid #d0d4db;border-top-color:#202633;animation:turn6 .85s linear infinite;border-radius:50%;width:20px;height:20px;margin:0 auto 14px}\n@keyframes turn6{to{transform:rotate(1turn)}}\n#dock{max-width:570px;width:min(570px,calc(100% - 20px))}\n#dock nav{gap:3px}\n#dock button[disabled]{opacity:.35;cursor:default}\n#dock nav button{padding-inline:10px;font-size:13px;min-height:38px}\n#dock nav #prev,#dock nav #next,#dock nav #home{width:37px;height:38px;display:grid;place-items:center;padding:0;min-width:0}\n#dock nav #prev,#dock nav #next{background:#ffffff12}\n#dock nav #prev:hover:enabled,#dock nav #next:hover:enabled{background:#ffffff28}\n#dock nav #home{font-size:22px;line-height:1}\n#guard.moving+#ptr{visibility:hidden}\n@media(max-width:600px){\n #dock{width:calc(100% - 12px);padding:9px 7px 7px;max-width:480px}\n #dock #strip{display:block}\n #dock #num{position:absolute;right:13px;top:9px}\n #dock #cap{padding:0 46px 5px 6px;min-height:34px}\n #dock nav{gap:1px;justify-content:space-between}\n #dock nav button{padding-inline:clamp(4px,1.4vw,9px);font-size:clamp(11px,3.1vw,13px);min-height:40px}\n #dock nav #prev,#dock nav #next,#dock nav #home{width:clamp(31px,9.6vw,40px);height:40px}\n}\n";root.append(navDesign)
document.body.append(host);
const $=s=>root.getElementById(s);
const entry=$('start'),guard=$('guard'),ptr=$('ptr'),dock=$('dock');
/* Each seek follows the real app's steps. Going back re-creates its disposable document. */
let stepNow=0,stepCount=0,jump=0
const before=$('prev'),after=$('next')
function syncSteps(){
 const busy=!!jump
 before.disabled=busy||stepNow<=1
 after.disabled=busy||stepNow>=stepCount||state.done
 $('pause').disabled=busy
 $('free').disabled=$('skip').disabled=busy
 dock.toggleAttribute('data-seeking',busy)
 guard.classList.toggle('moving',busy)
 if(busy){
  ptr.hidden=true
  guard.textContent=phrase('Step ','Langkah ')+jump
 }else guard.textContent=''
}
function doStep(delta){
 if(jump||stop()||!state.active)return
 const goal=stepNow+delta
 if(goal<=0||goal>stepCount)return
 if(delta<0){reset(true,goal,state.paused);return}
 if(!state.done){jump=goal;syncSteps()}
}
function bindSteps(){
 const at=Number(params.get('at'))
 if(params.get('play')==='1'&&Number.isInteger(at)&&at>1&&at<=7)jump=at
 if(params.get('hold')==='1'&&params.has('at')&&!state.paused)toggle()
 before.title=phrase('Previous step','Langkah sebelumnya')
 after.title=phrase('Next step','Langkah berikutnya')
 for(const button of [before,after])button.setAttribute('aria-label',button.title)
 before.onclick=()=>doStep(-1);after.onclick=()=>doStep(1)
 syncSteps()
}
window.addEventListener('keydown',e=>{
 if(!state.active||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();e.stopImmediatePropagation()
  doStep(e.key==='ArrowRight'?1:-1)
 }
 if(e.key==='Escape'){
  e.preventDefault();e.stopImmediatePropagation();reset(false)
 }
},true)

const stop=()=>state.ended||!host.isConnected;
let x=innerWidth*.7,y=innerHeight*.72;
const blocked=()=>state.paused&&!jump||state.covered||document.hidden;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pos=(a,b)=>{x=a;y=b;ptr.style.transform='translate3d('+a+'px,'+b+'px,0)'};
const cancel=new Error('end');
function wait(ms,update){
 return new Promise((resolve,reject)=>{
  let previous=performance.now(),spent=0,frame=0;
  function tick(now){
    if(stop()){reject(cancel);return}
    if(!blocked()){
      spent+=Math.max(0,Math.min(95,now-previous))
      if(jump&&spent>=Math.min(48,ms)){resolve();return}
      if(update)update(clamp(spent/ms,0,1))
      if(spent>=ms){resolve();return}
    }
    previous=now;frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 })
}
async function find(sel,timeout=8500){
 const get=typeof sel==='function'?sel:()=>typeof sel==='string'?q(sel):sel;
 for(let i=0;i<timeout;i+=100){
  const el=get();if(visible(el)&&!el.disabled)return el;
  await wait(100)
 }
 throw Error('Unavailable control '+String(sel).slice(0,90))
}
function setDock(el){
 if(!el)return
 const b=el.getBoundingClientRect()
 const top=b.bottom>innerHeight-dock.offsetHeight-20 && b.top>dock.offsetHeight+15
 dock.classList.toggle('above',top)
}
async function center(sel){
 const el=await find(sel)
 const b=el.getBoundingClientRect(),margin=dock.offsetHeight+24
 if(jump){el.scrollIntoView({behavior:'instant',block:'center',inline:'nearest'})}else if(b.bottom>innerHeight-margin||b.top<70||b.left<0||b.right>innerWidth||el.closest('.adf-request-create-panel,.insight-chart-strip,.adf-catalog-main,.adf-office-take,[data-content-scroll],.cover-vault-strip,.experiment-form,.adf-mobile-home,.editor-modal-dialog,.experiment-draft')){
   el.scrollIntoView({behavior:reduced?'instant':'smooth',block:'center',inline:el.closest('.insight-chart-strip')?'nearest':'center'})
   await wait(reduced?80:640)
 }
 setDock(el)
 return el
}
async function glide(el,duration=700){
 if(jump)return;const fromX=x,fromY=y;
 if(project==='adfriends'){
   const parent=el.closest('dialog:modal')||document.body
   if(host.parentNode!==parent)parent.append(host)
 }
 ptr.hidden=false
 await wait(reduced?65:duration,t=>{
  if(!el.isConnected)return
  const r=el.getBoundingClientRect()
  const toX=clamp(r.left+r.width*.54,9,innerWidth-10), toY=clamp(r.top+r.height*.56,9,innerHeight-10)
  const u=t*t*(3-2*t), bend=Math.sin(Math.PI*u)*Math.min(46,Math.hypot(toX-fromX,toY-fromY)*.11)
  pos(fromX+(toX-fromX)*u+bend,fromY+(toY-fromY)*u-bend*.7)
 })
}
function pulse(){
 if(jump||reduced)return
 ptr.firstChild.animate([{transform:'translate(-50%,-50%) scale(.24)',opacity:.9},{transform:'translate(-50%,-50%) scale(1.5)',opacity:0}],{duration:490})
}
async function point(sel,hold=950){
 const el=await center(sel);await glide(el);await wait(hold);return el
}
async function click(sel,after=1050){
 const el=await point(sel,270)
 if(!visible(el)||el.disabled)throw Error('Changed target')
 pulse();await wait(105);el.click();await wait(after);return el
}
function setValue(el,v){
 const proto=el instanceof HTMLSelectElement?HTMLSelectElement.prototype:el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype
 Object.getOwnPropertyDescriptor(proto,'value').set.call(el,v)
 el.dispatchEvent(new Event('input',{bubbles:true}))
 el.dispatchEvent(new Event('change',{bubbles:true}))
}
async function type(sel,value){
 const el=await point(sel,200);pulse();await wait(120)
 for(let i=1;i<=value.length;i++){if(jump){setValue(el,value);break}setValue(el,value.slice(0,i));await wait(31+(i%3)*12)}
 await wait(680)
}
async function stage(n,total,en,id){
 stepNow=n;stepCount=total
 const landed=jump&&n>=Math.min(total,jump)
 if(landed)jump=0
 syncSteps()
 if(jump)return

 $('num').textContent=n+' / '+total
 $('bar').style.width=(n/total*100)+'%'
 $('cap').textContent=phrase(en,id)
 dock.dataset.step=String(n)
 if(landed)await wait(270)
}
const btn=(text,selector='button')=>()=>match(selector,text);
const moduleButton=id=>'[data-nm-module="'+id+'"]'
const which=(selector,i=0)=>()=>many(selector).filter(visible)[i]
async function requestDemo(){
 const field=s=>which('.adf-request-create-panel '+s)
 await stage(1,5,'A product launch needs a banner. Open Request Design.','Tim peluncuran butuh banner. Buka Request Design.')
 await wait(850);await click(moduleButton('request'))
 await stage(2,5,'Create a brief the designer can work from.','Siapkan brief untuk tim desain.')
 await click(btn(/Create Request/i))
 await type(field('[data-request-create-title]'),'Studio launch banner')
 await stage(3,5,'Specify the format and where it will appear.','Tentukan jenis desain dan kanalnya.')
 await type(field('input[placeholder^="Banner"]'),'Banner')
 await type(field('input[placeholder*="TikTok"]'),'Instagram')
 await stage(4,5,'Add the product and the time of the event.','Tambahkan produk dan waktu acara.')
 await type(field('textarea'),'Show the new phone. Friday, 7 PM.')
 await stage(5,5,'Save the draft for review before sending.','Simpan draf untuk diperiksa sebelum dikirim.')
 await click(btn(/Save as Draft/i,'.adf-request-create-panel button'))
 await point(()=>many('p').find(el=>visible(el)&&el.textContent.trim()==='Studio launch banner'),1450)
}
async function insightsDemo(){
 const choose=async(i,value)=>{
  const el=await point(which('.lab-field select',i),360)
  if(!Array.from(el.options).some(o=>o.value===value))throw Error('Missing sample selection')
  pulse();setValue(el,value);await wait(1150)
 }
 await stage(1,5,'Which posts are getting a response? Open Content & Marketing.','Konten mana yang mendapat respons? Buka Content & Marketing.')
 await wait(850);await click(moduleButton('content'),1500)
 await stage(2,5,'Open Content Insights and select one store.','Buka Content Insights lalu pilih satu toko.')
 await click(btn(/Content Insights|Insight Konten/i))
 const notice='[aria-labelledby="content-insights-development-title"] button'
 if(jump)await wait(85)
 if(visible(q(notice)))await click(notice,600)
 await choose(1,'demo-v41-account-1')
 await stage(3,5,'Switch the chart from views to likes.','Ubah metrik dari penayangan ke jumlah suka.')
 await choose(0,'likes')
 await stage(4,5,'Compare results across accounts.','Bandingkan hasil antar akun.')
 await choose(2,'all-accounts')
 await point(which('.insight-chart, .insight-chart-strip'),1600)
 await stage(5,5,'Open the figures behind the chart.','Lihat angka di balik grafik.')
 await click(which('.insight-chart-data summary'))
 await point(which('.insight-figure-actions'),1500)
 if(visible(q(notice)))throw Error('Insights notice still visible')
}
async function catalogDemo(){
 await stage(1,4,'Find a visual reference for the next campaign.','Cari referensi visual untuk kampanye baru.')
 await wait(850);await click(moduleButton('catalog'))
 await stage(2,4,'Pick the product series.','Pilih seri produk.')
 await click(btn(/^P4 Series/i))
 await stage(3,4,'Browse the Payday banner collection.','Buka koleksi banner Payday.')
 await click(btn(/^Payday Banner/i))
 await stage(4,4,'Inspect the Live Studio cover before briefing the team.','Periksa cover Live Studio sebelum menyiapkan brief.')
 await click(btn(/Live Studio cover/i,'button,[role=button]'))
 const img=await point('.nm5-example img',1600)
 if(!img.naturalWidth)await img.decode()
}
async function inventoryDemo(){
 await stage(1,5,'Check office supplies before picking up two pens.','Cek persediaan sebelum mengambil dua pulpen.')
 await wait(850);await click(moduleButton('office'))
 await stage(2,5,'Find pens in Stationery.','Cari pulpen di kategori Stationery.')
 await click(btn(/Stationery/i))
 await click(()=>many('.adf-office-product-card').find(el=>visible(el)&&el.querySelector('p')?.textContent.trim()==='Pen'))
 await stage(3,5,'Set the quantity to two.','Pilih jumlah dua.')
 const input=await point(which('input[type=number]'),320)
 pulse();setValue(input,'2');await wait(950)
 await stage(4,5,'Add the pens to the take list.','Tambahkan pulpen ke daftar pengambilan.')
 await click(btn(/Add to Take List/i))
 await stage(5,5,'Review the list. No stock is deducted.','Periksa daftar. Stok belum dikurangi.')
 const cart=q('.adf-office-cart-fab')
 if(visible(cart))await click(cart)
 await point(btn(/Konfirmasi \d|Confirm \d/i),1550)
}
async function toolsDemo(){
 await stage(1,4,'A campaign photo is too large. Open Tools.','Foto kampanye terlalu besar. Buka Tools.')
 await wait(850);await click(moduleButton('tools'))
 const frame=await find('#compress-file')
 if(new URL(frame.src).origin!==location.origin||!frame.src.endsWith('/tools/compress-preview.html'))throw Error('Unexpected compressor')
 const received=new Map()
 function onMessage(ev){
  if(ev.source!==frame.contentWindow||!['null',location.origin].includes(ev.origin))return
  const {nm5tool,x,y}=ev.data||{}
  if(Number.isFinite(x)&&Number.isFinite(y)&&['dropzone','download'].includes(nm5tool))received.set(nm5tool,{x,y})
 }
 addEventListener('message',onMessage)
 async function show(part){
  for(let i=0;!received.has(part)&&i<70;i++){
   if(part==='dropzone')frame.contentWindow.postMessage({nm5:'locate'},'*')
   await wait(240)
  }
  const pt=received.get(part)
  if(!pt)throw Error('Compressor: '+part)
  const b=frame.getBoundingClientRect(),spot=document.createElement('span')
  spot.style.cssText='position:fixed;opacity:0;pointer-events:none;width:4px;height:4px;left:'+(b.left+pt.x-2)+'px;top:'+(b.top+pt.y-2)+'px'
  document.body.append(spot)
  try{setDock(spot);await glide(spot);await wait(410)}finally{spot.remove()}
 }
 try{
  stage(2,4,'Choose a bundled sample image.','Pilih gambar contoh dari aplikasi.')
  await show('dropzone')
  const res=await fetch('/demos/systemadf/brand/previewtask.png')
  if(!res.ok)throw Error('Missing sample photo')
  const photo=await res.blob()
  await wait(120);pulse()
  stage(3,4,'Compress the image locally in this browser.','Kompres gambar langsung di browser ini.')
  frame.contentWindow.postMessage({nm5:'sample',photo},'*')
  await wait(1650)
  stage(4,4,'Check the result. You decide whether to save the file.','Periksa hasilnya. Pilih sendiri apakah mau menyimpan file.')
  await show('download');await wait(1450)
 }finally{removeEventListener('message',onMessage)}
}

async function system(){
 await stage(1,7,'A new campaign needs a cover that matches the store.','Kampanye baru butuh cover yang sesuai gaya toko.')
 await wait(980);await click(btn(/Marketing|Pemasaran/i,'.adf-popup-card,.adf-mobile-home-card'),1900)
 await stage(2,7,'Check the feed, then look through the cover library.','Cek tampilan feed, lalu buka koleksi template cover.')
 await click(btn(/Brangkas|Cover Vault/i),1220)
 await stage(3,7,'Choose the live studio template and a destination store.','Pilih template live studio dan toko tujuan.')
 await click('[aria-label*="realmelivestudio" i]',1180)
 await click(btn(/Open cover batch|Buka batch|Buka kumpulan/i),1600)
 await stage(4,7,'Add the built-in sample photo to the next available slot.','Masukkan foto contoh ke slot kosong berikutnya.')
 await click(btn(/Use sample photo|Gunakan foto contoh/i),1420)
 const canvas='.editor-modal-dialog canvas'
 await point(canvas,820)
 await stage(5,7,'Adjust the photo directly on the live cover.','Atur ukuran foto langsung di kanvas.')
 const slider=await point('.editor-modal-dialog input[type=range]',320)
 pulse()
 const from=+slider.value,max=+slider.max,by=Math.min(max-from,.24)
 for(let i=1;i<=12;i++){setValue(slider,String(from+by*i/12));await wait(52)}
 await wait(790)
 await stage(6,7,'Edit the headline and subtitle. The artwork updates as you type.','Ubah judul dan subjudul. Hasilnya langsung terlihat di kanvas.')
 const inputs=()=>many('.editor-modal-dialog textarea')
 await type(()=>inputs()[0],'LIVE STUDIO')
 await type(()=>inputs()[1],'Camera test')
 await point(canvas,1950)
 await stage(7,7,'Save the finished cover to the local batch.','Simpan cover yang sudah jadi ke batch lokal.')
 await click(btn(/Save cover|Simpan cover|Simpan sampul/i,'.editor-modal-dialog button'),1250)
 await find(()=>!q('.editor-modal-dialog')&&q('select[aria-label="Export format"],[aria-label*="Ekspor"],[data-cover-dialog]'))
 const slot=many('[data-cover-dialog] [role=button][aria-label^="Edit "]').at(-1)
 if(slot)await point(slot,1400)
}
function reset(again,at=0,hold=false){
 const target=new URL(location.href);target.hash='/popup';target.searchParams.set('tour',tour)
 target.searchParams.set('lang',lang)
 for(const k of ['choose','at','hold'])target.searchParams.delete(k)
 if(at){target.searchParams.set('at',String(at));if(hold)target.searchParams.set('hold','1')}
 if(!again)target.searchParams.set('choose','1');
 if(again)target.searchParams.set('play','1');else target.searchParams.delete('play')
 state.ended=true
 if(target.pathname+target.search===location.pathname+location.search){
  history.replaceState({},'',target);location.reload()
 }else location.replace(target)
}
function release(){
 state.ended=true;state.active=false
 
 dock.hidden=ptr.hidden=guard.hidden=entry.hidden=true
 q('#root').inert=false
 post('full_preview')
}
function toggle(){
 state.paused=!state.paused
 $('pause').textContent=state.paused?phrase('Play','Putar'):phrase('Pause','Jeda')
 $('pause').setAttribute('aria-pressed',String(state.paused))
 ptr.style.opacity=state.paused?'.44':'1'
}
window.addEventListener('message',e=>{
 if(e.origin===location.origin&&e.source===parent&&e.data?.type==='porto-af-suspend')state.covered=!!e.data.suspended
})
function finished(error){
 state.done=true;jump=0;syncSteps();ptr.hidden=$('pause').hidden=$('skip').hidden=true
 if(tour!=='inventory'&&tour!=='tools')dock.classList.remove('above')
 dock.dataset.done=error?'error':'complete'
 if(error){
  console.warn('Local preview stopped',error.message)
  $('cap').textContent=phrase('This view took too long. Replay or explore the app.','Tampilan belum siap. Ulangi atau jelajahi aplikasi.')
  post('demo_error')
 }else{
  $('cap').textContent=phrase(...steps[tour].end)
  post('demo_complete')
 }
}
function launch(run){
 if(state.active||state.ended)return
 entry.hidden=true;q('#root').inert=false
 if(!run)return release()
 state.active=true;window.nmAuto=true
 post('demo_start')
 guard.hidden=dock.hidden=false
 $('pause').textContent=phrase('Pause','Jeda')
 $('pause').onclick=toggle
 bindSteps()
 $('replay').textContent=phrase('Replay','Ulang')
 $('replay').onclick=()=>{post('demo_replay');reset(true)}
 const short=innerWidth<=600
 $('free').textContent=short?phrase('Explore','Jelajahi'):phrase('Open full preview','Jelajahi aplikasi')
 $('free').setAttribute('aria-label',phrase('Open full preview','Jelajahi aplikasi'))
 $('free').onclick=release
 $('home').title=phrase('Back to Choose a demo','Kembali ke Pilih demo')
 $('home').setAttribute('aria-label',$('home').title)
 $('home').onclick=()=>reset(false)
 $('skip').textContent=phrase('Skip','Lewati')
 $('skip').onclick=()=>{post('demo_skip');release()}
 document.addEventListener('keydown',e=>{
  if(!state.active||e.composedPath().includes(host)||jump)return
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();reset(false)}
  else if(e.key==='Tab'){e.preventDefault();before.disabled?$('pause').focus():before.focus()}
  else if(e.key===' '&&!state.done){e.preventDefault();toggle()}
 },true)
 const go=steps[tour].run
 go().then(()=>{if(!stop())finished()}).catch(e=>{if(e!==cancel&&!stop())finished(e)})
}
function menu(){
 const bp=project==='blueprint'
 entry.className=bp?'blueprint':'system'
 entry.innerHTML='<div class="inner"><header><span class="word">'+(bp?'<b class="squares">◇</b>Blueprint':'<img alt="" src="/demos/systemadf/brand/system-adf-logo.png">')+'</span><button id="language">'+phrase('Bahasa Indonesia','English')+'</button></header><main><h1>'+ (bp?phrase('Personnel prototype','Prototipe Personnel'):phrase('Explore SystemADF','Jelajahi SystemADF'))+'</h1><p>'+(bp?phrase('Trace a workflow, review a draft or open the canvas.','Ikuti alur, periksa draf, atau buka kanvas.'):phrase('Six interactive demos','Enam demo interaktif'))+'</p><div class="grid"><button id="run" data-nm-watch><div class="art art1"></div><strong>'+phrase('Watch interactive demo','Demo interaktif')+'</strong><small>'+phrase('Play automatically','Putar otomatis')+' <span><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg></span></small></button><button id="explore" data-nm-explore><div class="art art2"></div><strong>'+phrase('Open full preview','Jelajahi aplikasi')+'</strong><small>'+phrase('Explore freely','Jelajah bebas')+' <span><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-width="2" fill="none"><path d="M5 19 19 5M6 5h13v13"/></svg></span></small></button></div>'+(bp?'<button id="canvas">'+phrase('Open Blueprint canvas','Buka kanvas Blueprint')+' <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-width="2" fill="none"><path d="M5 19 19 5M6 5h13v13"/></svg></button>':'')+'</main></div>'
 if(!bp){
   q('.art1',entry).innerHTML='<img alt="" src="content-assets/realme-model-previews/realme-yellow-promo-1-aligned.webp"><img alt="" src="content-assets/realme-model-previews/realmelivestudio-2-aligned.webp">'
   q('.art2',entry).innerHTML='<img alt="" src="content-assets/realme-model-previews/realme-night-story-1-aligned.webp"><img alt="" src="content-assets/realme-model-previews/realme-hp-baru-di-tangan-2-aligned.webp"><img alt="" src="content-assets/realme-model-previews/realme-phone-showcase-2-aligned.webp">'
 }else{
  q('.art1',entry).innerHTML='<div class="nodes"><i></i><i></i><i></i></div>'
  q('.art2',entry).innerHTML='<div class="paper"><b></b><i></i><i></i><i></i></div>'
  $('canvas').onclick=()=>location.assign('/demos/blueprint/index.html?portfolioDemo=1')
 }
 $('language').onclick=()=>{lang=lang==='en'?'id':'en';menu()}
 $('run').onclick=()=>picker(false)
 $('explore').onclick=()=>launch(false)
 q('#root').inert=true
 entry.hidden=false;entry.scrollTop=0
}
const steps={
 cover:{title:'Build Cover Content',icon:'M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M15 8h.1',run:system,end:['Cover saved in the sample batch. Try the editor.','Cover tersimpan di batch contoh. Coba editornya.']},
 request:{title:'Request Design',icon:'M5 2h9l5 5v15H5z M13 2v6h6 M9 12h6 M9 16h4',run:requestDemo,end:['Draft saved. Nothing was sent.','Draf tersimpan. Belum ada yang dikirim.']},
 insights:{title:'Content Insights',icon:'M4 19v-4 M9 19v-7 M14 19v-5 M19 19V9 M3 10l6-5 5 3 7-6',run:insightsDemo,end:['Compare likes across the sample accounts.','Bandingkan jumlah suka antar akun contoh.']},
 catalog:{title:'Catalog',icon:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',run:catalogDemo,end:['Reference found. Explore the catalog.','Referensi ditemukan. Jelajahi katalog.']},
 inventory:{title:'HR & GA Inventory',icon:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',run:inventoryDemo,end:['Two pens on the list. Stock unchanged.','Dua pulpen di daftar. Stok belum berubah.']},
 tools:{title:'Tools',icon:'M21 4.5l-4 4-2-2 4-4a6 6 0 0 0-8 7L3 17.5a2.5 2.5 0 1 0 3.5 3.5l8-8a6 6 0 0 0 6.5-8.5z',run:toolsDemo,end:['Image ready. Open full preview to download.','Gambar siap. Buka aplikasi untuk mengunduh.']}
}
let tour=Object.prototype.hasOwnProperty.call(steps,params.get('tour'))?params.get('tour'):'cover'
function picker(fromApp){
 const prev=document.activeElement
 entry.className='system choosing'
 entry.innerHTML='<div class="inner"><header><button id="go-back">← &nbsp;'+phrase('Back','Kembali')+'</button><button id="language">'+phrase('Bahasa Indonesia','English')+'</button></header><main><h1>'+phrase('Choose a demo','Pilih demo')+'</h1><p>'+phrase('Select a workflow to play it automatically.','Pilih alur kerja untuk memutar demo otomatis.')+'</p><div class="tour-grid"></div></main></div>'
 const group=q('.tour-grid',entry)
 for(const [id,info] of Object.entries(steps)){
  const button=document.createElement('button')
  button.dataset.tourId=id
  button.innerHTML='<span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true"><path d="'+info.icon+'"/></svg></span>'+info.title+'<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>'
  button.onclick=()=>{tour=id;if(fromApp)reset(true);else launch(true)}
  group.append(button)
 }
 $('language').onclick=()=>{lang=lang==='en'?'id':'en';picker(fromApp)}
 $('go-back').onclick=()=>{
  if(!fromApp){menu();$('run').focus({preventScroll:true});return}
  q('#root').inert=false;entry.hidden=true
  if(prev?.isConnected)prev.focus({preventScroll:true})
 }
 q('#root').inert=true;entry.hidden=false;entry.scrollTop=0
 const heading=q('h1',entry);heading.tabIndex=-1;heading.style.outline='none';heading.focus({preventScroll:true})
}
addEventListener('nm-picker',()=>{if(!state.active&&entry.hidden)picker(true)})
addEventListener('keydown',e=>{
 if(!entry.hidden&&entry.classList.contains('choosing')&&e.key==='Escape'){
  e.preventDefault();e.stopImmediatePropagation();$('go-back').click()
 }
},true)
if(params.get('play')==='1')launch(true)
else if(params.get('choose')==='1')picker(false);else menu()

})()
