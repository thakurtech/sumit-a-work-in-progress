const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const names=['Under the lights','A little out of focus','The pink album','Mumma’s favourite child','The handshake I imagine','I quite like my eyes','Blue tie, school days','The watch deserved a close-up','Caught smiling','Yup, that’s me','The thread','31 August 2023','Four above the road','Everyone in the mirror','School, wide angle','Watch check','One take','One more take','Seven versions of me']
const ratios=[4/3,4/3,1536/691,.75,2/3,.75,1456/1536,691/388,1,691/1050,1536/1174,.75,1157/1536,1505/1536,16/9,.75,.75,.75,2/3]
const walls=[[10,11],[2,3],[6,14],[12,13],[0,1],[7,15],[16,17],[8,5],[18],[9,4]]
const order=walls.flat()
const labels=['Through the years','The family album','School days','Friends','Under the lights','The watch collection','Two takes','The suit and tie','Different days','Then and now']
function photo(n){return '<span data-photo="'+n+'" class="frame '+([3,7,8,9].includes(n)?'':'original')+'" style="--ratio:'+ratios[n]+';--pos:'+(n===0?'65%':'50%')+'"><img alt="'+names[n]+'" src="'+n+'.webp" loading="lazy" decoding="async"></span>'}
for(const el of all('[data-fill]'))el.innerHTML=photo(+el.dataset.fill);$('#student').innerHTML=photo(6);$('#family').innerHTML=photo(3);$('#meeting').innerHTML=photo(4)
let index=0
function openPic(n){index=order.indexOf(n);$('#big').innerHTML=photo(n);resetGrade();$('#description').textContent=(index+1)+' / 19  ·  '+names[n];if(!$('#viewer').open)$('#viewer').showModal()}
function step(d){openPic(order[(index+d+order.length)%order.length])}
let x
$('#big').ontouchstart=e=>x=e.touches[0].clientX
$('#big').ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45)step(dx<0?1:-1)}
document.onkeydown=e=>{if($('#viewer').open&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1)}
function showLetter(){$('#letter').showModal();$('#letter').scrollTop=0}
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d&& !d.matches(':hover'))d.close()}})
const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('seen')}),{threshold:.08})
all('section').forEach((s,i)=>{let a='<a href="#'+s.id+'" aria-label="'+s.dataset.title+'">';$('#menu nav').insertAdjacentHTML('beforeend',a+'<small>0'+i+'</small>'+s.dataset.title+'</a>');$('#rail').insertAdjacentHTML('beforeend',a+'</a>');obs.observe(s)})
$('#menu nav').onclick=()=>$('#menu').close()
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})}clock();setInterval(clock,10000)
for(let i=0;i<85;i++){let h=40+Math.sin(i*39)**2*126;$('#blocks').insertAdjacentHTML('beforeend','<rect x="'+i*15+'" y="'+(460-h)+'" width="24" height="'+h+'" fill="'+(i%3?'#263349':'url(#glass)')+'"/>')}
for(let i=0;i<95;i++)$('#water').insertAdjacentHTML('beforeend','<rect x="'+(i*137%1180)+'" y="'+(466+i*47%130)+'" width="'+(20+i%46)+'" height="2" fill="#ffd792" opacity="'+(i%4*.11)+'"/>')
let moments=[
['06:30','Two coffees by the window. My wife and I have a gym date in twenty minutes. Neither of us has moved.','#263c61','#ffb16d',0],
['09:00','Plain sweatshirt, good watch, Mercedes downstairs. I’ve got the whole drive to think through one difficult decision.','#436b98','#ffe2aa',-130],
['13:00','Suit on. I imagine leading 30,000 people. What happens to the newest person on the team if we get this decision wrong?','#325984','#aacce2',-225],
['17:30','I call Sneha. I want to know what’s going on at home, right down to the details everyone else skips.','#442f62','#f08048',20],
['20:00','Date night. The Batman Edition BE 6, a long drive with my wife and absolutely no intention of acting our age. London next?','#060d21','#3c4779',220]]
moments.forEach(([t],i)=>$('.times').insertAdjacentHTML('beforeend','<button onclick="stopDay();day('+i+')">'+t+'</button>'))
function day(i){let [t,msg,a,b,y]=moments[i];$('#moment').textContent=msg;$('#topsky').setAttribute('stop-color',a);$('#horizon').setAttribute('stop-color',b);$('#sun').style.transform='translateY('+y+'px)';all('.times button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))}
day(0)
let side=0
walls.forEach((items,i)=>{
 const w=document.createElement('div');w.className='wall';w.style.transform='rotateY('+i*36+'deg) translateZ(-153.884vw)'
 w.innerHTML=items.map(n=>'<button data-n="'+n+'" onclick="openPic('+n+')">'+photo(n)+'</button>').join('')
 $('.world').append(w)
})
function rotateRoom(d){
 side+=d
 const active=((side%10)+10)%10
 $('.world').style.transform='translateZ(153.884vw) rotateY('+(-side*36)+'deg)'
 all('.wall').forEach((el,i)=>el.inert=i!==active)
 $('#wallName').textContent=String(active+1).padStart(2,'0')+' / 10   —   '+labels[active]
}
rotateRoom(0)
let dragX
$('.gallery').onpointerdown=e=>{dragX=e.clientX}
$('.gallery').onpointerup=e=>{if(dragX==null||$("#roll").classList.contains("grid"))return;const delta=e.clientX-dragX;dragX=null;if(Math.abs(delta)>38){rotateRoom(delta<0?1:-1);const stop=e=>e.stopPropagation();$('.gallery').addEventListener('click',stop,true);setTimeout(()=>$('.gallery').removeEventListener('click',stop,true),250)}}
$('.gallery').onpointercancel=()=>dragX=null
let current=0,busy=false
const ages=[3,6,5,4],titles=['Mumma’s favourite child','School days','24 December 2026','The handshake I imagine']
function flip(){
 if(busy)return
 let frame=$('#family .frame'),source=frame.querySelector('img')
 let c=$('#dust'),ctx=c.getContext('2d'),rect=c.getBoundingClientRect(),f=frame.getBoundingClientRect()
 const W=c.width=Math.round(rect.width),H=c.height=Math.round(rect.height),ox=f.x-rect.x,oy=f.y-rect.y
 const show=()=>{current=(current+1)%ages.length;let id=ages[current];$('#family').innerHTML=photo(id);$('#family').onclick=()=>openPic(id);$('#caption').textContent=titles[current];$('#turn').textContent=['Then to now ↗','Fast forward ↗','The handshake ↗','Back to childhood ↶'][current]}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!source.complete||!source.naturalWidth){show();return}
 const scale=Math.max(f.width/source.naturalWidth,f.height/source.naturalHeight),w=source.naturalWidth*scale,h=source.naturalHeight*scale
 ctx.drawImage(source,ox+(f.width-w)/2,oy+(f.height-h)/2,w,h)
 const rgba=ctx.getImageData(0,0,W,H).data,parts=[]
 for(let i=0;i<3600;i++){
 let x=Math.floor(ox+Math.random()*f.width),y=Math.floor(oy+Math.random()*f.height),j=(x+y*W)*4
 parts.push([x,y,(Math.random()-.5)*140,-Math.random()*125,'rgb('+rgba[j]+','+rgba[j+1]+','+rgba[j+2]+')',Math.random()*4+1])
 }
 busy=true;const start=performance.now();let changed=false
 function render(t){
 const u=Math.min(1,(t-start)/1200)
 if(u>=.49&&!changed){show();changed=true}
 const a=Math.sin(Math.PI*u)
 $('#family').style.opacity=Math.pow(1-a,1.4)
 ctx.clearRect(0,0,W,H);ctx.globalAlpha=a*.92
 for(const [x,y,v,b,color,size] of parts){ctx.fillStyle=color;ctx.fillRect(x+v*a,y+b*a,size,size)}
 if(u<1)requestAnimationFrame(render);else{busy=false;ctx.clearRect(0,0,W,H);$('#family').style.opacity=1}
 }
 requestAnimationFrame(render)
}
function reveal(n){$('.compare').style.setProperty('--cut',n+'%');$('.compare input').value=n}
$('.compare input').oninput=e=>reveal(e.target.value)
let take=16
function swapTake(){take=take===16?17:16;$('#mirror').innerHTML=photo(take);$('#mirror').onclick=()=>openPic(take);$('#takes').textContent=take===17?'First take ↶':'Next take →'}
function resetGrade(){$('#big').classList.remove('raw');$('#grade').textContent='Show original'}
function toggleGrade(){let raw=$('#big').classList.toggle('raw');$('#grade').textContent=raw?'Show enhanced':'Show original'}
function toggleGrid(){
const grid=$('#roll').classList.toggle('grid')
$('#gridBtn').textContent=grid?'3D view':'All 19'
all('.wall').forEach((w,i)=>w.inert=!grid&&i!==((side%10+10)%10))
$('#wallName').textContent=grid?'All photographs':''
if(!grid)rotateRoom(0)
$('.gallery').scrollTop=0
}
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
all('h2').forEach(el=>{
 let i=0
 function walk(node){for(const child of [...node.childNodes]){
 if(child.nodeType===3){const frag=document.createDocumentFragment()
 child.textContent.split(/(\s+)/).forEach(word=>{if(!word.trim())frag.append(word);else{const s=document.createElement('span');s.className='word';s.textContent=word;s.style.setProperty('--i',i++);frag.append(s)}});child.replaceWith(frag)
 }else walk(child)
 }}
 walk(el)
})
