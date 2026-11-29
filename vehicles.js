// Ô tô và xe tay ga
function profile(points,depth,bevel){
 const sh=new THREE.Shape();sh.moveTo(points[0][0],points[0][1]);
 for(const q of points.slice(1))q.length>2?sh.quadraticCurveTo(q[0],q[1],q[2],q[3]):sh.lineTo(q[0],q[1]);
 const geo=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:8});
 geo.translate(0,0,-depth/2);return geo;
}
const SHAPES={
 sedan:[[[-23,5],[22,5],[25,6,24,9],[23,12,13,13],[-17,13.5],[-24,13,-24,9]],[[-16,13],[12,13],[6,19,2,20.5],[-8,20.5],[-13,20,-16,13]],[[-10,20.2],[3,20.2],[1,22,-3,22],[-8,22,-10,20.2]]],
 mpv:[[[-23,5],[22,5],[25,6,24,9.5],[22,13,14,13.5],[-20,14],[-25,13,-24,8]],[[-22,13.5],[15,13.5],[8,21,1,23],[-17,23],[-22,21,-22,13.5]],[[-19,22.6],[1,22.6],[-4,25,-11,25],[-18,24.5,-19,22.6]]],
 suv:[[[-23,6],[22,6],[25,7,24.5,11],[24,15,15,15.5],[-22,16],[-25,15,-24,9]],[[-21,15.5],[13,15.5],[8,24,5,24],[-19,24],[-22,22,-21,15.5]],[[-19,23.8],[5,23.8],[3,26,-1,26],[-18,26,-19,23.8]]]};
