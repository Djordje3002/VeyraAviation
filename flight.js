'use strict';

const $ = selector => document.querySelector(selector);
const clamp = n => Math.min(1, Math.max(0,n));
const mix = (a,b,t) => a + (b-a)*t;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const view = $('.view'), fleet = $('.fleet'), world = $('.world');
const frame = $('.frame'), sky = $('.sky'), intro = $('.intro');
const split = $('.split'), craft = $('.craft'), plane = $('.plane');
const outline = $('.outline'), facts = $('.facts'), reveal = $('#reveal');
const sound = $('#sound'), menu = $('.menu'), links = $('nav');
const progressBar = $('.progress div');
const stops = {experience:0, aircraft:.61, cabin:.765, world:1};
const routeMap = createGlobe($('#earth'), reduced);
let lengthPx, zoom, closeUp, jetHeight, position, target, lastTime, raf;
let active = '', chapter = '';

const horizon = $('.sky img');
function openShade(){ view.classList.add('ready'); }
if(horizon.complete) openShade();
else {
  horizon.addEventListener('load',openShade,{once:true});
  horizon.addEventListener('error',openShade,{once:true});
}

function measure() {
  lengthPx = Math.max(1, $('main').offsetHeight - innerHeight);
  zoom = Math.max(innerWidth/frame.offsetWidth,innerHeight/frame.offsetHeight)*1.85;
  jetHeight = craft.offsetHeight;
  closeUp = Math.min(innerWidth*.88/craft.offsetWidth,innerHeight*2.3/craft.offsetHeight);
  requestFrame();
}
function navigateTo(key) {
  window.scrollTo({top:stops[key]*lengthPx,behavior:reduced.matches?'instant':'smooth'});
  toggleMenu(false);
}
function toggleMenu(value) {
  links.classList.toggle('open',value);
  menu.setAttribute('aria-expanded',value);
}
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.onclick = event => {
    event.preventDefault();
    navigateTo(link.hash.slice(1));
  };
}
document.addEventListener('keydown',event => {
  if(event.key==='Escape') toggleMenu(false);
});
$('#discover').onclick = () => navigateTo('aircraft');
reveal.onclick = () => navigateTo(position > .7 ? 'aircraft':'cabin');

