/* ================= V5 — THE REAL MACHINE, PREMIUM LAYER =================
   One fixed WebGL stage carries the whole journey:
   boot panels split open on the ABSO wordmark (DOM, in abso's own
   italic chrome logo style — it flies into the header as the hero
   settles), the Blender-built robot.glb floats in an energy field
   (drag to spin, tap a part), scroll then flies the camera through
   a staged explosion of its named parts into the core, and every
   chamber change is veiled by the metallic wipe.
   Sound is the V3 synthesised engine — loud, limiter-protected. */
(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s);};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));};
var RM=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var hasGsap=(typeof gsap!=='undefined');
var hasST=hasGsap&&(typeof ScrollTrigger!=='undefined');
if(hasST){gsap.registerPlugin(ScrollTrigger);}
var Q=new URLSearchParams(location.search);

/* ================= AUDIO — fully synthesised, no files (V3 engine) ================= */
var AudioSys={
  ctx:null,master:null,muted:false,
  init:function(){
    if(this.ctx)return;
    try{
      var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return;
      this.ctx=new AC();
      this.master=this.ctx.createGain(); this.master.gain.value=this.muted?0:1.6;
      this.comp=this.ctx.createDynamicsCompressor();
      this.comp.threshold.value=-14; this.comp.knee.value=18; this.comp.ratio.value=12;
      this.comp.attack.value=0.003; this.comp.release.value=0.24;
      this.master.connect(this.comp); this.comp.connect(this.ctx.destination);
    }catch(e){this.ctx=null;}
  },
  unlock:function(){ this.init(); if(this.ctx&&this.ctx.state==='suspended'){this.ctx.resume();} },
  now:function(){return this.ctx?this.ctx.currentTime:0;},
  env:function(g,t,a,peak,dur){
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak,0.0002),t+a);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  },
  tone:function(type,f0,f1,dur,peak,delay){
    if(!this.ctx||this.muted)return;
    var t=this.now()+(delay||0);
    var o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(f0,t);
    if(f1&&f1!==f0){o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+dur);}
    this.env(g,t,0.012,peak,dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t+dur+0.05);
  },
  noise:function(dur,peak,freq,q,delay){
    if(!this.ctx||this.muted)return;
    var t=this.now()+(delay||0);
    var len=Math.max(1,Math.floor(dur*this.ctx.sampleRate));
    var buf=this.ctx.createBuffer(1,len,this.ctx.sampleRate);
    var d=buf.getChannelData(0);
    for(var i=0;i<len;i++){d[i]=(Math.random()*2-1)*(1-i/len);}
    var src=this.ctx.createBufferSource(); src.buffer=buf;
    var f=this.ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q||1.1;
    var g=this.ctx.createGain(); this.env(g,t,0.008,peak,dur);
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t);
  },
  click:function(){ this.tone('square',2100,900,0.07,0.10); this.noise(0.05,0.09,3200,1); this.tone('sine',180,90,0.06,0.09); },
  servo:function(){ this.tone('sawtooth',140,660,0.42,0.045); this.tone('sine',70,220,0.42,0.055); this.noise(0.4,0.028,900,0.8); },
  powerup:function(){ this.tone('sine',110,880,0.85,0.15); this.tone('sine',220,1320,0.8,0.07,0.08); this.tone('triangle',440,1760,0.7,0.055,0.16); this.noise(0.5,0.035,2400,0.7); },
  clank:function(){ this.tone('triangle',3200,2400,0.09,0.09); this.tone('square',1250,700,0.12,0.06); this.noise(0.08,0.08,5200,2); },
  /* V5 distinct tap voices: card / tag / chip / GPU panel */
  cardTap:function(){ this.tone('triangle',880,1320,0.14,0.11); this.noise(0.06,0.05,2600,1.4); this.tone('sine',220,160,0.10,0.07); },
  tagTap:function(){ this.tone('square',1560,1560,0.05,0.07); this.tone('square',2340,2340,0.07,0.06,0.055); this.noise(0.04,0.04,4200,2); },
  chipTap:function(){ this.tone('sine',1175,1760,0.12,0.10); this.tone('sine',2350,2350,0.08,0.04,0.03); },
  coreTap:function(){ this.tone('sine',196,392,0.32,0.13); this.tone('triangle',588,1176,0.28,0.07,0.04); this.noise(0.22,0.04,1800,0.9); },
  toggleMute:function(){
    this.muted=!this.muted;
    if(this.master){this.master.gain.setTargetAtTime(this.muted?0:1.6,this.now(),0.02);}
    return this.muted;
  }
};
window.AudioSys=AudioSys;
window.addEventListener('pointerdown',function(){AudioSys.unlock();},{passive:true});
var sBtn=$('#soundBtn');
if(sBtn){sBtn.addEventListener('click',function(e){
  e.stopPropagation(); AudioSys.unlock();
  var m=AudioSys.toggleMute();
  sBtn.classList.toggle('muted',m);
  sBtn.setAttribute('aria-label',m?'Unmute sound':'Mute sound');
  if(!m){AudioSys.click();}
});}
$$('.btn,.wa-btn').forEach(function(b){
  b.addEventListener('pointerdown',function(e){
    AudioSys.unlock(); AudioSys.click();
    var r=b.getBoundingClientRect();
    var s=document.createElement('span'); s.className='ripple';
    var size=Math.max(r.width,r.height)*1.1;
    s.style.width=s.style.height=size+'px';
    s.style.left=((e.clientX||r.left+r.width/2)-r.left-size/2)+'px';
    s.style.top=((e.clientY||r.top+r.height/2)-r.top-size/2)+'px';
    b.appendChild(s); setTimeout(function(){s.remove();},620);
  });
});

