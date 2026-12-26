/* Before 27: a list that travels with the plan, and its backup */
(()=>{
const {esc,save}=stUI,START=['See the sun come up over Singapore','Spend an evening in London','Have ₹5 lakh set aside','Reach 100 paying CaféOS customers','Lead a team of my own','Take the BE 6 the long way home on a date night']
const list=()=>{const p=currentPlan();if(!Array.isArray(p.before)||!p.before.every(w=>w&&typeof w.t==='string'))p.before=START.map(t=>({t,on:''}));return p.before}
const DAY=86400000,at=d=>Date.parse(d+'T06:00Z')
function count(){
 const t=today(),y=+t.slice(0,4),past=t.slice(5)>='03-20',last=(past?y:y-1)+'-03-20',years=2032-(past?y:y-1)-1,next=(past?y+1:y)+'-03-20',days=Math.round((at(next)-at(t))/DAY)
 const all=Math.round((at('2032-03-20')-at(t))/DAY)
 $('#countdown').innerHTML=all>0?'<div>'+(days===Math.round((at(next)-at(last))/DAY)?years+1:years)+'<span>years</span></div><div>'+(days===Math.round((at(next)-at(last))/DAY)?0:days)+'<span>days</span></div>':'<div>27<span>Here we are.</span></div>'
}
function draw(){
 const l=list(),done=l.filter(w=>w.on).length
 $('#beforeSum').textContent=(done?done+' of '+l.length+' done. ':'')+'The dates can move. The list can change. It’s mine.'
 $('#wishes').innerHTML=l.map((w,i)=>'<li><button class=tick aria-pressed="'+!!w.on+'" data-i='+i+'><svg viewBox="0 0 30 30" aria-hidden=true><circle cx=15 cy=15 r=13 /><path pathLength=1 d="M8 15.5L13 20.5L22 10"/></svg><span>'+esc(w.t)+'</span></button><button class=drop data-x='+i+' aria-label="Remove '+esc(w.t)+'">×</button></li>').join('')
}
$('#wishes').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const l=list()
 if(b.dataset.x){const i=+b.dataset.x,[gone]=l.splice(i,1);save();draw();stStage.say('Removed · '+gone.t,'Undo',()=>{list().splice(i,0,gone);save();draw()});return}
 const w=l[+b.dataset.i];w.on=w.on?'':today();save();b.setAttribute('aria-pressed',!!w.on)
 const n=l.filter(w=>w.on).length;$('#beforeSum').textContent=n?n+' of '+l.length+' done.':'All still ahead.'
 if(w.on){const r=b.firstChild.getBoundingClientRect();stStage.burst(r.x+15,r.y+15)}
}
$('#wishForm').onsubmit=e=>{e.preventDefault();const f=e.target.wish,t=f.value.trim();if(!t)return;list().push({t,on:''});f.value='';save();draw()}
const load=window.importPlan;window.importPlan=a=>{load(a);draw()}
draw();count();setInterval(count,60000)
})()
