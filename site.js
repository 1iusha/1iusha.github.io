'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const hero = $('#home'), canvas = $('canvas'), ctx = canvas.getContext('2d');
const buttons = all('.scenes button'), motion = $('#motion'), screenButton = $('#screen');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const names = [['风起云野','日落余晖','极光星海'],['Cloudland','Afterglow','Aurora']];
const modes = [['晴昼','黄昏','星夜'],['Day','Sunset','Night']];
let scene = 0, en = 0, playing = !reduce.matches, elapsed = 0, clock = 0;
let visible = true, last = 0, frame = 0, width, height, ratio;
const duration = 18;
const pointer = {x:0, y:0, wind:0, lift:0};

function label(button, title) {
  button.title = title;
  button.setAttribute('aria-label', title);
}

// Keep one playhead per landscape. No media request is made until the first click.
const music = (() => {
  const button = $('#music');
  // Some mobile browsers allow volume control only through the device.
  // Reuse one unlocked player there so two tracks never sound at full volume.
  const first = new Audio();
  first.volume = 0;
  const canBlend = first.volume === 0;
  const tracks = ['day','dusk','night'].map((name, i) => {
    const audio = i && canBlend ? new Audio() : first;
    audio.loop = true;
    audio.preload = 'none';
    return {audio, url:'assets/'+name+'.m4a', level:[.25,.27,.20][i], fade:0, position:0};
  });
  let selected = null, loaded = null, request = 0, failed = false;

  function render() {
    const on = !!selected;
    const audible = on && tracks.some(({audio}) => !audio.paused && audio.readyState >= 3);
    button.classList.toggle('is-playing', audible);
    button.setAttribute('aria-pressed', String(on));
    const text = failed ? ['音乐加载失败，点击重试','Music unavailable, retry']
      : on ? ['暂停背景音乐','Pause background music'] : ['播放背景音乐','Play background music'];
    label(button, text[en]);
  }
  function stop(error = false) {
    request++;
    selected = null;
    failed = error;
    for (const track of tracks) {
      clearInterval(track.fade);
      track.audio.pause();
      track.audio.volume = 0;
    }
    render();
  }
  function fadeTo(track, target, ms) {
    clearInterval(track.fade);
    const audio = track.audio, from = audio.volume, start = performance.now();
    track.fade = setInterval(() => {
      const progress = Math.min(1, (performance.now() - start) / ms);
      audio.volume = from + (target - from) * progress;
      if (progress === 1) {
        clearInterval(track.fade);
        if (!target) audio.pause();
      }
    }, 30);
  }
  async function playScene() {
    const next = tracks[scene];
    if (selected === next) return;
    const id = ++request;
    const switching = !!selected;
    selected = next;
    failed = false;
    clearInterval(next.fade);
    const audio = next.audio;
    if (!canBlend && loaded !== next) {
      if (loaded) loaded.position = audio.currentTime;
      audio.src = next.url;
      loaded = next;
    } else if (!audio.src || audio.error) {
      audio.src = next.url;
    }
    if (canBlend && audio.paused) audio.volume = 0;
    render();
    try {
      await audio.play();
    } catch {
      if (id === request) stop(true);
      return;
    }
    // A slower load must never override a later click or scene change.
    if (id !== request) {
      if (canBlend && selected !== next && !audio.volume) audio.pause();
      return;
    }
    if (canBlend) {
      for (const track of tracks) {
        if (track !== next && !track.audio.paused) fadeTo(track, 0, 1500);
      }
      fadeTo(next, next.level, switching ? 1500 : 450);
    }
    render();
  }
  if (!canBlend) first.onloadedmetadata = () => {
    if (loaded.position > 0) first.currentTime = loaded.position;
  };
  for (const audio of new Set(tracks.map(track => track.audio))) {
    audio.onplaying = audio.onwaiting = render;
    audio.onpause = () => {
      if (selected?.audio === audio && audio.paused) stop();
    };
    audio.onerror = () => {
      if (selected?.audio === audio) stop(true);
    };
  }
  button.onclick = () => selected ? stop() : playScene();
  return {render, switchScene() { if (selected) playScene(); }};
})();

