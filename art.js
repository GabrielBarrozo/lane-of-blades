'use strict';
const TC=['#4fb3d9','#d9443a','#c9b27a'];
function shade(h,f){let n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'}
function lg(c,x0,y0,x1,y1,cols){const g=c.createLinearGradient(x0,y0,x1,y1);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
function rg(c,x,y,r,cols){const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
function ell(c,x,y,rx,ry,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),0,0,6.283);c.fill()}
function line(c,x0,y0,x1,y1,w,s){c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
function swingA(p,a0,up,end){if(p<0)return a0;if(p<.38){const q=p/.38;return a0+(up-a0)*q*q}const q=(p-.38)/.62;return up+(end-up)*(1-(1-q)*(1-q))}
function armTo(c,sx,sy,A,L,col,w){const hx=sx+Math.sin(A)*L,hy=sy+Math.cos(A)*L;c.lineCap='round';line(c,sx,sy,hx,hy,w,col);return[hx,hy]}
function drawHumanoid(c,x,y,L,o){
 c.save();c.translate(x,y);if(o.alpha!=null)c.globalAlpha=o.alpha;
 const s=(o.sc||1)*(L.bulk||1);
 ell(c,1,0,9*s,3.2*s,'rgba(0,0,0,.45)');
 if(o.hex){ell(c,0,-4,7,5,'#3a5a2a');ell(c,-1,-6,5,3,'#4a7a3a');ell(c,3,-8,1.6,1.6,'#e8e070');ell(c,-1,-8,1.6,1.6,'#e8e070');c.restore();return}
 if(o.lift){c.translate(0,-18+Math.sin(o.t*6)*3);c.rotate(o.t*8)}
 c.scale(o.dir*s,s);if(L.hunch){c.translate(0,0)}
 const t=o.t,mov=o.mov,ph=o.walk,sw=mov?Math.sin(ph)*.6:0,back=o.back,p=o.atk,cast=o.cast,arm=L.armor,cl=L.cloth||L.armor,trim=L.trim||'#c9a66a',skin=L.skin;
 const wt=L.weapon;const sway=Math.sin(t*2.6+ph)*1.2+(mov?-2:0);
 const breathe=mov?Math.abs(Math.cos(ph))*1:Math.sin(t*2)*.4;c.translate(0,-breathe*.6);
 const cape=()=>{if(!L.cape)return;c.fillStyle=lg(c,0,-27,-8,0,[shade(L.cape,.1),L.cape,shade(L.cape,-.5)]);c.beginPath();c.moveTo(-1,-28);c.quadraticCurveTo(-6,-27,-6.5,-24);c.quadraticCurveTo(-9+sway*.5,-12,-12+sway,-2);c.lineTo(-7+sway,-1);c.lineTo(-4+sway*.5,-3);c.lineTo(-1,-6);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.7;c.stroke()};
 const legs=()=>{if(L.robe){c.fillStyle=lg(c,-7,0,7,0,[shade(cl,.15),cl,shade(cl,-.45)]);c.beginPath();c.moveTo(-5.5,-17);c.lineTo(5.5,-17);c.lineTo(7+sw*2,0);c.quadraticCurveTo(0,1.5,-7.5+sw*2,0);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=.8;c.stroke();line(c,-7.3+sw*2,-.6,7+sw*2,-.6,1.4,trim);return}
  for(const k of[0,1]){const a=(k?sw:-sw),lift=mov?Math.max(0,Math.sin(ph+(k?0:3.14)))*2.4:0;const hx=k?1.2:-1.5,kx=hx+Math.sin(a)*6.5,ky=-13+Math.cos(a)*6.5-lift*.4,fx=kx+Math.sin(a*.3)*6.5,fy=ky+6.5-lift;c.lineCap='round';c.strokeStyle=k?shade(cl,-.1):shade(cl,-.45);c.lineWidth=3.8;c.beginPath();c.moveTo(hx,-13);c.lineTo(kx,ky);c.lineTo(fx,fy);c.stroke();ell(c,fx+1.6,fy-.3,3.1,1.7,k?'#2a1e16':'#1a120c')}};
 const torso=()=>{c.save();if(L.hunch){c.translate(0,-13);c.rotate(.32);c.translate(0,13)}
  c.fillStyle=lg(c,-7,0,7,0,[shade(arm,.28),arm,shade(arm,-.42)]);c.beginPath();c.moveTo(-5,-12);c.lineTo(-6,-20);c.lineTo(-6.6,-25);c.quadraticCurveTo(-5.5,-28.6,-1,-28.6);c.lineTo(3.4,-28.6);c.quadraticCurveTo(6.8,-28.2,6.7,-25);c.lineTo(6,-20);c.lineTo(5,-12);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.7)';c.lineWidth=.9;c.stroke();
  c.fillStyle=shade(trim,-.25);c.fillRect(-5.6,-14.4,11.2,2.2);ell(c,1.5,-13.3,1.4,1.2,trim);
  c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;c.beginPath();c.moveTo(-3.5,-26);c.quadraticCurveTo(0,-23,3.8,-26);c.stroke();c.strokeStyle='rgba(0,0,0,.25)';c.beginPath();c.moveTo(0,-26);c.lineTo(.5,-15);c.stroke();
  if(L.fur){c.fillStyle='#5a4632';c.beginPath();for(let i=0;i<8;i++){const a=3.6+i*.32;c.lineTo(1+Math.cos(a)*7.5,-27+Math.sin(a)*3+(i%2)*2)}c.lineTo(6,-25);c.closePath();c.fill()}
  ell(c,3.2,-25.6,3.8,2.7,lg(c,0,-28,0,-23,[shade(trim,.2),shade(arm,-.1)]));c.restore()};
 const head=()=>{c.save();if(L.hunch){c.translate(0,-13);c.rotate(.32);c.translate(0,13)}const hx=2.2,hy=-32.6;
  if(L.helm=='flame'){c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const fl=Math.sin(t*14+i*1.7);c.fillStyle=i%2?'rgba(255,120,30,.75)':'rgba(255,210,90,.7)';c.beginPath();c.moveTo(hx-4+i*1.2,hy-1);c.quadraticCurveTo(hx-7-i*.6+fl,hy-6,hx-6-i*1.1+fl*1.5,hy-10-(i%3)*2);c.lineTo(hx-1+i*.8,hy-3);c.fill()}c.globalCompositeOperation='source-over'}
  if(L.helm=='halo'){c.fillStyle=lg(c,0,hy-4,0,hy+12,['#f8e8b0','#c9a66a']);c.beginPath();c.moveTo(hx-4,hy-2);c.quadraticCurveTo(hx-8,hy+6,hx-6,hy+12);c.lineTo(hx-1,hy+4);c.closePath();c.fill()}
  if(L.helm=='feathers'){const fc=['#c03a2a','#d9a646','#3a7a5a','#c03a2a','#d9a646'];fc.forEach((f,i)=>{c.save();c.translate(hx-1,hy-2);c.rotate(-2.6+i*.32);ell(c,0,-7,1.8,6,f);c.restore()})}
  c.fillStyle=rg(c,hx,hy,4.6,[shade(skin,.25),skin,shade(skin,-.45)]);c.beginPath();c.arc(hx,hy,4.5,0,6.283);c.fill();c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=.8;c.stroke();
  const eye=(col,w)=>{if(back)return;if(L.glow&&col){c.globalCompositeOperation='lighter';ell(c,hx+2.8,hy-.4,w||1.3,.8,col);c.globalCompositeOperation='source-over'}else ell(c,hx+2.8,hy-.4,.8,.8,'#1a1010')};
  switch(L.helm){
   case'helm':c.fillStyle=lg(c,hx-5,0,hx+5,0,[shade(arm,.35),shade(arm,-.2)]);c.beginPath();c.arc(hx,hy-.3,5,3.1,6.33);c.closePath();c.fill();line(c,hx+3.4,hy-1,hx+4.6,hy+2,1.1,shade(arm,-.3));eye();break;
   case'hood':case'mask':c.fillStyle=lg(c,hx-6,0,hx+6,0,[shade(cl,.15),cl,shade(cl,-.5)]);c.beginPath();c.arc(hx-.6,hy-.4,5.6,0,6.283);c.fill();ell(c,hx+2.6,hy+.2,2.4,3.1,back?shade(cl,-.3):'#120c0a');if(L.helm=='mask'){ell(c,hx+3,hy+.2,2,2.7,back?shade(cl,-.3):'#a8acb8');eye(L.glow,1.6)}else eye(L.glow);break;
   case'crown':c.fillStyle='#2a1f3a';c.beginPath();c.arc(hx-.5,hy-1,4.8,3,6.3);c.fill();c.fillStyle=trim;for(let i=0;i<4;i++){c.beginPath();c.moveTo(hx-3.5+i*2.2,hy-3.6);c.lineTo(hx-2.6+i*2.2,hy-7.5);c.lineTo(hx-1.6+i*2.2,hy-3.6);c.fill()}eye(L.glow);break;
   case'flame':eye(L.glow);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(hx-1,hy+1.5,4.5,.9);break;
   case'skull':c.fillStyle=lg(c,hx-5,0,hx+5,0,['#e8e2d0','#a09a88','#4a453c']);c.beginPath();c.arc(hx,hy-.3,5,2.6,6.9);c.closePath();c.fill();if(!back){ell(c,hx+2.6,hy-.3,1.3,1.4,'#0a0a08')}eye(L.glow,1);c.fillStyle='#d8d2c0';for(let i=0;i<3;i++)c.fillRect(hx+1.3+i*1.3,hy+2.4,.9,1.4);break;
   case'tusk':c.fillStyle=shade(skin,-.15);c.beginPath();c.arc(hx,hy-1,4.6,3.3,6.1);c.fill();ell(c,hx-2.5,hy-5.4,1.6,2.2,'#2a1e16');if(!back){c.fillStyle='#efe6d0';c.beginPath();c.moveTo(hx+2.5,hy+2.6);c.quadraticCurveTo(hx+6.5,hy+2.5,hx+6,hy-1.5);c.lineTo(hx+4.4,hy+1.6);c.closePath();c.fill()}eye(L.glow);break;
   case'halo':c.fillStyle='#e8d8a8';c.beginPath();c.arc(hx-.3,hy-1.5,4.7,3.2,6.2);c.fill();eye();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,236,170,.9)';c.lineWidth=1.3;c.beginPath();c.ellipse(hx-.5,hy-8,5,1.6,-.15,0,6.283);c.stroke();c.globalCompositeOperation='source-over';break;
   case'feathers':eye(L.glow);if(!back){c.fillStyle='#efe6d0';c.beginPath();c.moveTo(hx+2.6,hy+2.8);c.lineTo(hx+4.2,hy+.2);c.lineTo(hx+3.6,hy+2.8);c.fill()}break;
   case'cap':c.fillStyle=lg(c,hx-5,0,hx+5,0,['#7a6a52','#3a3024']);c.beginPath();c.arc(hx,hy-.8,4.9,3.1,6.33);c.closePath();c.fill();line(c,hx+2,hy-1.4,hx+7,hy-.6,1.3,'#3a3024');c.save();c.translate(hx-3,hy-4);c.rotate(-.9);ell(c,0,-3,1.1,3.5,'#c9b27a');c.restore();eye();break;
   case'horns':c.fillStyle=lg(c,hx-5,0,hx+5,0,[shade(arm,.3),shade(arm,-.3)]);c.beginPath();c.arc(hx,hy-.3,5,3.1,6.33);c.closePath();c.fill();c.fillStyle='#d8cfb6';for(const k of[-1,1]){c.beginPath();c.moveTo(hx-1+k*.5,hy-3.5);c.quadraticCurveTo(hx-6+k,hy-9,hx-3+k*2,hy-11);c.quadraticCurveTo(hx-4+k,hy-7,hx+1,hy-4);c.closePath();c.fill()}eye(L.glow);break;
   default:eye(L.glow);ell(c,hx-3.6,hy,1.2,1.8,shade(skin,-.2));}
  c.restore()};
 const S=[1.6,-24.3],B=[-1.6,-24];
 const weapon=(front)=>{c.lineCap='round';
  if(wt=='twin'||wt=='daggers'){const ln=wt=='twin'?15:9;const pp=p>=0?(front?p:(p+.5)%1):-1;const A=wt=='twin'?swingA(pp,.5,-2.3,1.5):(pp<0?.6:.6+Math.sin(pp*3.14)*1.1);const sh=front?S:B;const h=armTo(c,sh[0],sh[1],A,9.5,front?shade(arm,-.05):shade(arm,-.4),3);
   const dx=Math.sin(A+(wt=='twin'?.5:1.1)),dy=Math.cos(A+(wt=='twin'?.5:1.1));c.strokeStyle=lg(c,h[0],h[1],h[0]+dx*ln,h[1]+dy*ln,['#6a6e74','#f0f4f8','#9aa0a8']);c.lineWidth=2.2;c.beginPath();c.moveTo(h[0],h[1]);c.quadraticCurveTo(h[0]+dx*ln*.6-dy*2,h[1]+dy*ln*.6+dx*2,h[0]+dx*ln,h[1]+dy*ln);c.stroke();
   if(L.glow&&(p>=0)&&wt=='twin'){c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,140,40,.5)';c.lineWidth=4.5;c.stroke();c.globalCompositeOperation='source-over'}ell(c,h[0],h[1],1.5,1.5,skin);return}
  if(!front){const A=wt=='bow'||wt=='crossbow'?1.35:(.2+(mov?-sw*.6:0));if(wt=='bow'){const pull=p>=0?Math.sin(p*3.14)*4:0;armTo(c,B[0],B[1],1.4,8-pull,shade(arm,-.4),3)}else armTo(c,B[0],B[1],A,9.5,shade(arm,-.4),3);return}
  if(wt=='bow'){const h=armTo(c,S[0],S[1],1.5,10,shade(arm,-.05),3);c.strokeStyle=lg(c,0,h[1]-13,0,h[1]+13,['#6a4a2a','#e8e0d0','#6a4a2a']);c.lineWidth=2;c.beginPath();c.moveTo(h[0]-1,h[1]-13);c.quadraticCurveTo(h[0]+6,h[1],h[0]-1,h[1]+13);c.stroke();const pull=p>=0?Math.sin(p*3.14)*5:0;c.strokeStyle='rgba(230,236,240,.85)';c.lineWidth=.6;c.beginPath();c.moveTo(h[0]-1,h[1]-13);c.lineTo(h[0]-7-pull,h[1]);c.lineTo(h[0]-1,h[1]+13);c.stroke();if(p<0||p>.5)line(c,h[0]-7-pull,h[1],h[0]+5,h[1],1,L.glow||'#ddd');ell(c,h[0],h[1],1.5,1.5,skin);return}
  if(wt=='crossbow'){const kick=p>=0?Math.sin(p*3.14)*2:0;const h=armTo(c,S[0],S[1],1.45,9,shade(arm,-.05),3);c.fillStyle='#4a3420';c.fillRect(h[0]-8-kick,h[1]-1.4,15,2.8);line(c,h[0]+6-kick,h[1]-7,h[0]+6-kick,h[1]+7,1.8,'#8a9098');line(c,h[0]+6-kick,h[1]-7,h[0]-2-kick,h[1],.6,'#ddd');line(c,h[0]+6-kick,h[1]+7,h[0]-2-kick,h[1],.6,'#ddd');ell(c,h[0],h[1]+1,1.5,1.5,skin);return}
  if(wt=='staff'||wt=='totem'){const A=cast>=0?2.6:(p>=0?swingA(p,.5,2.2,1.2):.45+(mov?sw*.3:0));const h=armTo(c,S[0],S[1],A,9.5,shade(arm,-.05),3);const tilt=cast>=0||p>=0?-.4:0;const tx=h[0]+Math.sin(tilt)*18,ty=h[1]-Math.cos(tilt)*18,bx=h[0]-Math.sin(tilt)*10,by=h[1]+Math.cos(tilt)*10;line(c,bx,by,tx,ty,1.8,wt=='totem'?'#5a4028':'#4a3a2a');
   if(wt=='totem'){ell(c,tx,ty-2,3,3.2,'#d8d2c0');ell(c,tx+1,ty-2.5,.8,.8,'#000');ell(c,tx-.8,ty-2.5,.8,.8,'#000');ell(c,tx-2.6,ty,1,3,'#c03a2a');ell(c,tx+2.6,ty,1,3,'#3a7a5a')}
   const gem=L.gem||'#fff';c.globalCompositeOperation='lighter';ell(c,tx,ty-(wt=='totem'?6:1),cast>=0||p>=0?4.5:3,cast>=0||p>=0?4.5:3,gem);c.globalCompositeOperation='source-over';ell(c,tx,ty-(wt=='totem'?6:1),1.6,1.6,'#fff');ell(c,h[0],h[1],1.6,1.6,skin);return}
  if(wt=='hammer'||wt=='greataxe'||wt=='club'){const A=swingA(p,-2.5,-2.9,1.5);const h=armTo(c,S[0],S[1],A,9,shade(arm,-.05),3.4);const dx=Math.sin(A+.15),dy=Math.cos(A+.15),ln=wt=='club'?16:21;const ex=h[0]+dx*ln,ey=h[1]+dy*ln;line(c,h[0]-dx*5,h[1]-dy*5,ex,ey,2.2,'#4a3420');
   c.save();c.translate(ex,ey);c.rotate(Math.atan2(dy,dx));if(wt=='hammer'){c.fillStyle=lg(c,0,-5,0,5,['#a8acb0','#4a4e52']);c.fillRect(-3,-6,8,12);c.strokeStyle='#1a1a1a';c.lineWidth=.8;c.strokeRect(-3,-6,8,12);c.fillStyle='#c9a66a';c.fillRect(-1,-6,1.4,12)}else if(wt=='greataxe'){c.fillStyle=lg(c,0,-8,0,8,['#e0e4e8','#6a7078']);c.beginPath();c.moveTo(-4,-1.5);c.quadraticCurveTo(4,-11,8,-6);c.quadraticCurveTo(3,0,8,6);c.quadraticCurveTo(4,11,-4,1.5);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=.6;c.stroke()}else{ell(c,0,0,6,4.2,rg(c,0,0,6,['#8a6a48','#4a3420','#1a1008']));c.fillStyle='#aaa';for(let i=0;i<4;i++)c.fillRect(-3+i*2,-4.5,1,1.5)}c.restore();ell(c,h[0],h[1],1.7,1.7,skin);return}
  if(wt=='maceShield'||wt=='spearShield'){
   if(wt=='maceShield'){const A=swingA(p,.4,-2.4,1.4);const h=armTo(c,S[0],S[1],A,9.5,shade(arm,-.05),3.2);const dx=Math.sin(A+.2),dy=Math.cos(A+.2);line(c,h[0],h[1],h[0]+dx*10,h[1]+dy*10,1.8,'#4a3a28');ell(c,h[0]+dx*12,h[1]+dy*12,3.4,3.4,rg(c,h[0]+dx*12,h[1]+dy*12,3.4,['#d8dce0','#6a6e74','#1a1c20']));c.fillStyle='#222';for(let k=0;k<6;k++){const a=k*1.05;c.fillRect(h[0]+dx*12+Math.cos(a)*3.6-.6,h[1]+dy*12+Math.sin(a)*3.6-.6,1.2,1.2)}ell(c,h[0],h[1],1.6,1.6,skin)}
   else{const thr=p>=0?Math.sin(p*3.14)*5:0;const h=armTo(c,S[0],S[1],1.2,8.5,shade(arm,-.05),3);line(c,h[0]-12+thr,h[1]+3,h[0]+14+thr,h[1]-4,1.5,'#6a5038');c.fillStyle='#c8ccd0';c.beginPath();c.moveTo(h[0]+14+thr,h[1]-6);c.lineTo(h[0]+19+thr,h[1]-5.3);c.lineTo(h[0]+14+thr,h[1]-2.3);c.fill();ell(c,h[0],h[1],1.5,1.5,skin)}return}
  if(wt=='claws'){const A=swingA(p,.5,-1.8,1.6);const h=armTo(c,S[0],S[1],A,10,shade(skin,-.2),3);c.strokeStyle='#e8e0c8';c.lineWidth=.9;for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(h[0],h[1]);c.lineTo(h[0]+Math.sin(A+k*.3)*5,h[1]+Math.cos(A+k*.3)*5);c.stroke()}return}
  const A=swingA(p,.4,-2,1.4);armTo(c,S[0],S[1],A,9.5,shade(arm,-.05),3)};
 const shield=()=>{if(wt=='maceShield'){c.fillStyle=lg(c,0,-25,0,-9,[shade(arm,.25),shade(arm,-.35)]);c.beginPath();c.moveTo(1,-25);c.lineTo(9.5,-24);c.lineTo(9,-14);c.quadraticCurveTo(6,-9,4.5,-8.5);c.quadraticCurveTo(1.5,-10,1,-14);c.closePath();c.fill();c.strokeStyle=trim;c.lineWidth=1.1;c.stroke();ell(c,5.2,-18,2,2.1,'#d8d2c0');ell(c,4.5,-18.4,.6,.6,'#000');ell(c,6,-18.4,.6,.6,'#000')}
  if(wt=='spearShield'){ell(c,4.2,-18,4.8,6,lg(c,0,-24,0,-12,[shade(arm,.3),shade(arm,-.35)]));c.strokeStyle=trim;c.lineWidth=1;c.beginPath();c.ellipse(4.2,-18,4.8,6,0,0,6.283);c.stroke();ell(c,4.6,-18,1.2,1.4,trim)}};
 if(!back){cape();weapon(false);legs();torso();shield();head();weapon(true)}
 else{weapon(true);legs();torso();head();cape();weapon(false)}
 c.restore()}
