'use strict';
const M3={};
(function(){
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3();
const PR={box:new THREE.BoxGeometry(1,1,1),sph:new THREE.SphereGeometry(.5,14,10),sphL:new THREE.SphereGeometry(.5,10,8),ico:new THREE.IcosahedronGeometry(.5,0),oct:new THREE.OctahedronGeometry(.5,0),cyl6:new THREE.CylinderGeometry(.5,.5,1,6),cyl8:new THREE.CylinderGeometry(.5,.5,1,8),cone6:new THREE.ConeGeometry(.5,1,9),cone4:new THREE.ConeGeometry(.5,1,4),hemi:new THREE.SphereGeometry(.5,14,7,0,Math.PI*2,0,Math.PI/2)};
const tcyl={};function tc(rt,rb,n){n=Math.max(n,10);const k=rt.toFixed(2)+'_'+rb.toFixed(2)+'_'+n;return tcyl[k]||(tcyl[k]=new THREE.CylinderGeometry(rt,rb,1,n))}
const C=(h,f)=>{const c=new THREE.Color(h);if(f){if(f<0)c.multiplyScalar(1+f);else c.lerp(new THREE.Color(1,1,1),f)}return c};
class GB{constructor(){this.p=[];this.n=[];this.c=[]}
 add(g,col,px=0,py=0,pz=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,grad=0){const ng=(g.index?g.toNonIndexed():g.clone());_m.compose(_p.set(px,py,pz),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));ng.applyMatrix4(_m);const P=ng.attributes.position.array,N=ng.attributes.normal.array;const c=col.isColor?col:C(col);let y0=1e9,y1=-1e9;if(grad){for(let i=1;i<P.length;i+=3){y0=Math.min(y0,P[i]);y1=Math.max(y1,P[i])}}
  for(let i=0;i<P.length;i+=3){this.p.push(P[i],P[i+1],P[i+2]);this.n.push(N[i],N[i+1],N[i+2]);let k=1;if(grad)k=1-grad+grad*((P[i+1]-y0)/Math.max(.01,y1-y0));this.c.push(c.r*k,c.g*k,c.b*k)}return this}
 build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.computeBoundingSphere();return g}}