function controls() {
  music.render();
  buttons.forEach((button,index) => {
    button.setAttribute('aria-pressed', index === scene);
    label(button,modes[en][index]);
  });
  $('.counter b').textContent = '0'+(scene+1);
  $('.counter strong').textContent = names[en][scene];
  label(motion, playing ? (en ? 'Pause animation':'暂停动画') : (en ? 'Play animation':'播放动画'));
  $('#motion use').setAttribute('href',playing ? '#pause':'#play');
  document.body.classList.toggle('paused',!playing);
  const full = !!document.fullscreenElement;
  label(screenButton,full ? (en?'Exit full screen':'退出全屏') : (en?'Full screen':'全屏'));
  $('#screen use').setAttribute('href',full?'#shrink':'#expand');
}
function selectScene(index) {
  scene = (index + 3) % 3;
  hero.dataset.time = scene;
  elapsed = 0;
  music.switchScene();
  controls();
  draw();
}
buttons.forEach((button,i) => button.onclick = () => selectScene(i));
document.addEventListener('keydown',e => {
  if(!visible || e.altKey || e.ctrlKey || e.metaKey) return;
  if(e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    selectScene(scene + (e.key === 'ArrowLeft' ? -1 : 1));
    if(buttons.includes(document.activeElement)) buttons[scene].focus();
  }
});
let start;
hero.addEventListener('touchstart', e=> start = e.touches.length === 1 ? e.touches[0] : null,{passive:true});
hero.addEventListener('touchend', e=>{
  if(!start) return;
  const dx = e.changedTouches[0].clientX-start.clientX;
  if(Math.abs(dx)>65 && Math.abs(dx)>2*Math.abs(e.changedTouches[0].clientY-start.clientY)) selectScene(scene+(dx<0?1:-1));
  start = null;
});
hero.addEventListener('pointermove',e=>{
  pointer.x = 2*e.clientX/hero.clientWidth-1;
  pointer.y = 2*(e.clientY-hero.getBoundingClientRect().top)/hero.clientHeight-1;
});
hero.addEventListener('pointerleave',()=> pointer.x = pointer.y = 0);
if(!document.fullscreenEnabled) screenButton.hidden = true;
screenButton.onclick = async () => {
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { screenButton.hidden = true; }
};
document.addEventListener('fullscreenchange',controls);
all('[data-en]').forEach(el=>el.dataset.zh=el.textContent);
$('#language').onclick = ()=>{
  en = 1-en;
  document.documentElement.lang = en?'en':'zh-CN';
  $('#language span').textContent = en?'中':'EN';
  label($('#language'),en?'切换中文':'Switch to English');
  all('[data-en]').forEach(el=>el.textContent=en?el.dataset.en:el.dataset.zh);
  controls();
  navigation();
};
const links = all('nav a');
function navigation(){
  $('header').classList.toggle('solid',scrollY>36);
  const nearEnd = window.innerHeight+scrollY >= document.documentElement.scrollHeight-3;
  const active = nearEnd || $('#about').getBoundingClientRect().top<innerHeight*.42 ? 2 :
    $('#work').getBoundingClientRect().top<innerHeight*.42 ? 1 : 0;
  links.forEach((el,i)=> {
    if(i===active) el.setAttribute('aria-current','location');
    else el.removeAttribute('aria-current');
  });
}
addEventListener('scroll',navigation,{passive:true});