function drawBeast(c,x,y,kind,o){c.save();c.translate(x,y);const big=kind=='alpha'||kind=='brood';const s=big?1.35:1;ell(c,0,0,10*s,3.2*s,'rgba(0,0,0,.45)');c.scale(o.dir*s,s);const ph=o.walk,mov=o.mov,p=o.atk;
 if(kind=='wolf'||kind=='alpha'){const col=kind=='alpha'?['#9a9a98','#4a4a48','#151514']:['#8a7a68','#4a3e30','#14100c'];const lunge=p>=0?Math.sin(p*3.14)*3:0;c.translate(lunge,0);
  for(const k of[0,1,2,3]){const fx=k<2?6:-7,a=mov?Math.sin(ph+(k%2?3.14:0)+(k<2?0:1.6))*.5:0;line(c,fx,-8,fx+Math.sin(a)*7,-1,2.4,k%2?col[2]:col[1]);}
  c.strokeStyle=col[1];c.lineWidth=2.8;c.lineCap='round';c.beginPath();c.moveTo(-10,-10);c.quadraticCurveTo(-15,-13+Math.sin(o.t*5)*1.5,-18,-9);c.stroke();
  ell(c,-1,-10,11,5.5,lg(c,0,-16,0,-4,[col[0],col[1],col[2]]));if(kind=='alpha')ell(c,4,-11,5.5,6,'rgba(220,220,215,.45)');
  c.fillStyle=lg(c,0,-18,0,-8,[col[0],col[2]]);c.beginPath();c.moveTo(7,-15);c.lineTo(15,-12.5);c.lineTo(18,-10.5);c.lineTo(15,-9);c.lineTo(8,-9);c.closePath();c.fill();
  c.fillStyle=col[2];c.beginPath();c.moveTo(8,-15);c.lineTo(9,-20);c.lineTo(11,-15);c.fill();c.globalCompositeOperation='lighter';ell(c,13,-13,1.2,.8,'#ffd36b');c.globalCompositeOperation='source-over';if(p>=0)line(c,15,-9.5,18,-8,.8,'#eee')}
 else{const col=kind=='brood'?['#4a2a3a','#2a1420','#0a0408']:['#3a2a2a','#20141a','#080406'];for(let k=0;k<4;k++)for(const sd of[-1,1]){const a=mov?Math.sin(ph*1.5+k)*.4:0;const bx=1+k*1.5-3,ex=bx+sd*0+(k-1.5)*6;c.strokeStyle=col[1];c.lineWidth=1.3;c.beginPath();c.moveTo(bx,-7);c.quadraticCurveTo(ex+Math.sin(a)*2,-14,ex*1.3+Math.sin(a)*3,0);c.stroke()}
  ell(c,-5,-8,7,6,rg(c,-5,-8,7,[col[0],col[1],col[2]]));c.fillStyle='rgba(200,60,60,.5)';c.beginPath();c.moveTo(-7,-12);c.lineTo(-4,-10);c.lineTo(-7,-8);c.fill();ell(c,3,-7,3.6,3.2,col[1]);c.globalCompositeOperation='lighter';ell(c,5,-8,.9,.9,'#ff4040');ell(c,4.4,-6.6,.7,.7,'#ff4040');c.globalCompositeOperation='source-over'}
 c.restore()}
