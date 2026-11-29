// Cảnh 3D: nhà, đường, đèn, ngày và đêm
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
// Cảnh 3D: tọa độ bản đồ (x,y) thành (x,0,y)
const gl=new THREE.WebGLRenderer({canvas:$('c3'),antialias:true});
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,2,2600);
scene.background=new THREE.Color('#f4a58a');scene.fog=new THREE.Fog('#f4a58a',500,1800);
const hemi=new THREE.HemisphereLight('#ffffff','#4b5568',.8);scene.add(hemi);
const sunl=new THREE.DirectionalLight('#ffd29d',.7);sunl.position.set(-1,1.4,.6);scene.add(sunl);
const cube=new THREE.BoxGeometry(1,1,1),mats={};
const mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
function part(parent,w,h,d,x,y,z,c){const m=new THREE.Mesh(cube,typeof c==='string'?mat(c):c);m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m}
const still={},unit=new THREE.Object3D();
function fixed(w,h,d,x,y,z,c){(still[c]||(still[c]=[])).push([w,h,d,x,y,z])}
part(scene,9000,2,9000,W/2,-6,W/2,'#1c6e8c');
part(scene,W,4,W,W/2,-2,W/2,'#3d4451');
for(let i=0;i<=N;i++){const l=i*B+R/2;
 for(let p=R;p<W-R;p+=40)if((p%B)>R){fixed(20,.4,2,p,.2,l,'#e9c46a');fixed(2,.4,20,l,.2,p,'#e9c46a')}}
