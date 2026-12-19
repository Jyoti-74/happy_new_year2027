import * as THREE from 'three';

const host=document.querySelector('#world');
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x111a35,.024);
const camera=new THREE.PerspectiveCamera(36,innerWidth/innerHeight,.1,90);
camera.position.set(0,1.45,12.8);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9db9ff,0x281b2c,2.1));
const moonLight=new THREE.DirectionalLight(0x92b8ff,2.2);moonLight.position.set(-4,7,4);scene.add(moonLight);
const warmKey=new THREE.SpotLight(0xffd598,65,24,Math.PI/4,.55,1.4);warmKey.position.set(-1,7,5);warmKey.target.position.set(0,.7,0);scene.add(warmKey,warmKey.target);warmKey.castShadow=true;warmKey.shadow.mapSize.set(1024,1024);
const roseLight=new THREE.PointLight(0xff7289,22,8);roseLight.position.set(0,2.4,3);scene.add(roseLight);
const goldLight=new THREE.PointLight(0xffd47c,18,10);goldLight.position.set(2,1,2);scene.add(goldLight);
const world=new THREE.Group();scene.add(world);
const std=(color,rough=.48,metal=0,extra={})=>new THREE.MeshPhysicalMaterial({color,roughness:rough,metalness:metal,...extra});
const skin=std(0xd99b78,.58),skinLight=std(0xe5ad8e,.54),suit=std(0x10141d,.32,.12),lapel=std(0x262b39,.28,.18),shirt=std(0xf2eee5,.42),hair=std(0x191519,.38),hairBrown=std(0x33221d,.4);
const gown=std(0x8a4367,.31,.1,{clearcoat:.55,clearcoatRoughness:.22}),gownLight=std(0xc17491,.3,.08,{clearcoat:.65}),goldTrim=std(0xe6bd7a,.24,.62),rosePetal=std(0x9e1234,.3,.03),rosePetalLight=std(0xd2294c,.28),leafMat=std(0x31563b,.52),
  floorMat=std(0x132039,.8),
  particleMat=new THREE.PointsMaterial({color:0xffd993,size:.045,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false});

function mesh(geo,material,parent,position=[0,0,0]){const m=new THREE.Mesh(geo,material);m.position.set(...position);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function capsule(parent,length,radius,material){
  const m=mesh(new THREE.CylinderGeometry(radius*.9,radius,length,14),material,parent,[0,-length/2,0]);
  const a=mesh(new THREE.SphereGeometry(radius,12,10),material,parent,[0,0,0]);a.position.y=-length;
  return m;
}
function tube(points,radius,material,parent){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),32,radius,8,false),material,parent)}

