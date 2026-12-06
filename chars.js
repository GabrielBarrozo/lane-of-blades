'use strict';
const PERSONA={
 ashka:{bio:'A pit-fighter from the burning salt flats who was struck by a falling star and lived. The ember still burns in her blades, and it is always hungry.',spawn:['The coals are hungry.','Let us light this lane up.'],kill:['Ashes to ashes.','Burned out.','Nothing left but smoke.'],ult:['Rise, phoenix!','Everything burns!'],death:['My fire... fades...'],low:['Need to cool off.']},
 morrow:{bio:'Keeper of a forgotten crypt, Morrow kept his oath long after his flesh rotted away. He guards the living now, because the dead have nothing left to lose.',spawn:['The grave is patient. So am I.'],kill:['Another for the crypt.','Rest in the dark.'],ult:['The earth remembers!'],death:['I will return. I always do.'],low:['These bones need mending.']},
 seren:{bio:'Last ranger of a frozen mountain pass, Seren hunts with bolts carved from glacier ice. She has never needed a second shot.',spawn:['Cold hands, steady aim.'],kill:['Frozen solid.','One shot.'],ult:['Winter comes for you.'],death:['So... cold...'],low:['Falling back.']},
 vael:{bio:'An apprentice who stole a living storm from her master\'s tower. The lightning answers to her now, most of the time.',spawn:['The sky is listening.'],kill:['Struck down!','Grounded.'],ult:['Tempest, hear me!'],death:['The storm... breaks.'],low:['My spark is fading.']},
 brakka:{bio:'Warlord of the northern clans, Brakka settles every dispute with a single swing. Nobody has ever asked for a second one.',spawn:['Brakka is here. Run.'],kill:['Too small!','Ha! Next!'],ult:['Avalanche!'],death:['Not... yet...'],low:['Brakka needs a breather.']},
 nyre:{bio:'Nyre was hanged for treason and simply refused to stay dead. She walks in the shadows now, crossing names off a very long list.',spawn:['They never see me coming.'],kill:['Your name is crossed off.','Quiet now.'],ult:['You are already dead.'],death:['The shadows... take me back.'],low:['Into the dark.']},
 oriel:{bio:'A dawn priestess who walked out of a burning temple without a scratch. Wherever she goes, the fallen find the strength to stand again.',spawn:['Light guide us.'],kill:['Rest now.','Be at peace.'],ult:['Let there be light!'],death:['The dawn will come again.'],low:['I must recover.']},
 grothak:{bio:'Grothak has been dead for three hundred years and keeps practicing swamp magic out of pure stubbornness. His curses are older than most kingdoms.',spawn:['Bones creak. Curses brew.'],kill:['Hehehe. Toad soup.','Croak.'],ult:['Breathe deep the plague!'],death:['I will be back. I am good at that.'],low:['Old bones, old bones.']},
 kestrel:{bio:'A bounty hunter who has chased contracts across three kingdoms. She charges extra for heroes, and double for kings.',spawn:['Contract accepted.'],kill:['Bounty collected.','Clean shot.'],ult:['Rain of steel!'],death:['Should have charged more...'],low:['Not worth dying for.']},
 thorne:{bio:'Thorne swore an oath to a dead king and kept it anyway. Where he plants his shield, the line does not break.',spawn:['The oath holds.'],kill:['Yield.','The line holds.'],ult:['Stand and be judged!'],death:['My oath... ends...'],low:['I will not kneel.']},
 hask:{bio:'Hask drags the living back to the grave one chain-length at a time. He hums while he works.',spawn:['Fresh meat on the road.'],kill:['Come here!','Mine now.'],ult:['Into the pit!'],death:['The chain... slips...'],low:['Still hungry...']},
 lyra:{bio:'Lyra only hunts under the moon. Her targets never see her, only the silver flash before the dark.',spawn:['The moon is watching.'],kill:['Gone with the night.','Quiet now.'],ult:['Moonfall!'],death:['The light... fades...'],low:['Time to vanish.']},
 mordecai:{bio:'Mordecai learned his craft in a crypt and never left. The dead answer when he calls, and they are not gentle.',spawn:['Rise, my servants.'],kill:['Another for the crypt.','Your bones are mine.'],ult:['Rise! RISE!'],death:['I will... return...'],low:['My servants! To me!']},
 ira:{bio:'Ira keeps the last flame of a burned temple. She heals her friends and lets the sun judge everyone else.',spawn:['Dawn comes for us all.'],kill:['Burned clean.','The sun has spoken.'],ult:['Let the dawn fall!'],death:['The light... endures...'],low:['Shield me, sun!']},
 korr:{bio:'Korr was a slave in the iron pits until he broke his chains over his master. He has been breaking things since.',spawn:['Iron breaks. I do not.'],kill:['Crushed!','Next!'],ult:['From the sky!'],death:['Chains... again...'],low:['Pain is nothing!']},
 ulmar:{bio:'Ulmar fights hardest when he is bleeding. His clan says he was born angry and has never once calmed down.',spawn:['Blood for the battle!'],kill:['MORE!','Weak!'],ult:['Nothing stops me!'],death:['Good... fight...'],low:['Just a scratch!']}};
