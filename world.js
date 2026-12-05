'use strict';
const WW=3200,WH=3200,CELL=32,GW=100;
const GRID=new Uint8Array(GW*GW);
const sym=p=>[WW-p[0],WH-p[1]];
const BASE=[{x:420,y:2780},{x:2780,y:420}];
const FOUNT=[{x:180,y:3020},{x:3020,y:180}];
const LANES={top:[[360,2560],[250,2200],[250,600],[360,360],[600,250],[2200,250],[2560,360]],mid:[[600,2600],[1600,1600],[2600,600]]};
LANES.bot=LANES.top.map(sym).reverse();
const RIVER=[];for(let i=0;i<=40;i++){const t=i/40,b=150+t*2900;RIVER.push([b+Math.sin(t*12)*40,b-Math.sin(t*12)*40])}
const CAMPS=[];[[650,1150,'wolves'],[790,1760,'spiders'],[1550,2200,'ogres'],[2150,2600,'wolves']].forEach(c=>{CAMPS.push({x:c[0],y:c[1],type:c[2],side:0,u:[],t:0});const s=sym(c);CAMPS.push({x:s[0],y:s[1],type:c[2],side:1,u:[],t:0})});
const BOSS={x:2260,y:1980};
const RUNES=[{x:1180,y:1220},{x:2020,y:1980}];
const BRAZ=[];
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));const x=ax+dx*t,y=ay+dy*t;return[Math.hypot(px-x,py-y),x,y,t]}
function polyNear(px,py,pl){let best=[1e9,0,0];for(let i=0;i<pl.length-1;i++){const r=segDist(px,py,pl[i][0],pl[i][1],pl[i+1][0],pl[i+1][1]);if(r[0]<best[0])best=r}return best}
function polyLen(pl){let s=0;for(let i=0;i<pl.length-1;i++)s+=Math.hypot(pl[i+1][0]-pl[i][0],pl[i+1][1]-pl[i][1]);return s}
function polyAt(pl,f){let L=polyLen(pl)*f;for(let i=0;i<pl.length-1;i++){const l=Math.hypot(pl[i+1][0]-pl[i][0],pl[i+1][1]-pl[i][1]);if(L<=l){const t=L/l;return{x:pl[i][0]+(pl[i+1][0]-pl[i][0])*t,y:pl[i][1]+(pl[i+1][1]-pl[i][1])*t,dx:(pl[i+1][0]-pl[i][0])/l,dy:(pl[i+1][1]-pl[i][1])/l}}L-=l}const n=pl.length-1;return{x:pl[n][0],y:pl[n][1],dx:0,dy:0}}
const JPATHS=[];
(function carve(){
 const setC=(cx,cy,v)=>{if(cx<1||cy<1||cx>=GW-1||cy>=GW-1)return;const i=cy*GW+cx;if(v>GRID[i]||v==3)GRID[i]=GRID[i]==3&&v!=3?3:v};
 const seg=(a,b,w,v)=>{const x0=Math.min(a[0],b[0])-w,x1=Math.max(a[0],b[0])+w,y0=Math.min(a[1],b[1])-w,y1=Math.max(a[1],b[1])+w;for(let cy=Math.floor(y0/CELL);cy<=y1/CELL;cy++)for(let cx=Math.floor(x0/CELL);cx<=x1/CELL;cx++){const px=cx*CELL+16,py=cy*CELL+16;if(segDist(px,py,a[0],a[1],b[0],b[1])[0]<w)setC(cx,cy,v)}};
 const circ=(x,y,r,v)=>seg([x,y],[x,y],r,v);
 const poly=(pl,w,v)=>{for(let i=0;i<pl.length-1;i++)seg(pl[i],pl[i+1],w,v)};
 for(const c of CAMPS){const tg=[];for(const k in LANES){const n=polyNear(c.x,c.y,LANES[k]);tg.push([n[0],n[1],n[2]])}const nr=polyNear(c.x,c.y,RIVER);tg.push([nr[0],nr[1],nr[2]]);tg.sort((a,b)=>a[0]-b[0]);for(let k=0;k<2;k++){const m=[(c.x+tg[k][1])/2+(k?40:-40),(c.y+tg[k][2])/2+(k?-40:40)];const p=[[c.x,c.y],m,[tg[k][1],tg[k][2]]];JPATHS.push(p);poly(p,48,1)}circ(c.x,c.y,105,1)}
 for(let s=0;s<2;s++){const cs=CAMPS.filter(c=>c.side==s);for(let i=0;i<cs.length-1;i++){const p=[[cs[i].x,cs[i].y],[(cs[i].x+cs[i+1].x)/2+30,(cs[i].y+cs[i+1].y)/2-30],[cs[i+1].x,cs[i+1].y]];JPATHS.push(p);poly(p,44,1)}}
 circ(BOSS.x,BOSS.y,120,1);const bn=polyNear(BOSS.x,BOSS.y,RIVER);poly([[BOSS.x,BOSS.y],[bn[1],bn[2]]],60,1);
 for(const r of RUNES)circ(r.x,r.y,70,1);
 for(const k in LANES)poly(LANES[k],100,2);
 for(let t=0;t<2;t++){circ(BASE[t].x,BASE[t].y,470,4);circ(FOUNT[t].x,FOUNT[t].y,230,4);seg([FOUNT[t].x,FOUNT[t].y],[BASE[t].x,BASE[t].y],150,4)}
 poly(RIVER,78,3);
 for(const k in LANES){const L=LANES[k],n=Math.floor(polyLen(L)/230);for(let i=1;i<n;i++){const p=polyAt(L,i/n);if(Math.hypot(p.x-1600,p.y-1600)<200)continue;if(Math.abs(p.x-p.y)<160)continue;if(Math.hypot(p.x-BASE[0].x,p.y-BASE[0].y)<500||Math.hypot(p.x-BASE[1].x,p.y-BASE[1].y)<500)continue;BRAZ.push({x:p.x-p.dy*92,y:p.y+p.dx*92},{x:p.x+p.dy*92,y:p.y-p.dx*92})}}
})();
const cellAt=(x,y)=>{const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);if(cx<0||cy<0||cx>=GW||cy>=GW)return 0;return GRID[cy*GW+cx]};
const walkable=(x,y)=>cellAt(x,y)>0;
const side=(x,y)=>y>x?0:1;
function clearLine(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/14);for(let i=1;i<=n;i++){const t=i/n;if(!walkable(x0+(x1-x0)*t,y0+(y1-y0)*t))return false}return true}
function nearestWalk(x,y){if(walkable(x,y))return[x,y];const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);for(let r=1;r<20;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.abs(dx)!=r&&Math.abs(dy)!=r)continue;const X=cx+dx,Y=cy+dy;if(X<0||Y<0||X>=GW||Y>=GW)continue;if(GRID[Y*GW+X])return[X*CELL+16,Y*CELL+16]}return[x,y]}
const AG=new Float32Array(GW*GW),AF=new Float32Array(GW*GW),AP=new Int32Array(GW*GW),AS=new Uint32Array(GW*GW);let AST=1;
function findPath(sx,sy,tx,ty){const s=nearestWalk(sx,sy),e=nearestWalk(tx,ty);const S=Math.floor(s[1]/CELL)*GW+Math.floor(s[0]/CELL),T=Math.floor(e[1]/CELL)*GW+Math.floor(e[0]/CELL);AST++;
 const heap=[S];AG[S]=0;AF[S]=0;AP[S]=-1;AS[S]=AST;const tx_=T%GW,ty_=Math.floor(T/GW);let found=false,it=0;
 const push=n=>{heap.push(n);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(AF[heap[p]]<=AF[n])break;heap[i]=heap[p];i=p}heap[i]=n};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let i=0;const n=heap.length;for(;;){let l=2*i+1,r=l+1,m=i;let mv=AF[last];if(l<n&&AF[heap[l]]<mv){m=l;mv=AF[heap[l]]}if(r<n&&AF[heap[r]]<mv)m=r;if(m==i)break;heap[i]=heap[m];i=m}heap[i]=last}return top};
 const closed=new Uint8Array(GW*GW);
 while(heap.length&&it++<12000){const c=pop();if(closed[c])continue;closed[c]=1;if(c==T){found=true;break}const cx=c%GW,cy=Math.floor(c/GW);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GW)continue;const n=ny*GW+nx;if(!GRID[n]||closed[n])continue;if(dx&&dy&&(!GRID[cy*GW+nx]||!GRID[ny*GW+cx]))continue;const g=AG[c]+(dx&&dy?1.414:1);if(AS[n]==AST&&g>=AG[n])continue;AS[n]=AST;AG[n]=g;AP[n]=c;const hx=Math.abs(nx-tx_),hy=Math.abs(ny-ty_);AF[n]=g+Math.max(hx,hy)+.414*Math.min(hx,hy);push(n)}}
 if(!found)return null;const pts=[];let c=T;while(c!=-1&&c!=S){pts.push([(c%GW)*CELL+16,Math.floor(c/GW)*CELL+16]);c=AP[c]}pts.reverse();pts[pts.length-1]=e;
 const out=[];let cur=[sx,sy],i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!clearLine(cur[0],cur[1],pts[j][0],pts[j][1]))j--;out.push(pts[j]);cur=pts[j];i=j+1}return out}

