// Ephemeral tools: no storage, downloads, or network requests.
(() => {
  const $ = selector => document.querySelector(selector);
  let value = '0', previous = null, operator = null, fresh = true;
  const display = () => { $('#calcDisplay').textContent = value; };
  const resetCalc = () => { value = '0'; previous = operator = null; fresh = true; display(); };
  function calculate() {
    if (previous === null || !operator) return true;
    const number = Number(value);
    if (operator === '/' && number === 0) {
      value = 'Cannot divide by zero'; previous = operator = null; fresh = true; return false;
    }
    const result = operator === '+' ? previous + number : operator === '-' ? previous - number : operator === '*' ? previous * number : previous / number;
    value = Number.isFinite(result) ? String(Number(result.toPrecision(12))) : 'Result out of range';
    previous = operator = null; fresh = true;
    return Number.isFinite(result);
  }
  function input(key) {
    if (key === 'C') return resetCalc();
    if (/^[0-9.]$/.test(key)) {
      if (fresh) { value = key === '.' ? '0.' : key; fresh = false; }
      else if (key !== '.' || !value.includes('.')) value = value === '0' && key !== '.' ? key : value + key;
    } else if (key === 'Backspace') {
      if (fresh) value = '0'; else value = value.slice(0, -1) || '0';
    } else if (key === '=') calculate();
    else if (['+', '-', '*', '/'].includes(key)) {
      if (!Number.isFinite(Number(value))) return;
      if (operator && !fresh && !calculate()) { display(); return; }
      previous = Number(value); operator = key; fresh = true;
    }
    display();
  }
  const keys = [['C','C'],['Backspace','⌫'],['/','÷'],['*','×'],['7','7'],['8','8'],['9','9'],['-','−'],['4','4'],['5','5'],['6','6'],['+','+'],['1','1'],['2','2'],['3','3'],['=','='],['0','0'],['.','.']];
  keys.forEach(([key,label]) => {
    const button = document.createElement('button'); button.textContent = label;
    button.dataset.calcKey = key;
    button.setAttribute('aria-label', key === 'Backspace' ? 'Backspace' : key === 'C' ? 'Clear calculator' : label);
    button.addEventListener('click', () => input(key)); $('#calcKeys').append(button);
  });
  $('#calculator').addEventListener('keydown', event => {
    const key = event.key === 'Enter' ? '=' : event.key.toLowerCase() === 'c' ? 'C' : event.key;
    // Let Enter/Space activate a focused button normally.
    if (event.target.tagName === 'BUTTON' && (event.key === 'Enter' || event.key === ' ')) return;
    if (/^[0-9.+*/=-]$/.test(key) || key === 'Backspace' || key === 'C') {event.preventDefault(); input(key);}
  });
  $('#calculator').tabIndex = 0;
  const canvas = $('#paintCanvas'), context = canvas.getContext('2d');
  let color = '#20251f', erase = false, pointer = null, last = null;
  const colors = ['#20251f','#b53b38','#d49c35','#287459','#2459a0','#ffffff'];
  function selectColor(next) {
    color = next; erase = false; $('#paintEraser').setAttribute('aria-pressed','false');
    $('#paintColors').querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.color === color)));
  }
  colors.forEach((hex,index) => {
    const button = document.createElement('button');button.dataset.color = hex;button.style.backgroundColor = hex;
    button.setAttribute('aria-label',['Black','Red','Gold','Green','Blue','White'][index]);
    button.addEventListener('click',()=>selectColor(hex));$('#paintColors').append(button);
  });
  function clearCanvas() {context.fillStyle = '#fffdf5';context.fillRect(0,0,canvas.width,canvas.height);}
  const point = event => {const rect = canvas.getBoundingClientRect();return {x:(event.clientX-rect.left)*canvas.width/rect.width,y:(event.clientY-rect.top)*canvas.height/rect.height};};
  function stroke(from,to) {
    context.strokeStyle = erase ? '#fffdf5' : color;context.lineWidth = Number($('#paintSize').value) * (erase ? 3 : 1);
    context.lineCap = context.lineJoin = 'round';context.beginPath();context.moveTo(from.x,from.y);context.lineTo(to.x,to.y);context.stroke();
  }
  canvas.addEventListener('pointerdown',event=>{
    if(pointer !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault();pointer = event.pointerId;canvas.setPointerCapture(pointer);last = point(event);stroke(last,{x:last.x+.01,y:last.y+.01});
  });
  canvas.addEventListener('pointermove',event=>{if(event.pointerId !== pointer)return;const next=point(event);stroke(last,next);last=next;});
  const end = event => {if(event.pointerId === pointer){pointer=null;last=null;}};
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>canvas.addEventListener(name,end));
  $('#paintEraser').addEventListener('click',()=>{erase=!erase;$('#paintEraser').setAttribute('aria-pressed',String(erase));});
  $('#paintClear').addEventListener('click',clearCanvas);
  clearCanvas();selectColor(colors[0]);
  window.MINI_APPS = {reset(id) {
    if(id === 'notepad') $('#noteText').value = '';
    if(id === 'calculator') resetCalc();
    if(id === 'paint') {pointer=null;last=null;clearCanvas();selectColor(colors[0]);$('#paintSize').value='8';}
  }};
})();
