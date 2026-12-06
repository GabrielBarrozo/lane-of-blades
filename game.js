'use strict';
let U=[],proj=[],zones=[],fx=[],parts=[],texts=[],msgs=[],feed=[],corpses=[],splats=[],HEROS=[],P=null;
let time=0,state='pick',wave=0,waveT=8,runeT=120,rune=null,bossT=0,campT=60,teamKills=[0,0],firstBlood=false,pushLane=['mid','mid'],pushT=0,pathBudget=2,winner=-1;
const STR={};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const LANEK=['top','mid','bot'];
const HS=200,HN=Math.ceil(WW/HS),HASH=Array.from({length:HN*HN},()=>[]);
function rehash(){for(const a of HASH)a.length=0;for(const u of U){const cx=Math.max(0,Math.min(HN-1,Math.floor(u.x/HS))),cy=Math.max(0,Math.min(HN-1,Math.floor(u.y/HS)));HASH[cy*HN+cx].push(u)}}
function near(x,y,r,cb){const x0=Math.max(0,Math.floor((x-r)/HS)),x1=Math.min(HN-1,Math.floor((x+r)/HS)),y0=Math.max(0,Math.floor((y-r)/HS)),y1=Math.min(HN-1,Math.floor((y+r)/HS));for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const a=HASH[cy*HN+cx];for(let i=0;i<a.length;i++){const u=a[i];if(Math.abs(u.x-x)<=r+u.r&&Math.abs(u.y-y)<=r+u.r)cb(u)}}}
function mk(team,kind,x,y,o){return Object.assign({team,kind,x,y,r:9,hp:100,max:100,dmg:10,armor:0,range:20,rate:1,cd:0,spd:100,alive:true,stun:0,slow:0,sf:1,dr:0,fl:0,aggroT:0,fx:team==1?-1:1,fy:0,atkT:0,windup:0,castT:0,dead:0,eva:0,ls:0,walk:Math.random()*6,mov:false,dots:[],armorDown:0,adT:0,hex:0,lift:0,immune:0,invis:0,vis:true,mr:0,ox:x,oy:y},o)}
function add(u){U.push(u);return u}
const isStruct=u=>u.kind=='tower'||u.kind=='rax'||u.kind=='citadel'||u.kind=='fountain';
const live=t=>t&&t.alive&&!(t.kind=='hero'&&t.dead>0);
function seenBy(t,team){if(t.team==team)return true;if(t.invis>0||t.kind=='ward'||t.kind=='trap')return t.revealed&&t.revealed[team];return true}
const valid=(t,team)=>live(t)&&t.team!=team&&!t.inv&&t.lift<=0&&seenBy(t,team);
function nearestFoe(u,r,f){let best=null,bd=r;near(u.x,u.y,r,v=>{if(!valid(v,u.team)||(f&&!f(v)))return;const d=dist(u,v)-v.r;if(d<bd){bd=d;best=v}});return best}
function face(u,t){const d=dist(u,t)||1;u.fx=(t.x-u.x)/d;u.fy=(t.y-u.y)/d}
function spdOf(u){let s=u.spd;if(u.slow>0)s*=u.sf;if(u.hasteT>0)s=Math.max(s,330);return s}
function stepMove(u,dx,dy){const nx=u.x+dx;if(walkable(nx,u.y))u.x=nx;const ny=u.y+dy;if(walkable(u.x,ny))u.y=ny}
function moveStep(u,tx,ty,dt,stop){const dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy);if(d<=(stop||0))return true;const st=Math.min(spdOf(u)*dt,d-(stop||0));stepMove(u,dx/d*st,dy/d*st);u.fx=dx/d;u.fy=dy/d;u.walk+=st*.13;u.mov=true;return false}
function goTo(h,x,y,dt,stop){const d=Math.hypot(x-h.x,y-h.y);if(d<=(stop||0)){return true}
 h.pathT-=dt;if(!h.path||h.pathT<=0||Math.hypot(h.pathTo[0]-x,h.pathTo[1]-y)>90){h.pathTo=[x,y];h.pathT=1.6;if(d<120||clearLine(h.x,h.y,x,y))h.path=null;else if(pathBudget>0){pathBudget--;h.path=findPath(h.x,h.y,x,y)}else h.pathT=0}
 if(h.path&&h.path.length){const w=h.path[0];if(Math.hypot(w[0]-h.x,w[1]-h.y)<18){h.path.shift();if(!h.path.length)h.path=null}if(h.path)return moveStep(h,w[0],w[1],dt,0)&&false}
 return moveStep(h,x,y,dt,stop)}
function say(t,c){msgs.push({t,c:c||'#e6dccb',l:3});if(msgs.length>3)msgs.shift()}
function feedAdd(t,c){feed.push({t,c,l:7});if(feed.length>4)feed.shift()}
function burst(x,y,col,n,s,sz,glow){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=s*(.4+Math.random());parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.35+Math.random()*.4,col,sz:sz||2,glow})}}
function splat(x,y,r){const b=[];for(let i=0;i<6;i++){const a=Math.random()*6.28,d=Math.random()*r;b.push([Math.cos(a)*d,Math.sin(a)*d*.6,r*(.25+Math.random()*.45)])}splats.push({x,y,b});if(splats.length>140)splats.shift()}
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(_){}}
function text(x,y,t,c,sz){texts.push({x,y,t,c,l:.9,sz:sz||11})}

const LOOK={mel0:{skin:'#c8a888',armor:'#4a6a8a',trim:'#c9d6e0',cloth:'#2a4a6a',helm:'helm',weapon:'spearShield',bulk:.78},mel1:{skin:'#7a4a3a',armor:'#3a1a14',trim:'#d8cfb6',cloth:'#2a0a08',helm:'horns',weapon:'claws',bulk:.82,hunch:1,glow:'#ff5a40'},
 rng0:{skin:'#c8a888',armor:'#2f4a66',trim:'#8fd6ff',cloth:'#2f4a66',helm:'hood',weapon:'staff',gem:'#8fd6ff',bulk:.74,robe:1},rng1:{skin:'#7a4a3a',armor:'#5a1410',trim:'#ff8a2a',cloth:'#5a1410',helm:'hood',weapon:'staff',gem:'#ff8a2a',bulk:.74,robe:1,glow:'#ff5a40'},
 ogre:{skin:'#7a8a62',armor:'#4a3a28',trim:'#8a6a3a',cloth:'#3a2a1a',helm:'bare',weapon:'club',bulk:1.45,fur:1},shaman:{skin:'#7a8a62',armor:'#3a2a1a',trim:'#c03a2a',cloth:'#4a3a28',helm:'feathers',weapon:'totem',gem:'#9fd8ff',bulk:1,robe:1,glow:'#9fd8ff'}};

let STRUCTS=[[],[]];const RAX=[{},{}];
function setupMap(){U=[];STRUCTS=[[],[]];
 for(let t=0;t<2;t++){const fr=[.38,.26,.14];const tdm=[110,140,160];const thp=[1800,2400,2500];
  for(const k of LANEK){const L=LANES[k];const tw=[];for(let i=0;i<3;i++){const f=t?1-fr[i]:fr[i];const p=polyAt(L,f);tw.push(add(mk(t,'tower',p.x,p.y,{r:24,hp:thp[i],max:thp[i],dmg:tdm[i],armor:i?16:12,range:200,rate:1,tier:i+1,lane:k,vr:420,ts:260})))}
   const pf=t?.91:.09,p=polyAt(L,pf);let rxx=p.x-p.dy*70,rxy=p.y+p.dx*70;if(!walkable(rxx,rxy)){rxx=p.x+p.dy*70;rxy=p.y-p.dx*70}const rx=add(mk(t,'rax',rxx,rxy,{r:34,hp:2200,max:2200,armor:15,lane:k,vr:300,dmg:0}));RAX[t][k]=rx;STRUCTS[t].push(...tw,rx)}
  const B=BASE[t],s=t?-1:1;const t4a=add(mk(t,'tower',B.x+s*150,B.y-s*40,{r:24,hp:2600,max:2600,dmg:170,armor:18,range:200,rate:1,tier:4,vr:420,ts:260})),t4b=add(mk(t,'tower',B.x+s*40,B.y-s*150,{r:24,hp:2600,max:2600,dmg:170,armor:18,range:200,rate:1,tier:4,vr:420,ts:260}));
  const ct=add(mk(t,'citadel',B.x-s*10,B.y+s*10,{r:58,hp:4500,max:4500,armor:13,vr:500,dmg:0}));const fo=add(mk(t,'fountain',FOUNT[t].x,FOUNT[t].y,{r:60,hp:1e9,max:1e9,dmg:260,range:400,rate:.45,vr:650,inv:true}));STRUCTS[t].push(t4a,t4b,ct,fo)}
 refreshVuln();for(const c of CAMPS){c.u=[];spawnCamp(c)}spawnBoss()}
function towersOf(t,lane){return STRUCTS[t].filter(s=>s.kind=='tower'&&s.lane==lane).sort((a,b)=>a.tier-b.tier)}
function refreshVuln(){for(let t=0;t<2;t++){let anyT3dead=false;for(const k of LANEK){const tw=towersOf(t,k);for(let i=0;i<tw.length;i++)tw[i].inv=i>0&&tw[i-1].alive;RAX[t][k].inv=tw[2].alive;if(!tw[2].alive)anyT3dead=true}
  const t4=STRUCTS[t].filter(s=>s.tier==4);for(const s of t4)s.inv=!anyT3dead;const ct=STRUCTS[t].find(s=>s.kind=='citadel');ct.inv=t4.some(s=>s.alive)}}
function spawnWave(){wave++;const f=1+wave*.012;for(let t=0;t<2;t++)for(const k of LANEK){const mega=!RAX[1-t][k].alive;const m=mega?1.6:1;const path=t?LANES[k].slice().reverse():LANES[k];const st=path[0],nx=path[1],dx=nx[0]-st[0],dy=nx[1]-st[1],dl=Math.hypot(dx,dy);
  const mkc=(kind,i,o)=>add(mk(t,kind,st[0]+dx/dl*(-i*18)+(i%2?8:-8)*dy/dl,st[1]+dy/dl*(-i*18)-(i%2?8:-8)*dx/dl,Object.assign({lane:k,path,wp:1,look:LOOK[(kind=='melee'?'mel':'rng')+t],vr:240,tt:Math.random()*.3,mega},o)));
  for(let i=0;i<3;i++)mkc('melee',i,{r:10,hp:550*f*m,max:550*f*m,dmg:21*f*m,armor:2,range:18,rate:1,spd:100,gold:38,xp:57});
  mkc('ranged',3,{r:9,hp:300*f*m,max:300*f*m,dmg:24*f*m,armor:0,range:150,rate:1,spd:100,gold:46,xp:69});
  if(wave%5==0)mkc('siege',4,{r:14,hp:800*f*m,max:800*f*m,dmg:40*f*m,armor:0,range:280,rate:2.7,spd:90,gold:70,xp:88})}}