const CHAR={
 ashka:{body:'Rogue',show:['Knife','Knife_Offhand'],style:'dual',tint:'#ffcdb8',sc:1},
 morrow:{body:'Skeleton_Warrior',att:[['Skeleton_Axe','r'],['Skeleton_Shield_Large_A','l']],style:'1h',tint:'#d4f2d4',sc:1.12},
 seren:{body:'Rogue_Hooded',show:['2H_Crossbow'],style:'r2',tint:'#cfe2ff',sc:1},
 vael:{body:'Mage',show:['2H_Staff'],style:'staff',tint:'#d4c6ff',sc:1},
 brakka:{body:'Barbarian',show:['2H_Axe'],style:'2h',tint:'#ffffff',sc:1.15},
 nyre:{body:'Skeleton_Rogue',att:[['Skeleton_Blade','r'],['Skeleton_Blade','l']],style:'dual',tint:'#d6c2ff',sc:1},
 oriel:{body:'Mage',show:['1H_Wand','Spellbook_open'],style:'staff',tint:'#fff4d8',sc:1},
 grothak:{body:'Skeleton_Mage',att:[['Skeleton_Staff','r']],style:'staff',tint:'#c8f0b0',sc:1.06},
 kestrel:{body:'Rogue',show:['1H_Crossbow','Knife_Offhand'],style:'r1',tint:'#f0e6d2',sc:1},
 ulmar:{body:'Barbarian',show:['1H_Axe','1H_Axe_Offhand'],hide:['Barbarian_Hat'],style:'dual',tint:'#ffc2b2',sc:1.1},
 thorne:{body:'Knight',show:['1H_Sword','Spike_Shield'],style:'1h',tint:'#b8c0cc',sc:1.06},
 hask:{body:'Skeleton_Warrior',att:[['Skeleton_Axe','r']],style:'1h',tint:'#c8a090',sc:1.18},
 lyra:{body:'Rogue_Hooded',show:['Knife','Knife_Offhand'],style:'dual',tint:'#8a9cff',sc:.98},
 mordecai:{body:'Skeleton_Mage',att:[['Skeleton_Staff','r']],style:'staff',tint:'#b8a0e0',sc:1.08},
 ira:{body:'Mage',show:['2H_Staff'],style:'staff',tint:'#ffd890',sc:1},
 korr:{body:'Barbarian',show:['1H_Axe','Barbarian_Round_Shield'],style:'1h',tint:'#a8b0b8',sc:1.22},
 summon:{body:'Skeleton_Warrior',att:[['Skeleton_Blade','r']],style:'1h',tint:'#a890d0',sc:.88},
 mel0:{body:'Knight',show:['1H_Sword','Round_Shield'],hide:['Knight_Cape'],style:'1h',tint:'#b8ccff',sc:.78},
 rng0:{body:'Mage',show:['1H_Wand'],hide:['Mage_Cape'],style:'staff',tint:'#b8ccff',sc:.74},
 mel1:{body:'Skeleton_Minion',att:[['Skeleton_Blade','r']],style:'1h',tint:'#ffc4b4',sc:.8},
 rng1:{body:'Skeleton_Mage',att:[['Skeleton_Staff','r']],style:'staff',tint:'#ffb4a4',sc:.76},
 n_ogre:{body:'Barbarian',show:['2H_Axe'],hide:['Barbarian_Hat'],style:'2h',tint:'#9cb88a',sc:1.45},
 n_shaman:{body:'Skeleton_Mage',att:[['Skeleton_Staff','r']],style:'staff',tint:'#a8d8ff',sc:.95}};
