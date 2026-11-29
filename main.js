// Vòng lặp, bàn phím, nút bấm, khởi động game (nạp cuối cùng)
function loop(now){
 const dt=Math.min(.033,(now-last)/1000||0);last=now;
 requestAnimationFrame(loop);if(running)update(dt);draw(now);
}
const map={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'brake',KeyE:'use',ShiftLeft:'run',ShiftRight:'run',KeyJ:'jump',KeyV:'wave',KeyB:'dance',KeyF:'fire',KeyQ:'shop'};
addEventListener('keydown',e=>{const k=map[e.code];if(!k||!running)return;e.preventDefault();if(k==='shop'){if(!e.repeat)toggleShop()}else if(k==='use'){if(!e.repeat)use()}else if(k==='dance'){if(!e.repeat&&!P.car)P.dance=!P.dance}else keys[k]=true});
addEventListener('keyup',e=>{if(map[e.code])keys[map[e.code]]=false});
addEventListener('blur',()=>keys={});
for(const b of document.querySelectorAll('[data-k]')){
 const k=b.dataset.k,off=()=>keys[k]=false;
 b.onpointerdown=e=>{e.preventDefault();if(!running)return;if(k==='shop')toggleShop();else if(k==='use')use();else if(k==='dance'){if(!P.car)P.dance=!P.dance}else keys[k]=true};
 b.onpointerup=b.onpointercancel=b.onpointerleave=off;
}
$('helpBtn').onclick=$('close').onclick=()=>{toggleHelp();document.activeElement.blur()};
$('leave').onclick=()=>{toggleShop();$('leave').blur()};
addEventListener('keydown',e=>{if(!$('shop').hidden&&!e.repeat&&(e.code==='KeyQ'||e.code==='Escape')){e.stopImmediatePropagation();toggleShop()}});
$('sky').onclick=()=>{nextSky();$('sky').blur()};
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!e.repeat)nextSky()});
function nextView(){camView=(camView+1)%3;$('view').textContent='Góc nhìn: '+['sau lưng','gần','mặt trước'][camView]}
$('view').onclick=()=>{nextView();$('view').blur()};
addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat)nextView()});
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'Âm: tắt':'Âm: bật';$('mute').blur()};
addEventListener('keydown',e=>{if($('start').hidden&&(e.code==='KeyH'||(e.code==='Escape'&&!$('help').hidden)))toggleHelp()});
$('go').onclick=()=>{try{ac=ac||new AudioContext();ac.resume()}catch(e){}reset();camA=P.a;keys={};$('shop').hidden=true;$('start').hidden=true;$('go').blur();running=true};
reset();camA=P.a;
// dựng sẵn mọi kiểu người trước khi chơi để không bị khựng giữa chừng
async function boot(){
 const go=$('go'),all=[HERO,KEEPER,...CIVS,...COPS,...RIDERS];go.disabled=true;
 for(let i=0;i<all.length;i++){go.textContent=`Đang dựng nhân vật ${i+1}/${all.length}`;await new Promise(r=>setTimeout(r,20));HB.assemble(all[i],false);HB.assemble(all[i],true)}
 hero=personMesh(null,true);scene.add(hero);
 keeper=personMesh(null,false,false,KEEPER);keeper.position.set(keeperAt.x,0,keeperAt.y);keeper.rotation.y=Math.PI;scene.add(keeper);
 go.disabled=false;go.textContent='Bắt đầu chơi';requestAnimationFrame(loop);
}
boot();