function spawnCamp(c){const off=[[0,-20],[-24,14],[24,14],[0,28]];let defs;
 if(c.type=='wolves')defs=[{sub:'alpha',r:13,hp:700,dmg:30,armor:3,rate:1.1,spd:150,gold:60,xp:80,range:16},{sub:'wolf',r:10,hp:350,dmg:18,armor:1,rate:1,spd:155,gold:30,xp:40,range:14},{sub:'wolf',r:10,hp:350,dmg:18,armor:1,rate:1,spd:155,gold:30,xp:40,range:14}];
 else if(c.type=='ogres')defs=[{sub:'ogre',r:16,hp:950,dmg:42,armor:4,rate:1.5,spd:120,gold:70,xp:90,range:20,look:LOOK.ogre},{sub:'shaman',r:10,hp:500,dmg:26,armor:1,rate:1.4,spd:120,gold:45,xp:55,range:150,ranged:1,look:LOOK.shaman}];
 else defs=[{sub:'brood',r:13,hp:650,dmg:28,armor:2,rate:1.2,spd:140,gold:55,xp:70,range:14},{sub:'spider',r:7,hp:200,dmg:12,armor:0,rate:.9,spd:160,gold:15,xp:20,range:10},{sub:'spider',r:7,hp:200,dmg:12,armor:0,rate:.9,spd:160,gold:15,xp:20,range:10},{sub:'spider',r:7,hp:200,dmg:12,armor:0,rate:.9,spd:160,gold:15,xp:20,range:10}];
 c.u=defs.map((d,i)=>add(mk(2,'neutral',c.x+off[i][0],c.y+off[i][1],Object.assign({max:d.hp,camp:c,hx:c.x+off[i][0],hy:c.y+off[i][1],vr:0},d))))}
let BOSSU=null;function spawnBoss(){BOSSU=add(mk(2,'boss',BOSS.x,BOSS.y,{r:34,hp:7500,max:7500,dmg:130,armor:14,rate:1.6,range:40,spd:0,hx:BOSS.x,hy:BOSS.y,gold:200,xp:400,vr:0,mr:.3}))}

function mkHero(def,team,isP,lane){const F=FOUNT[team];const h=mk(team,'hero',F.x+(Math.random()-.5)*60,F.y+(Math.random()-.5)*60,{def,look:def.look,r:def.look.bulk>1.2?14:12,ranged:!!def.ranged,lvl:1,xp:0,sp:1,rank:[0,0,0,0],abCd:[0,0,0,0],bag:[null,null,null,null,null,null],cour:[],gold:600,k:0,d:0,a:0,lh:0,dn:0,mp:0,buffs:[],isP,lane,mode:'lane',aiT:Math.random()*.3,shopT:0,path:null,pathT:0,pathTo:[0,0],bbCd:0,dmgBy:{},attrB:0,vr:360,hasteT:0,fury:0,renewT:0,salveT:0,drT:0,chan:null,mirrorCd:0,blinkLock:0,bonusNext:0,itemCd:{},mega:false,step:0});
 h.idx=HEROS.length;HEROS.push(h);calcStats(h,true);h.hp=h.max;h.mp=h.mmax;return h}
function heroBag(h){return h.bag.filter(Boolean).map(b=>ITEMS[b.id])}
function calcStats(h,init){const d=h.def,Lv=h.lvl-1;let S=d.str+d.strG*Lv+h.attrB,A=d.agi+d.agiG*Lv+h.attrB,I=d.int+d.intG*Lv+h.attrB;
 let dmg=0,armor=0,as=0,spd=0,boots=0,hp=0,mp=0,hpr=0,mpr=0,mrI=1,ls=0,eva=0,crit=null,slowAtk=0,ret=0,pierce=0,cleave=0,burn=0,regenPct=0,block=0,scep=0,reb=0,range=0;
 for(const it of h.bag){if(!it)continue;const Q=ITEMS[it.id];S+=Q.str||0;A+=Q.agi||0;I+=Q.int||0;dmg+=Q.dmg||0;armor+=Q.armor||0;as+=Q.as||0;if(Q.g=='boot')boots=Math.max(boots,Q.spd||0);else spd+=Q.spd||0;hp+=Q.hp||0;mp+=Q.mp||0;hpr+=Q.hpr||0;mpr+=Q.mpr||0;if(Q.mr)mrI*=1-Q.mr;ls+=Q.ls||0;eva=Math.max(eva,Q.eva||0);if(Q.crit&&(!crit||Q.crit[1]>crit[1]))crit=Q.crit;slowAtk=Math.max(slowAtk,Q.slowAtk||0);ret+=Q.ret||0;pierce=Math.max(pierce,Q.pierce||0);cleave=Math.max(cleave,Q.cleave||0);burn=Math.max(burn,Q.burn||0);regenPct+=Q.regenPct||0;if(Q.block)block=1;if(Q.scepter)scep=1;if(Q.rebirth)reb=1}
 d.ab.forEach((ab,i)=>{if(!h.rank[i])return;const m=rankMul(h,i);if(ab.type=='p_crit'){const c=[ab.ch*m,ab.mult];if(!crit||c[0]*c[1]>crit[0]*crit[1])crit=c}else if(ab.type=='p_return')ret+=ab.frac*m;else if(ab.type=='p_slow')slowAtk=Math.max(slowAtk,Math.min(.5,ab.slow*m));else if(ab.type=='p_armor'){armor+=ab.armor*m;hpr+=ab.regen*m}else if(ab.type=='p_range'){range+=ab.range*m;dmg+=ab.dmg*m}else if(ab.type=='p_lowhp')as+=ab.as*m*Math.max(0,1-h.hp/(h.max||1))});
 let bdr=0;for(const b of h.buffs){as+=b.as||0;ls+=b.ls||0;dmg+=b.dmg||0;armor+=b.armor||0;mpr+=b.mpr||0;if(b.dr)bdr=Math.max(bdr,b.dr)}
 const au=h.aura||{};hpr+=au.regen||0;ls+=au.ls||0;armor+=au.armor||0;
 const prim=d.attr=='str'?S:d.attr=='agi'?A:I;
 const hpR=init?1:h.hp/h.max,mpR=init?1:h.mp/h.mmax;h.S=S;h.A=A;h.I=I;
 h.max=200+S*20+hp;h.mmax=75+I*12+mp;h.hp=Math.min(h.max,hpR*h.max);h.mp=Math.min(h.mmax,mpR*h.mmax);
 h.hpReg=1+S*.1+hpr+regenPct*h.max;h.mpReg=.5+I*.05+mpr;h.armor=d.armor+A*.16+armor;h.rate=d.rate/(1+(A+as)/100);h.dmg=d.dmg+prim+dmg;h.spd=Math.min(300,d.spd+boots+spd);h.mr=1-.75*mrI;h.ls=ls;h.eva=eva;h.crit=crit;h.slowAtk=slowAtk;h.ret=ret;h.pierce=pierce;h.cleave=d.ranged?0:cleave;h.burn=burn;h.block=block;h.scepter=scep;h.rebirth=reb;h.range=d.range+range;h.bdr=bdr}
function rankMul(h,i){const r=Math.max(1,h.rank[i]);return i==3?1+.5*(r-1):1+.4*(r-1)}
function abCdV(h,i){const ab=h.def.ab[i];return(ab.cd||0)*(1-.1*(Math.max(1,h.rank[i])-1))*(i==3&&h.scepter?.7:1)}
function abMana(h,i){const ab=h.def.ab[i];return Math.round((ab.mana||0)*(1+.15*(Math.max(1,h.rank[i])-1)))}
const isPassive=ab=>ab.type.startsWith('p_');
function canLearn(h,i){if(h.sp<=0)return false;const r=h.rank[i];if(i==3)return r<3&&h.lvl>=6*(r+1);return r<4&&h.lvl>=2*(r+1)-1}
function learn(h,i){if(!canLearn(h,i))return false;h.rank[i]++;h.sp--;return true}
function autoAttr(h){if(h.sp>0&&[0,1,2,3].every(i=>!canLearn(h,i))&&h.rank.every((r,i)=>i==3?r>=3:r>=4)){h.attrB+=2*h.sp;h.sp=0}}
function aiLearn(h){let g=0;while(h.sp>0&&g++<10){if(learn(h,3))continue;const ord=h.def.attr=='int'?[0,1,2]:[0,2,1];const s=ord.slice().sort((a,b)=>h.rank[a]-h.rank[b]);let ok=false;for(const i of s)if(learn(h,i)){ok=true;break}if(!ok)break}autoAttr(h)}
const need=lv=>150+lv*85;
function gainXp(h,a){if(h.lvl>=25)return;h.xp+=a;while(h.lvl<25&&h.xp>=need(h.lvl)){h.xp-=need(h.lvl);h.lvl++;h.sp++;calcStats(h);fx.push({k:'ring',x:h.x,y:h.y,r:40,l:.6,m:.6,c:'#e8c46a',glow:1});if(h.isP){say('Level '+h.lvl+'. Learn a skill','#d9a646');buzz(20)}else aiLearn(h)}autoAttr(h)}
function giveGold(h,g,x,y){h.gold+=g;if(h.isP&&x!=null)text(x,y-16,'+'+Math.round(g),'#e8c46a',12)}
function shareXp(team,x,y,amt,r){const hs=HEROS.filter(h=>h.team==team&&h.dead<=0&&Math.hypot(h.x-x,h.y-y)<r);for(const h of hs)gainXp(h,amt/Math.max(1,hs.length)*(hs.length>1?1.3:1))}
const armorMul=a=>1-(.06*a)/(1+.06*Math.abs(a));
function hit(t,amt,src,o){o=o||{};if(!live(t)||t.inv||t.lift>0)return 0;
 if(o.magic&&t.immune>0){return 0}
 if(o.atk&&t.eva&&Math.random()<t.eva){text(t.x,t.y-30,'miss','#a8a0c8',10);return 0}
 let a=amt;if(o.pure){}else if(o.magic)a*=1-(t.mr||0);else a*=armorMul((t.armor||0)-(t.adT>0?t.armorDown:0));
 if(t.kind=='hero'&&t.bdr)a*=1-t.bdr;if(t.dr>0)a*=.5;if(isStruct(t)&&src&&src.kind=='siege')a*=2.5;if(isStruct(t)&&src&&src.kind=='hero'&&o.magic)a*=.4;
 t.hp-=a;t.fl=.08;
 if(src&&src.kind=='hero'&&t.kind=='hero'&&src.team!=t.team){src.aggroT=2.5;t.dmgBy[src.idx]=time;if(t.salveT>0){t.salveT=0;if(t.isP)say('Salve broken','#d9443a')}t.renewT=0;t.blinkLock=3}
 if(t.team==2&&src&&src.kind=='hero'){if(t.camp)for(const n of t.camp.u)if(n.alive)n.aggro=src;if(t.kind=='boss')t.aggro=src}
 if(o.atk&&src&&src.ls)src.hp=Math.min(src.max,src.hp+a*src.ls*(src.reapT>0?3:1));
 if(o.atk&&o.melee&&t.ret&&src&&live(src)&&!isStruct(src))hit(src,a*t.ret,t,{pure:true,silent:true});
 if(src&&(src.invis>0)&&(o.atk||o.ability)){src.invis=0}
 if(!o.silent){const st=isStruct(t);if(Math.random()<.7)burst(t.x,t.y-12,st?'#6a625a':'#8a0f12',st?3:4,90,1.6);if(t.kind=='hero'||src&&src.isP)text(t.x+(Math.random()-.5)*10,t.y-36,Math.round(a)+(o.crit?'!':''),o.crit?'#ff6a3a':t.isP?'#ff5a40':src&&src.isP?'#e6dccb':'#c9a0a0',o.crit?15:11)}
 if(t.isP&&!o.silent&&a>5){shakeT=Math.max(shakeT,.08)}
 if(t.hp<=0)die(t,src);return a}
