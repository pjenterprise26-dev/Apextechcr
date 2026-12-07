(function(){
 const spanish=(document.documentElement.lang||'').toLowerCase().startsWith('es');
 const labels=spanish
 ?{open:'Abrir opciones de accesibilidad',title:'Accesibilidad',normal:'Texto normal',large:'Aumentar texto',larger:'Texto más grande',contrast:'Alto contraste',links:'Resaltar enlaces',reset:'Restablecer',close:'Cerrar'}
 :{open:'Open accessibility options',title:'Accessibility',normal:'Normal text',large:'Larger text',larger:'Largest text',contrast:'High contrast',links:'Highlight links',reset:'Reset settings',close:'Close'};
 const style=document.createElement('link');style.rel='stylesheet';style.href='/accessibility.css';document.head.appendChild(style);
 const skip=document.createElement('a');skip.className='a11y-skip';skip.href='#main';skip.textContent=spanish?'Saltar al contenido':'Skip to content';document.body.prepend(skip);
 const main=document.querySelector('main');if(main&&!main.id)main.id='main';
 const launch=document.createElement('button');launch.type='button';launch.className='a11y-launch';launch.textContent='A';launch.setAttribute('aria-label',labels.open);launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls','a11yPanel');
 const panel=document.createElement('section');panel.className='a11y-panel';panel.id='a11yPanel';panel.hidden=true;panel.setAttribute('aria-labelledby','a11yTitle');
 panel.innerHTML='<h2 id="a11yTitle"></h2><div class="a11y-actions"><button type="button" data-action="normal"></button><button type="button" data-action="large"></button><button type="button" data-action="larger"></button><button type="button" data-action="contrast" aria-pressed="false"></button><button type="button" data-action="links" aria-pressed="false"></button><button type="button" data-action="reset"></button></div><button type="button" class="a11y-close"></button>';
 panel.querySelector('h2').textContent=labels.title;
 Object.keys(labels).forEach(k=>{const b=panel.querySelector('[data-action="'+k+'"]');if(b)b.textContent=labels[k]});
 panel.querySelector('.a11y-close').textContent=labels.close;
 document.body.append(launch,panel);
 const classes=['a11y-large','a11y-larger','a11y-contrast','a11y-links'];
 function state(){try{return JSON.parse(localStorage.getItem('apex-a11y')||'{}')}catch(e){return {}}}
 function apply(){
  classes.forEach(c=>document.documentElement.classList.remove(c));
  const s=state();
  if(s.size==='large')document.documentElement.classList.add('a11y-large');
  if(s.size==='larger')document.documentElement.classList.add('a11y-larger');
  if(s.contrast)document.documentElement.classList.add('a11y-contrast');
  if(s.links)document.documentElement.classList.add('a11y-links');
  const contrast=panel.querySelector('[data-action="contrast"]');
  const links=panel.querySelector('[data-action="links"]');
  if(contrast)contrast.setAttribute('aria-pressed',String(!!s.contrast));
  if(links)links.setAttribute('aria-pressed',String(!!s.links));
 }
 function save(p){try{localStorage.setItem('apex-a11y',JSON.stringify(p))}catch(e){}apply()}
 apply();
 launch.addEventListener('click',()=>{panel.hidden=!panel.hidden;launch.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.querySelector('button').focus()});
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const a=b.dataset.action;
  if(a==='reset'){try{localStorage.removeItem('apex-a11y')}catch(e){}apply();return}
  const s=state();
  if(a==='normal')s.size='normal';
  if(a==='large')s.size='large';
  if(a==='larger')s.size='larger';
  if(a==='contrast')s.contrast=!s.contrast;
  if(a==='links')s.links=!s.links;
  save(s);
 });
 panel.querySelector('.a11y-close').addEventListener('click',()=>{panel.hidden=true;launch.setAttribute('aria-expanded','false');launch.focus()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){panel.hidden=true;launch.setAttribute('aria-expanded','false');launch.focus()}});
})();