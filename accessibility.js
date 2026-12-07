(function(){
 const spanish=(document.documentElement.lang||'').toLowerCase().startsWith('es');
 const labels=spanish
 ?{open:'Abrir opciones de accesibilidad',title:'Accesibilidad',normal:'Texto normal',large:'Aumentar texto',larger:'Texto más grande',contrast:'Alto contraste',links:'Resaltar enlaces',font:'Fuente fácil de leer',targets:'Botones más grandes',motion:'Reducir movimiento',listen:'Leer página en voz alta',pause:'Pausar lectura',resume:'Continuar lectura',stop:'Detener lectura',reset:'Restablecer',close:'Cerrar',unsupported:'La lectura en voz alta no está disponible en este navegador.'}
 :{open:'Open accessibility options',title:'Accessibility',normal:'Normal text',large:'Larger text',larger:'Largest text',contrast:'High contrast',links:'Underline links',font:'Reading-friendly font',targets:'Larger buttons',motion:'Reduce motion',listen:'Read page aloud',pause:'Pause reading',resume:'Resume reading',stop:'Stop reading',reset:'Reset settings',close:'Close',unsupported:'Read aloud is not available in this browser.'};
 const style=document.createElement('link');style.rel='stylesheet';style.href='/accessibility.css';document.head.appendChild(style);
 const skip=document.createElement('a');skip.className='a11y-skip';skip.href='#main';skip.textContent=spanish?'Saltar al contenido':'Skip to content';document.body.prepend(skip);
 const main=document.querySelector('main');if(main&&!main.id)main.id='main';
 const launch=document.createElement('button');launch.type='button';launch.className='a11y-launch';launch.textContent='A';launch.setAttribute('aria-label',labels.open);launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls','a11yPanel');
 const panel=document.createElement('section');panel.className='a11y-panel';panel.id='a11yPanel';panel.hidden=true;panel.setAttribute('aria-labelledby','a11yTitle');panel.setAttribute('role','region');panel.setAttribute('aria-label',labels.title);
 panel.innerHTML='<h2 id="a11yTitle"></h2><div class="a11y-actions"><button type="button" data-action="normal"></button><button type="button" data-action="large"></button><button type="button" data-action="larger"></button><button type="button" data-action="contrast" aria-pressed="false"></button><button type="button" data-action="links" aria-pressed="false"></button><button type="button" data-action="font" aria-pressed="false"></button><button type="button" data-action="targets" aria-pressed="false"></button><button type="button" data-action="motion" aria-pressed="false"></button></div><div class="a11y-speech"><button type="button" data-speech="listen"></button><button type="button" data-speech="pause"></button><button type="button" data-speech="stop"></button></div><p class="a11y-status" role="status" aria-live="polite"></p><button type="button" class="a11y-reset" data-action="reset"></button><button type="button" class="a11y-close"></button>';
 panel.querySelector('h2').textContent=labels.title;
 Object.keys(labels).forEach(k=>{const b=panel.querySelector('[data-action="'+k+'"],[data-speech="'+k+'"]');if(b)b.textContent=labels[k]});
 panel.querySelector('.a11y-close').textContent=labels.close;
 document.body.insertBefore(panel,document.body.firstChild);document.body.insertBefore(launch,panel);document.body.insertBefore(skip,launch);
 const classes=['a11y-large','a11y-larger','a11y-contrast','a11y-links','a11y-font','a11y-targets','a11y-reduced-motion'];
 function state(){try{return JSON.parse(localStorage.getItem('apex-a11y')||'{}')}catch(e){return {}}}
 function apply(){
  classes.forEach(c=>document.documentElement.classList.remove(c));
  const s=state();
  if(s.size==='large')document.documentElement.classList.add('a11y-large');
  if(s.size==='larger')document.documentElement.classList.add('a11y-larger');
  ['contrast','links','font','targets','motion'].forEach(k=>{if(s[k])document.documentElement.classList.add('a11y-'+(k==='motion'?'reduced-motion':k))});
  panel.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',String(!!s[b.dataset.action])));
 }
 function save(p){try{localStorage.setItem('apex-a11y',JSON.stringify(p))}catch(e){}apply()}
 apply();
 launch.addEventListener('click',()=>{panel.hidden=!panel.hidden;launch.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.querySelector('button').focus()});
 function speechStatus(t){panel.querySelector('.a11y-status').textContent=t||''}
 function stopSpeech(){if('speechSynthesis'in window)window.speechSynthesis.cancel();const p=panel.querySelector('[data-speech="pause"]');if(p){p.textContent=labels.pause;p.setAttribute('aria-label',labels.pause)}speechStatus('')}
 function speak(){
  if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){speechStatus(labels.unsupported);return}
  stopSpeech();
  const source=document.querySelector('main')||document.body;
  const copy=source.cloneNode(true);
  copy.querySelectorAll('nav,button,script,style,form,.a11y-panel,.a11y-launch,.a11y-skip,[aria-hidden="true"]').forEach(n=>n.remove());
  const content=(copy.innerText||copy.textContent||'').replace(/\\s+/g,' ').trim();
  if(!content){speechStatus(spanish?'No hay texto disponible para leer.':'No page text is available to read.');return}
  const utterance=new SpeechSynthesisUtterance(content);
  utterance.lang=spanish?'es-CR':'en-US';
  const voices=window.speechSynthesis.getVoices();
  const prefix=spanish?'es':'en';
  const voice=voices.find(v=>v.lang.toLowerCase()===utterance.lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(prefix));
  if(voice)utterance.voice=voice;
  utterance.onstart=()=>speechStatus(spanish?'Leyendo la página':'Reading page');
  utterance.onend=()=>speechStatus(spanish?'Lectura finalizada':'Finished reading');
  utterance.onerror=()=>speechStatus(spanish?'No se pudo reproducir la lectura':'Could not play the reading');
  window.speechSynthesis.speak(utterance);
 }
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.speech){
   const a=b.dataset.speech;
   if(a==='listen'){panel.querySelector('[data-speech="pause"]').textContent=labels.pause;panel.querySelector('[data-speech="pause"]').setAttribute('aria-label',labels.pause);speak();}
   if(a==='pause'&&'speechSynthesis'in window){if(window.speechSynthesis.paused){window.speechSynthesis.resume();b.textContent=labels.pause;b.setAttribute('aria-label',labels.pause);speechStatus(spanish?'Lectura en curso':'Reading');}else{window.speechSynthesis.pause();b.textContent=labels.resume;b.setAttribute('aria-label',labels.resume);speechStatus(spanish?'Lectura pausada':'Reading paused');}}
   if(a==='stop')stopSpeech();
   return;
  }
  const a=b.dataset.action;if(!a)return;
  if(a==='reset'){stopSpeech();try{localStorage.removeItem('apex-a11y')}catch(e){}apply();return}
  const s=state();
  if(a==='normal')s.size='normal';
  if(a==='large')s.size='large';
  if(a==='larger')s.size='larger';
  if(['contrast','links','font','targets','motion'].includes(a))s[a]=!s[a];
  save(s);
 });
 panel.querySelector('.a11y-close').addEventListener('click',()=>{panel.hidden=true;launch.setAttribute('aria-expanded','false');launch.focus()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){panel.hidden=true;launch.setAttribute('aria-expanded','false');launch.focus()}});
 window.addEventListener('pagehide',stopSpeech);
})();