let shakeT=0;
function die(t,src){
 if(t.kind=='hero'){if(t.rebirth){const s=t.bag.findIndex(b=>b&&b.id=='ember');if(s>=0)t.bag[s]=null;calcStats(t);t.hp=1;t.revive=3;t.stun=3;t.inv=true;say(t.def.nm+' is reborn',TC[t.team]);return}
  t.dead=Math.min(45,5+t.lvl*1.6);t.hp=0;t.stun=t.slow=t.dr=0;t.dots=[];t.buffs=[];t.chan=null;t.dash=null;t.charge=null;t.invis=0;burst(t.x,t.y-14,'#8a0f12',30,220,2.6);splat(t.x,t.y,16);corpses.push({x:t.x,y:t.y,look:t.look,dir:t.fx<0?-1:1,l:2.5,sc:1});
  const loss=Math.min(t.gold,t.lvl*25);t.gold-=loss;t.d++;const killer=src&&src.kind=='hero'?src:null;teamKills[1-t.team]++;
  const assists=HEROS.filter(h=>h.team!=t.team&&h!=killer&&t.dmgBy[h.idx]&&time-t.dmgBy[h.idx]<12);
  if(window.CH){CH.quote(t,'death');if(killer)CH.quote(killer,'kill')}if(killer){killer.k++;giveGold(killer,150+t.lvl*9+(firstBlood?0:150),t.x,t.y);feedAdd(killer.def.nm+' slew '+t.def.nm,TC[killer.team])}else feedAdd(t.def.nm+' was killed',TC[1-t.team]);
  if(!firstBlood){firstBlood=true;say('First blood','#ff5a40')}
  for(const a of assists){a.a++;giveGold(a,(60+t.lvl*6)/Math.max(1,assists.length),t.x,t.y)}
  shareXp(1-t.team,t.x,t.y,120+t.lvl*30,900);t.dmgBy={};if(t.isP){say('You were slain. Lost '+loss+' gold','#d9443a');buzz(150)}return}
 t.alive=false;
 if(t.kind=='melee'||t.kind=='ranged'||t.kind=='siege'){burst(t.x,t.y-10,'#8a0f12',8,140);splat(t.x,t.y,6);if(t.kind!='siege')corpses.push({x:t.x,y:t.y,look:t.look,dir:t.fx<0?-1:1,l:1.4,sc:1});let denied=false;
  if(src&&src.kind=='hero'){if(src.team!=t.team){giveGold(src,t.gold+Math.floor(Math.random()*7),t.x,t.y);src.lh++}else{denied=true;src.dn++;text(t.x,t.y-26,'Denied','#d9443a',12)}}
  shareXp(1-t.team,t.x,t.y,t.xp*(denied?.5:1),650)}
 else if(t.kind=='neutral'||t.kind=='boss'){burst(t.x,t.y-10,'#5a0a0a',14,170);splat(t.x,t.y,10);if(t.look)corpses.push({x:t.x,y:t.y,look:t.look,dir:1,l:1.4,sc:1});
  if(src&&src.kind=='hero'){giveGold(src,t.gold,t.x,t.y);src.lh++;shareXp(src.team,t.x,t.y,t.xp,650);
   if(t.kind=='boss'){for(const h of HEROS)if(h.team==src.team)giveGold(h,200);const s=src.bag.indexOf(null);if(s>=0)src.bag[s]={id:'ember',cd:0};else src.cour.push({id:'ember',t:0});calcStats(src);feedAdd(src.def.nm+' slew the Ashen wyrm',TC[src.team]);say(src.team==0?'Your team slew the Ashen wyrm':'The enemy slew the Ashen wyrm',TC[src.team]);bossT=300}}else if(t.kind=='boss')bossT=300}
 else if(isStruct(t)){burst(t.x,t.y-30,'#6a625a',50,260,3.2);burst(t.x,t.y-50,TC[t.team],24,200,2.6,1);shakeT=.35;const foe=1-t.team;
  if(t.kind=='tower'||t.kind=='rax'){for(const h of HEROS)if(h.team==foe)giveGold(h,t.kind=='rax'?120:100);if(src&&src.kind=='hero'&&src.team==foe)giveGold(src,120,t.x,t.y);shareXp(foe,t.x,t.y,t.kind=='rax'?300:200,1200);refreshVuln();
   const nm=t.kind=='rax'?'barracks':'tower';feedAdd((t.team?'Enemy ':'Your ')+(t.lane||'base')+' '+nm+(t.tier?' (tier '+t.tier+')':'')+' destroyed',TC[foe]);if(t.kind=='rax')say(t.team?'Your '+t.lane+' creeps become mega creeps':'Enemy '+t.lane+' creeps become mega creeps',TC[foe])}
  if(t.kind=='citadel'){winner=foe;state='over';buzz(300);setTimeout(()=>window.endScreen&&endScreen(foe==0),1600)}}
 else if(t.kind=='totem'||t.kind=='ward'||t.kind=='trap'){burst(t.x,t.y,'#6a5a4a',8,100)}}

function attack(u,t){u.cd=u.rate;const hero=u.kind=='hero';u.atkT=hero?.3:.34;u.atkM=u.atkT;u.windup=hero?.15:(u.kind=='melee'||u.kind=='neutral'?.24:.2);u.atkN=(u.atkN||0)+1;u.wtg=t;face(u,t)}
function resolveAttack(u,t){if(!live(t))return;const melee=u.kind=='melee'||u.kind=='summon'||(u.kind=='hero'&&!u.ranged)||((u.kind=='neutral'||u.kind=='boss')&&!u.ranged);if(melee&&dist(u,t)>u.range+u.r+t.r+30)return;
 let d=u.dmg*(u.fury>0?2:1)+(u.bonusNext||0),crit=false;if(u.bonusNext){u.bonusNext=0}if(u.crit&&Math.random()<u.crit[0]){d*=u.crit[1];crit=true}
 const fxo={atk:true,crit,melee};
 if(melee){hit(t,d,u,fxo);onHit(u,t);if(u.kind=='hero'){fx.push({k:'arc',x:u.x,y:u.y-14,a:Math.atan2(u.fy,u.fx),r:u.r+u.range+6,l:.16,m:.16,c:crit?'#ff6a3a':'#e8ecf0'});if(u.cleave)near(t.x,t.y,110,v=>{if(v!=t&&valid(v,u.team)&&!isStruct(v))hit(v,d*u.cleave,u,{silent:true})})}if(u.kind=='boss'&&Math.random()<.35){fx.push({k:'ring',x:u.x,y:u.y,r:150,l:.5,m:.5,c:'#ff7a2a',glow:1});near(u.x,u.y,150,v=>{if(v!=t&&valid(v,2))hit(v,u.dmg*.6,u)})}}
 else{const st=isStruct(u)||u.kind=='totem';const col=u.kind=='hero'?(u.def.proj||'#fff'):u.kind=='siege'?'#8a7a6a':st?TC[u.team]:u.team==2?'#c8e0ff':u.team?'#ff8a2a':'#8fd6ff';proj.push({x:u.x,y:u.y,z:u.kind=='tower'?104:u.kind=='fountain'?44:u.kind=='totem'?30:u.kind=='siege'?20:22,t,spd:st?520:u.kind=='siege'?300:u.kind=='hero'?620:480,dmg:d,crit,team:u.team,src:u,c:col,sz:st?4:u.kind=='siege'?4:u.kind=='hero'?2.6:2.2,tr:[],atk:1,arc:u.kind=='siege'})}}
function onHit(u,t){if(!live(t))return;if(u.slowAtk&&t.immune<=0){t.slow=Math.max(t.slow,1.5);t.sf=Math.min(t.sf>0&&t.slow>0?t.sf:1,1-u.slowAtk)}if(u.pierce){t.armorDown=u.pierce;t.adT=6}}

