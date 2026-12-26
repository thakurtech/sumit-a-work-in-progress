(()=>{
const {show,btn,esc,form,goal,sheet}=stUI
const notes=async()=>{try{return (await storeNotes('read')).filter(n=>!n.open||n.open<=today()).sort((a,b)=>a.added-b.added)}catch{return []}}
const labels=['I doubt myself','I feel lonely','I’m hard on my appearance','I feel behind','I’m exhausted','I’m ready to work']
$('#moods').innerHTML='<p>What’s weighing on you today?</p>'+labels.map((l,i)=>btn(l,'routeMood('+i+')')).join('')+btn('Talk to myself ↗','leaveRoutes();reflect()')
window.routeMood=async i=>{
 leaveRoutes()
 if(i===0){location.hash='evidence';return}if(i===5)return openFocus()
 const p=currentPlan(),wins=(await notes()).filter(n=>n.kind==='Achievement').map(n=>n.title),last=p.done.at(-1)
 const data=[
 [6,'I’ve done this before.','My first $75 came in Class X. Ben paid €10 an hour and came back. Later I landed Secondbody. '+(wins.length?'A win I recorded — '+wins.at(-1):''),'Write down a win','journal(&quot;Achievement&quot;)'],
 [10,'Give Sneha a call.','Ask her about the little things going on at home. If it’s late, leave a message she can wake up to.','Play the family film','startFilm(1)'],
 [8,'I like my eyes.','And I like the way my whole face changes when I smile. I can want to get stronger and still keep this picture.','Look through the album','openPic(8)'],
 [15,'One thing at a time.',(last?'Last finished on '+last.d+' — '+last.t+'. ':'')+(goal().q[0]?.t||'Pick one thing you can finish in five minutes.'),'Give it five minutes','openFocus(5)'],
 [12,'Take a minute.','Let the circle set the pace. Your next step will still be here when you come back.','Read my letter','showLetter()']]
 const [n,h,t,l,c]=data[i];show((i===4?'<div class=breathe></div>':photo(n))+'<h3>'+h+'</h3><p>'+esc(t)+'</p>'+btn(l,'stUI.sheet.close();'+c,'primary')+btn('My plan','stUI.sheet.close();location.hash=&quot;today&quot;'))
}
const voices=[['Little Sumit',3,'What did you love doing before anyone paid you for it?','How could we spend ten minutes doing that again?'],['Me today',15,'What is taking up the most space in your head?','What part of this can you actually change before your next shift?'],['Me at 27',5,'Which part of that Tuesday at 27 matters most to you?','What could you put on this week’s calendar to make room for it?']]
window.reflect=()=>show('<small>Guided reflection</small><h3>Who’s here?</h3><div class=voices>'+voices.map(([n,id],i)=>'<button onclick="promptSelf('+i+')">'+photo(id)+n+'</button>').join('')+'</div>')
window.promptSelf=i=>{
 const [name,id,q,r]=voices[i]
 show('<small>'+name+'</small><h3>'+q+'</h3><form><textarea required maxlength=400 placeholder="My answer" aria-label="My answer"></textarea><button class=primary>Continue →</button></form>')
 $('#inside form').onsubmit=e=>{e.preventDefault();let a=$('#inside textarea').value.trim();if(!a)return
 show('<small>'+name+'</small><p>“'+esc(a)+'”</p><h3>'+r+'</h3><form><select aria-label="Goal">'+currentPlan().g.map((g,j)=>'<option '+(j===currentPlan().i?'selected':'')+' value="'+j+'">'+esc(g.name)+'</option>').join('')+'</select><input required placeholder="One action" aria-label="One action"><button class=primary>Schedule it →</button></form>')
 $('#inside form').onsubmit=e=>{e.preventDefault();let t=$('#inside input').value.trim();if(!t)return;selectGoal(+$('#inside select').value);location.hash='today';editStep(-1,t);$('#inside [name=h]').value=a}}
}
window.comparePhotos=async()=>{
 let photos=(await notes()).filter(n=>n.kind==='Progress photo'&&n.media)
 if(photos.length<2)return show('<h3>Month by month.</h3><p>'+photos.length+' of 2 photos saved. Use the same light and angle each month.</p>'+btn('Add a photo','stUI.sheet.close();journal(&quot;Progress photo&quot;)','primary'))
 show('<h3>Then &amp; now.</h3><div class=two>'+[0,1].map(i=>'<div><img alt="Progress"><select aria-label="Photo '+(i+1)+'">'+photos.map((n,j)=>'<option value="'+j+'">'+fmt(new Date(n.added))+' · '+esc(n.title)+'</option>').join('')+'</select></div>').join('')+'</div>')
 all('.two select').forEach((s,i)=>{s.value=i?photos.length-1:0;s.onchange=()=>s.previousElementSibling.src=photos[s.value].media;s.onchange()})
}
const yr=+today().slice(0,4)-(today().slice(5)<'03-20'?1:0)
window.review=async(y=yr)=>{
 let p=currentPlan(),range=d=>d>=y+'-03-20'&&d<(y+1)+'-03-20',a=(await notes()).filter(n=>range(fmt(new Date(n.added)))),steps=p.done.filter(t=>range(t.d))
 let pages=[{kind:'Birthday journal',title:'Age '+(y-2005),body:'20 March '+y+' — '+(y===yr?'today':'19 March '+(y+1))+'. '+steps.length+(steps.length===1?' step':' steps')+' finished · '+a.length+(a.length===1?' journal entry.':' journal entries.'),n:4},...p.g.flatMap((g,i)=>{let d=steps.filter(t=>t.i===i),log=g.log.filter(l=>range(l.d));return d.length||log.length?[{kind:g.name,title:d.length+' completed',body:d.map(t=>t.t).concat(log.map(l=>l.d+' · '+l.v+' '+g.unit)).join('\n'),n:[15,7,8,5,6,12][i]}]:[]}),...a,{kind:'Next birthday',title:'What do I want to remember?',body:'Write a letter to open on 20 March '+(yr+1)+'.',n:3}]
 let auto=false,alarm;function paint(i){clearTimeout(alarm);let n=pages[i]
 show('<small>'+esc(n.kind)+' · '+(i+1)+' / '+pages.length+'</small><div class=recap>'+(!n.media?photo(n.n??12):n.media.startsWith('data:image')?'<img alt="Journal photo">':'<audio controls></audio>')+'</div><h3>'+esc(n.title)+'</h3><p style="white-space:pre-line">'+esc(n.body)+'</p><div id=turnPages></div>'+ (i===0?(y>2005?btn('Earlier year','review('+(y-1)+')'):'')+(y<yr?btn('Later year','review('+(y+1)+')'):''):''))
 if(n.media)$('.recap>*').src=n.media
 const go=(txt,fn)=>{let b=document.createElement('button');b.textContent=txt;b.onclick=fn;$('#turnPages').append(b)}
 if(i<pages.length-1&&!n.media?.startsWith('data:audio')){go(auto?'Pause':'Play review',()=>{auto=!auto;paint(i)});if(auto)alarm=setTimeout(()=>{if(sheet.open&&$('#turnPages'))paint(i+1)},8500)}
 sheet.addEventListener('close',()=>clearTimeout(alarm),{once:true})
 if(i)go('← Previous',()=>paint(i-1))
 if(i<pages.length-1)go('Next →',()=>paint(i+1))
 else go('Write to myself ↗',()=>{sheet.close();journal('Letter');$('#unlock').value=(yr+1)+'-03-20'})
 }
 paint(0)
}
const pro=$('#prologue')
let delay
window.intro=()=>{
 pro.showModal();let i=0
 function next(){
 if(!pro.open)return;window.pulseTitle?.()
 if(i===4){pro.close();return}
 let el=$('#prologue div')
 el.innerHTML='<b>'+['20 . 03 . 2005','HOME','CLASS X','SUMIT THAKUR'][i]+'</b>'+(i?photo([0,3,6,5][i]):'')
 if(!quiet.matches&&i){let img=el.querySelector('.frame');img.animate([{opacity:0,filter:'sepia(1) blur(6px)',transform:'scale(.9)'},{opacity:1,filter:'none',offset:.55},{opacity:1,transform:'scale(1.03)'}],{duration:2105,fill:'both'})
 for(let j=0;j<60;j++){let s=document.createElement('i');el.append(s);s.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%';s.animate([{opacity:.85},{opacity:0,transform:'translateY(-110px)'}],{duration:900+Math.random()*700,fill:'both'})}}
 i++;delay=setTimeout(next,i===1?2105:1650)}
 next()
}
pro.onclose=()=>{clearTimeout(delay);$('#prologue div').replaceChildren()}
try{if(!location.hash&&!quiet.matches&&!localStorage.getItem('seenEdition')&&!currentPlan().focus){localStorage.setItem('seenEdition','1');intro()}}catch{}
let ac,on=false,current,deck,vol=.38,serial=0
const clips=[]
async function cue(n){
 if(!on||current===n)return
 current=n;let token=++serial
 try{
 clips[n]??=fetch(n===5?'journey.mp3':'track'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b))
 let clip=await clips[n];if(token!==serial)return
 function launch(){
 if(token!==serial||!on)return
 let src=ac.createBufferSource(),gain=ac.createGain(),t=ac.currentTime
 src.buffer=clip;src.connect(gain).connect(ac.destination);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+1.4);src.start();if(n===5&&pro.open) window.alignIntro?.()
 if(deck){let a=deck.gain.gain;a.cancelScheduledValues(t);a.setTargetAtTime(0,t,.39);deck.src.stop(t+1.6)}
 deck={src,gain};setTimeout(launch,(clip.duration-1.65)*1000)}
 launch()
 }catch{current=null;on=false;ac?.suspend();all('.sound').forEach(b=>b.textContent='Retry sound')}
}
function score(){if(!$('#arrangement')||$('#arrangement').value==='journey')return 5;if($('#arrangement').value==='calm')return 4;let id=chapters[lastChapter]?.id,n=movie.open?(reel[sceneNo]??24):null
 return movie.open?n<6?0:n<13?1:n<18?2:n<22?3:4:id==='museum'?[0,0,1,2,3,4][roomNo]:['cover','home','friends'].includes(id)?0:['school','now'].includes(id)?1:id==='today'?2:['future','postcards'].includes(id)?3:4}
window.music=async()=>{ac??=new AudioContext();on=!on;if(on){await ac.resume();cue(score())}else {++serial;current=null;await ac.suspend();if(deck){deck.src.stop();deck=null}};all('.sound').forEach(b=>b.textContent=on?'Sound on':'Sound off')}
setInterval(()=>{if(on)cue(score())},550)
document.addEventListener('play',e=>{if(on&&e.target.tagName==='AUDIO')music()},true)
$('#record').addEventListener('click',()=>{if(on)music()})
$('#routes').insertAdjacentHTML('beforeend','<label>Soundtrack <select id=arrangement><option value=journey>Daybreak · 2:36</option><option value=calm>Quiet room</option><option value=adaptive>By chapter</option></select></label><br><label>Music volume <input type=range id=volume min=0 max=100 value=38></label><button class=direct id=tilt>Tilt portraits</button>')
$('#volume').oninput=e=>{vol=e.target.value/100;if(deck)deck.gain.gain.setTargetAtTime(vol,ac.currentTime,.05)}
$('#arrangement').onchange=()=>{if(!on)music();else cue(score())}
let tilted=false
function lean(e){if(e.gamma==null)return;stack.style.rotate=Math.max(-4,Math.min(4,e.gamma*.13))+'deg'}
$('#tilt').onclick=async e=>{try{if(!tilted&&window.DeviceOrientationEvent?.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();if(!window.DeviceOrientationEvent)throw Error();tilted=!tilted;window[tilted?'addEventListener':'removeEventListener']('deviceorientation',lean);stack.style.rotate='';e.target.textContent=tilted?'Disable tilt':'Tilt portraits'}catch{e.target.textContent='Tilt unavailable here'}}
})()
