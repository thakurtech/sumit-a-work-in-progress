const scenes=[
[5,'Prologue','Sumit Thakur.','Ghaziabad. One of those mornings when the tie is straight and the hair has its own plans.'],
[2,'20 March 2005','The first volume.','Five photos, a pink album, a football and a tiny guitar. Apparently I was keeping my options open.'],
[3,'Home','The striped shirt.','Mumma’s favourite child. I still stand by that caption.'],
[10,'Family','Hold still.','Look at the two of us trying to keep a straight face. Even the flash got its own place in the album.'],
[11,'31 August 2023','A little later.','One day that awkward childhood photo becomes the one you’re glad somebody kept.'],
[6,'School','That blue tie.','I used to spend a lot of time watching people and trying to make them laugh. I still do.'],
[7,'Class X','My first $75.','I can’t tell you every mark I got in tenth grade. I can tell you exactly how much I earned.'],
[8,'Early work','€10 an hour.','Ben paid me. Then he paid me again. That second payment meant someone had decided to come back.'],
[14,'SecondBody','A yes in writing.','I secured the contract. Next time I overthink an email, I want to remember what can happen when I send it.'],
[12,'Friends','Four in a row.','There’s an entire road down there. Somehow the four of us fit into one small corner of the sky.'],
[13,'Between classes','Move over.','There’s always somebody leaning into the mirror at the last second. That’s usually the best part of the photo.'],
[0,'College','Under the lights.','Engineering, a techfest win in 2024, and a few nights when it was enough to be out with friends.'],
[1,'Ghaziabad to Noida','An hour and a half.','Each way. Long enough for a dozen business ideas and a very convincing argument for another coffee.'],
[16,'September 2024','The night shift.','I started working while I was still studying engineering. Both calendars kept filling up.'],
[17,'Between shifts','Another take.','Same mirror. Slightly different pose. I want to keep a few ordinary moments, too.'],
[15,'July 2026','On the other side.','I moved into quality assurance. I know what it feels like to be the person on the call. I want to remember that when I give feedback.'],
[18,'A small inventory','All of these are me.','Good hair days, questionable hair days, a watch that gets its own close-up. I’m glad I kept the lot.'],
[5,'The gentleman','Paying attention.','When I like someone, I notice the little things. Sometimes I make a whole website for a birthday. I like that about me.'],
['sg','Singapore · imagined','Two coffees.','My wife and I have a gym date in twenty minutes. The view is good. Neither of us has moved.'],
['uk','London · imagined','A bigger table.','I’d love to lead a company of 30,000 people. I wonder what the newest person there would tell me about their first week.'],
[11,'On the way home','Call Sneha.','Whatever time zone I’m in, I want to know the details from home. Especially the ones that take forever to explain.'],
['sg','An evening I imagine','Still nineteen.','I want to keep planning dates with my wife, even on the busiest weeks. Tonight we take the long way home.'],
[4,'Back to today','A small question.','If the little boy in that striped shirt had a hard day, would I ask him what he achieved before I gave him a hug?'],
['mosaic','The next page','To be continued.','There’s time. Pick one thing worth doing next, or let yourself sleep and decide in the morning.']
]
const paths=[
['I want to remember who I am',[1,5,6,7,8,11,15,17,22],'My letter',()=>showLetter()],
['I’m feeling lonely',[3,4,9,10,11,20,22],'Read my letter',()=>showLetter()],
['I want to get back to work',[6,8,13,15],'Start a focus session',()=>openFocus()],
['Take me back to my memories',[1,2,3,4,5,9,10,11,16],'Explore the gallery',()=>location.hash='museum'],
['Show me the future',[18,19,20,21],'Imagine a Tuesday',()=>location.hash='future']]
function choosePath(){$('#routes').showModal()}
function leaveRoutes(){$('#routes').close()}
paths.forEach(([title],i)=>{let b=document.createElement('button');b.textContent=title;b.onclick=()=>{leaveRoutes();startFilm(i)};$('#options').append(b)})
const movie=$('#cinema'),seek=$('#seek'),screenBox=$('#scene')
let reel=[],elapsedFilm=0,filmRunning=false,sceneNo=-1,filmFrame,lastTick=0,routeNo=-1,per=14000
function startFilm(route=-1){
 stopDay();routeNo=route;reel=route===-1?scenes.map((s,i)=>i):paths[route][1]
 per=route===-1?14000:8500;elapsedFilm=0;sceneNo=-1;lastTick=0;seek.max=reel.length*per
 movie.showModal();filmRunning=true;paintFilm();runFilm()
}
function visual(id){
 if(id==='mosaic')return '<div class="montage">'+Array.from({length:24},(_,i)=>photo(order[(i*7)%19])).join('')+'</div>'
 if(typeof id==='string')return '<div class="cityPic '+(id==='uk'?'london':'')+'"></div>'
 return photo(id)
}
function paintFilm(){
 let end=elapsedFilm>=Number(seek.max),i=Math.min(reel.length-1,Math.floor(elapsedFilm/per))
 if(end)i=reel.length
 if(sceneNo!==i){
 sceneNo=i
 if(end){
 filmRunning=false
 screenBox.innerHTML='<div class="outro"><small>Sumit Thakur</small><h2>To be <em>continued.</em></h2><button class=work id=destination></button></div>'
 $('#destination').textContent=routeNo<0?'Choose my next step':paths[routeNo][2]
 $('#destination').onclick=()=>{movie.close();if(routeNo<0)choosePath();else paths[routeNo][3]()}
 }else{
 let [id,label,title,line]=scenes[reel[i]]
 screenBox.innerHTML='<div class="filmStill">'+visual(id)+'</div><article><small>'+label+'</small><h2>'+title+'</h2><p>'+line+'</p></article>'
 }
 }
 seek.value=elapsedFilm
 const stamp=t=>String(Math.floor(t/60000)).padStart(2,'0')+':'+String(Math.floor(t/1000)%60).padStart(2,'0')
 $('#filmTime').textContent=stamp(elapsedFilm)+' / '+stamp(seek.max)
 $('#playPause').textContent=end?'Replay':filmRunning?'Pause':'Play'
 movie.classList.toggle('stopped',!filmRunning)
}
function runFilm(){cancelAnimationFrame(filmFrame);lastTick=0
 function tickFilm(t){
 if(!movie.open||!filmRunning)return
 if(!document.hidden&&lastTick&&t-lastTick>90)elapsedFilm=Math.min(+seek.max,elapsedFilm+Math.min(t-lastTick,250))
 if(t-lastTick>90||!lastTick){paintFilm();lastTick=t}
 if(filmRunning)filmFrame=requestAnimationFrame(tickFilm)
 }
 filmFrame=requestAnimationFrame(tickFilm)
}
function pauseFilm(){if(elapsedFilm>=+seek.max)elapsedFilm=0;filmRunning=!filmRunning;paintFilm();runFilm()}
function jump(d){elapsedFilm=Math.max(0,Math.min(+seek.max,(sceneNo+d)*per));paintFilm()}
seek.oninput=()=>{elapsedFilm=+seek.value;paintFilm()}
movie.onclose=()=>{cancelAnimationFrame(filmFrame);screenBox.innerHTML=''}
movie.onkeydown=e=>{if(e.target===seek)return;if(e.key==='ArrowRight')jump(1);if(e.key==='ArrowLeft')jump(-1)}
let touchStart
screenBox.ontouchstart=e=>touchStart=e.touches[0].clientX
screenBox.ontouchend=e=>{let dx=e.changedTouches[0].clientX-touchStart;if(Math.abs(dx)>50)jump(dx<0?1:-1)}
function look(i){const [id,label,title,line]=scenes[18+i];$('#detail').innerHTML='<div class="wideCity">'+visual(id)+'</div><small>'+label+'</small><h3>'+title+'</h3><p>'+line+'</p>';$('#exhibit').showModal()}
for(let i=0;i<48;i++){
 let b=document.createElement('button'),n=order[i*7%19];b.innerHTML=photo(n);b.onclick=()=>openPic(n);b.style.setProperty('--delay',(i*11%48)*.03+'s');$('#tiles').append(b)
}