function enemyHeroNear(h,r){let best=null,bd=r;for(const e of HEROS){if(!valid(e,h.team))continue;const d=dist(h,e);if(d<bd){bd=d;best=e}}return best}
function pickTarget(h,r){return enemyHeroNear(h,r)||nearestFoe(h,r,v=>!isStruct(v)&&v.kind!='ward')}
function blocked(t,h){if(t.kind=='hero'&&t.block&&t.mirrorCd<=0&&t.team!=h.team){t.mirrorCd=14;fx.push({k:'ring',x:t.x,y:t.y-14,r:24,l:.4,m:.4,c:'#c8d8e8',glow:1});text(t.x,t.y-40,'Blocked','#c8d8e8',12);return true}return false}
function dirOf(h,t){if(t){const d=dist(h,t)||1;return[(t.x-h.x)/d,(t.y-h.y)/d]}return[h.fx,h.fy]}
function blinkTo(h,dx,dy,d,c){burst(h.x,h.y-14,c,14,130,2.2,1);let k=d;while(k>10&&!walkable(h.x+dx*k,h.y+dy*k))k-=10;h.x+=dx*k;h.y+=dy*k;h.path=null;burst(h.x,h.y-14,c,14,130,2.2,1);fx.push({k:'ring',x:h.x,y:h.y,r:24,l:.3,m:.3,c,glow:1})}
function joyDir(h){if(h.isP&&window.joyVec&&Math.hypot(joyVec[0],joyVec[1])>.2){const l=Math.hypot(joyVec[0],joyVec[1]);return[joyVec[0]/l,joyVec[1]/l]}return null}
function castAb(h,i,forced){const ab=h.def.ab[i];if(!ab||isPassive(ab))return false;if(h.dead>0||h.stun>0||h.hex>0||h.lift>0||h.chan)return false;
 if(h.rank[i]<1){if(h.isP)toast('Learn this ability first');return false}if(h.abCd[i]>0)return false;const mc=abMana(h,i);if(h.mp<mc){if(h.isP)toast('Not enough mana');return false}
 const m=rankMul(h,i)*(i==3&&h.scepter?1.4:1),dm=(ab.dmg||0)*m,col=h.look.glow||'#fff';let tg=forced||null;const need=['chain','nuke','hex','drain','mark','charge'].includes(ab.type)||ab.behind;
 const R=ab.range||(ab.type=='charge'?750:260);if(!tg)tg=ab.type=='charge'?enemyHeroNear(h,R)||pickTarget(h,300):pickTarget(h,need?R:300);
 if(need&&(!tg||dist(h,tg)>R+40)){if(h.isP)toast('No target in range');return false}
 const[dx,dy]=dirOf(h,tg);if(ab.type!='blink'&&ab.type!='buff'&&ab.type!='teambuff'){h.fx=dx;h.fy=dy}
 const foesIn=(x,y,r,f)=>{near(x,y,r,v=>{if(valid(v,h.team)&&Math.hypot(v.x-x,v.y-y)<r+v.r)f(v)})};
 const stunT=(v,s)=>{if(s&&v.immune<=0&&!isStruct(v)&&v.kind!='boss'){v.stun=Math.max(v.stun,s)}};
 switch(ab.type){
  case'dash':h.dash={vx:dx,vy:dy,t:ab.dist/650,dmg:dm,hit:new Set(),c:col,stun:ab.stun||0};break;
  case'nova':{fx.push({k:'ring',x:h.x,y:h.y,r:ab.r,l:.45,m:.45,c:col,glow:1});for(let k=0;k<36;k++){const a=k/36*6.283;parts.push({x:h.x+Math.cos(a)*ab.r*.5,y:h.y+Math.sin(a)*ab.r*.35,vx:Math.cos(a)*120,vy:Math.sin(a)*80,l:.45,col,sz:2.6,glow:1})}
   foesIn(h.x,h.y,ab.r,v=>{hit(v,dm,h,{magic:true,ability:true});stunT(v,ab.stun);if(ab.slow&&v.immune<=0){v.slow=ab.slowT;v.sf=1-ab.slow}if(ab.dot)v.dots.push({dps:ab.dot*m,t:ab.dotT,src:h,c:'#ff7a2a'})});shakeT=Math.max(shakeT,i==3?.3:.12);break}
  case'cone':{const a=Math.atan2(dy,dx);fx.push({k:'cone',x:h.x,y:h.y-10,a,r:ab.r,ang:ab.ang,l:.35,m:.35,c:col,glow:1});foesIn(h.x,h.y,ab.r,v=>{const d=dist(h,v);let da=Math.atan2(v.y-h.y,v.x-h.x)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<ab.ang||d<h.r+v.r+6){hit(v,dm,h,{magic:true,ability:true});stunT(v,ab.stun);if(ab.bleed)v.dots.push({dps:ab.bleed*m,t:ab.bleedT,src:h,c:'#a3141a'})}});shakeT=Math.max(shakeT,i==3?.3:.1);break}
  case'volley':{const a=Math.atan2(dy,dx);for(let k=0;k<ab.cnt;k++){const aa=a+(k-(ab.cnt-1)/2)*.16;proj.push({x:h.x,y:h.y,z:18,vx:Math.cos(aa)*520,vy:Math.sin(aa)*520,life:.6,dmg:dm,team:h.team,src:h,c:col,sz:3,str:1,tr:[],slow:ab.slow,magic:1})}break}
  case'line':proj.push({x:h.x,y:h.y,z:16,vx:dx*620,vy:dy*620,life:ab.len/620,dmg:dm,team:h.team,src:h,c:col,sz:ab.w/9,str:1,pierce:1,hitS:new Set(),w:ab.w,stun:ab.stun,tr:[],magic:1});break;
  case'blink':if(ab.behind){if(blocked(tg,h))break;const d=dist(h,tg)||1;const bx=tg.x+(tg.x-h.x)/d*(tg.r+h.r+6),by=tg.y+(tg.y-h.y)/d*(tg.r+h.r+6);burst(h.x,h.y-14,col,12,120,2,1);if(walkable(bx,by)){h.x=bx;h.y=by}else{h.x=tg.x;h.y=tg.y}face(h,tg);hit(tg,dm,h,{ability:true});burst(h.x,h.y-14,col,12,120,2,1)}
   else{let d2=joyDir(h);if(!d2){const e=enemyHeroNear(h,450);d2=e?[-dirOf(h,e)[0],-dirOf(h,e)[1]]:[h.fx,h.fy]}blinkTo(h,d2[0],d2[1],ab.dist,col)}break;
  case'zone':{const zx=tg?tg.x:h.x+dx*140,zy=tg?tg.y:h.y+dy*140;zones.push({x:zx,y:zy,r:ab.r,t:ab.dur,m:ab.dur,dps:ab.dps*m,slow:ab.slow,team:h.team,src:h,c:col,kind:h.def.id});break}
  case'chain':chain(h,tg,ab.n,dm,col);break;
  case'nuke':if(blocked(tg,h))break;proj.push({x:h.x,y:h.y,z:22,t:tg,spd:560,dmg:dm,team:h.team,src:h,c:col,sz:4,tr:[],magic:1,stun:ab.stun});break;
  case'hex':if(blocked(tg,h))break;if(tg.immune<=0){tg.hex=Math.max(tg.hex,ab.dur*(1+.1*(h.rank[i]-1)));tg.stun=Math.max(tg.stun,tg.hex)}burst(tg.x,tg.y-10,col,16,120,2.4,1);break;
  case'drain':{if(blocked(tg,h))break;const a=hit(tg,dm,h,{magic:true,ability:true});h.hp=Math.min(h.max,h.hp+a);fx.push({k:'bolt',x:tg.x,y:tg.y-14,x2:h.x,y2:h.y-14,l:.4,m:.4,c:'#7dff9a',glow:1});break}
  case'mark':if(blocked(tg,h))break;tg.mark={t:ab.delay,dmg:dm,src:h,c:col};break;
  case'heal':{let best=h,bp=h.hp/h.max;for(const a of HEROS)if(a.team==h.team&&live(a)&&dist(a,h)<ab.range&&a.hp/a.max<bp){bp=a.hp/a.max;best=a}const am=ab.amt*m;best.hp=Math.min(best.max,best.hp+am);text(best.x,best.y-40,'+'+Math.round(am),'#7fd18f',12);fx.push({k:'ring',x:best.x,y:best.y,r:30,l:.5,m:.5,c:col,glow:1});burst(best.x,best.y-14,col,14,80,2,1);break}
  case'buff':{h.buffs.push({t:ab.dur,as:(ab.as||0)*m,ls:(ab.ls||0)*m,dmg:(ab.dmg||0)*m,mpr:(ab.mpr||0)*m,dr:ab.dr||0,c:col});if(ab.heal){const am=ab.heal*m;h.hp=Math.min(h.max,h.hp+am);text(h.x,h.y-40,'+'+Math.round(am),'#7fd18f',12)}if(ab.invis){h.invis=ab.dur*(1+.15*(h.rank[i]-1));h.bonusNext=(ab.bonus||0)*m}if(ab.immune){h.immune=ab.dur;h.dots=[];h.slow=0}fx.push({k:'ring',x:h.x,y:h.y,r:34,l:.5,m:.5,c:col,glow:1});break}
  case'teambuff':{for(const a of HEROS){if(a.team!=h.team||!live(a))continue;if(!ab.global&&dist(a,h)>ab.r)continue;a.buffs.push({t:ab.dur,armor:(ab.armor||0)*m,dmg:(ab.dmg||0)*m,dr:ab.dr||0,c:col});if(ab.heal){const am=ab.heal*m;a.hp=Math.min(a.max,a.hp+am);text(a.x,a.y-40,'+'+Math.round(am),'#7fd18f',12)}fx.push({k:'ring',x:a.x,y:a.y,r:34,l:.6,m:.6,c:col,glow:1})}if(ab.global)say(h.def.nm+': '+ab.nm,TC[h.team]);break}
  case'summon':add(mk(h.team,'totem',h.x+h.fx*30,h.y+h.fy*30,{r:10,hp:ab.hp*m,max:ab.hp*m,dmg:ab.dmg*m,range:ab.range,rate:1.1,armor:0,life:ab.dur,vr:250,owner:h}));break;
  case'trap':{const mine=U.filter(u=>u.kind=='trap'&&u.owner==h&&u.alive);if(mine.length>=3)mine[0].alive=false;add(mk(h.team,'trap',h.x,h.y,{r:6,hp:1,max:1,dmg:ab.dmg*m,stunD:ab.stun,owner:h,life:240,vr:0,inv:false}));break}
  case'storm':{const es=HEROS.filter(e=>valid(e,h.team)&&dist(e,h)<ab.rad).sort((a,b)=>dist(h,a)-dist(h,b)).slice(0,ab.n);if(!es.length){if(h.isP)toast('No enemy heroes nearby');return false}for(const e of es){fx.push({k:'bolt',x:e.x,y:e.y-260,x2:e.x,y2:e.y-10,l:.4,m:.4,c:col,glow:1});hit(e,dm,h,{magic:true,ability:true});burst(e.x,e.y-10,col,14,140,2.4,1)}shakeT=.25;break}
  case'charge':h.charge={tg,dmg:dm,stun:ab.stun,r:ab.r,c:col};break}
 h.mp-=mc;h.abCd[i]=abCdV(h,i);h.castT=.4;h.castI=i;h.castN=(h.castN||0)+1;if(i==3&&window.CH)CH.quote(h,'ult');if(ab.type!='buff'||!ab.invis)h.invis=ab.invis?h.invis:0;if(h.isP)buzz(10);return true}
function chain(h,tg,n,dm,col){if(blocked(tg,h))return;let cur=tg,from={x:h.x,y:h.y-20};const done=new Set();for(let k=0;k<n&&cur;k++){fx.push({k:'bolt',x:from.x,y:from.y,x2:cur.x,y2:cur.y-14,l:.3,m:.3,c:col,glow:1});hit(cur,dm,h,{magic:true,ability:true});done.add(cur);from={x:cur.x,y:cur.y-14};let nx=null,bd=220;near(cur.x,cur.y,220,v=>{if(!valid(v,h.team)||done.has(v)||isStruct(v))return;const d=dist(v,cur);if(d<bd){bd=d;nx=v}});cur=nx}}