function drawSiege(c,x,y,team,o){c.save();c.translate(x,y);ell(c,0,0,16,5,'rgba(0,0,0,.45)');c.scale(o.dir,1);const p=o.atk;c.fillStyle=lg(c,0,-14,0,-4,['#6a5038','#3a2818']);c.fillRect(-13,-13,26,8);for(const wx of[-9,9]){ell(c,wx,-4,4.2,4.2,'#2a1a10');ell(c,wx,-4,2.4,2.4,'#5a4028')}const A=p>=0?-1.4+Math.sin(p*3.14)*1.4:-.3;c.save();c.translate(-6,-13);c.rotate(A);line(c,0,0,22,0,2.4,'#5a4028');ell(c,22,0,3.2,2.4,'#3a2818');c.restore();c.fillStyle=TC[team];c.fillRect(8,-24,1.2,11);c.beginPath();c.moveTo(9.2,-24);c.lineTo(15,-22);c.lineTo(9.2,-19.5);c.fill();c.restore()}
function drawWyrm(c,x,y,o){c.save();c.translate(x,y);ell(c,0,4,50,16,'rgba(0,0,0,.5)');const t=o.t,p=o.atk;
 for(let i=22;i>=0;i--){const a=i*.45+t*.2,r=8+i*1.5,cx=Math.cos(a)*r*1.6,cy=Math.sin(a)*r*.6-6;const rr=13-i*.32;ell(c,cx,cy,rr,rr*.85,rg(c,cx,cy,rr,['#a8503a','#5a1a10','#1a0604']));if(i%3==0){c.fillStyle='#d8cfb6';c.beginPath();c.moveTo(cx-2,cy-rr*.7);c.lineTo(cx,cy-rr*1.3);c.lineTo(cx+2,cy-rr*.7);c.fill()}}
 c.scale(o.dir,1);const lunge=p>=0?Math.sin(p*3.14)*16:0;const hx=18+lunge,hy=-48+Math.sin(t*1.5)*3+lunge*.4;c.strokeStyle=lg(c,0,-50,0,0,['#8a3a28','#3a0e08']);c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(4,-8);c.quadraticCurveTo(2,-34,hx-4,hy+4);c.stroke();
 c.fillStyle=rg(c,hx,hy,14,['#b8604a','#6a2014','#200604']);c.beginPath();c.moveTo(hx-8,hy-6);c.lineTo(hx+8,hy-8);c.lineTo(hx+18,hy-2+(p>=0?-3:0));c.lineTo(hx+16,hy+1);c.lineTo(hx+6,hy+1);c.lineTo(hx+17,hy+5+(p>=0?5:0));c.lineTo(hx+4,hy+8);c.lineTo(hx-8,hy+5);c.closePath();c.fill();
 c.fillStyle='#d8cfb6';for(const k of[0,1]){c.beginPath();c.moveTo(hx-4+k*4,hy-6);c.quadraticCurveTo(hx-12+k*3,hy-18,hx-16+k*4,hy-16);c.lineTo(hx-2+k*4,hy-4);c.fill()}
 c.globalCompositeOperation='lighter';ell(c,hx+7,hy-3,2.2,1.4,'#ffb040');if(p>=0&&p<.6){ell(c,hx+22,hy+2,10,6,'rgba(255,120,30,.5)')}c.globalCompositeOperation='source-over';c.restore()}
