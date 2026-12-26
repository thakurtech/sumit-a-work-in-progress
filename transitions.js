/* The joins between things: chapters, sections, rooms, photographs */
(()=>{
const {clamp,moving,mix}=stStage,ease='cubic-bezier(.2,.75,.15,1)'
const inOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
/* offsetTop ignores transforms, so a section mid-handover still reports its real place */
const place=el=>{let y=0;for(;el;el=el.offsetParent)y+=el.offsetTop;return y}
const topOf=id=>id==='cover'?0:place(document.getElementById(id))

/* Chapters: a curtain in the colour of the part you are going to */
const c=document.createElement('div');c.id='curtain';c.ariaHidden=true
c.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path/><path/></svg><p><span></span></p>';document.body.append(c)
const paths=c.querySelectorAll('path'),word=c.querySelector('span')
const looks={Now:['#d99a5b','#4e1925','#fff4df'],Then:['#b4472f','#f6f0e3','#1d1712'],Later:['#e6bb90','#17293c','#fff4df'],Always:['#c98a7a','#26121b','#fff4df']}
const closing=u=>{const e=100-100*inOut(clamp(u));return 'M0 100V'+e+'Q50 '+(e-34*Math.sin(Math.PI*clamp(u)))+' 100 '+e+'V100Z'}
const opening=u=>{const e=100-100*inOut(clamp(u));return 'M0 0V'+e+'Q50 '+(e+30*Math.sin(Math.PI*clamp(u)))+' 100 '+e+'V0Z'}
let trip=0,goal='',covering=false
function dress(id){
 const s=document.getElementById(id),[back,front,on]=looks[s.dataset.part]||looks.Then;goal=id
 paths[0].setAttribute('fill',back);paths[1].setAttribute('fill',front);c.style.setProperty('--on',on);word.textContent=s.dataset.title||s.ariaLabel||''
}
function arrive(id){const s=document.getElementById(id);scrollTo({top:topOf(id),behavior:'instant'});joins();s.tabIndex=-1;s.focus({preventScroll:true})}
const play=(ms,draw,run)=>new Promise(done=>{const t0=performance.now();(function f(){if(run!==trip)return done();const u=(performance.now()-t0)/ms;draw(Math.min(u,1));u<1?requestAnimationFrame(f):done()})()})
async function curtain(id){
 if(covering)return dress(id)
 const run=++trip;covering=true;dress(id)
 word.getAnimations().forEach(a=>a.cancel());paths.forEach(p=>p.setAttribute('d',''));c.classList.toggle('back',topOf(id)<scrollY);c.classList.add('up','closing')
 scrollTo({top:scrollY,behavior:'instant'})
 word.animate([{transform:'translateY(115%) rotate(5deg)'},{transform:'none'}],{duration:560,delay:350,easing:ease,fill:'both'})
 await play(620,u=>{paths[0].setAttribute('d',closing(u*1.22));paths[1].setAttribute('d',closing(u*1.22-.22))},run)
 covering=false;arrive(goal)
 await play(300,()=>{},run);if(run!==trip)return
 c.classList.remove('closing')
 word.animate([{transform:'none'},{transform:'translateY(-115%) rotate(-4deg)'}],{duration:420,easing:'cubic-bezier(.6,0,.8,.3)',fill:'both'})
 await play(720,u=>{paths[1].setAttribute('d',opening(u*1.2));paths[0].setAttribute('d',opening(u*1.2-.2))},run)
 if(run===trip)c.classList.remove('up')
}
window.travel=(id,keep)=>{
 const s=document.getElementById(id);if(!s)return
 if(!keep&&location.hash!=='#'+id)history.pushState(null,'','#'+id)
 const far=Math.abs(topOf(id)-scrollY)
 if(!moving()||$('dialog[open]')){if($('dialog[open]'))scrollTo({top:topOf(id),behavior:'instant'});else arrive(id)}
 else if(far>innerHeight*1.4&&s.matches('section'))curtain(id)
 else{scrollTo({top:topOf(id),behavior:'smooth'});s.tabIndex=-1;s.focus({preventScroll:true})}
}
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.hash.length<2||!document.getElementById(a.hash.slice(1)))return
 e.preventDefault();travel(a.hash.slice(1))
})
/* Buttons that set location.hash land here; short hops keep the browser's own scroll */
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(id&&document.getElementById(id)&&Math.abs(topOf(id)-scrollY)>innerHeight*1.4)travel(id,true)})

