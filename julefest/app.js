const holidayScene="<svg class=\"holiday-scene\" viewBox=\"0 0 280 125\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><ellipse cx=\"140\" cy=\"114\" rx=\"130\" ry=\"5\" fill=\"#f3d195\" opacity=\".12\"/><path d=\"M67 25L35 69H48L27 96H107L86 69H99Z\" fill=\"#396b53\"/><path d=\"M67 25V99\" stroke=\"#9cc18e\" opacity=\".35\"/><path d=\"M146 9L109 58H124L98 88H112L94 109H198L180 88H194L168 58H183Z\" fill=\"#497a55\"/><path d=\"M146 9V111\" stroke=\"#c5d39b\" opacity=\".3\"/><path d=\"M217 36L193 70H203L183 100H251L232 70H242Z\" fill=\"#2d5946\"/><path d=\"M146 0L149 7L157 8L151 13L153 21L146 17L139 21L141 13L135 8L143 7Z\" fill=\"#f8cf7e\"/><path d=\"M115 64Q145 82 178 64M111 91Q145 108 184 91M48 73Q68 85 88 73\" fill=\"none\" stroke=\"#e6bf74\" stroke-width=\"1.5\"/><g fill=\"#e9b964\"><circle cx=\"127\" cy=\"61\" r=\"3\"/><circle cx=\"163\" cy=\"89\" r=\"3\"/><circle cx=\"60\" cy=\"63\" r=\"2.5\"/></g><g fill=\"#df6d72\"><circle cx=\"151\" cy=\"49\" r=\"3.5\"/><circle cx=\"124\" cy=\"87\" r=\"3.5\"/><circle cx=\"165\" cy=\"72\" r=\"3.5\"/><circle cx=\"76\" cy=\"88\" r=\"3\"/></g><rect x=\"33\" y=\"98\" width=\"24\" height=\"19\" rx=\"2\" fill=\"#c76a68\"/><path d=\"M45 98V117M33 103H57\" stroke=\"#f4d294\" stroke-width=\"3\"/><rect x=\"192\" y=\"96\" width=\"32\" height=\"22\" rx=\"2\" fill=\"#d4a957\"/><path d=\"M208 96V118M192 103H224\" stroke=\"#f9e5b6\" stroke-width=\"3\"/><path d=\"M208 97C192 91 198 82 208 95C218 82 224 91 208 97\" fill=\"none\" stroke=\"#f9e5b6\" stroke-width=\"2\"/><g fill=\"#f9ddb0\"><path d=\"M18 38V48M13 43H23M252 14V24M247 19H257M99 12V20M95 16H103\" stroke=\"#f9ddb0\"/><circle cx=\"266\" cy=\"72\" r=\"1.6\"/><circle cx=\"24\" cy=\"87\" r=\"1.6\"/></g></svg>";
const app=document.querySelector('#app');
const apiBase=globalThis.JULEQUIZ_CONFIG?.apiBase||'';
let pageBase=globalThis.JULEQUIZ_CONFIG?.publicBase||location.origin;
const pagePath=new URL(pageBase).pathname.replace(/\/$/,'');
const hostMode=new URLSearchParams(location.search).has('host');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stored=key=>{try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}};
let creds=stored('julequiz-host'),player=null,eventCode='',state=null,signature='',busy=false,polling=false,sequence=0,celebrated=false,hostAllowed=false,noticeTimer;
function notice(text,persistent=false){
 clearTimeout(noticeTimer);document.querySelector('#notice').textContent=text;
 if(text&&!persistent)noticeTimer=setTimeout(()=>document.querySelector('#notice').textContent='',6000);
}
async function api(path,body){
 const response=await fetch(apiBase+'/api/'+path,{credentials:'omit',cache:'no-store',method:body?'POST':'GET',
 headers:{'Content-Type':'application/json',...(hostMode&&creds?{'X-Host-Token':creds.host}:{}),...(player?{'X-Player-Token':player.id}:{})},
 ...(body?{body:JSON.stringify(body)}:{})});
 const value=await response.json();if(!response.ok)throw Error(value.error);return value;
}
function entrance(){
 app.innerHTML=`<section class="hero"><div><p class="eyebrow">JULEBORD · QUIZ · GOD STEMNING</p>${holidayScene}<h1>Hvem kan mest<br><em>rundt julebordet?</em></h1><p class="muted">Én julefest. Ti spørsmål. Finn frem konkurranseinstinktet og bli med!</p><div class="divider"></div><p class="footnote">Spill individuelt · 1 poeng per riktig svar<br>Verten styrer når vi starter og går videre.</p></div><div class="card light"><p class="eyebrow">VELKOMMEN TIL JULEFESTEN</p><h2>${hostMode?'Kveldens quizvert':'Hva heter du?'}</h2>${hostMode?`<p class="muted">Logg inn for å styre julequizen fra denne enheten.</p><form id="host-login"><div><label for="host-login-password">Vertspassord</label><input id="host-login-password" name="password" type="password" maxlength="128" autocomplete="current-password" required></div><button type="submit">Logg inn som vert</button></form><p class="password-hint">Første gang? Velg «Sett vertspassord» på vertsskjermen som allerede er åpen.</p>`:`<p class="muted">Skriv navnet ditt, trykk Start og finn frem noe godt i glasset.</p><form id="join"><div><label for="name">Navnet ditt</label><input id="name" name="name" maxlength="30" autocomplete="nickname" required placeholder="Fornavn og eventuelt etternavn"></div><button type="submit" ${eventCode?'':'disabled'}>Start</button></form>`}</div></section>${hostMode?'<p class="footnote">Vertsskjermen starter quizen for alle deltakerne samtidig.</p>':''}`;
}
const passwordDialog=hostMode?document.createElement('dialog'):null;
if(passwordDialog){
 passwordDialog.className='host-dialog card light';
 passwordDialog.setAttribute('aria-labelledby','host-password-title');
 passwordDialog.innerHTML=`<h2 id="host-password-title">Velg vertspassord</h2><p class="muted">Bruk passordet på vertsskjermen fra andre PC-er og nettlesere. Det åpner den samme julequizen.</p><form id="host-password"><div><label for="new-host-password">Nytt vertspassord</label><input id="new-host-password" name="password" type="password" minlength="10" maxlength="128" autocomplete="new-password" required><p class="password-hint">Minst 10 tegn. Del det bare med dem som skal styre quizen.</p></div><div><label for="confirm-host-password">Gjenta vertspassordet</label><input id="confirm-host-password" name="confirmation" type="password" minlength="10" maxlength="128" autocomplete="new-password" required></div><p id="password-error" role="alert"></p><button type="submit">Lagre vertspassord</button><button class="dialog-cancel" type="button" data-close-password>Avbryt</button></form>`;
 document.body.append(passwordDialog);
 passwordDialog.addEventListener('close',()=>{passwordDialog.querySelector('form').reset();passwordDialog.querySelector('#password-error').textContent='';});
}
function openHostPassword(){if(hostAllowed&&passwordDialog)passwordDialog.showModal();}
document.addEventListener('submit',async event=>{
 if(!['host-login','host-password'].includes(event.target.id))return;
 event.preventDefault();if(busy)return;
 const form=event.target,button=form.querySelector('button[type="submit"]'),values=new FormData(form);
 busy=true;sequence++;button.disabled=true;
 try{
  if(form.id==='host-login'){
   const result=await api('login',{password:values.get('password')});
   form.reset();creds=result;localStorage.setItem('julequiz-host',JSON.stringify(creds));notice('');await connect();
  }else{
   await api('host-password',{password:values.get('password'),confirmation:values.get('confirmation')});
   passwordDialog.close();notice('Vertspassordet er lagret. Du kan nå logge inn på vertsskjermen fra en annen enhet.');
  }
 }catch(error){if(form.id==='host-password')document.querySelector('#password-error').textContent=error.message;else notice(error.message,true);}
 finally{busy=false;if(button.isConnected)button.disabled=false;}
});
async function refresh(force=false){
 if(!eventCode||(hostMode&&!hostAllowed)||(!hostMode&&!player))return;
 const ticket=++sequence;
 try{
  const next=await api(hostMode?'host':'state');
  if(ticket!==sequence)return;
  const nextSignature=JSON.stringify(next);const previousIndex=state?.index,previousPhase=state?.phase;
  state=next;
  if(force||nextSignature!==signature){signature=nextSignature;render();if(previousIndex!==next.index||previousPhase!==next.phase)window.scrollTo({top:0,behavior:'instant'});}
  if(document.querySelector('#notice').textContent.startsWith('Mistet kontakten'))notice('');
 }catch(error){if(ticket===sequence)notice('Mistet kontakten: '+error.message+' Prøver igjen automatisk.',true);}
}
function render(){
 const s=state,me=s.me;
 if(!hostMode&&!me){player=null;entrance();notice('Skriv navnet ditt for å bli med.');return;}
 const top=`<div class="topline"><span class="eyebrow">${hostMode?'VERTSSKJERM · DU STYRER QUIZEN':esc(me.name)}</span><span class="pill">${s.phase==='lobby'?'Julefesten':s.phase==='results'?'Kveldens resultater':'Spørsmål '+(s.index+1)+' av '+s.total}</span>${hostMode?'<button type="button" class="secondary host-access" data-host-access>Sett vertspassord</button>':''}</div>`;
 if(s.phase==='lobby'){
  app.innerHTML=top+(hostMode?`<section class="lobby"><div class="card light qr"><h2>Skann og bli med</h2><img alt="QR-kode til julequizen" src="${esc(apiBase)}/qr?base=${encodeURIComponent(pageBase)}"><p class="joinurl">${esc(pageBase)}/</p><p class="muted">Gjestene skriver navnet sitt og trykker Start. Alle venter til du starter quizen.</p><a class="button" target="_blank" rel="noopener" href="${esc(pageBase)}/">Åpne deltakerskjermen</a></div><div class="card"><span class="count">${s.players.length}</span><h2>${s.players.length===1?'gjest er klar':'gjester er klare'}</h2><p class="muted">Når alle har funnet frem, starter du første spørsmål for hele julebordet.</p><div class="players">${s.players.map(p=>`<span class="player">${esc(p.name)}</span>`).join('')||'<p class="muted">Venter på den første gjesten …</p>'}</div><button type="button" data-action="start" ${s.players.length?'':'disabled'}>Start quizen for alle</button><p class="footnote">Deltakernes skjermer går automatisk til første spørsmål.</p></div></section>`:`<section class="center toast-wait"><div class="toast-glasses" aria-hidden="true">🥂</div><p class="eyebrow">DU ER MED, ${esc(me.name)}!</p><h1>Skål med naboen<br><em>mens vi venter<br>på å starte</em></h1><p class="muted">Du trenger ikke gjøre noe mer. Første spørsmål dukker opp automatisk når verten starter.</p><div class="waiting">Vi starter snart</div></section>`);
  return;
 }
 if(s.phase==='finale'){
  app.innerHTML=top+`<section class="center"><div class="ornament">✦</div><p class="eyebrow">SISTE SPØRSMÅL ER FERDIG</p><h1>Hvem visste mest!</h1><p class="muted">Nå er det bare én ting igjen. Hvem tar med seg heder og ære?</p>${hostMode?'<button type="button" data-action="results">Vis resultatlisten</button>':'<div class="waiting">Verten avslører resultatene snart</div>'}</section>`;return;
 }
 if(s.phase==='results'){
  app.innerHTML=top+`<section class="center"><p class="eyebrow">TAKK FOR KAMPEN</p><h1>Kveldens<br>quizmestere!</h1><p class="muted">Ett poeng per riktig svar. Lik poengsum gir delt plass.</p><div class="scores">${s.results.map(p=>`<div class="score ${p.rank===1?'winner':''}"><span class="rank">${p.rank===1?'♛':p.rank+'.'}</span><strong>${esc(p.name)}</strong><span>${p.score} / ${s.total} poeng</span></div>`).join('')}</div><p class="muted">God jul, og takk for at du ble med!</p></section>`;
  if(!celebrated){celebrated=true;fireworks();}return;
 }
 const q=s.question,reveal=s.phase==='reveal',answered=me?.answer!==undefined;
 app.innerHTML=top+(hostMode&&!reveal?`<aside class="role-help"><strong>Her styrer du quizen.</strong> Deltakerne svarer på mobilen.</aside>`:'')+`<section class="question"><p class="eyebrow">${reveal?'SLIK SVARTE JULEBORDET':'ET LITE SPØRSMÅL TIL BORDET'}</p><h2>${esc(q.text)}</h2><div class="options">${q.options.map((o,i)=>`<${hostMode||reveal?'div':'button'} class="option ${reveal&&q.correct===i?'correct':''} ${me?.answer===i?'selected':''}" ${hostMode||reveal?'':`type="button" data-answer="${i}" ${answered?'disabled':''}`}>${reveal?`<span class="bar" style="width:${s.answered?s.counts[i]/s.answered*100:0}%"></span>`:''}<span class="letter">${'ABCD'[i]}</span><span>${esc(o)}${reveal&&q.correct===i?' ✓':''}</span>${reveal?`<strong class="answer-count">${s.counts[i]} svar</strong>`:''}</${hostMode||reveal?'div':'button'}>`).join('')}</div>${reveal?`<p class="muted">Riktig svar: <strong>${esc(q.options[q.correct])}</strong>${me?'<br>'+(!answered?'Du svarte ikke på dette spørsmålet.':me.answer===q.correct?'Du fikk 1 poeng!':'Ingen poeng denne gangen.'):''}</p>`:`<p class="muted">${hostMode?s.answered+' av '+s.players.length+' har svart':answered?'Svaret ditt er registrert. Vent på resten av bordet.':'Velg ett alternativ. Svaret låses når du trykker.'}</p>`}${hostMode?`<button type="button" data-action="${reveal?'next':'reveal'}">${reveal?(s.index===s.total-1?'Til den store avsløringen':'Neste spørsmål'):'Vis svarfordelingen'}</button>${!reveal&&s.answered<s.players.length?'<p class="footnote">Du kan avslutte spørsmålet selv om noen ikke har svart.</p>':''}`:'<div class="waiting">Vi følger verten videre automatisk</div>'}</section>`;
}
document.addEventListener('submit',async event=>{
 if(event.target.id!=='join')return;event.preventDefault();if(busy)return;
 busy=true;sequence++;const button=event.target.querySelector('button');button.disabled=true;
 try{
  const result=await api('join',{name:new FormData(event.target).get('name')});
  player=result;localStorage.setItem('julequiz-player-'+eventCode,JSON.stringify(player));
  history.replaceState(null,'',pagePath+'/');notice('');await refresh(true);
 }catch(error){notice(error.message);}finally{busy=false;if(button.isConnected)button.disabled=false;}
});
document.addEventListener('click',async event=>{
 const button=event.target.closest('button');if(!button||button.type==='submit'||button.disabled||busy)return;
 if(button.hasAttribute('data-host-access')){openHostPassword();return;}
 if(button.hasAttribute('data-close-password')){passwordDialog?.close();return;}
 if(button.hasAttribute('data-retry')){await connect();return;}
 busy=true;sequence++;button.disabled=true;
 try{
  if(button.dataset.action){
   if(button.dataset.action==='reveal'&&state.answered<state.players.length&&!confirm(`${state.players.length-state.answered} har ikke svart ennå. Avslutte spørsmålet likevel?`))return;
   await api('action',{action:button.dataset.action,phase:state.phase,index:state.index});
  }else if(button.dataset.answer!==undefined)await api('answer',{index:state.index,option:Number(button.dataset.answer)});
  notice('');await refresh(true);
 }catch(error){notice(error.message);}finally{busy=false;if(button.isConnected)button.disabled=false;}
});
async function connect(){
 try{
  const info=await api('info');eventCode=info.event;
  if(!info.hosted&&location.hostname==='localhost'&&info.urls?.length)pageBase=info.urls[0];
  if(hostMode&&info.localHost){creds=info.localHost;localStorage.setItem('julequiz-host',JSON.stringify(creds));}
  if(!eventCode)throw Error('Julequizen klargjøres. Prøv igjen om litt.');
  player=stored('julequiz-player-'+eventCode);
  history.replaceState(null,'',pagePath+(hostMode?'/?host':'/'));
  if(hostMode){state=await api('host');hostAllowed=true;signature=JSON.stringify(state);render();}
  else if(player)await refresh(true);
  else entrance();
 }catch(error){hostAllowed=false;entrance();notice(error.message,true);}
}
entrance();
connect();
setInterval(async()=>{if(busy||polling)return;polling=true;try{await refresh();}finally{polling=false;}},900);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy)refresh();});

function fireworks(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const canvas=document.querySelector('#fireworks'),ctx=canvas.getContext('2d');canvas.width=innerWidth;canvas.height=innerHeight;let particles=[],start=performance.now(),lastBurst=0;function frame(now){ctx.clearRect(0,0,canvas.width,canvas.height);if(now-start<3500&&now-lastBurst>400){lastBurst=now;const x=canvas.width*(.15+Math.random()*.7),y=canvas.height*(.1+Math.random()*.45),color=['#f5ce80','#ffc1cf','#a6e0c0','#b3d8ff'][Math.floor(Math.random()*4)];for(let i=0;i<65;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*5;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,color});}}particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.life-=.014;ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;if(now-start<6000)requestAnimationFrame(frame);else ctx.clearRect(0,0,canvas.width,canvas.height);}requestAnimationFrame(frame);}