/* ================= Smooth scroll (Lenis, V3 wiring) ================= */
var lenis=null;
if(window.Lenis&&hasGsap&&!RM){
  lenis=new Lenis({duration:1.15,smoothWheel:true});
  document.documentElement.classList.add('lenis-on');
  if(hasST){lenis.on('scroll',ScrollTrigger.update);}
  gsap.ticker.add(function(time){lenis.raf(time*1000);});
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); /* released once the intro finishes */
}
$$('a[href^="#"]').forEach(function(a){
  a.addEventListener('click',function(e){
    var id=a.getAttribute('href');
    if(id.length>1){
      var target=$(id);
      if(target){ e.preventDefault(); if(lenis){lenis.scrollTo(target);} else {target.scrollIntoView({behavior:'smooth'});} }
    }
  });
});

/* ================= THREE — the stage ================= */
var stage='intro';               /* intro | hero | dive | inside */
var modelReady=false, introDone=false, glOK=false;
var renderer,scene,camera,bot=null,fieldMat,coreMat,wipeMat,wipeScene,wipeCam,wipeRenderer;
var shaderMats=[], wipeCleared=true;
var partsFound=[], partRecs=[], gearNodes=[];
var introWord=$('#introWord'), brandName=$('#brand .bname');
/* The composed figure, measured from the GLB (halo width, feet to head
   top, centre height) in model units — framing is computed from this,
   never guessed. The loose exterior gears sit outside this box and are
   tucked away at rest (see the part registry). */
var FIG={w:3.78,h:4.40,y0:0.02,cy:2.21};
var fitDist=9.2, diveP=0, lastBeat=-1, botScaleTarget=0.95, stackSpin=[];
var HERO_POS=[0.8,2.45,9.2], HERO_LOOK=[0,2.02,0], insideTween=null;
var spinY=0, spinVel=0, lastTouch=0;

function makeStudioEnv(){
  var ec=document.createElement('canvas'); ec.width=1024; ec.height=512;
  var g=ec.getContext('2d');
  /* High-contrast studio: bright softboxes for highlights, a DEEP
     graphite horizon band and a dark floor so the chrome picks up dark
     reflections too — bright-on-bright was washing the robot out. */
  var grad=g.createLinearGradient(0,0,0,512);
  grad.addColorStop(0,'#ffffff'); grad.addColorStop(0.30,'#d9e4f4');
  grad.addColorStop(0.44,'#93a9c9'); grad.addColorStop(0.52,'#131d2f');
  grad.addColorStop(0.58,'#24334d'); grad.addColorStop(0.72,'#5d7498');
  grad.addColorStop(1,'#2c3f5c');
  g.fillStyle=grad; g.fillRect(0,0,1024,512);
  g.fillStyle='rgba(255,255,255,0.97)';
  g.fillRect(110,100,190,120); g.fillRect(630,70,250,160); g.fillRect(415,290,160,90);
  g.fillStyle='rgba(10,16,28,0.88)'; g.fillRect(905,90,105,170);
  g.fillStyle='rgba(25,120,255,0.55)'; g.fillRect(885,300,95,150);
  g.fillStyle='rgba(8,12,22,0.55)'; g.fillRect(300,330,220,60);
  var tex=new THREE.CanvasTexture(ec);
  tex.mapping=THREE.EquirectangularReflectionMapping;
  tex.encoding=THREE.sRGBEncoding;
  return tex;
}
function computeFit(){
  var aspect=innerWidth/Math.max(innerHeight,1);
  camera.aspect=aspect;
  botScaleTarget=aspect<0.8?0.62:(aspect<1.2?0.66:0.68);
  var tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  /* Distance from the MEASURED figure box: the robot's height takes a
     fixed share of the screen height, its width a fixed share of the
     width — the whole figure (halo to feet) always fits. */
  /* Short viewports give the hero copy block a bigger share of the
     screen, so the robot takes a smaller share there (height-aware). */
  var shortVp=innerHeight<840;
  var fH=aspect<0.8?0.30:(shortVp?0.24:0.34);
  var fW=aspect<0.8?0.90:0.62;
  var dH=(FIG.h*botScaleTarget)/(2*tan*fH);
  var dW=(FIG.w*botScaleTarget)/(2*tan*Math.max(aspect,0.3)*fW);
  fitDist=Math.max(dH,dW)*1.03;
  camera.updateProjectionMatrix();
}