function spr(w,h,ss,fn){const c=document.createElement('canvas');c.width=Math.ceil(w*ss);c.height=Math.ceil(h*ss);const g=c.getContext('2d');g.scale(ss,ss);fn(g);return{c,w,h}}
const SPR={};
function buildSprites(ss){
 for(const t of[0,1]){const tc=TC[t],cloth=t?'#6a1410':'#1a4a6a';
  SPR['tw'+t]=spr(100,150,ss,g=>{ell(g,54,132,42,13,'rgba(0,0,0,.5)');for(let i=0;i<7;i++){const a=i*.9;ell(g,50+Math.cos(a)*36,128+Math.sin(a)*12,4,3,'#2a2622')}
   g.fillStyle=lg(g,16,0,84,0,['#5a544e','#3a3632','#1a1816']);g.fillRect(16,118,68,10);ell(g,50,128,34,10,'#1e1b19');ell(g,50,118,34,10,lg(g,16,108,84,128,['#6a645c','#3a3632']));
   g.fillStyle=lg(g,33,0,67,0,['#7a7268','#57504a','#2e2a26','#161412']);g.fillRect(33,48,34,72);ell(g,50,120,17,5,'#2e2a26');
   g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(let y=54;y<118;y+=7){g.beginPath();g.moveTo(33,y);g.lineTo(67,y);g.stroke();for(let x=36+((y/7)%2)*5;x<66;x+=10){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+7);g.stroke()}}
   g.fillStyle=lg(g,0,62,0,96,[cloth,shade(cloth,-.4)]);g.beginPath();g.moveTo(43,60);g.lineTo(57,60);g.lineTo(57,92);g.lineTo(50,97);g.lineTo(43,92);g.closePath();g.fill();g.strokeStyle=tc;g.lineWidth=1.2;g.stroke();g.fillStyle=tc;g.beginPath();g.moveTo(50,68);g.lineTo(54,76);g.lineTo(50,84);g.lineTo(46,76);g.closePath();g.fill();
   g.fillStyle=lg(g,26,0,74,0,['#8a8278','#4a443e','#201d1a']);g.fillRect(28,40,44,10);ell(g,50,50,22,6,'#2a2622');ell(g,50,40,22,7,lg(g,28,34,72,48,['#7a7268','#3a3632']));ell(g,50,40,15,4.5,'#141210');
   for(let i=0;i<6;i++){const x=29+i*7.6;g.fillStyle=lg(g,x,0,x+5,0,['#8a8278','#3a3632']);g.fillRect(x,30,5,10)}
   g.fillStyle=tc;g.globalAlpha=.6;g.fillRect(35,44,30,1.5);g.globalAlpha=1});
  SPR['bk'+t]=spr(130,110,ss,g=>{ell(g,66,94,58,14,'rgba(0,0,0,.5)');g.fillStyle=lg(g,0,50,0,92,['#5a544e','#2a2622']);g.fillRect(14,50,102,42);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(let y=56;y<92;y+=7){g.beginPath();g.moveTo(14,y);g.lineTo(116,y);g.stroke()}
   g.fillStyle='#120e0c';g.beginPath();g.moveTo(56,92);g.lineTo(56,70);g.quadraticCurveTo(65,60,74,70);g.lineTo(74,92);g.closePath();g.fill();g.fillStyle=tc;g.globalAlpha=.35;g.fillRect(58,72,14,20);g.globalAlpha=1;
   g.fillStyle=lg(g,0,16,0,52,['#3a3438','#1a161a']);g.beginPath();g.moveTo(6,52);g.lineTo(30,18);g.lineTo(100,18);g.lineTo(124,52);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.08)';for(let x=12;x<120;x+=7){g.beginPath();g.moveTo(x,52);g.lineTo(x<65?30+(x-12)*.38:100-(118-x)*.38,18);g.stroke()}line(g,30,18,100,18,2,'#5a5258');
   for(const bx of[24,96]){g.fillStyle=lg(g,0,56,0,84,[cloth,shade(cloth,-.4)]);g.beginPath();g.moveTo(bx-6,56);g.lineTo(bx+6,56);g.lineTo(bx+6,80);g.lineTo(bx,85);g.lineTo(bx-6,80);g.closePath();g.fill();g.strokeStyle=tc;g.lineWidth=1;g.stroke()}});
  SPR['ct'+t]=spr(220,230,ss,g=>{ell(g,112,206,100,30,'rgba(0,0,0,.55)');
   g.fillStyle=lg(g,14,0,206,0,['#5e5750','#35302b','#12100e']);g.fillRect(18,180,184,20);ell(g,110,200,92,22,'#1a1714');ell(g,110,180,92,22,lg(g,18,160,202,200,['#6a625a','#35302b']));
   for(let i=0;i<10;i++){const a=3.14+i*.35;const px=110+Math.cos(a)*84,py=180+Math.sin(a)*18;g.fillStyle=lg(g,px-5,0,px+5,0,['#8a8278','#3a3430']);g.fillRect(px-5,py-26,10,26);ell(g,px,py-26,5,2,'#9a9288')}
   g.fillStyle=lg(g,50,0,170,0,['#6a625a','#45403a','#26221e','#121010']);g.fillRect(52,118,116,62);ell(g,110,180,58,14,'#26221e');ell(g,110,118,58,14,lg(g,52,104,168,132,['#7a7268','#3a3430']));
   g.strokeStyle='rgba(0,0,0,.35)';for(let y=126;y<178;y+=8){g.beginPath();g.moveTo(52,y);g.lineTo(168,y);g.stroke()}
   g.fillStyle='#0e0c0a';g.beginPath();g.moveTo(96,180);g.lineTo(96,150);g.quadraticCurveTo(110,136,124,150);g.lineTo(124,180);g.closePath();g.fill();g.fillStyle=tc;g.globalAlpha=.4;g.fillRect(99,152,22,28);g.globalAlpha=1;
   g.fillStyle=lg(g,80,0,140,0,['#6a625a','#3a3430','#161412']);g.beginPath();g.moveTo(80,118);g.lineTo(98,40);g.lineTo(122,40);g.lineTo(140,118);g.closePath();g.fill();g.strokeStyle=tc;g.globalAlpha=.55;g.lineWidth=2;g.beginPath();g.moveTo(110,112);g.lineTo(110,48);g.stroke();g.globalAlpha=1;
   ell(g,110,40,16,5,'#2a2622');for(let i=0;i<5;i++){const x=95+i*7;g.fillStyle='#5a524a';g.fillRect(x,32,4,8)}
   for(const bx of[70,150]){g.fillStyle=lg(g,0,124,0,160,[cloth,shade(cloth,-.4)]);g.beginPath();g.moveTo(bx-7,124);g.lineTo(bx+7,124);g.lineTo(bx+7,154);g.lineTo(bx,160);g.lineTo(bx-7,154);g.closePath();g.fill();g.strokeStyle=tc;g.lineWidth=1;g.stroke()}});
  SPR['fo'+t]=spr(170,100,ss,g=>{ell(g,86,62,76,26,'rgba(0,0,0,.5)');g.fillStyle=lg(g,10,0,160,0,['#6a625a','#35302b','#12100e']);g.fillRect(12,48,148,12);ell(g,86,60,74,24,'#1a1714');ell(g,86,48,74,24,lg(g,12,24,160,72,['#7a7268','#35302b']));ell(g,86,48,64,19,'#0a1418');
   g.fillStyle=lg(g,0,10,0,46,['#8a8278','#3a3430']);g.fillRect(80,14,12,34);ell(g,86,14,9,3.5,'#9a9288')})}}