M3.GB=GB;M3.PR=PR;M3.C=C;M3.tc=tc;
const geoCache={};
function humanoidGeo(key,L){if(geoCache[key])return geoCache[key];const arm=L.armor,cl=L.cloth||L.armor,trim=L.trim||'#c9a66a',skin=L.skin,glow=L.glow||'#201010';const G={};
 const body=new GB();
 if(L.robe){body.add(tc(4.2,7.4,8),cl,0,-6,0,0,0,0,1,13,1,.45);body.add(tc(7.45,7.5,8),trim,0,-12.2,0,0,0,0,1,.8,1)}
 body.add(PR.box,C(cl,-.2),0,1.2,0,0,0,0,7,3,4.6);
 body.add(tc(4.7,3.9,8),arm,0,7.6,0,0,0,0,1,11,.78,.35);
 body.add(PR.box,C(arm,.18),0,9.4,2.7,-.08,0,0,6.2,5.2,1);
 body.add(tc(4.1,4.1,8),C(trim,-.35),0,2.6,0,0,0,0,1,1.5,.82);body.add(PR.box,trim,0,2.6,3.3,0,0,0,1.6,1.6,.6);
 for(const s of[-1,1]){body.add(PR.sph,C(trim,-.05),s*4.6,12.4,0,0,0,0,5.6,4,5);body.add(PR.sph,C(arm,.25),s*4.6,13.3,0,0,0,0,4,2.2,3.8)}
 if(L.fur){for(let i=0;i<10;i++){const a=i/10*6.283;body.add(PR.cone4,C('#5a4632',(i%2)*.15),Math.cos(a)*4.2,14,Math.sin(a)*3.4,0,0,(i%2?.3:-.3),2.2,2.6,2.2)}}
 if(L.cape){body.add(PR.box,C(L.cape),0,6.2,-3.6,.13,0,0,8.6,15,.6,.55);body.add(PR.box,C(L.cape,-.3),0,13.3,-3.2,0,0,0,9,1.4,1.2)}
 body.add(tc(1.3,1.5,6),skin,0,14.6,0,0,0,0,1,2.2,1);
 const hy=17.8;body.add(PR.sph,skin,0,hy,.2,0,0,0,7.2,7.6,7.4);
 const eye=(c,w)=>{for(const s of[-1,1])body.add(PR.box,c,s*1.3,hy+.2,3.35,0,0,0,w||1,.6,.4)};
 switch(L.helm){
  case'helm':body.add(PR.hemi,C(arm,.3),0,hy+.2,0,0,0,0,8.2,8,8.2);body.add(PR.box,C(arm,.1),0,hy-.6,3.7,0,0,0,.8,3,.6);eye('#141010');break;
  case'hood':body.add(PR.sph,cl,0,hy+.5,-.5,0,0,0,9,9.4,8.8);body.add(PR.box,C(cl,-.6),0,hy-.2,3.4,0,0,0,4.4,4.6,1);eye(glow,.9);break;
  case'mask':body.add(PR.sph,cl,0,hy+.5,-.5,0,0,0,9,9.4,8.8);body.add(PR.box,'#b8bcc8',0,hy-.2,3.5,0,0,0,4.2,4.4,.9);eye(glow,1.3);break;
  case'crown':body.add(PR.hemi,'#2a1f3a',0,hy+.3,-.2,0,0,0,7.6,7,7.6);body.add(tc(3.9,3.9,8),trim,0,hy+3,0,0,0,0,1,1.2,1);for(let i=0;i<6;i++){const a=i/6*6.283;body.add(PR.cone4,trim,Math.cos(a)*3.6,hy+5,Math.sin(a)*3.6,0,0,0,1.3,3,1.3)}eye(glow);break;
  case'flame':for(let i=0;i<7;i++){const a=i/7*6.283;body.add(PR.cone6,C(i%2?'#ff7a1a':'#ffc84a'),Math.cos(a)*1.8,hy+4.5,Math.sin(a)*1.8-1,-.35,0,Math.cos(a)*.3,2.6,7+i%3*1.5,2.6)}eye('#ffd070');break;
  case'skull':body.add(PR.sph,'#e0d8c4',0,hy+.3,.1,0,0,0,8,8,8);for(const s of[-1,1])body.add(PR.box,'#0a0a08',s*1.4,hy+.4,3.6,0,0,0,1.6,1.5,.5);body.add(PR.box,'#cfc6b0',0,hy-2.8,2.4,0,0,0,4.2,1.6,3);eye(glow,.7);break;
  case'tusk':body.add(PR.sph,C(skin,-.15),0,hy+.4,-.2,0,0,0,8,7.4,7.6);body.add(PR.sph,'#2a1e16',0,hy+4.2,-1.8,0,0,0,2.6,3.4,2.6);for(const s of[-1,1])body.add(PR.cone6,'#efe6d0',s*1.9,hy-1,4.1,-1.1,0,s*.2,1.1,4.2,1.1);eye(glow,.8);break;
  case'halo':body.add(PR.sph,'#e8d8a8',0,hy+.6,-1,0,0,0,8,8,8);body.add(PR.box,'#e8d8a8',0,hy-4,-3,.2,0,0,6,9,1.6);body.add(new THREE.TorusGeometry(3.6,.45,4,14),'#fff0b8',0,hy+6.2,-.4,1.45,0,0);eye('#302010');break;
  case'feathers':for(let i=0;i<7;i++){const a=-1.2+i*.4;body.add(PR.box,C(['#c03a2a','#d9a646','#3a7a5a'][i%3]),Math.sin(a)*3,hy+5+Math.cos(a)*2,-2.4,-.4,0,-a*.9,1.3,8,.5)}for(const s of[-1,1])body.add(PR.cone6,'#efe6d0',s*1.6,hy-1.6,3.6,-1.2,0,0,.9,2.6,.9);eye(glow,.9);break;
  case'cap':body.add(PR.hemi,'#5a4a36',0,hy+.4,0,0,0,0,8,7,8);body.add(PR.box,'#4a3a28',0,hy+.6,4,0,0,0,7,.6,3);body.add(PR.box,'#c9b27a',-3,hy+3.4,-1.4,-.5,0,.5,.6,6,1.2);eye('#141010');break;
  case'horns':body.add(PR.hemi,C(arm,.25),0,hy+.2,0,0,0,0,8.2,8,8.2);for(const s of[-1,1]){body.add(PR.cone6,'#e0d6bc',s*4.4,hy+3,-.4,0,0,-s*.9,1.8,6,1.8);body.add(PR.cone6,'#e0d6bc',s*6.8,hy+6.3,-.6,0,0,-s*.2,1.2,4,1.2)}eye(glow,.9);break;
  default:for(const s of[-1,1])body.add(PR.sph,C(skin,-.1),s*3.6,hy,0,0,0,0,1.6,2.4,1.6);eye('#1a1010')}
 G.body=body.build();
 const leg=new GB();if(!L.robe){leg.add(tc(1.9,1.55,6),C(cl,-.15),0,-3.6,0,0,0,0,1,7.4,1,.3);leg.add(PR.sphL,C(cl,-.2),0,-7.3,0,0,0,0,3,3,3);leg.add(tc(1.55,1.3,6),C(cl,-.3),0,-10,0,0,0,0,1,5.6,1,.3)}leg.add(PR.box,'#2a1e16',0,-12.6,.7,0,0,0,3.2,2,4.8,.3);G.leg=leg.build();
 const armG=(withW,left)=>{const a=new GB();a.add(PR.sphL,C(arm,.15),0,0,0,0,0,0,3.4,3.4,3.4);a.add(tc(1.55,1.35,6),arm,0,-2.9,0,0,0,0,1,5.6,1);a.add(PR.sphL,C(arm,-.1),0,-5.8,0,0,0,0,2.7,2.7,2.7);a.add(tc(1.35,1.15,6),L.weapon=='claws'?skin:C(arm,-.2),0,-8.4,0,0,0,0,1,5.4,1);a.add(PR.sphL,skin,0,-11.2,0,0,0,0,2.8,2.8,2.8);if(withW)weapon(a,L,left);return a.build()};
 const wt=L.weapon,twoW=wt=='twin'||wt=='daggers'||wt=='claws';
 G.armR=armG(true,false);G.armL=armG(twoW||wt=='maceShield'||wt=='spearShield'||wt=='bow',true);
 return geoCache[key]=G}