/* Named-part explosion registry (directions proven in Phase 1) */
var DIRS={ Head:[0,0.55,0.05], FacePlate:[0,0.10,0.85], ChestPlate:[0.55,-0.50,0.85],
  Core:[0,0.05,0.30], ArmL:[-0.80,0.30,0.05], ArmR:[0.80,0.30,0.05],
  GearA:[-0.45,0.35,-0.25], GearB:[0.45,0.30,-0.25], GearC:[-0.40,0.20,-0.20],
  GearD:[0.40,0.45,-0.30], RingHalo:[0,0.35,-0.45] };
var WIN={ RingHalo:[0.00,0.35], GearA:[0.05,0.45], GearB:[0.05,0.45], GearC:[0.08,0.50],
  GearD:[0.08,0.50], FacePlate:[0.25,0.60], Head:[0.35,0.70], ArmL:[0.45,0.80],
  ArmR:[0.45,0.80], ChestPlate:[0.45,0.78], Core:[0.55,0.88] };
var BOOST={ EyeGlow:2.4, CoreGlow:1.6, CoreRing:1.3, Smile:0.6, LightBlue:2.0, LightCyan:2.0, LightGreen:1.8 };
var ENVBOOST={ Chrome:1.35, Brushed:1.25, BrushedDark:1.25, SteelDark:1.3, TextSteel:1.4, BlueMetal:1.25, Graphite:1.1 };

function initGL(){
  var canvas=$('#gl');
  renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.setSize(innerWidth,innerHeight);
  renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.03;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();
  scene.environment=makeStudioEnv();
  camera=new THREE.PerspectiveCamera(40,innerWidth/innerHeight,0.1,120);
  computeFit();
  introCam();

  var key=new THREE.DirectionalLight(0xffffff,1.3);
  key.position.set(5,9,6); key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);
  key.shadow.camera.left=-5; key.shadow.camera.right=5;
  key.shadow.camera.top=6; key.shadow.camera.bottom=-2;
  key.shadow.bias=-0.0004;
  scene.add(key);
  var rim=new THREE.DirectionalLight(0x9db9ff,0.65);
  rim.position.set(-6,4,-6); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xdfe9ff,0x8a97ad,0.42));

  var ground=new THREE.Mesh(new THREE.CircleGeometry(10,48),new THREE.ShadowMaterial({opacity:0.27}));
  ground.rotation.x=-Math.PI/2; ground.receiveShadow=true;
  scene.add(ground);

  /* Energy-field backdrop */
  fieldMat=ShaderKit.energyField({intensity:0.8});
  shaderMats.push(fieldMat);
  var field=new THREE.Mesh(new THREE.PlaneGeometry(52,30),fieldMat);
  field.position.set(0,3,-10);
  scene.add(field);

  /* Wipe overlay: separate renderer on #gl2 so the veil can cover
     the whole page during chamber transitions */
  wipeMat=ShaderKit.transitionWipe({edgeWidth:0.10,noiseScale:7.0,metalDark:0x26334e,metalLight:0xd6e0ef});
  shaderMats.push(wipeMat);
  wipeScene=new THREE.Scene();
  wipeScene.add(ShaderKit.fullscreenMesh(wipeMat));
  wipeCam=new THREE.Camera();
  wipeRenderer=new THREE.WebGLRenderer({canvas:$('#gl2'),antialias:false,alpha:true});
  wipeRenderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  wipeRenderer.setSize(innerWidth,innerHeight);
  wipeRenderer.setClearColor(0x000000,0);

  /* The name is a DOM wordmark now (see #introWord) — no 3D text. */

  /* The robot */
  new THREE.GLTFLoader().load('assets/robot.glb',function(gltf){
    bot=gltf.scene;
    bot.traverse(function(o){
      if(o.isMesh){
        o.castShadow=true; o.receiveShadow=true;
        var m=o.material;
        if(m&&BOOST[m.name]!==undefined){m.emissiveIntensity=BOOST[m.name];}
        /* Metals lean harder on the (now high-contrast) environment so
           the chrome reads as metal, not mist. BlackGlass is left alone
           so the visor stays deep black. */
        if(m&&ENVBOOST[m.name]!==undefined){m.envMapIntensity=ENVBOOST[m.name];}
      }
    });
    Object.keys(DIRS).forEach(function(name){
      var node=bot.getObjectByName(name);
      if(!node){partsFound.push(name+':MISSING');return;}
      partsFound.push(name);
      var base=node.position.clone();
      var isGear=name.indexOf('Gear')===0;
      if(isGear){
        /* The model's four exterior gears sit OUTSIDE the body silhouette
           at rest — on screen they read as floating debris. Tuck their
           rest position in behind the head/torso and keep them hidden
           until the dive carries them out (see applyDive). */
        base.x*=0.42; base.z=base.z*0.5-0.25;
        if(base.y>3.95)base.y=3.95;
        node.position.copy(base);
        node.visible=false;
        gearNodes.push(node);
      }
      partRecs.push({name:name,node:node,base:base,dir:DIRS[name],win:WIN[name],gear:isGear});
    });
    var coreSphere=bot.getObjectByName('CoreSphere');
    if(coreSphere){
      coreMat=ShaderKit.coreEnergy({intensity:1.3,speed:1.0});
      shaderMats.push(coreMat);
      coreSphere.material=coreMat;
    }
    /* Interior machinery that must visibly WORK: the gear stack and
       core rings inside the chest, collected for constant rotation */
    ['StackGear0','StackGear1','StackGear2','SoloGear','CoreRing','CoreRing2'].forEach(function(n){
      var gn=bot.getObjectByName(n);
      if(gn){stackSpin.push(gn);}
    });
    bot.scale.setScalar(botScaleTarget*0.96);
    scene.add(bot);
    modelReady=true;
    document.body.classList.add('r3d-on');
    maybeStart();
  },undefined,function(){
    modelReady=false;
    fallbackMode();
  });
  glOK=true;
}

