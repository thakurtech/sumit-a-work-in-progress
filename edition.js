(()=>{
const {save,esc,btn,task,sheet,show}=stUI
const base=[
['₹1.5 lakh monthly income','Find two suitable QA or team lead openings','Prepare three examples of coaching and audits','Interview for roles above ₹50k take-home','Compare leadership pay and identify one skill gap','Review total monthly income against ₹1.5 lakh'],
['₹5 lakh emergency fund','Check the reserve after bills and EMIs','Record a baseline and choose a monthly amount','Review transfers and upcoming obligations','Recalculate the gap and sustainable pace','Check the balance against ₹5 lakh'],
['70 kg','Plan meals around shifts and log one reading','Record the starting point and build a routine','Review consistent meals and strength sessions','Compare monthly photos and adjust the routine','Review progress toward 70 kg'],
['100 paying CaféOS customers','Speak to one café owner about their current workflow','Interview five owners and sign the first paid pilot','Reach ten paying cafés and collect retention feedback','Test referrals and aim for 35 active customers','Review churn and aim for 100 paying customers'],
['12 study sessions','Answer one technical question from memory','Pick a skill and complete three study sessions','Apply it to a real task in three more sessions','Build a small demo across three sessions','Finish three sessions and teach the key idea'],
['Singapore & London','Check one fare and one room rate','Pick possible dates and compare routes','Estimate a full budget and check travel requirements','Review leave and savings before booking','Take a funded trip or revise dates and plan the next one']]
const date=(n,from=today())=>fmt(new Date(Date.parse(from+'T06:00Z')+86400000*n))
const validDate=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))
function mission(i){
 let g=currentPlan().g[i],a=g.road
 if(!a||!Array.isArray(a.q)||a.q.length!==4||!a.q.every(v=>v&&typeof v.t==='string'&&validDate(v.d))||typeof a.title!=='string'||typeof a.week!=='string'||!validDate(a.by)){
 let [title,week,...rows]=base[i];g.road={title,week,by:date(6),q:rows.map((t,j)=>({t,d:date(91*(j+1)),done:false}))}}
 return g.road
}
function refresh(){
 let p=currentPlan(),i=p.i,m=mission(i),g=p.g[i],j=m.q.findIndex(r=>!r.done)
 $('#missions').innerHTML=p.g.map((g,n)=>btn(g.name,'selectGoal('+n+')',n===i?'chosen':'')).join('')
 let done=p.done.filter(a=>a.i===i&&a.d>=date(-6,m.by)&&a.d<=m.by).length
 $('#road').innerHTML='<article><small>Long-term aim</small><h3>'+esc(m.title)+'</h3><small>Week ending '+esc(m.by)+' · '+done+' steps done</small><p>'+esc(m.week)+'</p>'+btn('Plan this week →','weekStep()','golden')+btn('Edit roadmap','roadForm()')+'<p class=rec>Next quarter action</p><p>'+esc(j<0?'All four milestones checked. Set a new goal.':m.q[j].t)+'</p>'+btn('Open today’s queue','location.hash=&quot;today&quot;')+'</article><div>'+m.q.map((a,k)=>'<button class=milestone aria-pressed="'+!!a.done+'" onclick="toggleQuarter('+k+')"><b>'+(a.done?'✓':'0'+(k+1))+'</b><span><small>'+(a.done?'Completed':a.d<today()?'Review due':'Due')+' · '+esc(a.d)+'</small>'+esc(a.t)+'</span></button>').join('')+'</div>'
 welcome()
}
window.toggleQuarter=k=>{let r=mission(currentPlan().i).q[k];r.done=!r.done;save()}
window.weekStep=()=>{let m=mission(currentPlan().i);if(m.by<today()){m.by=date(6);save()}let g=stUI.goal(),i=g.q.findIndex(a=>a.t===m.week);if(i<0)g.q.splice(currentPlan().focus?.i===currentPlan().i?1:0,0,task(m.week,'Weekly commitment',m.by));else if(i>0&&!currentPlan().focus)g.q.unshift(g.q.splice(i,1)[0]);save();location.hash='today'}
window.roadForm=()=>{
 let m=mission(currentPlan().i),input=(title,v,key,type='text')=>'<label>'+title+'<input required type="'+type+'" name="'+key+'" value="'+esc(v)+'"></label>'
 show('<small>Strategy room</small><h3>Make it yours.</h3><form>'+input('Long-term aim',m.title,'aim')+input('Weekly commitment',m.week,'w')+input('Week ending',m.by,'by','date')+m.q.map((r,k)=>input('Quarter '+(k+1),r.t,'t'+k)+input('Deadline',r.d,'d'+k,'date')).join('')+'<button class=primary>Save roadmap</button></form>')
 $('#inside form').onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));m.title=f.aim;m.week=f.w;m.by=f.by;m.q.forEach((r,k)=>{if(r.t!==f['t'+k])r.done=false;r.t=f['t'+k];r.d=f['d'+k]});save();sheet.close()}
}
const hour=()=>Math.floor((Date.now()/3600000+5.5)%24)
function welcome(){
 let h=hour(),b=$('#welcome'),p=currentPlan()
 let [t,fn]=today().endsWith('03-20')?['Your birthday film',()=>review(+today().slice(0,4)-1)]:p.focus?['Return to focus',()=>openFocus()]:h>=4&&h<9?['After hours · unwind',()=>routeMood(4)]:h<4||h>=19?['Night shift · focus',()=>openFocus()]:h<15?['Morning priorities',()=>location.hash='today']:['Before work · prepare',()=>location.hash='strategy']
 b.textContent=t+' ↗';b.onclick=fn
}
let proof=[],at=0
window.rebuildProof=notes=>{
 proof=[['Class X','My first $75.','I was still in school when someone paid me for my work.',6],['Returning client','Ben came back.','€10 an hour. The part I remember is that he trusted me with more work.',7],['Business','Secondbody.','I secured the contract. I can take another conversation from an introduction to a yes.',5],['2024','Techfest.','I won the university techfest while studying engineering.',12],['Ghaziabad to Noida','Two schedules.','Classes and night shifts. I kept showing up for both.',15],['Career','Into QA.','I moved from handling calls to reviewing quality and helping people improve.',8],...notes.filter(n=>n.kind==='Achievement'&&(!n.open||n.open<=today())).sort((a,b)=>a.added-b.added).map(n=>[fmt(new Date(n.added)),n.title,n.body,5,n.media])]
 at=notes.some(n=>n.kind==='Achievement')?proof.length-1:0;proofTurn(0)
}
window.proofTurn=d=>{
 at=(at+d+proof.length)%proof.length;let [l,t,s,n,img]=proof[at]
 $('#proofNo').textContent=(at+1)+' / '+proof.length+' · '+l
 $('#proofText').innerHTML='<h3>'+esc(t)+'</h3><p>'+esc(s)+'</p>'
 let el=$('#proofPhoto');el.innerHTML=img?.startsWith('data:image/')?'<img alt="Personal achievement">':photo(n)
 if(el.firstChild.tagName==='IMG')el.firstChild.src=img
 if(!quiet.matches)el.animate([{opacity:.15,transform:'translateX(14px)'},{opacity:1,transform:'none'}],{duration:500})
}
rebuildProof([]);storeNotes('read').then(rebuildProof).catch(()=>{})
let space=0,zone=0
window.fromSuite=i=>{selectGoal(i);location.hash='strategy'}
window.visit=i=>{
 space=i;let s=$('#space'),nav=$('#suiteNav');all('#spaces button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 s.className=['suiteView','cars','clockView','cityView'][i]
 if(i===0){
 s.innerHTML='<div id=light></div>'+btn('The desk +','desk()','hotspot')+btn('Singapore +','fromSuite(5)','hotspot skyline')
 nav.innerHTML=btn('Sunrise','setLight(0)')+btn('Noon','setLight(1)')+btn('Dusk','setLight(2)')+btn('Night','setLight(3)')
 let h=(hour()+2.5)%24;setLight(h<6||h>=20?3:h<10?0:h<17?1:2)
 }else if(i===1){
 s.innerHTML='<div class=door></div>';nav.innerHTML=btn('Mercedes-Benz ↗','garage(0)')+btn('BE 6 ↗','garage(1)')
 }else if(i===3){
 s.innerHTML='<div class=views><button onclick="look(0)"><span class="cityPic"></span><span>Singapore <i>06:30</i> ↗</span></button><button onclick="look(1)"><span class="cityPic london"></span><span>London <i>20:00</i> ↗</span></button></div>';nav.innerHTML=btn('Plan the trips ↗','fromSuite(5)')
 }else{
 s.innerHTML='<svg viewBox="-120 -120 240 240" id=watchFace><defs><linearGradient id=metal><stop stop-color="#996538"/><stop offset=".4" stop-color="#ffedc6"/><stop offset=".65" stop-color="#ad7b49"/><stop offset="1" stop-color="#f4d599"/></linearGradient></defs><circle r="109" fill="url(#metal)"/><circle r="101" fill="#101e2b" stroke="#44311c" stroke-width="3"/>'+Array.from({length:60},(_,i)=>'<path transform="rotate('+6*i+')" stroke="#e8c695" stroke-width="'+(i%5?1:3)+'" d="M0 -95v'+(i%5?4:12)+'"/>').join('')+'<text y="-43" fill="#efdab9" text-anchor="middle" font-family="editor" font-size="17">ST</text><path id=shortHand stroke="#f7d5a3" stroke-width="5" d="M0 9V-51"/><path id=longHand stroke="#fff2d9" stroke-width="3" d="M0 12V-77"/><path id=secondHand stroke="#ed6a50" d="M0 18V-89"/><circle r="4" fill="#f4d499"/></svg><span id=localTime></span>'
 nav.innerHTML=['Delhi','Singapore','London'].map((n,i)=>btn(n,'watchZone('+i+')')).join('');watchZone(zone)
 }
}
window.watchZone=i=>{zone=i;all('#suiteNav button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));drawWatch()}
function drawWatch(){if(space!==2)return;let time=new Date().toLocaleTimeString('en-GB',{timeZone:['Asia/Kolkata','Asia/Singapore','Europe/London'][zone]}),[h,m,s]=time.split(':').map(Number)
 $('#localTime').textContent=time;['short','long','second'].forEach((k,i)=>$('#'+k+'Hand').setAttribute('transform','rotate('+[h*30+m/2,m*6+s/10,s*6][i]+')'))}
setInterval(drawWatch,1000)
window.setLight=n=>{$('#light').style.background=['#ff953005','#fffde625','#9e3a3260','#07153378'][n];all('#suiteNav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
window.desk=()=>show('<small>At my desk</small><h3>Before the first meeting.</h3>'+[3,1,0,2,5].map(i=>btn(mission(i).title+' ↗','stUI.sheet.close();fromSuite('+i+')')).join('<br>'))
window.garage=i=>show('<small>Dream garage</small><h3>'+(i?'BE 6':'Mercedes-Benz')+'</h3><p>'+(i?'Date night. Phones down, the long way home.':'My everyday drive. First I want to know what it would actually cost to own.')+'</p>'+btn('Plan ownership costs →','stUI.sheet.close();carStep('+i+')','primary'))
window.carStep=i=>{selectGoal(1);location.hash='today';editStep(-1,'Compare purchase, insurance and annual running costs for the '+(i?'BE 6':'Mercedes-Benz'))}
visit(0);window.refreshEdition=refresh;save();setInterval(welcome,60000)
window.alignIntro=()=>{if(!quiet.matches)$('#prologue b')?.animate([{opacity:.4},{opacity:1}],{duration:526})}
})()