function itemPrice(h,id){const I=ITEMS[id];if(!I.from)return{price:I.cost,use:[]};const owned=h.bag.map((b,i)=>b?{id:b.id,i}:null).filter(Boolean);let price=I.rec;const use=[];for(const c of I.from){const o=owned.find(x=>x.id==c&&!use.includes(x.i));if(o)use.push(o.i);else price+=itemCost(c)}return{price,use}}
const atBase=h=>dist(h,FOUNT[h.team])<460;
function slotsFree(h){return h.bag.filter(b=>!b).length-h.cour.length}
function buy(h,id){const{price,use}=itemPrice(h,id);if(h.gold<price)return'gold';if(slotsFree(h)+use.length<1)return'full';h.gold-=price;for(const i of use)h.bag[i]=null;
 if(atBase(h)||h.dead>0){h.bag[h.bag.indexOf(null)]={id,cd:0}}else h.cour.push({id,t:10});calcStats(h);return h.cour.length&&!atBase(h)&&h.dead<=0?'cour':'ok'}
function sell(h,s){const it=h.bag[s];if(!it||it.id=='ember')return;h.gold+=Math.floor(itemCost(it.id)/2);h.bag[s]=null;calcStats(h)}
function useItem(h,s){const it=h.bag[s];if(!it||h.dead>0||h.stun>0||h.hex>0)return false;const I=ITEMS[it.id];if(!I.act)return false;if(it.cd>0)return false;const col=I.c;let ok=true;
 switch(I.act){
  case'salve':h.salveT=10;h.bag[s]=null;break;
  case'draught':h.drT=8;h.bag[s]=null;break;
  case'tp':if(atBase(h)){if(h.isP)toast('Already at base');return false}h.chan={t:3,m:3};h.bag[s]=null;if(h.isP)say('Channeling. Stay still','#4fb3d9');break;
  case'ward':case'tsward':add(mk(h.team,'ward',h.x,h.y,{r:6,hp:2,max:2,armor:0,life:360,vr:I.act=='ward'?450:150,ts:I.act=='tsward'?350:0,owner:h,obs:I.act=='ward'}));h.bag[s]=null;if(h.isP)toast('Ward planted');break;
  case'blink':{if(h.blinkLock>0){if(h.isP)toast('Blink disabled after taking damage');return false}let d=joyDir(h);if(!d){const e=h.isP?null:(h.blinkTarget||null);d=e?dirOf(h,e):[h.fx,h.fy]}blinkTo(h,d[0],d[1],h.blinkDist||330,col);it.cd=I.cd;break}
  case'arcane':for(const a of HEROS)if(a.team==h.team&&live(a)&&dist(a,h)<450){a.mp=Math.min(a.mmax,a.mp+160);fx.push({k:'ring',x:a.x,y:a.y,r:28,l:.4,m:.4,c:'#6fa8dc',glow:1})}it.cd=I.cd;break;
  case'mend':{const am=it.id=='relic'?250:200;for(const a of HEROS)if(a.team==h.team&&live(a)&&dist(a,h)<450){a.hp=Math.min(a.max,a.hp+am);text(a.x,a.y-40,'+'+am,'#7fd18f',12);fx.push({k:'ring',x:a.x,y:a.y,r:28,l:.4,m:.4,c:'#ffe7a3',glow:1})}it.cd=I.cd;break}
  case'aegis':h.dr=4;fx.push({k:'ring',x:h.x,y:h.y,r:30,l:.5,m:.5,c:'#d9a646',glow:1});it.cd=I.cd;break;
  case'chain':{if(h.mp<I.mana){if(h.isP)toast('Not enough mana');return false}const tg=pickTarget(h,270);if(!tg){if(h.isP)toast('No target in range');return false}h.mp-=I.mana;chain(h,tg,4,160,'#bfe6ff');it.cd=I.cd;break}
  case'immune':h.immune=6;h.dots=[];h.slow=0;h.stun=0;h.hex=0;fx.push({k:'ring',x:h.x,y:h.y,r:34,l:.5,m:.5,c:'#e8c46a',glow:1});it.cd=I.cd;break;
  case'hex':case'lift':{if(I.mana&&h.mp<I.mana){if(h.isP)toast('Not enough mana');return false}const tg=enemyHeroNear(h,300)||pickTarget(h,300);if(!tg){if(h.isP)toast('No target in range');return false}if(I.mana)h.mp-=I.mana;if(!blocked(tg,h)&&tg.immune<=0){if(I.act=='hex'){tg.hex=2.5;tg.stun=Math.max(tg.stun,2.5)}else{tg.lift=2.5;tg.stun=Math.max(tg.stun,2.5)}burst(tg.x,tg.y-10,col,14,120,2,1)}it.cd=I.cd;break}
  case'invis':h.invis=12;h.bonusNext=150;it.cd=I.cd;break;
  case'reap':h.reapT=5;it.cd=I.cd;fx.push({k:'ring',x:h.x,y:h.y,r:30,l:.5,m:.5,c:'#a3141a',glow:1});break;
  default:ok=false}
 if(ok){calcStats(h);if(h.isP)buzz(10)}return ok}

function heroTarget(h,extra){let lhT=null,dnT=null,heroT=null,nT=null,bd=1e9;const ed=h.dmg*(h.fury>0?2:1);const R=h.range+h.r+(extra||6)+30;
 near(h.x,h.y,R,v=>{if(!live(v)||v.inv||v==h||v.lift>0)return;if(v.team!=h.team&&!seenBy(v,h.team))return;if(h.isP&&v.team!=h.team&&!v.vis)return;const d=dist(h,v);if(d>h.range+h.r+v.r+(extra||6))return;
  if(v.kind=='melee'||v.kind=='ranged'||v.kind=='siege'){const exp=ed*armorMul(v.armor);if(v.team!=h.team&&v.hp<=exp){lhT=v;return}if(v.team==h.team&&v.hp<=exp&&v.hp<v.max*.5){dnT=v;return}}
  if(v.team==h.team||v.kind=='ward'&&!v.revealed)return;if(v.kind=='hero'){if(!heroT||d<dist(h,heroT))heroT=v;return}if(v.kind=='fountain')return;if(d<bd){bd=d;nT=v}});
 return lhT||dnT||heroT||nT}

let jx=0,jy=0,held=false;window.joyVec=[0,0];
function acquire(h,r){const ed=h.dmg*(h.fury>0?2:1);const L=[];near(h.x,h.y,r,v=>{if(!live(v)||v.inv||v==h||v.lift>0||v.kind=='ward'||v.kind=='trap'||v.kind=='fountain')return;const d=dist(h,v);if(d>r)return;const creep=v.kind=='melee'||v.kind=='ranged'||v.kind=='siege';
 if(v.team==h.team){if(creep&&v.hp<v.max*.5&&v.hp<=ed*armorMul(v.armor)*1.05)L.push([v,.5+d/1e4]);return}if(!seenBy(v,h.team)||(h.isP&&!v.vis))return;
 let sc=creep&&v.hp<=ed*armorMul(v.armor)*1.05?0:v.kind=='hero'?1:isStruct(v)?3:2;L.push([v,sc+d/1e4])});L.sort((a,b)=>a[1]-b[1]);return L.map(x=>x[0])}
let heldMode='main';
function candidates(h,mode){const R=h.range+h.r+150,ed=h.dmg*(h.fury>0?2:1);if(mode=='tower'){const L=[];near(h.x,h.y,340,v=>{if(isStruct(v)&&v.kind!='fountain'&&v.team!=h.team&&live(v)&&!v.inv)L.push(v)});return L.sort((a,b)=>dist(h,a)-dist(h,b))}
 if(mode=='creep'){const L=[];near(h.x,h.y,320,v=>{if(!live(v)||!(v.kind=='melee'||v.kind=='ranged'||v.kind=='siege'||v.kind=='neutral'))return;if(dist(h,v)>320)return;const k=ed*armorMul(v.armor);if(v.team==h.team){if(v.hp<v.max*.5&&v.hp<=k*1.05)L.push([v,.5])}else if(seenBy(v,h.team)&&v.vis!==false)L.push([v,(v.hp<=k*1.05?0:1)+v.hp/1e5+dist(h,v)/1e6])});return L.sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
 const hs=HEROS.filter(e=>valid(e,h.team)&&e.vis!==false&&dist(h,e)<=Math.max(R,260)).sort((a,b)=>a.hp/a.max-b.hp/b.max);if(hs.length)return hs;
 const L=acquire(h,Math.max(R,250)).filter(v=>!isStruct(v)&&v.team!=h.team);if(L.length)return L;return candidates(h,'tower').filter(v=>dist(h,v)<R+v.r)}
function attackPress(h,mode){mode=mode||'main';heldMode=mode;const L=candidates(h,mode);if(!L.length){if(h.isP)toast(mode=='tower'?'No tower in range':mode=='creep'?'No creep in range':'No enemy in range');return}
 let t=L[0];if(h.order&&h.order.mode==mode&&live(h.order.t)&&L.length>1){const i=L.indexOf(h.order.t);if(i>=0)t=L[(i+1)%L.length]}h.order={t,mode};h.path=null;const R=h.range+h.r+t.r;if(dist(h,t)<=R+4&&h.cd<=0&&h.windup<=0&&h.stun<=0)attack(h,t)}
function orderOk(h,t){return live(t)&&!t.inv&&t.lift<=0&&dist(h,t)<620&&(t.team==h.team?t.hp<t.max*.5:(seenBy(t,h.team)&&t.vis!==false))}
function playerCtl(dt){const h=P;h.idleT=(h.idleT||0)-dt;if(h.dead>0||h.stun>0||h.hex>0||h.lift>0||h.dash||h.charge)return;
 let mx=jx,my=jy;const K=window.keys||{};if(K.a||K.arrowleft)mx-=1;if(K.d||K.arrowright)mx+=1;if(K.w||K.arrowup)my-=1;if(K.s||K.arrowdown)my+=1;const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}window.joyVec=[mx,my];const moving=ml>.15;
 if(h.chan){if(moving){h.chan=null;say('Teleport cancelled','#8a8075')}return}
 if(h.order&&!orderOk(h,h.order.t))h.order=null;
 if(!h.order&&held){const L=candidates(h,heldMode);if(L.length)h.order={t:L[0],mode:heldMode}}
 const mv=()=>{h.idleT=.35;const sp=spdOf(h);stepMove(h,mx*sp*dt,my*sp*dt);const l=Math.hypot(mx,my);h.fx=mx/l;h.fy=my/l;h.walk+=sp*dt*.13;h.mov=true};
 if(moving&&!held){h.order=null;if(h.windup>0){h.windup=0;h.atkT=0;h.cd=Math.min(h.cd,.1)}}
 if(h.order){const t=h.order.t,R=h.range+h.r+t.r,inR=dist(h,t)<=R+4;
  if(inR&&(h.cd<=0||h.windup>0)){face(h,t);if(h.cd<=0&&h.windup<=0)attack(h,t);return}
  if(moving){mv();return}
  if(inR){face(h,t);return}goTo(h,t.x,t.y,dt,R-2);return}
 if(moving){mv();return}
 if(h.idleT>0)return;
 if(h.cd<=0&&h.windup<=0){const t=heroTarget(h);if(t&&!isStruct(t)&&t.team!=h.team)attack(h,t)}}