/* If WebGL or the model fails, the portrait photo carries the hero */
function fallbackMode(){
  var img=$('#fallbackBot');
  if(img){img.hidden=false;}
  var dl=$('#dragLayer'); if(dl){dl.classList.add('off');}
  finishIntroInstant();
  document.title='READY';
}

/* ================= Camera framings =================
   Both framings are computed from the measured figure box (FIG): the
   robot is CENTRED on x=0 and its centre is placed at a chosen share
   of the screen height, so halo-to-feet always fits with air around
   it and never collides with the DOM headline below. */
function heroCam(){
  var visH=2*fitDist*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  var t=camera.aspect<0.8?0.25:(innerHeight<840?0.215:0.225);   /* figure centre, fraction from top */
  var lookY=FIG.cy*botScaleTarget-(0.5-t)*visH;
  HERO_POS=[0,lookY+fitDist*0.07,fitDist];
  HERO_LOOK=[0,lookY,0];
  applyCam(HERO_POS[0],HERO_POS[1],HERO_POS[2], HERO_LOOK[0],HERO_LOOK[1],HERO_LOOK[2]);
}
function introCam(){
  var d=fitDist*1.18;
  var visH=2*d*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  var lookY=FIG.cy*botScaleTarget-(0.5-0.42)*visH;
  applyCam(0,lookY+d*0.05,d, 0,lookY,0);
}
function applyCam(x,y,z,lx,ly,lz){ camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function layoutStage(){
  if(stage==='hero'){heroCam();}
  else if(stage==='intro'){introCam();}
  else {applyDive(diveP);}
}

/* ================= Intro sequence ================= */
var introStarted=false, introTl=null;
function startIntro(){
  if(introStarted||introDone)return; introStarted=true;
  if(!hasGsap||RM||Q.get('stage')){ finishIntroInstant(); afterSkip(); return; }
  if(lenis){lenis.stop();}
  heroCam(); introCam(); /* record hero framing, restore intro framing */
  var boot={v:0};
  var bar=$('#bootBar'), pct=$('#bootPct');
  var fly={dx:0,dy:0,sc:0.22};
  /* The header name waits invisible — the intro wordmark flies into
     its exact place and hands over to it. */
  if(brandName){brandName.style.opacity='0';}
  if(introWord){gsap.set(introWord,{opacity:0,y:48,rotateX:55,scale:0.94,transformPerspective:900});}
  introTl=gsap.timeline({onComplete:function(){
    $('#intro').style.display='none';
    if(introWord){introWord.style.display='none';}
    if(brandName){brandName.style.opacity='';}
    stage='hero'; introDone=true;
    if(lenis){lenis.start();}
    document.title='READY';
  }});
  introTl
    .to(boot,{v:100,duration:1.35,ease:'power2.inOut',onUpdate:function(){
        var v=Math.round(boot.v);
        if(bar)bar.style.width=v+'%';
        if(pct)pct.textContent=v+'%';
      }})
    .add(function(){ AudioSys.unlock(); AudioSys.powerup(); })
    .to('#introCore',{autoAlpha:0,duration:0.3,ease:'power1.out'},'split')
    .to('#intro .panel.top',{yPercent:-100,duration:1.0,ease:'power4.inOut'},'split')
    .to('#intro .panel.bot',{yPercent:100,duration:1.0,ease:'power4.inOut'},'split')
    /* The wordmark rises in — italic chrome, shine sweep running */
    .to(introWord,{opacity:1,y:0,rotateX:0,scale:1,duration:0.95,ease:'power4.out'},'split+=0.30')
    .to({},{duration:0.55}) /* hold — the sweep crosses the letters */
    .add(function(){
      AudioSys.servo();
      /* Measure the flight into the header at the last moment, so the
         wordmark lands exactly on the header name. */
      if(introWord&&brandName){
        var wr=introWord.getBoundingClientRect(), br=brandName.getBoundingClientRect();
        fly.dx=(br.left+br.width/2)-(wr.left+wr.width/2);
        fly.dy=(br.top+br.height/2)-(wr.top+wr.height/2);
        fly.sc=Math.max(0.08,br.height/Math.max(wr.height,1));
      }
    })
    .to(introWord,{x:function(){return fly.dx;},y:function(){return fly.dy;},
        scale:function(){return fly.sc;},duration:0.9,ease:'power3.inOut'},'fly')
    .to(brandName,{opacity:1,duration:0.3,ease:'power1.out'},'fly+=0.58')
    .to(introWord,{opacity:0,duration:0.3,ease:'power1.in'},'fly+=0.60')
    .to(bot?bot.scale:{},{x:botScaleTarget,y:botScaleTarget,z:botScaleTarget,duration:1.0,ease:'back.out(1.4)'},'fly')
    .to(camera.position,{x:HERO_POS[0],y:HERO_POS[1],z:HERO_POS[2],duration:1.15,ease:'power3.inOut',
        onUpdate:function(){camera.lookAt(HERO_LOOK[0],HERO_LOOK[1],HERO_LOOK[2]);}},'fly')
    .fromTo('.hero-text > *',{y:36,autoAlpha:0},{y:0,autoAlpha:1,duration:0.9,stagger:0.07,ease:'power3.out'},'fly+=0.35');
}
function afterSkip(){
  if(Q.get('stage')==='dive'){
    stage='dive';
    applyDive(parseFloat(Q.get('p')||'0.6'));
  }
  document.title='READY';
}
function finishIntroInstant(){
  if(introTl){introTl.kill(); introTl=null;}
  var intro=$('#intro'); if(intro){intro.style.display='none';}
  if(introWord){introWord.style.display='none';}
  if(brandName){brandName.style.opacity='';}
  if(bot){bot.scale.setScalar(botScaleTarget);}
  if(glOK&&camera){heroCam();}
  if(hasGsap){gsap.set('.hero-text > *',{clearProps:'all',opacity:1});}
  stage='hero'; introDone=true;
  if(lenis){lenis.start();}
}
var introEl=$('#intro');
if(introEl){introEl.addEventListener('click',function(){
  AudioSys.unlock();
  if(!introDone){ finishIntroInstant(); document.title='READY'; }
});}
function maybeStart(){ startIntro(); }
setTimeout(function(){ if(!introStarted){ startIntro(); } },6500);

/* ================= Hero: drag to spin, tap a part ================= */
var dragLayer=$('#dragLayer'), partChip=$('#partChip');
var dragging=false,lastPX=0,movedPx=0,downAt=0;
if(dragLayer){
  dragLayer.addEventListener('pointerdown',function(e){
    if(stage!=='hero'||!bot)return;
    dragging=true; lastPX=e.clientX; movedPx=0; downAt=performance.now();
    try{dragLayer.setPointerCapture(e.pointerId);}catch(err){}
  });
  dragLayer.addEventListener('pointermove',function(e){
    if(!dragging)return;
    var dx=e.clientX-lastPX; lastPX=e.clientX;
    movedPx+=Math.abs(dx);
    spinY+=dx*0.0052; spinVel=dx*0.00042;
    lastTouch=performance.now();
  });
  dragLayer.addEventListener('pointerup',function(e){
    if(!dragging)return; dragging=false;
    lastTouch=performance.now();
    if(movedPx<7&&performance.now()-downAt<400){ tapPart(e); }
  });
}
var FRIENDLY={Head:'Head',FacePlate:'Face Plate',ChestPlate:'Chest Plate',Core:'Power Core',
  ArmL:'Left Arm',ArmR:'Right Arm',GearA:'Drive Gear',GearB:'Drive Gear',GearC:'Drive Gear',
  GearD:'Drive Gear',RingHalo:'Halo Ring',Torso:'Torso Frame'};
function tapPart(e){
  if(!bot||!window.THREE)return;
  var nd=new THREE.Vector2((e.clientX/innerWidth)*2-1, -((e.clientY/innerHeight)*2-1)+0);
  var rc=new THREE.Raycaster();
  rc.setFromCamera(nd,camera);
  var hits=rc.intersectObject(bot,true);
  if(!hits.length)return;
  var o=hits[0].object, name=null;
  while(o){ if(FRIENDLY[o.name]){name=o.name;break;} o=o.parent; }
  if(!name)return;
  var node=bot.getObjectByName(name);
  AudioSys.unlock(); AudioSys.clank();
  if(node&&hasGsap){ gsap.fromTo(node.scale,{x:1,y:1,z:1},{x:1.12,y:1.12,z:1.12,duration:0.16,yoyo:true,repeat:1,ease:'power2.out'}); }
  if(partChip){
    var hr=$('#hero').getBoundingClientRect();
    partChip.textContent=FRIENDLY[name];
    partChip.style.left=(e.clientX-hr.left)+'px';
    partChip.style.top=(e.clientY-hr.top)+'px';
    partChip.classList.add('on');
    clearTimeout(partChip._t);
    partChip._t=setTimeout(function(){partChip.classList.remove('on');},1400);
  }
}

/* ================= THE DIVE ================= */
var CAMK=[
  {p:0.00,pos:null,look:null,zf:1.0},
  {p:0.40,pos:[0.3,0,0],look:[0,0,0.10],zf:0.55,ys:2.30,yl:2.00,yb:0.30},
  {p:0.75,pos:[0,0,3.4],look:[0,0,0.35],zf:0,ys:1.85,yl:1.52,yb:0},
  {p:1.00,pos:[0,0,1.95],look:[0,0,0.45],zf:0,ys:1.30,yl:1.30,yb:0.25}
];
function keyPos(k){ return [k.pos[0], k.ys*botScaleTarget+(k.yb||0), k.pos[2]]; }
function keyLook(k){ return [k.look[0], k.yl*botScaleTarget, k.look[2]*botScaleTarget]; }
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);}
function capOpacity(p,a,b,c,d){
  if(p<a||p>d)return 0;
  if(p<b)return smooth((p-a)/(b-a));
  if(p<c)return 1;
  return 1-smooth((p-c)/(d-c));
}
var cap1=$('#diveCap1'),cap2=$('#diveCap2'),cap3=$('#diveCap3'),diveFinal=$('#diveFinal'),flashEl=$('#coreFlash');
function applyDive(p,fromScroll){
  diveP=p;
  if(!bot)return;
  partRecs.forEach(function(r){
    var lt=Math.min(1,Math.max(0,(p-r.win[0])/(r.win[1]-r.win[0])));
    var e=smooth(lt);
    /* Exterior gears stay hidden at rest and emerge from behind the
       body as the dive opens the machine. */
    if(r.gear){r.node.visible=e>0.002;}
    r.node.position.set(r.base.x+r.dir[0]*e*1.12, r.base.y+r.dir[1]*e*1.12, r.base.z+r.dir[2]*e*1.12);
    if(r.name==='ArmL'){r.node.rotation.z=0.38*e;}
    if(r.name==='ArmR'){r.node.rotation.z=-0.38*e;}
  });
  bot.rotation.y=spinY*(1-smooth(Math.min(1,p*1.5)));
  /* camera path (first key = live hero framing) */
  CAMK[0].pos=HERO_POS; CAMK[0].look=HERO_LOOK;
  var a=CAMK[0],b=CAMK[CAMK.length-1];
  for(var i=0;i<CAMK.length-1;i++){ if(p>=CAMK[i].p&&p<=CAMK[i+1].p){a=CAMK[i];b=CAMK[i+1];break;} }
  var lt2=smooth((p-a.p)/Math.max(0.0001,(b.p-a.p)));
  function L(u,v){return u+(v-u)*lt2;}
  var ap=a.pos, bp=b.pos, al=a.look, bl=b.look;
  if(a.ys!==undefined){ap=keyPos(a); al=keyLook(a);}
  if(b.ys!==undefined){bp=keyPos(b); bl=keyLook(b);}
  var az=a.zf? fitDist*a.zf : ap[2], bz=b.zf? fitDist*b.zf : bp[2];
  applyCam(L(ap[0],bp[0]), L(ap[1],bp[1]), L(az,bz),
           L(al[0],bl[0]), L(al[1],bl[1]), L(al[2],bl[2]));
  /* captions */
  if(cap1)cap1.style.opacity=capOpacity(p,0.16,0.26,0.40,0.52);
  if(cap2)cap2.style.opacity=capOpacity(p,0.50,0.60,0.70,0.80);
  if(cap3)cap3.style.opacity=capOpacity(p,0.80,0.87,0.92,0.965);
  if(diveFinal)diveFinal.style.opacity=smooth((p-0.90)/0.10);
  /* beats + flash + stage */
  if(fromScroll&&introDone){
    var beats=(p>0.25?1:0)+(p>0.55?1:0)+(p>0.82?1:0);
    if(beats!==lastBeat){ if(lastBeat>=0){AudioSys.servo();} lastBeat=beats; }
    if(p>=0.965&&applyDive._wasBelow){ 
      if(hasGsap&&flashEl){gsap.timeline().to(flashEl,{opacity:0.95,duration:0.16,ease:'power1.in'}).to(flashEl,{opacity:0,duration:0.8,ease:'power2.out'});}
    }
  }
  applyDive._wasBelow=p<0.965;
  if(p>=0.995){
    bot.visible=true;
    if(stage!=='inside'){ stage='inside'; enterInside(); }
  }else{
    if(stage==='inside'){ exitInside(); }
    bot.visible=true;
    if(introDone){stage=p<=0.001?'hero':'dive';}
  }
}
/* Inside the machine: pull back to a wide interior framing — the
   opened robot stays as the chamber backdrop, gears turning, the
   shader core pulsing. The machine is never a hollow shell. */
