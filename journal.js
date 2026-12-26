const fmt=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(d)
const today=()=>fmt(new Date())
const db=new Promise((resolve,reject)=>{
 const req=indexedDB.open('st-private-journal',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('notes',{keyPath:'id'})
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
})
async function storeNotes(action,items=[]){
 const conn=await db
 return new Promise((resolve,reject)=>{
 const tx=conn.transaction('notes',action==='read'?'readonly':'readwrite'),table=tx.objectStore('notes')
 if(action==='put')items.forEach(n=>table.put(n))
 if(action==='delete')table.delete(items[0])
 const request=table.getAll()
 tx.oncomplete=()=>resolve(request.result.sort((a,b)=>b.added-a.added))
 tx.onabort=()=>reject(tx.error)
 })
}
let rec,stream,clip,kind,pendingMic=false
const supported=/^data:(image\/(jpeg|png|webp|gif|avif|heic|heif)|audio\/[a-z0-9.+-]+)(;[^,]*)?;base64,/i
const readMedia=file=>new Promise((ok,fail)=>{
 const r=new FileReader();r.onload=()=>supported.test(r.result)?ok(r.result):fail(new Error('Unsupported media type.'));r.onerror=fail;r.readAsDataURL(file)
})
function journal(type){
 kind=type;clip=null;$('#kind').textContent=type;$('#recordForm').reset();$('#entryStatus').textContent=''
 $('#listen').hidden=true;$('#listen').removeAttribute('src');$('#record').textContent='Start recording'
 $('#dayLabel').hidden=type!=='Letter';$('#unlock').required=type==='Letter';$('#unlock').min=fmt(new Date(Date.now()+86400000))
 $('#bodyText').required=type==='Letter'
 $('#fileLabel').hidden=type==='Voice note'||type==='Letter';$('#attachment').required=type==='Progress photo'
 $('#micro').hidden=type!=='Voice note';$('#entry').showModal()
}
function endRec(){if(rec&&rec.state!=='inactive')rec.stop();stream?.getTracks().forEach(t=>t.stop())}
$('#entry').onclose=endRec
$('#record').onclick=async()=>{
 if(pendingMic)return
 if(rec?.state==='recording'){endRec();return}
 pendingMic=true
 try{
 if(!window.MediaRecorder)throw Error()
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(!$('#entry').open||kind!=='Voice note'){endRec();return}
 const chunks=[];const recorder=rec=new MediaRecorder(stream)
 recorder.ondataavailable=e=>chunks.push(e.data)
 recorder.onstop=async()=>{
 if(rec!==recorder)return
 try{clip=await readMedia(new Blob(chunks,{type:recorder.mimeType.split(';')[0]}));$('#listen').src=clip;$('#listen').hidden=false;$('#record').textContent='Record again'}
 catch{$('#entryStatus').textContent='Recording unavailable. Choose an audio file.'}
 $('#saveNote').disabled=false
 }
 recorder.start();$('#record').textContent='Stop recording';$('#saveNote').disabled=true;$('#entryStatus').textContent=''
 }catch{endRec();$('#entryStatus').textContent='Microphone unavailable. Select a recorded voice note below.'}
 finally{pendingMic=false}
}
$('#recordForm').onsubmit=async e=>{
 e.preventDefault();$('#saveNote').disabled=true
 try{
 let file=kind==='Voice note'?$('#voiceFile').files[0]:$('#attachment').files[0]
 const media=file?await readMedia(file):clip
 if(kind==='Voice note'&&!media)throw Error('Record or select audio first.')
 const note={id:crypto.randomUUID(),added:Date.now(),kind,title:$('#subject').value,body:$('#bodyText').value,open:kind==='Letter'?$('#unlock').value:'',media}
 renderNotes(await storeNotes('put',[note]));$('#entry').close()
 }catch(err){$('#entryStatus').textContent=err.message||'Cannot save in this browser.'}
 finally{$('#saveNote').disabled=false}
}
function renderNotes(list){
 window.rebuildProof?.(list)
 $('#keeps').replaceChildren()
 list.forEach(note=>{
 const el=document.createElement('details'),title=document.createElement('summary'),content=document.createElement('p')
 title.textContent=note.kind+' · '+note.title
 el.append(title)
 if(note.open&&today()<note.open)content.textContent='Opens '+note.open
 else{
 content.textContent=note.body
 if(note.media){
 let media=document.createElement(note.media.startsWith('data:image/')?'img':'audio')
 media.src=note.media;media.controls=true;media.alt=note.title;el.append(media)
 }
 }
 el.append(content)
 const remove=document.createElement('button');remove.className='line';remove.textContent='Delete entry'
 remove.onclick=async()=>{if(confirm('Delete this entry from this browser?'))renderNotes(await storeNotes('delete',[note.id]))}
 el.append(remove);$('#keeps').append(el)
 })
}
function dateCopy(){
 const date=today(),age=+date.slice(0,4)-2005-(date.slice(5)<'03-20'?1:0)
 $('#ageLine').textContent='Sumit Thakur   /   '+age+' years old'
 const birthday=date.endsWith('03-20')
 $('#birthday').textContent=birthday?'Happy birthday, Sumit. What’s one thing from this year you want to carry forward?':'A photo, a small win or a few words for a later version of me.'
 if(birthday&&!$('#bday')){
 let b=document.createElement('button');b.id='bday';b.className='line';b.textContent='Open my birthday edition ↗';b.onclick=()=>review(+today().slice(0,4)-1);$('#birthday').after(b)
 }
}
function refreshJournal(){dateCopy();storeNotes('read').then(renderNotes).catch(()=>$('#dbStatus').textContent='Storage unavailable in this browser.')}
refreshJournal();let lastDate=today();setInterval(()=>{if(today()!==lastDate){lastDate=today();$('#bday')?.remove();refreshJournal();window.refreshPlan?.()}},30000)
async function backup(){
 try{
 const notes=await storeNotes('read'),blob=new Blob([JSON.stringify({edition:1,notes,plan:window.currentPlan()})],{type:'application/json'})
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Sumit-Journal-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 $('#dbStatus').textContent='Backup includes unopened letters. Keep it private.'
 }catch{$('#dbStatus').textContent='Export unavailable.'}
}
$('#restore').onchange=async e=>{
 if(!e.target.files.length)return
 try{
 const data=JSON.parse(await e.target.files[0].text())
 if(data.edition!==1||!Array.isArray(data.notes)||!data.notes.every(n=>n&&['id','kind','title','body','open'].every(k=>typeof n[k]==='string')&&Number.isFinite(n.added)&&(!n.media||typeof n.media==='string'&&supported.test(n.media))))throw Error()
 const known=new Set((await storeNotes('read')).map(n=>n.id)),fresh=data.notes.filter(n=>!known.has(n.id))
 renderNotes(await storeNotes('put',fresh));$('#dbStatus').textContent='Imported '+fresh.length+' new entries.'
 if(data.plan)window.importPlan(data.plan)
 }catch{$('#dbStatus').textContent='Could not import this backup.'}
 e.target.value=''
}
