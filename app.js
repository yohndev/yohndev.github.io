(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const scene = $('#scene'), desktop = $('#desktop'), frame = $('#screenFrame');
  const windows = [...document.querySelectorAll('.window')];
  let selectedProject = 'phantom', z = 5, zoomed = true;
  const mobile = () => matchMedia('(max-width:700px)').matches;
  const resize = () => { desktop.style.transform = mobile() ? '' : `scale(${frame.clientWidth / 1080},${frame.clientHeight / 648})`; };
  new ResizeObserver(resize).observe(frame); resize();
  const names = {projects:'📁 Projects',detail:'▥ PhantomSound',techstack:'⚙ Techstack',about:'▣ About Me',contacts:'▤ Contacts',notepad:'▤ Notepad',calculator:'▦ Calculator',paint:'▧ Paint',aboutsite:'ⓘ About This Site'};
  const visibleWindows = new Set();
  const stack = window.PORTFOLIO_STACK;
  const stackTotal = stack.reduce((total, group) => total + group.items.length, 0);
  $('#stackSummaryCount').textContent = `${stack.length} categories · ${stackTotal} technologies`;
  $('#stackCount').textContent = `${stackTotal} technologies / ${stack.length} categories`;
  for (const group of stack) {
    const section = document.createElement('section'); section.className = 'stack-group';
    const heading = document.createElement('h3'); heading.textContent = group.name;
    const description = document.createElement('p'); description.textContent = group.description;
    const list = document.createElement('ul');
    for (const name of group.items) { const item = document.createElement('li'); item.textContent = name; list.append(item); }
    section.append(heading, description, list); $('#stackGroups').append(section);
  }
  function focusWindow(el) { windows.forEach(w => w.classList.remove('focused')); el.classList.add('focused'); el.style.zIndex = ++z; renderTabs(); }
  function renderTabs() {
    $('#taskTabs').replaceChildren();
    for (const id of visibleWindows) {
      const el = document.getElementById(id), btn = document.createElement('button');
      btn.textContent = names[id]; btn.title = `Restore ${names[id]}`;
      if (!el.hidden && el.classList.contains('focused')) btn.className = 'active';
      btn.addEventListener('click', () => { if (!el.hidden && el.classList.contains('focused')) {el.hidden = true; renderTabs();} else openWindow(id); });
      $('#taskTabs').append(btn);
    }
  }
  function setMenu(open) { $('#startMenu').hidden = !open; $('#startButton').setAttribute('aria-expanded',String(open)); }
  function openWindow(id) { const el = document.getElementById(id); if (id === 'techstack') el.classList.add('stack-expanded'); if(mobile()) windows.forEach(other=>{if(other !== el) other.hidden=true;}); el.hidden = false; visibleWindows.add(id); focusWindow(el); setMenu(false); if(el.classList.contains("mini-window")) (el.querySelector("textarea") || el).focus({preventScroll:true}); if(mobile()) {desktop.dataset.activeApp=id;document.querySelectorAll('.shortcuts [data-open]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.open === (id === 'detail' ? 'projects' : id))));} }
  function showProject(id) {
    selectedProject = id;
    const p = window.PORTFOLIO_PROJECTS[id];
    $('#detailTitle').textContent = `${p.icon} ${p.name}`; names.detail = `${p.icon} ${p.name}`;
    const preview = `<div class="preview image-preview ${id}-preview"><img class="project-image" alt=""><span class="preview-label"></span></div>${id === 'phantom' ? '<div class="volume-row"><span aria-hidden="true">◖))</span><input type="range" min="0" max="100" value="65" aria-label="Preview volume"><output>65%</output></div>' : ''}`;
    $('#detailBody').innerHTML = `${preview}<article class="project-story"><p class="project-stage"></p><section><h2>What it does</h2><p class="description"></p></section><section><h2>Why I built it</h2><p class="project-why"></p></section><section><h2>How I built it</h2><div class="project-how"></div><div class="tags" aria-label="Tools used"></div></section><section><h2>Key features &amp; controls</h2><ul class="project-features"></ul></section></article><a class="retro-button project-link" target="_blank" rel="noopener noreferrer">View Project on GitHub</a>`;
    $('#detailBody .project-image').src = p.image;
    $('#detailBody .project-image').alt = p.imageAlt;
    $('#detailBody .preview-label').textContent = p.previewLabel;
    $('#detailBody .description').textContent = p.description;
    $('#detailBody .project-stage').textContent = p.stage;
    $('#detailBody .project-why').textContent = p.why;
    p.how.forEach(text=>{const paragraph=document.createElement('p');paragraph.textContent=text;$('#detailBody .project-how').append(paragraph);});
    p.features.forEach(text=>{const item=document.createElement('li');item.textContent=text;$('#detailBody .project-features').append(item);});
    $('#detailBody').scrollTop = 0;
    p.tags.forEach(tag=>{ const span=document.createElement('span');span.textContent=tag;$('#detailBody .tags').append(span); });
    $('#detailBody a').href = p.url;
    const slider = $('#detailBody input'); if(slider) slider.addEventListener('input',()=>{$('#detailBody output').textContent=`${slider.value}%`;});
    document.querySelectorAll('[data-project]').forEach(btn=>{const active=btn.dataset.project===id;btn.classList.toggle('selected',active);btn.setAttribute('aria-pressed',String(active));});
    renderTabs();
  }
  document.querySelectorAll('[data-project]').forEach(btn=>btn.addEventListener('click',()=>{showProject(btn.dataset.project);openWindow('detail');}));
  document.querySelectorAll('[data-open]').forEach(btn=>btn.addEventListener('click',()=>openWindow(btn.dataset.open)));
  document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click',()=>{document.getElementById(btn.dataset.close).hidden=true;visibleWindows.delete(btn.dataset.close);window.MINI_APPS.reset(btn.dataset.close);if(mobile()){delete desktop.dataset.activeApp;document.querySelectorAll(".shortcuts [data-open]").forEach(button=>button.setAttribute("aria-pressed","false"));}renderTabs();}));
  document.querySelectorAll('[data-min]').forEach(btn=>btn.addEventListener('click',()=>{document.getElementById(btn.dataset.min).hidden=true;renderTabs();}));
  function maximize(el){el.classList.toggle('maximized');focusWindow(el);}
  document.querySelectorAll('[data-max]').forEach(btn=>btn.addEventListener('click',()=>maximize(document.getElementById(btn.dataset.max))));
  windows.forEach(el=>{
    el.addEventListener('pointerdown',()=>{if(!el.classList.contains('focused')) focusWindow(el);});
    const bar=el.querySelector('.titlebar');bar.addEventListener('dblclick',e=>{if(!e.target.closest('button'))maximize(el);});
    bar.addEventListener('pointerdown',e=>{
      if(mobile()||el.classList.contains('maximized')||e.target.closest('button'))return;
      const rect=desktop.getBoundingClientRect(), scale=rect.width/1080, x=e.clientX,y=e.clientY,l=el.offsetLeft,t=el.offsetTop;
      bar.setPointerCapture(e.pointerId);
      const move=ev=>{el.style.left=`${Math.max(0,Math.min(1080-el.offsetWidth,l+(ev.clientX-x)/scale))}px`;el.style.top=`${Math.max(0,Math.min(605-el.offsetHeight,t+(ev.clientY-y)/scale))}px`;};
      const up=()=>{bar.removeEventListener('pointermove',move);bar.removeEventListener('pointerup',up);bar.removeEventListener('pointercancel',up);};
      bar.addEventListener('pointermove',move);bar.addEventListener('pointerup',up);bar.addEventListener('pointercancel',up);
    });
  });
  matchMedia('(max-width:700px)').addEventListener('change',event=>{
    if(event.matches) {
      const shown=windows.filter(el=>!el.hidden);
      const active=shown.find(el=>el.classList.contains('focused')) || shown.at(-1);
      if(active) openWindow(active.id);
    }
  });
  $('#startButton').addEventListener('click',()=>setMenu($('#startMenu').hidden));
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#startMenu,#startButton'))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && document.documentElement.dataset.mode !== 'simple'){setMenu(false);windows.forEach(el=>el.classList.remove('maximized'));}});
  function setZoom(value) {zoomed=value;scene.classList.toggle('zoomed',value);$('#deskViewButton').setAttribute('aria-pressed',String(!value));$('#viewButton').setAttribute('aria-pressed',String(value));}
  // One introductory zoom per page load; later view changes are explicit.
  let laptopClickZoomAvailable = true;
  document.querySelector('.foreground-plane').addEventListener('click',event=>{
    if(!laptopClickZoomAvailable || mobile() || document.documentElement.dataset.mode === 'simple') return;
    if(event.target.closest('.camera-controls')) return;
    if(!event.target.closest('#screenFrame,.laptop-cutout')) return;
    laptopClickZoomAvailable = false;
    setZoom(true);
  });
  $('#viewButton').addEventListener('click',()=>{laptopClickZoomAvailable=false;setZoom(true);});
  $('#deskViewButton').addEventListener('click',()=>{laptopClickZoomAvailable=false;setZoom(false);});
  let bootCycle = 0, laptopBooted = false;
  let mode = document.documentElement.dataset.mode, laptopScroll = 0, simpleScroll = 0;
  const bootDelay = ms => new Promise(resolve=>setTimeout(resolve,ms));
  function setBootState(state) {
    desktop.dataset.bootState = state;
    desktop.setAttribute('aria-busy',String(state !== 'ready'));
    frame.classList.toggle('is-booting',state !== 'ready');
    [...desktop.children].forEach(el=>{if(el.id !== 'bootNote') el.inert = state !== 'ready';});
  }
  async function bootDesktop() {
    const cycle = ++bootCycle, note = $('#bootNote');
    clearTimeout(introTimer);
    $('#typedIntro').textContent = '';
    $('#bootText').textContent = '';
    note.classList.remove('dismissed');note.removeAttribute('aria-hidden');
    setBootState('off');
    const ready = document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
    const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;
    await bootDelay(quiet ? 0 : 650);
    if(cycle !== bootCycle) return;
    $('#bootText').textContent = 'Opening Yohan OS…';setBootState('starting');
    await Promise.all([ready,bootDelay(quiet ? 250 : 1500)]);
    if(cycle !== bootCycle) return;
    laptopBooted = true;setBootState('ready');note.classList.add('dismissed');note.setAttribute('aria-hidden','true');
    restartIntro();
  }
  function replay(){setZoom(false);bootDesktop();}
  $('#replayButton').addEventListener('click',replay);
  // A damped camera drift shared by the room, photograph and screen surfaces.
  const motionQuery = matchMedia('(prefers-reduced-motion:reduce)');
  const finePointer = matchMedia('(pointer:fine)');
  let driftX = 0, driftY = 0, targetX = 0, targetY = 0, cameraFrame = 0;
  function drift() {
    driftX += (targetX - driftX) * .075; driftY += (targetY - driftY) * .075;
    scene.style.setProperty('--camera-x', `${driftX.toFixed(3)}px`);
    scene.style.setProperty('--camera-y', `${driftY.toFixed(3)}px`);
    scene.style.setProperty('--yaw', `${(driftX*.5).toFixed(3)}deg`);
    scene.style.setProperty('--pitch', `${(-driftY*.45).toFixed(3)}deg`);
    cameraFrame = Math.abs(targetX-driftX) + Math.abs(targetY-driftY) > .02 ? requestAnimationFrame(drift) : 0;
  }
  function aimCamera(x, y) {targetX=x;targetY=y;if(!cameraFrame)cameraFrame=requestAnimationFrame(drift);}
  document.querySelector('.experience').addEventListener('pointermove',e=>{
    if(document.hidden || mobile() || motionQuery.matches || !finePointer.matches || e.buttons || e.target.closest('#screenFrame')) return;
    aimCamera((e.clientX/innerWidth-.5)*-4,(e.clientY/innerHeight-.5)*-2);
  });
  document.querySelector('.experience').addEventListener('pointerleave',()=>aimCamera(0,0));
  function resetCamera() {cancelAnimationFrame(cameraFrame);cameraFrame=0;driftX=driftY=targetX=targetY=0;['--camera-x','--camera-y','--yaw','--pitch'].forEach(name=>scene.style.removeProperty(name));}
  motionQuery.addEventListener('change',resetCamera);window.addEventListener('blur',resetCamera);window.addEventListener('resize',resetCamera);

  // A stable accessible heading accompanies the visual type/delete loop.
  const intro = $('#typedIntro'), introMotion = matchMedia('(prefers-reduced-motion:reduce)');
  const introPhrases = ['Hi I am Yohan Hubilla', 'I am a Software Developer'];
  let introTimer, phraseIndex = 0, letterIndex = 0, deleting = false;
  function typeIntro() {
    clearTimeout(introTimer);
    if (mode === 'simple') return;
    if (introMotion.matches) {intro.textContent = introPhrases[0]; return;}
    if (mode === 'simple' || document.hidden || desktop.dataset.bootState !== 'ready') return;
    const phrase = introPhrases[phraseIndex];
    letterIndex += deleting ? -1 : 1;
    intro.textContent = phrase.slice(0, letterIndex);
    let delay = deleting ? 38 : 82;
    if (!deleting && letterIndex === phrase.length) {deleting = true; delay = 1900;}
    else if (deleting && letterIndex === 0) {deleting = false; phraseIndex = (phraseIndex + 1) % introPhrases.length; delay = 320;}
    introTimer = setTimeout(typeIntro, delay);
  }
  function restartIntro() {clearTimeout(introTimer);phraseIndex=0;letterIndex=0;deleting=false;typeIntro();}
  introMotion.addEventListener('change',restartIntro);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(introTimer);resetCamera();}else typeIntro();});
  intro.textContent = '';
  function clock(){const now=new Date();$('#clock').textContent=now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});$('#clock').dateTime=now.toISOString();}
  function applyMode(next, focus = false) {
    const changed = mode !== next;
    if(changed) {if(mode === 'simple') simpleScroll = scrollY; else laptopScroll = scrollY;}
    mode = next;document.documentElement.dataset.mode = mode;
    const simple = mode === 'simple';
    $('.experience').hidden = simple;$('.analog-lens').hidden = simple;
    $('#simplePage').hidden = !simple;$('#simpleModeButton').hidden = simple;
    clearTimeout(introTimer);resetCamera();setMenu(false);
    if(simple) {++bootCycle;setBootState('ready');$('#bootNote').classList.add('dismissed');$('#bootNote').setAttribute('aria-hidden','true');}
    else {window.prepareRoom();resize();if(!laptopBooted) bootDesktop();else typeIntro();}
    if(changed || focus) requestAnimationFrame(()=>{
      if(focus) (simple ? $('#simpleHeading') : $('#simpleModeButton')).focus({preventScroll:true});
      scrollTo(0,simple ? simpleScroll : laptopScroll);
    });
  }
  function navigateMode(next) {
    if(next === mode) return;
    const url = new URL(location.href);
    if(next === 'simple') url.searchParams.set('mode','simple');else url.searchParams.delete('mode');
    if(url.hash.startsWith('#simple-')) url.hash = '';
    history.pushState(null,'',url);applyMode(next,true);
  }
  $('#simpleModeButton').addEventListener('click',()=>navigateMode('simple'));
  document.querySelectorAll('[data-laptop-mode]').forEach(button=>button.addEventListener('click',()=>navigateMode('laptop')));
  window.addEventListener('popstate',()=>{const next = new URLSearchParams(location.search).get('mode') === 'simple' ? 'simple' : 'laptop';if(next !== mode) applyMode(next,true);});
  clock();setInterval(clock,30000);
  setZoom(false);applyMode(mode);
})();