const TREES=[];const TB={};const TBS=200;
(function trees(){let s=12345;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let cy=0;cy<GW;cy++)for(let cx=0;cx<GW;cx++){if(GRID[cy*GW+cx])continue;let edge=false;for(let d=-2;d<=2&&!edge;d++)for(let e=-2;e<=2;e++){const X=cx+e,Y=cy+d;if(X>=0&&Y>=0&&X<GW&&Y<GW&&GRID[Y*GW+X]){edge=true;break}}
  const n=edge?2:1;for(let k=0;k<n;k++){const x=cx*CELL+R()*CELL,y=cy*CELL+R()*CELL;const sd=side(x,y);TREES.push({x,y,r:edge?11+R()*7:13+R()*8,k:R()<.28?'pine':(sd==1&&R()<.3?'dead':'leaf'),v:R(),sd})}}
 TREES.sort((a,b)=>a.y-b.y);for(const t of TREES){const bx=Math.floor(t.x/TBS),by=Math.floor(t.y/TBS);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const k=(bx+dx)+','+(by+dy);(TB[k]||(TB[k]=[])).push(t)}}})();
function hash(x,y){let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295}
const TILE=400;const tileCache=new Map();let tileScale=1;
function drawTree(b,t){const x=t.x,y=t.y,r=t.r,v=t.v,sd=t.sd;b.fillStyle='rgba(0,0,0,.4)';b.beginPath();b.ellipse(x+r*.5,y+2,r*1.1,r*.45,0,0,6.283);b.fill();
 if(t.k=='dead'){b.strokeStyle='#2a1f18';b.lineCap='round';b.lineWidth=3;b.beginPath();b.moveTo(x,y);b.lineTo(x,y-r*2);b.stroke();b.lineWidth=1.6;for(let k=0;k<5;k++){const a=-1.57+(k-2)*.5+v,l=r*(.6+((k*7+v*10)%3)*.15);b.beginPath();b.moveTo(x,y-r*(1.1+k*.18));b.lineTo(x+Math.cos(a)*l,y-r*(1.1+k*.18)+Math.sin(a)*l);b.stroke()}return}
 b.fillStyle='#2a1c12';b.fillRect(x-2,y-r*.9,4,r*.9);
 if(t.k=='pine'){const cols=sd?['#141a10','#1c2416','#26301c']:['#0c1a12','#122818','#1a3a22'];for(let k=0;k<3;k++){const yy=y-r*.6-k*r*.55,w=r*(1-k*.25);b.fillStyle=cols[k];b.beginPath();b.moveTo(x-w,yy);b.lineTo(x,yy-r*1.05);b.lineTo(x+w,yy);b.closePath();b.fill();b.fillStyle='rgba(255,255,255,.05)';b.beginPath();b.moveTo(x-w*.2,yy-r*.3);b.lineTo(x,yy-r*1.05);b.lineTo(x-w*.6,yy);b.closePath();b.fill()}return}
 const pal=sd?['#15190e','#1f2615','#2c331c','#3a4224']:['#0d1a10','#142a18','#1d3a22','#2a4e2e'];
 const cy=y-r*1.25;for(let k=0;k<5;k++){const a=k*1.26+v*6,ox=Math.cos(a)*r*.42,oy=Math.sin(a)*r*.3;const g=b.createRadialGradient(x+ox-r*.2,cy+oy-r*.25,1,x+ox,cy+oy,r*.7);g.addColorStop(0,pal[3]);g.addColorStop(.5,pal[2]);g.addColorStop(1,pal[0]);b.fillStyle=g;b.beginPath();b.arc(x+ox,cy+oy,r*.68,0,6.283);b.fill()}
 b.fillStyle=sd?'rgba(140,130,60,.12)':'rgba(120,170,90,.1)';b.beginPath();b.arc(x-r*.3,cy-r*.35,r*.3,0,6.283);b.fill()}
