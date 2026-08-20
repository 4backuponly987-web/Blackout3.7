(()=>{'use strict';
const $=id=>document.getElementById(id),c=$('game'),ctx=c.getContext('2d'),W=720,H=1280,STEER_Y=.90*H;

const CAR_SKINS={
 red:{name:'Redline',cost:0,req:null,color:'#ff5f76',roof:'#20283a'},
 blue:{name:'Midnight',cost:450,req:'near10',color:'#4d8dff',roof:'#17233c'},
 lime:{name:'Acid',cost:800,req:'score5k',color:'#59e08b',roof:'#163028'},
 taxi:{name:'Night Taxi',cost:1200,req:'near50',color:'#ffd166',roof:'#202020'},
 white:{name:'Ghost',cost:1800,req:'score15k',color:'#e8edf7',roof:'#293343'},
 purple:{name:'Ultraviolet',cost:2800,req:'dark30',color:'#9b68ff',roof:'#271a42'},
 gold:{name:'Gold Rush',cost:4500,req:'score30k',color:'#f4c84a',roof:'#3b3014'}
};
const TRACK_SKINS={
 asphalt:{name:'Asphalt',cost:0,req:null,road:'#20252e',edge:'#ffffff',center:'rgba(255,255,255,.12)'},
 forest:{name:'Forest Run',cost:700,req:'survive45',road:'#1b2420',edge:'#b7c9b1',center:'rgba(220,255,220,.11)'},
 desert:{name:'Desert Night',cost:1100,req:'score10k',road:'#2b2720',edge:'#dfc48c',center:'rgba(255,232,168,.12)'},
 city:{name:'City Blacktop',cost:1600,req:'near100',road:'#252731',edge:'#a9c9ff',center:'rgba(184,221,255,.12)'},
 snow:{name:'Snow Pass',cost:2400,req:'survive75',road:'#313945',edge:'#dcecff',center:'rgba(255,255,255,.16)'},
 neon:{name:'Neon Highway',cost:3600,req:'score25k',road:'#171526',edge:'#8a6cff',center:'rgba(53,208,178,.18)'}
};
const CHALLENGES=[
 {id:'near10',name:'Close Call',desc:'Get 10 near misses total.',key:'near',goal:10,reward:150},
 {id:'near50',name:'Thread the Needle',desc:'Get 50 near misses total.',key:'near',goal:50,reward:350},
 {id:'near100',name:'No Fear',desc:'Get 100 near misses total.',key:'near',goal:100,reward:700},
 {id:'score5k',name:'Night Driver',desc:'Reach a best score of 5,000.',key:'best',goal:5000,reward:200},
 {id:'score10k',name:'Black Road',desc:'Reach a best score of 10,000.',key:'best',goal:10000,reward:350},
 {id:'score15k',name:'Deep Dark',desc:'Reach a best score of 15,000.',key:'best',goal:15000,reward:500},
 {id:'score25k',name:'Blind Faith',desc:'Reach a best score of 25,000.',key:'best',goal:25000,reward:900},
 {id:'score30k',name:'Night Legend',desc:'Reach a best score of 30,000.',key:'best',goal:30000,reward:1200},
 {id:'survive45',name:'Long Haul',desc:'Survive 45 seconds in one run.',key:'runTime',goal:45,reward:250},
 {id:'survive75',name:'Endurance',desc:'Survive 75 seconds in one run.',key:'runTime',goal:75,reward:600},
 {id:'dark30',name:'Blackout',desc:'Drive 30 seconds in darkness in one run.',key:'dark',goal:30,reward:700},
 {id:'multi3',name:'Risk Taker',desc:'Reach a ×3.0 darkness multiplier.',key:'multi',goal:3,reward:450}
];
let prog=(()=>{try{return Object.assign({coins:0,ownedCars:['red'],ownedTracks:['asphalt'],car:'red',track:'asphalt',claimed:[],near:0,maxRunTime:0,maxDark:0,maxMulti:1},JSON.parse(localStorage.getItem('blackoutProgV3R')||'{}'))}catch(_){return{coins:0,ownedCars:['red'],ownedTracks:['asphalt'],car:'red',track:'asphalt',claimed:[],near:0,maxRunTime:0,maxDark:0,maxMulti:1}}})();
let runTime=0,nearStreak=0;
function saveProg(){localStorage.setItem('blackoutProgV3R',JSON.stringify(prog));const e=$('coins');if(e)e.textContent=prog.coins.toLocaleString()}
function carSkin(){return CAR_SKINS[prog.car]||CAR_SKINS.red}
function trackSkin(){return TRACK_SKINS[prog.track]||TRACK_SKINS.asphalt}
function challengeValue(q){if(q.key==='near')return prog.near||0;if(q.key==='best')return best;if(q.key==='runTime')return prog.maxRunTime||0;if(q.key==='dark')return prog.maxDark||0;if(q.key==='multi')return prog.maxMulti||1;return 0}
function checkChallenges(){
 CHALLENGES.forEach(q=>{if(!prog.claimed.includes(q.id)&&challengeValue(q)>=q.goal){prog.claimed.push(q.id);prog.coins+=q.reward;showToast(q.name+' +'+q.reward+' coins')}});
 saveProg()
}
function showToast(text){const host=document.querySelector('.game'),e=document.createElement('div');e.className='near-pop';e.textContent=text;host.appendChild(e);setTimeout(()=>e.remove(),850)}
function reqDone(id){return !id||prog.claimed.includes(id)}
function renderGarage(){
 const cars=$('carShop'),tracks=$('trackShop');cars.innerHTML='';tracks.innerHTML='';
 Object.entries(CAR_SKINS).forEach(([k,v])=>{
   const owned=prog.ownedCars.includes(k),unlocked=reqDone(v.req),can=unlocked&&prog.coins>=v.cost;
   const d=document.createElement('div');d.className='shop-card'+(prog.car===k?' selected':'');
   d.innerHTML=`<div class="shop-preview"><div style="width:34px;height:62px;border-radius:7px;background:${v.color};border:2px solid white;position:relative"><i style="position:absolute;left:7px;right:7px;top:12px;height:20px;background:${v.roof}"></i></div></div><b>${v.name}</b><small>${owned?'Owned':unlocked?v.cost+' coins':'Complete '+CHALLENGES.find(q=>q.id===v.req).name}</small><button class="shop-action ${!owned&&can?'buy':''}" ${!owned&&!can?'disabled':''}>${owned?(prog.car===k?'SELECTED':'USE'):(can?'BUY':'LOCKED')}</button>`;
   d.querySelector('button').onclick=()=>{if(owned)prog.car=k;else if(can){prog.coins-=v.cost;prog.ownedCars.push(k);prog.car=k}saveProg();renderGarage()};cars.appendChild(d)
 });
 Object.entries(TRACK_SKINS).forEach(([k,v])=>{
   const owned=prog.ownedTracks.includes(k),unlocked=reqDone(v.req),can=unlocked&&prog.coins>=v.cost;
   const d=document.createElement('div');d.className='shop-card'+(prog.track===k?' selected':'');
   d.innerHTML=`<div class="shop-preview"><div style="width:86%;height:56px;background:${v.road};border-left:4px solid ${v.edge};border-right:4px solid ${v.edge};position:relative"><i style="position:absolute;left:50%;top:0;bottom:0;border-left:3px dashed ${v.center}"></i></div></div><b>${v.name}</b><small>${owned?'Owned':unlocked?v.cost+' coins':'Complete '+CHALLENGES.find(q=>q.id===v.req).name}</small><button class="shop-action ${!owned&&can?'buy':''}" ${!owned&&!can?'disabled':''}>${owned?(prog.track===k?'SELECTED':'USE'):(can?'BUY':'LOCKED')}</button>`;
   d.querySelector('button').onclick=()=>{if(owned)prog.track=k;else if(can){prog.coins-=v.cost;prog.ownedTracks.push(k);prog.track=k}saveProg();renderGarage()};tracks.appendChild(d)
 })
}
function renderChallenges(){
 const list=$('challengeList');
 if(!list)return;
 list.innerHTML='';
 const rewardsFor=id=>{
   const rewards=[];
   Object.values(CAR_SKINS).forEach(v=>{if(v.req===id)rewards.push('Car: '+v.name)});
   Object.values(TRACK_SKINS).forEach(v=>{if(v.req===id)rewards.push('Track: '+v.name)});
   return rewards;
 };
 CHALLENGES.forEach(q=>{
   const val=challengeValue(q),done=prog.claimed.includes(q.id),rewards=rewardsFor(q.id);
   const shown=q.key==='multi'?Math.min(val,q.goal).toFixed(1):Math.floor(Math.min(val,q.goal));
   const goal=q.key==='multi'?Number(q.goal).toFixed(1):q.goal;
   const d=document.createElement('div');
   d.className='challenge-card'+(done?' done':'');
   d.innerHTML=`<div class="challenge-check">${done?'✓':'○'}</div><b>${q.name}</b><small>${q.desc}</small>${rewards.length?`<small class="challenge-unlock">Unlocks ${rewards.join(' + ')}</small>`:''}<div class="progress"><div style="width:${Math.min(100,(val/q.goal)*100)}%"></div></div><div class="challenge-progress-line"><b>${shown} / ${goal}</b><small>+${q.reward} coins</small></div>`;
   list.appendChild(d);
 });
}

function rand(a,b){return a+Math.random()*(b-a)} function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function reset(){score=0;runTime=0;nearStreak=0;car.x=W/2;car.targetX=W/2;roadX=W/2;curve=0;targetCurve=0;speed=310;objs=[];nextSpawn=0;battery=1;headlights=false;overheat=0;darkTime=0;multi=1;weather='clear';weatherTimer=0;shake=0;flash=0;crashing=false;crashT=0;crashSpin=0;crashVX=0;sparks=[];running=true;paused=false;$('gameOver').classList.add('hidden');$('pauseOverlay').classList.add('hidden');$('startOverlay').classList.add('hidden');spawnAhead();updateHud();last=performance.now()}
function updateHud(){$('score').textContent=Math.floor(score);$('best').textContent=Math.floor(best);$('multi').textContent='×'+multi.toFixed(1);$('coins').textContent=prog.coins.toLocaleString();$('batteryFill').style.width=(battery*100)+'%';$('batteryFill').style.background=battery<.25?'#ff5f76':'#ffd166'}
function roadCenterAt(y){const rel=(H-y)/H;return roadX+curve*rel*rel*390}
function spawnAhead(){
 while(nextSpawn<1900){
   const y=-nextSpawn-110;
   const rc=roadCenterAt(Math.max(0,y));
   const early=score<700;
   const r=Math.random();

   if(early){
     if(r<.48){
       const laneOffset=rand(-roadWidth*.24,roadWidth*.24);
       objs.push({
         type:'car',
         x:rc+laneOffset,
         laneOffset,
         y,w:42,h:78,
         vy:rand(80,135),
         passed:false,
         kind:Math.random()<.2?'van':Math.random()<.25?'sport':'sedan'
       });
     }else if(r<.60){
       const side=Math.random()<.5?-1:1;
       const laneOffset=side*roadWidth*.30;
       objs.push({
         type:'barrier',
         x:rc+laneOffset,
         laneOffset,
         y,w:56,h:56,
         vy:0,
         passed:false
       });
     }
     nextSpawn+=rand(260,390);
   }else{
     if(r<.58){
       const laneOffset=rand(-roadWidth*.27,roadWidth*.27);
       objs.push({
         type:'car',
         x:rc+laneOffset,
         laneOffset,
         y,w:42,h:78,
         vy:rand(75,145),
         passed:false,
         kind:Math.random()<.2?'van':Math.random()<.25?'sport':'sedan'
       });
     }else if(r<.72){
       const side=Math.random()<.5?-1:1;
       const laneOffset=side*roadWidth*.30;
       objs.push({
         type:'barrier',
         x:rc+laneOffset,
         laneOffset,
         y,w:58,h:58,
         vy:0,
         passed:false
       });
     }
     nextSpawn+=rand(220,340);
   }
 }
}
function lightVisible(){return headlights&&overheat<=0}
function hit(o){const ax=car.x-car.w/2,ay=car.y-car.h/2,bx=o.x-o.w/2,by=o.y-o.h/2;return ax<bx+o.w&&ax+car.w>bx&&ay<by+o.h&&ay+car.h>by}
function crash(){
 if(crashing||!running)return;
 crashing=true;
 crashT=0;
 running=false;
 paused=false;
 shake=.75;
 flash=.16;
 crashSpin=rand(-5.5,5.5);
 crashVX=rand(-230,230);

 for(let i=0;i<34;i++){
   sparks.push({
     x:car.x+rand(-18,18),
     y:car.y+rand(-25,25),
     vx:rand(-260,260),
     vy:rand(-220,80),
     life:rand(.35,.8)
   });
 }

 if(score>best){
   best=score;
   localStorage.setItem('blackoutBest',String(best));
 }
 if(navigator.vibrate)navigator.vibrate([35,55,45,40,30]);
}

function finishCrash(){
 crashing=false;
 const runCoins=Math.max(3,Math.floor(score/650));
 prog.coins+=runCoins;
 prog.maxRunTime=Math.max(prog.maxRunTime||0,runTime);
 prog.maxDark=Math.max(prog.maxDark||0,darkTime);
 prog.maxMulti=Math.max(prog.maxMulti||1,multi);
 checkChallenges();
 $('finalText').textContent='Distance '+Math.floor(score)+' • Best '+Math.floor(best)+' • +'+runCoins+' coins';
 $('gameOver').classList.remove('hidden');
}

function update(dt){
 if(crashing){
   crashT+=dt;
   car.x+=crashVX*dt;
   crashVX*=Math.max(0,1-dt*1.8);
   crashSpin*=Math.max(0,1-dt*.9);

   for(const s of sparks){
     s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=520*dt;s.life-=dt;
   }
   sparks=sparks.filter(s=>s.life>0);
   flash=Math.max(0,flash-dt);

   if(crashT>.95)finishCrash();
   return;
 }
 if(!running||paused)return;runTime+=dt;speed=Math.min(720,speed+dt*(score<900?5.5:8.5));if(Math.random()<dt*.20)targetCurve=rand(-1.65,1.65);curve+=(targetCurve-curve)*dt*1.15;roadX=clamp(roadX+curve*16*dt,W*.34,W*.66);car.x+=(car.targetX-car.x)*Math.min(1,dt*12);const center=roadCenterAt(car.y);
 const roadEdge=roadWidth*.43;
 if(Math.abs(car.x-center)>roadEdge+car.w*.18){
   crash();return;
 }
if(overheat>0){overheat-=dt;headlights=false} if(headlights&&overheat<=0){battery-=dt/3;darkTime=0;multi=1;if(battery<=0){battery=0;overheat=1.15;headlights=false;if(navigator.vibrate)navigator.vibrate([18,35,18])}}else{battery=Math.min(1,battery+dt/4.4);darkTime+=dt;multi=1+Math.min(2,darkTime/5.5);prog.maxDark=Math.max(prog.maxDark||0,darkTime);prog.maxMulti=Math.max(prog.maxMulti||1,multi)}
weatherTimer+=dt;if(weatherTimer>28){weatherTimer=0;const r=Math.random();weather=r<.3?'rain':r<.5?'fog':r<.68?'storm':'clear';$('message').textContent=weather==='storm'?'Storm — lightning may reveal the road.':weather==='fog'?'Fog — your beam is shorter.':weather==='rain'?'Rain — reflections make distance harder.':'Clear road.'}if(weather==='storm'&&Math.random()<dt*.12)flash=.14;flash=Math.max(0,flash-dt);
const dy=speed*dt;nextSpawn-=dy;for(const o of objs){o.y+=dy-o.vy*dt;const rc=roadCenterAt(o.y);
   if(typeof o.laneOffset!=='number')o.laneOffset=o.x-rc;
   // Keep every obstacle locked to its lane as the road bends.
   o.x=rc+o.laneOffset;if(o.type==='car'&&!o.passed&&o.y>car.y+car.h*.4){o.passed=true;const dx=Math.abs(o.x-car.x);if(dx<78){
 const bonus=Math.round((150+Math.min(nearStreak,6)*30)*multi);
 score+=bonus;nearStreak++;prog.near=(prog.near||0)+1;
 prog.coins+=Math.max(1,Math.floor(bonus/180));
 showToast('NEAR MISS +'+bonus);
 checkChallenges();
 if(navigator.vibrate)navigator.vibrate(7)
}else if(dx>130){nearStreak=0}}if(hit(o)){crash();return}}objs=objs.filter(o=>o.y<H+150);spawnAhead();score+=dy/18*multi;if(score>best){best=score;localStorage.setItem('blackoutBest',String(best))}updateHud()}
function drawRoad(){
 ctx.fillStyle='#05070d';ctx.fillRect(0,0,W,H);
 const skin=trackSkin();
 for(let y=0;y<H;y+=24){
   const rc=roadCenterAt(y),pers=1-(y/H)*.4,half=roadWidth*.5*pers;
   const dist=car.y-y;
   let vis=0;

   // Darkness: only enough road to react at the last second.
   if(y>=car.y-165)vis=1;
   else if(lightVisible()){
     const range=weather==='fog'?340:weather==='rain'?470:610;
     if(dist>0&&dist<range)vis=.20+.80*(1-dist/range);
   }
   if(flash>0)vis=1;

   ctx.globalAlpha=clamp(vis,0,1);
   ctx.fillStyle=skin.road;ctx.fillRect(rc-half,y,half*2,26);
   ctx.fillStyle=skin.edge;ctx.fillRect(rc-half,y,3,26);ctx.fillRect(rc+half-3,y,3,26);
   if((Math.floor(y/48)%2)===0){ctx.globalAlpha=clamp(vis*.65,0,1);ctx.fillStyle=skin.center;ctx.fillRect(rc-3,y,6,24)}
   if(y>=car.y-190){ctx.globalAlpha=.18;ctx.fillStyle=skin.edge;ctx.fillRect(rc-half+5,y,4,5);ctx.fillRect(rc+half-9,y,4,5)}
   ctx.globalAlpha=1;
 }
}
function drawVehicle(o,a){
 ctx.globalAlpha=clamp(a,0,1);

 const x=o.x-o.w/2,y=o.y-o.h/2,w=o.w,h=o.h;

 // body
 ctx.fillStyle=o.kind==='van'?'#8f9aac':o.kind==='sport'?'#7e8798':'#9da8bb';
 ctx.fillRect(x+5,y+6,w-10,h-12);

 // bonnet / roof shape
 ctx.fillStyle=o.kind==='sport'?'#717a8a':'#838fa2';
 ctx.fillRect(x+9,y+14,w-18,h*.34);

 // front/rear glass
 ctx.fillStyle='#182131';
 ctx.fillRect(x+11,y+18,w-22,15);
 ctx.fillRect(x+11,y+h*.48,w-22,17);

 // tyres
 ctx.fillStyle='#05070d';
 ctx.fillRect(x,y+17,6,18);ctx.fillRect(x+w-6,y+17,6,18);
 ctx.fillRect(x,y+h-34,6,18);ctx.fillRect(x+w-6,y+h-34,6,18);

 // tail lights
 ctx.fillStyle='#ff304f';
 ctx.fillRect(x+8,y+h-13,9,6);
 ctx.fillRect(x+w-17,y+h-13,9,6);

 // number plate / bumper detail
 ctx.fillStyle='rgba(255,255,255,.55)';
 ctx.fillRect(x+w*.38,y+h-9,w*.24,3);

 ctx.globalAlpha=1;
}

function drawObjects(){
 for(const o of objs){
   const dist=Math.abs(o.y-car.y);
   let a=0;

   if(lightVisible()){
     const range=weather==='fog'?330:weather==='rain'?450:560;
     if(dist<range&&o.y<car.y)a=.22+.78*(1-Math.min(1,dist/range));
   }
   if(flash>0)a=1;

   if(o.type==='car'){
     drawVehicle(o,a);
   }else{
     ctx.globalAlpha=clamp(a,0,1);
     const x=o.x-o.w/2,y=o.y-o.h/2;
     ctx.fillStyle='#ff9b57';
     ctx.fillRect(x,y,o.w,o.h);
     ctx.fillStyle='#fff1bf';
     for(let i=0;i<3;i++)ctx.fillRect(x+8,y+8+i*15,o.w-16,5);
     ctx.globalAlpha=1;
   }

   // Tiny brake-light warning only when dangerously close in darkness.
   if(o.type==='car'&&!lightVisible()&&flash<=0&&o.y<car.y&&dist<125){
     const glow=Math.max(0,1-dist/125);
     const x=o.x-o.w/2,y=o.y-o.h/2;
     ctx.globalAlpha=.10+.28*glow;
     ctx.fillStyle='#ff2447';
     ctx.fillRect(x+8,y+o.h-11,8,5);
     ctx.fillRect(x+o.w-16,y+o.h-11,8,5);
     ctx.globalAlpha=1;
   }
 }
}
function drawLight(){if(!lightVisible())return;ctx.save();ctx.globalCompositeOperation='screen';const topY=weather==='fog'?H*.46:H*.18;const g=ctx.createLinearGradient(0,car.y,0,topY);g.addColorStop(0,'rgba(255,235,160,.28)');g.addColorStop(1,'rgba(255,235,160,.02)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(car.x-34,car.y-40);ctx.lineTo(car.x+34,car.y-40);ctx.lineTo(roadCenterAt(topY)+200,topY);ctx.lineTo(roadCenterAt(topY)-200,topY);ctx.closePath();ctx.fill();ctx.restore()}
function drawCar(){
 const skin=carSkin();
 ctx.save();
 ctx.translate(car.x,car.y);
 if(crashing)ctx.rotate(crashSpin*crashT);
 ctx.fillStyle=skin.color;
 ctx.fillRect(-car.w/2+4,-car.h/2+5,car.w-8,car.h-10);
 ctx.fillStyle=skin.roof;
 ctx.fillRect(-car.w/2+9,-car.h/2+15,car.w-18,23);
 ctx.fillRect(-car.w/2+9,2,car.w-18,19);
 ctx.fillStyle='#05070d';
 ctx.fillRect(-car.w/2,-25,6,18);ctx.fillRect(car.w/2-6,-25,6,18);
 ctx.fillRect(-car.w/2,20,6,18);ctx.fillRect(car.w/2-6,20,6,18);
 ctx.fillStyle='#ff203f';
 ctx.fillRect(-car.w/2+8,car.h/2-12,8,5);
 ctx.fillRect(car.w/2-16,car.h/2-12,8,5);
 ctx.restore();
 for(const s of sparks){ctx.globalAlpha=Math.max(0,s.life/.8);ctx.fillStyle='#ffd166';ctx.fillRect(s.x,s.y,5,5)}
 ctx.globalAlpha=1;
}
function drawWeather(){if(weather==='rain'){ctx.strokeStyle='rgba(180,210,255,.24)';ctx.lineWidth=2;for(let i=0;i<35;i++){const x=(i*97+performance.now()*.25)%W,y=(i*53+performance.now()*.55)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y+18);ctx.stroke()}}if(weather==='fog'){ctx.fillStyle='rgba(210,220,235,.09)';ctx.fillRect(0,0,W,H*.7)}if(flash>0){ctx.fillStyle='rgba(255,255,255,'+(flash/.16*.65)+')';ctx.fillRect(0,0,W,H)}}
function draw(){ctx.save();if(shake>0){shake=Math.max(0,shake-.02);ctx.translate(rand(-8,8)*shake,rand(-8,8)*shake)}drawRoad();drawObjects();drawLight();drawCar();drawWeather();ctx.restore();ctx.fillStyle='rgba(15,22,38,.65)';ctx.fillRect(0,STEER_Y,W,H-STEER_Y);ctx.strokeStyle='rgba(255,255,255,.08)';ctx.beginPath();ctx.moveTo(0,STEER_Y);ctx.lineTo(W,STEER_Y);ctx.stroke()}
function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;try{update(dt);draw()}catch(e){console.error(e)}requestAnimationFrame(loop)}
function pos(e){const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
c.addEventListener('pointerdown',e=>{if(!running||paused)return;e.preventDefault();c.setPointerCapture?.(e.pointerId);const p=pos(e);if(p.y>=STEER_Y){steerPointers.set(e.pointerId,{lastX:p.x});car.targetX=car.x}else{lightPointers.add(e.pointerId);if(overheat<=0)headlights=true}})
c.addEventListener('pointermove',e=>{if(!running||paused)return;const p=pos(e);if(steerPointers.has(e.pointerId)){const s=steerPointers.get(e.pointerId),dx=p.x-s.lastX;car.targetX+=dx*1.15;s.lastX=p.x}})
function release(e){steerPointers.delete(e.pointerId);if(lightPointers.has(e.pointerId)){lightPointers.delete(e.pointerId);headlights=lightPointers.size>0&&overheat<=0}}
c.addEventListener('pointerup',release);c.addEventListener('pointercancel',release);
$('startBtn').onclick=reset;$('againBtn').onclick=reset;$('restartBtn').onclick=reset;
$('garageBtn').onclick=()=>{renderGarage();$('garageOverlay').classList.remove('hidden')};
$('pauseGarageBtn').onclick=()=>{renderGarage();$('garageOverlay').classList.remove('hidden')};
$('pauseChallengesBtn').onclick=()=>{renderChallenges();$('challengeOverlay').classList.remove('hidden')};
$('garageClose').onclick=()=>$('garageOverlay').classList.add('hidden');
$('challengesBtn').onclick=()=>{renderChallenges();$('challengeOverlay').classList.remove('hidden')};
$('challengeClose').onclick=()=>$('challengeOverlay').classList.add('hidden');$('pauseBtn').onclick=()=>{if(!running)return;paused=true;$('pauseOverlay').classList.remove('hidden')};$('resumeBtn').onclick=()=>{paused=false;$('pauseOverlay').classList.add('hidden');last=performance.now()};$('homeBtn').onclick=()=>{paused=true;$('pauseOverlay').classList.remove('hidden')};$('best').textContent=Math.floor(best);$('coins').textContent=prog.coins.toLocaleString();checkChallenges();requestAnimationFrame(loop);
async function setupOffline(){const s=$('offlineState');if(!('serviceWorker'in navigator)){s.textContent='Unavailable';return}try{s.textContent='Preparing…';const reg=await navigator.serviceWorker.register('./sw.js?v=32',{scope:'./',updateViaCache:'none'});await navigator.serviceWorker.ready;try{await reg.update()}catch(_){}if(reg.waiting)reg.waiting.postMessage('SKIP_WAITING');const shell=['./index.html','./app.js','./style.css','./manifest.webmanifest','./icon-192.png','./icon-512.png'];for(const p of shell){try{await fetch(p+'?prime=32',{cache:'reload'})}catch(_){}}await new Promise(r=>setTimeout(r,900));let ok=true;for(const p of shell){if(!(await caches.match(new URL(p,location.href).href,{ignoreSearch:true}))){ok=false;break}}s.textContent=ok?'Ready ✓':'Open online once';if(ok)s.style.color='#35d0b2'}catch(e){console.error(e);s.textContent='Not ready'}}window.addEventListener('load',setupOffline);
})();