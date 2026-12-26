/* My year: one dot a day from 20 March, in the order a sunflower sets its seeds */
(()=>{
const {esc}=stUI,DAY=86400000,svg=$('#bloom'),range=$('#dayRange')
const stamp=d=>Date.parse(d+'T06:00Z'),dateAt=(from,i)=>fmt(new Date(stamp(from)+i*DAY))
const nice=(d,o)=>new Date(stamp(d)).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',...o})
let notes=[],from,total,now,picked=null,drawn=''
const spot=i=>{const a=i*2.399963,r=10.3*Math.sqrt(i+.6);return [Math.cos(a)*r,Math.sin(a)*r]}
function gather(){
 const p=currentPlan(),days={},add=(d,k,v)=>{((days[d]??={done:[],note:[],due:[]})[k]).push(v)}
 p.done.forEach(t=>add(t.d,'done',t.t));notes.forEach(n=>add(fmt(new Date(n.added)),'note',n.kind+' · '+n.title))
 Object.entries(stDaily.all()).forEach(([d,v])=>{if(v.m){add(d,'note','Felt '+stDaily.moods[v.m-1].toLowerCase()+(v.n?' · '+v.n:''));days[d].m=v.m}})
 p.g.forEach(g=>{g.road?.q?.forEach(m=>{if(!m.done)add(m.d,'due',g.name+' · '+m.t)});g.q.forEach(t=>{if(t.due)add(t.due,'due',t.t)})})
 return days
}
let days={}
function draw(){
 const t=today(),y=+t.slice(0,4)-(t.slice(5)<'03-20'?1:0);from=y+'-03-20';total=Math.round((stamp((y+1)+'-03-20')-stamp(from))/DAY);now=Math.round((stamp(t)-stamp(from))/DAY)
 days=gather();const state=JSON.stringify([t,days]);if(state===drawn)return;drawn=state
 if(picked===null||picked>=total)picked=now
 let lit=0,html=''
 for(let i=0;i<total;i++){const d=days[dateAt(from,i)],n=d?d.done.length+d.note.length:0,[x,y]=spot(i);if(n)lit++
 html+='<circle class="d'+(i<now?' past':'')+(n?' lit':'')+(d?.due.length?' due':'')+(i===now?' now':'')+'" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(n?Math.min(7.4,4.6+n*.7):i===now?5:d?.due.length?4.6:2.7)+'" style="'+(d?.m&&i!==now?'fill:'+stDaily.tint(d.m)+';':'')+'--w:'+(i*2.4|0)+'ms"/>'}
 const [hx,hy]=spot(now);svg.innerHTML=html+'<circle id=halo cx="'+hx+'" cy="'+hy+'" r="7"/><circle id=cursor r="10"/>'
 range.max=total-1
 $('#dayCount').textContent=now+1;$('#yearSpan').textContent='20 March '+y+' to 19 March '+(y+1)
 $('#yearSum').textContent=(total-now-1)+' days until my birthday. '+(lit?lit+(lit===1?' day':' days')+' lit so far.':'Finish a step or write something down, and today lights up.')
 choose(picked)
}
function choose(i){
 picked=i;const d=dateAt(from,i),it=days[d]||{done:[],note:[],due:[]},[x,y]=spot(i),row=(k,a)=>a.map(v=>'<li><b>'+k+'</b> '+esc(v)+'</li>').join('')
 range.value=i;range.setAttribute('aria-valuetext',nice(d,{dateStyle:'long'}));const c=$('#cursor');c.setAttribute('cx',x);c.setAttribute('cy',y)
 const items=row('Done',it.done)+row('Saved',it.note)+row(i<now?'Was due':'Due',it.due)
 $('#dayCard').innerHTML='<h3>'+nice(d,{weekday:'long',day:'numeric',month:'long'})+'</h3>'+(items?'<ul>'+items+'</ul>':'<p>'+(i<now?'Nothing recorded.':i===now?'Still open.':'Nothing planned yet.')+'</p>')+(i>=now?'<button id=planDay>Plan a step for this day +</button>':'')+(i===now?'<button id=noteDay>Write something down</button>':'')
 if($('#planDay'))$('#planDay').onclick=()=>{editStep(-1);const f=$('#inside [name=due]'),first=$('#inside [name=first]');f.value=d;if(first&&i>now)first.checked=false}
 if($('#noteDay'))$('#noteDay').onclick=()=>journal('Memory')
}
range.oninput=()=>choose(+range.value)
function near(e){const m=svg.getScreenCTM();if(!m)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());let best=0,far=1e9;for(let i=0;i<total;i++){const [x,y]=spot(i),d=(x-p.x)**2+(y-p.y)**2;if(d<far){far=d;best=i}}if(far<500&&best!==picked)choose(best)}
svg.addEventListener('click',near);svg.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons)near(e)})
const plan=window.afterPlan;window.afterPlan=()=>{plan?.();draw()}
const proof=window.rebuildProof;window.rebuildProof=list=>{proof(list);notes=list;draw()}
storeNotes('read').then(n=>{notes=n;draw()}).catch(()=>{})
draw();setInterval(draw,60000)
new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){svg.classList.add('on');o.disconnect()}},{rootMargin:'0px 0px -25% 0px'}).observe(svg)

/* The timer answers when it ends */
let bell;const clock=window.switchClock
window.switchClock=()=>{try{bell??=new AudioContext();bell.resume()}catch{}clock()}
window.focusDone=()=>{countFocus();stUI.save()
 navigator.vibrate?.([180,90,180]);if(!bell||bell.state!=='running')return
 ;[523.25,659.25,783.99].forEach((f,i)=>{const o=bell.createOscillator(),g=bell.createGain(),t=bell.currentTime+i*.28;o.frequency.value=f;o.connect(g).connect(bell.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.8);o.start(t);o.stop(t+1.9)})
}

/* Install and offline */
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
addEventListener('beforeinstallprompt',e=>{e.preventDefault();if($('#install'))return
 const b=document.createElement('button');b.id='install';b.className='direct';b.textContent='Install as an app';b.onclick=async()=>{leaveRoutes();await e.prompt();b.remove()};$('#moods').after(b)})
})()
