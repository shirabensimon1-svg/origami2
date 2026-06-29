const programs = {
  1: [
    ['09:00', 'Gates Open + Folding Coffee', 'Festival Courtyard', 'MEET'],
    ['10:00', 'First Fold', 'Akira Yoshimura', 'WORKSHOP'],
    ['12:30', 'When Paper Becomes Architecture', 'Noa Rabinovitch', 'TALK'],
    ['15:00', 'The Body as a Sheet', 'Mika Lavi + Alon Barnea', 'PERFORMANCE'],
    ['17:00', 'Main Exhibition Opening', 'All Festival Spaces', 'EXHIBITION']
  ],
  2: [
    ['09:30', 'A Morning of a Thousand Cranes', 'Festival Garden', 'ACTION'],
    ['11:00', 'Material Remembers', 'Yaara Kidar', 'TALK'],
    ['13:00', 'Space from One Sheet', 'Formafantasma', 'WORKSHOP'],
    ['15:30', 'Fold / Unfold', 'Mika Lavi', 'PERFORMANCE'],
    ['17:15', 'Is the Future Foldable?', 'All Participants', 'PANEL']
  ],
  3: [
    ['09:00', 'Silent Exhibition Tour', 'Main Hall', 'TOUR'],
    ['10:30', 'Light, Shadow and the Fold Line', 'Noa Rabinovitch', 'WORKSHOP'],
    ['13:00', 'From Paper to Product', 'Yaara Kidar', 'TALK'],
    ['15:00', 'The Great Fold', 'A Collective Audience Work', 'ACTION'],
    ['17:30', 'Unfolding — Closing Performance', 'Alon Barnea', 'PERFORMANCE']
  ]
};

const list = document.querySelector('#schedule-list');
function renderSchedule(day) {
  list.innerHTML = programs[day].map(([time, title, meta, type]) => `
    <article class="schedule-item">
      <time>${time}</time><div><h3>${title}</h3><p>${meta}</p></div><span class="type">${type}</span>
    </article>`).join('');
}
renderSchedule(1);
document.querySelectorAll('.day-tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.day-tab').forEach(t => {t.classList.remove('active'); t.setAttribute('aria-selected', 'false');});
  tab.classList.add('active'); tab.setAttribute('aria-selected', 'true'); renderSchedule(tab.dataset.day);
}));

const eventDayList = document.querySelector('#event-day-list');
const eventDayTitle = document.querySelector('#event-day-title');
const eventDayDate = document.querySelector('#event-day-date');
const eventDayNotes = {
  1: '15 JUNE · A full day of workshops, talks, performances and exhibitions.',
  2: '16 JUNE · Material experiments, collective folds and live movement.',
  3: '17 JUNE · Final forms, public actions and the closing performance.'
};
function renderEventDay(day) {
  if (!eventDayList) return;
  eventDayTitle.innerHTML = `EVENTS ON<br>DAY 0${day}.`;
  eventDayDate.textContent = eventDayNotes[day];
  eventDayList.innerHTML = programs[day].map(([time, title, meta, type]) => `
    <article class="workshop-row">
      <div class="workshop-time">${time}</div>
      <div><span class="tag">${type}</span><h3>${title}</h3><p>${meta}</p></div>
      <button class="plus event-plus" type="button" aria-label="Register for ${title}">+</button>
    </article>`).join('');
}
renderEventDay(1);
document.querySelectorAll('.event-day-tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.event-day-tab').forEach(item => {item.classList.remove('active'); item.setAttribute('aria-selected', 'false');});
  tab.classList.add('active');
  tab.setAttribute('aria-selected', 'true');
  renderEventDay(tab.dataset.eventDay);
}));
eventDayList?.addEventListener('click', event => {
  if (event.target.closest('.event-plus')) document.querySelector('#ticket-dialog')?.showModal();
});

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
}), {threshold: .12});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Each chapter enters like a sheet hinged along its top edge.
const foldPages = [];
foldPages.forEach(page => page.classList.add('fold-page'));
let foldTicking = false;
function updatePageFolds() {
  const viewport = window.innerHeight;
  foldPages.forEach(page => {
    const top = page.getBoundingClientRect().top;
    const isFirstFold = page.id === 'about';
    const foldDistance = isFirstFold ? .98 : .82;
    const maxAngle = isFirstFold ? 78 : 32;
    const maxLift = isFirstFold ? 118 : 64;
    const maxFlap = isFirstFold ? 72 : 38;
    const progress = Math.max(0, Math.min(1, (viewport - top) / (viewport * foldDistance)));
    if (top > 0 && top < viewport) {
      const eased = 1 - Math.pow(1 - progress, 3);
      page.classList.add('is-folding');
      page.style.setProperty('--fold-angle', `${(1 - eased) * -maxAngle}deg`);
      page.style.setProperty('--fold-flap', `${(1 - eased) * maxFlap}deg`);
      page.style.setProperty('--fold-lift', `${(1 - eased) * maxLift}px`);
      page.style.setProperty('--fold-shade', `${(1 - eased) * .58}`);
      page.style.setProperty('--fold-line', `${(1 - eased) * .8}`);
    } else {
      page.classList.remove('is-folding');
      page.style.removeProperty('--fold-angle');
      page.style.removeProperty('--fold-flap');
      page.style.removeProperty('--fold-lift');
      page.style.removeProperty('--fold-shade');
      page.style.removeProperty('--fold-line');
    }
  });
  foldTicking = false;
}
function requestFoldUpdate() {
  if (!foldTicking) {
    requestAnimationFrame(updatePageFolds);
    foldTicking = true;
  }
}
window.addEventListener('scroll', requestFoldUpdate, {passive:true});
window.addEventListener('resize', requestFoldUpdate);
updatePageFolds();

