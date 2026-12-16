const canvas=document.querySelector('#sky');
const ctx=canvas.getContext('2d');
let width=0,height=0,ratio=1,fireworks=[],stars=[];
const colors=['#ffd878','#ff5c96','#8fe9ff','#d89bff','#fff3dc','#ff8061'];
const rand=(a,b)=>Math.random()*(b-a)+a;

function resize(){
  ratio=Math.min(devicePixelRatio||1,2);width=innerWidth;height=innerHeight;
  canvas.width=Math.floor(width*ratio);canvas.height=Math.floor(height*ratio);
  canvas.style.width=width+'px';canvas.style.height=height+'px';ctx.setTransform(ratio,0,0,ratio,0,0);
  stars=Array.from({length:Math.floor(width*height/5000)},()=>({x:Math.random()*width,y:Math.random()*height,r:rand(.35,1.25),a:rand(.15,.65),phase:rand(0,6)}));
}
addEventListener('resize',resize);resize();

class Firework{
  constructor(x=rand(width*.12,width*.88),targetY=rand(height*.14,height*.53)){
    this.x=x;this.y=height+8;this.targetX=x+rand(-70,70);this.targetY=targetY;
    this.vx=(this.targetX-this.x)/rand(38,58);this.vy=-rand(8,12);this.trail=[];
    this.color=colors[Math.floor(Math.random()*colors.length)];this.done=false;
  }
  update(){
    if(this.done)return;
    this.trail.push([this.x,this.y]);if(this.trail.length>7)this.trail.shift();
    this.x+=this.vx;this.y+=this.vy;this.vy+=.12;
    if(this.y<=this.targetY||this.vy>-.5){this.done=true;explode(this.x,this.y,this.color)}
  }
  draw(){
    if(this.done)return;
    ctx.beginPath();for(let i=0;i<this.trail.length;i++){const p=this.trail[i];i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}
    ctx.lineTo(this.x,this.y);ctx.strokeStyle=this.color;ctx.globalAlpha=.78;ctx.lineWidth=2;ctx.shadowBlur=12;ctx.shadowColor=this.color;ctx.stroke();ctx.globalAlpha=1;ctx.shadowBlur=0;
    ctx.beginPath();ctx.arc(this.x,this.y,2.5,0,Math.PI*2);ctx.fillStyle='#fff8df';ctx.shadowBlur=12;ctx.shadowColor=this.color;ctx.fill();ctx.shadowBlur=0;
  }
}
function explode(x,y,color){
  const count=Math.floor(rand(58,105)),angle=rand(0,Math.PI*2),speed=rand(2.2,4.8);
  const hue=color;
  for(let i=0;i<count;i++){
    const a=angle+i/count*Math.PI*2+rand(-.045,.045),v=speed*rand(.45,1.05);
    fireworks.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,max:rand(48,88),color:hue,size:rand(.8,2.1),gravity:rand(.035,.075),drag:rand(.982,.994)});
  }
  // A few tiny white sparks around each burst.
  for(let i=0;i<14;i++){const a=Math.random()*Math.PI*2,v=rand(1,4);fireworks.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,max:rand(20,38),color:'#fff2cf',size:rand(.6,1.3),gravity:.06,drag:.98})}
}
function updateCountdown(){
  const now=new Date();let year=now.getFullYear();let target=new Date(year,0,1);
  if(now>=target)target=new Date(year+1,0,1);
  const ms=target-now,secs=Math.max(0,Math.floor(ms/1000));
  document.querySelector('#days').textContent=String(Math.floor(secs/86400)).padStart(3,'0');
  document.querySelector('#hours').textContent=String(Math.floor(secs%86400/3600)).padStart(2,'0');
  document.querySelector('#minutes').textContent=String(Math.floor(secs%3600/60)).padStart(2,'0');
  document.querySelector('#seconds').textContent=String(secs%60).padStart(2,'0');
  document.querySelector('#target-year').textContent=target.getFullYear();
}
setInterval(updateCountdown,1000);updateCountdown();

function launchBurst(x,y){fireworks.push(new Firework(x,y));}
document.querySelector('#launch').addEventListener('click',()=>{
  launchBurst(width*.32,height*.37);setTimeout(()=>launchBurst(width*.68,height*.32),170);
  setTimeout(()=>launchBurst(width*.51,height*.22),340);
});
canvas.addEventListener('pointerdown',e=>launchBurst(e.clientX,Math.min(e.clientY,height*.7)));
let nextLaunch=0,last=performance.now();
function frame(now){
  const dt=Math.min((now-last)/16.67,2);last=now;
  ctx.fillStyle='rgba(7,11,26,.22)';ctx.fillRect(0,0,width,height);
  // Quiet pinprick stars behind the fireworks.
  for(const s of stars){ctx.globalAlpha=s.a*(.72+.28*Math.sin(now*.001+s.phase));ctx.fillStyle='#e6e8ff';ctx.fillRect(s.x,s.y,s.r,s.r)}ctx.globalAlpha=1;
  if(now>nextLaunch){if(Math.random()<.76)launchBurst();nextLaunch=now+rand(900,1750)}
  for(let i=fireworks.length-1;i>=0;i--){
    const f=fireworks[i];
    if(f instanceof Firework){f.update();f.draw();if(f.done)fireworks.splice(i,1);continue}
    f.px=f.x;f.py=f.y;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=Math.pow(f.drag,dt);f.vy=f.vy*Math.pow(f.drag,dt)+f.gravity*dt;f.life-=dt/f.max;
    if(f.life<=0){fireworks.splice(i,1);continue}
    ctx.globalAlpha=Math.min(1,f.life*1.4);ctx.beginPath();ctx.moveTo(f.px,f.py);ctx.lineTo(f.x,f.y);ctx.strokeStyle=f.color;ctx.lineWidth=f.size;ctx.shadowBlur=7;ctx.shadowColor=f.color;ctx.stroke();ctx.shadowBlur=0;
  }
  ctx.globalAlpha=1;requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
