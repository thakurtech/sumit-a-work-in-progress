const exhibits=[
['Wristwatch','Time on my hands','From the watch selfie at home to the one at work, I’ve always had a thing for watches.','Walk through the years','home'],
['Coffee','Five minutes to myself','If I could sit with myself over coffee, I’d ask which part of today I want to remember.','Write it down','archive'],
['First earnings','$75','A tenth grader earned this. I still remember the number.','Read about Ben','school'],
['Laptop','The things I build','A café point of sale, a notes app, little birthday websites. I keep finding reasons to build things.','Record a win','archive'],
['Passport','Two cities','The first place I picture is Singapore. The second is London.','Open my travel plans','cities'],
['Envelope','For a hard night','I wrote this for the version of me who’s convinced he’s run out of options.','Read the letter','letter']]
const icons=[
'<rect x="68" y="6" width="64" height="188" rx="12" fill="#493328"/><circle cx="100" cy="100" r="62" fill="#caa569"/><circle cx="100" cy="100" r="55" fill="#1e2d36"/>'+Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 100 100)" d="M100 51v7"/>').join('')+'<path fill="none" d="M70 83l30 17 27-29"/>',
'<ellipse cx="98" cy="153" rx="86" ry="20"/><circle cx="155" cy="99" r="29" fill="none" stroke-width="12"/><path d="M25 72Q30 151 75 151H116Q153 137 154 72Z"/><ellipse cx="90" cy="72" rx="65" ry="16" fill="#45281b"/><path fill="none" d="M65 43Q41 31 67 15M104 46Q82 39 104 17"/>',
'<path d="M10 50H190V150H10Z" fill="#445b48"/><rect x="18" y="58" width="164" height="84" fill="none"/><text x="100" y="118" text-anchor="middle" style="font:54px editor">$75</text>',
'<rect x="21" y="34" width="158" height="110" rx="8" fill="#232833"/><path d="M3 145H197L181 158H18Z"/><path d="M79 72L60 89L79 106M123 72L142 89L123 106M109 60L93 118" fill="none"/>',
'<rect x="43" y="18" width="114" height="164" rx="8" fill="#222d44"/><circle cx="100" cy="98" r="35" fill="none"/><ellipse cx="100" cy="98" rx="15" ry="35" fill="none"/><path d="M65 98H135M75 144H125"/>',
'<rect x="10" y="44" width="180" height="118" fill="#d3b88d"/><path d="M10 44L100 112L190 44Z"/><circle cx="100" cy="108" r="16" fill="#9a382b"/>']
function objectArt(i){return '<svg viewBox="0 0 200 200" aria-hidden="true" style="stroke:#f0dcaf;stroke-width:3;fill:#f8e7c2">'+icons[i]+'</svg>'}
const rooms=[['Childhood',[3,10,11,2],[0,1]],['School',[6,12,14,13],[2,3]],['Midnight office',[15,0,1,7],[3,2]],['Study',[5,8,16,18],[4,3]],['Penthouse',['sg',5,'uk',8],[4,5]],['Rooftop',['uk',4,'sg',12],[5,1]]]
const studio=$('#studio'),stage=$('#stage')
let roomNo=0,yaw=0,position=0,roomTouch
function placeCamera(){
 const distance=Math.min(stage.clientWidth*1.18,stage.clientHeight*1.38),r=Math.max(stage.clientWidth*.50,stage.clientHeight*.65)
 stage.style.perspective=distance+'px'
 studio.style.width=2*r+'px';studio.style.height=stage.clientHeight*.98+'px'
 studio.style.setProperty('--r',r+'px')
 studio.style.transform='translate(-50%,-50%) translateZ('+(r-distance*.14+position*r*.135)+'px) rotateY('+yaw+'deg)'
 const facing=((yaw/90)%4+4)%4
 all('.partition').forEach((p,i)=>p.inert=i!==facing)
 $('#roomTip').textContent='Wall '+(facing+1)+' of 4 · Swipe to turn'
}
function room(d){
 roomNo=(roomNo+d+6)%6;yaw=0;position=0
 const [label,works,objects]=rooms[roomNo]
 studio.style.setProperty('--vista',roomNo<4?'url(rooms.webp)':'url(cities.webp)');studio.style.setProperty('--place',roomNo<4?((roomNo%2)*100+'% '+(roomNo>1?100:0)+'%'):('50% '+(roomNo===4?0:100)+'%'));studio.style.setProperty('--zoom',roomNo<4?'202% 202%':'cover')
 $('#roomHeading').textContent=label
 $('#roomIndex').textContent='0'+(roomNo+1)+' / 06'
 studio.innerHTML='<div class="floor"></div><div class="roof"></div>'
 works.forEach((id,i)=>{
 let wall=document.createElement('div'),obj=objects[i%2]
 wall.className='partition'+(typeof id==='string'?' window':'')
 wall.style.transform='rotateY('+(-90*i)+'deg) translateZ(calc(-1 * var(--r)))'
 wall.innerHTML='<button class="hung" aria-label="Open '+(typeof id==='string'?id:names[id])+'">'+visual(id)+'</button><div class="plinth"><button class="treasure" aria-label="'+exhibits[obj][0]+'">'+objectArt(obj)+'</button><span>'+exhibits[obj][0]+'</span></div>'
 wall.querySelector('.hung').onclick=()=>typeof id==='string'?look(id==='uk'?1:0):openPic(id)
 wall.querySelector('.treasure').onclick=()=>inspectObject(obj)
 studio.append(wall)
 })
 $('#roomList').innerHTML=rooms.map((r,i)=>'<button onclick="room('+(i-roomNo)+')" aria-pressed="'+(i===roomNo)+'">'+r[0]+'</button>').join('')
 const strip=$('#roomList');strip.scrollLeft=strip.children[roomNo].offsetLeft-strip.offsetLeft-strip.clientWidth/2+45
 studio.style.transition='none';placeCamera();studio.getBoundingClientRect();studio.style.transition=''
 if(!quiet.matches&&!document.startViewTransition)studio.animate([{opacity:.1},{opacity:1}],{duration:650})
}
function inspectObject(n){
 const [name,title,copy,action,target]=exhibits[n]
 $('#detail').innerHTML='<small>'+name+'</small><div class="model" tabindex="0" aria-label="Rotate '+name+'"><div>'+Array.from({length:9},(_,j)=>'<div style="transform:translateZ('+j+'px)">'+objectArt(n)+'</div>').join('')+'</div></div><h3>'+title+'</h3><p>'+copy+'</p><button class=line id=objectLink>'+action+' ↗</button>'
 const model=$('.model'),shape=$('.model>div')
 let angle=-14,startX
 model.onpointerdown=e=>{startX=e.clientX;model.setPointerCapture(e.pointerId)}
 model.onpointermove=e=>{if(startX==null)return;angle+=(e.clientX-startX)*.95;startX=e.clientX;shape.style.rotate='y '+angle+'deg'}
 model.onpointerup=model.onpointercancel=()=>startX=null
 model.onkeydown=e=>{if(e.key.startsWith('Arrow')){angle+=e.key==='ArrowLeft'?-20:20;shape.style.rotate='y '+angle+'deg'}}
 $('#objectLink').onclick=()=>{$('#exhibit').close();if(target==='letter')showLetter();else {if(target==='cities')visit(3);location.hash=target==='cities'?'suite':target}}
 let planLink=document.createElement('button');planLink.className='line';planLink.style.display='block';let goalId=[4,2,1,3,5,0][n];planLink.textContent='Plan · '+currentPlan().g[goalId].name+' →';planLink.onclick=()=>{$('#exhibit').close();selectGoal(goalId);location.hash='today'};$('#detail').append(planLink)
 $('#exhibit').showModal()
}
function turnRoom(d){yaw+=90*d;position=0;placeCamera()}
function walk(d){position=Math.min(2,Math.max(-1,position+d));placeCamera()}
stage.onkeydown=e=>{const keys={ArrowLeft:()=>turnRoom(-1),ArrowRight:()=>turnRoom(1),ArrowUp:()=>walk(1),ArrowDown:()=>walk(-1)};if(keys[e.key]){e.preventDefault();keys[e.key]()}}
stage.onpointerdown=e=>roomTouch=e.clientX
stage.onpointercancel=()=>roomTouch=null
stage.onpointerup=e=>{if(roomTouch==null)return;let dx=e.clientX-roomTouch;roomTouch=null;if(Math.abs(dx)>36){turnRoom(dx<0?1:-1);const avoid=e=>e.stopPropagation();stage.addEventListener('click',avoid,true);setTimeout(()=>stage.removeEventListener('click',avoid,true),280)}}
room(0);addEventListener('resize',placeCamera)
