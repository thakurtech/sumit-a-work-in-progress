(()=>{
const key='st-daily-1', sheet=$('#sheet'),box=$('#focusBox')
const starters=[
['Career','QA or Team Lead · monthly take-home excluding incentives',50001,'₹','Draft one QA coaching example','Pick a call. Write what you noticed, the feedback you gave and what changed. Leave out customer details.','Shortlist three QA or Team Lead roles above ₹50k','Tailor one résumé bullet and submit one application'],
['Money','Emergency fund',500000,'₹','Log the amount already set aside','Check your balance after subtracting money committed to bills and EMIs. Enter only the reserve under Log progress.','List the bills due before payday','Choose a manageable transfer and log the new balance'],
['Fitness','Body weight',70,'kg','Record a starting weight','Use Log progress to record a reading. Pick a consistent time for the next one.','Plan tomorrow’s meals around the shift','Schedule two strength sessions for the week'],
['Business','CaféOS · customer conversations',5,'talks','List three nearby cafés','Write down a café name, a contact and a quiet time to speak to the manager for each.','Ask one owner how they handle the last order of the day','Build a demo around the most common problem'],
['Learning','Books and skills · study sessions',12,'sessions','Pick a chapter or skill for this week','Choose a book or course. Write one question you want to answer by the end of the session.','Study for 15 minutes and answer the question from memory','Apply one idea at work and record a lesson'],
['Travel','Singapore and London · trips',2,'trips','Pick a month for Singapore','Check your exam and shift calendar. Mark a possible week off and an alternative.','Price flights, a room and a daily budget','Compare London costs and choose which trip comes first']]
const task=(t,h='',due='')=>({id:crypto.randomUUID(),t,h,due})
const init=()=>({i:0,g:starters.map(([name,title,target,unit,t,h,a,b])=>({name,title,target,unit,log:[],q:[task(t,h,today()),task(a),task(b)]})),done:[],focus:null})
let p=init()
function valid(o){return o&&Number.isInteger(o.i)&&o.i>=0&&o.i<6&&o.g?.length===6&&Array.isArray(o.g)&&o.g.every(g=>[g.name,g.title,g.unit].every(s=>typeof s==='string')&&Number.isFinite(g.target)&&g.target>0&&Array.isArray(g.log)&&g.log.every(l=>Number.isFinite(l.v)&&typeof l.d==='string')&&Array.isArray(g.q)&&g.q.every(validTask))&&Array.isArray(o.done)&&o.done.every(d=>validTask(d)&&typeof d.d==='string'&&Number.isInteger(d.i)&&o.g[d.i])&&(!o.focus||Number.isFinite(o.focus.left)&&Number.isFinite(o.focus.end)&&Number.isFinite(o.focus.min)&&o.g[o.focus.i]?.q[0]?.id===o.focus.id)}
function validTask(t){return t&&(!t.note||typeof t.note==="string")&&[t.t,t.h,t.due,t.id].every(s=>typeof s==='string')}
try{let a=JSON.parse(localStorage.getItem(key));if(valid(a))p=a}catch{}
window.refreshPlan=render;window.currentPlan=()=>p
window.importPlan=a=>{if(valid(a)&&confirm('Replace your current plan with this backup?')){p=a;save();tick()}}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(t,fn,cls='')=>'<button type="button" class="'+cls+'" onclick="'+fn+'">'+esc(t)+'</button>'
const show=h=>{$('#inside').innerHTML=h;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
const goal=()=>p.g[p.i],num=n=>n.toLocaleString('en-IN',{maximumFractionDigits:2}),value=(g,n)=>g.unit==='₹'?'₹'+num(n):num(n)+' '+esc(g.unit)
function save(){try{localStorage.setItem(key,JSON.stringify(p))}catch{$('#saveInfo').textContent='Storage unavailable. Export a backup before leaving.'}render()}
function render(){
 window.refreshEdition?.()
 let g=goal(),t=g.q[0],v=g.log.at(-1)?.v,old=g.log.at(-2)?.v
 $('#dateStamp').textContent=new Intl.DateTimeFormat('en-IN',{dateStyle:'full',timeZone:'Asia/Kolkata'}).format(new Date())+' · IST'
 $('#goals').innerHTML=p.g.map((a,i)=>btn(a.name,'selectGoal('+i+')',i===p.i?'selected':'')).join('')
 $('#goPlan').textContent=p.focus?'Resume focus ↗':'Today’s plan ↓';$('#goPlan').onclick=p.focus?e=>{e.preventDefault();openFocus()}:null;$('#nowTask').innerHTML='<small>'+esc(g.name)+' &nbsp; / &nbsp; '+esc(t?.due?(t.due===today()?'Today':t.due<today()?'Carried over · '+t.due:t.due):'Next action')+'</small><h3>'+esc(t?.t||'What comes next?')+'</h3><p>'+esc(t?.h||'')+'</p>'+(t?btn(p.focus?'Open session →':'Start focus →','openFocus()','primary')+btn('Mark done ✓','finishStep()')+btn('Edit','editStep(0)'):btn('Plan a step +','editStep(-1)','primary'))
 $('#queue').innerHTML='<small>'+esc(g.title)+'</small><div class=metric>'+(v===undefined?'—':value(g,v))+' <i>/ '+value(g,g.target)+'</i></div><progress max="'+g.target+'" value="'+(v??0)+'"></progress><div>'+(old===undefined?'':('Previously '+value(g,old)+' · '))+btn('Log progress','logValue()')+btn('Edit goal','editGoal()')+'</div><div class=nextList><small>Up next</small>'+btn('+ Add step','editStep(-1)')+'</div>'+g.q.slice(1).map((a,i)=>'<div class=step>'+btn(a.t+(a.due?' · '+a.due:''),'editStep('+(i+1)+')')+btn('Do first ↑','raiseStep('+(i+1)+')')+'</div>').join('')+(p.i===2?btn('Monthly photo +','journal(&quot;Progress photo&quot;)')+btn('Compare photos','comparePhotos()'):'')
 let week=fmt(new Date(Date.now()-6*86400000)),recent=p.done.filter(a=>a.d>=week)
 $('#history').innerHTML='<div><small>Last 7 days &nbsp; / &nbsp; '+recent.length+' done · '+p.done.filter(a=>a.d===today()).length+' today</small>'+weekDots()+'</div>'+ (p.done.length?'<details><summary>Completed steps · '+p.done.length+'</summary>'+p.done.slice().reverse().map((a,i)=>'<div class=step><span>'+esc(a.d+' · '+p.g[a.i].name+' / '+a.t)+(a.note?'<br><span class=workNote>'+esc(a.note)+'</span>':'')+'</span>'+btn('Undo','undoStep('+(p.done.length-1-i)+')')+'</div>').join('')+'</details>':'')
 window.afterPlan?.()
}
function weekDots(){return '<div class=week>'+Array.from({length:7},(_,i)=>{let at=new Date(Date.now()-(6-i)*86400000),n=p.done.filter(a=>a.d===fmt(at)).length,day=k=>at.toLocaleDateString('en-IN',{weekday:k,timeZone:'Asia/Kolkata'});return '<span role=img class="'+(n?'hit':'')+'" style="--n:'+Math.min(n,5)+'" aria-label="'+day('long')+', '+n+' done"><i></i>'+day('narrow')+'</span>'}).join('')+'</div>'}
window.selectGoal=i=>{p.i=i;save()}
function unlocked(){if(p.focus?.i===p.i){openFocus();return false}return true}
window.raiseStep=i=>{if(unlocked()){let q=goal().q;q.unshift(q.splice(i,1)[0]);save()}}
window.undoStep=i=>{let [a]=p.done.splice(i,1);p.i=a.i;goal().q.splice(p.focus?.i===p.i?1:0,0,a);save()}
window.finishStep=()=>{if(!goal().q.length)return;p.done.push({...goal().q.shift(),i:p.i,d:today()});if(p.focus?.i===p.i)p.focus=null;box.close();save();tick();location.hash='today';$('#nowTask').scrollIntoView({block:'center'});$('#nowTask small').textContent='✓ Done · '+(goal().q.length?'Next up':'Plan complete')}
const field=(name,label,v='',type='text',extra='required')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(v)+'" '+extra+'></label>'
function form(title,body,fn,action='Save'){show('<small>'+esc(goal().name)+'</small><h3>'+title+'</h3><form>'+body+'<button class=primary>'+action+'</button></form>');$('#inside form').onsubmit=e=>{e.preventDefault();let obj=Object.fromEntries(new FormData(e.target));if(Object.values(obj).some(a=>a&&!a.trim()))return;sheet.close();fn(obj);save()}}
window.editStep=(i,preset='')=>{let q=goal().q,a=q[i]||task(preset,'',today());form(i<0?'Add a step':'Edit step',field('t','Action',a.t)+field('h','How to begin',a.h,'text','')+field('due','When',a.due,'date','')+(i<0?'<label><input type=checkbox name=first '+(!p.focus?'checked':'')+'> Make this my next step</label>':btn('Remove','removeStep('+i+')')),o=>{Object.assign(a,{t:o.t,h:o.h,due:o.due});if(i<0)q.splice(o.first?(p.focus?.i===p.i?1:0):q.length,0,a);if(i===0&&p.focus?.i===p.i)focusView()})}
window.removeStep=i=>{if(goal().q[i].note&&!confirm("Remove this step and its work notes?"))return;if(i===0&&!unlocked())return;goal().q.splice(i,1);sheet.close();save()}
window.editGoal=()=>{let g=goal();form('Edit goal',field('title','Goal',g.title)+field('target','Target',g.target,'number','min=.01 step=.01 required')+field('unit','Unit',g.unit),o=>Object.assign(g,o,{target:+o.target}))}
window.logValue=()=>{let g=goal();form('Log progress',field('v','Current total · '+esc(g.unit),'','number','min=0 step=.01 required')+g.log.slice().reverse().map((l,i)=>'<div class=step>'+esc(l.d)+' · '+value(g,l.v)+btn('Delete','dropLog('+(g.log.length-1-i)+')')+'</div>').join(''),o=>g.log.push({d:today(),v:+o.v}))}
window.dropLog=i=>{goal().log.splice(i,1);save();logValue()}
let duration=15
const pageTitle=document.title
window.openFocus=(minutes=15)=>{duration=minutes;if(p.focus)selectGoal(p.focus.i);if(!goal().q.length)return editStep(-1);focusView();if(!box.open)box.showModal()}
function focusView(){let f=p.focus;$('#fContent').innerHTML='<small>'+esc(goal().name)+' / Focus</small><h3>'+esc(goal().q[0].t)+'</h3><div class=ring><svg viewBox="0 0 200 200" aria-hidden=true><circle r=92 cx=100 cy=100 /><circle id=ringFill pathLength=1 r=92 cx=100 cy=100 /></svg><div id=digits></div></div>'+(!f?[5,15,25,45].map(m=>btn(m+' min','openFocus('+m+')',m===duration?'selected':'')).join('')+'<br>':'')+'<button id=fStart class=primary onclick="switchClock()"></button>'+btn('Mark done ✓','finishStep()')+(f?btn('End session','endFocus()'):'')+'<label>Work notes · saved with this step<textarea id=workNotes maxlength=4500 placeholder="What did I work on? What changed?"></textarea></label>'
let t=goal().q[0],notes=$('#workNotes')
notes.value=t.note||''
if(t.t===starters[0][4])notes.placeholder='What I noticed…\nFeedback I gave…\nWhat changed…'
notes.oninput=()=>{t.note=notes.value;save()}
tick()}
const remain=f=>f.end?Math.max(0,Math.ceil((f.end-Date.now())/1000)):f.left
window.switchClock=()=>{let f=p.focus||{id:goal().q[0].id,i:p.i,left:duration*60,end:0,min:duration};f.left=remain(f)||f.min*60;f.end=f.end?0:Date.now()+f.left*1000;p.focus=f;save();focusView()}
window.endFocus=()=>{p.focus=null;save();box.close();tick()}
function tick(){
 let f=p.focus,r=f?remain(f):duration*60,str=[Math.floor(r/60),r%60].map(v=>String(v).padStart(2,'0')).join(':')
 if(f?.end&&!r){f.left=f.end=0;save();window.focusDone?.()}
 document.title=f&&r?(f.end?'':'Paused ')+str+' · '+goal().q[0]?.t:pageTitle
 $('#miniClock').hidden=!f;$('#miniClock').textContent=r?(f?.end?'Focus ':'Paused ')+str:'Review task →'
 if($('#digits')){$('#ringFill').style.strokeDashoffset=1-r/((f?f.min:duration)*60);$('#digits').textContent=r?str:'Time’s up';$('#fStart').textContent=!f?'Start timer':!r?'Go again':f.end?'Pause':'Resume'}
}
render();tick();setInterval(tick,500)
window.stUI={save,task,show,btn,esc,form,goal,sheet}
})()