function weapon(a,L,left){const wt=L.weapon,hy=-11.2,steel='#d4dae0',dark='#4a3420',gem=L.gem||'#ffffff';
 switch(wt){
  case'twin':a.add(PR.box,'#6b4a22',0,hy,1,0,0,0,1,1,3);a.add(PR.box,'#c9a66a',0,hy,2.6,0,0,0,3.4,.8,.8);a.add(PR.box,steel,0,hy-.6,8.5,.12,0,0,.5,2,11);a.add(PR.cone4,steel,0,hy-1.3,14.6,1.45,0,0,1.4,3,1);break;
  case'daggers':a.add(PR.box,'#2a2030',0,hy,1,0,0,0,1,1,2.4);a.add(PR.box,steel,0,hy,5.2,0,0,0,.5,1.4,6);a.add(PR.cone4,steel,0,hy,8.6,1.57,0,0,1.2,2,.6);break;
  case'claws':for(const s of[-1,0,1])a.add(PR.cone4,'#e8e0c8',s*.9,hy-1.5,1.6,.6,0,0,.6,4.2,.6);break;
  case'maceShield':if(left){a.add(PR.box,C(L.armor,.15),0,hy+2,3.2,0,0,0,9,12,1.2,.3);a.add(PR.box,L.trim,0,hy+2,3.9,0,0,0,9.4,1,.4);a.add(PR.sph,'#e0d8c4',0,hy+3,4,0,0,0,3.2,3.4,1.4)}else{a.add(tc(.6,.6,6),dark,0,hy,4,1.57,0,0,1,9,1);a.add(PR.sph,'#8a9098',0,hy,9.6,0,0,0,5,5,5);for(let i=0;i<6;i++){const q=i/6*6.283;a.add(PR.cone4,'#2a2c30',Math.cos(q)*2.4,hy+Math.sin(q)*2.4,9.6,0,0,q-1.57,.9,2,.9)}}break;
  case'spearShield':if(left){a.add(tc(4.6,4.6,10),C(L.armor,.15),0,hy+1,3,1.57,0,0,1,1,1);a.add(PR.sph,L.trim,0,hy+1,3.7,0,0,0,2,2,1)}else{a.add(tc(.5,.5,6),'#6a5038',0,hy,6,1.57,0,0,1,26,1);a.add(PR.cone4,steel,0,hy,20.6,1.57,0,0,1.6,4,1)}break;
  case'bow':if(left){a.add(new THREE.TorusGeometry(10,.6,4,12,2.6),'#8a6a42',0,hy-.4,-2,0,1.57,1.57+.27);a.add(PR.box,'#e8e8e8',0,hy+3.6,-2,0,0,0,.2,.2,17)}break;
  case'staff':case'totem':a.add(tc(.55,.65,6),wt=='totem'?'#5a4028':'#4a3a2a',0,hy+3,1.4,0,0,0,1,30,1);if(wt=='totem'){a.add(PR.sph,'#d8d2c0',0,hy+19,1.4,0,0,0,4,4.4,4);for(const s of[-1,1])a.add(PR.box,'#000',s*.8,hy+19.4,3.2,0,0,0,.8,.8,.3);a.add(PR.box,'#c03a2a',-2.4,hy+16,1.4,0,0,.4,.6,4,.6);a.add(PR.box,'#3a7a5a',2.4,hy+16,1.4,0,0,-.4,.6,4,.6)}else{a.add(PR.box,L.trim,0,hy+17.5,1.4,0,0,0,3,1,1);a.add(PR.oct,gem,0,hy+20.5,1.4,0,0,0,3.6,5,3.6)}break;
  case'crossbow':a.add(PR.box,'#4a3420',0,hy,4,0,0,0,1.6,1.8,12);a.add(PR.box,'#8a9098',0,hy+.4,9.6,0,0,0,13,.8,.8);a.add(PR.box,'#e8e8e8',0,hy+.4,6,0,0,0,.2,.2,7);break;
  case'hammer':a.add(tc(.7,.7,6),dark,0,hy,7,1.57,0,0,1,22,1);a.add(PR.box,'#7a7e84',0,hy,18,0,0,0,5,5.5,8);a.add(PR.box,'#c9a66a',0,hy,18,0,0,0,5.4,1.2,8.4);break;
  case'greataxe':a.add(tc(.7,.7,6),dark,0,hy,7,1.57,0,0,1,22,1);a.add(PR.box,'#d0d4d8',0,hy+3.6,16.5,0,0,0,.8,8,5.5);a.add(PR.box,'#b0b4b8',0,hy-3.6,16.5,0,0,0,.8,8,5.5);a.add(PR.cone4,'#d0d4d8',0,hy,19.5,1.57,0,0,1.2,3,1.2);break;
  case'club':a.add(tc(1.2,2.6,7),'#6a4a2a',0,hy,9,1.57,0,0,1,17,1,.3);for(let i=0;i<4;i++)a.add(PR.cone4,'#aaa',(i%2?1:-1)*2.4,hy+(i<2?1:-1)*1.2,13+i,0,0,(i%2?-1.57:1.57),.7,1.8,.7);break;
  default:break}}
