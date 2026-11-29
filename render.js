// Hiệu ứng, camera, vẽ từng khung hình, bản đồ nhỏ
const carMap=new Map(),pedMap=new Map(),keeperAt={x:SHOP.x+3,y:SHOP.y+30};
let hero,keeper,camView=0;
function sync(map,list,make){
 for(const o of list){if(!map.has(o)){const m=make(o);scene.add(m);map.set(o,m)}
  const m=map.get(o);m.position.set(o.x,0,o.y);m.rotation.y=-o.a}
 if(map.size>list.length){const keep=new Set(list);for(const[o,m]of map)if(!keep.has(o)){scene.remove(m);if(m.userData.paint)m.userData.paint.dispose();if(m.userData.skeleton)m.userData.skeleton.dispose();if(m.userData.rider)m.userData.rider.userData.skeleton.dispose();map.delete(o)}}
}
const ring=new THREE.Mesh(new THREE.CylinderGeometry(18,18,5,28,1,true),new THREE.MeshBasicMaterial({color:'#22c55e',transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}));ring.position.set(SHOP.x,3,SHOP.y);scene.add(ring);
const tracers=Array.from({length:12},()=>{const m=part(scene,1,.5,.5,0,-50,0,new THREE.MeshBasicMaterial({color:'#fde68a'}));m.visible=false;return{m,life:0}});
let tracer=0;
function drawShots(dt){
 for(const[x1,y1,x2,y2]of shots){const t=tracers[tracer++%12];t.life=.09;t.m.visible=true;t.m.position.set((x1+x2)/2,20,(y1+y2)/2);t.m.scale.x=Math.hypot(x2-x1,y2-y1);t.m.rotation.y=-Math.atan2(y2-y1,x2-x1)}
 shots=[];for(const t of tracers){t.life-=dt;if(t.life<=0)t.m.visible=false}
}
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(34,34,260,24,1,true),new THREE.MeshBasicMaterial({color:'#ffb627',transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));
scene.add(beacon);
const clouds=Array.from({length:22},()=>{const c=new THREE.Group();for(let i=0;i<4;i++)orb(c,rnd(35,60),rnd(14,24),rnd(30,50),i*45-70,rnd(-6,6),rnd(-15,15),'#ffe4d6');c.position.set(rnd(0,W),rnd(320,460),rnd(0,W));scene.add(c);return c});
const birds=Array.from({length:9},(_,i)=>{const b=new THREE.Group(),w=[-1,1].map(z=>{const j=joint(b,0,0,0);part(j,4,.8,11,0,0,z*5.5,'#2b2d42');return j});scene.add(b);return{b,w,i}});
const bits=Array.from({length:160},()=>{const m=part(scene,1,1,1,0,-50,0,'#d6cfc2');m.visible=false;return{m,life:0,vx:0,vy:0,vz:0,g:0,size:1}});
let bit=0,lastStep=0,dustT=0;
function spawn(x,y,z,color,size,life,vx,vy,vz,g){
 const q=bits[bit++%bits.length];q.m.visible=true;q.m.material=mat(color);q.m.position.set(x,y,z);Object.assign(q,{size,life,max:life,vx,vy,vz,g});
}
function effects(now,dt){
 for(const c of clouds){c.position.x+=dt*9;if(c.position.x>W+300)c.position.x=-300}
 for(const{b,w,i}of birds){const a=now/5000+i*.7,r=190+i*14;
  b.position.set(P.x+Math.cos(a)*r,205+Math.sin(a*3+i)*18,P.y+Math.sin(a)*r);b.rotation.y=-a-Math.PI/2;
  w[0].rotation.x=Math.sin(now/110+i)*.7;w[1].rotation.x=-w[0].rotation.x}
 const u=hero.userData,step=Math.floor(u.phase/Math.PI);
 if(!P.car&&u.amp>.5&&step!==lastStep){lastStep=step;beep(90+rnd(0,30),.05,'triangle',.05)}
 dustT-=dt;
 const fast=P.car?Math.abs(P.car.v)>200:u.run>.5;
 if(fast&&dustT<0&&dt>0){dustT=.05;const bk=P.car?24:5;spawn(P.x-Math.cos(P.a)*bk+rnd(-5,5),3,P.y-Math.sin(P.a)*bk+rnd(-5,5),'#d6cfc2',P.car?5:3,.5,rnd(-8,8),12,rnd(-8,8),0)}
 if(party){party=0;for(let i=0;i<110;i++)spawn(P.x,25,P.y,pick(['#ff4d6d','#ffb627','#2ec4b6','#9b5de5']),3,rnd(1,1.8),rnd(-60,60),rnd(50,130),rnd(-60,60),150)}
 for(const q of bits){if(q.life<=0)continue;q.life-=dt;q.vy-=q.g*dt;q.m.position.x+=q.vx*dt;q.m.position.y=Math.max(2,q.m.position.y+q.vy*dt);q.m.position.z+=q.vz*dt;
  q.m.rotation.x+=dt*6;q.m.scale.setScalar(Math.max(.01,q.size*q.life/q.max));q.m.visible=q.life>0}
}
let camA=0,sw=0,sh=0,prev=0,sharp=2,slow=16,tuned=0;
function draw(now){
 let u0;
 // máy yếu thì tự giảm độ nét để đỡ giật
 if(running&&prev){slow+=(Math.min(100,now-prev)-slow)*.03;if(slow>30&&sharp>1&&now-tuned>3000){sharp=Math.max(1,Math.min(sharp,devicePixelRatio||1)-.25);tuned=now;sw=0}}
 const d=Math.min(sharp,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;
 if(sw!==w||sh!==h){sw=w;sh=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.setPixelRatio(d);gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 sync(carMap,cars,carMesh);sync(pedMap,peds,p=>personMesh(p.c,false,p.cop));
 for(const[c,m]of carMap){m.userData.paint.color.set(c.color);const l=m.userData.lights;if(l){const f=(now/200|0)%2;l[0].visible=!wanted||!!f;l[1].visible=!wanted||!f}}
 const step=running?Math.min(.05,(now-prev)/1000):0;prev=now;
 daylight(step);
 for(const[c,m]of carMap){m.visible=Math.abs(c.x-P.x)+Math.abs(c.y-P.y)<1100;m.userData.beam.visible=night>.4&&c.hp>0;for(const w of m.userData.wheels)w.rotation.z-=c.v*step/5.4;if(m.userData.rider)m.userData.rider.visible=!!c.ai&&c!==P.car;if(m.userData.rider)detail(m.userData.rider,dist(c,P)<(slow>30?75:140))}
 for(const m of buildings)m.visible=Math.abs(m.position.x-P.x)+Math.abs(m.position.z-P.y)<2200;
 for(const[p,m]of pedMap){
  m.visible=Math.abs(p.x-P.x)+Math.abs(p.y-P.y)<520;if(!m.visible){m.userData.x=null;continue}
  detail(m,dist(p,P)<(slow>30?75:140));
  if(running)animate(m,p,now,step);
  if(u0=m.userData.guns.pistol)u0.visible=!!p.aim&&!p.down;
  const down=p.down>0,u=m.userData;m.rotation.order='YXZ';m.rotation.z=down?Math.PI/2:0;m.position.y=down?3:0;u.shadow.visible=!down;
  if(down){u.body.position.y=0;u.torso.rotation.set(0,0,0);u.head.rotation.set(0,.6,0);u.eyes.forEach(e=>e.scale.y=.12);
   u.arms.forEach((a,i)=>{a.top.rotation.set(i?-1.3:1.3,0,.4);a.bend.rotation.z=.6});
   u.legs.forEach((l,i)=>{l.top.rotation.z=i?.5:-.2;l.bend.rotation.z=-.6})}
 }
 const riding=P.car&&P.car.type==='bike';hero.visible=!P.car||riding;hero.position.set(P.x,0,P.y);hero.rotation.y=-P.a;
 P.armed=P.car?null:gun;if(running)animate(hero,P,now,step);if(riding)seat(hero);else hero.userData.shadow.visible=true;
 for(const k in hero.userData.guns)hero.userData.guns[k].visible=P.armed===k;
 drawShots(step);
 keeper.visible=dist(keeperAt,P)<520;detail(keeper,dist(keeperAt,P)<140);if(running&&keeper.visible)animate(keeper,keeperAt,now,step);
 effects(now,step);hint();beacon.rotation.y=now/900;beacon.scale.x=beacon.scale.z=1+Math.sin(now/220)*.1;
 beacon.position.set(job.x,130,job.y);beacon.material.color.set(job.carry?'#ff4d6d':'#ffb627');
 // camera bám sau, tự kéo gần khi vướng nhà
 const front=camView===2&&!P.car,aim=P.a+(front?Math.PI:0);
 camA+=Math.atan2(Math.sin(aim-camA),Math.cos(aim-camA))*.1;
 const far=front?44:P.car?(camView?95:135):(camView?42:70);let back=0;
 while(back<far&&!hitWall(P.x-Math.cos(camA)*(back+4),P.y-Math.sin(camA)*(back+4),4))back+=4;
 const high=front?30:P.car?(camView?46:62):(camView?37:44),ahead=front?0:camView?22:48,look=front?23:P.car?14:camView?24:20;
 cam.position.set(P.x-Math.cos(camA)*back,high+(far-back)*.5,P.y-Math.sin(camA)*back);
 cam.lookAt(P.x+Math.cos(camA)*ahead,look,P.y+Math.sin(camA)*ahead);
 gl.render(scene,cam);
 g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
 // mũi tên chỉ đường
 const a=Math.atan2(job.y-P.y,job.x-P.x)-camA-Math.PI/2;
 if(dist(job,P)>150){g.save();g.translate(w/2,h*.2);g.rotate(a);g.fillStyle=job.carry?'#ff4d6d':'#ffb627';g.strokeStyle='#12202b';g.lineWidth=3;g.beginPath();g.moveTo(24,0);g.lineTo(-14,-17);g.lineTo(-6,0);g.lineTo(-14,17);g.closePath();g.stroke();g.fill();g.restore()}
 // bản đồ nhỏ
 const m=Math.min(130,w*.28),k=m/W,mx=w-m-10,my=62;
 box(mx,my,m,m,'#12202bdd');
 for(let i=0;i<=N;i++){const l=(i*B+R/2)*k;box(mx,my+l-1,m,2,'#667');box(mx+l-1,my,2,m,'#667')}
 for(const c of cars)if(c.police)dot(mx+c.x*k,my+c.y*k,3,'#4895ef');
 for(const p of peds)if(p.cop&&p.chase)dot(mx+p.x*k,my+p.y*k,2,'#93c5fd');
 dot(mx+SHOP.x*k,my+SHOP.y*k,4,'#22c55e');
 dot(mx+job.x*k,my+job.y*k,4,job.carry?'#ff4d6d':'#ffb627');dot(mx+P.x*k,my+P.y*k,3.5,'#fff');
 $('stat').innerHTML=`<b>$${money}</b><br>Máu ${Math.max(0,Math.ceil(P.hp))}${armor>0?' · Giáp '+Math.ceil(armor):''}${gun?' · '+GUNS[gun].name:''}${P.car?' · Xe '+Math.ceil(Math.max(0,P.car.hp))+'<br>'+Math.round(Math.abs(P.car.v)/3)+' km/h':''}<br><span style="color:var(--sun)">${'★'.repeat(wanted)}${'☆'.repeat(5-wanted)}</span>`;
 $('job').textContent=job.carry?`Giao hàng đến cột sáng đỏ: ${Math.ceil(job.time)} giây`:'Lấy hàng tại cột sáng vàng';
}
