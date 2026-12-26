/* Check in, habits, focus minutes and the weekly poster. Everything lives in the plan, so backups carry it. */
(()=>{
const {esc,save}=stUI,{moving,say,mix}=stStage,DAY=86400000
const moods=['Heavy','Low','Steady','Good','Bright'],energies=['Empty','Slow','Enough','Strong','Full']
const tints=['#4d66a6','#8670b4','#cf8a78','#f0a45c','#ffd980'],deep=['#141d42','#2c1f4c','#5a2638','#8a2f2a','#c4562c']
const tint=m=>tints[m-1],back=n=>fmt(new Date(Date.now()-n*DAY))
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o)
function data(){
 const p=currentPlan()
 if(!plain(p.daily))p.daily={}
 for(const [d,v] of Object.entries(p.daily))if(!/^\d{4}-\d\d-\d\d$/.test(d)||!plain(v))delete p.daily[d];else{if(!Array.isArray(v.h))v.h=[];if(!(Number.isInteger(v.m)&&v.m>0&&v.m<6))v.m=0;if(!(Number.isInteger(v.e)&&v.e>0&&v.e<6))v.e=0;if(typeof v.n!=='string')v.n='';if(!(v.f>=0&&v.f<1441))v.f=0}
 if(!Array.isArray(p.habits)||!p.habits.every(h=>h&&typeof h.t==='string'&&typeof h.id==='string'))p.habits=[['move','Move my body'],['study','Study for 15 minutes'],['home','Call home']].map(([id,t])=>({id,t}))
 return p
}
const entry=d=>data().daily[d]??={m:0,e:0,n:'',h:[],f:0}
window.stDaily={all:()=>data().daily,moods,tint}

/* The orb */
const c=$('#orb'),sec=$('#daily'),f=$('#checkIn');let want=[3,3],now=[3,3],run=0,seen=false,time=0,last=0,paint=null
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),pick=(set,v)=>{const i=Math.min(3,Math.floor(v)-1),t=v-1-i,a=hex(set[i]),b=hex(set[i+1]);return a.map((x,k)=>mix(x,b[k],t))}
;(function build(){
 const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true});if(!gl){c.classList.add('flat');return}
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram()
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=vec4(a,0.,1.);}'))
 gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 u;uniform vec3 A,B;uniform float t,e;