function power(e){return e.hp*(.6+e.lvl*.08)+e.dmg/e.rate*25+(e.abCd[3]<=0&&e.rank[3]?400:0)}
function heroesNear(h,team,r){return HEROS.filter(e=>e.team==team&&live(e)&&dist(e,h)<r&&(team==h.team||e.invis<=0||(e.revealed&&e.revealed[h.team])))}
function frontCreep(team,lane){const F=FOUNT[team];let best=null,bd=-1;for(const u of U){if(u.team!=team||u.lane!=lane||!u.alive||(u.kind!='melee'&&u.kind!='ranged'&&u.kind!='siege'))continue;const d=Math.hypot(u.x-F.x,u.y-F.y);if(d>bd){bd=d;best=u}}return best}
function outerTower(team,lane){const tw=towersOf(team,lane).filter(s=>s.alive);if(tw.length)return tw[0];const r=RAX[team][lane];if(r.alive)return r;const t4=STRUCTS[team].filter(s=>s.tier==4&&s.alive);if(t4.length)return t4[0];return STRUCTS[team].find(s=>s.kind=='citadel')}
function dangerTower(h,x,y){for(const s of STRUCTS[1-h.team]){if(s.kind!='tower'&&s.kind!='fountain'||!s.alive)continue;const d=Math.hypot(s.x-x,s.y-y);if(d<s.range+40){let tank=0;near(s.x,s.y,s.range,v=>{if(v.team==h.team&&(v.kind=='melee'||v.kind=='ranged'||v.kind=='siege')&&v.alive)tank++});if(s.kind=='fountain'||tank<2||s.tgt==h)return s}}return null}
function aiThink(h){const T=h.team,O=1-T,hr=h.hp/h.max,F=FOUNT[T];if(h.chan)return;h.blinkTarget=null;
 if(h.mode=='ret'){if(dist(h,F)<320){aiShop(h);if(hr>.95&&h.mp>h.mmax*.8)h.mode='lane';else{h.goal={x:F.x+(T?-40:40),y:F.y+(T?40:-40)};return}}else{h.goal={x:F.x,y:F.y};aiEscape(h);return}}
 const foes=heroesNear(h,O,650),pals=heroesNear(h,T,750);const fp=foes.reduce((s,e)=>s+power(e),0),mp=pals.reduce((s,e)=>s+power(e),0);
 if(hr<.22||(hr<.42&&fp>mp*.7)||(h.mp<h.mmax*.1&&hr<.6&&!foes.length&&dist(h,F)>900)){h.mode='ret';h.goal={x:F.x,y:F.y};aiEscape(h);return}
 if(hr<.6&&!foes.length&&h.salveT<=0){const s=h.bag.findIndex(b=>b&&b.id=='salve');if(s>=0)useItem(h,s)}
 if(h.mp<h.mmax*.4&&h.drT<=0){const s=h.bag.findIndex(b=>b&&b.id=='draught');if(s>=0)useItem(h,s)}
 if(foes.length){const weak=foes.find(e=>e.hp<e.max*.25&&dist(h,e)<350);if(mp>=fp*.85||weak){const tg=weak||foes.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];const dt2=dangerTower(h,tg.x,tg.y);if(!dt2||tg.hp<tg.max*.2||mp>fp*1.6){h.goal={t:tg};aiCast(h,tg,foes);aiItems(h,tg,foes);return}}
  const tw=outerTower(T,h.lane);h.goal={x:tw.x+(F.x-tw.x)*.08,y:tw.y+(F.y-tw.y)*.08};if(foes.some(e=>dist(e,h)<220))aiEscape(h);return}
 if(rune&&dist(h,rune)<520&&!heroesNear(h,O,500).length){h.goal={x:rune.x,y:rune.y};return}
 const lane=time>780?pushLane[T]:h.lane;const front=frontCreep(T,lane);
 if(front&&dist(front,F)>350){let tg=null;near(h.x,h.y,340,v=>{if(tg||!live(v)||v.team==T||v.team==2||!(v.kind=='melee'||v.kind=='ranged'||v.kind=='siege'))return;if(v.hp<=h.dmg*armorMul(v.armor)*1.15)tg=v});
  if(!tg){near(h.x,h.y,340,v=>{if(tg||!live(v)||v.team!=T||!(v.kind=='melee'||v.kind=='ranged'))return;if(v.hp<v.max*.5&&v.hp<=h.dmg*armorMul(v.armor))tg=v})}
  const enemyHerosAround=heroesNear(h,O,700).length;
  if(!tg&&!enemyHerosAround){tg=nearestFoe(front,320,v=>v.team!=2&&v.kind!='ward'&&v.kind!='fountain');if(tg&&isStruct(tg)&&tg.inv)tg=null}
  if(tg&&!dangerTower(h,tg.x,tg.y)){h.goal={t:tg};if(h.mp>h.mmax*.75&&!enemyHerosAround){let cnt=0;near(tg.x,tg.y,140,v=>{if(valid(v,T)&&!isStruct(v))cnt++});if(cnt>=3)aiCast(h,tg,[],true)}return}
  const back=h.ranged?120:60,d=Math.max(1,dist(front,F));let px=front.x+(F.x-front.x)/d*back,py=front.y+(F.y-front.y)/d*back;const dt2=dangerTower(h,px,py);if(dt2){const d2=Math.max(1,dist(dt2,F));px=dt2.x+(F.x-dt2.x)/d2*(dt2.range+70);py=dt2.y+(F.y-dt2.y)/d2*(dt2.range+70)}h.goal={x:px,y:py};return}
 const tw=outerTower(T,lane),d=Math.max(1,dist(tw,F));h.goal={x:tw.x+(F.x-tw.x)/d*70,y:tw.y+(F.y-tw.y)/d*70}}
function aiAct(h,dt){if(h.dead>0||h.stun>0||h.hex>0||h.lift>0||h.dash||h.charge||h.chan)return;const g=h.goal;if(!g)return;
 if(g.t){const t=g.t;if(!live(t)||t.lift>0||(t.kind!='hero'&&!valid(t,h.team)&&!(t.team==h.team))||(t.kind=='hero'&&!valid(t,h.team))){h.goal=null;return}const R=h.range+h.r+t.r;if(dist(h,t)<=R+4){face(h,t);if(h.cd<=0&&h.windup<=0)attack(h,t)}else goTo(h,t.x,t.y,dt,R-4)}
 else goTo(h,g.x,g.y,dt,12)}
function aiCast(h,tg,foes,farm){const d=dist(h,tg);for(const i of[3,0,1,2]){const ab=h.def.ab[i];if(isPassive(ab)||h.rank[i]<1||h.abCd[i]>0||h.mp<abMana(h,i))continue;if(i==3&&(farm||tg.kind!='hero'))continue;if(farm&&!['nova','cone','zone','volley','line','chain'].includes(ab.type))continue;let ok=false;
 switch(ab.type){case'dash':ok=d<210&&d>40;break;case'nova':ok=d<ab.r*.85;break;case'cone':ok=d<ab.r*.85;break;case'volley':case'line':ok=d<(ab.len||260);break;case'zone':ok=d<280;break;case'chain':case'nuke':case'drain':ok=d<(ab.range||260);break;case'hex':case'mark':ok=tg.kind=='hero'&&d<ab.range&&tg.hex<=0;break;case'blink':ok=ab.behind?d<ab.range&&d>60:(h.hp<h.max*.4&&d<200);break;case'heal':ok=HEROS.some(a=>a.team==h.team&&live(a)&&dist(a,h)<ab.range&&a.hp<a.max*.6);break;case'buff':ok=ab.invis?false:(ab.heal?h.hp<h.max*.6:d<200);break;case'teambuff':ok=ab.global?HEROS.some(a=>a.team==h.team&&live(a)&&a.hp<a.max*.35):d<300;break;case'summon':ok=d<260;break;case'trap':ok=d<200;break;case'storm':ok=foes.length>=1;break;case'charge':ok=tg.kind=='hero'&&d<ab.range&&d>100;break}
 if(ok&&castAb(h,i,['heal','buff','teambuff','summon','trap','storm','blink'].includes(ab.type)&&!ab.behind?null:tg))return true}return false}
function aiItems(h,tg,foes){const d=dist(h,tg);h.bag.forEach((b,s)=>{if(!b||b.cd>0)return;const a=ITEMS[b.id].act;if(a=='blink'&&d>140&&d<360&&h.hp>h.max*.6&&!h.ranged){h.blinkTarget=tg;useItem(h,s)}else if((a=='hex'||a=='lift')&&tg.kind=='hero'&&d<300)useItem(h,s);else if(a=='immune'&&foes.length>=2&&d<300)useItem(h,s);else if(a=='aegis'&&h.hp<h.max*.5)useItem(h,s);else if(a=='mend'&&HEROS.some(x=>x.team==h.team&&live(x)&&dist(x,h)<450&&x.hp<x.max*.55))useItem(h,s);else if(a=='chain'&&d<260)useItem(h,s);else if(a=='reap'&&d<120)useItem(h,s)})}
function aiEscape(h){h.bag.forEach((b,s)=>{if(!b||b.cd>0)return;const a=ITEMS[b.id].act;const e=enemyHeroNear(h,400);if(!e)return;if(a=='blink'){h.blinkTarget={x:h.x*2-e.x,y:h.y*2-e.y};useItem(h,s)}else if(a=='invis'||a=='aegis'||a=='immune')useItem(h,s)});const e=enemyHeroNear(h,250);if(e){for(let i=0;i<4;i++){const ab=h.def.ab[i];if(ab.type=='blink'&&!ab.behind&&h.rank[i]>0)castAb(h,i);else if(ab.type=='buff'&&(ab.invis||ab.heal)&&h.rank[i]>0)castAb(h,i);else if(['hex','nuke','cone','nova'].includes(ab.type)&&h.rank[i]>0&&dist(h,e)<200)castAb(h,i,e)}}}
function aiShop(h){if(h.shopT>0)return;h.shopT=2;if(!h.bag.some(b=>b&&b.id=='salve')&&!h.cour.some(c=>c.id=='salve')&&h.gold>300&&slotsFree(h)>1&&h.lvl<14)buy(h,'salve');
 for(let k=0;k<3;k++){const id=h.def.build.find(x=>!h.bag.some(b=>b&&b.id==x)&&!h.cour.some(c=>c.id==x)&&!(ITEMS[x].cons&&h.lvl>8)&&!isComponentDone(h,x));if(!id)break;if(slotsFree(h)<1&&itemPrice(h,id).use.length==0){let s=-1,sc=1e9;h.bag.forEach((b,i)=>{if(!b||b.id=='ember')return;const c=ITEMS[b.id].cons?0:itemCost(b.id);if(c<sc){sc=c;s=i}});if(s>=0&&sc<itemPrice(h,id).price*.5)sell(h,s);else break}const r=buy(h,id);if(r=='gold'||r=='full')break}}