// The native scrollbar is the master clock. Each segment uses a smoothstep curve.
function render(scroll) {
  let p = scroll;
  if(reduced.matches) p = scroll<.17 ? 0 : scroll<.35 ? .235 : scroll<.69 ? .61 : scroll<.88 ? .765 : 1;
  const ease = (start,end) => {
    const t = clamp((p-start)/(end-start));
    return t*t*(3-2*t);
  };
  const wash = ease(.225,.315);
  const departure = ease(.82,.96);
  const detail = ease(.51,.59);
  const scan = ease(.648,.759);
  const takeoff = ease(.364,.51);
  const aircraftVisible = p>.225 && p<.96;
  const mode = p<.26 ? 'experience' : p<.88 ? 'aircraft' : 'world';
  if(mode!==chapter) {
    chapter=mode;
    document.body.classList.toggle('light',mode==='aircraft');
    view.inert = mode!=='experience';
    fleet.inert = mode!=='aircraft';
    world.inert = mode!=='world';
    for(const link of links.children) {
      if(link.hash==='#'+mode) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    routeMap.show(mode==='world');
    scheduleTour();
  }
  progressBar.style.transform='scaleY('+(.055+.945*scroll)+')';
  view.style.visibility = wash===1?'hidden':'visible';
  if(wash<1){
    // Accelerate only the surround. The horizon remains distant.
    const through = ease(0,.225);
    frame.style.visibility = through===1?'hidden':'visible';
    frame.style.transform='translate(-50%,-50%) scale('+Math.pow(zoom,through)+')';
    intro.style.opacity=1-ease(.01,.127);
    intro.style.transform='translateX('+(-10*ease(.01,.15))+'vw)';
    sky.style.transform='scale('+(1+.17*ease(0,.308))+') translateY('+(-8*wash)+'%)';
  }
  fleet.style.visibility = aircraftVisible?'visible':'hidden';
  if(aircraftVisible){
    fleet.style.opacity = wash;
    fleet.style.transform='translateY('+(-100*departure)+'%)';
    split.style.opacity=1-ease(.48,.553);
    split.style.transform='translateY('+(65*(1-ease(.285,.382)))+'svh)';
    const scale=mix(closeUp,1,detail);
    const offset=(1-takeoff)*(.64*innerHeight+closeUp*jetHeight/2);
    craft.style.transform='translate(-50%,calc(-50% + '+offset+'px)) scale('+scale+')';
    facts.style.opacity=detail;
    facts.style.transform='translateY('+(34*(1-detail))+'px)';
    const edge=106-112*scan;
    plane.style.maskImage='linear-gradient(black '+(edge-4)+'%,transparent '+(edge+4)+'%)';
    outline.style.maskImage='linear-gradient(transparent '+(edge-4)+'%,black '+(edge+4)+'%)';
    const state=p>.7?'plan':'outside';
    if(active!==state){
      active=state;
      reveal.firstChild.textContent=state==='plan'?'View exterior ':'View cabin plan ';
    }
  }
  facts.inert = detail<.5;
  world.style.visibility = departure>0?'visible':'hidden';
  world.style.opacity = Math.min(1,departure*2.5);
  world.style.transform='translateY('+(100*(1-departure))+'%)';
}
function tick(time) {
  raf = 0;
  const dt = Math.min(64,time-lastTime || 16);
  lastTime = time;
  const delta=target-position;
  position = reduced.matches || Math.abs(delta)<.00005 ? target : position+delta*(1-Math.exp(-dt/80));
  render(position);
  if(position!==target) raf=requestAnimationFrame(tick);
}
function requestFrame(){
  target=clamp(scrollY/lengthPx);
  if(position===undefined) position=target;
  if(!raf) raf=requestAnimationFrame(tick);
}
addEventListener('resize',measure);
addEventListener('scroll',requestFrame,{passive:true});
reduced.addEventListener('change',measure);
measure();
if(Object.hasOwn(stops,location.hash.slice(1))) navigateTo(location.hash.slice(1));

// Stop rotation while a visitor chooses a route or edits their own itinerary.
const dialog = $('dialog'), form = $('form'), fields = form.elements;
const tour = $('#tour');
let timer, paused = reduced.matches;
function scheduleTour(){
  clearTimeout(timer);
  tour.classList.toggle('paused',paused);
  tour.disabled=reduced.matches;
  tour.setAttribute('aria-label',reduced.matches?'Route number':paused?'Play route tour':'Pause route tour');
  if(!paused && !reduced.matches && chapter==='world' && !dialog.open && !document.hidden){
    timer=setTimeout(()=>selectRoute(1),6600);
  }
}
function pauseTour(){
  paused=true;
  scheduleTour();
}
document.addEventListener('visibilitychange',scheduleTour);
reduced.addEventListener('change',pauseTour);
$('#earth').addEventListener('pointerdown',pauseTour);
tour.onclick=()=>{
  paused=!paused;
  if(paused) scheduleTour();
  else selectRoute(1);
};

for(let i=1;i<=12;i++) fields.guests.add(new Option(String(i),i));
fields.guests.value='2';
let routeIndex=0;
function selectRoute(step){
  const total=routeMap.routes.length;
  routeIndex=(routeIndex+total+step)%total;
  const [from,to]=routeMap.routes[routeIndex];
  $('#from').textContent=fields.origin.value=from;
  $('#to').textContent=fields.destination.value=to;
  $('#count').textContent='0'+(routeIndex+1)+' / 0'+total;
  if(step && !reduced.matches){
    const route=$('.route');
    route.classList.remove('changing');
    void route.offsetWidth;
    route.classList.add('changing');
  }
  routeMap.select(routeIndex);
  scheduleTour();
}
selectRoute(0);
$('#prev').onclick=()=>{pauseTour();selectRoute(-1)};
$('#next').onclick=()=>{pauseTour();selectRoute(1)};
form.addEventListener('input',pauseTour);
dialog.addEventListener('close',scheduleTour);
for(const button of document.querySelectorAll('[data-plan]')) button.onclick=()=>{
  toggleMenu(false);
  const now=new Date();
  fields.date.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  $('form p').textContent='A concept itinerary saved on your device. No reservation is made.';
  dialog.showModal();
  scheduleTour();
};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover')) dialog.close()};
form.oninput=()=>{fields.origin.setCustomValidity('');fields.destination.setCustomValidity('')};
form.onsubmit=event=>{
  event.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  const from=data.origin.trim(),to=data.destination.trim();
  if(!from || !to || from.toLowerCase()===to.toLowerCase()){
    (!from?fields.origin:fields.destination).setCustomValidity('Choose two different cities.');
    return form.reportValidity();
  }
  const text=['AURELIS   /   FLIGHT BRIEF','',from+' → '+to,data.date+'  ·  '+data.guests+' guest(s)','Aircraft   Aurelis A1','',data.notes.trim(),'','Concept itinerary only. No reservation has been made.'].join('\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  a.download='Aurelis-'+data.date+'.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  $('form p').textContent='Your flight brief is ready. No reservation has been made.';
};

// Filtered noise for a quiet cabin. Sound only starts after a deliberate click.
let audio, volume;
sound.onclick=async()=>{
  if(!audio){
    audio=new AudioContext();
    const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter();
    source.buffer=buffer;
    source.loop=true;
    filter.type='lowpass';
    filter.frequency.value=260;
    volume=audio.createGain();
    volume.gain.value=0;
    source.connect(filter).connect(volume).connect(audio.destination);
    source.start();
  }
  await audio.resume();
  const on=sound.getAttribute('aria-pressed')!=='true';
  volume.gain.setTargetAtTime(on ? .22 : 0,audio.currentTime,.12);
  sound.setAttribute('aria-pressed',on);
  $('#sound b').textContent=on?'Sound on':'Sound off';
};