// The meadow, birds and drifting seeds share the artwork's coordinate system.
const {sin,cos,random,PI} = Math;
const seeds = Array.from({length:115},()=>({x:random()*1900,y:random()*760,z:.18+random()**2,phase:random()*6.28}));
const meadow = Array.from({length:540},()=>{
  const x = random()*1672;
  const ridge = 952-.205*x-.000049*x*x;
  return {x,y:ridge+25+random()*(955-ridge),length:10+random()*42,phase:random()*6.28};
});
const stars = Array.from({length:145},()=>[random()*1650,random()*345,random()*5]);
const flock = [[0,0,1.05],[61,-18,.65],[-71,32,.72],[-108,15,.47],[136,11,.48],[90,40,.58]];
function birds(t) {
  const lead = 1900-((t*68+600)%2100);
  ctx.fillStyle = '#061d31';
  for(const [dx,dy,s] of flock){
    const x = lead + dx + 12*sin(t*.8+dx);
    const y = 236+dy+42*sin(x*.004+t*.2)+12*sin(t*.9+s*7);
    const flap = sin(t*8+dy)*Math.max(0,sin(t*1.5+dx)) * 8;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.15*sin(t+dx));
    ctx.scale(s,s);
    ctx.beginPath();
    ctx.moveTo(-5,0);
    ctx.quadraticCurveTo(-9,-4+flap,-19,-7+flap);
    ctx.quadraticCurveTo(-8,-7+flap,0,-1);
    ctx.quadraticCurveTo(9,-8+flap,19,-9+flap);
    ctx.quadraticCurveTo(10,-5+flap,3,1);
    ctx.lineTo(6,3);ctx.lineTo(-5,1);ctx.fill();
    ctx.restore();
  }
}
function nightSky(t){
  ctx.fillStyle='#eefeff';
  for(const [x,y,k] of stars){
    ctx.globalAlpha=.45+.43*sin(t*k+k);
    ctx.beginPath();ctx.arc(x,y,k*.32,0,2*PI);ctx.fill();
  }
  const u=(t+2)%6;
  if(u<1.6){
    const x=1190-u*500,y=12+u*195;
    ctx.globalAlpha=sin(u*PI/1.6);
    const trail=ctx.createLinearGradient(x,y,x+210,y-82);
    trail.addColorStop(0,'white');trail.addColorStop(1,'#acffff00');
    ctx.strokeStyle=trail;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+210,y-82);ctx.stroke();
  }
  ctx.globalAlpha=1;
}
function draw() {
  if(!width) return;
  const t=clock;
  const scale=Math.max(width/1672,height/941);
  const ox=(width-1672*scale)*(matchMedia('(max-width:740px),(max-aspect-ratio:4/5)').matches ? .72 : .70);
  const oy=(height-941*scale)*(matchMedia('(min-aspect-ratio:22/9)').matches ? .6 : .5);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,width,height);
  ctx.translate(ox,oy);ctx.scale(scale,scale);
  if(scene===2) nightSky(t);
  else birds(t);

  const light=scene===0?[1640,55]:scene===1?[1020,395]:[1420,150];
  const glow=ctx.createRadialGradient(...light,0,...light,470);
  glow.addColorStop(0,['#ffffce','#ffb158','#77ddff'][scene]);
  glow.addColorStop(1,'#ffffee00');
  ctx.globalAlpha=.21+.14*sin(t*1.3);
  ctx.fillStyle=glow;ctx.fillRect(0,0,1672,941);
  ctx.globalAlpha=.46;
  ctx.fillStyle=['#deee6e','#ffc047','#7ceac5'][scene];
  ctx.beginPath();
  for(const {x,y,length:l,phase:p} of meadow){
    const gust=.53+.29*sin(3*t+x*.022)+.18*sin(4*t+p)+pointer.wind*.45;
    ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+l*.13,y-l*.6,x+l*gust,y-l*.9);
    ctx.quadraticCurveTo(x+l*.18+2,y-l*.6,x+1.6,y);
  }
  ctx.fill();
  ctx.fillStyle=['#fffee5','#ffe6a0','#efffa6'][scene];
  if(scene===2){ctx.shadowBlur=10;ctx.shadowColor='#ecff6f'}
  for(const a of seeds){
    const k=a.phase+t*1.75,z=a.z;
    const x=((a.x-(t*80*z)%1900+1900)%1900)-100+45*sin(k*.53)+pointer.wind*z*115;
    const y=204+a.y+sin(k*.75)*30*z+pointer.lift*55*z;
    ctx.globalAlpha=(.52+.38*sin(k))*Math.min(1,z*1.5);
    ctx.beginPath();
    ctx.ellipse(x,y,z*(scene===2?2.9:4.5),z*1.5,-.45+sin(k)*.75,0,2*PI);
    ctx.fill();
  }
  ctx.shadowBlur=0;ctx.globalAlpha=1;
  $('.track i').style.transform='scaleX('+(.05+.95*elapsed/duration)+')';
}
function animate(now){
  const dt=last?Math.min((now-last)/1000,.08):0;
  if(!last || dt>=.022){
    last=now;
    clock+=dt; elapsed+=dt;
    pointer.wind+=(pointer.x-pointer.wind)*dt*3;
    pointer.lift+=(pointer.y-pointer.lift)*dt*3;
    if(elapsed>=duration) selectScene(scene+1);
    else draw();
  }
  frame=requestAnimationFrame(animate);
}
function schedule(){
  cancelAnimationFrame(frame);
  last=0;
  if(playing && visible && !document.hidden) frame=requestAnimationFrame(animate);
}
function resize(){
  width=canvas.offsetWidth;height=canvas.offsetHeight;
  ratio=Math.min(devicePixelRatio,1.5,2100/width);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  draw();navigation();
}
motion.onclick=()=>{playing=!playing;controls();schedule()};
reduce.onchange=()=>{playing=!reduce.matches;controls();schedule()};
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()}).observe(hero);
document.addEventListener('visibilitychange',schedule);
addEventListener('resize',resize);
controls();resize();schedule();