M3.humanoidGeo=humanoidGeo;
function beastGeo(sub){const k='beast_'+sub;if(geoCache[k])return geoCache[k];const G={};
 if(sub=='wolf'||sub=='alpha'){const c=sub=='alpha'?['#8a8a88','#4a4a48','#e8e8e0']:['#7a6a58','#3e3428','#c8b8a0'];const b=new GB();b.add(PR.sph,c[0],0,9.5,-1,0,0,0,9,8,16,.4);b.add(PR.sph,c[1],0,10.5,5,0,0,0,8,8.6,8,.3);if(sub=='alpha')b.add(PR.sph,c[2],0,11.5,5.4,0,0,0,9.4,9.6,7.4,.3);b.add(PR.sph,c[0],0,13,9.4,0,0,0,6,5.6,6.6);b.add(PR.box,c[1],0,11.8,13.4,.1,0,0,3,2.6,5);b.add(PR.box,'#1a1410',0,12.4,15.8,0,0,0,1.4,1,.8);for(const s of[-1,1]){b.add(PR.cone4,c[1],s*1.8,16.4,8.6,-.2,0,0,1.6,3.4,1.2);b.add(PR.box,'#ffd36b',s*1.5,13.8,12.2,0,0,0,.8,.6,.4)}b.add(tc(1.2,.5,5),c[1],0,11.5,-9.8,-.9,0,0,1,9,1);G.body=b.build();const l=new GB();l.add(tc(1.3,1,5),c[1],0,-3.6,0,0,0,0,1,7.4,1,.3);l.add(PR.box,'#1a1410',0,-7.4,.5,0,0,0,1.8,1,2.4);G.leg=l.build()}
 else{const c=sub=='brood'?['#4a2a3a','#2a1420','#c03030']:['#3a2a2a','#20141a','#c03030'];const b=new GB();b.add(PR.sph,c[0],0,8,-5,0,0,0,12,10,13,.5);b.add(PR.box,c[2],0,12.4,-6,0,0,0,2,.4,6);b.add(PR.sph,c[1],0,6.5,3.4,0,0,0,7,6,7);for(const s of[-1,1])b.add(PR.sph,'#ff4040',s*1.2,7.8,6.6,0,0,0,1,1,1);b.add(PR.cone4,'#1a0a0a',-1,5,7.4,1.2,0,0,.6,2.2,.6);b.add(PR.cone4,'#1a0a0a',1,5,7.4,1.2,0,0,.6,2.2,.6);G.body=b.build();
  for(const ph of[0,1]){const l=new GB();for(let i=0;i<4;i++)for(const s of[-1,1]){if((i+(s>0?1:0))%2!=ph)continue;const z=3.5-i*2.2;l.add(tc(.5,.4,4),c[1],s*5.5,8.4,z,0,0,s*1.05,1,8,1);l.add(tc(.4,.25,4),c[1],s*9.6,4,z+(i-1.5)*.8,0,0,-s*.35,1,8.4,1)}G['legs'+ph]=l.build()}}
 return geoCache[k]=G}
