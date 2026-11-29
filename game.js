// Âm thanh, tiệm súng, nhiệm vụ, cảnh sát, luật chơi
let ac=null,muted=false;
function beep(f,dur=.1,type='sine',vol=.08,slide=0,delay=0){
 if(!ac||muted)return;const t=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f+slide,t+dur);
 v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+dur);
}
let party=0;
function celebrate(){party=1;[523,659,784,1047].forEach((f,i)=>beep(f,.18,'triangle',.1,0,i*.09))}
function hint(){
 let t='';
 if(P.car)t=Math.abs(P.car.v)<60?'Bấm Xe (E) để xuống':'Giữ Phanh (phím cách) để giảm tốc';
 else if(cars.some(c=>!c.police&&dist(c,P)<55))t='Bấm Xe (E) để lên xe';
 else if(dist(P,SHOP)<50)t='Bấm Mua (Q) để vào tiệm';
 else if(P.dance)t='Bấm Múa (B) để dừng';
 if($('hint').textContent!==t)$('hint').textContent=t;$('hint').hidden=!t||!running;
}
let paused=false;
function toggleHelp(){
 const open=$('help').hidden;if(open){paused=running;running=false;keys={}}else if(paused)running=true;
 $('help').hidden=!open;
}
const SHOP={x:B*4+R+7,y:B*4+R+68};
const GUNS={pistol:{name:'Súng lục',price:300,wait:.45,range:340,spread:11,len:4},smg:{name:'Tiểu liên',price:900,wait:.13,range:320,spread:11,len:6.5},shotgun:{name:'Súng săn',price:1500,wait:.9,range:190,spread:30,len:9}};
let owned,gun,armor,cool=0,hold=0,threat=false,shots=[];
function hurt(n){const a=Math.min(armor,n);armor-=a;P.hp-=n-a}
function shopList(){
 $('wallet').textContent=`Bạn có $${money}`;$('items').textContent='';
 const row=(label,right,off,act)=>{const b=document.createElement('button');b.innerHTML=`<span>${label}</span><span>${right}</span>`;b.disabled=off;b.style.opacity=off?.5:1;b.onclick=()=>{act();shopList()};$('items').appendChild(b)};
 for(const[k,w]of Object.entries(GUNS))row(w.name,gun===k?'Đang cầm':owned[k]?'Chọn':'$'+w.price,!owned[k]&&money<w.price,()=>{if(!owned[k]){money-=w.price;owned[k]=true;beep(520,.2,'square',.06,260)}gun=k});
 row('Áo giáp','$400',money<400||armor>=100,()=>{money-=400;armor=100});
 row('Hồi máu','$100',money<100||P.hp>=100,()=>{money-=100;P.hp=100});
}
function toggleShop(){
 if($('shop').hidden){
  if(!running)return;
  if(P.car||dist(P,SHOP)>50)return say('Đi bộ tới vòng xanh trước Tiệm Súng');
  if(wanted)return say('Tiệm đóng cửa khi bạn đang bị truy nã');
  running=false;keys={};shopList();$('shop').hidden=false;
 }else{$('shop').hidden=true;running=true}
}
function clear(a,b){const n=Math.ceil(dist(a,b)/12);for(let i=1;i<n;i++)if(hitWall(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,1))return false;return true}
function fire(){
 if(P.car)return say('Xuống xe mới bắn được');
 if(!gun)return say('Bạn chưa có súng. Ghé Tiệm Súng');
 if(cool>0)return;const w=GUNS[gun],fx=Math.cos(P.a),fy=Math.sin(P.a);cool=w.wait;P.dance=false;P.shooting=.5;
 let best=null,near=w.range;
 for(const t of peds.concat(cars)){if(t.down>0)continue;const dx=t.x-P.x,dy=t.y-P.y,along=dx*fx+dy*fy,side=Math.abs(dy*fx-dx*fy);
  if(along>0&&along<near&&side<(t.type?w.spread+8:w.spread)&&clear(P,t)){best=t;near=along}}
 let len=best?near:0;if(!best)while(len<w.range&&!hitWall(P.x+fx*(len+10),P.y+fy*(len+10),1))len+=10;
 shots.push([P.x+fx*12,P.y+fy*12,P.x+fx*len,P.y+fy*len]);beep(gun==='shotgun'?120:220,.12,'sawtooth',.12,-150);
 if(best){if(best.type){best.hp=Math.max(0,best.hp-(gun==='shotgun'?35:15));if(best.police)crime(1)}else{best.down=6;best.aim=false;crime(1)}}
 if(!wanted&&peds.some(p=>p.cop&&!p.down&&dist(p,P)<300))crime(1);
}
function arrest(){
 const fine=Math.ceil(money*.3);money-=fine;wanted=0;hold=0;if(P.car)P.car.v=0;say(`Bạn đã đầu hàng, nộp phạt $${fine}`);
}
function say(t){$('msg').textContent=t;$('msg').hidden=false;msgT=2.5}
function newJob(carry){
 let t;do{t={x:road(),y:road()}}while(dist(t,P)<700);
 job={...t,carry,time:carry?Math.ceil(dist(t,P)/90)+12:0};
}
function reset(){
 P={x:B*4+R/2,y:B*4+R/2+40,a:0,car:null,hp:100};
 cars=[{x:P.x+50,y:P.y-18,a:0,v:0,type:'mpv',color:'#b91c1c',hp:100,cool:0},{x:P.x-34,y:P.y-30,a:0,v:0,type:'bike',color:'#d9a38f',hp:100,cool:0}];
 for(let i=0;i<34;i++)cars.push(traffic(pick(['#2ec4b6','#ffb627','#f6f1e4','#9b5de5','#4895ef'])));
 peds=Array.from({length:64},walker).concat(Array.from({length:8},officer));
 money=500;owned={};gun=null;armor=0;hold=0;shots=[];wanted=0;calm=0;jobs=0;newJob(false);
}
function crime(n){
 const before=wanted;wanted=Math.min(5,wanted+n);calm=0;
 if(wanted>before)say('Bị truy nã '+'★'.repeat(wanted));
}
function use(){
 if(P.car){
  const c=P.car;if(Math.abs(c.v)>60){say('Giảm tốc rồi mới xuống xe');return}
  for(const s of[-1,1,0]){const a=c.a+(s?s*Math.PI/2:Math.PI),r=s?30:40,x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;
   if(!hitWall(x,y,8)){P.x=x;P.y=y;c.v=0;P.car=null;return}}
 }else{
  const c=cars.filter(c=>!c.police&&dist(c,P)<55).sort((a,b)=>dist(a,P)-dist(b,P))[0];
  if(!c)return say('Đứng gần một chiếc xe hơn');
  if(c.ai){c.ai=false;crime(1)}
  P.car=c;
 }
}
function move(c,dt){
 const x=c.x+Math.cos(c.a)*c.v*dt,y=c.y+Math.sin(c.a)*c.v*dt;
 if(hitWall(x,y,14)){const s=Math.abs(c.v);c.v*=-.35;return s}
 c.x=x;c.y=y;return 0;
}
function over(reason){
 running=false;$('start').hidden=false;
 $('start').querySelector('p').textContent=`${reason} Bạn kiếm được $${money} qua ${jobs} đơn hàng.`;
 $('go').textContent='Chơi lại';
}
function update(dt){
 cool-=dt;P.shooting=Math.max(0,(P.shooting||0)-dt);
 const sx=P.x,sy=P.y;if(keys.fire)fire();
 const f=(keys.up?1:0)-(keys.down?1:0),t=(keys.right?1:0)-(keys.left?1:0),c=P.car;
 if(c){
  c.v+=f*(f>0?320:240)*dt;c.v*=Math.pow(keys.brake?.04:.55,dt);c.v=Math.max(-140,Math.min(430,c.v));
  c.a+=t*2.8*dt*Math.max(-1,Math.min(1,c.v/130));
  const impact=move(c,dt);if(impact>150){c.hp-=impact/22;P.hp-=impact/60}
  P.x=c.x;P.y=c.y;P.a=c.a;
 }else{
  P.a+=t*3.6*dt;
  const sp=keys.run&&f>0?235:110,x=P.x+Math.cos(P.a)*f*sp*dt,y=P.y+Math.sin(P.a)*f*sp*dt;
  if(!hitWall(x,P.y,8))P.x=x;if(!hitWall(P.x,y,8))P.y=y;
 }
 if(keys.jump&&!c&&!(P.jump>0)){P.jump=.6;P.dance=false;beep(300,.2,'sine',.08,400)}
 if(c||f||t)P.dance=false;
 P.jump=Math.max(0,(P.jump||0)-dt);P.wave=keys.wave&&!c?.2:0;
 // cảnh sát
 const cops=cars.filter(c=>c.police);
 if(cops.length<wanted){
  const n=traffic('#f8fafc',true);if(dist(n,P)>400&&dist(n,P)<750){n.ai=false;cars.push(n)}
 }
 let seen=false;
 for(const o of cars){
  o.cool-=dt;
  if(o===P.car)continue;
  if(o.police&&wanted){
   const d=dist(o,P);if(d<520)seen=true;
   if(o.out&&d>270){o.out=false;for(const q of peds)if(q.from===o)q.gone=true}
   if(!o.out&&d<140&&clear(o,P)){
    o.out=true;o.v=0;const side=o.a+Math.PI/2;let x=o.x+Math.cos(side)*22,y=o.y+Math.sin(side)*22;if(hitWall(x,y,6)){x=o.x;y=o.y}
    peds.push({x,y,a:Math.atan2(P.y-y,P.x-x),down:0,c:'#2447a8',cop:true,extra:true,from:o,cool:1.2});say('Đứng yên! Cảnh sát đây!');
   }
   if(o.out){o.v=0;continue}
   // đi từ ngã tư này sang ngã tư kế tiếp để tránh nhà
   const near=v=>Math.max(0,Math.min(N,Math.round((v-R/2)/B)))*B+R/2;
   if(!o.goal)o.goal={x:near(o.x),y:near(o.y)};
   else if(dist(o,o.goal)<35){
    const q=o.goal;
    o.goal=[[B,0],[-B,0],[0,B],[0,-B]].map(([x,y])=>({x:q.x+x,y:q.y+y})).filter(n=>n.x>0&&n.y>0&&n.x<W&&n.y<W).sort((a,b)=>dist(a,P)-dist(b,P))[0];
   }
   let tx=o.goal.x,ty=o.goal.y;
   if(d<130){tx=P.x;ty=P.y;o.goal=null}
   const want=Math.atan2(ty-o.y,tx-o.x),diff=Math.atan2(Math.sin(want-o.a),Math.cos(want-o.a));
   o.a+=Math.max(-4*dt,Math.min(4*dt,diff));
   o.v+=((Math.abs(diff)>1?70:135+wanted*14)-o.v)*Math.min(1,3*dt);
   if(move(o,dt)){o.a+=rnd(-1.5,1.5);o.goal=null}
  }else if(o.ai){
   const ahead={x:o.x+Math.cos(o.a)*55,y:o.y+Math.sin(o.a)*55};
   const stop=dist(ahead,P)<35||cars.some(q=>q!==o&&dist(ahead,q)<26);
   o.v+=((stop?0:110)-o.v)*Math.min(1,4*dt);
   o.x+=Math.cos(o.a)*o.v*dt;o.y+=Math.sin(o.a)*o.v*dt;
   if(o.x<30||o.y<30||o.x>W-30||o.y>W-30){ // quay đầu
    o.a+=Math.PI;const h=Math.abs(Math.cos(o.a))>.5,d=Math.sign(h?Math.cos(o.a):Math.sin(o.a));
    if(h){o.y+=d*44;o.x=Math.max(31,Math.min(W-31,o.x))}else{o.x-=d*44;o.y=Math.max(31,Math.min(W-31,o.y))}
   }
  }
  // va chạm với xe của người chơi
  if(P.car&&dist(o,P.car)<30){
   const a=Math.atan2(o.y-P.y,o.x-P.x),s=Math.abs(P.car.v);
   const x=P.car.x-Math.cos(a)*4,y=P.car.y-Math.sin(a)*4;if(!hitWall(x,y,14)){P.car.x=x;P.car.y=y}
   if(s>120){P.car.hp-=s/40;P.car.v*=.5;if(o.police&&o.cool<0){crime(1);o.cool=3}}
  }
 }
 if(!wanted)cars=cars.filter(c=>!c.police||c===P.car);
 else{calm=seen?0:calm+dt;if(calm>8){wanted=0;say('Đã thoát truy nã')}}
 threat=false;P.moving=dt>0&&Math.hypot(P.x-sx,P.y-sy)/dt>25;
 for(let i=0;i<peds.length;i++){
  const p=peds[i];
  if(p.down>0){p.down-=dt;if(p.down<=0){if(p.extra)p.gone=true;else peds[i]=p.cop?officer():walker()}continue}
  if(p.cop){
   const d=dist(p,P);
   if(wanted&&d<330){
    p.chase=true;p.scare=p.wait=p.wave=0;p.dance=false;p.a=Math.atan2(P.y-p.y,P.x-p.x);
    if(d>75){const x=p.x+Math.cos(p.a)*105*dt,y=p.y+Math.sin(p.a)*105*dt;if(!hitWall(x,p.y,6))p.x=x;if(!hitWall(p.x,y,6))p.y=y}
    p.aim=d<230&&clear(p,P);p.cool=(p.cool??1.2)-dt;
    if(p.aim){
     if(d<170)threat=true;
     if(P.moving&&p.cool<0){p.cool=1.1;shots.push([p.x+Math.cos(p.a)*12,p.y+Math.sin(p.a)*12,P.x+rnd(-9,9),P.y+rnd(-9,9)]);beep(200,.1,'sawtooth',.07,-130);
      if(Math.random()<.6){if(P.car)P.car.hp-=5;hurt(P.car?2:6)}}
    }
    if(P.car&&Math.abs(P.car.v)>70&&d<20){p.down=6;p.aim=false;crime(1)}
    continue;
   }
   p.aim=false;
   if(p.extra){if(!wanted||d>600)p.gone=true;continue}
   if(p.chase){peds[i]=officer();continue}
  }
  p.scare=Math.max(0,(p.scare||0)-dt);p.wait=Math.max(0,(p.wait||0)-dt);p.wave=Math.max(0,(p.wave||0)-dt);
  if(!p.cop&&P.car&&Math.abs(P.car.v)>90&&dist(p,P)<130){ // né xe: chạy ra xa dọc vỉa hè
   if(Math.abs(Math.cos(p.a))>.5)p.a=p.x>P.x?0:Math.PI;else p.a=p.y>P.y?Math.PI/2:-Math.PI/2;
   p.scare=1.5;p.wait=p.wave=0;
  }else if(!p.scare&&!p.wait){
   if(!P.car&&dist(p,P)<70&&Math.random()<dt*.8){p.wait=p.wave=2}
   else if(Math.random()<dt*.05)p.wait=rnd(1,4);
  }
  p.dance=P.dance&&!p.scare&&dist(p,P)<110;
  const sp=p.scare?95:p.wait||p.dance?0:30;
  p.x+=Math.cos(p.a)*sp*dt;p.y+=Math.sin(p.a)*sp*dt;
  if(p.x<20||p.y<20||p.x>W-20||p.y>W-20)p.a+=Math.PI;
  if(P.car&&Math.abs(P.car.v)>70&&dist(p,P)<20){p.down=6;beep(110,.25,'square',.1,-60);crime(1)}
 }
 peds=peds.filter(p=>!p.gone);
 hold=threat&&!P.moving&&!keys.fire?hold+dt:0;P.scare=hold>0&&!P.car?.2:0;
 if(hold>0){$('msg').textContent=`Giơ tay lên! Đầu hàng sau ${Math.ceil(4-hold)} giây, chạy để thoát`;$('msg').hidden=false;msgT=.2;if(hold>=4)arrest()}
 if(P.car&&P.car.hp<=0){P.car.color='#444';P.car.v=0;P.car.hp=0;P.hp-=8*dt;if(msgT<=0)say('Xe hỏng! Xuống xe ngay')}
 else if(!wanted)P.hp=Math.min(100,P.hp+2*dt);
 if(job.carry){job.time-=dt;if(job.time<=0){say('Trễ giờ, mất đơn hàng');newJob(false)}}
 if(dist(job,P)<55){
  if(job.carry){const pay=150+Math.round(job.time)*5;money+=pay;jobs++;celebrate();say('Giao xong +$'+pay);newJob(false)}
  else{say('Đã lấy hàng, giao ngay!');beep(660,.2,'triangle',.1,330);newJob(true)}
 }
 if(msgT>0&&(msgT-=dt)<=0)$('msg').hidden=true;
 if(P.hp<=0)over(wanted?'Bạn đã bị bắt.':'Bạn đã bất tỉnh.');
}