const geos={};for(const k in SHAPES){const[a,b,c]=SHAPES[k];geos[k]=[profile(a,20,1.8),profile(b,18.4,.8),profile(c,17.4,.7)]}
const scooterGeo=profile([[-17,9],[-8,6],[3,6],[6,7,9,11],[12,19],[15,19.5],[14,12,17,9],[13,8,9,9],[5,4],[-9,4],[-12,10,-17,9]],5,1.2);
const seatGeo=profile([[-17,11.5],[-4,12],[0,10,2,10.5],[1,13,-3,13.5],[-14,14],[-18,13.5,-17,11.5]],4.4,.8);
const arch=new THREE.CircleGeometry(7.2,20);
function bikeMesh(c){
 const m=new THREE.Group(),body=new THREE.MeshPhongMaterial({color:c.color,specular:'#ffffff',shininess:90});
 m.add(new THREE.Mesh(scooterGeo,body),new THREE.Mesh(seatGeo,mat('#17171a')));
 const wheels=[-15,16].map(x=>{const w=joint(m,x,5.4,0);w.add(new THREE.Mesh(tyre,mat('#15171c')),new THREE.Mesh(rim,mat('#cbd5e1')));part(w,5,1.1,5,0,0,0,'#475569');return w});
 const bar=(w,h,d,x,y,z,col)=>part(m,w,h,d,x,y,z,col);
 for(const z of[-3,3]){const f=bar(1.2,13,1,14.5,11,z,'#9ca3af');f.rotation.z=.22}
 bar(2,2,14,12,21.5,0,'#1f2937');for(const z of[-8,8])bar(1.5,2,2.5,11,24,z,'#111827');
 bar(2.5,3.5,5,15.5,19.5,0,mats.head||(mats.head=new THREE.MeshBasicMaterial({color:'#fffbe0'})));
 bar(1.5,2,4,-18.5,11.5,0,mats.tail||(mats.tail=new THREE.MeshBasicMaterial({color:'#e11d48'})));
 bar(15,2.6,2.6,-12,5.5,5,'#9ca3af');
 const beam=new THREE.Mesh(pool,beamMat);beam.scale.set(36,1,15);beam.position.set(55,.8,0);m.add(beam);
 const rider=personMesh(null,false,false,pick(RIDERS));seat(rider);m.add(rider);
 m.userData={paint:body,wheels,beam,rider};return m;
}
// tư thế ngồi lái xe máy
function seat(m){
 const u=m.userData;u.shadow.visible=false;m.rotation.x=0;u.body.position.set(-2.5,-2.1,0);u.feet.forEach(f=>f.rotation.z=-.08);u.torso.rotation.set(0,0,-.22);u.head.rotation.set(0,0,.18);
 u.legs.forEach((l,i)=>{l.top.rotation.set(i?-.16:.16,0,1.4);l.bend.rotation.z=-1.35});
 u.arms.forEach((a,i)=>{a.top.rotation.set(i?-.12:.12,0,1.75);a.bend.rotation.z=.22});
}
const tyre=new THREE.CylinderGeometry(5.4,5.4,4.4,20),rim=new THREE.CylinderGeometry(3,3,4.8,14);tyre.rotateX(Math.PI/2);rim.rotateX(Math.PI/2);
const glass=new THREE.MeshPhongMaterial({color:'#16283d',specular:'#cfe8ff',shininess:120});
function carMesh(c){
 if(c.type==='bike')return bikeMesh(c);
 const[bodyGeo,glassGeo,roofGeo]=geos[c.type],tall=c.type==='sedan'?0:c.type==='mpv'?3:4;
 const m=new THREE.Group(),body=new THREE.MeshPhongMaterial({color:c.color,specular:'#999999',shininess:80});
 const add=(geo,material)=>{const q=new THREE.Mesh(geo,material);m.add(q);return q};
 add(bodyGeo,body);add(glassGeo,glass);add(roofGeo,body);
 part(m,2,8+tall,20,-3,17+tall/2,0,body);for(const x of[-15,15])for(const z of[-12,12]){const a=new THREE.Mesh(arch,mat('#0b0d12'));a.position.set(x,6,z);if(z<0)a.rotation.y=Math.PI;m.add(a)}
 for(const z of[-12.1,12.1]){part(m,.4,8,.3,-3,9.5,z,'#111827');part(m,.4,8,.3,9,9.5,z,'#111827');part(m,2.6,.7,.5,1,11.4,z,'#e5e7eb')}
 part(m,.6,2.4,7,27.4,6.2,0,'#f8fafc');part(m,.6,2.4,7,-26.8,8,0,'#f8fafc');part(m,3,3,23,26,6,0,'#1f2937');part(m,3,3,23,-25,6,0,'#1f2937');part(m,1,2.4,9,26.8,9.4,0,'#111827');
 for(const z of[-1,1]){
  part(m,2,2.6,5,26.2,10.4,z*7.5,mats.head||(mats.head=new THREE.MeshBasicMaterial({color:'#fffbe0'})));
  part(m,1.5,2.4,5,-26,11,z*7.5,mats.tail||(mats.tail=new THREE.MeshBasicMaterial({color:'#e11d48'})));
  part(m,3,2.4,3,8,15,z*13,body);part(m,3,.8,1,-6,12.6,z*12,'#d1d5db');
 }
 const wheels=[];
 for(const x of[-15,15])for(const z of[-11,11]){const w=joint(m,x,5.4,z*1.1);w.add(new THREE.Mesh(tyre,mat('#15171c')),new THREE.Mesh(rim,mat('#cbd5e1')));part(w,5,1.2,5,0,0,0,'#6b7280');wheels.push(w)}
 const beam=new THREE.Mesh(pool,beamMat);beam.scale.set(48,1,22);beam.position.set(70,.8,0);m.add(beam);
 m.userData={paint:body,wheels,beam};
 if(c.police){
  for(const z of[-11.9,11.9]){part(m,17,7,.6,-3,9.2,z,'#111827');part(m,44,1.6,.7,0,11.6,z,'#2563eb');part(m,4,4,.9,-3,9.2,z,'#facc15')}
  part(m,7,1.5,15,-4,23.4,0,'#111827');
  const lamp=(z,col)=>part(m,5,3,6.5,-4,25.4,z,mats[col+'L']||(mats[col+'L']=new THREE.MeshBasicMaterial({color:col})));
  m.userData.lights=[lamp(-3.7,'#ff2d2d'),lamp(3.7,'#2f6bff')];
 }
 return m;
}