M3.beastGeo=beastGeo;
function wyrmGeo(){if(geoCache.wyrm)return geoCache.wyrm;const b=new GB();for(let i=26;i>=0;i--){const a=i*.42,r=10+i*1.9,x=Math.cos(a)*r*1.2,z=Math.sin(a)*r*.9,rr=15-i*.36;b.add(PR.sph,C(i%2?'#8a3a28':'#7a3020'),x,rr*.75,z,0,0,0,rr*2,rr*1.6,rr*2,.4);if(i%2==0)b.add(PR.cone4,'#d8cfb6',x,rr*1.55,z,0,0,0,2.6,6,2.6)}
 const h=new GB();for(let i=0;i<6;i++)h.add(PR.sph,C(i%2?'#8a3a28':'#9a4630'),0,i*7,i*1.4,0,0,0,13-i*.8,12-i*.6,13-i*.8,.3);h.add(PR.box,'#a8503a',0,44,10,0,0,0,11,9,18,.3);h.add(PR.box,'#6a2014',0,39,11,.25,0,0,10,4,16);for(const s of[-1,1]){h.add(PR.cone4,'#d8cfb6',s*4,51,2,-.8,0,s*.4,2.4,12,2.4);h.add(PR.box,'#ffb040',s*3.4,46.5,18.6,0,0,0,2,1.2,.5);for(let k=0;k<3;k++)h.add(PR.cone4,'#f0e8d8',s*3,41,14+k*2.4,3.14,0,0,.8,2.2,.8)}
 return geoCache.wyrm={body:b.build(),head:h.build()}}