/* Sections: the next one rises on a curved edge while the last sinks back and dims */
const parts=all('main>section,main>aside').filter(s=>s.id!=='cover');let queued=0
function joins(){
 queued=0;const vh=innerHeight,y=scrollY,on=moving(),at=parts.map(place),tall=parts.map(s=>s.offsetHeight>=vh*.95)
 for(let i=1;i<parts.length;i++){
 const out=parts[i-1].style,inn=parts[i].style,v=vh-(at[i]-y)
 if(!on||v<=0||v>vh*1.4){if(out.translate)out.translate=out.opacity='';if(inn.borderRadius)inn.borderRadius='';continue}
 /* A section shorter than the screen holds still until it is actually scrolled past */
 const p=Math.min(1,v/vh),sink=Math.min(p*vh*.36,Math.max(0,y-at[i-1])),h=Math.min(p*(1-p)*vh*.36,sink)
 out.translate='0 '+sink.toFixed(1)+'px';out.opacity=tall[i-1]?(1-.55*p).toFixed(3):''
 inn.borderRadius=h>.5?'50% 50% 0 0/'+h.toFixed(1)+'px '+h.toFixed(1)+'px 0 0':''
 }
}
const ask=()=>{if(!queued)queued=requestAnimationFrame(joins)}
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);quiet.addEventListener('change',ask);new ResizeObserver(ask).observe($('main'));ask()

/* Rooms */
let tap=[.5,.5];addEventListener('pointerdown',e=>tap=[e.clientX,e.clientY],true)
let turn=0
function swap(el,kind,change){
 const b=el.getBoundingClientRect(),root=document.documentElement
 if(!moving()||!document.startViewTransition||b.bottom<0||b.top>innerHeight||$('dialog[open]')||c.classList.contains('up'))return change()
 const mine=++turn;root.dataset.swap=kind;root.style.setProperty('--x',clamp(tap[0]-b.x,0,b.width)+'px');root.style.setProperty('--y',clamp(tap[1]-b.y,0,b.height)+'px')
 el.style.viewTransitionName='room'
 const t=document.startViewTransition(change);t.ready.catch(()=>{})
 t.finished.catch(()=>{}).then(()=>{if(mine===turn){el.style.viewTransitionName='';delete root.dataset.swap}})
}
const plainVisit=visit,plainRoom=room
window.visit=i=>swap($('#space'),'iris',()=>plainVisit(i))
window.room=d=>d?swap(stage,d>0?'next':'prev',()=>plainRoom(d)):plainRoom(d)

/* A photograph goes back to where it hangs */
$('#viewer').addEventListener('close',()=>{
 const pic=$('#big .frame');if(!moving()||!pic)return
 const from=pic.getBoundingClientRect(),n=pic.dataset.photo
 const home=all('main .frame[data-photo="'+n+'"]').find(f=>{const r=f.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return r.width>30&&x>0&&y>0&&x<innerWidth&&y<innerHeight&&document.elementFromPoint(x,y)?.closest('button')?.contains(f)})
 if(!home||!from.width)return
 const to=home.getBoundingClientRect(),g=pic.cloneNode(true);g.classList.add('flying');g.style.cssText+=';left:'+from.x+'px;top:'+from.y+'px;width:'+from.width+'px;height:'+from.height+'px'
 pic.style.visibility='hidden';home.style.opacity=0;document.body.append(g)
 g.animate([{transform:'none'},{transform:'translate('+(to.x-from.x)+'px,'+(to.y-from.y)+'px) scale('+to.width/from.width+','+to.height/from.height+')'}],{duration:600,easing:ease,fill:'forwards'}).finished.catch(()=>{}).then(()=>{home.style.opacity='';g.remove()})
})
all('#menu nav h3,#menu nav a').forEach((a,i)=>a.style.setProperty('--i',i))
})()