function enterInside(){
  if(!hasGsap||!bot)return;
  if(insideTween){insideTween.kill();}
  var s=botScaleTarget;
  insideTween=gsap.to(camera.position,{x:0,y:1.9,z:11.4,duration:1.15,ease:'power3.inOut',
    onUpdate:function(){
      var pr=this.progress();
      camera.lookAt(0, (1.30*s)+(1.6-1.30*s)*pr, 0.45*s*(1-pr));
    },
    onComplete:function(){ camera.lookAt(0,1.6,0); }});
}
function exitInside(){
  if(insideTween){insideTween.kill(); insideTween=null;}
}
if(hasST&&!RM){
  ScrollTrigger.create({trigger:'#gateway',start:'top bottom',end:'bottom bottom',
    onUpdate:function(self){ if(introDone)applyDive(self.progress,true); }});
}

/* ================= Chambers: doors, wipe, frame, HUD, reveals ================= */
var wmMap={services:'BRAIN',work:'THE CORE',process:'WORKSHOP',dontdo:'HONEST',packages:'POWER',contact:'CORE'};
Object.keys(wmMap).forEach(function(id){
  var sec=document.getElementById(id); if(!sec)return;
  var w=document.createElement('span'); w.className='wm'; w.setAttribute('aria-hidden','true'); w.textContent=wmMap[id];
  sec.insertBefore(w,sec.firstChild);
});
var lastWipe=0, wipeBusy=false;
function playWipe(){
  if(!glOK||!wipeMat||wipeBusy)return;
  var now=performance.now();
  if(now-lastWipe<1100)return;
  lastWipe=now; wipeBusy=true;
  AudioSys.servo();
  if(hasGsap){
    gsap.timeline({onComplete:function(){wipeBusy=false;}})
      .to(wipeMat.uniforms.uProgress,{value:1,duration:0.38,ease:'power2.in'})
      .to(wipeMat.uniforms.uProgress,{value:0,duration:0.62,ease:'power2.out'},'+=0.06');
  }else{ wipeBusy=false; }
}
if(hasST){
  ScrollTrigger.create({trigger:'#services',start:'top 65%',end:'max',
    toggleClass:{targets:document.body,className:'inside-on'}});
  $$('.chamber').forEach(function(sec,i){
    var g1=document.createElement('div'); g1.className='bg-gear'; g1.setAttribute('aria-hidden','true');
    var sz1=150+((i*47)%90);
    g1.style.width=g1.style.height=sz1+'px';
    g1.style.top=(26+((i*31)%50))+'px';
    if(i%2){g1.style.right='-58px';}else{g1.style.left='-58px';}
    g1.style.animation='spin '+(38+((i*13)%22))+'s linear infinite';
    g1.innerHTML='<svg viewBox="0 0 100 100"><use href="#gearShape"/></svg>';
    var g2=document.createElement('div'); g2.className='bg-gear'; g2.setAttribute('aria-hidden','true');
    var sz2=96+((i*29)%60);
    g2.style.width=g2.style.height=sz2+'px';
    g2.style.bottom='30px';
    if(i%2){g2.style.left='4%';}else{g2.style.right='4%';}
    g2.style.opacity='.22';
    g2.style.animation='spinRev '+(30+((i*7)%18))+'s linear infinite';
    g2.innerHTML='<svg viewBox="0 0 100 100"><use href="#gearShape"/></svg>';
    var band=document.createElement('div'); band.className='scanband'; band.setAttribute('aria-hidden','true');
    band.style.animationDelay=(i*1.7)+'s';
    sec.appendChild(g1); sec.appendChild(g2); sec.appendChild(band);
    if(!RM){
      var doors=document.createElement('div'); doors.className='cdoors'; doors.setAttribute('aria-hidden','true');
      doors.innerHTML='<div class="cdoor cdl"></div><div class="cdoor cdr"></div>'+
        '<div class="cseam"><svg viewBox="0 0 100 100"><use href="#gearShape"/></svg></div>';
      sec.appendChild(doors);
      var dl=doors.querySelector('.cdl'),dr=doors.querySelector('.cdr'),seam=doors.querySelector('.cseam');
      gsap.set(dl,{xPercent:-2}); gsap.set(dr,{xPercent:2});
      ScrollTrigger.create({trigger:sec,start:'top 90%',once:true,
        onEnter:function(){
          AudioSys.unlock(); AudioSys.servo();
          var tl=gsap.timeline({onComplete:function(){doors.style.display='none';}});
          tl.to(seam,{opacity:0,scale:0.6,duration:0.35,ease:'power2.in'},0)
            .to(dl,{xPercent:-104,duration:1.05,ease:'power3.inOut'},0.1)
            .to(dr,{xPercent:104,duration:1.05,ease:'power3.inOut'},0.1);
        }});
      ScrollTrigger.create({trigger:sec,start:'top 62%',end:'bottom top',
        onEnter:function(){ if(introDone)playWipe(); },
        onEnterBack:function(){ if(introDone)playWipe(); }});
    }
  });
  /* HUD chamber readout */
  var hudMap=[['#hero','Surface — 00 / 06'],['#gateway','Gateway — The Dive'],
    ['#services','Chamber 01 / 06 · The Brain'],['#work','Chamber 02 / 06 · The Core'],
    ['#process','Chamber 03 / 06 · The Workshop'],['#dontdo','Chamber 04 / 06 · The Guard'],
    ['#packages','Chamber 05 / 06 · Power Core'],['#contact','Chamber 06 / 06 · Deep Core']];
  var hudEl=$('#hudChamber');
  hudMap.forEach(function(pair){
    var el=$(pair[0]); if(!el)return;
    ScrollTrigger.create({trigger:el,start:'top 55%',end:'bottom 55%',
      onToggle:function(self){ if(self.isActive&&hudEl){hudEl.textContent=pair[1];} }});
  });
  /* Reveals */
  if(!RM){
    gsap.set('.reveal',{opacity:0,y:36});
    ScrollTrigger.batch('.reveal',{start:'top 88%',
      onEnter:function(batch){ gsap.to(batch,{opacity:1,y:0,duration:1.0,stagger:0.1,ease:'power4.out',overwrite:true,clearProps:'transform'}); }});
    window.addEventListener('load',function(){ScrollTrigger.refresh();});
  }
}
/* Scroll % + progress line */
var hudScroll=$('#hudScroll'), progLine=$('#progressLine'), hudTick=false;
function updateHud(){
  var max=document.documentElement.scrollHeight-innerHeight;
  var p=max>0? Math.min(1,Math.max(0,window.scrollY/max)) : 0;
  if(hudScroll){hudScroll.textContent='Scroll '+('00'+Math.round(p*100)).slice(-3)+'%';}
  if(progLine){progLine.style.transform='scaleX('+p+')';}
  hudTick=false;
}
window.addEventListener('scroll',function(){
  if(!hudTick){hudTick=true; requestAnimationFrame(updateHud);}
},{passive:true});