const ATK={dual:['Dualwield_Melee_Attack_Chop','Dualwield_Melee_Attack_Slice','Dualwield_Melee_Attack_Stab'],'1h':['1H_Melee_Attack_Chop','1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Slice_Horizontal'],'2h':['2H_Melee_Attack_Chop','2H_Melee_Attack_Slice'],r1:['1H_Ranged_Shoot'],r2:['2H_Ranged_Shoot'],staff:['Spellcast_Shoot']};
const CH={ready:false,progress:0,failed:false};
(function(){
const BODIES=['Knight','Barbarian','Mage','Rogue','Rogue_Hooded','Skeleton_Warrior','Skeleton_Mage','Skeleton_Rogue','Skeleton_Minion'],WEAP=['Skeleton_Blade','Skeleton_Axe','Skeleton_Staff','Skeleton_Shield_Large_A'];
const T={},W={},CLIPS={},MATS={},WSET={};let loader;const S=16.5;
function prepBody(name,g){const root=g.scene;const rig=root.getObjectByName('Rig')||root;const parts=rig.children.filter(c=>c.isSkinnedMesh);
 if(parts.length>1){try{const geos=parts.map(p=>{const gg=p.geometry.clone();try{THREE.BufferGeometryUtils.deinterleaveGeometry(gg)}catch(e){}for(const k of Object.keys(gg.attributes)){const a=gg.attributes[k];if(a.isInterleavedBufferAttribute){const n=new THREE.BufferAttribute(new a.array.constructor(a.count*a.itemSize),a.itemSize,a.normalized);for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)n.array[i*a.itemSize+c]=a.getComponent?a.getComponent(i,c):a.array[a.offset+i*a.data.stride+c];gg.setAttribute(k,n)}}for(const k of Object.keys(gg.attributes))if(!['position','normal','uv','skinIndex','skinWeight'].includes(k))gg.deleteAttribute(k);return gg});const need=['position','normal','uv','skinIndex','skinWeight'];for(const gg of geos){for(const k of need)if(!gg.attributes[k]){const n=gg.attributes.position.count;if(k=='uv')gg.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));else if(k=='normal')gg.computeVertexNormals()}if(!gg.index){const n=gg.attributes.position.count;const idx=[];for(let i=0;i<n;i++)idx.push(i);gg.setIndex(idx)}}const ok=geos.every(gg=>need.every(k=>gg.attributes[k]));const merged=ok?THREE.BufferGeometryUtils.mergeGeometries(geos,false):null;if(!ok)console.warn('skip merge',name);if(merged){const sm=new THREE.SkinnedMesh(merged,parts[0].material);sm.name='Body';sm.bind(parts[0].skeleton,parts[0].bindMatrix);for(const p of parts)rig.remove(p);rig.add(sm)}}catch(e){console.warn('merge',name,e)}}
 const ws=new Set();for(const hs of['handslotr','handslotl']){const b=root.getObjectByName(hs);if(b)b.traverse(o=>{if(o!==b&&o.name)ws.add(o.name)})}WSET[name]=ws;T[name]=root}