M3.wyrmGeo=wyrmGeo;
function siegeGeo(team){const k='siege'+team;if(geoCache[k])return geoCache[k];const b=new GB();b.add(PR.box,'#6a5038',0,7,0,0,0,0,14,5,22,.3);b.add(PR.box,'#4a3420',0,11,-6,0,0,0,10,4,4);for(const s of[-1,1])for(const z of[-7,7]){b.add(tc(4,4,10),'#2a1a10',s*7.6,4,z,0,0,1.57,1,1.6,1);b.add(tc(1.6,1.6,6),'#8a7a5a',s*8.5,4,z,0,0,1.57,1,1.2,1)}b.add(tc(.3,.3,4),'#3a2a1a',0,20,8,0,0,0,1,22,1);b.add(PR.box,TC[team],2.6,27,8,0,0,0,5,6,.4);const a=new GB();a.add(PR.box,'#5a4028',0,0,8,0,0,0,1.6,1.6,18);a.add(PR.sph,'#3a2818',0,1,17,0,0,0,5,3,5);return geoCache[k]={body:b.build(),arm:a.build()}}
M3.siegeGeo=siegeGeo;
function structGeo(kind,team){const k=kind+team;if(geoCache[k])return geoCache[k];const tc_=TC[team],cloth=team?'#7a1612':'#1a4e72',st='#7a746a',stD='#4e4a44',stL='#9a948a',b=new GB();
 if(kind=='tower'){b.add(tc(22,26,8),stD,0,4,0,0,0,0,1,8,1,.4);b.add(tc(13,15.5,8),st,0,43,0,0,0,0,1,72,1,.35);for(const y of[16,36,58])b.add(tc(15.6,16,8),stD,0,y,0,0,0,0,1,2.6,1);b.add(tc(20,15,8),stL,0,82,0,0,0,0,1,8,1,.3);for(let i=0;i<8;i++){const a=i/8*6.283+.39;b.add(PR.box,st,Math.cos(a)*17.5,89,Math.sin(a)*17.5,0,-a,0,6,6,5)}b.add(PR.box,cloth,0,52,15.2,0,0,0,9,24,.8,.4);b.add(PR.box,tc_,0,52,15.7,0,0,0,3,8,.5);b.add(PR.cone4,cloth,0,38.6,15.2,3.14,.78,0,6.4,4,.6);for(let i=0;i<6;i++){const a=i*1.05;b.add(PR.ico,'#5a544c',Math.cos(a)*27,2,Math.sin(a)*24,i,i,0,6,4,6)}}
 else if(kind=='rax'){b.add(PR.box,stD,0,3,0,0,0,0,74,6,48,.3);b.add(PR.box,st,0,21,0,0,0,0,66,30,40,.35);b.add(tc(25,25,3),'#3a3438',0,44,0,0,0,1.57,1,70,1,.3);b.add(PR.box,'#1a1412',0,13,20.4,0,0,0,12,20,1);b.add(PR.box,tc_,0,13,20.6,0,0,0,8,16,.4);for(const s of[-1,1]){b.add(PR.box,cloth,s*24,22,20.6,0,0,0,9,20,.6,.4);b.add(PR.box,tc_,s*24,24,21,0,0,0,3,6,.4);b.add(PR.box,stL,s*33,22,20,0,0,0,4,34,4)}}
 else if(kind=='citadel'){b.add(tc(74,84,12),stD,0,5,0,0,0,0,1,10,1,.35);for(let i=0;i<12;i++){const a=i/12*6.283;b.add(tc(4,4.6,6),st,Math.cos(a)*68,27,Math.sin(a)*68,0,0,0,1,34,1,.35);b.add(PR.box,stL,Math.cos(a)*68,46,Math.sin(a)*68,0,-a,0,10,4,10)}b.add(tc(40,48,12),st,0,36,0,0,0,0,1,52,1,.35);b.add(tc(48.5,48.5,12),cloth,0,30,0,0,0,0,1,3,1);b.add(tc(28,34,10),stL,0,76,0,0,0,0,1,30,1,.3);b.add(tc(34.5,34.5,10),tc_,0,70,0,0,0,0,1,2,1);b.add(PR.cone6,'#3a3438',0,118,0,0,0,0,34,56,34,.4);b.add(PR.box,'#120e0c',0,24,46,0,0,0,18,28,4);b.add(PR.box,tc_,0,24,47.6,0,0,0,12,22,.6)}
 else if(kind=='fountain'){b.add(tc(48,52,16),stD,0,3,0,0,0,0,1,6,1,.3);b.add(new THREE.TorusGeometry(46,4.6,6,20),stL,0,7,0,1.57,0,0);b.add(tc(6,8,8),st,0,20,0,0,0,0,1,32,1,.3);b.add(tc(11,7,8),stL,0,37,0,0,0,0,1,4,1)}
 else if(kind=='rubble'){for(let i=0;i<10;i++){const a=i*.9,r=6+i%4*5;b.add(PR.ico,i%2?st:stD,Math.cos(a)*r,3,Math.sin(a)*r,i,i*2,0,10-i%3*2,7,9)}b.add(tc(14,18,8),stD,0,5,0,0,0,0,1,10,1)}
 return geoCache[k]=b.build()}
M3.structGeo=structGeo;
function toadGeo(){if(geoCache.toad)return geoCache.toad;const b=new GB();b.add(PR.sph,'#4a7a3a',0,5,0,0,0,0,11,8,12,.4);b.add(PR.sph,'#5a8a4a',0,8,4,0,0,0,7,6,6);for(const s of[-1,1]){b.add(PR.sph,'#e8e070',s*2.4,11,5,0,0,0,2.4,2.4,2.4);b.add(PR.sph,'#3a5a2a',s*5,2,3,0,0,0,4,2,6)}return geoCache.toad=b.build()}
M3.toadGeo=toadGeo;
})();