float n(vec3 p){p+=.6*sin(p.yzx*1.9+t*.5);p+=.35*sin(p.zxy*3.3-t*.4);return .5+.5*sin(p.x*2.1+p.y*1.7+p.z*2.3);}
void main(){float r=length(u),a=atan(u.y,u.x),R=.66+(.006+.017*e)*(sin(a*3.+t*1.1)+sin(a*5.-t*1.5)*.6+sin(a*2.+t*.6));
float s=r/R;vec3 c=vec3(0.);float al=0.;
if(s<1.){float z=sqrt(1.-s*s);vec3 p=vec3(u/R,z);float q=n(p*(.9+e*.22)),w=n(p*2.1+q*2.+3.);
c=mix(B,A,smoothstep(.1,.85,q*.65+w*.35));c+=A*pow(w*q,3.)*.55*e*.5;float l=clamp(dot(p,normalize(vec3(-.45,.6,.66))),0.,1.);
c*=.42+.85*l;c+=vec3(1.,.95,.84)*pow(l,22.)*.42;c+=A*pow(1.-z,3.)*.75;al=smoothstep(1.,.985,s);}
float g=exp(-max(r-R,0.)*(9.-e*.9))*(.2+.075*e)*(1.-smoothstep(.72,1.,r));gl_FragColor=vec4(c*al+A*g*(1.-al),max(al,g));}`))
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){c.classList.add('flat');return}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)
 const U=k=>gl.getUniformLocation(pr,k),[A,B,T,E]=['A','B','t','e'].map(U)
 const size=()=>{c.width=c.height=Math.min(720,Math.round(c.clientWidth*Math.min(devicePixelRatio,1.5)));gl.viewport(0,0,c.width,c.height)}
 size();addEventListener('resize',()=>{size();start()})
 paint=()=>{gl.uniform3fv(A,pick(tints,now[0]));gl.uniform3fv(B,pick(deep,now[0]));gl.uniform1f(T,time);gl.uniform1f(E,now[1]);gl.drawArrays(gl.TRIANGLES,0,3)}
})()
function live(ts){run=0;if(!paint||!seen||document.hidden||$('dialog[open]'))return
 const dt=Math.min(.05,(ts-last)/1000);last=ts
 if(!moving()){now=[...want];paint();return}
 now=now.map((v,i)=>mix(v,want[i],.07));time+=dt*(.25+now[1]*.32);paint();run=requestAnimationFrame(live)}
function start(){if(!run)run=requestAnimationFrame(live)}
new IntersectionObserver(es=>{seen=es.at(-1).isIntersecting;start()}).observe(sec)
document.addEventListener('visibilitychange',start);all('dialog').forEach(d=>d.addEventListener('close',start));quiet.addEventListener('change',start)

function feel(){
 const m=+f.m.value,e=+f.e.value;want=[m,e];sec.style.setProperty('--mood',tint(m))
 $('#moodOut').textContent=$('#orbWord').textContent=moods[m-1];$('#energyOut').textContent=energies[e-1]
 f.m.setAttribute('aria-valuetext',moods[m-1]);f.e.setAttribute('aria-valuetext',energies[e-1]);start()
}
f.m.oninput=f.e.oninput=feel
let shown=today()
function open(d){
 shown=d;const v=data().daily[d];f.m.value=v?.m||3;f.e.value=v?.e||3;f.n.value=v?.n||''
 $('#dailyDate').textContent=new Date(d+'T06:00Z').toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'})
 $('#keepDay').textContent=(v?.m?'Update ':'Keep ')+(d===today()?'today':'this day');$('#careNote').textContent='';feel();strip()
}
function strip(){
 $('#weekOrbs').innerHTML=Array.from({length:7},(_,i)=>{const d=back(6-i),v=data().daily[d],n=k=>new Date(d+'T06:00Z').toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:k});return '<button data-d="'+d+'" aria-pressed='+(d===shown)+' aria-label="'+n('long')+', '+(v?.m?moods[v.m-1]:'no check-in')+'"><i class="'+(v?.m?'on':'')+'" style="--c:'+(v?.m?tint(v.m):'none')+'"></i>'+n('narrow')+'</button>'}).join('')
}
$('#weekOrbs').onclick=e=>{const b=e.target.closest('button');if(b)open(b.dataset.d)}
f.onsubmit=e=>{
 e.preventDefault();const v=entry(shown),m=+f.m.value;Object.assign(v,{m,e:+f.e.value,n:f.n.value.trim()});save();strip()
 $('#keepDay').textContent='Update '+(shown===today()?'today':'this day')
 const box=$('#careNote');if(shown===today()&&m<3){box.innerHTML='<div>Thanks for being honest about it. One kind thing first?</div><button type=button>Take a minute</button><button type=button>Read my letter</button>';const [a,b]=box.querySelectorAll('button');a.onclick=()=>routeMood(4);b.onclick=()=>showLetter()}
 else box.textContent='Kept. '+(m>3?'Remember what made it good.':'An ordinary day counts too.')
 if(m>3){const r=$('#keepDay').getBoundingClientRect();stStage.burst(r.x+r.width/2,r.y)}
}

/* Habits */
const streak=id=>{let n=0,i=data().daily[today()]?.h.includes(id)?0:1;while(data().daily[back(i)]?.h.includes(id)){n++;i++}return n}
function habits(){
 $('#habits').innerHTML=data().habits.map((h,k)=>{const n=streak(h.id);return '<div class=habit><div>'+esc(h.t)+'<small>'+(n?n+(n===1?' day':' days in a row'):'Start today')+'</small></div><div class=days>'+Array.from({length:7},(_,i)=>{const d=back(6-i),on=!!data().daily[d]?.h.includes(h.id);return '<button data-k='+k+' data-d="'+d+'" aria-pressed='+on+' aria-label="'+esc(h.t)+', '+(i===6?'today':d)+'"><i></i></button>'}).join('')+'</div><button class=gone data-x='+k+' aria-label="Remove '+esc(h.t)+'">×</button></div>'}).join('')+(data().habits.length<6?'<form id=addHabit><input required maxlength=60 aria-label="New habit" placeholder="Add a small habit"><button>Add +</button></form>':'')
}
$('#habits').onclick=e=>{
 const b=e.target.closest('button[data-k],button[data-x]');if(!b)return;const p=data()
 if(b.dataset.x){const i=+b.dataset.x,[gone]=p.habits.splice(i,1);save();habits();say('Removed · '+gone.t,'Undo',()=>{data().habits.splice(i,0,gone);save();habits()});return}
 const id=p.habits[b.dataset.k].id,v=entry(b.dataset.d),on=!v.h.includes(id),sel='[data-k="'+b.dataset.k+'"][data-d="'+b.dataset.d+'"]'
 v.h=on?[...v.h,id]:v.h.filter(x=>x!==id);save();habits();$('#habits '+sel).focus({preventScroll:true})
 const n=streak(id);if(on&&b.dataset.d===today()&&n&&n%7===0){const r=$('#habits '+sel).getBoundingClientRect();stStage.burst(r.x+15,r.y+20);say(n+' days in a row · '+p.habits[b.dataset.k].t)}
}
$('#habits').addEventListener('submit',e=>{e.preventDefault();const t=e.target.querySelector('input').value.trim();if(!t)return;data().habits.push({id:crypto.randomUUID(),t});save();habits()})

/* Focus minutes: count time actually spent, however the session ends */
function credit(){
 const s=currentPlan().focus;if(!s)return;const left=s.end?Math.max(0,(s.end-Date.now())/1000):s.left,mins=Math.floor(s.min-left/60+.02)-(s.logged||0)
 if(mins>0){entry(today()).f+=mins;s.logged=(s.logged||0)+mins}
}
for(const k of ['endFocus','finishStep']){const was=window[k];window[k]=(...a)=>{credit();return was(...a)}}
const clock=window.switchClock;window.switchClock=()=>{const s=currentPlan().focus;credit();if(s&&!s.end&&!s.left)s.logged=0;clock()}
window.countFocus=credit

/* The week, as a poster. Numbers only: notes stay private. */
async function drawWeek(){
 const w=$('#poster'),g=w.getContext('2d'),W=1080,H=1350,p=data(),ds=Array.from({length:7},(_,i)=>back(6-i))
 let kept=0;try{kept=(await storeNotes('read')).filter(n=>ds.includes(fmt(new Date(n.added)))).length}catch{}
 await Promise.all(['100px display','100px editor','italic 100px editor','30px dm'].map(x=>document.fonts.load(x)))
 const day=ds.map(d=>p.daily[d]),done=p.done.filter(t=>ds.includes(t.d)).length,mins=day.reduce((a,v)=>a+(v?.f||0),0),hab=day.reduce((a,v)=>a+(v?.h.length||0),0),felt=day.filter(v=>v?.m)
 const lead=felt.length?tint(Math.round(felt.reduce((a,v)=>a+v.m,0)/felt.length)):'#cf8a78'
 g.fillStyle='#1c1119';g.fillRect(0,0,W,H);let r=g.createRadialGradient(780,300,0,780,300,900);r.addColorStop(0,lead+'88');r.addColorStop(1,lead+'00');g.fillStyle=r;g.fillRect(0,0,W,H)
 const say=(t,x,y,font,col='#fff4df',al='left')=>{g.font=font;g.fillStyle=col;g.textAlign=al;g.fillText(t,x,y)},short=d=>new Date(d+'T06:00Z').toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'long'})
 say('My',80,245,'190px editor');say('week.',80+g.measureText('My ').width,245,'italic 190px editor','#efcd98');say(short(ds[0])+' to '+short(ds[6]),84,330,'34px dm','#e6d8cf')
 ds.forEach((d,i)=>{const x=135+i*135,y=520,v=day[i],R=v?.m?34+v.e*5:34
 if(v?.m){const o=g.createRadialGradient(x-R*.35,y-R*.4,2,x,y,R);o.addColorStop(0,'#fff6e0');o.addColorStop(.5,tint(v.m));o.addColorStop(1,deep[v.m-1]);g.shadowColor=tint(v.m);g.shadowBlur=40;g.fillStyle=o;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.shadowBlur=0}
 else{g.strokeStyle='#ffffff66';g.lineWidth=2;g.setLineDash([6,8]);g.beginPath();g.arc(x,y,R,0,7);g.stroke();g.setLineDash([])}
 say(new Date(d+'T06:00Z').toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short'}),x,y+110,'28px dm','#e6d8cf','center')})
 ;[[done,done===1?'step finished':'steps finished'],[mins,'focus minutes'],[hab,'habits kept'],[kept,kept===1?'moment saved':'moments saved']].forEach(([n,t],i)=>{const x=84+(i%2)*490,y=860+Math.floor(i/2)*230;say(String(n),x,y,'170px display','#efcd98');say(t,x+4,y+50,'32px dm')})
 g.fillStyle='#ffffff44';g.fillRect(84,1225,W-168,2);say('Sumit Thakur',84,1290,'italic 44px editor');say('The man I’m becoming',W-84,1288,'28px dm','#e6d8cf','right')
 w.setAttribute('aria-label','My week: '+done+' steps finished, '+mins+' focus minutes, '+hab+' habits kept, '+kept+' moments saved')
}
const blob=()=>new Promise(ok=>$('#poster').toBlob(ok,'image/png')),name=()=>'Sumit-week-'+today()+'.png'
window.openWeek=async()=>{credit();save();$('#week').showModal();await drawWeek();try{$('#sharePoster').hidden=!navigator.canShare?.({files:[new File([await blob()],name(),{type:'image/png'})]})}catch{}}
$('#savePoster').onclick=async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(await blob());a.download=name();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
$('#sharePoster').onclick=async()=>{try{await navigator.share({files:[new File([await blob()],name(),{type:'image/png'})]})}catch{}}

const imported=window.importPlan;window.importPlan=a=>{imported(a);open(today());habits()}
let date=today();setInterval(()=>{if(today()!==date){date=today();open(date);habits()}},30000)
open(date);habits()
})()