CH.load=function(onProgress){loader=new THREE.GLTFLoader();const files=[['anims','assets/anims.json'],...BODIES.map(b=>[b,'assets/'+b+'.json']),...WEAP.map(w=>['w_'+w,'assets/'+w+'.json'])];let done=0;
 return Promise.all(files.map(([k,url])=>new Promise((res,rej)=>loader.load(url,g=>{done++;CH.progress=done/files.length;onProgress&&onProgress(CH.progress);if(k=='anims'){for(const c of g.animations)CLIPS[c.name]=c}else if(k.startsWith('w_'))W[k.slice(2)]=g.scene;else prepBody(k,g);res()},undefined,e=>rej(e))))).then(()=>{CH.ready=true}).catch(e=>{console.warn('assets failed',e);CH.failed=true})};
function matFor(key,cfg,src,ghost){const k=key+'|'+src.uuid+(ghost?'g':'');if(MATS[k])return MATS[k];const m=src.clone();m.color=new THREE.Color(cfg.tint||'#ffffff').multiplyScalar(key.length>4&&!/^(mel|rng)/.test(key)?.86:.92);m.roughness=.72;m.metalness=.22;m.envMapIntensity=.75;if(ghost){m.transparent=true;m.opacity=.35}else if(R3.fogPatch)R3.fogPatch(m,'0.30,0.27,0.24','7.0');return MATS[k]=m}
CH.has=key=>CH.ready&&!!CHAR[key];
CH.make=function(key){const cfg=CHAR[key];const root=THREE.SkeletonUtils.clone(T[cfg.body]);const ws=WSET[cfg.body];const show=new Set(cfg.show||[]),hide=new Set(cfg.hide||[]);
 root.traverse(o=>{if(ws.has(o.name)&&!show.has(o.name))o.visible=false;if(hide.has(o.name))o.visible=false});
 for(const[w,side]of cfg.att||[]){const b=root.getObjectByName('handslot'+side);if(b&&W[w]){const wc=W[w].clone(true);b.add(wc)}}
 const meshes=[];root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.userData.src=o.userData.src||o.material;o.material=matFor(key,cfg,o.userData.src,false);meshes.push(o)}});
 const g=new THREE.Group();const s=S*(cfg.sc||1);root.scale.set(s,s,s);g.add(root);const mixer=new THREE.AnimationMixer(root);
 return{g,type:'kk',key,cfg,mixer,meshes,cur:null,action:null,lock:0,atkN:0,castN:0,movT:0,dead:false}};