// A softly lit twilight garden with distant tree shapes and warm path lights.
const ground=mesh(new THREE.PlaneGeometry(100,100),floorMat,world,[0,-.08,0]);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
const hillMat=std(0x121a31,.92);
for(let i=0;i<9;i++){
  const x=-8+i*2, h=2.3+Math.sin(i*3.5)*.7;
  const hill=mesh(new THREE.SphereGeometry(1,24,14),hillMat,world,[x,-.15,-7.2]);hill.scale.set(1.6,h,1.25);
}
const moon=mesh(new THREE.SphereGeometry(.68,32,24),std(0xffe7bd,.28,.05,{emissive:0xffd58a,emissiveIntensity:.16}),world,[3.9,4.25,-7]);
const moonAura=new THREE.PointLight(0xffd28c,18,10);moonAura.position.copy(moon.position);world.add(moonAura);
const starPositions=[];for(let i=0;i<520;i++)starPositions.push((Math.random()-.5)*22,Math.random()*9-1,-8-Math.random()*5);
const skyStarsGeo=new THREE.BufferGeometry();skyStarsGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
const skyStars=new THREE.Points(skyStarsGeo,new THREE.PointsMaterial({color:0xffe8c0,size:.025,transparent:true,opacity:.72,depthWrite:false}));scene.add(skyStars);
// Trees, hanging fairy lights and lamps add a recognizable garden setting.
const treeMat=std(0x101a2c,.9),trunkMat=std(0x30252a,.85);
for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=side*(4.1+i*.72),y=.85+((i*7)%3)*.18,z=-2.8-i*.35;
  mesh(new THREE.CylinderGeometry(.075,.13,2.2,8),trunkMat,world,[x,.95,z]);
  for(let j=0;j<3;j++){const crown=mesh(new THREE.SphereGeometry(.72-j*.09,16,12),treeMat,world,[x+(j-1)*.22,1.85+j*.35,z]);crown.scale.set(1,1.2,.75)}
}
const wireMat=new THREE.MeshBasicMaterial({color:0x92784a,transparent:true,opacity:.45});
tube([[-5,3.5,-2.1],[-2.5,3.05,-2],[0,3.35,-2],[2.5,3.02,-2],[5,3.6,-2]],.012,wireMat,world);
for(let i=0;i<19;i++){
  const x=-4.8+i*.53,y=3.22+Math.sin(i/18*Math.PI*2)*.25,z=-1.96;
  const bulb=mesh(new THREE.SphereGeometry(.035,8,8),new THREE.MeshBasicMaterial({color:i%3?0xffd782:0xff9db4}),world,[x,y,z]);
  const glow=new THREE.PointLight(i%3?0xffc96f:0xff86a5,.28,1.1);glow.position.copy(bulb.position);world.add(glow);
}
function gardenFlower(x,z,scale,color){
  const g=new THREE.Group();g.position.set(x,-.02,z);g.scale.setScalar(scale);world.add(g);
  mesh(new THREE.CylinderGeometry(.018,.026,.55,7),leafMat,g,[0,.27,0]);
  const bloomMat=std(color,.42);mesh(new THREE.SphereGeometry(.105,12,10),goldTrim,g,[0,.59,0]);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,p=mesh(new THREE.SphereGeometry(.085,10,8),bloomMat,g,[Math.cos(a)*.09,.59+Math.sin(a)*.06,Math.sin(a)*.09]);p.scale.set(1,.58,.8)}
  for(const side of [-1,1]){const l=mesh(new THREE.SphereGeometry(.12,10,8),leafMat,g,[side*.12,.26,.015]);l.scale.set(1,.34,.52);l.rotation.z=side*-.4}
}
for(let i=0;i<22;i++){const side=i%2?1:-1;gardenFlower(side*(2.15+(i%6)*.57),-1.2-(i%4)*.55,.52+(i%3)*.14,[0xe57a9a,0xf0bd69,0xa884d5][i%3])}
for(let side of [-1,1])for(let i=0;i<4;i++){
  const lamp=new THREE.Group();lamp.position.set(side*(2.9+i*.55),0,-.7-i*.55);world.add(lamp);
  mesh(new THREE.CylinderGeometry(.14,.18,.08,16),goldTrim,lamp,[0,.12,0]);
  mesh(new THREE.CylinderGeometry(.065,.09,.62,12),std(0x292734,.34,.5),lamp,[0,.45,0]);
  mesh(new THREE.SphereGeometry(.12,14,12),new THREE.MeshBasicMaterial({color:0xffd990}),lamp,[0,.8,0]);
  const glow=new THREE.PointLight(0xffc66e,1.7,3.3);glow.position.set(side*(2.9+i*.55),.83,-.7-i*.55);world.add(glow);
}