/* ================= Render loop ================= */
try{ initGL(); }catch(e){ glOK=false; fallbackMode(); }
if(glOK){
  layoutStage();
  var clock=new THREE.Clock();
  (function tick(){
    requestAnimationFrame(tick);
    var t=clock.getElapsedTime();
    ShaderKit.updateAll(shaderMats,t);
    if(bot&&bot.visible){
      bot.position.y=Math.sin(t*0.9)*0.055-diveP*0.12;
      bot.rotation.z=Math.sin(t*0.55)*0.008;
      gearNodes.forEach(function(g,i){ g.rotation.z+=(i%2?-1:1)*0.004; });
      /* the interior machine works at all times: gear stack + core rings */
      stackSpin.forEach(function(g,i){ g.rotation.z+=(i%2?-1:1)*(0.006+i*0.0016); });
      if(stage==='hero'){
        spinVel*=0.94; spinY+=spinVel;
        if(performance.now()-lastTouch>3000){spinY+=0.0011;}
        if(diveP<0.02){bot.rotation.y=spinY;}
      }
    }
    renderer.autoClear=true;
    renderer.render(scene,camera);
    if(wipeRenderer&&wipeMat){
      if(wipeMat.uniforms.uProgress.value>0.001){
        wipeRenderer.render(wipeScene,wipeCam);
        wipeCleared=false;
      }else if(!wipeCleared){
        wipeRenderer.clear();
        wipeCleared=true;
      }
    }
  })();
}
window.addEventListener('resize',function(){
  if(!glOK)return;
  renderer.setSize(innerWidth,innerHeight);
  if(wipeRenderer){wipeRenderer.setSize(innerWidth,innerHeight);}
  computeFit();
  layoutStage();
});