function isComponentDone(h,x){return h.def.build.some(y=>ITEMS[y].from&&ITEMS[y].from.includes(x)&&h.bag.some(b=>b&&b.id==y))}

function respawn(h){const F=FOUNT[h.team];h.x=F.x+(Math.random()-.5)*50;h.y=F.y+(Math.random()-.5)*50;calcStats(h);h.hp=h.max;h.mp=h.mmax;h.dead=0;h.mode='lane';h.path=null;h.goal=null;h.stun=0;h.hex=0;h.lift=0;if(h.isP)say('You return to battle')}
function buyback(h){const c=Math.round(100+h.lvl*25+time/60*12);if(h.dead<=0||h.bbCd>0)return'cd';if(h.gold<c)return'gold';h.gold-=c;h.bbCd=300;respawn(h);feedAdd(h.def.nm+' bought back',TC[h.team]);return'ok'}

const RUNEC={haste:'#ff5a40',fury:'#5a8aff',renew:'#5ad87a',arcane:'#d87aff',invis:'#a8a0c8',bounty:'#e8c46a'};
function update(dt){
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.l-=dt}parts=parts.filter(p=>p.l>0);if(parts.length>500)parts.splice(0,parts.length-500);
 for(const t of texts){t.y-=30*dt;t.l-=dt}texts=texts.filter(t=>t.l>0);for(const f of fx)f.l-=dt;fx=fx.filter(f=>f.l>0);for(const m of msgs)m.l-=dt;msgs=msgs.filter(m=>m.l>0);for(const m of feed)m.l-=dt;feed=feed.filter(m=>m.l>0);for(const c of corpses)c.l-=dt;corpses=corpses.filter(c=>c.l>0);shakeT-=dt;
 if(state!='play')return;
 time+=dt;pathBudget=3;waveT-=dt;if(waveT<=0){spawnWave();waveT=30}
 runeT-=dt;if(runeT<=0){runeT=120;if(!rune){const sp=RUNES[Math.floor(Math.random()*2)];rune={x:sp.x,y:sp.y,type:['haste','fury','renew','arcane','invis','bounty'][Math.floor(Math.random()*6)]};say('A rune appeared in the river','#c9b27a')}}
 campT-=dt;if(campT<=0){campT=60;for(const c of CAMPS)if(c.u.every(u=>!u.alive)&&!HEROS.some(h=>live(h)&&dist(h,c)<350))spawnCamp(c)}
 if(bossT>0){bossT-=dt;if(bossT<=0)spawnBoss()}
 pushT-=dt;if(pushT<=0&&time>780){pushT=90;for(let t=0;t<2;t++){let best='mid',bs=-1;for(const k of LANEK){const dead=towersOf(1-t,k).filter(s=>!s.alive).length+(RAX[1-t][k].alive?0:1);const sc=dead*10+Math.random()*5;if(sc>bs){bs=sc;best=k}}pushLane[t]=best}}
 rehash();
 for(const h of HEROS){for(const a of['aura'])h[a]={regen:0,ls:0,armor:0}}
 for(const h of HEROS){if(!live(h))continue;const oa=h.def.ab[2];if(oa.type=='p_aura'&&h.rank[2]){const v=oa.regen*rankMul(h,2);for(const a of HEROS)if(a.team==h.team&&live(a)&&dist(a,h)<oa.r)a.aura.regen=Math.max(a.aura.regen,v)}
  for(const b of h.bag){if(!b)continue;const I=ITEMS[b.id];if(I.auraLs||I.auraArmor)for(const a of HEROS)if(a.team==h.team&&live(a)&&dist(a,h)<600){a.aura.ls=Math.max(a.aura.ls,I.auraLs||0);a.aura.armor=Math.max(a.aura.armor,I.auraArmor||0)}}
  if(h.burn&&Math.random()<dt*4)near(h.x,h.y,160,v=>{if(valid(v,h.team)&&!isStruct(v))hit(v,h.burn*.25,h,{magic:true,silent:true})})}
 for(const h of HEROS){h.gold+=1.5*dt;h.bbCd-=dt;h.mirrorCd-=dt;h.blinkLock-=dt;h.shopT-=dt;
  for(const c of h.cour)c.t-=dt;const arr=h.cour.filter(c=>c.t<=0);if(arr.length){h.cour=h.cour.filter(c=>c.t>0);for(const c of arr){const s=h.bag.indexOf(null);if(s>=0)h.bag[s]={id:c.id,cd:0}}calcStats(h);if(h.isP){say('Courier delivered '+ITEMS[arr[0].id].nm,'#d9a646')}}
  for(const b of h.bag)if(b&&b.cd>0)b.cd-=dt;
  if(h.revive>0){h.revive-=dt;if(h.revive<=0){h.inv=false;h.hp=h.max;h.mp=h.mmax;burst(h.x,h.y-14,'#ffcf6a',30,200,2.6,1)}continue}
  if(h.dead>0){h.dead-=dt;if(h.dead<=0)respawn(h);continue}
  for(const b of h.buffs)b.t-=dt;h.buffs=h.buffs.filter(b=>b.t>0);calcStats(h);
  h.hp=Math.min(h.max,h.hp+h.hpReg*dt);h.mp=Math.min(h.mmax,h.mp+h.mpReg*dt);
  if(dist(h,FOUNT[h.team])<360){h.hp=Math.min(h.max,h.hp+h.max*.08*dt);h.mp=Math.min(h.mmax,h.mp+h.mmax*.08*dt)}
  if(h.salveT>0){h.salveT-=dt;h.hp=Math.min(h.max,h.hp+40*dt)}if(h.drT>0){h.drT-=dt;h.mp=Math.min(h.mmax,h.mp+20*dt)}if(h.renewT>0){h.renewT-=dt;h.hp=Math.min(h.max,h.hp+h.max*.06*dt);h.mp=Math.min(h.mmax,h.mp+h.mmax*.06*dt)}
  h.hasteT-=dt;h.fury-=dt;h.reapT-=dt;if(h.bark){h.bark.l-=dt;if(h.bark.l<=0)h.bark=null}if(h.hp<h.max*.22&&!h.saidLow&&window.CH){h.saidLow=1;CH.quote(h,'low')}if(h.hp>h.max*.6)h.saidLow=0;for(let i=0;i<4;i++)h.abCd[i]-=dt;
  if(h.mark){h.mark.t-=dt;if(h.mark.t<=0){const m=h.mark;h.mark=null;fx.push({k:'ring',x:h.x,y:h.y,r:40,l:.5,m:.5,c:m.c,glow:1});hit(h,m.dmg,m.src,{magic:true,ability:true});burst(h.x,h.y-14,m.c,20,180,2.4,1)}}
  if(h.chan){if(h.stun>0||h.hex>0)h.chan=null;else{h.chan.t-=dt;if(Math.random()<.6)parts.push({x:h.x+(Math.random()-.5)*26,y:h.y,vx:0,vy:-60,l:.5,col:TC[h.team],sz:2,glow:1});if(h.chan.t<=0){h.chan=null;burst(h.x,h.y-14,TC[h.team],20,140,2.4,1);const F=FOUNT[h.team];h.x=F.x;h.y=F.y;h.path=null;burst(h.x,h.y-14,TC[h.team],20,140,2.4,1)}}}
  if(rune&&dist(h,rune)<26){const ty=rune.type;if(ty=='haste')h.hasteT=12;if(ty=='fury')h.fury=30;if(ty=='renew')h.renewT=10;if(ty=='arcane')for(let i=0;i<4;i++)h.abCd[i]=Math.min(h.abCd[i],1);if(ty=='invis'){h.invis=20;h.bonusNext=60}if(ty=='bounty'){giveGold(h,100+Math.floor(time/60)*10,h.x,h.y);gainXp(h,100)}fx.push({k:'ring',x:rune.x,y:rune.y,r:40,l:.5,m:.5,c:RUNEC[ty],glow:1});
   if(h.isP)say(ty[0].toUpperCase()+ty.slice(1)+' rune',RUNEC[ty]);else feedAdd(h.def.nm+' took the '+ty+' rune',TC[h.team]);rune=null}
  if(!h.isP){h.aiT-=dt;if(h.aiT<=0){h.aiT=.25+Math.random()*.1;aiThink(h);if(h.shopT<=0&&h.gold>300)aiShop(h)}}}
 for(const u of U)u.mov=false;
 if(live(P))playerCtl(dt);for(const h of HEROS)if(!h.isP&&live(h))aiAct(h,dt);
 for(const u of U){if(!u.alive||(u.kind=='hero'&&(u.dead>0||u.revive>0)))continue;u.cd-=dt;u.stun-=dt;u.slow-=dt;u.dr-=dt;u.fl-=dt;u.atkT-=dt;u.castT-=dt;u.aggroT-=dt;u.adT-=dt;u.hex-=dt;u.lift-=dt;u.immune-=dt;if(u.invis>0)u.invis-=dt;
  if(u.dots.length){for(const d of u.dots){d.t-=dt;hit(u,d.dps*dt,d.src,{magic:true,silent:true});if(Math.random()<dt*6)parts.push({x:u.x+(Math.random()-.5)*12,y:u.y-12-Math.random()*16,vx:0,vy:-30,l:.4,col:d.c,sz:1.8,glow:1})}u.dots=u.dots.filter(d=>d.t>0);if(!u.alive||u.dead>0)continue}
  if(u.windup>0){u.windup-=dt;if(u.windup<=0&&u.stun<=0)resolveAttack(u,u.wtg)}
  if(u.life!=null){u.life-=dt;if(u.life<=0){u.alive=false;continue}}
  if(u.stun>0||u.hex>0)continue;
  if(u.kind=='melee'||u.kind=='ranged'||u.kind=='siege')creepAI(u,dt);
  else if(u.kind=='tower'||u.kind=='fountain'||u.kind=='totem')structAI(u);
  else if(u.kind=='neutral'||u.kind=='boss')neutralAI(u,dt);
  else if(u.kind=='trap'){let trig=null;near(u.x,u.y,55,v=>{if(!trig&&valid(v,u.team)&&!isStruct(v)&&v.kind!='ward'&&v.kind!='trap'&&Math.hypot(v.x-u.x,v.y-u.y)<55)trig=v});if(trig){u.alive=false;fx.push({k:'ring',x:u.x,y:u.y,r:120,l:.4,m:.4,c:'#ffd06a',glow:1});near(u.x,u.y,120,v=>{if(valid(v,u.team)&&!isStruct(v)){hit(v,u.dmg,u.owner,{magic:true,ability:true});if(v.immune<=0&&v.kind!='boss')v.stun=Math.max(v.stun,u.stunD)}})}}
  else if(u.kind=='hero'){if(u.dash){const st=650*dt;u.dash.t-=dt;const nx=u.x+u.dash.vx*st,ny=u.y+u.dash.vy*st;if(walkable(nx,ny)){u.x=nx;u.y=ny}else u.dash.t=0;parts.push({x:u.x,y:u.y-14,vx:0,vy:-20,l:.35,col:u.dash.c,sz:3.4,glow:1});near(u.x,u.y,40,e=>{if(valid(e,u.team)&&!u.dash.hit.has(e)&&dist(e,u)<e.r+u.r+12){u.dash.hit.add(e);hit(e,u.dash.dmg,u,{magic:true,ability:true});if(u.dash.stun&&e.immune<=0&&!isStruct(e))e.stun=Math.max(e.stun,u.dash.stun)}});if(u.dash.t<=0)u.dash=null}
   if(u.charge){const c=u.charge;if(!live(c.tg)){u.charge=null}else{const d=dist(u,c.tg);if(d<u.r+c.tg.r+8){u.charge=null;fx.push({k:'ring',x:u.x,y:u.y,r:c.r,l:.45,m:.45,c:c.c,glow:1});shakeT=.3;near(u.x,u.y,c.r,v=>{if(valid(v,u.team)&&!isStruct(v)){hit(v,c.dmg,u,{magic:true,ability:true});if(v.immune<=0&&v.kind!='boss')v.stun=Math.max(v.stun,c.stun)}})}else{const st=520*dt;u.x+=(c.tg.x-u.x)/d*st;u.y+=(c.tg.y-u.y)/d*st;face(u,c.tg);u.walk+=st*.13;u.mov=true;parts.push({x:u.x,y:u.y,vx:0,vy:-10,l:.4,col:'#8a7a6a',sz:3})}}}}}
 for(const p of proj){p.tr.push(p.x,p.y);if(p.tr.length>14)p.tr.splice(0,2);
  if(p.str){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0){p.done=1;continue}near(p.x,p.y,(p.w||10)+20,e=>{if(p.done&&!p.pierce)return;if(!valid(e,p.team)||isStruct(e)||e.kind=='ward')return;if(Math.hypot(e.x-p.x,e.y-p.y)>e.r+(p.w?p.w/2:6))return;if(p.pierce){if(p.hitS.has(e))return;p.hitS.add(e)}hit(e,p.dmg,p.src,{magic:p.magic,ability:true});if(p.stun&&e.immune<=0&&e.kind!='boss')e.stun=Math.max(e.stun,p.stun);if(p.slow&&e.immune<=0){e.slow=1.5;e.sf=1-p.slow}if(!p.pierce)p.done=1})}
  else{if(!live(p.t)||p.t.lift>0){p.done=1;continue}const ty=p.t.y,dx=p.t.x-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);const tz=isStruct(p.t)?40:16;if(p.z!=null)p.z+=(tz-p.z)*Math.min(1,p.spd*dt/Math.max(d,1))+(p.arc?Math.sin(Math.min(1,d/300)*3.14)*0:0);if(d<p.t.r*.6+6){if(p.atk){hit(p.t,p.dmg,p.src,{atk:true,crit:p.crit});onHit(p.src,p.t)}else{hit(p.t,p.dmg,p.src,{magic:p.magic,ability:true});if(p.stun&&p.t.immune<=0)p.t.stun=Math.max(p.t.stun,p.stun)}p.done=1}else{p.x+=dx/d*p.spd*dt;p.y+=dy/d*p.spd*dt}}}proj=proj.filter(p=>!p.done);
 for(const z of zones){z.t-=dt;near(z.x,z.y,z.r,e=>{if(valid(e,z.team)&&!isStruct(e)&&Math.hypot(e.x-z.x,e.y-z.y)<z.r+e.r){hit(e,z.dps*dt,z.src,{magic:true,silent:true});if(z.slow&&e.immune<=0){e.slow=.3;e.sf=1-z.slow}}});for(let k=0;k<2;k++)parts.push({x:z.x+(Math.random()-.5)*z.r*1.7,y:z.y-30+(Math.random()-.5)*z.r*1.2,vx:z.kind=='kestrel'?0:-20,vy:z.kind=='grothak'?-20:200,l:.35,col:z.c,sz:z.kind=='kestrel'?1.4:1.8,glow:1})}zones=zones.filter(z=>z.t>0);
 U=U.filter(u=>u.alive);rehash();
 for(const a of U){if(!(a.kind=='hero'&&a.dead<=0)&&a.kind!='melee'&&a.kind!='ranged'&&a.kind!='siege'&&a.kind!='neutral')continue;const ox=a.x,oy=a.y;near(a.x,a.y,40,b=>{if(b===a||b.kind=='ward'||b.kind=='trap')return;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(isStruct(b)||b.kind=='boss'||b.kind=='totem'){const o=a.r+b.r*.8-d;if(o>0){a.x-=dx/d*o;a.y-=dy/d*o}return}if(b.kind=='hero'&&b.dead>0)return;const o=a.r+b.r-d;if(o>0){a.x-=dx/d*o*.5;a.y-=dy/d*o*.5}});if(!walkable(a.x,a.y)){a.x=ox;a.y=oy;if(!walkable(a.x,a.y)){const w=nearestWalk(a.x,a.y);a.x=w[0];a.y=w[1]}}}
 computeVision()}