// A dedicated sheet turn between the hero and the About page.
const aboutTurn = document.querySelector('#about-fold');
const aboutTurnSheet = aboutTurn?.querySelector('.page-turn-sheet');
let turnTicking = false;
function updateAboutTurn() {
  if (!aboutTurn || !aboutTurnSheet) return;
  const rect = aboutTurn.getBoundingClientRect();
  const travel = Math.max(1, rect.height - window.innerHeight);
  const progress = Math.max(0, Math.min(1, -rect.top / travel));
  const eased = progress < .5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;
  aboutTurnSheet.style.setProperty('--turn-angle', `${(1-eased)*86}deg`);
  aboutTurnSheet.style.setProperty('--turn-scale', `${.08+eased*.92}`);
  aboutTurnSheet.style.setProperty('--turn-shadow', `${(1-eased)*.72}`);
  aboutTurnSheet.style.setProperty('--turn-crease', `${Math.sin(progress*Math.PI)}`);
  turnTicking=false;
}
function requestAboutTurnUpdate(){
  if(!turnTicking){requestAnimationFrame(updateAboutTurn);turnTicking=true;}
}
window.addEventListener('scroll',requestAboutTurnUpdate,{passive:true});
window.addEventListener('resize',requestAboutTurnUpdate);
updateAboutTurn();

// Remove the moving logo video's flat background frame-by-frame.
const motionVideo = document.querySelector('#motion-logo-source');
const motionCanvas = document.querySelector('#motion-logo-canvas');
if (motionVideo && motionCanvas) {
  const motionContext = motionCanvas.getContext('2d', {willReadFrequently:true});
  function drawTransparentLogo() {
    if (motionVideo.readyState >= 2) {
      const maxSize = 760;
      const scale = Math.min(1, maxSize / Math.max(motionVideo.videoWidth, motionVideo.videoHeight));
      const width = Math.max(1, Math.round(motionVideo.videoWidth * scale));
      const height = Math.max(1, Math.round(motionVideo.videoHeight * scale));
      if (motionCanvas.width !== width || motionCanvas.height !== height) {
        motionCanvas.width = width;
        motionCanvas.height = height;
      }
      motionContext.drawImage(motionVideo, 0, 0, width, height);
      const frame = motionContext.getImageData(0, 0, width, height);
      const pixels = frame.data;
      const corners = [[0,0],[width-1,0],[0,height-1],[width-1,height-1]];
      let kr=0, kg=0, kb=0;
      corners.forEach(([x,y]) => { const i=(y*width+x)*4; kr+=pixels[i]; kg+=pixels[i+1]; kb+=pixels[i+2]; });
      kr/=4; kg/=4; kb/=4;
      for (let i=0; i<pixels.length; i+=4) {
        const dr=pixels[i]-kr, dg=pixels[i+1]-kg, db=pixels[i+2]-kb;
        const distance=Math.sqrt(dr*dr+dg*dg+db*db);
        pixels[i+3]=distance<34 ? 0 : distance>105 ? 255 : Math.round((distance-34)/71*255);
      }
      motionContext.putImageData(frame,0,0);
    }
    if ('requestVideoFrameCallback' in motionVideo) motionVideo.requestVideoFrameCallback(drawTransparentLogo);
    else requestAnimationFrame(drawTransparentLogo);
  }
  const startMotionLogo = () => {
    motionVideo.play().catch(() => {});
    drawTransparentLogo();
  };
  if (motionVideo.readyState >= 2) startMotionLogo();
  else motionVideo.addEventListener('loadeddata', startMotionLogo, {once:true});
}

