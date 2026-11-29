// Công cụ dựng lưới nhân vật
// ===== Lõi dựng lưới: trường khoảng cách, lưới liền khối, tô màu sắc cạnh =====
const HM=(()=>{
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const smax=(a,b,k)=>-smin(-a,-b,k);
function ellipsoid(x,y,z,cx,cy,cz,rx,ry,rz){
 const px=(x-cx)/rx,py=(y-cy)/ry,pz=(z-cz)/rz,k0=Math.sqrt(px*px+py*py+pz*pz);
 const qx=px/rx,qy=py/ry,qz=pz/rz,k1=Math.sqrt(qx*qx+qy*qy+qz*qz);
 return k1<1e-6?-Math.min(rx,ry,rz):k0*(k0-1)/k1;
}
function capsule(x,y,z,a,b,r1,r2){
 const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];
 const t=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));
 return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-(r1+(r2-r1)*t);
}
// khối "loft": các tiết diện elip theo chiều cao [y, rx, rz, cx, cz], nội suy mượt
function loft(sec){
 const y0=sec[0][0],y1=sec[sec.length-1][0],N=160,tab=new Float32Array((N+1)*4);
 const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0,s=0;i<=N;i++){
  const y=y0+(y1-y0)*i/N;while(s<sec.length-2&&y>sec[s+1][0])s++;
  const A=sec[Math.max(0,s-1)],B=sec[s],C=sec[s+1],D=sec[Math.min(sec.length-1,s+2)],t=clamp((y-B[0])/(C[0]-B[0]));
  for(let k=0;k<4;k++)tab[i*4+k]=cr(A[k+1]||0,B[k+1]||0,C[k+1]||0,D[k+1]||0,t);
 }
 const f=N/(y1-y0);
 return (x,y,z)=>{
  const yc=y<y0?y0:y>y1?y1:y,u=(yc-y0)*f,i=u>=N?N-1:u|0,t=u-i,j=i*4;
  const rx=tab[j]+(tab[j+4]-tab[j])*t,rz=tab[j+1]+(tab[j+5]-tab[j+1])*t;
  const cx=tab[j+2]+(tab[j+6]-tab[j+2])*t,cz=tab[j+3]+(tab[j+7]-tab[j+3])*t;
  const m=rx<rz?rx:rz,dx=(x-cx)/rx,dz=(z-cz)/rz,dy=(y-yc)/m;
  return (Math.sqrt(dx*dx+dz*dz+dy*dy)-1)*m;
 };
}
// Surface nets: biến trường khoảng cách thành một lưới tam giác liền mạch
function polygonize(f,lo,hi,h){
 const nx=Math.ceil((hi[0]-lo[0])/h)+1,ny=Math.ceil((hi[1]-lo[1])/h)+1,nz=Math.ceil((hi[2]-lo[2])/h)+1;
 const V=new Float32Array(nx*ny*nz),sy=nx,sz=nx*ny;
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[i+sy*j+sz*k]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 const cell=new Int32Array(nx*ny*nz).fill(-1),P=[],T=[];
 const off=[0,1,sy,sy+1,sz,sz+1,sz+sy,sz+sy+1];
 const edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const id=i+sy*j+sz*k;let neg=0;for(let c=0;c<8;c++)if(V[id+off[c]]<0)neg++;
  if(neg===0||neg===8)continue;
  let x=0,y=0,z=0,n=0;
  for(const[a,b]of edges){const va=V[id+off[a]],vb=V[id+off[b]];if((va<0)===(vb<0))continue;const t=va/(va-vb);
   x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;n++}
  cell[id]=P.length/3;P.push(lo[0]+(i+x/n)*h,lo[1]+(j+y/n)*h,lo[2]+(k+z/n)*h);
 }
 const st=[1,sy,sz],lim=[nx,ny,nz];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const id=i+sy*j+sz*k,p=[i,j,k],a=V[id]<0;
  for(let d=0;d<3;d++){
   const u=(d+1)%3,w=(d+2)%3;if(p[u]<1||p[w]<1||p[d]>lim[d]-2)continue;
   if((V[id+st[d]]<0)===a)continue;
   const q0=cell[id-st[u]-st[w]],q1=cell[id-st[w]],q2=cell[id],q3=cell[id-st[u]];
   if(q0<0||q1<0||q2<0||q3<0)continue;
   if(a)T.push(q0,q1,q2,q0,q2,q3);else T.push(q0,q2,q1,q0,q3,q2);
  }
 }
 // ép đỉnh về đúng mặt, tính pháp tuyến mượt và bóng khuất
 const count=P.length/3,Nn=new Float32Array(count*3),AO=new Float32Array(count),e=h*.35;
 for(let v=0;v<count;v++){
  let x=P[v*3],y=P[v*3+1],z=P[v*3+2],gx,gy,gz,l;
  for(let pass=0;pass<2;pass++){
   gx=f(x+e,y,z)-f(x-e,y,z);gy=f(x,y+e,z)-f(x,y-e,z);gz=f(x,y,z+e)-f(x,y,z-e);l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;
   if(pass===0){const d=clamp(f(x,y,z),-h*.6,h*.6);x-=gx*d;y-=gy*d;z-=gz*d}
  }
  P[v*3]=x;P[v*3+1]=y;P[v*3+2]=z;Nn[v*3]=gx;Nn[v*3+1]=gy;Nn[v*3+2]=gz;
  const r=h*3.2;AO[v]=.6+.4*clamp(f(x+gx*r,y+gy*r,z+gz*r)/r*1.15);
 }
 return {P,N:Array.from(Nn),AO:Array.from(AO),T};
}
// Tô màu: mỗi lớp là hàm f>0 ở vùng cần tô; tam giác bị cắt đúng đường f=0 nên cạnh sắc nét
function paint(mesh,base,layers,opt={}){
 const P=mesh.P.slice(),N=mesh.N.slice(),AO=mesh.AO.slice(),X=mesh.X?mesh.X.map(a=>a.slice()):[];
 let tris=[];for(let i=0;i<mesh.T.length;i+=3)tris.push([mesh.T[i],mesh.T[i+1],mesh.T[i+2],0]);
 const colors=[base];
 for(const L of layers){
  const tag=colors.push(L.c)-1,val=[],cut=new Map(),out=[];
  const at=v=>val[v]??(val[v]=L.f(P[v*3],P[v*3+1],P[v*3+2],X,v));
  const mid=(a,b)=>{
   if(a>b){const s=a;a=b;b=s}const key=a*1e6+b;let m=cut.get(key);if(m!==undefined)return m;
   const fa=at(a),fb=at(b),t=clamp(fa/(fa-fb),.02,.98);m=P.length/3;
   for(let k=0;k<3;k++){P.push(P[a*3+k]+(P[b*3+k]-P[a*3+k])*t);N.push(N[a*3+k]+(N[b*3+k]-N[a*3+k])*t)}
   AO.push(AO[a]+(AO[b]-AO[a])*t);for(const q of X)q[m]=q[a]+(q[b]-q[a])*t;val[m]=0;cut.set(key,m);return m;
  };
  for(const tr of tris){
   const s=[at(tr[0])>0,at(tr[1])>0,at(tr[2])>0],n=s[0]+s[1]+s[2];
   if(n===0){out.push(tr);continue}if(n===3){out.push([tr[0],tr[1],tr[2],tag]);continue}
   const i=n===1?s.indexOf(true):s.indexOf(false),a=tr[i],b=tr[(i+1)%3],c=tr[(i+2)%3],ab=mid(a,b),ac=mid(a,c);
   const one=n===1?tag:tr[3],two=n===1?tr[3]:tag;
   out.push([a,ab,ac,one],[ab,b,c,two],[ab,c,ac,two]);
  }
  tris=out;
 }
 const rgb=colors.map(c=>[parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255]);
 const R={position:[],normal:[],color:[],index:[],source:[]},seen=new Map(),grain=opt.grain??.045;
 for(const tr of tris){
  for(let k=0;k<3;k++){
   const v=tr[k],key=v*64+tr[3];let id=seen.get(key);
   if(id===undefined){
    id=R.position.length/3;seen.set(key,id);R.source.push(v);
    const x=P[v*3],y=P[v*3+1],z=P[v*3+2],h=Math.sin(x*91.7+y*47.3+z*73.1)*43758.5;
    const shade=AO[v]*(1+(h-Math.floor(h)-.5)*grain)*(opt.shade?opt.shade(x,y,z):1),c=rgb[tr[3]],l=Math.hypot(N[v*3],N[v*3+1],N[v*3+2])||1;
    R.position.push(x,y,z);R.normal.push(N[v*3]/l,N[v*3+1]/l,N[v*3+2]/l);
    R.color.push(clamp(c[0]*shade),clamp(c[1]*shade),clamp(c[2]*shade));
   }
   R.index.push(id);
  }
 }
 R.fields=X;
 return R;
}
return {clamp,smooth,smin,smax,ellipsoid,capsule,loft,polygonize,paint};
})();
