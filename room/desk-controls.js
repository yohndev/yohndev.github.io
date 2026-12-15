import {Box3,Vector3} from './vendor/three.core.min.js';
import {manilaTime} from './props.js';
import {photo} from './model.js';

function makeDialog(title,content){
  const dialog=document.createElement('dialog');
  dialog.className='desk-dialog';
  dialog.setAttribute('aria-label',title);
  dialog.innerHTML='<header><strong></strong><button type="button" aria-label="Close">×</button></header>'+content;
  dialog.querySelector('strong').textContent=title;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('click',event=>{
    if(event.target===dialog)dialog.close();
  });
  // Let the native dialog consume Escape before the phone preview or the OS.
  dialog.addEventListener('keydown',event=>{
    if(event.key==='Escape')event.stopPropagation();
  });
  document.body.append(dialog);
  return dialog;
}

export function deskControls(scene,props,schedule){
  const {clock,robot,body,frame,shade}=props;
  const buttons=[];
  const point=new Vector3();
  function control(object,label,onClick){
    const button=document.createElement('button');
    button.type='button';
    button.className='desk-action';
    button.setAttribute('aria-label',label);
    button.title=label;
    button.onclick=onClick;
    scene.append(button);
    const {min,max}=new Box3().setFromObject(object,true);
    const corners=[];
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
      corners.push(new Vector3(x,y,z));
    }
    buttons.push({button,corners});
    return button;
  }

  let bounce=-Infinity,smileTimer;
  control(robot,'Say hi to the robot',()=>{
    props.expression(true);
    bounce=performance.now();
    clearTimeout(smileTimer);
    smileTimer=setTimeout(()=>{props.expression(false);schedule()},1800);
    schedule();
  });

  let lit=true;
  const light=control(shade,'Desk lamp',()=>{
    lit=!lit;
    props.setLight(lit);
    light.setAttribute('aria-pressed',String(lit));
    schedule();
  });
  light.setAttribute('aria-pressed','true');
  const picture=makeDialog('My Why','<figure><img alt="Photobooth keepsake with a checked border and stars"></figure>');
  control(frame,'View framed photo',()=>{
    picture.querySelector('img').src=new URL(photo,import.meta.url).href;
    picture.showModal();
  });

  const alarm=makeDialog('Alarm clock',`
    <form>
      <label>Philippine time <input type="time" required></label>
      <p>Keep this page open for the alarm.</p>
      <footer><button type="button" hidden>Clear alarm</button><button>Set alarm</button></footer>
    </form>`);
  const form=alarm.querySelector('form'),input=form.querySelector('input');
  const clear=form.querySelector('button'),note=form.querySelector('p');
  let due=0,timer,audio;
  const alarmButton=control(clock,'Set alarm',()=>{
    input.value=manilaTime.format(new Date(due||Date.now()+5*60000));
    clear.hidden=!due;
    note.textContent=due?'Alarm set for '+manilaTime.format(new Date(due))+' Philippine time.':'Keep this page open for the alarm.';
    alarm.showModal();
    input.focus();
  });
  function tick(){
    clearTimeout(timer);
    const now=Date.now();
    if(due&&now>=due){
      note.textContent='It’s '+manilaTime.format(new Date(due))+' in the Philippines. Time’s up!';
      due=0;
      clear.hidden=true;
      if(!alarm.open)alarm.showModal();
      if(audio?.state==='running'){
        for(const delay of [0,.22,.55,.77]){
          const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
          tone.frequency.value=880;
          gain.gain.setValueAtTime(0,t);
          gain.gain.linearRampToValueAtTime(.07,t+.01);
          gain.gain.exponentialRampToValueAtTime(.0001,t+.17);
          tone.connect(gain).connect(audio.destination);
          tone.start(t);tone.stop(t+.18);
        }
      }
    }
    const time=manilaTime.format(new Date(now));
    alarmButton.setAttribute('aria-label',time+' Philippine time. '+(due?'Edit alarm':'Set alarm'));
    props.updateClock(new Date(now),Boolean(due));
    schedule();
    timer=setTimeout(tick,60000-now%60000+15);
  }
  form.onsubmit=event=>{
    event.preventDefault();
    const now=Date.now(),[hour,minute]=manilaTime.format(new Date(now)).split(':').map(Number);
    due=now-now%60000+input.valueAsNumber-(hour*60+minute)*60000;
    if(due<=now)due+=86400000;
    if(window.AudioContext){
      try{
        audio??=new AudioContext();
        audio.resume().catch(()=>{});
      }catch{ /* Keep the visual alarm available when audio is disabled. */ }
    }
    alarm.close();tick();
  };
  clear.onclick=()=>{due=0;alarm.close();tick()};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
  tick();

  function project(camera,w,h,enabled){
    for(const {button,corners} of buttons){
      button.hidden=!enabled;
      if(!enabled)continue;
      let left=w,right=0,top=h,bottom=0;
      for(const corner of corners){
        point.copy(corner).project(camera);
        const x=(1+point.x)*w/2,y=(1-point.y)*h/2;
        left=Math.min(left,x);right=Math.max(right,x);
        top=Math.min(top,y);bottom=Math.max(bottom,y);
      }
      Object.assign(button.style,{left:(left+right)/2+'px',top:(top+bottom)/2+'px',
        width:(right-left)+'px',height:(bottom-top)+'px'});
    }
  }
  function animate(now,reduce){
    const t=reduce?1:Math.min(1,(now-bounce)/570);
    body.rotation.z=t===1?0:Math.sin(2*Math.PI*t)*.17*Math.sin(Math.PI*t);
    body.position.y=.094+.009*Math.sin(Math.PI*t);
    return t<1;
  }
  return {project,animate,light};
}
