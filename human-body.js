// Hình dáng, khuôn mặt, tóc, quần áo
// ===== Cơ thể người: dáng, khung xương, trọng số da, trang phục =====
const HB=(()=>{
const{clamp,smooth,smin,smax,ellipsoid:el,capsule:cap,loft,polygonize,paint}=HM;
const cache={},memo=(k,f)=>cache[k]||(cache[k]=f());
const HIP=16.6,KNEE=9,ANKLE=1.5,WAIST=17.9,SH=25.2,ELBOW=20.2,HEADC=30.15;
const shoulderZ=w=>w?3.2:3.8;
// xương: [cha, vị trí tuyệt đối khi đứng]
function rig(woman){
 const s=shoulderZ(woman);
 return [[-1,[0,0,0]],[0,[0,17.8,0]],[1,[-.05,27.9,0]],
  [0,[-.1,HIP,-1.55]],[3,[0,KNEE,-1.55]],[0,[-.1,HIP,1.55]],[5,[0,KNEE,1.55]],
  [1,[0,SH,-s]],[7,[-.05,ELBOW,-(s+.75)]],[1,[0,SH,s]],[9,[-.05,ELBOW,s+.75]],
  [4,[-.1,ANKLE,-1.55]],[6,[-.1,ANKLE,1.55]]];
}
function fields(shape){
 const w=shape!=='man',skirt=shape==='skirt',s=shoulderZ(w),k=w?.84:1;
 const torso=loft(w?[[15.6,1.45,2.1,-.1],[16.6,2.0,3.0,-.28],[17.8,1.75,2.7,-.08],[19.5,1.42,2.12,.02],[21.4,1.62,2.35,.08],[23.3,1.85,2.65,.12],[24.7,1.6,2.85,0],[25.7,1.15,2.35,-.1],[26.3,.8,1.45,-.15]]
  :[[15.6,1.5,2.15,-.1],[16.6,1.95,2.85,-.18],[17.8,1.85,2.65,-.05],[19.5,1.72,2.5,.08],[21.4,1.95,2.85,.18],[23.4,2.15,3.35,.2],[24.8,1.88,3.5,.02],[25.8,1.35,2.85,-.1],[26.5,.9,1.7,-.16]]);
 // ống quần đứng dáng cho nam, ôm cho nữ, chân trần khi mặc váy
 const legSec=s2=>(shape==='man'?[[1.5,.76,.74,-.08],[3,.78,.74,-.12],[5,.9,.84,-.2],[6.8,1.0,.94,-.22],[9,.96,.94,.02],[10.6,1.04,1.0,0],[12.6,1.3,1.22,-.04],[14.8,1.52,1.42,-.1],[16.2,1.5,1.4,-.15]]
  :skirt?[[1.5,.42,.4,-.08],[2.8,.45,.42,-.12],[5.2,.76,.68,-.3],[6.8,.9,.82,-.3],[8.9,.66,.66,0],[10.2,.76,.74,0],[12.6,1.12,1.06,-.04],[14.8,1.42,1.34,-.1],[16.2,1.45,1.35,-.15]]
  :[[1.5,.55,.52,-.08],[3,.6,.55,-.15],[5.2,.84,.76,-.28],[6.8,.95,.88,-.28],[9,.76,.76,.02],[10.4,.86,.82,0],[12.6,1.2,1.14,-.04],[14.8,1.48,1.4,-.1],[16.2,1.48,1.4,-.15]]).map(a=>[...a,s2*1.55]);
 const legL=loft(legSec(-1)),legR=loft(legSec(1));
 const armSec=d=>[[15.2,.5*k,.39*k,.15,d*(s+1.15)],[16.6,.63*k,.54*k,.08,d*(s+1.05)],[18.7,.82*k,.77*k,0,d*(s+.9)],[20.2,.76*k,.74*k,-.06,d*(s+.75)],[21.6,.84*k,.8*k,0,d*(s+.55)],[23.3,.92*k,.88*k,0,d*(s+.28)],[24.6,.98*k,.9*k,-.05,d*(s-.1)],[25.35,.7*k,.68*k,-.08,d*(s-.65)]];
 const armL=loft(armSec(-1)),armR=loft(armSec(1));
 const skirtF=loft([[12,2.05,3.05,-.15],[14,2.1,3.05,-.18],[16.6,2.1,3.1,-.25],[18.1,1.7,2.55,-.05]]);
 const nr=w?.8:1.03;
 const core=(x,y,z)=>{
  let t=torso(x,y,z);
  t=smin(t,cap(x,y,z,[-.2,25.5,0],[-.02,28.5,0],nr,nr*.94),.6);
  t=smin(t,cap(x,y,Math.abs(z),[-.3,26.75,.3],[-.22,25.55,w?2.1:2.7],w?.5:.68,w?.45:.55),.75);
  if(w&&y>20&&y<26){t=smin(t,el(x,y,z,1.05,23.15,-1.1,.9,.95,1.05),.8);t=smin(t,el(x,y,z,1.05,23.15,1.1,.9,.95,1.05),.8)}
  let d=Math.min(smin(t,legL(x,y,z),.55),smin(t,legR(x,y,z),.55));
  if(skirt)d=smin(d,smax(skirtF(x,y,z),12.1-y,.12),.25);
  return d;
 };
 const arms=(x,y,z)=>z<0?armL(x,y,z):armR(x,y,z);
 const g=(y,c,r)=>Math.exp(-(((y-c)/r)**2));
 const full=(x,y,z)=>{
  const c=core(x,y,z),a=arms(x,y,z);let d=Math.min(c,smin(c,a,.42+1.25*smooth(22.6,24.8,y)));
  // nếp vải ở đầu gối, gấu quần, thắt lưng, khuỷu tay
  const m=(skirt&&y<12?0:g(y,9.3,1.1)+g(y,2.8,1)*(shape==='man'?1.2:.5)+g(y,18.8,.8)*.6);
  if(m>.02&&y<24&&c<a)d+=.038*m*Math.sin(y*5.1+2.3*Math.sin(x*2.3+z*1.9));
  return d;
 };
 return {full,core,arms,skirtF,w,s};
}
function bodyBase(shape,h){
 return memo('body'+shape+h,()=>{
  const F=fields(shape),mesh=polygonize(F.full,[-3.6,.5,-6.6],[3.8,29.9,6.6],h),arm=[];
  for(let i=0;i<mesh.P.length;i+=3){const x=mesh.P[i],y=mesh.P[i+1],z=mesh.P[i+2];arm.push(clamp(F.core(x,y,z)-F.arms(x,y,z),-3,3))}
  mesh.X=[arm];mesh.F=F;return mesh;
 });
}
// trọng số da: mỗi đỉnh theo tối đa 4 xương, chuyển mượt ở khớp
function skin(R,shape,F){
 const index=[],weight=[],P=R.position;
 for(let i=0;i<P.length/3;i++){
  const x=P[i*3],y=P[i*3+1],z=P[i*3+2],arm=R.fields[0][R.source[i]],L=z<0,W={};
  const add=(b,v)=>{if(v>.001)W[b]=(W[b]||0)+v};
  const a=y>14?clamp(.5+arm/.6):0;
  if(a>0){const low=smooth(ELBOW+.9,ELBOW-.9,y),sh=smooth(SH+1.1,SH-1.7,y);
   add(L?8:10,a*low);add(L?7:9,a*(1-low)*sh);add(1,a*(1-low)*(1-sh))}
  const rest=1-a;
  if(rest>0){
   let leg=smooth(17.5,14.4,y);
   if(y>13.4)leg*=smooth(0,1.15,Math.abs(z));
   if(shape==='skirt'&&y>11.9&&F.skirtF(x,y,z)<.3)leg*=.5;
   const knee=smooth(KNEE+.95,KNEE-.95,y);
   add(L?4:6,rest*leg*knee);add(L?3:5,rest*leg*(1-knee));
   const up=rest*(1-leg),neck=smooth(26.7,28.4,y),chest=smooth(16.8,19.6,y);
   add(2,up*neck);add(1,up*chest*(1-neck));add(0,up*(1-chest)*(1-neck));
  }
  const top=Object.entries(W).sort((p,q)=>q[1]-p[1]).slice(0,4),sum=top.reduce((t,e)=>t+e[1],0)||1;
  for(let k=0;k<4;k++){index.push(top[k]?+top[k][0]:0);weight.push(top[k]?top[k][1]/sum:0)}
 }
 R.skinIndex=index;R.skinWeight=weight;return R;
}
const tone=(c,f)=>'#'+[1,3,5].map(i=>Math.round(clamp(parseInt(c.slice(i,i+2),16)/255*f)*255).toString(16).padStart(2,'0')).join('');
const min=Math.min,abs=Math.abs;
function layers(o){
 const L=[],w=o.shape!=='man',skirt=o.shape==='skirt',waist=w?18.4:WAIST,nr=w?1.05:1.3;
 const add=(c,f)=>L.push({c,f});
 const arm=(X,v)=>X[0][v],body=(X,v)=>-X[0][v];
 const collar=(x,y,z)=>{
  const ny=26.95-Math.max(0,x)*.14;let f=Math.max(ny-y,Math.hypot(x+.1,z)-nr);
  if(o.vneck&&x>0)f=min(f,abs(z)-(y-24.5)*.55);return f;
 };
 if(skirt){add(o.skirt,(x,y,z,X,v)=>min(waist-y,y-12.05,body(X,v)));
  if(o.tights)add(o.tights,(x,y,z,X,v)=>min(12.05-y,y-.5,body(X,v)))}
 else{add(o.pants,(x,y,z,X,v)=>min(waist-y,y-.4,body(X,v)));
  add(tone(o.pants,.72),(x,y,z,X,v)=>min(.1-abs(z),y-13,waist-y,x-.5))}
 const open=o.style==='suit'||o.style==='jacket',hem=open?16.5:waist;
 add(o.top,(x,y,z,X,v)=>min(y-hem,collar(x,y,z),body(X,v)));
 const end=o.sleeve==='short'?22.3:15.7;
 add(o.top,(x,y,z,X,v)=>min(arm(X,v),y-end));
 if(o.sleeve!=='none')add(tone(o.top,.8),(x,y,z,X,v)=>min(arm(X,v),.22-abs(y-end-.22)));
 if(open){
  const edge=y=>(y-20.3)*.27;
  add(tone(o.top,.68),(x,y,z,X,v)=>min(x-.4,edge(y)+.55-abs(z),y-20.4,26.7-y,body(X,v)));
  add(o.inner,(x,y,z,X,v)=>min(x-.4,edge(y)-abs(z),y-20.3,collar(x,y,z),body(X,v)));
  add(tone(o.top,.55),(x,y,z,X,v)=>min(x-.8,.1-abs(z),y-hem,20.4-y));
 }else{
  add(o.belt||'#201a17',(x,y,z,X,v)=>min((o.style==='cop'?.55:.32)-abs(y-waist),body(X,v)));
  add('#c9ced6',(x,y,z)=>min(x-1,.42-abs(z),.24-abs(y-waist)));
 }
 if(o.style==='shirt'||o.style==='cop'){
  add(tone(o.top,.7),(x,y,z,X,v)=>min(x-.8,.1-abs(z),y-waist,25.9-y));
  add(tone(o.top,1.22),(x,y,z,X,v)=>min(x+.3,.34-abs(Math.hypot(x+.1,z)-nr-.28),.42-abs(y-26.85+Math.max(0,x)*.2),body(X,v)));
 }
 if(o.tie)add(o.tie,(x,y,z,X,v)=>min(x-.6,.22+Math.max(0,23-y)*.055-abs(z),y-20.1-abs(z)*.9,26.2-y,body(X,v)));
 if(o.style==='cop'){
  add('#f2c230',(x,y,z)=>min(x-1,.48-Math.hypot((y-24)*.85,z-1.75)));
  add('#d6dae0',(x,y,z)=>min(x-1,.55-abs(z+1.75),.17-abs(y-23.9)));
  add('#f2c230',(x,y,z,X,v)=>min(arm(X,v),.55-Math.hypot(y-23.6,x)));
  add(tone(o.top,.65),(x,y,z,X,v)=>min(x-.8,.09-abs(y-22.9),.8-abs(abs(z)-1.75),body(X,v)));
 }
 if(o.stripe)add(o.stripe,(x,y,z,X,v)=>min(arm(X,v),.22-abs(y-23)));
 return L;
}
function body(o,h){
 return memo('B'+JSON.stringify([o.shape,o.style,o.top,o.pants,o.inner,o.tie,o.sleeve,o.skin,o.skirt,o.tights,o.vneck,o.stripe,o.belt,h]),()=>{
  const base=bodyBase(o.shape,h);return skin(paint(base,o.skin,layers(o)),o.shape,base.F);
 });
}
// ===== Đầu và mặt =====
function headField(w){
 const k=w?.94:1,jaw=w?1.18:1.38;
 return (x,y,z)=>{
  x/=k;y/=k;z/=k*.93;const a=abs(z);
  let d=el(x,y,z,-.14,.28,0,2.0,2.08,1.78);
  d=smin(d,el(x,y,z,.42,-.35,0,1.5,1.76,w?1.46:1.55),.5);
  d=smin(d,el(x,y,z,.36,-1.05,0,1.33,.9,jaw),.62);
  d=smin(d,el(x,y,z,1.27,-1.6,0,.54,.4,w?.46:.66),.35);
  d=smin(d,el(x,y,a,1.08,-.4,.92,.55,.44,.52),.55);
  d=smin(d,cap(x,y,a,[1.74,.53,.14],[1.46,.5,1.08],w?.18:.23,.18),.3);
  d=smax(d,-el(x,y,a,2.02,.09,.66,.5,.22,.41),.17);
  d=smin(d,Math.min(cap(x,y,a,[1.66,.26,.3],[1.76,.3,.66],.075,.085),cap(x,y,a,[1.76,.3,.66],[1.55,.22,1.04],.085,.07)),.07);
  d=smin(d,cap(x,y,z,[1.68,.32,0],[2.14,-.42,0],.12,w?.17:.22),.24);
  d=smin(d,el(x,y,z,2.07,-.48,0,.21,.18,w?.17:.2),.17);
  d=smin(d,el(x,y,a,1.9,-.55,.21,.17,.13,.15),.13);
  d=smin(d,el(x,y,z,1.74,-.91,0,.2,.1,.46),.15);
  d=smin(d,el(x,y,z,1.68,-1.12,0,.21,.12,.4),.15);
  d=smax(d,-cap(x,y,a,[2.07,-1.01,0],[1.9,-1.03,.55],.045,.03),.05);
  let ear=el(x,y,a,-.2,-.08,1.76,.42,.62,.24);
  ear=smax(ear,-el(x,y,a,-.1,-.06,2.02,.22,.38,.17),.07);
  d=smin(d,ear,.13);
  d=smin(d,cap(x,y,z,[-.2,-1.0,0],[-.2,-2.3,0],w?.72:.9,w?.7:.88),.5);
  return d*k;
 };
}
function head(o,h){
 const w=o.shape!=='man',far=h>.2;
 return memo('H'+[w,o.skin,o.hair,o.lip,o.stubble,h],()=>{
  const base=memo('h'+w+h,()=>polygonize(headField(w),[-2.7,-3.3,-2.5],[2.8,2.8,2.5],h)),k=w?.94:1,L=[];
  const add=(c,f)=>L.push({c,f:(x,y,z)=>f(x/k,y/k,z/k/.93,abs(z/k/.93))});
  add(o.lip||tone(o.skin,.83).replace(/^#(..)/,(m,r)=>'#'+Math.min(255,parseInt(r,16)+14).toString(16).padStart(2,'0')),(x,y,z)=>min(x-1.35,1-Math.hypot((y+1.01)/(w?.23:.17),z/(w?.46:.52))));
  if(!far)add('#6a3631',(x,y,z,a)=>min(x-1.35,.055-abs(y+1.01+a*a*.06),.52-a));
  add(tone(o.hair,.8),(x,y,z,a)=>min(x-1.05,(w?.05:.07)-abs(y-.6+(a-.68)*(a-.68)*.35),.54-abs(a-.7)));
  if(!far)add(w?'#1c110d':'#4a2e22',(x,y,z,a)=>{const e=Math.hypot((y-.1)/.27,(a-.66)/.43);return min(x-1.15,(w?.22:.14)-abs(e-1.05),y-.12)});
  // râu lún phún: tối dần mềm ở cằm
  const shade=o.stubble&&!far?(x,y,z)=>1-.2*smooth(-.55,-.95,y)*smooth(0,.8,x)*smooth(-2.4,-1.9,y):undefined;
  return paint(base,o.skin,L,{grain:.02,shade});
 });
}
function hairField(style){
 const buzz=style==='buzz';
 const curtain=loft([[-4.3,.5,1.35,-1.35,0],[-2.8,.82,1.95,-1.22,0],[-1.1,1.15,2.12,-.85,0],[.4,1.65,1.98,-.45,0]]);
 return (x,y,z)=>{
  const a=abs(z);
  let d=el(x,y,z,-.2,buzz?.38:.45,0,buzz?2.1:2.2,buzz?2.08:2.2,buzz?1.84:1.97);
  if(style==='side')d=smin(d,el(x,y,z,.7,1.9,.3,1.35,.56,1.4),.4);
  if(style==='long')d=smin(d,curtain(x,y,z),.55);
  else{d=smax(d,(-.38+clamp(x+.2,-1,1)*(buzz?.85:.65))-y,.14);d=smax(d,-el(x,y,a,-.15,-.1,1.95,.55,.74,.55),.1)}
  d=smax(d,-el(x,y,z,1.75,style==='side'?-.75:-.62,0,1.38,1.98,1.6),.14);
  if(style==='bun')d=smin(d,el(x,y,z,-2.0,1.45,0,.95,.95,.95),.3);
  if(style==='pony')d=smin(d,cap(x,y,z,[-1.95,1.05,0],[-2.75,-2.8,0],.78,.28),.35);
  return d+(buzz?.01:.032)*Math.sin(Math.atan2(z,x+.4)*21+y*3.1+Math.sin(x*4)*1.3);
 };
}
function hair(style,color,w,h){
 return memo('R'+[style,color,w,h],()=>{
  const k=w?.94:1,base=memo('r'+style+h,()=>polygonize(hairField(style),[-3.9,-5.4,-2.7],[2.7,3.1,2.7],h));
  const m=paint(base,color,[],{grain:.1,shade:(x,y,z)=>1+.16*Math.sin(Math.atan2(z,x+.4)*29+y*2.2+Math.sin(y*3)*1.5)});
  m.position=m.position.map((v,i)=>v*k*(i%3===2?.94:1));return m;
 });
}
function hat(type,h){
 return memo('T'+type+h,()=>{
  let f,color,L=[];
  if(type==='police'){
   const crown=loft([[1.35,2.17,2.0,-.15,0],[2.0,2.28,2.18,-.15,0],[2.75,2.45,2.38,-.1,0]]);
   f=(x,y,z)=>smin(smax(smax(crown(x,y,z),y-2.95,.15),1.28-y,.08),el(x,y,z,1.75,1.42,0,1.18,.15,1.5),.12);color='#16224a';
   L=[{c:'#0b0c10',f:(x,y)=>.26-Math.abs(y-1.62)},{c:'#0b0c10',f:(x,y)=>Math.min(x-1.7,1.65-y)},{c:'#f2c230',f:(x,y,z)=>Math.min(x-1.4,.4-Math.hypot(y-2.2,z))}];
  }else if(type==='helmet'){
   f=(x,y,z)=>smax(smax(el(x,y,z,-.2,.55,0,2.55,2.5,2.35),-el(x,y,z,2.05,-.55,0,1.7,1.75,1.95),.15),-1.0-y,.2);color='#e8ecf2';
   L=[{c:'#c8202f',f:(x,y,z)=>.42-Math.abs(z)},{c:'#15171c',f:(x,y)=>.2+(-.65-y)}];
  }else{
   f=(x,y,z)=>smin(smax(el(x,y,z,-.15,.95,0,2.32,1.86,2.1),1.2-y,.1),el(x,y,z,2.05,1.28,0,1.15,.13,1.15),.15);color='#a8172e';
   L=[{c:'#f4f4f5',f:(x,y,z)=>Math.min(x-1.2,.34-Math.hypot(y-2.05,z))}];
  }
  const m=paint(polygonize(f,[-3.2,-1.5,-2.9],[3.7,3.6,2.9],h),color,L);
  m.position=m.position.map((v,i)=>i%3===2?v*.95:i%3===1&&type==='police'?v-.22:v);return m;
 });
}
function hand(side,color,h){
 return memo('N'+[side,color,h],()=>{
  const base=memo('n'+side+h,()=>{
   const palm=loft([[-1.32,.54,.22,.04,0],[-.7,.6,.29,.05,0],[.15,.44,.34,0,0]]);
   return polygonize((x,y,z)=>{
    let d=palm(x,y,z);
    [[-.39,.82],[-.13,1.08],[.14,1.2],[.41,1.04]].forEach(([fx,len])=>{
     const mid=[fx*1.06,-1.2-len*.6,-side*.07];
     d=smin(d,Math.min(cap(x,y,z,[fx,-1.1,0],mid,.15,.135),cap(x,y,z,mid,[fx*1.1,-1.2-len,-side*.3],.135,.11)),.07);
    });
    const knee=[.84,-.95,-side*.14];
    return smin(d,Math.min(cap(x,y,z,[.28,-.25,-side*.04],knee,.25,.165),cap(x,y,z,knee,[.9,-1.46,-side*.24],.165,.115)),.17);
   },[-.85,-2.75,-.85],[1.25,.75,.85],h);
  });
  return paint(base,color,[],{grain:.02});
 });
}
function shoe(type,color,h){
 return memo('S'+[type,color,h],()=>{
  const heel=type==='heel';
  const f=heel?(x,y,z)=>{
   let d=smin(el(x,y,z,-.3,-.82,0,.68,.5,.54),el(x,y,z,.9,-1.12,0,1.28,.38,.52),.4);
   d=smin(d,cap(x,y,z,[-.1,-.6,0],[-.1,.15,0],.44,.4),.25);
   return smin(smax(d,-1.46-y,.06),cap(x,y,z,[-.72,-.9,0],[-.8,-1.45,0],.22,.13),.12);
  }:(x,y,z)=>{
   let d=smin(el(x,y,z,-.2,-.8,0,.98,.8,.76),el(x,y,z,1.08,-1.02,0,1.48,.56,.79),.5);
   d=smin(d,cap(x,y,z,[-.15,-.7,0],[-.12,type==='boot'?1.5:.1,0],.72,type==='boot'?.74:.62),.32);
   return smax(d,-1.46-y,.09);
  };
  const base=memo('s'+(heel?'h':type==='boot'?'b':'n')+h,()=>polygonize(f,[-1.5,-1.75,-1.1],[2.85,2.4,1.1],h));
  const L=[];
  if(!heel)L.push({c:type==='sneaker'?'#eef0f2':'#120f0e',f:(x,y)=>-1.12-y});
  if(type==='sneaker')L.push({c:'#c8202f',f:(x,y,z)=>Math.min(.11-Math.abs(y+.78+x*.09),Math.abs(z)-.45,1.5-x)});
  else if(!heel)L.push({c:tone(color,1.35),f:(x,y,z)=>Math.min(.075-Math.abs(Math.sin(x*8))*.1,.38-Math.abs(z),x-.15,1.05-x,y+.9)});
  return paint(base,color,L,{grain:.03});
 });
}
// mắt: lòng trắng, mống, đồng tử, đốm sáng
function eye(w){
 return memo('E'+w,()=>{
  const R={position:[],normal:[],color:[],index:[]},k=w?.94:1;
  const ball=(cx,cy,cz,rx,ry,rz,c)=>{const n=R.position.length/3,A=14,B=10;
   for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const p=i/A*6.2832,t=j/B*3.1416,u=Math.sin(t)*Math.cos(p),v=Math.cos(t),q=Math.sin(t)*Math.sin(p);
    R.position.push((cx+u*rx)*k,(cy+v*ry)*k,(cz+q*rz)*k);R.normal.push(u,v,q);R.color.push(...c)}
   for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=n+j*(A+1)+i,b=a+A+1;R.index.push(a,a+1,b,a+1,b+1,b)}};
  ball(0,0,0,.31,.28,.35,[.82,.81,.79]);ball(.275,0,0,.065,.14,.14,[.24,.14,.07]);
  ball(.332,0,0,.025,.068,.068,[.03,.02,.02]);ball(.357,.045,.045,.01,.022,.022,[1,1,1]);
  return R;
 });
}
// ráp một người: danh sách bộ phận gắn vào xương (bone=-1 là da liền toàn thân)
function assemble(o,low){
 const w=o.shape!=='man',s=low?2.3:1,parts=[],add=(data,bone,at=[0,0,0],tag)=>parts.push({data,bone,at,tag});
 add(body(o,low?.58:.3),-1);
 const hc=[.12,HEADC-27.9,0];
 add(head(o,low?.32:.135),2,hc);
 add(hair(o.hairStyle,o.hair,w,low?.4:.19),2,hc);
 if(o.hat)add(hat(o.hat,low?.36:.18),2,hc);
 for(const[bone,d]of[[8,-1],[10,1]])add(hand(d,o.skin,low?.24:.115),bone,[.2,15.35-ELBOW,d*.4]);
 for(const bone of[11,12])add(shoe(o.shoe,o.shoeColor,low?.34:.16),bone);
 const k=w?.94:1,eyes=[-1,1].map(d=>[hc[0]+1.43*k,hc[1]+.1*k,d*.66*.93*k]);
 return {rig:rig(w),parts,eye:eye(w),eyes,woman:w};
}
return {rig,assemble};
})();