CH.setGhost=function(m,on){if(m.ghost==on)return;m.ghost=on;for(const o of m.meshes)o.material=matFor(m.key,m.cfg,o.userData.src,on)};
function play(m,name,once,ts,fade){const clip=CLIPS[name];if(!clip)return;if(!once&&m.cur==name){m.action.timeScale=ts||1;return}const a=m.mixer.clipAction(clip);a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!once;a.timeScale=ts||1;a.enabled=true;a.setEffectiveWeight(1);if(m.action&&m.action!==a)a.crossFadeFrom(m.action,fade==null?.12:fade,false);a.play();m.action=a;m.cur=name;m.lock=once?clip.duration/(ts||1)*.92:0}
function castClip(u,m){const ab=u.def&&u.def.ab[u.castI||0];const ty=ab?ab.type:'';const melee=!u.ranged;if(ty=='dash'||ty=='charge'||(ty=='blink'&&!ab.behind))return['Dodge_Forward',1.2];if(ab&&ab.behind)return[ATK[m.cfg.style][0],1.8];if(ty=='nova')return melee?['2H_Melee_Attack_Spin',2.2]:['Spellcast_Raise',2.2];if(ty=='cone')return melee?[ATK[m.cfg.style][1]||ATK[m.cfg.style][0],1.5]:['Spellcast_Shoot',1.4];if(ty=='buff'||ty=='teambuff'||ty=='heal')return['Spellcast_Raise',2];if((u.castI==3)&&(ty=='zone'||ty=='storm'))return['Spellcast_Long',2.2];if(ty=='trap'||ty=='summon'||ty=='hook')return['Throw',1.6];if(ty=='leap')return['Dodge_Forward',.9];if(ty=='rot'||ty=='army'||ty=='shield')return['Spellcast_Raise',2];if(ty=='silencez')return['Spellcast_Long',2.2];return['Spellcast_Shoot',1.5]}
CH.anim=function(m,u,t,dt){m.lock-=dt;const dead=!u.alive||(u.kind=='hero'&&u.dead>0);
 if(dead){if(!m.dead){m.dead=true;play(m,Math.random()<.5?'Death_A':'Death_B',true,1.1,.1)}m.mixer.update(dt);return}
 if(m.dead){m.dead=false;m.cur=null}
 if(winner>=0&&u.kind=='hero'){if(u.team==winner){if(m.cur!='Cheer')play(m,'Cheer',false,1)}else if(m.cur!='Death_A'&&!m.dead){m.dead=true;play(m,'Death_A',true,1)}m.mixer.update(dt);return}
 if((u.atkN||0)!=m.atkN){m.atkN=u.atkN||0;const L=ATK[m.cfg.style]||ATK['1h'];const nm=L[(m.atkN)%L.length];const dur=CLIPS[nm]?CLIPS[nm].duration:1;const want=u.kind=='hero'?Math.min(.62,u.rate*.85):Math.min(.8,u.rate*.8);play(m,nm,true,dur/want,.06)}
 if((u.castN||0)!=m.castN){m.castN=u.castN||0;const[nm,sp]=castClip(u,m);play(m,nm,true,sp,.06)}
 m.movT=u.mov?.14:m.movT-dt;const moving=m.movT>0;
 if(u.chan){if(m.cur!='Spellcasting')play(m,'Spellcasting',false,1)}
 else if(m.lock>0&&!(moving&&m.cur&&m.cur.startsWith('Spellcast_Raise'))){}
 else if(moving){const sp=spdOf(u);if(u.kind=='hero')play(m,'Running_A',false,Math.max(.6,sp/185));else play(m,'Running_B',false,Math.max(.5,sp/150))}
 else if(u.stun>0&&u.hex<=0){if(m.cur!='Hit_A')play(m,'Hit_A',false,.35)}
 else play(m,m.cfg.style=='2h'?'2H_Melee_Idle':'Idle',false,1);
 m.mixer.update(dt)};
CH.portraits=function(defs,size){const rd=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rd.setPixelRatio(1);rd.setSize(size,size,false);rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=1.25;const out={};
 for(const def of defs){const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight('#d8e4f8','#3a2e22',1.4));const d=new THREE.DirectionalLight('#ffe8c8',2.6);d.position.set(-40,70,90);sc.add(d);const r=new THREE.DirectionalLight(def.look.glow||'#8090ff',1.6);r.position.set(60,30,-60);sc.add(r);
  const m=CH.make(def.id);for(const o of m.meshes){o.material=o.material.clone();o.material.onBeforeCompile=()=>{};o.material.customProgramCacheKey=()=>'pp'}m.mixer.clipAction(CLIPS[m.cfg.style=='2h'?'2H_Melee_Idle':'Idle']).play();m.mixer.update(.3);m.g.rotation.y=.42;sc.add(m.g);const k=CHAR[def.id].sc||1;const c=new THREE.PerspectiveCamera(28,1,1,800);c.position.set(0,30*k,64*k);c.lookAt(0,27*k,0);rd.render(sc,c);const cv=document.createElement('canvas');cv.width=cv.height=size;cv.getContext('2d').drawImage(rd.domElement,0,0);out[def.id]=cv}
 rd.dispose();try{rd.forceContextLoss()}catch(e){}return out};
CH.quote=function(h,kind){const P_=PERSONA[h.def&&h.def.id];if(!P_||!P_[kind])return;const L=P_[kind];h.bark={t:L[Math.floor(Math.random()*L.length)],l:3.2}};
})();
window.CH=CH;
