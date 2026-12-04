const holidayScene="<svg class=\"holiday-scene\" viewBox=\"0 0 280 125\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><ellipse cx=\"140\" cy=\"114\" rx=\"130\" ry=\"5\" fill=\"#f3d195\" opacity=\".12\"/><path d=\"M67 25L35 69H48L27 96H107L86 69H99Z\" fill=\"#396b53\"/><path d=\"M67 25V99\" stroke=\"#9cc18e\" opacity=\".35\"/><path d=\"M146 9L109 58H124L98 88H112L94 109H198L180 88H194L168 58H183Z\" fill=\"#497a55\"/><path d=\"M146 9V111\" stroke=\"#c5d39b\" opacity=\".3\"/><path d=\"M217 36L193 70H203L183 100H251L232 70H242Z\" fill=\"#2d5946\"/><path d=\"M146 0L149 7L157 8L151 13L153 21L146 17L139 21L141 13L135 8L143 7Z\" fill=\"#f8cf7e\"/><path d=\"M115 64Q145 82 178 64M111 91Q145 108 184 91M48 73Q68 85 88 73\" fill=\"none\" stroke=\"#e6bf74\" stroke-width=\"1.5\"/><g fill=\"#e9b964\"><circle cx=\"127\" cy=\"61\" r=\"3\"/><circle cx=\"163\" cy=\"89\" r=\"3\"/><circle cx=\"60\" cy=\"63\" r=\"2.5\"/></g><g fill=\"#df6d72\"><circle cx=\"151\" cy=\"49\" r=\"3.5\"/><circle cx=\"124\" cy=\"87\" r=\"3.5\"/><circle cx=\"165\" cy=\"72\" r=\"3.5\"/><circle cx=\"76\" cy=\"88\" r=\"3\"/></g><rect x=\"33\" y=\"98\" width=\"24\" height=\"19\" rx=\"2\" fill=\"#c76a68\"/><path d=\"M45 98V117M33 103H57\" stroke=\"#f4d294\" stroke-width=\"3\"/><rect x=\"192\" y=\"96\" width=\"32\" height=\"22\" rx=\"2\" fill=\"#d4a957\"/><path d=\"M208 96V118M192 103H224\" stroke=\"#f9e5b6\" stroke-width=\"3\"/><path d=\"M208 97C192 91 198 82 208 95C218 82 224 91 208 97\" fill=\"none\" stroke=\"#f9e5b6\" stroke-width=\"2\"/><g fill=\"#f9ddb0\"><path d=\"M18 38V48M13 43H23M252 14V24M247 19H257M99 12V20M95 16H103\" stroke=\"#f9ddb0\"/><circle cx=\"266\" cy=\"72\" r=\"1.6\"/><circle cx=\"24\" cy=\"87\" r=\"1.6\"/></g></svg>";
const app=document.querySelector('#app');
const apiBase=globalThis.JULEQUIZ_CONFIG?.apiBase||'';
let pageBase=globalThis.JULEQUIZ_CONFIG?.publicBase||location.origin;
const pagePath=new URL(pageBase).pathname.replace(/\/$/,'');
const params=new URLSearchParams(location.search);
const hostMode=params.has('host'),cohostMode=!hostMode&&params.has('cohost');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stored=key=>{try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}};
let creds=null,player=null,eventCode='',eventRound='initial',state=null,signature='',busy=false,polling=false,sequence=0,celebrated=false,hostAllowed=false,noticeTimer;
const rolePath=()=>pagePath+(hostMode?'/?host':cohostMode?'/?cohost':'/');
function notice(text,persistent=false){
 clearTimeout(noticeTimer);document.querySelector('#notice').textContent=text;
 if(text&&!persistent)noticeTimer=setTimeout(()=>document.querySelector('#notice').textContent='',6000);
}
async function api(path,body){
 const response=await fetch(apiBase+'/api/'+path,{credentials:'omit',cache:'no-store',method:body?'POST':'GET',
 headers:{'Content-Type':'application/json',...(hostMode&&creds?{'X-Host-Token':creds.host}:{}),...(!hostMode&&!cohostMode&&player?{'X-Player-Token':player.id}:{})},
 ...(body?{body:JSON.stringify({round:eventRound,...body})}:{})});
 const value=await response.json();if(!response.ok)throw Object.assign(Error(value.error),{status:response.status});return value;
}
function entrance(){
 const display=hostMode||cohostMode;
 app.innerHTML=`<section class="hero"><div><p class="eyebrow">JULEBORD · QUIZ · GOD STEMNING</p>${holidayScene}<h1>Hvem kan mest<br><em>rundt julebordet?</em></h1><p class="muted">Én julefest. Ti spørsmål. Finn frem konkurranseinstinktet og bli med!</p><div class="divider"></div><p class="footnote">Spill individuelt · 1 poeng per riktig svar<br>Verten styrer når vi starter og går videre.</p></div><div class="card light"><p class="eyebrow">VELKOMMEN TIL JULEFESTEN</p><h2>${display?(hostMode?'Kveldens quizvert':'Julefestens fellesskjerm'):'Hva heter du?'}</h2>${display?`<p class="muted">Kobler til julefesten …</p><button type="button" data-retry>Koble til igjen</button>`:`<p class="muted">Skriv navnet ditt, trykk Start og finn frem noe godt i glasset.</p><form id="join"><div><label for="name">Navnet ditt</label><input id="name" name="name" maxlength="30" autocomplete="nickname" required placeholder="Fornavn og eventuelt etternavn"></div><button type="submit" ${eventCode?'':'disabled'}>Start</button></form>`}</div></section>`;
}
function scores(items,max,title){
 return `<section class="leaderboard"><h2>${esc(title)}</h2><div class="scores">${items.map(p=>`<div class="score ${p.rank===1?'winner':''}"><span class="rank">${p.rank===1?'♛':p.rank+'.'}</span><strong>${esc(p.name)}</strong><span>${p.score} / ${max} poeng</span></div>`).join('')}</div></section>`;
}
async function refresh(force=false){
 if(!eventCode||(hostMode&&!hostAllowed)||(!hostMode&&!cohostMode&&!player))return;
 const ticket=++sequence;
 try{
  const next=await api(hostMode?'host':cohostMode?'cohost':'state');if(ticket!==sequence)return;
  const oldRound=eventRound,previousIndex=state?.index,previousPhase=state?.phase;
  eventRound=next.round;
  if(oldRound!==eventRound){
   celebrated=false;stopFireworks();
   if(!hostMode&&!cohostMode){localStorage.removeItem('julequiz-player-'+eventCode);player=null;}
  }
  const nextSignature=JSON.stringify(next);state=next;
  if(force||nextSignature!==signature){signature=nextSignature;render();if(previousIndex!==next.index||previousPhase!==next.phase||oldRound!==eventRound)window.scrollTo({top:0,behavior:'instant'});}
  if(document.querySelector('#notice').textContent.startsWith('Mistet kontakten'))notice('');
 }catch(error){if(ticket===sequence)notice('Mistet kontakten: '+error.message+' Prøver igjen automatisk.',true);}
}
function render(){
 const s=state,me=s.me;
 if(!hostMode&&!cohostMode&&!me){
  localStorage.removeItem('julequiz-player-'+eventCode);player=null;entrance();notice('Quizen er nullstilt. Skriv navnet ditt for å bli med igjen.');return;
 }
 const top=`<div class="topline"><span class="eyebrow">${hostMode?'VERTSSKJERM · DU STYRER QUIZEN':cohostMode?'CO-HOST · FELLESSKJERM':esc(me.name)}</span><span class="pill">${s.phase==='lobby'?'Julefesten':s.phase==='results'?'Kveldens resultater':'Spørsmål '+(s.index+1)+' av '+s.total}</span>${hostMode?'<button type="button" class="secondary reset-quiz" data-reset>Nullstill quiz</button>':''}</div>`;
 if(s.phase==='lobby'){
  if(hostMode)app.innerHTML=top+`<section class="lobby"><div class="card light qr"><h2>Skann og bli med</h2><img alt="QR-kode til julequizen" src="${esc(apiBase)}/qr?base=${encodeURIComponent(pageBase)}"><p class="joinurl">${esc(pageBase)}/</p><p class="muted">Gjestene skriver navnet sitt og trykker Start. Alle venter til du starter quizen.</p><a class="button" target="_blank" rel="noopener" href="${esc(pageBase)}/">Åpne deltakerskjermen</a></div><div class="card"><span class="count">${s.players.length}</span><h2>${s.players.length===1?'gjest er klar':'gjester er klare'}</h2><p class="muted">Start første spørsmål når alle er klare.</p><div class="players">${s.players.map(p=>`<span class="player">${esc(p.name)}</span>`).join('')||'<p class="muted">Venter på den første gjesten …</p>'}</div><button type="button" data-action="start" ${s.players.length?'':'disabled'}>Start quizen for alle</button></div></section>`;
  else if(cohostMode)app.innerHTML=top+`<section class="center cohost-lobby"><p class="eyebrow">VELKOMMEN TIL JULEQUIZ</p><h1>Skann og bli med!</h1><img class="cohost-qr" alt="QR-kode til julequizen" src="${esc(apiBase)}/qr?base=${encodeURIComponent(pageBase)}"><p class="joinurl">${esc(pageBase)}/</p><p class="muted">Skriv navnet ditt og trykk Start på mobilen.</p><div class="waiting">${s.players.length} ${s.players.length===1?'deltaker er klar':'deltakere er klare'}. Verten starter snart.</div></section>`;
  else app.innerHTML=top+`<section class="center toast-wait"><div class="toast-glasses" aria-hidden="true">🥂</div><p class="eyebrow">DU ER MED, ${esc(me.name)}!</p><h1>Skål med naboen<br><em>mens vi venter<br>på å starte</em></h1><p class="muted">Første spørsmål dukker opp automatisk når verten starter.</p><div class="waiting">Vi starter snart</div></section>`;
  return;
 }
 if(s.phase==='finale'){
  app.innerHTML=top+`<section class="center"><h1>Hvem visste mest!</h1>${hostMode?'<button type="button" data-action="results">Vis finalen</button>':'<div class="waiting">Verten avslører finalen snart</div>'}</section>`;return;
 }
 if(s.phase==='results'){
  if(hostMode)app.innerHTML=top+`<section class="center"><p class="eyebrow">ALLE SPØRSMÅL ER FERDIGE</p><h1>Quizen er ferdig!</h1><p class="muted">Co-host-skjermen viser dem som svarte riktig på alt.</p></section>`;
  else if(cohostMode){
   const perfect=s.perfect||[];
   app.innerHTML=top+`<section class="center perfect-finale"><p class="eyebrow">JULEBORDETS QUIZMESTERE</p><h1>${perfect.length?'Alt riktig!':'Takk for kampen!'}</h1><p class="muted">${perfect.length?'Disse svarte riktig på alle '+s.total+' spørsmålene:':'Ingen svarte riktig på alle spørsmålene denne gangen.'}</p><div class="scores">${perfect.map(p=>`<div class="score winner"><span class="rank">♛</span><strong>${esc(p.name)}</strong><span>${s.total} / ${s.total} poeng</span></div>`).join('')}</div><p class="muted">God jul, og takk for at dere ble med!</p></section>`;
  }else app.innerHTML=top+`<section class="center"><p class="eyebrow">TAKK FOR KAMPEN</p><h1>Kveldens<br>quizmestere!</h1>${scores(s.results,s.total,'Resultatlisten')}<p class="muted">God jul!</p></section>`;
  if(!hostMode&&!celebrated){celebrated=true;fireworks();}return;
 }
 const q=s.question,reveal=s.phase==='reveal',answered=me?.answer!==undefined;
 if(hostMode){
  const all=s.players.length>0&&s.answered===s.players.length;
  app.innerHTML=top+`<section class="question host-control"><p class="eyebrow">DU STYRER JULEQUIZEN</p><h2>${esc(q.text)}</h2><p class="response-count ${all?'complete':''}" role="status" aria-live="polite" aria-atomic="true"><strong>${s.answered} av ${s.players.length}</strong><span> har svart</span></p><p class="muted">${reveal?'Co-host viser fasit og ledertavle.':all?'Alle har svart.':'Venter på svar fra deltakerne.'}</p><button type="button" data-action="${reveal?'next':'reveal'}">${reveal?(s.index===s.total-1?'Vis finalen':'Neste spørsmål'):'Gå videre'}</button>${!reveal&&!all?'<p class="footnote">Gå videre avslutter spørsmålet selv om noen ikke har svart.</p>':''}</section>`;return;
 }
 if(cohostMode&&reveal){
  app.innerHTML=top+`<section class="cohost-reveal"><div class="card answer-key"><p class="eyebrow">FASIT · SPØRSMÅL ${s.index+1}</p><h2>${esc(q.text)}</h2><p class="muted">Riktig svar</p><p class="correct-answer"><span>${'ABCD'[q.correct]}</span> ${esc(q.options[q.correct])}</p><p class="muted">${s.counts[q.correct]} av ${s.players.length} svarte riktig.</p></div>${scores(s.leaderboard||[],s.index+1,'Ledertavle')}</section>`;return;
 }
 app.innerHTML=top+`<section class="question ${cohostMode?'cohost-question':''}"><p class="eyebrow">${reveal?'SLIK SVARTE JULEBORDET':'ET LITE SPØRSMÅL TIL BORDET'}</p><h2>${esc(q.text)}</h2><div class="options">${q.options.map((o,i)=>`<${cohostMode||reveal?'div':'button'} class="option ${reveal&&q.correct===i?'correct':''} ${me?.answer===i?'selected':''}" ${cohostMode||reveal?'':`type="button" data-answer="${i}" ${answered?'disabled':''}`}>${reveal?`<span class="bar" style="width:${s.answered?s.counts[i]/s.answered*100:0}%"></span>`:''}<span class="letter">${'ABCD'[i]}</span><span>${esc(o)}${reveal&&q.correct===i?' ✓':''}</span>${reveal?`<strong class="answer-count">${s.counts[i]} svar</strong>`:''}</${cohostMode||reveal?'div':'button'}>`).join('')}</div>${cohostMode?'<p class="muted">Velg svaret ditt på mobilen.</p>':reveal?`<p class="muted">Riktig svar: <strong>${esc(q.options[q.correct])}</strong><br>${!answered?'Du svarte ikke på dette spørsmålet.':me.answer===q.correct?'Du fikk 1 poeng!':'Ingen poeng denne gangen.'}</p>`:`<p class="muted">${answered?'Svaret ditt er registrert. Vent på resten av bordet.':'Velg ett alternativ. Svaret låses når du trykker.'}</p>`}${cohostMode?'':'<div class="waiting">Vi følger verten videre automatisk</div>'}</section>`;
}
document.addEventListener('submit',async event=>{
 if(event.target.id!=='join')return;event.preventDefault();if(busy)return;
 busy=true;sequence++;const button=event.target.querySelector('button');button.disabled=true;
 try{
  eventRound=(await api('info')).round;
  const result=await api('join',{name:new FormData(event.target).get('name')});
  player={...result,round:eventRound};localStorage.setItem('julequiz-player-'+eventCode,JSON.stringify(player));
  history.replaceState(null,'',rolePath());notice('');await refresh(true);
 }catch(error){if(error.status===409)await connect();notice(error.message);}finally{busy=false;if(button.isConnected)button.disabled=false;}
});
document.addEventListener('click',async event=>{
 const button=event.target.closest('button');if(!button||button.type==='submit'||button.disabled||busy)return;
 if(button.hasAttribute('data-retry')){await connect();return;}
 if(cohostMode)return;
 if(button.hasAttribute('data-reset')&&!confirm('Nullstille quizen? Alle deltakere, svar og poeng slettes, og alle skjermer går tilbake til start.'))return;
 busy=true;sequence++;button.disabled=true;
 try{
  if(button.hasAttribute('data-reset'))await api('reset',{round:state.round});
  else if(button.dataset.action){
   if(button.dataset.action==='reveal'&&state.answered<state.players.length&&!confirm(`${state.players.length-state.answered} har ikke svart ennå. Gå videre likevel?`))return;
   await api('action',{action:button.dataset.action,phase:state.phase,index:state.index,round:state.round});
  }else if(button.dataset.answer!==undefined)await api('answer',{index:state.index,option:Number(button.dataset.answer),round:state.round});
  notice('');await refresh(true);
 }catch(error){await refresh(true);notice(error.message);}finally{busy=false;if(button.isConnected)button.disabled=false;}
});
async function connect(){
 try{
  const info=await api('info');eventCode=info.event;eventRound=info.round;
  if(!info.hosted&&location.hostname==='localhost'&&info.urls?.length)pageBase=info.urls[0];
  if(!eventCode)throw Error('Julequizen klargjøres. Prøv igjen om litt.');
  if(!hostMode&&!cohostMode){const saved=stored('julequiz-player-'+eventCode);player=saved&&(saved.round===eventRound||!saved.round&&eventRound==='initial')?saved:null;}
  history.replaceState(null,'',rolePath());
  if(hostMode){state=await api('host');creds=state.hostAccess;hostAllowed=true;signature=JSON.stringify(state);render();}
  else if(cohostMode||player)await refresh(true);
  else entrance();
 }catch(error){hostAllowed=false;entrance();notice(error.message,true);}
}
entrance();connect();
setInterval(async()=>{if(busy||polling)return;polling=true;try{await refresh();}finally{polling=false;}},900);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy)refresh();});

let fireworksFrame=0;
function stopFireworks(){cancelAnimationFrame(fireworksFrame);const c=document.querySelector('#fireworks');c.getContext('2d').clearRect(0,0,c.width,c.height);}
function fireworks(){stopFireworks();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const canvas=document.querySelector('#fireworks'),ctx=canvas.getContext('2d');canvas.width=innerWidth;canvas.height=innerHeight;let particles=[],start=performance.now(),lastBurst=0;function frame(now){ctx.clearRect(0,0,canvas.width,canvas.height);if(now-start<3500&&now-lastBurst>400){lastBurst=now;const x=canvas.width*(.15+Math.random()*.7),y=canvas.height*(.1+Math.random()*.45),color=['#f5ce80','#ffc1cf','#a6e0c0','#b3d8ff'][Math.floor(Math.random()*4)];for(let i=0;i<65;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*5;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,color});}}particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.life-=.014;ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;if(now-start<6000)fireworksFrame=requestAnimationFrame(frame);else ctx.clearRect(0,0,canvas.width,canvas.height);}fireworksFrame=requestAnimationFrame(frame);}