function makeTile(tx,ty){const c=document.createElement('canvas');const px=Math.ceil(TILE*tileScale);c.width=c.height=px;const b=c.getContext('2d');b.scale(tileScale,tileScale);b.translate(-tx*TILE,-ty*TILE);
 const x0=tx*TILE,y0=ty*TILE;b.fillStyle='#0a0f09';b.fillRect(x0,y0,TILE,TILE);
 const c0=Math.max(0,Math.floor(x0/CELL)-1),c1=Math.min(GW-1,Math.floor((x0+TILE)/CELL)+1),r0=Math.max(0,Math.floor(y0/CELL)-1),r1=Math.min(GW-1,Math.floor((y0+TILE)/CELL)+1);
 for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const h=hash(cx,cy);b.fillStyle=h<.33?'#0d130b':h<.66?'#10160d':'#0b100a';b.fillRect(cx*CELL,cy*CELL,CELL,CELL)}
 const layer=(v,col,rad)=>{for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const g=GRID[cy*GW+cx];if(g!=v&&!(v==1&&g>=1&&g!=3))continue;const h=hash(cx,cy),x=cx*CELL+16+(h-.5)*8,y=cy*CELL+16+(hash(cy,cx)-.5)*8;b.fillStyle=typeof col=='function'?col(x,y,h):col;b.beginPath();b.arc(x,y,rad+h*4,0,6.283);b.fill()}};
 layer(1,(x,y,h)=>side(x,y)?(h<.5?'#1d1a12':'#211d14'):(h<.5?'#16200f':'#1a2412'),24);
 layer(2,(x,y,h)=>h<.5?'#2f281f':'#2a241c',23);
 layer(4,(x,y,h)=>side(x,y)?(h<.5?'#2c2422':'#272020'):(h<.5?'#25282c':'#212428'),23);
 layer(3,(x,y,h)=>h<.5?'#0b1d25':'#0a1a21',24);
 for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const g=GRID[cy*GW+cx];const h=hash(cx+7,cy+3),h2=hash(cx+11,cy+5);const x=cx*CELL,y=cy*CELL;
  if(g==1){if(h<.6){b.strokeStyle=side(x,y)?'rgba(120,110,60,.35)':'rgba(90,140,60,.35)';b.lineWidth=1;for(let k=0;k<4;k++){const gx=x+hash(cx*3+k,cy)*CELL,gy=y+hash(cx,cy*3+k)*CELL;b.beginPath();b.moveTo(gx,gy);b.lineTo(gx+(hash(k,cx)-.5)*4,gy-5);b.stroke()}}if(h2<.15){b.fillStyle='#3a362e';b.beginPath();b.ellipse(x+16,y+16,4,3,0,0,6.283);b.fill()}}
  else if(g==2){for(let k=0;k<3;k++){b.fillStyle=hash(cx+k,cy-k)<.5?'rgba(70,58,44,.55)':'rgba(15,12,9,.5)';b.beginPath();b.ellipse(x+hash(cx*5+k,cy)*CELL,y+hash(cx,cy*5+k)*CELL,1.5+h*3,1+h2*2,h*3,0,6.283);b.fill()}}
  else if(g==4){const sd=side(x,y);b.fillStyle=sd?'#3a302c':'#30343a';b.fillRect(x+1,y+1,14,14);b.fillRect(x+17,y+1,14,14);b.fillRect(x+1,y+17,14,14);b.fillRect(x+17,y+17,14,14);b.fillStyle='rgba(0,0,0,.35)';b.fillRect(x+1,y+14,30,2);b.fillRect(x+1,y+30,30,2);b.fillStyle='rgba(255,255,255,.04)';b.fillRect(x+1,y+1,30,1);b.fillRect(x+1,y+17,30,1)}
  else if(g==3){if(h<.4){b.strokeStyle='rgba(140,190,205,.16)';b.lineWidth=1.2;b.beginPath();b.moveTo(x+4,y+h2*30);b.quadraticCurveTo(x+12,y+h2*30-3,x+24,y+h2*30);b.stroke()}}}
 for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){if(GRID[cy*GW+cx]!=3)continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=GRID[(cy+dy)*GW+cx+dx];if(n&&n!=3){b.strokeStyle='rgba(170,210,220,.12)';b.lineWidth=2;b.beginPath();b.arc(cx*CELL+16+dx*14,cy*CELL+16+dy*14,6,0,6.283);b.stroke()}}}
 for(const z of BRAZ){if(z.x<x0-30||z.x>x0+TILE+30||z.y<y0-30||z.y>y0+TILE+30)continue;b.fillStyle='rgba(0,0,0,.5)';b.beginPath();b.ellipse(z.x+4,z.y+2,9,4,0,0,6.283);b.fill();b.fillStyle='#2a2522';b.fillRect(z.x-2,z.y-14,4,14);const g=b.createLinearGradient(z.x-7,0,z.x+7,0);g.addColorStop(0,'#5a524a');g.addColorStop(1,'#1a1614');b.fillStyle=g;b.beginPath();b.moveTo(z.x-8,z.y-18);b.lineTo(z.x+8,z.y-18);b.lineTo(z.x+5,z.y-13);b.lineTo(z.x-5,z.y-13);b.closePath();b.fill();b.fillStyle='#0b0807';b.fillRect(z.x-6,z.y-19,12,2)}
 for(const c of CAMPS){if(Math.abs(c.x-x0-TILE/2)>TILE/2+80||Math.abs(c.y-y0-TILE/2)>TILE/2+80)continue;for(let k=0;k<10;k++){const a=k*.63,rr=70+hash(k,c.x)*12;b.fillStyle='#2e2a22';b.beginPath();b.ellipse(c.x+Math.cos(a)*rr,c.y+Math.sin(a)*rr*.8,6,4,0,0,6.283);b.fill()}b.fillStyle='#1a1410';b.beginPath();b.ellipse(c.x,c.y+4,12,6,0,0,6.283);b.fill();b.strokeStyle='#4a3a28';b.lineWidth=3;for(let k=0;k<4;k++){b.beginPath();b.moveTo(c.x-9+k*5,c.y+6);b.lineTo(c.x+9-k*5,c.y);b.stroke()}}
 if(Math.abs(BOSS.x-x0-TILE/2)<TILE/2+160&&Math.abs(BOSS.y-y0-TILE/2)<TILE/2+160){b.strokeStyle='rgba(120,40,20,.5)';b.lineWidth=3;b.beginPath();b.ellipse(BOSS.x,BOSS.y,100,70,0,0,6.283);b.stroke();for(let k=0;k<14;k++){const a=k*.449;b.fillStyle='#3a2a22';b.beginPath();b.ellipse(BOSS.x+Math.cos(a)*112,BOSS.y+Math.sin(a)*82,8,6,0,0,6.283);b.fill()}for(let k=0;k<6;k++){const a=k*1.05+.3;b.fillStyle='#d8cfb6';b.beginPath();b.ellipse(BOSS.x+Math.cos(a)*60,BOSS.y+Math.sin(a)*40,5,2,a,0,6.283);b.fill()}}
 for(const r of RUNES){if(Math.abs(r.x-x0-TILE/2)>TILE/2+40||Math.abs(r.y-y0-TILE/2)>TILE/2+40)continue;b.strokeStyle='rgba(200,180,120,.35)';b.lineWidth=2;b.beginPath();b.ellipse(r.x,r.y,26,15,0,0,6.283);b.stroke()}
 for(let t=0;t<2;t++){const f=FOUNT[t],B=BASE[t],sc=t?'rgba(217,68,58,.3)':'rgba(79,179,217,.3)';if(Math.abs(B.x-x0-TILE/2)<TILE/2+300&&Math.abs(B.y-y0-TILE/2)<TILE/2+300){b.strokeStyle=sc;b.lineWidth=3;b.beginPath();b.ellipse(B.x,B.y,170,120,0,0,6.283);b.stroke();for(let k=0;k<16;k++){const a=k*.3927;b.save();b.translate(B.x+Math.cos(a)*170,B.y+Math.sin(a)*120);b.rotate(a);b.fillStyle=sc;b.fillRect(-2,-7,4,14);b.restore()}}}
 const bx0=Math.floor(x0/TBS),by0=Math.floor(y0/TBS),seen=new Set();for(let by=by0;by<=by0+2;by++)for(let bx=bx0;bx<=bx0+2;bx++){const arr=TB[bx+','+by];if(!arr)continue;for(const t of arr)seen.add(t)}
 const list=[...seen].filter(t=>t.x>x0-40&&t.x<x0+TILE+40&&t.y>y0-10&&t.y<y0+TILE+60).sort((a,b)=>a.y-b.y);for(const t of list)drawTree(b,t);
 return c}
function getTile(tx,ty,budget){const k=tx+','+ty;let e=tileCache.get(k);if(e){e.u=performance.now();return e.c}if(!budget.n)return null;budget.n--;const c=makeTile(tx,ty);tileCache.set(k,{c,u:performance.now()});if(tileCache.size>24){let ok=null,ou=1e18;for(const[kk,v]of tileCache)if(v.u<ou){ou=v.u;ok=kk}tileCache.delete(ok)}return c}
function clearTiles(){tileCache.clear()}
let MINI=null;
function buildMini(){MINI=document.createElement('canvas');MINI.width=MINI.height=200;const b=MINI.getContext('2d');for(let cy=0;cy<GW;cy++)for(let cx=0;cx<GW;cx++){const g=GRID[cy*GW+cx];b.fillStyle=g==0?(side(cx*32,cy*32)?'#141710':'#0e1a10'):g==1?'#2a2a1c':g==2?'#4a3e2e':g==3?'#1a3a4a':'#3a3638';b.fillRect(cx*2,cy*2,2,2)}}
