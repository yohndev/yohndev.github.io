(() => {
  const scene=document.getElementById('scene');
  const frame=document.getElementById('screenFrame');
  const phone=matchMedia('(max-width:700px)');
  const inspect=document.getElementById('inspectDesk');
  const back=document.getElementById('leaveDesk');
  const startButton=document.getElementById('startButton');
  const startMenu=document.getElementById('startMenu');
  let sync,loading;
  window.prepareRoom=function(){
    if(sync){sync();return;}
    if(loading||document.documentElement.dataset.mode==='simple'||(phone.matches&&!scene.classList.contains('inspect')))return;
    loading=import('./view.js')
      .then(({createView})=>createView(scene,frame,()=>document.getElementById('viewButton').click()))
      .then(update=>{sync=update;sync()})
      .catch(error=>{
        loading=null;
        console.warn('Using the static desk preview.',error);
        scene.addEventListener('pointerdown',window.prepareRoom,{once:true});
      });
  };
  function showDesk(open){
    scene.classList.toggle('inspect',open);
    frame.inert=open;
    back.hidden=!open;
    document.getElementById('simpleModeButton').inert=open;
    window.prepareRoom();
    (open?back:startButton).focus({preventScroll:true});
  }
  inspect.addEventListener('click',()=>{
    if(!phone.matches)return;
    startMenu.hidden=true;
    startButton.setAttribute('aria-expanded','false');
    showDesk(true);
  });
  back.addEventListener('click',()=>showDesk(false));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&scene.classList.contains('inspect')){
      event.stopImmediatePropagation();showDesk(false);
    }
  });
  phone.addEventListener('change',()=>{
    if(scene.classList.contains('inspect'))showDesk(false);
    window.prepareRoom();
  });
  new MutationObserver(()=>{
    if(scene.classList.contains('inspect'))showDesk(false);
    window.prepareRoom();
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});
  // The room can start independently of the desktop app scripts.
  window.prepareRoom();
})();