const trunk=new THREE.CylinderGeometry(2.2,3.6,24,8),crown=new THREE.SphereGeometry(1,14,12);
function tree(x,z){
 const t=new THREE.Mesh(trunk,mat('#6b4a32'));t.position.set(x,12,z);scene.add(t);
 for(const[dx,dy,dz,r,c]of[[0,34,0,17,'#2f7d46'],[-9,28,5,11,'#3f9657'],[8,29,-6,12,'#276b3c']]){const l=new THREE.Mesh(crown,mat(c));l.position.set(x+dx,dy,z+dz);l.scale.set(r,r*.85,r);scene.add(l)}
}
// mặt tiền nhà: một ảnh vẽ tường, một ảnh vẽ cửa sổ sáng đèn
function texture(wall,lit){
 const t=document.createElement('canvas');t.width=256;t.height=384;const q=t.getContext('2d');
 q.fillStyle=lit?'#000000':wall;q.fillRect(0,0,256,384);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*64+12,y=j*96+22;
  if(lit){if((i*7+j*5)%9<4){q.fillStyle=(i+j)%3?'#ffd27a':'#cfe8ff';q.fillRect(x,y,40,56)}continue}
  q.fillStyle='#e8e4da';q.fillRect(x-4,y-4,48,64);
  const gr=q.createLinearGradient(x,y,x+40,y+56);gr.addColorStop(0,'#9fd0ee');gr.addColorStop(.5,'#35597a');gr.addColorStop(1,'#1d3148');q.fillStyle=gr;q.fillRect(x,y,40,56);
  q.fillStyle='#e8e4da';q.fillRect(x+19,y,2,56);q.fillRect(x-7,y+60,54,5);
 }
 const tx=new THREE.CanvasTexture(t);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=8;return tx;
}
const litTex=texture('#000000',true),facades={},buildings=[];
const facade=c=>facades[c]||(facades[c]=new THREE.MeshLambertMaterial({map:texture(c,false),emissive:'#ffffff',emissiveMap:litTex,emissiveIntensity:0}));
function building(q,h){
 const geo=new THREE.BoxGeometry(q.w,h,q.h),uv=geo.attributes.uv;
 for(let i=0;i<24;i++){const face=i/4|0;if(face===2||face===3)continue;uv.setXY(i,uv.getX(i)*Math.max(1,Math.round((face<2?q.h:q.w)/32))/4,uv.getY(i)*Math.max(1,Math.round(h/24))/4)}
 const side=facade(q.c),roof=mat('#6b7280'),m=new THREE.Mesh(geo,[side,side,roof,roof,side,side]);
 m.position.set(q.x+q.w/2,h/2+20,q.y+q.h/2);scene.add(m);buildings.push(m);
}
const lamps=[];
for(const b of blocks){
 const cx=b.x+b.s/2,cz=b.y+b.s/2;
 fixed(b.s,1.5,b.s,cx,.75,cz,'#c9c3b6');fixed(b.s-14,1.7,b.s-14,cx,.85,cz,b.park?'#5a9e63':'#a8a298');
 for(const o of[50,b.s-50]){lamps.push([b.x+o,b.y+4],[b.x+o,b.y+b.s-4],[b.x+4,b.y+o],[b.x+b.s-4,b.y+o])}
 for(let p=14;p<R-10;p+=14){fixed(26,.3,8,b.x+18,.35,b.y-R+p+6,'#e5e7eb');fixed(8,.3,26,b.x-R+p+6,.35,b.y+18,'#e5e7eb')} // vạch qua đường
 if(b.park){fixed(b.s-14,1.9,22,cx,.95,cz,'#d6c7a1');for(let i=0;i<9;i++){if(i>2&&i<6)continue;tree(b.x+50+(i%3)*80,b.y+50+(i/3|0)*80)}
  for(const x of[-60,60]){fixed(24,2,7,cx+x,6,cz-17,'#8b5a2b');fixed(24,7,2,cx+x,10,cz-21,'#8b5a2b')}}
 for(const q of b.houses){
  const h=Math.round(rnd(2,7))*24,x=q.x+q.w/2,z=q.y+q.h/2;
  fixed(q.w,20,q.h,x,10,z,'#3b4252');fixed(q.w+1,12,q.h*.7,x,8,z,'#8fd3f4');fixed(q.w*.7,12,q.h+1,x,8,z,'#8fd3f4'); // tầng trệt cửa kính
  fixed(q.w+8,2.5,q.h+8,x,19,z,pick(['#e63946','#2a9d8f','#f4a261','#6d597a']));
  building(q,h);
  fixed(q.w+4,4,q.h+4,x,h+21,z,'#ded8cb');fixed(q.w-6,1,q.h-6,x,h+23.2,z,'#6b7280');
  fixed(18,9,14,x+rnd(-20,20),h+27,z+rnd(-20,20),'#9ca3af');if(Math.random()<.35)fixed(1.5,34,1.5,x,h+40,z,'#4b5563');
 }
}
{
 const q=blocks.find(b=>b.x===B*4+R&&b.y===B*4+R).houses[0],z=q.y+q.h/2;
 const t=document.createElement('canvas');t.width=512;t.height=96;const c=t.getContext('2d');c.fillStyle='#14532d';c.fillRect(0,0,512,96);c.fillStyle='#fde047';c.font='bold 60px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('TIỆM SÚNG',256,50);
 const sign=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(t)}));sign.scale.set(1,11,60);sign.position.set(q.x-5,27,z);scene.add(sign);
 fixed(1,16,56,q.x-1.2,10,z,'#d8d2c0');
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const gz=z-18+j*18,gy=5+i*5,n=7+(i+j)%3*3;fixed(.8,1.5,n,q.x-2.1,gy,gz,'#1f2430');fixed(.8,2.6,1.6,q.x-2.1,gy-1.5,gz+n*.25,'#1f2430');fixed(.8,.7,4,q.x-2.1,gy+.2,gz-n*.6,'#374151')}
}
for(const[x,z]of lamps){fixed(1.6,40,1.6,x,20,z,'#374151');fixed(4,1,4,x,42.6,z,'#374151')}
const bulb=new THREE.MeshLambertMaterial({color:'#fff3c4',emissive:'#ffd873',emissiveIntensity:0});
const glow=new THREE.MeshBasicMaterial({color:'#ffd873',transparent:true,opacity:0,depthWrite:false});
const beamMat=new THREE.MeshBasicMaterial({color:'#fff4c2',transparent:true,opacity:0,depthWrite:false});
const pool=new THREE.CircleGeometry(1,20);pool.rotateX(-Math.PI/2);
for(const[geo,m,y,sx,sy]of[[cube,bulb,41,5,3],[pool,glow,2.1,28,1]]){
 const mesh=new THREE.InstancedMesh(geo,m,lamps.length);mesh.frustumCulled=false;
 lamps.forEach(([x,z],i)=>{unit.position.set(x,y,z);unit.scale.set(sx,sy,sx);unit.updateMatrix();mesh.setMatrixAt(i,unit.matrix)});scene.add(mesh);
}
const starPos=[];for(let i=0;i<500;i++){const a=rnd(0,6.28),h=rnd(.15,1),r=1900;starPos.push(Math.cos(a)*r*Math.sqrt(1-h*h),r*h,Math.sin(a)*r*Math.sqrt(1-h*h))}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));
const starMat=new THREE.PointsMaterial({color:'#ffffff',size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false}),stars=new THREE.Points(starGeo,starMat);scene.add(stars);
// ngày và đêm
let skyMode=0,night=0,clock=0;
const skyDay=new THREE.Color('#93cdf2'),skyDusk=new THREE.Color('#f29a76'),skyNight=new THREE.Color('#0d1533'),sunDay=new THREE.Color('#fff2d6'),sunNight=new THREE.Color('#8ea6ff');
function daylight(dt){
 clock+=dt;
 const target=skyMode===1?0:skyMode===2?1:Math.max(0,Math.min(1,.5-Math.cos(clock*Math.PI*2/150)*.9));
 night+=(target-night)*Math.min(1,(dt||.016)*1.5);
 const a=night<.5?skyDay:skyDusk,b=night<.5?skyDusk:skyNight,t=night<.5?night*2:night*2-1;
 scene.background.copy(a).lerp(b,t);scene.fog.color.copy(scene.background);
 hemi.intensity=.82-night*.5;sunl.intensity=.75-night*.55;sunl.color.copy(sunDay).lerp(sunNight,night);
 const on=Math.max(0,night*1.6-.6);
 for(const c in facades)facades[c].emissiveIntensity=on;
 bulb.emissiveIntensity=on;glow.opacity=on*.22;beamMat.opacity=on*.2;starMat.opacity=on;stars.position.set(P.x,0,P.y);
}
function nextSky(){skyMode=(skyMode+1)%3;$('sky').textContent='Trời: '+['tự động','buổi sáng','buổi tối'][skyMode]}
for(const c in still){
 const mesh=new THREE.InstancedMesh(cube,mat(c),still[c].length);mesh.frustumCulled=false;
 still[c].forEach(([w,h,d,x,y,z],i)=>{unit.position.set(x,y,z);unit.scale.set(w,h,d);unit.updateMatrix();mesh.setMatrixAt(i,unit.matrix)});scene.add(mesh);
}