function drawCrystal(c,x,y,r,col,t){const bob=Math.sin(t*2+x)*2.5;y+=bob;c.fillStyle='rgba(0,0,0,.3)';const g=lg(c,x-r,y-r*1.6,x+r,y+r*1.2,['#ffffff',col,shade(col,-.75)]);c.fillStyle=g;c.beginPath();c.moveTo(x,y-r*1.7);c.lineTo(x+r,y-r*.2);c.lineTo(x,y+r*1.3);c.lineTo(x-r,y-r*.2);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.stroke();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(x,y-r*1.7);c.lineTo(x+r*.4,y-r*.3);c.lineTo(x,y-r*.1);c.closePath();c.fill();return y}
function drawGlyph(g,gl,col,S){g.save();g.scale(S/64,S/64);g.fillStyle=lg(g,0,0,0,64,['#2a2422','#0e0c0b']);g.fillRect(0,0,64,64);g.strokeStyle='#3a322c';g.lineWidth=2;g.strokeRect(1,1,62,62);
 const C=col,D=shade(col,-.6),Lt=shade(col,.5),R=(x,y,r)=>rg(g,x,y,r,[Lt,C,D]),Ln=(a,b,c2,d,w,s)=>{g.lineCap='round';line(g,a,b,c2,d,w,s)};
 switch(gl){
  case'potion':g.fillStyle=R(32,40,15);g.beginPath();g.arc(32,40,15,0,6.283);g.fill();g.fillStyle='#8a6a48';g.fillRect(27,14,10,12);g.fillStyle='#d8c8a8';g.fillRect(26,12,12,4);break;
  case'vial':g.fillStyle=R(32,40,14);g.beginPath();g.moveTo(22,24);g.lineTo(42,24);g.lineTo(46,52);g.lineTo(18,52);g.closePath();g.fill();g.fillStyle='#8a6a48';g.fillRect(27,12,10,12);break;
  case'scroll':g.fillStyle='#d8c8a0';g.fillRect(14,18,36,28);g.fillStyle='#a8946a';g.beginPath();g.arc(14,32,6,0,6.283);g.arc(50,32,6,0,6.283);g.fill();g.strokeStyle=C;g.lineWidth=2.5;g.beginPath();g.arc(32,32,8,0,6.283);g.stroke();break;
  case'eye':g.fillStyle='#5a4028';g.fillRect(29,30,6,26);ell(g,32,24,14,9,'#e8e0d0');ell(g,32,24,7,7,R(32,24,7));ell(g,32,24,3,3,'#000');break;
  case'band':g.strokeStyle=C;g.lineWidth=7;g.beginPath();g.ellipse(32,34,16,10,0,0,6.283);g.stroke();g.strokeStyle=Lt;g.lineWidth=2;g.beginPath();g.ellipse(32,31,16,10,0,3.4,6);g.stroke();break;
  case'belt':g.fillStyle=lg(g,0,24,0,40,[Lt,C,D]);g.fillRect(8,25,48,14);g.fillStyle='#c9a66a';g.fillRect(26,22,12,20);g.fillStyle='#1a1410';g.fillRect(29,26,6,12);break;
  case'gloves':case'gauntlet':g.fillStyle=lg(g,18,0,46,0,[Lt,C,D]);g.beginPath();g.moveTo(18,52);g.lineTo(18,26);g.lineTo(22,14);g.lineTo(42,14);g.lineTo(46,26);g.lineTo(46,52);g.closePath();g.fill();for(let k=0;k<4;k++)Ln(23+k*6,14,23+k*6,26,2,D);g.fillStyle='#6b4a22';g.fillRect(16,46,32,8);break;
  case'robe':g.fillStyle=lg(g,14,0,50,0,[Lt,C,D]);g.beginPath();g.moveTo(24,10);g.lineTo(40,10);g.lineTo(52,54);g.lineTo(12,54);g.closePath();g.fill();Ln(32,12,32,54,2,D);break;
  case'sash':g.fillStyle=lg(g,0,0,64,64,[Lt,C,D]);g.beginPath();g.moveTo(10,14);g.lineTo(22,10);g.lineTo(54,46);g.lineTo(44,54);g.closePath();g.fill();break;
  case'sword':Ln(16,50,46,18,6,'#d0d6dc');Ln(30,34,46,18,3,C);Ln(10,42,22,54,4,'#c9a66a');Ln(10,54,16,48,5,'#4a2a18');break;
  case'pick':Ln(14,54,40,14,4,'#5a4028');g.fillStyle=R(40,16,12);g.beginPath();g.moveTo(22,10);g.quadraticCurveTo(40,6,58,18);g.lineTo(42,18);g.closePath();g.fill();break;
  case'mask':g.fillStyle=R(32,30,18);g.beginPath();g.moveTo(14,18);g.quadraticCurveTo(32,8,50,18);g.quadraticCurveTo(50,46,32,54);g.quadraticCurveTo(14,46,14,18);g.fill();ell(g,24,28,5,3,'#000');ell(g,40,28,5,3,'#000');break;
  case'cuirass':g.fillStyle=lg(g,14,0,50,0,[Lt,C,D]);g.beginPath();g.moveTo(14,16);g.lineTo(24,12);g.lineTo(32,18);g.lineTo(40,12);g.lineTo(50,16);g.lineTo(46,52);g.lineTo(18,52);g.closePath();g.fill();Ln(32,18,32,52,2,D);break;
  case'heart':case'heartbig':g.fillStyle=R(32,36,gl=='heartbig'?20:15);g.beginPath();g.moveTo(32,54);g.bezierCurveTo(8,40,16,20,32,30);g.bezierCurveTo(48,20,56,40,32,54);g.fill();if(gl=='heartbig'){g.strokeStyle='#e8c46a';g.lineWidth=2;g.stroke()}break;
  case'cloak':case'mantle':g.fillStyle=lg(g,0,10,0,56,[Lt,C,D]);g.beginPath();g.moveTo(22,10);g.lineTo(42,10);g.quadraticCurveTo(56,36,50,56);g.lineTo(14,56);g.quadraticCurveTo(8,36,22,10);g.fill();if(gl=='mantle'){g.strokeStyle='#e8c46a';g.lineWidth=2.5;g.stroke()}break;
  case'ring':g.strokeStyle=lg(g,16,0,48,0,['#f0d890','#8a6a28']);g.lineWidth=6;g.beginPath();g.arc(32,36,13,0,6.283);g.stroke();ell(g,32,22,6,6,R(32,22,6));break;
  case'gem':Ln(20,10,32,24,2,'#c9a66a');Ln(44,10,32,24,2,'#c9a66a');g.fillStyle=R(32,40,14);g.beginPath();g.moveTo(32,24);g.lineTo(44,38);g.lineTo(32,54);g.lineTo(20,38);g.closePath();g.fill();break;
  case'stone':g.fillStyle=R(32,34,18);g.beginPath();g.moveTo(16,30);g.lineTo(28,14);g.lineTo(46,20);g.lineTo(50,40);g.lineTo(34,52);g.lineTo(18,44);g.closePath();g.fill();break;
  case'boot':g.fillStyle=lg(g,0,10,0,54,[Lt,C,D]);g.beginPath();g.moveTo(22,10);g.lineTo(36,10);g.lineTo(36,40);g.lineTo(52,46);g.lineTo(52,54);g.lineTo(20,54);g.closePath();g.fill();g.fillStyle='#e8d8b8';for(let k=0;k<3;k++){g.beginPath();g.moveTo(14-k*3,22+k*8);g.lineTo(22,20+k*8);g.lineTo(22,26+k*8);g.fill()}break;
  case'shard':g.fillStyle=R(32,32,20);g.beginPath();g.moveTo(32,8);g.lineTo(44,30);g.lineTo(36,56);g.lineTo(22,34);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=1;g.stroke();break;
  case'axe':Ln(16,56,44,12,4,'#5a4028');g.fillStyle=R(46,22,16);g.beginPath();g.moveTo(36,14);g.quadraticCurveTo(58,10,56,34);g.quadraticCurveTo(46,26,40,26);g.closePath();g.fill();break;
  case'fang':g.fillStyle=R(30,30,26);g.beginPath();g.moveTo(20,12);g.quadraticCurveTo(50,20,44,54);g.quadraticCurveTo(36,34,20,12);g.fill();break;
  case'shield':g.fillStyle=lg(g,0,8,0,56,[Lt,C,D]);g.beginPath();g.moveTo(32,8);g.lineTo(52,16);g.quadraticCurveTo(52,44,32,56);g.quadraticCurveTo(12,44,12,16);g.closePath();g.fill();g.strokeStyle='#c9a66a';g.lineWidth=2.5;g.stroke();break;
  case'staff':case'rod':Ln(18,56,40,14,4,'#5a4028');ell(g,42,12,8,8,R(42,12,8));if(gl=='staff'){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(48,22);g.lineTo(42,30);g.lineTo(50,32);g.lineTo(44,42);g.stroke()}break;
  case'thorn':g.fillStyle=lg(g,14,0,50,0,[Lt,C,D]);g.fillRect(16,16,32,36);g.fillStyle='#d8cfb6';for(let k=0;k<6;k++){g.beginPath();g.moveTo(16+k*6,16);g.lineTo(19+k*6,6);g.lineTo(22+k*6,16);g.fill()}break;
  case'sun':g.fillStyle=R(32,32,14);g.beginPath();g.arc(32,32,13,0,6.283);g.fill();g.strokeStyle=C;g.lineWidth=3;for(let k=0;k<8;k++){const a=k*.785;g.beginPath();g.moveTo(32+Math.cos(a)*17,32+Math.sin(a)*17);g.lineTo(32+Math.cos(a)*25,32+Math.sin(a)*25);g.stroke()}break;
  case'banner':Ln(18,8,18,58,3,'#5a4028');g.fillStyle=lg(g,0,10,0,46,[Lt,C,D]);g.beginPath();g.moveTo(20,10);g.lineTo(50,10);g.lineTo(50,40);g.lineTo(35,48);g.lineTo(20,40);g.closePath();g.fill();break;
  case'daggers':Ln(14,52,40,14,4,'#d0d6dc');Ln(50,52,24,14,4,'#d0d6dc');Ln(14,52,20,46,5,C);Ln(50,52,44,46,5,C);break;
  case'lance':Ln(10,58,50,10,4,'#3a2a3a');g.fillStyle=R(50,12,10);g.beginPath();g.moveTo(44,8);g.lineTo(58,4);g.lineTo(54,18);g.closePath();g.fill();break;
  case'relic':g.fillStyle=lg(g,0,12,0,54,['#f8e8b0','#a8864a']);g.fillRect(22,20,20,32);ell(g,32,20,10,4,'#f8e8b0');ell(g,32,34,6,6,R(32,34,6));break;
  case'scythe':Ln(20,58,36,8,3.5,'#3a2818');g.fillStyle=R(34,14,16);g.beginPath();g.moveTo(36,8);g.quadraticCurveTo(10,8,8,30);g.quadraticCurveTo(18,16,36,14);g.closePath();g.fill();break;
  case'mirror':ell(g,32,28,14,18,'#c9a66a');ell(g,32,28,11,15,R(32,28,11));Ln(32,46,32,58,4,'#c9a66a');break;
  case'crown':g.fillStyle=R(32,36,20);g.beginPath();g.moveTo(12,46);g.lineTo(12,22);g.lineTo(22,32);g.lineTo(32,16);g.lineTo(42,32);g.lineTo(52,22);g.lineTo(52,46);g.closePath();g.fill();ell(g,32,40,3,3,'#a3141a');break;
  default:ell(g,32,32,14,14,R(32,32,14))}
 g.restore()}
