// Danh sách trang phục và hoạt ảnh nhân vật
const ball=new THREE.SphereGeometry(1,12,10),disc=new THREE.CircleGeometry(6,20),shade=new THREE.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.28,depthWrite:false});
function orb(parent,rx,ry,rz,x,y,z,c){const m=new THREE.Mesh(ball,mat(c));m.scale.set(rx,ry,rz);m.position.set(x,y,z);parent.add(m);return m}
function joint(parent,x,y,z){const j=new THREE.Group();j.position.set(x,y,z);parent.add(j);return j}
// ===== Người liền khối: ghép dữ liệu HB vào three.js =====
const SKINS=['#eec19d','#e2ac83','#d09a70','#b98258','#96623f'];
const man=o=>Object.assign({shape:'man',style:'casual',sleeve:'long',pants:'#2d333f',skin:SKINS[1],hair:'#1c120d',hairStyle:'short',shoe:'shoe',shoeColor:'#231a17'},o);
const woman=o=>man(Object.assign({shape:'woman',hairStyle:'long',lip:'#b0505a'},o));
const CIVS=[
 man({style:'suit',top:'#3b4453',inner:'#f1f3f6',tie:'#8b1e2d',hairStyle:'side',skin:SKINS[2]}),
 man({top:'#2f6f8f',pants:'#34507a',sleeve:'short',skin:SKINS[3],hair:'#120c09',shoe:'sneaker',shoeColor:'#31343b',stubble:true}),
 man({style:'jacket',top:'#5a4030',inner:'#e8e2d6',pants:'#26334d',skin:SKINS[0],hair:'#4a2f1b',hairStyle:'side',shoe:'boot',shoeColor:'#3b2417'}),
 man({style:'shirt',top:'#a9c4e8',pants:'#8a7a62',hair:'#2b1b12'}),
 man({top:'#a8323a',pants:'#3a3a42',sleeve:'short',skin:SKINS[4],hair:'#0f0a08',hairStyle:'buzz',shoe:'sneaker',shoeColor:'#e5e7eb'}),
 man({style:'jacket',top:'#4b5a35',inner:'#d6d3cb',pants:'#34507a',skin:SKINS[2],hair:'#15100d',stubble:true,shoe:'sneaker',shoeColor:'#4b4f58'}),
 woman({style:'shirt',vneck:true,top:'#e9e4da',pants:'#33527a',skin:SKINS[0],hair:'#3a2316',shoe:'boot',shoeColor:'#4a2c1d'}),
 woman({top:'#e0a526',pants:'#2b4570',sleeve:'short',skin:SKINS[2],hair:'#15100d',hairStyle:'pony',shoe:'sneaker',shoeColor:'#f1f5f9'}),
 woman({style:'jacket',top:'#22222a',inner:'#d9677f',pants:'#3a3f4b',hair:'#7d4a24',shoe:'heel',shoeColor:'#17171a'}),
 woman({shape:'skirt',vneck:true,top:'#2c6e63',skirt:'#6f2233',sleeve:'short',hair:'#17100c',hairStyle:'bun',shoe:'heel',shoeColor:'#17171a'}),
 woman({shape:'skirt',style:'shirt',top:'#f4f1ea',skirt:'#23262e',tights:'#4a3a36',skin:SKINS[3],hair:'#100b08',shoe:'heel',shoeColor:'#111114'}),
 woman({shape:'skirt',vneck:true,top:'#b8323f',skirt:'#b8323f',sleeve:'short',skin:SKINS[0],hair:'#5a3016',hairStyle:'pony',shoe:'heel',shoeColor:'#7f1d2d'})
];
const uniform={style:'cop',top:'#27479a',pants:'#151f3d',tie:'#0d1226',hat:'police',shoe:'boot',shoeColor:'#101012'};
const COPS=[man({...uniform,hairStyle:'buzz',skin:SKINS[2]}),woman({...uniform,hairStyle:'pony',hair:'#1c120d'})];
const HERO=man({style:'jacket',top:'#d97706',inner:'#f8fafc',pants:'#26334d',hair:'#1c1410',hat:'cap',stubble:true,shoe:'sneaker',shoeColor:'#f1f5f9',stripe:'#f8fafc'});
const KEEPER=man({style:'shirt',top:'#166534',pants:'#33302a',skin:SKINS[2],hair:'#2a1c12',hairStyle:'buzz',stubble:true});
const RIDERS=[1,4,7].map(i=>({...CIVS[i],hat:'helmet',hairStyle:'short'}));
const skinMat=new THREE.MeshPhongMaterial({vertexColors:true,skinning:true,shininess:7,specular:'#1c1a18'});
const partMat=new THREE.MeshPhongMaterial({vertexColors:true,shininess:7,specular:'#1c1a18'});
const eyeMat=new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:'#666666'});
const geoCache=new Map();
function toGeo(d){
 let geo=geoCache.get(d);if(geo)return geo;
 geo=new THREE.BufferGeometry();
 for(const n of['position','normal','color'])geo.setAttribute(n,new THREE.Float32BufferAttribute(d[n],3));
 if(d.skinIndex){geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(d.skinIndex,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(d.skinWeight,4))}
 geo.setIndex(d.index);
 if(d.skinIndex){geo.computeBoundingSphere();if(geo.boundingSphere)geo.boundingSphere.radius*=1.4} // chừa chỗ cho tay chân khi cử động
 geoCache.set(d,geo);return geo;
}
function gunMesh(parent,len,y){const j=joint(parent,.2,y,.45);part(j,1.3,len,1.1,.5,-len/2,0,'#1f2430');part(j,2.6,1.2,.9,-.9,-.9,0,'#111318');part(j,.5,len*.5,.7,1.4,-len*.7,0,'#4b5563');return j}
function personMesh(c,isHero,isCop,spec){
 spec=spec||(isHero?HERO:isCop?pick(COPS):pick(CIVS));
 const hi=HB.assemble(spec,false),lo=isHero?null:HB.assemble(spec,true);
 const m=new THREE.Group(),bones=hi.rig.map(()=>new THREE.Bone());
 hi.rig.forEach(([p,at],i)=>{const q=p<0?[0,0,0]:hi.rig[p][1];bones[i].position.set(at[0]-q[0],at[1]-q[1],at[2]-q[2]);(p<0?m:bones[p]).add(bones[i])});
 const shadow=new THREE.Mesh(disc,shade);shadow.rotation.x=-Math.PI/2;shadow.position.y=2;m.add(shadow);
 m.updateMatrixWorld(true);
 const skeleton=new THREE.Skeleton(bones);
 const sets=[hi,lo].map(a=>a?a.parts.map(q=>{
  let o;
  if(q.bone<0){o=new THREE.SkinnedMesh(toGeo(q.data),skinMat);m.add(o);o.updateMatrixWorld(true);o.bind(skeleton)}
  else{o=new THREE.Mesh(toGeo(q.data),partMat);o.position.set(q.at[0],q.at[1],q.at[2]);bones[q.bone].add(o)}
  return o;
 }):[]);
 sets[1].forEach(o=>o.visible=false);
 const eyes=hi.eyes.map(at=>{const e=joint(bones[2],at[0],at[1],at[2]);e.add(new THREE.Mesh(toGeo(hi.eye),eyeMat));sets[0].push(e);return e});
 const k=hi.woman?.94:1,mouth=joint(bones[2],.12+1.9*k,2.25-1.01*k,0);part(mouth,.14,.13,.55,0,0,0,'#2a0f0d');sets[0].push(mouth);
 const guns={};
 if(isCop)guns.pistol=gunMesh(bones[10],4,-5.7);
 if(isHero)for(const n in GUNS)guns[n]=gunMesh(bones[10],GUNS[n].len,-5.7);
 for(const n in guns)guns[n].visible=false;
 const pair=(a,b)=>({top:bones[a],bend:bones[b]});
 m.userData={body:bones[0],torso:bones[1],head:bones[2],legs:[pair(3,4),pair(5,6)],arms:[pair(7,8),pair(9,10)],feet:[bones[11],bones[12]],
  eyes,mouth,shadow,guns,skeleton,sets,near:true,x:null,z:0,phase:rnd(0,6),amp:0,run:0,seed:rnd(0,100)};
 return m;
}
// đứng gần thì dùng lưới chi tiết, ở xa dùng lưới nhẹ
function detail(m,near){const u=m.userData;if(u.near===near||!u.sets[1].length)return;u.near=near;u.sets[0].forEach(o=>o.visible=near);u.sets[1].forEach(o=>o.visible=!near)}
const mix=(a,b,t)=>a+(b-a)*t;
function animate(m,o,now,dt){
 const u=m.userData,moved=u.x===null?0:Math.hypot(o.x-u.x,o.y-u.z);u.x=o.x;u.z=o.y;
 const speed=dt>0?Math.min(260,moved/dt):0,k=Math.min(1,dt*10);
 u.amp=mix(u.amp,speed>5?1:0,k);
 u.run=mix(u.run,Math.max(0,Math.min(1,(speed-60)/90)),k);
 if(moved<30)u.phase+=moved*mix(.2,.12,u.run);
 const t=now/1000+(o.dance?0:u.seed),A=u.amp,run=u.run,s=Math.sin(u.phase),air=o.jump>0?Math.sin((1-o.jump/.6)*Math.PI):0;
 const idle=t%11;u.rest=A<.1&&idle<1.6?Math.sin(idle/1.6*Math.PI):0;
 const breathe=Math.sin(t*2.4)*(1-A),waving=o.wave>0&&A<.3,scared=o.scare>0;
 u.legs.forEach((l,i)=>{
  const side=i?-1:1,swing=s*side;
  l.top.rotation.set(0,0,swing*mix(.5,.95,run)*A+air*(i?.9:.5));
  l.bend.rotation.z=-Math.max(0,Math.cos(u.phase)*side)*mix(.9,1.7,run)*A-air*1.3;
 });
 u.arms.forEach((a,i)=>{
  const side=i?1:-1,z=i?1:-1;
  let sh=s*side*mix(.4,1.05,run)*A+breathe*.04,el=.15+run*1.3*A,out=-z*(-.02+breathe*.025);
  if(air){sh=mix(sh,2.4,air);el=mix(el,.4,air)}
  if(scared){sh=2.7+Math.sin(t*18+i*3)*.35;el=.5;out=-z*.35}
  if(waving&&i){sh=.2;out=-2.5+Math.sin(t*11)*.35;el=.3}
  if(o.dance){const b=Math.sin(t*8+(i?Math.PI:0));sh=1.5+b*1.1;el=1+b*.6;out=-z*(.7+Math.sin(t*4)*.3)}
  else if(u.rest>0&&!scared&&!waving){sh=3*u.rest;el=.3;out=-z*.4*u.rest} // vươn vai
  if(o.aim||(o.armed&&!scared&&!o.dance)){const up=o.aim||o.shooting>0;
   if(i||o.aim||o.armed==='shotgun'||o.armed==='smg'){sh=up?1.52:i?.55:.45;el=up?.04:.75;out=up||!i?(i?.18:-.45):-.12}}
  a.top.rotation.set(out,0,sh);a.bend.rotation.z=el;
 });
 u.body.position.x=0;
 u.body.position.y=Math.abs(Math.cos(u.phase))*A*mix(.7,2,run)+air*18;
 u.torso.rotation.set(0,s*.14*A,-(run*.32*A)-A*.04);
 u.torso.scale.y=1+breathe*.018;
 m.rotation.x=0;
 // đứng yên thì ngó quanh, thỉnh thoảng chớp mắt
 const look=A<.3&&!waving?Math.sin(t*.7)*Math.max(0,Math.sin(t*.23))*1.1:0;
 u.head.rotation.set(0,mix(u.head.rotation.y,look,k)||0,run*.22*A+(waving?Math.sin(t*5)*.08:0));
 const blink=(t%3.4)<.12?.12:scared?1.35:1;u.eyes.forEach(e=>e.scale.y=blink);
 u.mouth.scale.y=scared?2.4:.6;
 u.shadow.scale.setScalar(1-air*.4);
 if(o.dance){ // lắc hông, nhún gối, xoay người
  const b=Math.abs(Math.sin(t*8));u.body.position.y=b*3;
  u.torso.rotation.set(Math.sin(t*4)*.22,Math.sin(t*2)*.5,0);u.head.rotation.set(-Math.sin(t*4)*.2,0,Math.sin(t*8)*.12);
  u.legs.forEach((l,i)=>{l.top.rotation.z=Math.max(0,Math.sin(t*4+i*Math.PI))*.7;l.bend.rotation.z=-l.top.rotation.z*1.4});u.mouth.scale.y=1.8;
 }
 u.legs.forEach((l,i)=>u.feet[i].rotation.z=Math.max(-.6,Math.min(.6,-(l.top.rotation.z+l.bend.rotation.z)*.75))); // giữ bàn chân phẳng
}