// Faces, hair, and articulated limbs are built as detailed Three.js meshes.
function addFace(parent,headY,complexion,hairMat,smile=false){
  const head=mesh(new THREE.SphereGeometry(.235,28,24),complexion,parent,[0,headY,0]);head.scale.set(.83,1.12,.9);
  mesh(new THREE.SphereGeometry(.052,14,10),complexion,parent,[-.195,headY-.015,0]);mesh(new THREE.SphereGeometry(.052,14,10),complexion,parent,[.195,headY-.015,0]);
  const cap=mesh(new THREE.SphereGeometry(.236,24,18,0,Math.PI*2,0,Math.PI*.62),hairMat,parent,[0,headY+.065,-.016]);cap.scale.set(.88,1.03,.93);
  // Side locks and a curved fringe frame the face.
  mesh(new THREE.SphereGeometry(.12,14,12),hairMat,parent,[-.16,headY+.02,.085]).scale.set(.65,1.2,.8);
  mesh(new THREE.SphereGeometry(.12,14,12),hairMat,parent,[.16,headY+.02,.085]).scale.set(.65,1.2,.8);
  const eyeWhite=std(0xfff5e8,.3),eyeDark=std(0x261a20,.26),
    eyeY=headY+.015;
  for(const side of [-1,1]){
    mesh(new THREE.SphereGeometry(.043,12,10),eyeWhite,parent,[side*.078,eyeY,.196]);
    mesh(new THREE.SphereGeometry(.023,10,8),eyeDark,parent,[side*.078,eyeY,.23]);
    tube([[side*.125,eyeY+.062,.196],[side*.08,eyeY+.078,.215],[side*.035,eyeY+.06,.196]],.012,hairMat,parent);
  }
  mesh(new THREE.SphereGeometry(.03,10,8),complexion,parent,[0,headY-.05,.205]).scale.set(.72,1,.75);
  const mouthMat=std(0x8c3c46,.5);
  if(smile)tube([[-.075,headY-.105,.2],[-.035,headY-.13,.213],[0,headY-.138,.218],[.04,headY-.13,.213],[.075,headY-.105,.2]],.012,mouthMat,parent);
  else tube([[-.055,headY-.12,.2],[0,headY-.125,.211],[.055,headY-.12,.2]],.009,mouthMat,parent);
  return head;
}
function makeArm(parent,side,material,complexion){
  const shoulder=new THREE.Group();shoulder.position.set(side*.31,1.99,0);parent.add(shoulder);
  mesh(new THREE.SphereGeometry(.145,14,12),material,shoulder,[0,-.04,0]);
  capsule(shoulder,.52,.105,material);
  const elbow=new THREE.Group();elbow.position.y=-.52;shoulder.add(elbow);
  mesh(new THREE.SphereGeometry(.09,12,10),material,elbow,[0,0,0]);capsule(elbow,.49,.078,material);
  const hand=mesh(new THREE.SphereGeometry(.105,14,12),complexion,elbow,[0,-.54,.015]);hand.scale.set(.83,1,.7);
  return {shoulder,elbow,hand};
}
function makeLeg(parent,side){
  const hip=new THREE.Group();hip.position.set(side*.12,.98,0);parent.add(hip);
  mesh(new THREE.SphereGeometry(.15,14,12),suit,hip,[0,-.04,0]);capsule(hip,.52,.105,suit);
  const knee=new THREE.Group();knee.position.y=-.52;hip.add(knee);mesh(new THREE.SphereGeometry(.085,12,10),suit,knee,[0,0,0]);capsule(knee,.43,.075,suit);
  mesh(new THREE.SphereGeometry(.115,14,10),suit,knee,[0,-.47,.085]).scale.set(1.25,.46,1.7);
  return {hip,knee};
}
function makeBoy(){
  const g=new THREE.Group();world.add(g);
  mesh(new THREE.CylinderGeometry(.28,.2,.68,20),suit,g,[0,1.57,0]);
  mesh(new THREE.BoxGeometry(.42,.34,.34),suit,g,[0,1.15,0]);
  mesh(new THREE.BoxGeometry(.4,.66,.075),shirt,g,[0,1.59,.15]);
  const lapelGeo=new THREE.BufferGeometry();lapelGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.19,1.92,.2,-.02,1.65,.205,-.18,1.38,.2,.19,1.92,.2,.02,1.65,.205,.18,1.38,.2],3));lapelGeo.setIndex([0,1,2,3,5,4]);lapelGeo.computeVertexNormals();g.add(mesh(lapelGeo,lapel,g));
  mesh(new THREE.SphereGeometry(.08,14,12),goldTrim,g,[0,1.76,.22]);mesh(new THREE.SphereGeometry(.075,14,12),goldTrim,g,[0,1.55,.22]);
  mesh(new THREE.CylinderGeometry(.085,.09,.2,12),skin,g,[0,2.03,0]);
  addFace(g,2.39,skin,hairMat,false);
  const legs=[makeLeg(g,-1),makeLeg(g,1)];
  const arms=[makeArm(g,-1,suit,skin),makeArm(g,1,suit,skin)];
  return {group:g,legs,arms,hand:arms[1].hand};
}
function makeDressSkirt(parent){
  const verts=[],colors=[],idx=[],rows=38,cols=64;
  const cBottom=new THREE.Color(0x6c315e),cTop=new THREE.Color(0xc77d91),cGold=new THREE.Color(0xe5bb80);
  for(let i=0;i<=rows;i++){
    const t=i/rows,y=.05+t*1.37,r=.28+.79*Math.pow(1-t,1.3);
    for(let j=0;j<=cols;j++){
      const a=j/cols*Math.PI*2,fold=Math.cos(a*18)*.025;
      const rr=r+fold*(.25+.75*(1-t));
      verts.push(Math.cos(a)*rr,y,Math.sin(a)*rr);
      const col=cBottom.clone().lerp(cTop,t*.7).lerp(cGold,Math.max(0,Math.cos(a*18))*.1);colors.push(col.r,col.g,col.b);
    }
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
  const material=std(0xffffff,.3,.05,{vertexColors:true,side:THREE.DoubleSide,clearcoat:.8,clearcoatRoughness:.2});
  mesh(geo,material,parent);
  // Fine embroidered gold lines follow the gown's pleats.
  for(let k=0;k<12;k++){
    const a=k/12*Math.PI*2,points=[];
    for(let n=0;n<=18;n++){const t=n/18,r=.28+.79*Math.pow(1-t,1.3)+.014;points.push([Math.cos(a)*r,t*1.37+.05,Math.sin(a)*r])}
    tube(points,.006,goldTrim,parent);
  }
}
function makeGirl(){
  const g=new THREE.Group();world.add(g);
  const skirt=new THREE.Group();g.add(skirt);makeDressSkirt(skirt);
  mesh(new THREE.CylinderGeometry(.21,.3,.58,22),gown,g,[0,1.63,0]);
  mesh(new THREE.SphereGeometry(.3,20,14),gown,g,[0,1.95,0]).scale.set(1.22,.63,.7);
  const neckline=mesh(new THREE.TorusGeometry(.19,.025,8,32),goldTrim,g,[0,1.93,0]);neckline.rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.075,.08,.2,12),skinLight,g,[0,2.08,0]);
  addFace(g,2.42,skinLight,hairBrown,true);
  // Hair falling behind her shoulders.
  const hairBack=mesh(new THREE.SphereGeometry(.24,20,18),hairBrown,g,[0,2.29,-.075]);hairBack.scale.set(1.06,1.35,.78);
  for(const side of [-1,1]){
    const lock=mesh(new THREE.SphereGeometry(.105,16,14),hairBrown,g,[side*.205,1.95,-.01]);lock.scale.set(.9,1.7,.85);
    const arm=makeArm(g,side,gown,skinLight);
    arm.shoulder.rotation.z=side===-1?-.03:.04;
    if(side===-1)g.userData.receiveArm=arm;
  }
  return {group:g,skirt};
}
const boy=makeBoy(),girl=makeGirl();
const mobile=innerWidth<700,startBoyX=mobile?-2.2:-3.35,endBoyX=mobile?-.48:-.78;
camera.fov=mobile?43:36;camera.updateProjectionMatrix();
boy.group.position.set(startBoyX,0,.25);girl.group.position.set(mobile ? .75 : 1.15,0,0);girl.group.rotation.y=-.08;

