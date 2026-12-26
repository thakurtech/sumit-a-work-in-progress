/* Growing up: one field of particles, three photographs, eighteen-odd years */
(()=>{
const {scene,clamp,span,mix,smooth,moving}=stStage,sec=$('#grow'),c=$('#particles')
// Each crop frames the same face: [photo, x, y, width] in source pixels, 3:4
const faces=[[3,247,385,205],[6,241,255,530],[5,77,8,987]]
const words=[['Home','Little Sumit.','Mumma’s favourite child.'],['School','That blue tie.','I still remember the amount. $75.'],['Today','The man I’m becoming.','Same kid. Still trying to be funny.']]
const loads=faces.map(([n])=>{const m=new Image();m.src=n+'.webp';return m.decode().then(()=>m)})
Promise.all(loads).then(imgs=>{
 all('.ages i').forEach((el,i)=>{const [n,x,y,w]=faces[i],m=imgs[i],h=w/.75;el.style.background='url('+n+'.webp) '+x/(m.naturalWidth-w)*100+'% '+y/(m.naturalHeight-h)*100+'%/'+m.naturalWidth/w*100+'% auto no-repeat'})
 const gl=c.getContext('webgl',{antialias:false,alpha:false});if(!gl)return
 const small=innerWidth<761,GW=small?120:168,GH=GW/3*4,N=GW*GH
 const cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true});cv.width=GW;cv.height=GH
 const cols=imgs.map((m,i)=>{const [,x,y,w]=faces[i];g.drawImage(m,x,y,w,w/.75,0,0,GW,GH);return new Uint8Array(g.getImageData(0,0,GW,GH).data)})
 const seat=new Float32Array(N*4);for(let i=0;i<N;i++){seat[i*4]=(i%GW+.5)/GW-.5;seat[i*4+1]=.5-(Math.floor(i/GW)+.5)/GH;seat[i*4+2]=Math.random();seat[i*4+3]=Math.random()}
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram()
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec4 s;attribute vec3 a,b,d;uniform vec2 res,mid,ptr;uniform float w,cell,t,k,air,q;varying vec4 v;
void main(){float turn=clamp(k*1.5-s.z*.5,0.,2.);float f=k<1.?clamp(k*1.6-s.z*.6,0.,1.):clamp((k-1.)*1.6-s.z*.6,0.,1.);
vec3 col=k<1.?mix(a,b,f):mix(b,d,f);float loose=max(sin(f*3.14159),air);
vec2 p=s.xy*vec2(w,w/.75);float an=s.w*6.283+t*.25+p.y*.006+sin(p.x*.008+t*.3)*2.;
p+=vec2(cos(an),sin(an))*loose*w*(.12+.75*s.z*s.z);p.y+=loose*sin(t*.4+s.z*9.)*w*.06;
p+=vec2(sin(t+s.w*40.),cos(t*.8+s.z*40.))*cell*.16;
vec2 at=mid+p,away=at-ptr;float push=exp(-dot(away,away)/(w*w*.018));at+=normalize(away+.01)*push*w*.07;
gl_Position=vec4(at/res*2.-1.,0.,1.);gl_PointSize=cell*(1.46-.7*loose+push*.5)*q;
float edge=smoothstep(.5,.36,abs(s.x))*smoothstep(.5,.4,abs(s.y));v=vec4(col*(1.+push*.35),mix(edge,.75*(1.-s.z*.6),loose));}`))
 gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec4 v;void main(){vec2 u=gl_PointCoord-.5;if(dot(u,u)>.25)discard;gl_FragColor=v;}`))
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.warn('Growing up: particles unavailable');return}
 gl.useProgram(pr)
 const feed=(name,data,size,type,norm,stride)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,type,norm,stride,0)}
 feed('s',seat,4,gl.FLOAT,false,0);['a','b','d'].forEach((n,i)=>feed(n,cols[i],3,gl.UNSIGNED_BYTE,true,4))
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.043,.059,.086,1)
 const U={};for(const n of ['res','mid','ptr','w','cell','t','k','air','q'])U[n]=gl.getUniformLocation(pr,n)
 let q=1,ease=1,slow=0,prev=0,at=0,run=0,told=-1,px=-9999,py=-9999,tx=px,ty=py,seen=false
 const size=()=>{q=Math.min(devicePixelRatio,small?2:1.5)*ease;c.width=c.clientWidth*q;c.height=c.clientHeight*q;gl.viewport(0,0,c.width,c.height)}
 function paint(now){run=0;if(!seen||document.hidden||!moving()||$('dialog[open]'))return
 // Slower graphics: draw fewer pixels instead of dropping frames
 const gap=now-prev;prev=now;slow=gap>26&&gap<200?slow+1:Math.max(0,slow-1);if(slow>45&&ease>.5){ease-=.2;slow=0;size()}
 const W=c.clientWidth,H=c.clientHeight,tall=W<H||W<761,w=tall?Math.min(W*.84,H*.46):Math.min(W*.42,H*.66)
 const k=smooth(span(at,.24,.44))+smooth(span(at,.58,.78)),air=1-smooth(span(at,0,.13))
 px=mix(px,tx,.2);py=mix(py,ty,.2)
 gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.res,W,H);gl.uniform2f(U.mid,tall?W/2:W*.7,tall?H*.6:H*.5);gl.uniform2f(U.ptr,px,py)
 gl.uniform1f(U.w,w);gl.uniform1f(U.cell,w/GW);gl.uniform1f(U.t,now/1000%10000);gl.uniform1f(U.k,k);gl.uniform1f(U.air,air);gl.uniform1f(U.q,q)
 gl.drawArrays(gl.POINTS,0,N)
 const i=Math.round(k);if(i!==told){told=i;['growAge','growTitle','growLine'].forEach((id,j)=>{const el=$('#'+id);el.textContent=words[i][j];el.animate([{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:800,delay:j*90,fill:'backwards',easing:'cubic-bezier(.2,.75,.15,1)'})})}
 run=requestAnimationFrame(paint)}
 const start=()=>{if(!run)run=requestAnimationFrame(paint)}
 const still=()=>{$('#growAge').textContent='Home, school, today';$('#growTitle').textContent=words[2][1];$('#growLine').textContent=words[2][2];told=-1}
 const mode=()=>{sec.classList.toggle('live',moving());if(moving()){size();start()}else still();stStage.wake()}
 scene(sec,b=>clamp(-b.top/Math.max(1,b.height-innerHeight)),p=>{at=p;start()})
 new IntersectionObserver(es=>{seen=es.at(-1).isIntersecting;start()}).observe(sec)
 c.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();tx=e.clientX-b.x;ty=b.height-(e.clientY-b.y);if(px<-999){px=tx;py=ty}})
 c.addEventListener('pointerleave',()=>tx=ty=px=py=-9999)
 addEventListener('resize',()=>{size();start()});document.addEventListener('visibilitychange',start);all('dialog').forEach(d=>d.addEventListener('close',start))
 c.addEventListener('webglcontextlost',()=>sec.classList.remove('live'))
 quiet.addEventListener('change',mode);mode()
}).catch(()=>{})
if(!moving()){$('#growAge').textContent='Home, school, today';$('#growTitle').textContent=words[2][1];$('#growLine').textContent=words[2][2]}
})()