// ORIGAMI ME — live camera texture + pinch-controlled fold.
const origamiVideo = document.querySelector('#origami-camera');
const origamiCanvas = document.querySelector('#origami-canvas');
const origamiStage = document.querySelector('#origami-stage');
const startCameraButton = document.querySelector('#start-camera');
const stopCameraButton = document.querySelector('#stop-camera');
const saveOrigamiButton = document.querySelector('#save-origami');
const cameraPlaceholder = document.querySelector('#camera-placeholder');
const cameraStatus = document.querySelector('#camera-status');
const gestureLabel = document.querySelector('#gesture-label');
const gestureMeter = document.querySelector('#gesture-meter');
const foldChoices = document.querySelectorAll('.fold-choice');

if (origamiVideo && origamiCanvas) {
  const octx = origamiCanvas.getContext('2d');
  const cameraTexture = document.createElement('canvas');
  const textureContext = cameraTexture.getContext('2d');
  cameraTexture.width = origamiCanvas.width;
  cameraTexture.height = origamiCanvas.height;
  let foldOpen = .76;
  let targetFold = .76;
  let foldDepth = .48;
  let targetDepth = .48;
  let cameraActive = false;
  let activeStream = null;
  let handTracker = null;
  let handLoopActive = false;
  let pointerFolding = false;
  const activePointers = new Map();
  let pinchStart = null;
  let pinchFoldStart = .76;
  let pinchCenterStart = null;
  let grabStart = null;
  let objectX = 0;
  let objectY = 0;
  let objectTilt = 0;
  let targetObjectX = 0;
  let targetObjectY = 0;
  let targetObjectTilt = 0;
  let foldMode = 'spiral';

  const clamp = (value, min=0, max=1) => Math.max(min, Math.min(max, value));
  const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);

  function mapTextureTriangle(source, sourcePoints, destinationPoints) {
    const [s0,s1,s2]=sourcePoints;
    const [d0,d1,d2]=destinationPoints;
    const denominator=s0.x*(s1.y-s2.y)+s1.x*(s2.y-s0.y)+s2.x*(s0.y-s1.y);
    if (Math.abs(denominator)<.001) return;
    const a=(d0.x*(s1.y-s2.y)+d1.x*(s2.y-s0.y)+d2.x*(s0.y-s1.y))/denominator;
    const b=(d0.y*(s1.y-s2.y)+d1.y*(s2.y-s0.y)+d2.y*(s0.y-s1.y))/denominator;
    const c=(d0.x*(s2.x-s1.x)+d1.x*(s0.x-s2.x)+d2.x*(s1.x-s0.x))/denominator;
    const d=(d0.y*(s2.x-s1.x)+d1.y*(s0.x-s2.x)+d2.y*(s1.x-s0.x))/denominator;
    const e=(d0.x*(s1.x*s2.y-s2.x*s1.y)+d1.x*(s2.x*s0.y-s0.x*s2.y)+d2.x*(s0.x*s1.y-s1.x*s0.y))/denominator;
    const f=(d0.y*(s1.x*s2.y-s2.x*s1.y)+d1.y*(s2.x*s0.y-s0.x*s2.y)+d2.y*(s0.x*s1.y-s1.x*s0.y))/denominator;
    octx.save();
    octx.beginPath();octx.moveTo(d0.x,d0.y);octx.lineTo(d1.x,d1.y);octx.lineTo(d2.x,d2.y);octx.closePath();octx.clip();
    octx.setTransform(a,b,c,d,e,f);
    octx.drawImage(source,0,0);
    octx.restore();
  }

  function updateCameraTexture() {
    const w=cameraTexture.width,h=cameraTexture.height;
    const videoRatio=origamiVideo.videoWidth/origamiVideo.videoHeight;
    const canvasRatio=w/h;
    let sw=origamiVideo.videoWidth,sh=origamiVideo.videoHeight,sx=0,sy=0;
    if(videoRatio>canvasRatio){sw=origamiVideo.videoHeight*canvasRatio;sx=(origamiVideo.videoWidth-sw)/2;}
    else{sh=origamiVideo.videoWidth/canvasRatio;sy=(origamiVideo.videoHeight-sh)/2;}
    textureContext.save();textureContext.translate(w,0);textureContext.scale(-1,1);
    textureContext.drawImage(origamiVideo,sx,sy,sw,sh,0,0,w,h);textureContext.restore();
  }

  function drawOrigami() {
    const w=origamiCanvas.width,h=origamiCanvas.height;
    foldOpen+=(targetFold-foldOpen)*.13;
    foldDepth+=(targetDepth-foldDepth)*.12;
    objectX+=(targetObjectX-objectX)*.12;
    objectY+=(targetObjectY-objectY)*.12;
    objectTilt+=(targetObjectTilt-objectTilt)*.12;
    octx.setTransform(1,0,0,1,0,0);octx.clearRect(0,0,w,h);octx.fillStyle='#111';octx.fillRect(0,0,w,h);

    if(cameraActive&&origamiVideo.readyState>=2){
      updateCameraTexture();
      const cx=w/2+objectX*w*.2;
      let layers=9;
      let gap=4+foldOpen*56;
      let twist=.035+foldDepth*.25+objectTilt*.1;
      let baseSize=Math.min(w,h)*(.48+foldDepth*.18);
      let projectY=.43;
      if(foldMode==='stack'){
        layers=11;
        gap=3+foldOpen*45;
        twist=.008+objectTilt*.055;
        baseSize=Math.min(w,h)*(.52+foldDepth*.12);
        projectY=.3;
      }else if(foldMode==='fan'){
        layers=10;
        gap=2+foldOpen*13;
        twist=.09+foldOpen*.31+objectTilt*.14;
        baseSize=Math.min(w,h)*(.45+foldDepth*.17);
        projectY=.5;
      }
      const towerHeight=(layers-1)*gap;
      const topCenter=h*.5-towerHeight/2+objectY*h*.18;
      const squareAt=(level)=>{
        const angle=(level-(layers-1)/2)*twist+objectTilt*.22;
        const size=baseSize*(1-level*.018);
        const y=topCenter+level*gap;
        const source=[[-1,-1],[1,-1],[1,1],[-1,1]];
        return source.map(([px,py])=>{
          const rx=(px*Math.cos(angle)-py*Math.sin(angle))*size/2;
          const ry=(px*Math.sin(angle)+py*Math.cos(angle))*size/2;
          return{x:cx+rx,y:y+ry*projectY};
        });
      };
      const squares=Array.from({length:layers},(_,index)=>squareAt(index));
      const faces=[];
      for(let layer=0;layer<layers-1;layer++){
        const upper=squares[layer],lower=squares[layer+1];
        const sy0=layer*h/(layers-1),sy1=(layer+1)*h/(layers-1);
        for(let side=0;side<4;side++){
          const next=(side+1)%4;
          const quad=[upper[side],upper[next],lower[next],lower[side]];
          const sx0=side*w/4,sx1=(side+1)*w/4;
          faces.push({quad,source:[{x:sx0,y:sy0},{x:sx1,y:sy0},{x:sx1,y:sy1},{x:sx0,y:sy1}],side,depth:quad.reduce((sum,p)=>sum+p.y,0)/4});
        }
      }
      faces.sort((a,b)=>a.depth-b.depth);
      faces.forEach(face=>{
        const [a,b,c,d]=face.quad,[s0,s1,s2,s3]=face.source;
        mapTextureTriangle(cameraTexture,[s0,s1,s2],[a,b,c]);
        mapTextureTriangle(cameraTexture,[s0,s2,s3],[a,c,d]);
        octx.beginPath();octx.moveTo(a.x,a.y);octx.lineTo(b.x,b.y);octx.lineTo(c.x,c.y);octx.lineTo(d.x,d.y);octx.closePath();
        const dark=face.side%2===0?.12+foldDepth*.28:.04+foldDepth*.12;
        octx.fillStyle=face.side%2===0?`rgba(0,0,0,${dark})`:`rgba(255,208,0,${dark})`;octx.fill();
        octx.strokeStyle='rgba(244,238,226,.72)';octx.lineWidth=2;octx.stroke();
      });

      for(let layer=layers-1;layer>=0;layer--){
        const panel=squares[layer];
        const sy0=layer*h/layers;
        const sy1=(layer+1)*h/layers;
        mapTextureTriangle(cameraTexture,[{x:0,y:sy0},{x:w,y:sy0},{x:w,y:sy1}],[panel[0],panel[1],panel[2]]);
        mapTextureTriangle(cameraTexture,[{x:0,y:sy0},{x:w,y:sy1},{x:0,y:sy1}],[panel[0],panel[2],panel[3]]);
        octx.beginPath();octx.moveTo(panel[0].x,panel[0].y);panel.slice(1).forEach(point=>octx.lineTo(point.x,point.y));octx.closePath();
        octx.fillStyle=layer%2===0?`rgba(255,208,0,${.03+foldDepth*.08})`:`rgba(0,0,0,${.05+foldDepth*.1})`;octx.fill();
        octx.strokeStyle='rgba(244,238,226,.9)';octx.lineWidth=2;octx.stroke();
      }

      const top=squares[0];
      const inner=top.map(point=>({x:cx+(point.x-cx)*.42,y:topCenter+(point.y-topCenter)*.42}));
      octx.beginPath();octx.moveTo(inner[0].x,inner[0].y);inner.slice(1).forEach(point=>octx.lineTo(point.x,point.y));octx.closePath();octx.fillStyle='#111';octx.fill();
      octx.strokeStyle='rgba(244,238,226,.78)';octx.lineWidth=3;octx.stroke();
    }
    gestureMeter.style.transform=`scaleX(${foldOpen})`;
    requestAnimationFrame(drawOrigami);
  }
  drawOrigami();

  foldChoices.forEach(button=>button.addEventListener('click',()=>{
    foldMode=button.dataset.fold;
    foldChoices.forEach(choice=>{
      const selected=choice===button;
      choice.classList.toggle('active',selected);
      choice.setAttribute('aria-pressed',String(selected));
    });
    targetFold=foldMode==='fan'?.82:.68;
    targetDepth=foldMode==='stack'?.34:.58;
    gestureLabel.textContent=`${foldMode.toUpperCase()} FOLD · HOLD, DRAG OR PINCH`;
  }));

  function updatePointerFold(event){
    const rect=origamiStage.getBoundingClientRect();
    activePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    const points=[...activePointers.values()];
    if(points.length>=2){
      const current=Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
      const center={x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2};
      if(pinchStart===null){
        pinchStart=current;
        pinchFoldStart=targetFold;
        pinchCenterStart={x:center.x,y:center.y,objectX:targetObjectX,objectY:targetObjectY};
      }
      targetFold=clamp(pinchFoldStart+(current-pinchStart)/Math.min(rect.width,rect.height)*1.7);
      targetDepth=clamp(.18+targetFold*.74);
      targetObjectX=clamp(pinchCenterStart.objectX+(center.x-pinchCenterStart.x)/rect.width*2,-1,1);
      targetObjectY=clamp(pinchCenterStart.objectY+(center.y-pinchCenterStart.y)/rect.height*2,-1,1);
      targetObjectTilt=clamp((points[1].y-points[0].y)/rect.height*1.5,-.8,.8);
      gestureLabel.textContent='PINCH · '+Math.round(targetFold*100)+'% LAYERS OPEN';
    }else{
      pinchStart=null;
      pinchCenterStart=null;
      if(!grabStart){
        grabStart={x:event.clientX,y:event.clientY,fold:targetFold,depth:targetDepth,objectX:targetObjectX,objectY:targetObjectY};
      }
      const dx=event.clientX-grabStart.x;
      const dy=event.clientY-grabStart.y;
      targetObjectX=clamp(grabStart.objectX+dx/rect.width*1.35,-1,1);
      targetObjectY=clamp(grabStart.objectY+dy/rect.height*1.35,-1,1);
      targetFold=clamp(grabStart.fold+dx/rect.width*1.4);
      targetDepth=clamp(grabStart.depth-dy/rect.height*1.2);
      targetObjectTilt=clamp(dx/rect.width*1.25,-.75,.75);
      gestureLabel.textContent='HOLD + DRAG · '+Math.round(targetFold*100)+'% OPEN';
    }
  }
  origamiStage.addEventListener('pointerdown',event=>{
    pointerFolding=true;
    if(activePointers.size===0)grabStart={x:event.clientX,y:event.clientY,fold:targetFold,depth:targetDepth,objectX:targetObjectX,objectY:targetObjectY};
    activePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    origamiStage.classList.add('is-grabbing');
    origamiStage.setPointerCapture(event.pointerId);
    updatePointerFold(event);
  });
  origamiStage.addEventListener('pointermove',event=>{if(activePointers.has(event.pointerId))updatePointerFold(event)});
  function releasePointer(event){
    activePointers.delete(event.pointerId);
    pinchStart=null;
    pinchCenterStart=null;
    pointerFolding=activePointers.size>0;
    if(activePointers.size===1){
      const point=[...activePointers.values()][0];
      grabStart={x:point.x,y:point.y,fold:targetFold,depth:targetDepth,objectX:targetObjectX,objectY:targetObjectY};
    }else if(activePointers.size===0){
      grabStart=null;
      targetObjectTilt*=.45;
      origamiStage.classList.remove('is-grabbing');
    }
  }
  origamiStage.addEventListener('pointerup',releasePointer);
  origamiStage.addEventListener('pointercancel',releasePointer);

  async function createHandTracker() {
    if (!window.Hands) return null;
    const tracker = new window.Hands({locateFile:file=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`});
    tracker.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.58,minTrackingConfidence:.55});
    tracker.onResults(results=>{
      const hand=results.multiHandLandmarks?.[0];
      if (!hand || pointerFolding) {
        if (!pointerFolding) gestureLabel.textContent='SHOW ONE HAND · PINCH TO FOLD';
        return;
      }
      const pinch=distance(hand[4],hand[8]);
      const palm=Math.max(.04,distance(hand[5],hand[17]));
      targetFold=clamp((pinch/palm-.12)/1.05);
      targetDepth=clamp(.18+targetFold*.74);
      gestureLabel.textContent=targetFold<.28?'PINCH · FOLD CLOSED':'OPEN FINGERS · UNFOLD';
    });
    return tracker;
  }

  async function runHandLoop() {
    if (!handLoopActive || !handTracker || origamiVideo.readyState<2) return;
    try { await handTracker.send({image:origamiVideo}); } catch (_) {}
    setTimeout(runHandLoop,70);
  }

  function stopCamera() {
    handLoopActive=false;
    cameraActive=false;
    if(activeStream){activeStream.getTracks().forEach(track=>track.stop());activeStream=null;}
    origamiVideo.pause();
    origamiVideo.srcObject=null;
    if(handTracker&&typeof handTracker.close==='function'){
      try{const closing=handTracker.close();if(closing?.catch)closing.catch(()=>{});}catch(_){}
    }
    handTracker=null;
    cameraPlaceholder.hidden=false;
    startCameraButton.textContent='START CAMERA ●';
    startCameraButton.disabled=false;
    stopCameraButton.disabled=true;
    saveOrigamiButton.disabled=true;
    cameraStatus.textContent='Camera is off. No video stream is active.';
    gestureLabel.textContent='CAMERA OFF · DRAG TO TEST THE FOLD';
  }

  startCameraButton.addEventListener('click', async()=>{
    try {
      cameraStatus.textContent='Requesting camera access…';
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false});
      activeStream=stream;
      origamiVideo.srcObject=stream;
      await origamiVideo.play();
      cameraActive=true;
      cameraPlaceholder.hidden=true;
      saveOrigamiButton.disabled=false;
      stopCameraButton.disabled=false;
      startCameraButton.textContent='CAMERA ON ●';
      startCameraButton.disabled=true;
      cameraStatus.textContent='Move your hand into frame. Pinch to close; open to unfold.';
      gestureLabel.textContent='LOADING HAND TRACKING…';
      try{handTracker=await createHandTracker();}catch(_){handTracker=null;}
      if (handTracker) {handLoopActive=true;runHandLoop();}
      else gestureLabel.textContent='DRAG ACROSS THE IMAGE TO FOLD';
    } catch (error) {
      if(activeStream)stopCamera();
      cameraStatus.textContent='Camera unavailable. Allow camera access, or use the drag interaction instead.';
      gestureLabel.textContent='DRAG TO CONTROL THE FOLD';
    }
  });

  stopCameraButton.addEventListener('click',stopCamera);
  window.addEventListener('pagehide',()=>{if(activeStream)stopCamera()});

  saveOrigamiButton.addEventListener('click',()=>{
    const link=document.createElement('a');
    link.download='foldscape-origami-me.png';
    link.href=origamiCanvas.toDataURL('image/png');
    link.click();
  });
}

document.querySelectorAll('.shop-add').forEach(button=>button.addEventListener('click',()=>{
  button.textContent='ADDED TO BAG ✓';
  button.disabled=true;
}));

const dialog = document.querySelector('#ticket-dialog');
document.querySelectorAll('.js-open-dialog').forEach(btn => btn.addEventListener('click', () => dialog.showModal()));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
document.querySelector('#ticket-form').addEventListener('submit', e => {
  e.preventDefault(); e.target.hidden = true; document.querySelector('.form-success').hidden = false;
});

// p5.js: a responsive field of folded paper that reacts to pointer and scroll.
if (window.p5) {
  new p5(p => {
    let cols, rows, points = [], palette;
    const resetGrid = () => {
      const size = Math.max(105, Math.min(190, p.width / 7));
      cols = Math.ceil(p.width / size) + 2; rows = Math.ceil(p.height / size) + 2;
      points = [];
      for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) {
        const jitter = ((x * 37 + y * 71) % 29) / 29;
        points.push({x: (x - 1) * size + (y % 2) * size * .3, y: (y - 1) * size, phase: jitter * p.TWO_PI});
      }
    };
    const pt = (x, y) => points[y * (cols + 1) + x];
    p.setup = () => {
      const holder = document.querySelector('.hero');
      p.createCanvas(holder.clientWidth, holder.clientHeight).parent('p5-hero');
      palette = ['#ff402e','#ff6caf','#9bcbed','#ffd000','#00a68f','#f3eee3'];
      resetGrid(); p.noStroke();
    };
    p.draw = () => {
      p.background('#ff402e');
      const scrollShift = window.scrollY * .12;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const a = pt(x,y), b = pt(x+1,y), c = pt(x,y+1), d = pt(x+1,y+1);
        const cx = (a.x+d.x)/2, cy = (a.y+d.y)/2;
        const mouseDistance = p.dist(p.mouseX,p.mouseY,cx,cy);
        const lift = Math.max(0, 1 - mouseDistance/330) * 46;
        const wave = p.sin(p.frameCount*.018 + a.phase + scrollShift*.01)*6;
        const mx = cx + p.cos(a.phase)*lift, my = cy + p.sin(a.phase)*lift + wave + scrollShift;
        const seed = (x*3 + y*5) % palette.length;
        p.fill(palette[seed]); p.triangle(a.x,a.y+scrollShift,b.x,b.y+scrollShift,mx,my);
        p.fill(palette[(seed+1+(y%2))%palette.length]); p.triangle(b.x,b.y+scrollShift,d.x,d.y+scrollShift,mx,my);
        p.fill(palette[(seed+3)%palette.length]); p.triangle(d.x,d.y+scrollShift,c.x,c.y+scrollShift,mx,my);
        p.fill(palette[(seed+4)%palette.length]); p.triangle(c.x,c.y+scrollShift,a.x,a.y+scrollShift,mx,my);
      }
    };
    p.windowResized = () => { const holder=document.querySelector('.hero'); p.resizeCanvas(holder.clientWidth,holder.clientHeight); resetGrid(); };
  });
} else {
  document.querySelector('.hero').classList.add('p5-fallback');
}