function creepAI(u,dt){u.tt-=dt;if(u.tt<=0){u.tt=.3+Math.random()*.1;let t=u.tgt;if(!valid(t,u.team)||t.team==2||dist(u,t)>360)t=null;let ag=null;near(u.x,u.y,260,v=>{if(v.kind=='hero'&&v.aggroT>0&&valid(v,u.team))ag=v});if(ag)t=ag;if(!t)t=nearestFoe(u,300,v=>v.team!=2&&v.kind!='ward'&&v.kind!='trap'&&v.kind!='fountain'&&!(isStruct(v)&&v.inv));u.tgt=t}
 const t=u.tgt;if(t&&valid(t,u.team)){const R=u.range+u.r+t.r;if(dist(u,t)<=R){face(u,t);if(u.cd<=0&&u.windup<=0)attack(u,t)}else moveStep(u,t.x,t.y,dt,R-2);return}
 const w=u.path[u.wp];if(!w)return;if(Math.hypot(w[0]-u.x,w[1]-u.y)<50&&u.wp<u.path.length-1)u.wp++;moveStep(u,w[0],w[1],dt,0)}
function structAI(u){if(u.cd>0||u.windup>0||!u.dmg)return;if(u.kind=='totem'||u.kind=='fountain'){const t=nearestFoe(u,u.range,v=>v.team!=2&&v.kind!='ward');if(t){u.tgt=t;attack(u,t)}return}
 let cur=u.tgt;if(cur&&(!valid(cur,u.team)||dist(u,cur)>u.range+cur.r))cur=null;let ag=null,best=null,bd=1e9,hero=null;near(u.x,u.y,u.range+20,v=>{if(!valid(v,u.team)||v.team==2||v.kind=='ward')return;const d=dist(u,v);if(d>u.range+v.r)return;if(v.kind=='hero'){if(v.aggroT>0&&!ag)ag=v;if(!hero)hero=v}else if(d<bd){bd=d;best=v}});
 const t=ag||cur||best||hero;if(t){u.tgt=t;attack(u,t)}}
function neutralAI(u,dt){const t=u.aggro;const leash=u.kind=='boss'?300:260;if(!t||!live(t)||Math.hypot(t.x-u.hx,t.y-u.hy)>leash||(t.invis>0)){u.aggro=null;if(moveStep(u,u.hx,u.hy,dt,3)){u.hp=Math.min(u.max,u.hp+u.max*.15*dt);u.fx=u.kind=='boss'?-1:1;u.fy=.3}return}
 const R=u.range+u.r+t.r;if(dist(u,t)<=R){face(u,t);if(u.cd<=0&&u.windup<=0)attack(u,t)}else if(u.spd>0)moveStep(u,t.x,t.y,dt,R-2)}
function computeVision(){const src=[[],[]];for(const u of U){if(u.vr&&u.alive&&!(u.kind=='hero'&&u.dead>0)&&u.team<2)src[u.team].push(u)}
 for(const u of U){if(u.invis>0||u.kind=='ward'||u.kind=='trap'){u.revealed=[false,false];const o=1-u.team;if(u.team<2)for(const s of STRUCTS[o].concat(U.filter(w=>w.kind=='ward'&&w.ts&&w.team==o)))if(s.ts&&s.alive&&dist(s,u)<s.ts){u.revealed[o]=true;break}}}
 VIS=src[0];for(const u of U){if(u.team==0){u.vis=true;continue}if(isStruct(u)){u.vis=true;continue}let v=false;for(const s of src[0]){const r=s.vr;if(Math.abs(s.x-u.x)<r&&Math.abs(s.y-u.y)<r&&dist(s,u)<r){v=true;break}}u.vis=v&&seenBy(u,0)}}
let VIS=[];
function newGame(pi){HEROS=[];U=[];proj=[];zones=[];fx=[];parts=[];texts=[];msgs=[];feed=[];corpses=[];splats=[];time=0;wave=0;waveT=8;runeT=120;rune=null;bossT=0;campT=60;teamKills=[0,0];firstBlood=false;pushLane=['mid','mid'];pushT=0;winner=-1;
 setupMap();const others=HEROES.map((d,i)=>i).filter(i=>i!=pi).sort(()=>Math.random()-.5);
 P=add(mkHero(HEROES[pi],0,true,'mid'));const allyL=['top','top','bot','bot'],enemyL=['mid','top','top','bot','bot'];
 for(let k=0;k<4;k++){const h=add(mkHero(HEROES[others[k]],0,false,allyL[k]));aiLearn(h)}
 for(let k=0;k<5;k++){const h=add(mkHero(HEROES[others[4+k]],1,false,enemyL[k]));aiLearn(h)}
 for(const h of HEROS)if(!h.isP)aiShop(h);
 if(window.CH){CH.quote(P,'spawn');for(const h of HEROS)if(h!=P&&Math.random()<.4)CH.quote(h,'spawn')}state='play';say('Mid lane is yours. Allies hold top and bottom','#d9a646');say('Learn your first ability','#d9a646')}
