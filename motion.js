const picks=[5,15,8,1],stack=$('.stack'),film=$('.film'),run=$('#run')
let pick=0,playing=!quiet.matches,elapsed=0,prevTime=0,raf=0,drag=null,blockClick=false
for(const [i,n] of picks.entries()){
 const b=document.createElement('button')
 b.className='leaf'
 b.innerHTML=photo(n)
 b.onclick=()=>{if(!blockClick&&pick===i)openPic(n)}
 stack.append(b)
 const s=document.createElement('button')
 s.setAttribute('aria-label','Portrait '+(i+1)+' · '+names[n]);s.onclick=()=>selectCover(i,true);film.append(s)
}
function icon(){
 document.querySelector(".folio").classList.toggle('paused',!playing)
 run.setAttribute('aria-label',playing?'Pause portraits':'Play portraits')
 run.innerHTML='<svg viewBox="0 0 16 16"><path d="'+(playing?'M3 2h3v12H3zM10 2h3v12h-3z':'M3 1L14 8L3 15Z')+'"/></svg>'
}
function selectCover(i,manual=false){
 pick=(i+4)%4;elapsed=0
 if(manual)playing=false
 stack.classList.remove('intro')
 all('.leaf').forEach((b,j)=>{b.dataset.slot=(j-pick+4)%4;b.inert=j!==pick})
 all('.film button').forEach((b,j)=>b.setAttribute('aria-current',j===pick))
 $('#folioNo').textContent='0'+(pick+1)
 icon();schedule()
}
function change(d){selectCover(pick+d,true)}
function canRun(){return playing&&!document.hidden&&!$('dialog[open]')&&!drag&&scrollY<innerHeight*.65}
function schedule(){
 cancelAnimationFrame(raf);raf=0;prevTime=0
 film.style.setProperty('--elapsed',playing?elapsed/6800:1)
 if(canRun())raf=requestAnimationFrame(tick)
}
function tick(t){
 if(!canRun()){raf=0;return}
 if(prevTime)elapsed+=Math.min(t-prevTime,100)
 prevTime=t
 if(elapsed>=6800){selectCover(pick+1);return}
 film.style.setProperty('--elapsed',elapsed/6800)
 raf=requestAnimationFrame(tick)
}
selectCover(0);stack.classList.add('intro')
run.onclick=()=>{playing=!playing;icon();schedule()}
document.addEventListener('visibilitychange',schedule)
all('dialog').forEach(d=>d.addEventListener('close',schedule))
quiet.addEventListener('change',()=>{playing=!quiet.matches;icon();schedule()})
stack.onpointerdown=e=>{if(!e.isPrimary)return;drag={x:e.clientX,y:e.clientY};blockClick=false;e.target.setPointerCapture(e.pointerId)}
stack.onpointermove=e=>{
 let box=stack.getBoundingClientRect()
 if(drag){let dx=e.clientX-drag.x;if(Math.abs(dx)>9)blockClick=true
 if(!quiet.matches){stack.style.setProperty('--dx',Math.min(65,Math.max(-65,dx))+'px');stack.style.setProperty('--dr',Math.max(-8,Math.min(8,dx*.09))+'deg')}
 }else if(!quiet.matches&&e.pointerType==='mouse'){stack.style.setProperty('--ry',((e.clientX-box.left)/box.width-.5)*8+'deg');stack.style.setProperty('--rx',(.5-(e.clientY-box.top)/box.height)*6+'deg')}
}
stack.onpointerleave=()=>{stack.style.removeProperty('--rx');stack.style.removeProperty('--ry')}
stack.onpointercancel=stack.onpointerup=e=>{
 if(!drag)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag=null;stack.style.removeProperty('--dx');stack.style.removeProperty('--dr')
 if(e.type==='pointerup'&&Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy))change(dx<0?1:-1)
 else schedule()
 setTimeout(()=>blockClick=false,180)
}
stack.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){change(e.key==='ArrowRight'?1:-1);$('.leaf[data-slot="0"]').focus({preventScroll:true})}}
let playTimer=0
function stopDay(){clearInterval(playTimer);playTimer=0;$('#playDay').textContent='Play the day ↗'}
$('#playDay').onclick=()=>{
 if(playTimer){stopDay();return}
 let i=0;day(i);$('#playDay').textContent='Pause the day'
 playTimer=setInterval(()=>{
 if(document.hidden||$('dialog[open]'))return
 day(++i)
 if(!quiet.matches)$('#moment').animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],550)
 if(i===moments.length-1)stopDay()
 },5200)
}
const chapters=all('main section'),links=all('#menu nav a')
let queued=false,lastChapter=-1
function track(){
 queued=false
 const vh=innerHeight,sy=scrollY
 $('#readLine').style.setProperty('--read',Math.min(1,sy/Math.max(1,document.documentElement.scrollHeight-vh)))
 let k=chapters.findLastIndex(s=>s.getBoundingClientRect().top<=vh*.45)
 if(k!==lastChapter){
 links.forEach((a,i)=>a.setAttribute('aria-current',i===k));lastChapter=k
 if(chapters[k]?.id!=='future')stopDay()
 }
 if(sy<vh){
 if(!raf&&canRun())schedule()
 if(!quiet.matches){
 $('#cover h1').style.translate='0 '+sy*.13+'px'
 $('.edition').style.translate='0 '+sy*.06+'px'
 $('.folio').style.transform='translateY('+(-sy*.033)+'px)'
 }
 }
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(track)}},{passive:true})
addEventListener('resize',track);track()
$('.gallery').addEventListener('keydown',e=>{
 if($('#roll').classList.contains('grid')||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();rotateRoom(e.key==='ArrowLeft'?-1:1)
 $('.wall:not([inert]) button').focus({preventScroll:true})
})