/* Debug / verification API */
window.__V5=window.__V4={
  stage:function(){return stage;},
  parts:function(){return partsFound.slice();},
  partsCount:function(){return partRecs.length;},
  setDive:function(p){applyDive(p,false);},
  setWipe:function(v){ if(wipeMat)wipeMat.uniforms.uProgress.value=v; },
  skipIntro:function(){ finishIntroInstant(); },
  scrollToY:function(y){ if(lenis){lenis.scrollTo(y,{immediate:true,force:true});} else {window.scrollTo(0,y);} },
  has3DName:function(){ return false; }, /* the 3D text is gone by design */
  wordmark:function(){
    return { introDisplay: introWord? introWord.style.display : 'absent',
             introOpacity: introWord? getComputedStyle(introWord).opacity : null,
             brandOpacity: brandName? (brandName.style.opacity||'') : null,
             introInDom: !!introWord };
  },
  botScreen:function(){
    if(!bot||!camera)return null;
    bot.updateMatrixWorld(true);
    var xs=[-FIG.w/2,FIG.w/2], ys=[FIG.y0,FIG.y0+FIG.h], zs=[-1.0,1.0];
    var x0=1,y0=1,x1=0,y1=0,v=new THREE.Vector3();
    xs.forEach(function(x){ys.forEach(function(y){zs.forEach(function(z){
      v.set(x,y,z); bot.localToWorld(v); v.project(camera);
      var sx=(v.x+1)/2, sy=(1-v.y)/2;
      if(sx<x0)x0=sx; if(sx>x1)x1=sx; if(sy<y0)y0=sy; if(sy>y1)y1=sy;
    });});});
    return {x0:+x0.toFixed(3),y0:+y0.toFixed(3),x1:+x1.toFixed(3),y1:+y1.toFixed(3),
            w:+(x1-x0).toFixed(3),h:+(y1-y0).toFixed(3),cx:+((x0+x1)/2).toFixed(3),cy:+((y0+y1)/2).toFixed(3)};
  },
  gearState:function(){
    var out={};
    partRecs.forEach(function(r){ if(r.gear){out[r.name]={visible:r.node.visible,
      pos:r.node.position.toArray().map(function(n){return +n.toFixed(2);})};} });
    return out;
  },
  pauseIntro:function(){ if(introTl)introTl.pause(); },
  resumeIntro:function(){ if(introTl)introTl.resume(); },
  seekIntro:function(t){ if(introTl)introTl.seek(t); },
  wipeVal:function(){ return wipeMat? wipeMat.uniforms.uProgress.value : null; },
  ready:function(){return modelReady&&introDone;}
};
})();
