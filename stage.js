(()=>{
const root=document.documentElement,{esc}=stUI
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),span=(v,a,b)=>clamp((v-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>t*t*(3-2*t)
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,t)=>{a=rgb(a);b=rgb(b);return 'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t)))+')'}
const moving=()=>!quiet.matches
const go=id=>{if(id==='cover')scrollTo({top:0});else document.getElementById(id).scrollIntoView();history.replaceState(null,'','#'+id)}
window.toCover=()=>go('cover')
all('a[href="#cover"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();toCover()}))
addEventListener('hashchange',()=>{if(location.hash==='#cover')scrollTo({top:0})})

/* One loop eases every scroll-linked scene, then sleeps */
const scenesOn=[]
let loop=0
function scene(el,range,draw){scenesOn.push({el,range,draw,at:null})}
function wake(){if(!loop)loop=requestAnimationFrame(frame)}
function frame(){
 loop=0;let busy=false
 for(const s of scenesOn){
 const box=s.el.getBoundingClientRect()
 if(s.at!==null&&(box.bottom<-200||box.top>innerHeight+200)&&!s.force)continue
 const to=s.range(box)
 s.at=s.at===null||s.force||!moving()?to:mix(s.at,to,.14)
 if(Math.abs(s.at-to)<.0004)s.at=to;else busy=true
 s.force=false;s.draw(s.at)
 }
 if(busy)wake()
}
const redraw=()=>{scenesOn.forEach(s=>s.force=true);wake()}

/* Cover: the name parts, the portrait comes forward, the room goes dark */
const cover=$('#cover'),folio=$('.folio'),[first,last]=all('#cover h1 text')
const edges=['.edition','.mark','#welcome','#cover .foot','.transport'].map($)
scene($('.coverTrack'),b=>clamp(-b.top/innerHeight),p=>{
 if(!moving())return
 const e=smooth(span(p,0,.5)),W=stack.offsetWidth,H=stack.offsetHeight,vw=innerWidth,vh=innerHeight
 const S=Math.max(vw/W,1.34*vh/H)*1.08,k=Math.pow(S,e)
 folio.style.transformOrigin='50% '+H*.38+'px'
 folio.style.transform=p?'translateY('+(vh/2-folio.offsetTop-H*.38)*e+'px) scale('+k+')':''
 folio.style.zIndex=p>.02?4:''
 first.style.transform='translateX('+-e*700+'px)';last.style.transform='translateX('+e*800+'px)'
 edges.forEach(el=>{el.style.opacity=1-span(p,.02,.2)})
 all('.leaf:not([data-slot="0"])').forEach(l=>l.style.opacity=p>.02?1-span(p,.05,.25):'')
 all('.leaf[data-slot="0"]').forEach(l=>l.style.opacity='')
 $('#veil').style.opacity=smooth(span(p,.26,.62))
 cover.classList.toggle('leaving',p>.2)
})

/* Cover light: slow cloth in raking light, bending towards the pointer */
function silk(){
 const c=$('#silk'),gl=c.getContext('webgl',{antialias:false,powerPreference:'low-power'});if(!gl)return
 const make=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram()
 gl.attachShader(pr,make(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
 gl.attachShader(pr,make(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec2 r,m;uniform float t;
float f(vec2 p){p+=.45*sin(p.yx*1.7+t*vec2(.21,.17));p+=.28*sin(p.yx*3.1-t*vec2(.13,.19));return sin(p.x*2.3+p.y*1.4)*.5+sin(p.x*4.4-p.y*2.2+t*.2)*.22;}
void main(){vec2 u=gl_FragCoord.xy/r.y,d=u-m;u-=d*.16*exp(-dot(d,d)*5.);float h=f(u*1.35),x=f(u*1.35+vec2(.025,.0))-h,y=f(u*1.35+vec2(.0,.025))-h;
float l=dot(normalize(vec3(-x*7.,-y*7.,1.)),normalize(vec3(-.5,.65,.9)));
vec3 c=mix(vec3(.80,.755,.69),vec3(.965,.955,.93),smoothstep(.25,.95,l));gl_FragColor=vec4(c,1.);}`))
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0)
 const u=n=>gl.getUniformLocation(pr,n),R=u('r'),M=u('m'),T=u('t');let x=.8,y=.5,tx=x,ty=y,run=0,time=6,before=0
 const size=()=>{c.width=innerWidth*.5;c.height=cover.clientHeight*.5;gl.viewport(0,0,c.width,c.height)}
 cover.addEventListener('pointermove',e=>{tx=e.clientX/innerHeight;ty=1-e.clientY/innerHeight})
 const paint=()=>{gl.uniform2f(R,c.width,c.height);gl.uniform2f(M,x,y);gl.uniform1f(T,time);gl.drawArrays(gl.TRIANGLES,0,3)}
 function live(now){run=0;if(document.hidden||scrollY>innerHeight*.6||$('dialog[open]')||!moving())return
 if(now-before>30){time+=Math.min(.05,(now-before)/1000);before=now;x=mix(x,tx,.06);y=mix(y,ty,.06);paint()}run=requestAnimationFrame(live)}
 const start=()=>{if(!run)run=requestAnimationFrame(live)}
 size();paint();start();addEventListener('resize',()=>{size();paint()});addEventListener('scroll',start,{passive:true});document.addEventListener('visibilitychange',start);all('dialog').forEach(d=>d.addEventListener('close',start))
}

/* Flight: one stop per year, the camera travels on scroll */
const D=1900
const stops=[
['2005','Mumma’s favourite child.','home','Little Sumit','#14202b',[[3,-33,-8,30,-60,16],[2,34,19,44,-190,-14]]],
['Class X','I still remember the amount. $75.','school','My first earnings','#1b2b3b',[[6,-34,8,32,-40,14],[14,38,-22,42,-160,-16]]],
['College','Always room for one more person in the frame.','friends','All of us','#2b2320',[[12,-38,4,28,-60,18],[13,40,-20,30,-200,-16],[0,36,17,30,-60,-12]]],
['2024','Engineering classes. Then the night shift.','now','After hours','#0b111b',[[16,-34,10,28,-40,16],[17,-17,-27,20,-330,8],[1,33,-6,40,-120,-16]]],
['2026','On the other side of the call.','evidence','Evidence room','#2a1720',[[15,34,-4,32,-50,-16],[18,-34,9,34,-140,14]]],
['2032','Two coffees by the window. Imagined, for now.','suite','Two cities','#46272b',[['sg',-34,-16,48,-120,14],['uk',33,17,46,-60,-14]]],
['Today','Hey, Sumit.','end','My letter','#141a24',[[5,-32,3,32,-50,14],[4,33,-4,30,-140,-14]]]]
const flight=$('#flight'),links=all('.stops a'),parts=[];let stopNow=-1,starsAt=0
stops.forEach(([label,,,,,pics],i)=>{
 const y=document.createElement('div');y.className='year';y.textContent=label;y.ariaHidden=true;flight.append(y);parts.push({el:y,i,z:-350,x:0,y:0,r:0})
 pics.forEach(([id,x,y,w,z,r],k)=>{const b=document.createElement('button');b.innerHTML=visual(id);b.ariaLabel=typeof id==='string'?(id==='sg'?'Singapore':'London'):names[id]
 b.querySelectorAll('img').forEach(m=>m.loading='eager')
 b.onclick=()=>typeof id==='string'?look(id==='uk'?1:0):openPic(id);flight.append(b);parts.push({el:b,i,z,x,y,w,r,k})})
})
const sky=$('#stars'),ink=sky.getContext('2d'),dots=Array.from({length:240},()=>[(Math.random()-.5)*2600,(Math.random()-.5)*1800,Math.random()*3000])
function sizeSky(){const q=Math.min(devicePixelRatio,1.5);sky.width=innerWidth*q;sky.height=innerHeight*q;ink.setTransform(q,0,0,q,0,0)}
function fly(p){
 if(!moving())return
 const raw=p*(stops.length-1),n=Math.min(stops.length-2,Math.floor(raw)),at=n+smooth(raw-n),cam=at*D,small=innerWidth<761
 for(const o of parts){
 const z=o.z-o.i*D+cam,a=Math.min(span(z,-D*.95,-D*.55),1-span(z,180,620)),on=a>.01
 o.el.style.visibility=on?'visible':'hidden'
 if(!on)continue
 o.el.style.opacity=a
 if(o.w)o.el.style.width=small?'min('+o.w*.8+'svh,'+(o.w>40?50:36)+'vw)':'min('+o.w+'vh,'+o.w*.78+'vw)'
 o.el.style.transform='translate(-50%,-50%) translate3d('+(small&&o.w?[-20,21,23][o.k]:o.x)+'vw,'+(small&&o.w?[-25,20,-27][o.k]:o.y)+'svh,'+z+'px) rotateY('+o.r+'deg)'
 o.el.inert=!!o.w&&Math.abs(at-o.i)>.4
 }
 const near=Math.round(at),l=Math.floor(at),t=at-l
 $('#timeline').style.background=blend(stops[l][4],stops[Math.min(l+1,6)][4],t)
 links.forEach((a,i)=>a.style.setProperty('--fill',clamp(at-i+(i===6?1:0))))
 if(near!==stopNow){stopNow=near;const s=stops[near];links.forEach((a,i)=>a.setAttribute('aria-current',i===near))
 const box=$('#stopText');box.innerHTML='<p>'+s[1]+'</p><button>'+s[3]+' ↗</button>';box.lastChild.onclick=()=>{if(s[2]==='suite')visit(3);go(s[2])}
 box.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:600,easing:'cubic-bezier(.2,.75,.15,1)'})}
 const w=innerWidth,h=innerHeight,speed=clamp(cam-starsAt,-260,260);starsAt=cam
 ink.clearRect(0,0,w,h);ink.lineCap='round'
 for(const [x,y,z0] of dots){const d=((z0-cam)%3000+3000)%3000+60,e=Math.max(40,d+speed),f=700
 const px=w/2+x*f/d,py=h*.44+y*f/d;if(px<-50||px>w+50||py<-50||py>h+50)continue
 ink.strokeStyle='rgba(247,226,190,'+(1-d/3060)*.8+')';ink.lineWidth=Math.min(2.6,900/d)
 ink.beginPath();ink.moveTo(px,py);ink.lineTo(w/2+x*f/e+.1,h*.44+y*f/e);ink.stroke()}
}
const line=$('#timeline')
scene(line,b=>clamp(-b.top/Math.max(1,b.height-innerHeight)),fly)
links.forEach((a,i)=>{a.setAttribute('aria-label',stops[i][0]+' · '+stops[i][3]);a.addEventListener('click',e=>{if(!moving())return;e.preventDefault()
 scrollTo({top:line.offsetTop+(line.offsetHeight-innerHeight)*i/(stops.length-1)})})})

/* Even if */
const lines=all('#even p');lines.forEach(p=>p.innerHTML=p.innerHTML.split(/<br\s*\/?>/).map(t=>'<span>'+t+'</span>').join('<br>'))
const lit=all('#even p span')
scene($('#even'),b=>clamp((innerHeight*.72-b.top)/(innerHeight*.72)),p=>lit.forEach((s,i)=>s.style.setProperty('--lit',.16+.84*span(p*lit.length*1.05,i,i+1))))

/* Header */
const head=$('header');let lastY=scrollY
function headState(){const y=scrollY,d=y-lastY
 head.classList.toggle('solid',y>innerHeight*.6);if(y<innerHeight*.12)head.classList.remove('away');else if(Math.abs(d)>5)head.classList.toggle('away',d>0)
 lastY=y}
addEventListener('scroll',()=>{headState();wake()},{passive:true})
addEventListener('resize',()=>{sizeSky();redraw()})

/* Reveals */
const eye=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');eye.unobserve(e.target)}}),{rootMargin:'0px 0px -14% 0px'})
const veiled='.print>button,.friends-grid button,#watch,#mirror,.compare,#proofPhoto,#space,.views .cityPic'
all('main h2,main section article>*:not(h2),#today .planning>div,#road,.tools,.gallery,#stage,'+veiled).forEach(el=>{
 if(el.closest('#cover,.finalText,#grow')||(el.matches('article *')&&el.closest('#road')))return
 el.classList.add('rv');if(el.matches(veiled))el.classList.add('unveil')
 const n=[...el.parentElement.children].filter(c=>c.classList.contains('rv')).indexOf(el);el.style.setProperty('--d',Math.min(n,4)*.09+'s');eye.observe(el)
})
$('.finalText h2').classList.add('on')

/* A photograph travels from where it hangs to the viewer */
const plainOpen=openPic,plainStep=step;let turning=0
window.openPic=n=>{
 const was=$('#viewer').open,from=!was&&window.event?.target?.closest?.('button')?.querySelector('.frame')?.getBoundingClientRect()
 plainOpen(n);const pic=$('#big .frame');if(!moving()||!pic)return
 pic.style.animation='none';const to=pic.getBoundingClientRect(),opt={duration:620,easing:'cubic-bezier(.2,.75,.15,1)'}
 if(from?.width&&from.bottom>0&&from.top<innerHeight){$('#viewer').style.overflow='visible'
 pic.animate([{transform:'translate('+(from.x+from.width/2-to.x-to.width/2)+'px,'+(from.y+from.height/2-to.y-to.height/2)+'px) scale('+from.width/to.width+')'},{transform:'none'}],opt).finished.catch(()=>{}).then(()=>$('#viewer').style.overflow='')
 }else if(turning)pic.animate([{opacity:0,transform:'translateX('+turning*70+'px)'},{opacity:1,transform:'none'}],{...opt,duration:460})
}
window.step=d=>{turning=d;plainStep(d);turning=0}

/* Tuesday at 27, as one continuous day */
const clockAt=[390,540,780,1050,1200],sunY=[0,-130,-225,20,220],sunX=[-60,40,130,250,300],dark=[.3,0,0,.3,1]
$('#night').innerHTML=Array.from({length:90},(_,i)=>'<circle cx="'+(i*263%1200)+'" cy="'+(i*97%300)+'" r="'+(.7+i%3*.5)+'" fill="#fff3d6"/>').join('')
let dayAt=0,dayFrame=0,said=-1
function setDay(t){
 dayAt=t;const i=Math.min(3,Math.floor(t)),f=t-i,g=a=>mix(a[i],a[i+1],f),near=Math.round(t),mins=Math.round(g(clockAt)/5)*5,n=g(dark),y=g(sunY),x=g(sunX)
 const time=String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')
 $('#topsky').setAttribute('stop-color',blend(moments[i][2],moments[i+1][2],f));$('#horizon').setAttribute('stop-color',blend(moments[i][3],moments[i+1][3],f))
 $('#sun').style.transform='translate('+x+'px,'+y+'px)';$('#glow').style.transform='translateX('+x+'px)';$('#glow').style.opacity=(1-span(y,40,170))*.24
 $('#night').style.opacity=n*n;$('#glass rect:last-child').setAttribute('opacity',.14+.8*n)
 $('#dayClock').textContent=time;$('#dayDial').value=t;$('#dayDial').setAttribute('aria-valuetext',time)
 if(near!==said){said=near;$('#moment').textContent=moments[near][1];all('.times button').forEach((b,j)=>b.setAttribute('aria-pressed',j===near))}
}
window.day=i=>{cancelAnimationFrame(dayFrame);if(!moving())return setDay(i)
 const a=dayAt,t0=performance.now(),len=900+Math.abs(i-a)*500;(function go(){const u=clamp((performance.now()-t0)/len);setDay(mix(a,i,smooth(u)));if(u<1)dayFrame=requestAnimationFrame(go)})()}
$('#dayDial').oninput=e=>{cancelAnimationFrame(dayFrame);stopDay();setDay(+e.target.value)}
setDay(0)

/* Rooms lean with the pointer; the last wall lights where you look */
stage.addEventListener('pointermove',e=>{if(!moving()||e.pointerType!=='mouse')return;const b=stage.getBoundingClientRect();stage.style.perspectiveOrigin=50+((e.clientX-b.x)/b.width-.5)*22+'% '+(50+((e.clientY-b.y)/b.height-.5)*14)+'%'})
const lamp=$('#finale'),tiles=all('#tiles button')
lamp.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=lamp.getBoundingClientRect(),w=b.width/8,h=b.height/6
 tiles.forEach((t,i)=>{const d=Math.hypot(e.clientX-b.x-(i%8+.5)*w,e.clientY-b.y-(Math.floor(i/8)+.5)*h);t.style.opacity=mix(1,.28,clamp(d/(w*2.6)))})})
lamp.addEventListener('pointerleave',()=>tiles.forEach(t=>t.style.opacity=''))

/* Finishing a step deserves an answer, and a way back */
const toast=$('#toast');let toastTimer
function say(text,action,fn){toast.replaceChildren(Object.assign(document.createElement('span'),{textContent:text}));if(action){const b=document.createElement('button');b.textContent=action;b.onclick=()=>{toast.classList.remove('up');fn()};toast.append(b)}
 toast.classList.add('up');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('up'),7000)}
function burst(x,y){
 if(!moving())return
 const c=$('#sparks'),g=c.getContext('2d');c.style.display='block';c.width=innerWidth;c.height=innerHeight
 const bits=Array.from({length:70},(_,i)=>{const a=Math.random()*6.28,v=3+Math.random()*9;return {x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,s:2+Math.random()*5,r:a,c:['#e6bb90','#fff6e5','#c45d3d','#ffd48b'][i%4]}}),t0=performance.now()
 ;(function draw(){const u=(performance.now()-t0)/1300;g.clearRect(0,0,c.width,c.height);if(u>=1){c.style.display='none';return}
 g.globalAlpha=1-u*u;for(const b of bits){b.x+=b.vx;b.y+=b.vy;b.vx*=.965;b.vy=b.vy*.965+.24;b.r+=.12;g.save();g.translate(b.x,b.y);g.rotate(b.r);g.fillStyle=b.c;g.fillRect(-b.s,-b.s/3,b.s*2,b.s*.66);g.restore()}
 requestAnimationFrame(draw)})()
}
const plainFinish=finishStep
window.finishStep=()=>{const had=currentPlan().done.length,b=window.event?.target?.getBoundingClientRect?.();plainFinish();const done=currentPlan().done
 if(done.length<=had)return
 const id=done.at(-1).id;burst(b?.width?b.x+b.width/2:innerWidth/2,b?.width?b.y+b.height/2:innerHeight/2)
 say('Done · '+done.at(-1).t,'Undo',()=>{const i=currentPlan().done.findIndex(t=>t.id===id);if(i>=0)undoStep(i)})}
let seenStep,seenGoal
window.afterPlan=()=>{
 const p=currentPlan(),g=p.g[p.i],bar=$('#queue progress'),to=g.log.at(-1)?.v??0,key=p.i+':'+to
 if(moving()&&seenStep!==undefined&&seenStep!==(g.q[0]?.id??''))[...$('#nowTask').children].forEach((el,i)=>el.animate([{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],{duration:650,delay:i*60,fill:'backwards',easing:'cubic-bezier(.2,.75,.15,1)'}))
 if(moving()&&seenGoal!==undefined&&seenGoal!==key&&bar){const from=seenGoal.startsWith(p.i+':')?+seenGoal.split(':')[1]:0,t0=performance.now();(function grow(){const u=clamp((performance.now()-t0)/900);bar.value=mix(from,to,smooth(u));if(u<1&&bar.isConnected)requestAnimationFrame(grow)})()}
 seenStep=g.q[0]?.id??'';seenGoal=key
}
afterPlan()

/* Finder */
const finder=$('#finder'),field=$('#findText'),list=$('#found');let hits=[],pickAt=0,saved=[]
function everything(){
 const p=currentPlan(),to=id=>()=>go(id)
 return [
 ['Check in with myself','Action',to('daily')],['See my week as a poster','Action',()=>openWeek()],['Start a 15 minute focus session','Action',()=>openFocus(15)],['Add a step to my plan','Action',()=>editStep(-1)],['Log progress','Action',()=>logValue()],['Record a win','Action',()=>journal('Achievement')],
 ['Read my rough-day letter','Action',()=>showLetter()],['Take a minute and breathe','Action',()=>routeMood(4)],['Talk to myself','Action',()=>reflect()],['Play my story','Action',()=>startFilm()],['Sound on or off','Action',()=>music()],['Voice note','Action',()=>journal('Voice note')],['Export journal and plan','Action',()=>backup()],
 ...p.g.flatMap((g,i)=>[[g.name+' · '+g.title,'Goal',()=>{selectGoal(i);go('today')}],...g.q.map(t=>[t.t,g.name+' step',()=>{selectGoal(i);go('today')}])]),
 ...chapters.map(s=>[s.dataset.title,'Chapter',to(s.id)]),
 ...names.map((n,i)=>[n,'Photo',()=>openPic(i),i]),...saved.map(n=>[n.title,n.kind,to('archive')])]
}
function search(){
 const words=field.value.toLowerCase().split(/\s+/).filter(Boolean),pool=everything()
 hits=words.length?pool.filter(h=>words.every(w=>(h[0]+' '+h[1]).toLowerCase().includes(w))).slice(0,40):pool.filter(h=>['Action','Chapter'].includes(h[1]))
 list.innerHTML=hits.map((h,i)=>'<div role=option id=hit'+i+' data-i='+i+'>'+(h[3]===undefined?'':photo(h[3]))+'<span>'+esc(h[0])+'</span><span>'+esc(h[1])+'</span></div>').join('')||'<p>Nothing by that name. Try a chapter, a photo or a goal.</p>'
 choose(0);list.scrollTop=0
}
function choose(i){pickAt=hits.length?(i+hits.length)%hits.length:0;all('#found [role=option]').forEach((o,j)=>o.setAttribute('aria-selected',j===pickAt));const o=$('#hit'+pickAt);field.setAttribute('aria-activedescendant',o?o.id:'');o?.scrollIntoView({block:'nearest',behavior:'instant'})}
function take(i){const h=hits[i];if(h){finder.close();h[2]()}}
window.openFinder=(q='')=>{if($('dialog[open]'))return;field.value=q;finder.showModal();search();field.focus();storeNotes('read').then(n=>saved=n).catch(()=>{})}
field.oninput=search
field.onkeydown=e=>{const k={ArrowDown:()=>choose(pickAt+1),ArrowUp:()=>choose(pickAt-1),Enter:()=>take(pickAt)}[e.key];if(k){e.preventDefault();k()}}
list.onclick=e=>{const o=e.target.closest('[role=option]');if(o)take(+o.dataset.i)}
addEventListener('keydown',e=>{const typing=e.target.matches?.('input,textarea,select');if((e.key==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!typing)){e.preventDefault();openFinder()}})
$('#find').title='Search ( / or Ctrl K )'

window.stStage={say,burst,scene,clamp,span,mix,smooth,moving,wake}
function mode(){root.classList.toggle('motion',moving())
 if(!moving())for(const el of [folio,cover,first,last,$('#veil'),...edges,...all('.leaf')])for(const k of ['transform','opacity','zIndex'])el.style[k]=''
 redraw()}
quiet.addEventListener('change',mode)
mode();sizeSky();silk();headState()
if(location.hash.length>1)requestAnimationFrame(()=>{const el=document.getElementById(location.hash.slice(1));if(el&&location.hash!=='#cover')el.scrollIntoView({behavior:'instant'})})
})()