// Hand-tied bouquet: velvet roses, folded paper, foliage and satin ribbon.
function makeBouquet(){
  const b=new THREE.Group();
  const wrap=mesh(new THREE.CylinderGeometry(.33,.075,.67,24,1,true),std(0xf0d9bd,.47,.05),b,[0,.29,0]);wrap.rotation.z=-.08;
  const paperEdge=mesh(new THREE.TorusGeometry(.3,.018,8,32),goldTrim,b,[0,.62,0]);paperEdge.rotation.x=Math.PI/2;
  for(let i=0;i<9;i++){
    const a=i/9*Math.PI*2,r=.13+Math.random()*.12,baseY=-.12+Math.random()*.15;
    tube([[Math.cos(a)*r*.35,baseY,Math.sin(a)*r*.35],[Math.cos(a)*r,baseY+.45,Math.sin(a)*r]],.012,leafMat,b);
    const leaf=mesh(new THREE.SphereGeometry(.11,12,9),leafMat,b,[Math.cos(a)*r*.7,.22+Math.random()*.2,Math.sin(a)*r*.7]);leaf.scale.set(1.6,.35,.62);leaf.rotation.y=a;
    const head=new THREE.Group();head.position.set(Math.cos(a)*r,.64+Math.random()*.16,Math.sin(a)*r);b.add(head);
    mesh(new THREE.SphereGeometry(.125,16,14),rosePetal,head);
    for(let p=0;p<7;p++){
      const pa=p/7*Math.PI*2,petal=mesh(new THREE.SphereGeometry(.072,12,10),p%2?rosePetal:rosePetalLight,head,[Math.cos(pa)*.075,Math.sin(pa)*.045,.065]);petal.scale.set(1,.72,.55);petal.rotation.z=pa;
    }
    mesh(new THREE.SphereGeometry(.044,12,10),rosePetalLight,head,[0,0,.095]);
  }
  const ribbon=mesh(new THREE.TorusGeometry(.14,.026,8,28),goldTrim,b,[0,.05,.18]);ribbon.rotation.x=Math.PI/2;
  for(let i=-1;i<=1;i++)mesh(new THREE.SphereGeometry(.065,8,8),goldTrim,b,[i*.075,-.12,.14]);
  return b;
}
const bouquet=makeBouquet();world.add(bouquet);

