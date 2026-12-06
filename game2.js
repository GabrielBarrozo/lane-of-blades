'use strict';
let HOOKS=[];
const DAYLEN=480;
function isNight(){return(time%DAYLEN)>=DAYLEN/2}
function nightF(){const p=(time%DAYLEN)/DAYLEN;const e=.04;if(p<.5-e)return 0;if(p<.5)return(p-(.5-e))/e;if(p<1-e)return 1;return 1-(p-(1-e))/e}
const WARD_SPOTS=[[900,1350],[1350,900],[1850,2300],[2300,1850],[560,700],[2640,2500],[1600,1150],[1600,2050]];
(function(){
const castAb0=castAb,hit0=hit,stepMove0=stepMove,update0=update,calcStats0=calcStats,aiCast0=aiCast,aiThink0=aiThink,aiAct0=aiAct,playerCtl0=playerCtl,gainXp0=gainXp;
window.stepMove=function(u,dx,dy){if(u.root>0)return;return stepMove0(u,dx,dy)};
window.gainXp=function(h,a){const l0=h.lvl;gainXp0(h,a);if(h.lvl>l0)fx.push({k:'beam',x:h.x,y:h.y,c:'#ffd870',l:1,m:1})};
window.hit=function(t,amt,src,o){o=o||{};if(t&&t.shield&&t.shield.v>0&&amt>0&&!o.pure&&live(t)&&!t.inv){const a=Math.min(t.shield.v,amt);t.shield.v-=a;amt-=a;if(t.shield.v<=0)t.shield=null;if(amt<=0){return 0}}
 if(t&&isStruct(t)&&src&&src.team!=t.team)t.lastHitT=time;
 const r=hit0(t,amt,src,o);if(r>0&&!o.silent&&(o.atk||o.ability))fx.push({k:'hit',x:t.x,y:t.y,c:o.crit?'#ff6a3a':src&&src.kind=='hero'?(src.look.glow||'#ffe8c0'):'#ffd8a0',l:.2,m:.2,big:!!o.crit||(o.ability&&r>80)});return r};
window.calcStats=function(h,init){calcStats0(h,init);h.def.ab.forEach((ab,i)=>{if(ab.type=='p_cleave'&&h.rank[i]&&!h.def.ranged)h.cleave=Math.max(h.cleave||0,ab.frac*rankMul(h,i))})};
function finish(h,i,ab){h.mp-=abMana(h,i);h.abCd[i]=abCdV(h,i);h.castT=.4;h.castI=i;h.castN=(h.castN||0)+1;if(i==3&&window.CH)CH.quote(h,'ult');if(h.invis>0&&!ab.invis)h.invis=0;if(h.isP)buzz(10);fx.push({k:'cast',x:h.x,y:h.y,c:h.look.glow||'#fff',l:.6,m:.6,ult:i==3,type:ab.type})}
window.castAb=function(h,i,forced){const ab=h.def.ab[i];if(!ab||isPassive(ab))return false;if(h.silence>0&&h.dead<=0){if(h.isP&&window.toast)toast('Silenced');return false}if(h.leap)return false;
 const NEW=['hook','leap','rot','silencez','shield','army'];
 if(!NEW.includes(ab.type)&&!(ab.type=='zone'&&ab.heal)){const ok=castAb0(h,i,forced);if(ok){fx.push({k:'cast',x:h.x,y:h.y,c:h.look.glow||'#fff',l:.6,m:.6,ult:i==3,type:ab.type});if(ab.type=='nova'&&ab.root){near(h.x,h.y,ab.r,v=>{if(valid(v,h.team)&&!isStruct(v)&&v.immune<=0&&dist(v,h)<ab.r+v.r){v.root=Math.max(v.root||0,ab.root*(1+.1*(h.rank[i]-1)));v.stun=Math.max(v.stun,.2)}})}}return ok}
 if(h.dead>0||h.stun>0||h.hex>0||h.lift>0||h.chan||h.dash||h.charge)return false;if(h.rank[i]<1){if(h.isP&&window.toast)toast('Learn this ability first');return false}if(h.abCd[i]>0)return false;if(h.mp<abMana(h,i)){if(h.isP&&window.toast)toast('Not enough mana');return false}
 const m=rankMul(h,i)*(i==3&&h.scepter?1.4:1),col=h.look.glow||'#fff';let tg=forced||null;
 switch(ab.type){
  case'hook':{tg=tg||pickTarget(h,ab.len);const[dx,dy]=dirOf(h,tg);h.fx=dx;h.fy=dy;HOOKS.push({h,x:h.x,y:h.y,dx,dy,dist:0,max:ab.len,dmg:ab.dmg*m,c:col,back:false,tg:null});break}
  case'leap':{let tx,ty;tg=tg||enemyHeroNear(h,ab.range)||pickTarget(h,ab.range);if(tg){tx=tg.x;ty=tg.y}else{const d=joyDir(h)||[h.fx,h.fy];tx=h.x+d[0]*ab.range*.8;ty=h.y+d[1]*ab.range*.8}const w=nearestWalk(tx,ty);const dd=Math.hypot(w[0]-h.x,w[1]-h.y);if(dd>ab.range+40){const k=ab.range/dd;tx=h.x+(w[0]-h.x)*k;ty=h.y+(w[1]-h.y)*k;const w2=nearestWalk(tx,ty);tx=w2[0];ty=w2[1]}else{tx=w[0];ty=w[1]}h.fx=(tx-h.x)/(dd||1);h.fy=(ty-h.y)/(dd||1);h.leap={x0:h.x,y0:h.y,x1:tx,y1:ty,t:0,d:.32+Math.min(.35,dd/1400),dmg:ab.dmg*m,r:ab.r,stun:ab.stun,c:col};h.path=null;h.order=null;break}
  case'rot':zones.push({x:h.x,y:h.y,r:ab.r,t:ab.dur,m:ab.dur,dps:ab.dps*m,slow:ab.slow,team:h.team,src:h,c:'#7a9a3a',kind:'rot',follow:h});break;
  case'silencez':{const zx=tg?tg.x:h.x+h.fx*140,zy=tg?tg.y:h.y+h.fy*140;tg=tg||pickTarget(h,300);const x=tg?tg.x:zx,y=tg?tg.y:zy;zones.push({x,y,r:ab.r,t:ab.dur,m:ab.dur,dps:ab.dps*m,team:h.team,src:h,c:'#b080ff',kind:'silence',silence:1});break}
  case'shield':{let best=h,bp=h.hp/h.max;for(const a of HEROS)if(a.team==h.team&&live(a)&&dist(a,h)<ab.range&&a.hp/a.max<bp){bp=a.hp/a.max;best=a}best.shield={v:ab.amt*m,max:ab.amt*m,t:ab.dur};text(best.x,best.y-40,'Shield','#ffd870',12);break}
  case'army':{for(let k=0;k<ab.n;k++){const a=k/ab.n*6.283;const w=nearestWalk(h.x+Math.cos(a)*40,h.y+Math.sin(a)*40);add(mk(h.team,'summon',w[0],w[1],{r:10,hp:ab.hp*m,max:ab.hp*m,dmg:ab.dmg*m,armor:3,range:18,rate:1.1,spd:150,life:ab.dur,owner:h,vr:200}));fx.push({k:'ring',x:w[0],y:w[1],r:30,l:.6,m:.6,c:col,glow:1})}break}
  case'zone':{tg=tg||pickTarget(h,300);const x=tg?tg.x:h.x+h.fx*140,y=tg?tg.y:h.y+h.fy*140;zones.push({x,y,r:ab.r,t:ab.dur,m:ab.dur,dps:ab.dps*m,team:h.team,src:h,c:col,kind:h.def.id,heal:ab.heal*m});break}}
 finish(h,i,ab);return true};
window.aiCast=function(h,tg,foes,farm){const d=dist(h,tg);for(const i of[3,0,1,2]){const ab=h.def.ab[i];if(!ab||isPassive(ab)||h.rank[i]<1||h.abCd[i]>0||h.mp<abMana(h,i))continue;if(i==3&&(farm||tg.kind!='hero')&&ab.type!='army')continue;let ok=false;
  switch(ab.type){case'hook':ok=!farm&&tg.kind=='hero'&&d<ab.len*.9&&d>80&&clearLine(h.x,h.y,tg.x,tg.y);break;case'leap':ok=d<ab.range&&d>70&&(tg.kind=='hero'||farm);break;case'rot':ok=d<140;break;case'silencez':ok=tg.kind=='hero'&&d<280;break;case'shield':ok=HEROS.some(a=>a.team==h.team&&live(a)&&dist(a,h)<ab.range&&a.hp<a.max*.6);break;case'army':ok=d<320;break;case'zone':ok=ab.heal?d<280:false;break;case'nova':ok=ab.root?d<ab.r*.8&&tg.kind=='hero':false;break}
  if(ok&&castAb(h,i,['shield','rot','army'].includes(ab.type)?null:tg))return true}
 return aiCast0(h,tg,foes,farm)};
window.playerCtl=function(dt){if(P&&(P.leap||P.root>0&&false))return;return playerCtl0(dt)};
window.aiAct=function(h,dt){if(h.leap)return;return aiAct0(h,dt)};
const plans=[{},{}];let planT=0;
function healthy(h){return live(h)&&h.mode!='ret'&&h.hp>h.max*.5}
function teamPlan(T){const O=1-T,mine=HEROS.filter(h=>h.team==T&&!h.isP&&live(h)),foes=HEROS.filter(h=>h.team==O&&live(h));
 for(const h of mine)if(h.plan&&(time>h.plan.until||(h.plan.tg&&!live(h.plan.tg))))h.plan=null;
 for(const s of STRUCTS[T]){if(!s.alive||s.kind=='fountain'||!s.lastHitT||time-s.lastHitT>3)continue;let enemies=0;near(s.x,s.y,420,v=>{if(v.team==O&&live(v)&&(v.kind=='hero'||v.kind=='melee'||v.kind=='siege'||v.kind=='summon'))enemies++});if(enemies<2)continue;
  const cand=mine.filter(h=>healthy(h)&&(!h.plan||h.plan.type=='jungle'||h.plan.type=='ward')).sort((a,b)=>dist(a,s)-dist(b,s)).slice(0,s.kind=='citadel'||s.tier>=3?4:2);for(const h of cand)if(dist(h,s)<2200)h.plan={type:'defend',x:s.x,y:s.y,until:time+20}}
 for(const e of foes){if(e.hp>e.max*.7)continue;let pals=0;for(const f of foes)if(f!=e&&dist(f,e)<750)pals++;if(pals)continue;let tw=false;for(const s of STRUCTS[O])if(s.alive&&s.kind=='tower'&&dist(s,e)<520)tw=true;if(tw)continue;
  const cand=mine.filter(h=>healthy(h)&&!h.plan&&h.lvl>=e.lvl-1&&dist(h,e)<1900).sort((a,b)=>dist(a,e)-dist(b,e)).slice(0,2);for(const h of cand)h.plan={type:'gank',tg:e,until:time+16}}
 for(const h of mine){if(h.plan)continue;for(const a of HEROS){if(a.team!=T||a==h||!live(a))continue;if(dist(a,h)>1100)continue;if(heroesNear(a,O,520).length&&healthy(h)){h.plan={type:'fight',x:a.x,y:a.y,ally:a,until:time+7};break}}}
 if(time>900&&BOSSU&&BOSSU.alive){const alive=HEROS.filter(h=>h.team==T&&live(h)).length,ealive=foes.length;if(alive>=4&&ealive<=2)for(const h of mine)if(healthy(h)&&(!h.plan||h.plan.type!='defend'))h.plan={type:'boss',until:time+35}}
 for(const h of mine){if(h.plan||!healthy(h)||h.lvl<4)continue;const front=frontCreep(T,h.lane);if(front&&dist(front,h)<900)continue;const camp=CAMPS.filter(c=>c.side==T&&c.u.some(u=>u.alive)).sort((a,b)=>dist(a,h)-dist(b,h))[0];if(camp&&dist(camp,h)<1400&&!foes.some(e=>dist(e,camp)<700))h.plan={type:'jungle',camp,until:time+25}}
 for(const h of mine){if(h.plan||!healthy(h)||h.def.attr!='int')continue;h.wardT=(h.wardT||0);if(time<h.wardT)continue;h.wardT=time+150;if(h.gold>=75&&slotsFree(h)>0&&!h.bag.some(b=>b&&b.id=='ward')){if(buy(h,'ward')=='gold')continue}
  const spots=WARD_SPOTS.filter(w=>side(w[0],w[1])==T||Math.hypot(w[0]-1600,w[1]-1600)<600);const sp=spots.sort((a,b)=>Math.hypot(a[0]-h.x,a[1]-h.y)-Math.hypot(b[0]-h.x,b[1]-h.y))[0];if(sp&&!U.some(u=>u.kind=='ward'&&u.team==T&&Math.hypot(u.x-sp[0],u.y-sp[1])<300))h.plan={type:'ward',x:sp[0],y:sp[1],until:time+30}}}
window.aiThink=function(h){const hr=h.hp/h.max;const pl=h.plan;if(!pl||h.mode=='ret'||hr<.3||h.chan){return aiThink0(h)}
 const O=1-h.team,foes=heroesNear(h,O,600);
 if(pl.type=='gank'){const e=pl.tg;if(!live(e)){h.plan=null;return aiThink0(h)}h.goal={t:e};if(dist(h,e)<420){aiCast(h,e,[e]);aiItems(h,e,[e])}return}
 if(pl.type=='fight'){if(foes.length){const e=foes.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];h.goal={t:e};aiCast(h,e,foes);aiItems(h,e,foes);return}const a=pl.ally;if(a&&live(a)&&heroesNear(a,O,600).length){h.goal={x:a.x,y:a.y};return}h.plan=null;return aiThink0(h)}
 if(pl.type=='defend'){if(foes.length||dist(h,pl)<500){const r=aiThink0(h);if(!foes.length){const t=nearestFoe(h,450,v=>v.team==O);if(t){h.goal={t};aiCast(h,t,[],true)}}return r}h.goal={x:pl.x,y:pl.y};return}
 if(pl.type=='boss'){if(!BOSSU||!BOSSU.alive){h.plan=null;return aiThink0(h)}if(foes.length)return aiThink0(h);h.goal={t:BOSSU};if(dist(h,BOSSU)<250)aiCast(h,BOSSU,[BOSSU]);return}
 if(pl.type=='jungle'){if(foes.length){h.plan=null;return aiThink0(h)}const u=pl.camp.u.filter(x=>x.alive).sort((a,b)=>dist(a,h)-dist(b,h))[0];if(!u){h.plan=null;return aiThink0(h)}h.goal={t:u};if(dist(h,u)<200&&h.mp>h.mmax*.6)aiCast(h,u,[],true);return}
 if(pl.type=='ward'){if(foes.length){h.plan=null;return aiThink0(h)}if(dist(h,pl)<40){const s=h.bag.findIndex(b=>b&&b.id=='ward');if(s>=0)useItem(h,s);h.plan=null;return}h.goal={x:pl.x,y:pl.y};return}
 return aiThink0(h)};
const aiShop0=aiShop;window.aiShop=function(h){if(h.plan&&h.plan.type=='ward')return;return aiShop0(h)};
window.update=function(dt){
 if(state=='play'){const nf=isNight();for(const u of U){if(u.kind=='hero')u.vr=nf?250:360;else if(u.kind=='melee'||u.kind=='ranged'||u.kind=='siege')u.vr=nf?180:240}
  for(const z of zones)if(z.follow){if(live(z.follow)){z.x=z.follow.x;z.y=z.follow.y}else z.t=0}}
 update0(dt);if(state!='play')return;
 for(const u of U){if(u.silence>0)u.silence-=dt;if(u.root>0)u.root-=dt;if(u.shield){u.shield.t-=dt;if(u.shield.t<=0)u.shield=null}}
 for(const z of zones){if(z.silence)near(z.x,z.y,z.r,v=>{if(valid(v,z.team)&&v.immune<=0&&Math.hypot(v.x-z.x,v.y-z.y)<z.r+v.r)v.silence=Math.max(v.silence||0,.3)});if(z.heal)for(const a of HEROS)if(a.team==z.team&&live(a)&&Math.hypot(a.x-z.x,a.y-z.y)<z.r+a.r)a.hp=Math.min(a.max,a.hp+z.heal*dt)}
 for(const h of HEROS){if(!h.leap)continue;const L=h.leap;if(h.dead>0||h.stun>0&&L.t<.05){h.leap=null;h.leapZ=0;continue}L.t+=dt;const p=Math.min(1,L.t/L.d);h.x=L.x0+(L.x1-L.x0)*p;h.y=L.y0+(L.y1-L.y0)*p;h.leapZ=Math.sin(p*Math.PI)*(40+L.d*120);h.mov=true;if(Math.random()<.6)parts.push({x:h.x,y:h.y-12,vx:0,vy:0,l:.3,col:L.c,sz:3,glow:1});
  if(p>=1){h.leap=null;h.leapZ=0;fx.push({k:'ring',x:h.x,y:h.y,r:L.r,l:.45,m:.45,c:L.c,glow:1});fx.push({k:'shock',x:h.x,y:h.y,r:L.r,l:.5,m:.5,c:L.c});shakeT=Math.max(shakeT,.2);near(h.x,h.y,L.r,v=>{if(valid(v,h.team)&&!isStruct(v)&&Math.hypot(v.x-h.x,v.y-h.y)<L.r+v.r){hit(v,L.dmg,h,{magic:true,ability:true});if(L.stun&&v.immune<=0&&v.kind!='boss')v.stun=Math.max(v.stun,L.stun)}})}}
 for(const k of HOOKS){const h=k.h;if(!live(h)){k.done=1;continue}if(!k.back){const st=820*dt;k.x+=k.dx*st;k.y+=k.dy*st;k.dist+=st;let caught=null;near(k.x,k.y,30,v=>{if(caught||!valid(v,h.team)||isStruct(v)||v.kind=='ward'||v.kind=='trap'||v.kind=='boss')return;if(Math.hypot(v.x-k.x,v.y-k.y)<v.r+12)caught=v});
   if(caught){k.back=true;k.tg=caught;if(caught.kind=='hero'&&blocked(caught,h)){k.tg=null}else{hit(caught,k.dmg,h,{pure:false,ability:true,magic:true});if(caught.immune<=0)caught.stun=Math.max(caught.stun,.4)}}else if(k.dist>=k.max||!walkable(k.x,k.y))k.back=true}
  else{const d=Math.hypot(h.x-k.x,h.y-k.y);if(d<26){k.done=1;if(k.tg&&k.tg.kind=='hero')k.tg.path=null;continue}const st=Math.min(d,820*dt);k.x+=(h.x-k.x)/d*st;k.y+=(h.y-k.y)/d*st;if(k.tg&&live(k.tg)){const nx=k.x,ny=k.y;if(walkable(nx,ny)){k.tg.x=nx;k.tg.y=ny}k.tg.stun=Math.max(k.tg.stun,.05)}}}HOOKS=HOOKS.filter(k=>!k.done);
 for(const u of U){if(u.kind!='summon'||!u.alive||u.stun>0)continue;u.cd-=0;let t=u.tgt;if(!valid(t,u.team)||dist(u,t)>500)t=u.tgt=nearestFoe(u,420,v=>v.kind!='ward'&&v.kind!='trap'&&v.kind!='fountain'&&!(isStruct(v)&&v.inv));
  if(t){const R=u.range+u.r+t.r;if(dist(u,t)<=R){face(u,t);if(u.cd<=0&&u.windup<=0)attack(u,t)}else moveStep(u,t.x,t.y,dt,R-2)}else if(u.owner&&live(u.owner)&&dist(u,u.owner)>110)moveStep(u,u.owner.x,u.owner.y,dt,70)}
 planT-=dt;if(planT<=0){planT=1.5;teamPlan(0);teamPlan(1)}};
})();
