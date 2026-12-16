// The face is a single canvas texture shared by the GPU and software paths.
const cyan='#5ce5ff';
const heart=['0110110','1111111','1111111','0111110','0011100','0001000'];
const hello=[
  ['101','101','111','101','101'],['111','100','110','100','111'],
  ['100','100','100','100','111'],['100','100','100','100','111'],
  ['111','101','101','101','111'],['1','1','1','0','1']
];

export function drawFace(map,mode='idle',t=0){
  const c=map.image.getContext('2d');
  c.save();
  c.fillStyle='#090e18';c.fillRect(0,0,256,256);
  c.shadowBlur=16;c.shadowColor=cyan;
  c.fillStyle=c.strokeStyle=cyan;
  function pixels(rows,x,y,size){
    c.beginPath();
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='1')c.rect(x+i*size,y+j*size,size,size);
    });
    c.fill();
  }
  c.lineCap='round';
  if(mode==='hearts'){
    const size=9+Math.sin(t*.012);
    for(const x of [87,169])pixels(heart,x-size*3.5,130-size*3,size);
    for(const x of [68,188]){
      const y=82-12*Math.sin(t*.009);
      c.fillRect(x-2,y-8,4,16);c.fillRect(x-7,y-2,14,4);
    }
  }else if(mode==='hello'){
    let x=29;
    for(const letter of hello){
      pixels(letter,x,106,9);
      x+=(letter[0].length+1)*9;
    }
  }else if(mode==='dizzy'){
    c.lineWidth=9;
    for(const side of [-1,1]){
      c.beginPath();
      for(let i=0;i<=64;i++){
        const a=i*.18+t*.009,r=3+i*.46;
        c.lineTo(128+side*(43+r*Math.cos(a)),128+r*Math.sin(a)+4*Math.sin(t*.023));
      }
      c.stroke();
    }
  }else{
    const glitch=mode==='glitch';
    const dx=glitch?3*Math.sin(t*.095):0,dy=glitch?2*Math.cos(t*.083):0;
    for(const x of [94,162]){
      c.beginPath();c.roundRect(x-23+dx,106+dy,46,46,10);c.fill();
    }
    if(glitch&&t<155){
      const sign=t<75?1:-1;
      c.shadowBlur=0;
      for(const [y,offset] of [[115,10],[138,-7]]){
        c.fillStyle='#090e18';c.fillRect(54,y,148,6);
        for(const x of [71,139]){
          c.fillStyle=cyan;c.fillRect(x+offset*sign,y,46,5);
        }
      }
    }
  }
  c.restore();
  const glint=c.createRadialGradient(66,22,2,66,22,110);
  glint.addColorStop(0,'#5ce5ff36');glint.addColorStop(1,'#5ce5ff00');
  c.fillStyle=glint;c.fillRect(0,0,256,256);
  map.needsUpdate=true;
}

// Let the room sleep between short LED animations.
export function robotReactions(display,schedule){
  let mode='idle',started=0,until=0,helloNext=false;
  let idleTimer,resetTimer,lastFrame=-1;
  const taps=[];
  function start(next,now,duration){
    clearTimeout(idleTimer);idleTimer=undefined;
    clearTimeout(resetTimer);
    mode=next;started=now;until=now+duration;lastFrame=-1;
    resetTimer=setTimeout(()=>{until=0;schedule()},duration);
    schedule();
  }
  function tap(){
    const now=performance.now();
    while(taps.length&&now-taps[0]>1100)taps.shift();
    taps.push(now);
    if(taps.length>=4||(mode==='dizzy'&&now<until)){
      taps.length=0;
      start('dizzy',now,2300);
    }else{
      start(helloNext?'hello':'hearts',now,1600);
      helloNext=!helloNext;
    }
  }
  function animate(now,reduce,visible){
    if(!visible||reduce){
      clearTimeout(idleTimer);idleTimer=undefined;
    }
    if(mode!=='idle'&&(!visible||now>=until||(reduce&&mode==='glitch'))){
      clearTimeout(resetTimer);
      mode='idle';display('idle');
    }
    if(mode==='idle'){
      if(visible&&!reduce&&idleTimer===undefined){
        idleTimer=setTimeout(()=>start('glitch',performance.now(),330),7000+Math.random()*7000);
      }
      return false;
    }
    const frame=reduce?0:Math.floor(Math.max(0,now-started)/40);
    if(frame!==lastFrame){
      display(mode,frame*40);
      lastFrame=frame;
    }
    return !reduce;
  }
  return {tap,animate};
}
