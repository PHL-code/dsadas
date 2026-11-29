// Bản đồ, ô phố và các biến chung
const cv=document.getElementById('c'),g=cv.getContext('2d'),$=id=>document.getElementById(id);
const B=360,R=100,N=8,W=N*B+R; // ô phố, bề rộng đường, số ô, cỡ bản đồ
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const blocks=[];
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
 const x=i*B+R,y=j*B+R,s=B-R,park=(i*3+j*5)%7===0,houses=[];
 if(!park)for(let a=0;a<2;a++)for(let b=0;b<2;b++)houses.push({x:x+16+a*(s/2-6),y:y+16+b*(s/2-6),w:s/2-26,h:s/2-26,c:pick(['#e07a5f','#f2cc8f','#81b29a','#8d99ae','#d4a5a5','#6d9dc5'])});
 blocks.push({x,y,s,park,houses});
}
const solid=blocks.flatMap(b=>b.houses);
function hitWall(x,y,r){
 if(x<r||y<r||x>W-r||y>W-r)return true;
 return solid.some(h=>x>h.x-r&&x<h.x+h.w+r&&y>h.y-r&&y<h.y+h.h+r);
}
const road=()=> (Math.random()*(N+1)|0)*B+R/2;
// Xe chạy bên phải theo hướng đi
function traffic(color,police){
 const horiz=Math.random()<.5,d=Math.random()<.5?1:-1,line=road(),pos=rnd(60,W-60);
 return {x:horiz?pos:line-d*22,y:horiz?line+d*22:pos,a:horiz?(d>0?0:Math.PI):d*Math.PI/2,v:0,ai:true,police,color,hp:100,cool:0,type:police?'sedan':pick(['sedan','sedan','mpv','suv','bike','bike'])};
}
const walker=()=>{const v=Math.random()<.5,l=road()+pick([-42,42]),p=rnd(40,W-40);return{x:v?l:p,y:v?p:l,a:v?pick([1,-1])*Math.PI/2:pick([0,Math.PI]),down:0,c:pick(['#fff','#ffd166','#ef476f','#06d6a0'])}};
const officer=()=>Object.assign(walker(),{cop:true,c:'#1e3a8a'});
let P,cars,peds,money,wanted,calm,job,jobs,keys={},running=false,msgT=0,last=0;
