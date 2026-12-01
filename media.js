// Recorded project demos load only after an explicit Play click.
window.PortfolioMedia = {
  createDemo(project) {
    const figure = document.createElement('figure'); figure.className = 'project-demo';
    const video = document.createElement('video');
    video.preload = 'none'; video.playsInline = true; video.muted = true;
    video.poster = project.demo.poster;
    video.setAttribute('aria-label', `${project.name} recorded camera demonstration`);
    const button = document.createElement('button');
    button.className = 'retro-button demo-play';button.textContent = 'Play demo';
    const caption = document.createElement('figcaption');caption.textContent = project.demo.label;
    const fallback = document.createElement('a');fallback.href = project.demo.src;
    fallback.textContent = 'Open video';fallback.hidden = true;
    button.addEventListener('click',async()=>{
      if(!video.hasAttribute('src')) video.src = project.demo.src;
      video.controls = true; button.hidden = true;
      try {await video.play();} catch {button.hidden = false;fallback.hidden = false;}
    });
    video.addEventListener('error',()=>{caption.textContent = 'Video unavailable. Try opening it directly.';fallback.hidden = false;button.hidden = false;});
    figure.append(video,button,caption,fallback);return figure;
  }
};
(() => {
  const pauseHidden = () => document.querySelectorAll('.project-demo video').forEach(video=>{
    if(document.hidden || video.closest('[hidden],details:not([open])')) video.pause();
  });
  document.addEventListener('visibilitychange',pauseHidden);
  new MutationObserver(pauseHidden).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','open']});
})();
