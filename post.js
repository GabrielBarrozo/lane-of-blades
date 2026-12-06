'use strict';
// Graphics quality presets, adaptive downgrade and HDR bloom + color grading.
(function(){
const PRESETS={
 low:{nm:'Low',dpr:1,shadow:0,bloom:0,msaa:0,grass:.3,parts:700,lights:0,mist:0,glowW:0},
 medium:{nm:'Medium',dpr:1.35,shadow:1024,bloom:1,msaa:0,grass:.65,parts:1500,lights:0,mist:1,glowW:1},
 high:{nm:'High',dpr:1.8,shadow:2048,bloom:1,msaa:4,grass:1,parts:2400,lights:3,mist:1,glowW:1}};
const LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}},SS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;
let mode=LS('lob-gfx')||'auto',level=mode=='auto'?(LS('lob-gfx-auto')||(phone?'medium':'high')):mode;
R3.Q=PRESETS[level];R3.maxDpr=R3.Q.dpr;R3.gfx=()=>({mode,level});
const post={on:false};R3.post=post;
let rtS,rtA,rtB,rtC,rtD,qs,qc,quad,mBright,mBlur,mComp,W=1,H=1,ready=false;
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function mk(fs,u){return new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:fs,depthTest:false,depthWrite:false,toneMapped:false})}
function rt(w,h,samples,depth){const r=new THREE.WebGLRenderTarget(Math.max(1,w),Math.max(1,h),{type:THREE.HalfFloatType,depthBuffer:!!depth,samples:samples||0});r.texture.minFilter=r.texture.magFilter=THREE.LinearFilter;return r}
function setup(){const r=R3.renderer;qs=new THREE.Scene();qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
 mBright=mk('uniform sampler2D t;uniform float thr,ex;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*ex;float l=max(c.r,max(c.g,c.b));float k=smoothstep(thr,thr*1.8,l);gl_FragColor=vec4(c*k,1.);}',{t:{value:null},thr:{value:1},ex:{value:1}});
 mBlur=mk('uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.2270;c+=(texture2D(t,vUv+d*1.3846).rgb+texture2D(t,vUv-d*1.3846).rgb)*.3162;c+=(texture2D(t,vUv+d*3.2308).rgb+texture2D(t,vUv-d*3.2308).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new THREE.Vector2()}});
 mComp=mk(`uniform sampler2D s,b1,b2;uniform float ex,bs,night;varying vec2 vUv;
vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c*=ex/.6;c=O*fit(I*c);return clamp(c,0.,1.);}
vec3 srgb(vec3 c){return mix(pow(c,vec3(1./2.4))*1.055-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
void main(){vec3 c=texture2D(s,vUv).rgb;vec3 bl=texture2D(b1,vUv).rgb*.75+texture2D(b2,vUv).rgb*1.1;c+=bl*bs;c=aces(c);
float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.9);
c*=mix(vec3(.93,1.0,1.06),vec3(1.06,1.0,.92),smoothstep(.05,.6,l));c=mix(c,c*vec3(.72,.82,1.12),night*.55);
c=c*c*(3.-2.*c)*.28+c*.72;vec2 q=vUv-.5;c*=1.-dot(q,q)*.55;
gl_FragColor=vec4(srgb(clamp(c,0.,1.)),1.);}`,{s:{value:null},b1:{value:null},b2:{value:null},ex:{value:1.5},bs:{value:.55},night:{value:0}});
 ready=true;size()}
function size(){if(!ready)return;const r=R3.renderer,v=new THREE.Vector2();r.getDrawingBufferSize(v);W=v.x;H=v.y;[rtS,rtA,rtB,rtC,rtD].forEach(x=>x&&x.dispose());const ms=r.capabilities.isWebGL2?R3.Q.msaa:0;rtS=rt(W,H,ms,true);
 rtA=rt(W>>1,H>>1);rtB=rt(W>>1,H>>1);rtC=rt(W>>2,H>>2);rtD=rt(W>>2,H>>2)}
function pass(mat,target){quad.material=mat;const r=R3.renderer;r.setRenderTarget(target);r.render(qs,qc)}
post.render=function(){const r=R3.renderer;if(!ready)setup();const n=R3.night||0;
 r.setRenderTarget(rtS);r.render(R3.scene,R3.cam);
 const ex=r.toneMappingExposure*(1-n*.18);mBright.uniforms.t.value=rtS.texture;mBright.uniforms.ex.value=ex/.6*.55;mBright.uniforms.thr.value=1;pass(mBright,rtA);
 mBlur.uniforms.t.value=rtA.texture;mBlur.uniforms.d.value.set(1.2/rtA.width,0);pass(mBlur,rtB);mBlur.uniforms.t.value=rtB.texture;mBlur.uniforms.d.value.set(0,1.2/rtA.height);pass(mBlur,rtA);
 mBlur.uniforms.t.value=rtA.texture;mBlur.uniforms.d.value.set(1/rtA.width,0);pass(mBlur,rtC);mBlur.uniforms.t.value=rtC.texture;mBlur.uniforms.d.value.set(0,1.6/rtC.height);pass(mBlur,rtD);mBlur.uniforms.t.value=rtD.texture;mBlur.uniforms.d.value.set(1.6/rtC.width,0);pass(mBlur,rtC);
 const U=mComp.uniforms;U.s.value=rtS.texture;U.b1.value=rtA.texture;U.b2.value=rtC.texture;U.ex.value=ex;U.night.value=n;pass(mComp,null)};
function apply(){const Q=R3.Q;R3.maxDpr=Q.dpr;if(!R3.ready)return;const sun=R3.sun;sun.castShadow=Q.shadow>0;if(Q.shadow&&sun.shadow.mapSize.x!=Q.shadow){sun.shadow.mapSize.set(Q.shadow,Q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 for(const im of R3.grass||[])im.count=Math.max(0,Math.floor(im.userData.full*Q.grass));R3.PT.cap=Q.parts;post.on=!!Q.bloom;if(R3.fxApplyQ)R3.fxApplyQ();if(R3._args)R3.resize(...R3._args);size()}
R3.setGfx=function(m){mode=m;SS('lob-gfx',m);if(m!='auto')level=m;else level=LS('lob-gfx-auto')||(phone?'medium':'high');R3.Q=PRESETS[level];apply();paint()};
R3.onInit.unshift(()=>{apply()});R3.onResize.push(()=>size());
// adaptive quality
let fr=0,acc=0,last=performance.now(),slow=0;R3.fps=60;
R3.onFrame.push(()=>{const now=performance.now(),d=now-last;last=now;if(d>250)return;fr++;acc+=d;if(acc<4000)return;R3.fps=fr*1000/acc;fr=0;acc=0;paint();
 if(mode!='auto'||typeof state=='undefined'||state!='play'||document.hidden)return;if(R3.fps<(level=='high'?42:30))slow++;else slow=0;
 if(slow>=2&&level!='low'){level=level=='high'?'medium':'low';SS('lob-gfx-auto',level);R3.Q=PRESETS[level];apply();slow=0;if(window.toast)toast('Graphics set to '+R3.Q.nm+' for smoother play')}});
// settings UI
let box,btn;function paint(){if(!box)return;box.querySelectorAll('button[data-m]').forEach(b=>{const on=b.dataset.m==mode;b.style.background=on?'#a3141a':'rgba(30,26,24,.9)';b.style.borderColor=on?'#e8c46a':'#5a4a3a'});box.querySelector('#gfxi').textContent=(mode=='auto'?'Auto: '+PRESETS[level].nm+'  ·  ':'')+Math.round(R3.fps)+' fps'}
function ui(){const z=document.getElementById('zoom');if(!z||btn)return;btn=document.createElement('button');btn.id='gfxb';btn.setAttribute('aria-label','Graphics settings');btn.textContent='⚙';z.insertBefore(btn,z.firstChild);
 box=document.createElement('div');box.id='gfx';box.style.cssText='position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center';
 box.innerHTML='<div style="background:#141110;border:2px solid #5a4a3a;border-radius:12px;padding:16px 18px;min-width:240px;color:#e6dccb;font:600 14px system-ui;text-align:center"><div style="font-size:17px;color:#e8c46a;margin-bottom:10px">Graphics</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+['auto','low','medium','high'].map(m=>'<button data-m="'+m+'" style="padding:10px;border-radius:8px;border:2px solid #5a4a3a;color:#e6dccb;font:700 14px system-ui">'+m[0].toUpperCase()+m.slice(1)+'</button>').join('')+'</div><div id="gfxi" style="margin-top:10px;font-size:12px;opacity:.75"></div><button id="gfxc" style="margin-top:12px;padding:8px 22px;border-radius:8px;border:2px solid #5a4a3a;background:#2a2220;color:#e6dccb;font:700 14px system-ui">Close</button></div>';
 document.body.appendChild(box);const stop=e=>{e.stopPropagation()};box.addEventListener('pointerdown',stop);
 btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();box.style.display='flex';paint()});
 box.addEventListener('click',e=>{const m=e.target.dataset&&e.target.dataset.m;if(m)R3.setGfx(m);if(e.target.id=='gfxc'||e.target===box)box.style.display='none'})}
if(document.readyState=='loading')addEventListener('DOMContentLoaded',ui);else ui();
})();