// A continuous night of fireworks rendered as lightweight, glowing point clouds.
const fireworks=[];
const fireColors=[0xffd56b,0xff4779,0x65caff,0xd38bff,0xfff0bc,0x70f0ca];
class Shell{
  constructor(){this.x=(Math.random()-.5)*8;this.y=-.5;this.z=-4-Math.random()*2;this.tx=(Math.random()-.5)*7;this.ty=2.7+Math.random()*2.5;this.vy=.085+Math.random()*.025;this.vx=(this.tx-this.x)/52;this.color=fireColors[Math.floor(Math.random()*fireColors.length)];this.dead=false;this.mesh=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),new THREE.MeshBasicMaterial({color:this.color}));scene.add(this.mesh)}
  update(){this.x+=this.vx;this.y+=this.vy;this.vy-=.0018;this.mesh.position.set(this.x,this.y,this.z);if(this.y>=this.ty||this.vy<.01){this.dead=true;explode(this.x,this.y,this.z,this.color)}}
}
function explode(x,y,z,color){
  const count=125,pos=new Float32Array(count*3),vel=[];
  for(let i=0;i<count;i++){pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;const a=Math.random()*Math.PI*2,e=Math.acos(2*Math.random()-1),s=.025+Math.random()*.055;vel.push(Math.sin(e)*Math.cos(a)*s,Math.cos(e)*s,Math.sin(e)*Math.sin(a)*s)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const mat=new THREE.PointsMaterial({color,size:.055,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false});
  const pts=new THREE.Points(geo,mat);scene.add(pts);fireworks.push({pts,vel,age:0,life:75});
}
let nextShell=performance.now()+350;
const goldDust=[],dustVel=[];
for(let i=0;i<320;i++){goldDust.push((Math.random()-.5)*11,Math.random()*5-1.2,(Math.random()-.5)*5);dustVel.push((Math.random()-.5)*.002,Math.random()*.004+.001,(Math.random()-.5)*.001)}
const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.Float32BufferAttribute(goldDust,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xffd996,size:.033,transparent:true,opacity:.68,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(dust);

// The couple's graceful walk, bouquet hand-off, and shared romantic pause.
const dialogue=document.querySelector('#dialogue'),finalNote=document.querySelector('#finalNote');
const clock=new THREE.Clock();let previous=performance.now(),elapsed=0,walkingPhase=0;
function smooth(a,b,t){const x=THREE.MathUtils.clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/16.67,2);previous=now;elapsed=clock.getElapsedTime();
  const approach=smooth(.3,4.15,elapsed);
  boy.group.position.x=THREE.MathUtils.lerp(startBoyX,endBoyX,approach);
  boy.group.rotation.y=THREE.MathUtils.lerp(.13,-.04,approach);
  const walking=(1-smooth(3.45,4.2,elapsed));walkingPhase+=dt*.13;
  boy.legs.forEach((leg,i)=>{leg.hip.rotation.z=Math.sin(walkingPhase+i*Math.PI)*.38*walking;leg.knee.rotation.z=Math.max(0,Math.sin(walkingPhase+i*Math.PI))*.36*walking});
  const offer=smooth(2.5,4.2,elapsed);
  boy.arms[1].shoulder.rotation.z=.12+offer*.98;boy.arms[1].elbow.rotation.z=-.16*offer;
  boy.arms[0].shoulder.rotation.z=-.1-Math.sin(walkingPhase)*.08*walking;
  const receive=smooth(3.25,4.45,elapsed);girl.group.userData.receiveArm.shoulder.rotation.z=-.05-.8*receive;
  boy.group.updateMatrixWorld(true);girl.group.updateMatrixWorld(true);
  const giver=new THREE.Vector3(),receiver=new THREE.Vector3();boy.hand.getWorldPosition(giver);girl.group.userData.receiveArm.hand.getWorldPosition(receiver);
  if(elapsed<3.65){bouquet.position.copy(giver);bouquet.rotation.z=-.08+offer*.08}
  else{const transfer=smooth(3.65,5.2,elapsed);bouquet.position.copy(giver).lerp(receiver,transfer);bouquet.rotation.z=THREE.MathUtils.lerp(.02,-.28,transfer)}
  const shared=smooth(5.3,7,elapsed);girl.group.rotation.y=-.08-shared*.13;boy.group.rotation.y=-.04+shared*.11;
  boy.group.position.y=Math.abs(Math.sin(walkingPhase*2))*.045*walking;
  girl.skirt.rotation.z=Math.sin(elapsed*1.2)*.018;
  if(elapsed>5.45)dialogue.classList.add('show');
  if(elapsed>8.6)finalNote.classList.add('show');
  const zoom=smooth(1,9,elapsed);camera.position.z=THREE.MathUtils.lerp(13.2,10.8,zoom);camera.position.y=1.42+Math.sin(elapsed*.35)*.045;camera.lookAt(0,.68,0);
  warmKey.intensity=63+Math.sin(elapsed*1.8)*4;roseLight.intensity=19+Math.sin(elapsed*1.4)*3;
  const dustArray=dustGeo.attributes.position.array;
  for(let i=0;i<dustVel.length/3;i++){const k=i*3;dustArray[k]+=dustVel[k]*dt;dustArray[k+1]+=dustVel[k+1]*dt;if(dustArray[k+1]>4.7){dustArray[k+1]=-1.7;dustArray[k]=(Math.random()-.5)*11}}
  dustGeo.attributes.position.needsUpdate=true;
  for(let i=fireworks.length-1;i>=0;i--){const f=fireworks[i];
    if(f instanceof Shell){f.update();if(f.dead){scene.remove(f.mesh);f.mesh.geometry.dispose();f.mesh.material.dispose();fireworks.splice(i,1)}continue}
    f.age+=dt;const p=f.pts.geometry.attributes.position.array;
    for(let j=0;j<f.vel.length/3;j++){const k=j*3;p[k]+=f.vel[k]*dt;p[k+1]+=f.vel[k+1]*dt-.0013*dt*dt;p[k+2]+=f.vel[k+2]*dt;f.vel[k+1]-=.0013*dt}
    f.pts.geometry.attributes.position.needsUpdate=true;f.pts.material.opacity=Math.max(0,1-f.age/f.life);
    if(f.age>f.life){scene.remove(f.pts);f.pts.geometry.dispose();f.pts.material.dispose();fireworks.splice(i,1)}
  }
  if(now>nextShell){const s=new Shell();fireworks.push(s);s.update();nextShell=now+650+Math.random()*750}
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<700?43:36;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,2))});
