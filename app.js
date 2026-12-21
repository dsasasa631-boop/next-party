'use strict';
(() => {
  const config = window.INVITE_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const icon = name => window.InviteIcons.svg(name);
  const screens = [...document.querySelectorAll('.screen')];
  const chapters = ['ПЕРСОНАЛЬНОЕ ПРИГЛАШЕНИЕ','НЕМНОГО МАГИИ','ТВОЙ САУНДТРЕК','СОХРАНИ ДАТУ','ПРОГРАММА ВЕЧЕРА','УВИДИМСЯ?','ДО ВСТРЕЧИ'];
  const state = {first:'',last:'',choices:[],rsvp:'',requestId:'',sent:false};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, transitioning = false, magic = 0, unlocked = false, toastTimer;
  try { const draft = JSON.parse(localStorage.getItem('next-invite-2026') || 'null'); if(draft && typeof draft.first==='string' && typeof draft.last==='string') {state.first=draft.first.slice(0,40);state.last=draft.last.slice(0,60);state.rsvp=['Буду','Не буду'].includes(draft.rsvp)?draft.rsvp:'';state.requestId=typeof draft.requestId==='string'?draft.requestId:'';state.sent=draft.sent===true;}} catch {}
  $('#first').value=state.first; $('#last').value=state.last;
  document.querySelectorAll('[data-address]').forEach(el=>el.textContent=config.address || '—');
  function persist(){try{localStorage.setItem('next-invite-2026',JSON.stringify({first:state.first,last:state.last,rsvp:state.rsvp,requestId:state.requestId,sent:state.sent}));return true;}catch{return false;}}
  function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3300);}
  function go(id){
    const next=screens.findIndex(screen=>screen.id===id); if(next<0||next===active||transitioning)return;
    transitioning=true;const previous=screens[active];previous.classList.add('leaving');
    setTimeout(()=>{
      if(previous.id==='s-globe')snowGlobe.stop();
      previous.hidden=true;previous.classList.remove('active','leaving');active=next;
      const current=screens[active];current.hidden=false;current.classList.add('active');
      $('#chapter-label').textContent=chapters[active];$('#step-number').textContent=`${String(active+1).padStart(2,'0')} / 07`;$('#back').hidden=active===0;
      document.querySelectorAll('.step-dot').forEach((dot,i)=>{dot.classList.toggle('current',i===active);dot.classList.toggle('complete',i<active);if(i===active)dot.setAttribute('aria-current','step');else dot.removeAttribute('aria-current');});
      window.scrollTo(0,0);const title=current.querySelector('h1');title.setAttribute('tabindex','-1');title.focus({preventScroll:true});
      if(id==='s-globe')startSnow();transitioning=false;
    },reduced.matches?0:180);
  }
  $('#back').addEventListener('click',()=>{if(active>0)go(screens[active-1].id);});
  $('.brand').addEventListener('click',e=>{e.preventDefault();go('s-name');});
  $('#name-form').addEventListener('submit',e=>{
    e.preventDefault();const first=$('#first'),last=$('#last');
    for(const input of [first,last]){input.value=input.value.trim().replace(/\s+/g,' ');input.setCustomValidity(input.value?'':'Впиши, пожалуйста, '+(input===first?'имя':'фамилию'));if(!input.reportValidity())return;}
    if(state.first!==first.value||state.last!==last.value){state.rsvp='';state.requestId='';state.sent=false;}
    state.first=first.value;state.last=last.value;persist();go('s-globe');
  });
  [$('#first'),$('#last')].forEach(input=>input.addEventListener('input',()=>{input.setCustomValidity('');state.first=$('#first').value;state.last=$('#last').value;state.rsvp='';state.requestId='';state.sent=false;persist();}));
  document.querySelectorAll('.next').forEach(button=>button.addEventListener('click',()=>go(button.dataset.next)));
  document.querySelectorAll('.activity').forEach(button=>button.addEventListener('click',()=>{
    const selected=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(selected));button.querySelector('.activity-body>i').innerHTML=icon(selected?'check':'plus');
    state.choices=selected?[...state.choices,button.dataset.choice]:state.choices.filter(choice=>choice!==button.dataset.choice);
    $('#choices-label').textContent=state.choices.length?`Твой идеальный вечер: ${state.choices.length} из 4. Отличный выбор.`:'Можно выбрать всё. Мы проверяли.';
  }));
  const audio = new Audio('music.mp3?v=christmas-2026');audio.loop=true;audio.preload='none';audio.volume=.38;
  function updateMusic(){const playing=!audio.paused;$('#music-toggle').setAttribute('aria-pressed',String(playing));$('#music-toggle').setAttribute('aria-label',playing?'Приостановить музыку':'Включить музыку');$('#record').classList.toggle('playing',playing);$('#sound-label').textContent=playing?'ЗВУК ВКЛ.':'ЗВУК ВЫКЛ.';$('#record-badge').innerHTML=icon(playing?'pause':'play');$('#music-label').textContent=playing?'ИГРАЕТ · CARAMELLDANCING':'CARAMELLDANCING · CHRISTMAS VERSION';}
  async function playMusic(){try{await audio.play();updateMusic();}catch{updateMusic();}}
  async function toggleMusic(){if(audio.paused){await playMusic();if(audio.paused)toast('Нажми ещё раз, чтобы включить музыку.');}else{audio.pause();updateMusic();}}
  audio.addEventListener('pause',updateMusic);audio.addEventListener('play',updateMusic);audio.addEventListener('error',()=>{updateMusic();toast('Музыка пока недоступна. Приглашение работает дальше.');});
  $('#music-toggle').addEventListener('click',toggleMusic);$('#record-button').addEventListener('click',toggleMusic);
  const globe = $('#globe');
  const snowGlobe = new window.SnowGlobe2D(globe, $('#globe-snow'), reduced);
  let grab = false, lastX = 0, lastY = 0, suppressClick = false, lastTap = 0, lastKick = 0;
  function startSnow() { snowGlobe.start(); }
  function addMagic(amount, direction = 1, impulse = 1) {
    if (active !== 1 || unlocked) return;
    const now = performance.now();
    if (now - lastKick > 65 || impulse >= 1) { snowGlobe.shake(impulse, direction); lastKick = now; }
    magic = Math.min(100, magic + amount);
    $('#meter-fill').style.width = magic + '%';
    $('#shake-percent').textContent = Math.round(magic) + '%';
    $('.meter').setAttribute('aria-valuenow', String(Math.round(magic)));
    if (magic > 35) $('#shake-hint').textContent = 'Вот так! Ещё немного магии…';
    if (magic >= 100) {
      unlocked = true;
      $('#shake-hint').textContent = 'Чудо случилось. Вечер начинается!';
      snowGlobe.release(); playMusic();
      setTimeout(() => go('s-welcome'), 1100);
    }
  }
  globe.addEventListener('pointerdown', event => {
    if (event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0)) return;
    if (unlocked) { go('s-welcome'); return; }
    grab = true; suppressClick = false; lastX = event.clientX; lastY = event.clientY;
    try { globe.setPointerCapture(event.pointerId); } catch {}
  });
  globe.addEventListener('pointermove', event => {
    if (!grab || unlocked) return;
    const dx = event.clientX - lastX, dy = event.clientY - lastY;
    const distance = Math.abs(dx) + Math.abs(dy) * .2;
    if (distance > 2) {
      suppressClick = true;
      snowGlobe.drag(dx);
      addMagic(Math.min(distance, 80) * .115, Math.sign(dx) || 1, Math.min(.45, distance / 35));
    }
    lastX = event.clientX; lastY = event.clientY;
  });
  function release() { grab = false; snowGlobe.release(); }
  globe.addEventListener('pointerup', release);
  globe.addEventListener('pointercancel', release);
  globe.addEventListener('lostpointercapture', release);
  globe.addEventListener('click', () => {
    const now = performance.now();
    if (!suppressClick && now - lastTap > 170) { addMagic(17, Math.random() > .5 ? 1 : -1); lastTap = now; }
    suppressClick = false;
  });
  globe.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (event.repeat) return;
    if (unlocked) go('s-welcome'); else addMagic(17, magic % 34 < 17 ? 1 : -1);
  });
  $('#shake-button').addEventListener('click', () => {
    if (unlocked) go('s-welcome'); else addMagic(17, magic % 34 < 17 ? 1 : -1);
  });
  function randomId(){return globalThis.crypto?.randomUUID?.()||`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;}
  let saveInFlight=false;
  function setSaveStatus(message,type){$('#save-status').textContent=message;$('#save-status').dataset.state=type;}
  async function saveResponse(){
    if(saveInFlight)return;
    $('#retry-save').hidden=true;
    if(state.sent){setSaveStatus('Ответ записан. Спасибо!','success');return;}
    if(!config.sheetsEndpoint){const saved=persist();setSaveStatus(saved?'Ответ сохранён на этом устройстве.\nОтправка организатору будет доступна после подключения таблицы.':'Отправка пока не подключена. Сообщи свой ответ организатору.','pending');return;}
    let endpoint;try{endpoint=new URL(config.sheetsEndpoint);if(endpoint.protocol!=='https:'||endpoint.hostname!=='script.google.com'||!endpoint.pathname.endsWith('/exec'))throw new Error();}catch{setSaveStatus('Не удалось отправить ответ. Сообщи организатору.','error');$('#retry-save').hidden=false;return;}
    saveInFlight=true;setSaveStatus('Записываем твой ответ…','pending');
    // Only these three fields reach the spreadsheet. requestId is transport metadata.
    const payload={firstName:state.first,lastName:state.last,attendance:state.rsvp,requestId:state.requestId};
    try{
      await new Promise((resolve,reject)=>{
        const iframe=document.createElement('iframe');iframe.name='next_rsvp_'+state.requestId.replace(/[^a-zA-Z0-9]/g,'');iframe.hidden=true;iframe.title='Отправка ответа';
        const form=document.createElement('form');form.method='POST';form.action=endpoint.href;form.target=iframe.name;form.hidden=true;
        const input=document.createElement('input');input.type='hidden';input.name='payload';input.value=JSON.stringify(payload);form.appendChild(input);
        const timeout=setTimeout(()=>{cleanup();reject(new Error('timeout'));},22000);
        function cleanup(){clearTimeout(timeout);window.removeEventListener('message',onMessage);form.remove();iframe.remove();}
        function onMessage(event){const origin=event.origin;const googleOrigin=origin==='https://script.google.com'||/^https:\/\/[a-zA-Z0-9-]+\.googleusercontent\.com$/.test(origin);if(!googleOrigin||!event.data||event.data.type!=='next-rsvp-result'||event.data.requestId!==payload.requestId)return;const ok=event.data.ok===true;cleanup();ok?resolve():reject(new Error('server'));}
        window.addEventListener('message',onMessage);document.body.append(iframe,form);form.submit();
      });
      if(state.requestId===payload.requestId){state.sent=true;persist();setSaveStatus('Ответ записан. Спасибо!','success');}
    }catch{setSaveStatus('Не удалось подтвердить запись.\nПопробуй отправить ещё раз — повтор не создаст дубль.','error');$('#retry-save').hidden=false;}
    finally{saveInFlight=false;if(state.rsvp&&state.requestId!==payload.requestId)saveResponse();}
  }
  document.querySelectorAll('[data-rsvp]').forEach(button=>button.addEventListener('click',()=>{
    if(!state.first||!state.last){go('s-name');return;}
    if(state.rsvp!==button.dataset.rsvp||!state.requestId){state.requestId=randomId();state.sent=false;}state.rsvp=button.dataset.rsvp;persist();
    const yes=state.rsvp==='Буду';$('#ticket-name').textContent=`${state.first} ${state.last}`;$('#done-eyebrow').textContent=yes?'ДО ВСТРЕЧИ НА ТАНЦПОЛЕ':'СПАСИБО, ЧТО ПРЕДУПРЕДИЛИ';
    $('#done-title').innerHTML=yes?'УРА<span>!</span>':'Эх<span>…</span>';
    $('#done-headline').innerHTML=yes?'После такого корпоратива<br>нужно еще месяц отходить! <span class="celebration-icons">'+icon('cheers')+icon('confetti')+'</span>':'Будем скучать.<br>Но всё понимаем. <span class="celebration-icons">'+icon('heart')+'</span>';
    $('#done-copy').innerHTML=yes?'Рады, что вы можете не только работать,<br>но и отдыхать! Ждем вас 28 декабря 2026г.<br>в 19:00. Будет продуктивно)':'Очень жаль, что в этот раз не получится.<br>Если планы изменятся — возвращайся.<br>Своим мы всегда рады.';
    $('#calendar').hidden=!yes;$('.final-ticket').hidden=!yes;go('s-done');saveResponse();if(yes)setTimeout(celebrate,250);
  }));
  $('#retry-save').addEventListener('click',saveResponse);$('#edit-answer').addEventListener('click',()=>go('s-rsvp'));
  $('#calendar').addEventListener('click',()=>{
    const escape=text=>String(text).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
    const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NEXT//Corporate 2026//RU','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:next-corporate-2026@next.kz','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART:'+(config.eventStartUtc||'20261228T140000Z'),'SUMMARY:Новогодний корпоратив NEXT','DESCRIPTION:'+escape('Вечер для своих. Начало в 19:00 по времени Алматы. Место встречи уточнит организатор.'),'LOCATION:'+escape(config.address==='—'?'Место уточняется':config.address||'Место уточняется'),'END:VEVENT','END:VCALENDAR',''].join('\r\n');
    const blob=new Blob([content],{type:'text/calendar;charset=utf-8'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='NEXT-28-12-2026.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
  });
  let confettiFrame;
  function celebrate(){if(reduced.matches)return;const canvas=$('#confetti'),c=canvas.getContext('2d');if(!c)return;cancelAnimationFrame(confettiFrame);const dpr=Math.min(devicePixelRatio||1,2);const width=innerWidth,height=innerHeight;canvas.width=width*dpr;canvas.height=height*dpr;c.setTransform(dpr,0,0,dpr,0,0);const particles=Array.from({length:90},()=>({x:width/2,y:height*.35,vx:(Math.random()-.5)*13,vy:-3-Math.random()*9,angle:Math.random()*6,speed:(Math.random()-.5)*.2,size:3+Math.random()*5,color:['#d33342','#ffc94f','#167750','#6db5d3'][Math.floor(Math.random()*4)]}));const start=performance.now();let previous=start;
    function frame(now){const dt=Math.min((now-previous)/16.67,2);previous=now;c.clearRect(0,0,width,height);for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.15*dt;p.vx*=.995;p.angle+=p.speed*dt;c.save();c.globalAlpha=Math.max(0,1-(now-start)/3200);c.translate(p.x,p.y);c.rotate(p.angle);c.fillStyle=p.color;c.fillRect(-p.size/2,-p.size/2,p.size,p.size*.5);c.restore();}if(now-start<3200)confettiFrame=requestAnimationFrame(frame);else c.clearRect(0,0,width,height);}
    confettiFrame=requestAnimationFrame(frame);
  }
})();
