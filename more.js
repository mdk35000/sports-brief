/* Daily Sports Brief: extras that sit on top of the main page.
   Story mode, game-day colors, text size, watched clips, team clip buttons, share,
   quiz streak and flashcards, catch-up digest, settings (hide sections, calendar), offline. */
(()=>{
const S=()=>window.SB;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const arr=v=>Array.isArray(v)?v:[];
const esc=v=>S().esc(v);
const st={get(k,d){try{const v=JSON.parse(localStorage.getItem('sb.'+k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('sb.'+k,JSON.stringify(v))}catch(e){}}};
const PAL={cowboys:['#041e42','#c5ced3'],mavs:['#00538c','#d5dde2'],baylor:['#154734','#ffb81c'],carroll:['#0b6b3a','#f2f2f2'],rangers:['#003278','#f0b6ba']};
const today=()=>S().dkey(new Date());
const toast=t=>{let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),1800)};
const share=async text=>{try{if(navigator.share){await navigator.share({text});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text);toast('Copied. Paste it in a text.')}catch(e){toast('Could not copy')}};

/* ---------- text size ---------- */
const SIZES=[1,1.12,1.25];
function applySize(){const z=SIZES[st.get('size',0)]||1;const a=$('#app');if(a)a.style.zoom=z===1?'':z}

/* ---------- game-day colors and result mood ---------- */
function theme(){const D=S().D,h=$('header.top');if(!h||S().archived||$('.gdtag',h))return;
 const g=arr(D.gameday).find(x=>x&&x.start&&S().dkey(new Date(x.start))===today());if(!g)return;
 const d=new Date(g.start),r=document.createElement('div');r.className='gdtag';r.textContent=`Game day · ${g.title} · ${S().ftime(d)}${g.tv?' · '+g.tv:''}`;const date=$('.date',h);if(date)date.before(r)}

/* ---------- watched clips ---------- */
function markSeen(){const seen=st.get('seen',{});$$('[data-act=hl]').forEach(b=>{const c=S().clips[+b.dataset.i];b.classList.toggle('seen',!!(c&&c.id&&seen[c.id]&&!c.feed))})}
document.addEventListener('sb:clip',e=>{const c=e.detail.clip;if(!c||!c.id||c.feed)return;const seen=st.get('seen',{});seen[c.id]=today();const ks=Object.keys(seen);if(ks.length>80)ks.sort((a,b)=>seen[a]<seen[b]?-1:1).slice(0,ks.length-80).forEach(k=>delete seen[k]);st.set('seen',seen);markSeen()});

/* ---------- a "watch the highlights" button inside each team section ---------- */
function teamClips(){S().clips.forEach((c,i)=>{if(c.feed||!c.team)return;const sec=document.getElementById(c.team);if(!sec||$('.tclip',sec))return;const h=$('h2',sec);if(!h)return;
 const b=document.createElement('button');b.className='btn tclip';b.dataset.more='clip';b.dataset.i=i;b.innerHTML=`<span class="tri"></span>Watch: ${esc(c.title)}`;h.after(b)})}

/* ---------- share buttons ---------- */
function shareButtons(){$$('#talk .cards li').forEach(li=>{if($('.shr',li))return;const b=document.createElement('button');b.className='shr';b.dataset.more='share';b.dataset.text=li.textContent.replace(/^[“"]|[”"]$/g,'');b.textContent='Send to a friend';li.appendChild(b)});
 const D=S().D;$$('header.top .quick li').forEach((li,i)=>{const t=arr(D.top5)[i];if(!t||$('.shr',li))return;const b=document.createElement('button');b.className='shr';b.dataset.more='share';b.dataset.text=`${t.bold||''} ${t.text||''}`.trim();b.setAttribute('aria-label','Share this');b.textContent='Share';$('span',li).appendChild(b)})}

/* ---------- quiz: streak, lifetime score, flashcards for misses ---------- */
function quizDone(){const D=S().D,ps=$$('.panel[data-q]');if(!ps.length||ps.some(p=>!p.dataset.done))return null;return{right:ps.filter(p=>p.dataset.right==='true').length,total:ps.length,d:String(D.build).slice(0,10)}}
function streak(h){const ds=Object.keys(h).sort().reverse();let n=0,prev=null;for(const d of ds){if(prev&&(Date.parse(prev)-Date.parse(d))/864e5>1.5)break;n++;prev=d}
 if(ds[0]&&(Date.parse(today())-Date.parse(ds[0]))/864e5>1.5)return 0;return n}
function quizExtras(){const q=$('#quiz .wrap');if(!q)return;let box=$('#qmore');if(!box){box=document.createElement('div');box.id='qmore';q.appendChild(box)}
 const h=st.get('qhist',{}),miss=st.get('qmiss',[]);const ds=Object.keys(h);const R=ds.reduce((a,d)=>a+h[d].right,0),T=ds.reduce((a,d)=>a+h[d].total,0);const s=streak(h);
 let out='';if(T)out+=`<p class="qstat"><b>${s}</b> day streak<span>·</span><b>${R} of ${T}</b> right all time (${Math.round(100*R/T)}%)</p>`;
 if(miss.length)out+=`<h3>Review what you missed</h3><p class="note">Tap a card to see the answer.</p><div class="flash">${miss.map((m,i)=>`<div class="fc" data-more="flip" data-i="${i}" tabindex="0" role="button"><p class="fq">${esc(m.q)}</p><div class="fa" hidden><p><b>${esc(m.a)}</b></p><p class="note">${esc(m.why||'')}</p><button class="btn" data-more="gotit" data-i="${i}">Got it</button></div></div>`).join('')}</div>`;
 box.innerHTML=out}
document.addEventListener('sb:quiz',e=>{const{q,right,save}=e.detail;if(!save||S().archived)return;const D=S().D,item=arr(D.quiz)[q];if(!item)return;
 if(!right){const miss=st.get('qmiss',[]);if(!miss.some(m=>m.q===item.q)){miss.unshift({q:item.q,a:arr(item.options)[item.answer],why:item.why||'',d:today()});st.set('qmiss',miss.slice(0,30))}}
 setTimeout(()=>{const r=quizDone();if(r){const h=st.get('qhist',{});h[r.d]={right:r.right,total:r.total};const ks=Object.keys(h).sort();ks.slice(0,Math.max(0,ks.length-400)).forEach(k=>delete h[k]);st.set('qhist',h)}quizExtras()},0)});

/* ---------- catch-up digest when you skipped days ---------- */
async function catchUp(){const D=S().D,pb=S().prevB;if(S().archived||!pb||$('#catchup'))return;const from=String(pb).slice(0,10),to=String(D.build).slice(0,10);if((Date.parse(to)-Date.parse(from))/864e5<2)return;
 try{const r=await fetch('archive/index.json',{cache:'no-store'});if(!r.ok)return;const ds=arr(await r.json()).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>from&&d<to).sort().slice(-5);if(!ds.length)return;
  const eds=(await Promise.all(ds.map(d=>fetch('archive/'+d+'.json').then(x=>x.ok?x.json():null).catch(()=>null)))).map((e,i)=>e&&{d:ds[i],e}).filter(Boolean);if(!eds.length||$('#catchup'))return;
  const sec=document.createElement('section');sec.className='band alt';sec.id='catchup';sec.dataset.nav='Catch up';
  sec.innerHTML=`<div class="wrap"><h2>While you were away</h2><p class="note">You last read on ${esc(S().fday(new Date(from+'T12:00:00')))}. Here is what you missed.</p><ul class="cards">${eds.reverse().map(({d,e})=>`<li><span class="pill">${esc(S().fday(new Date(d+'T12:00:00')))}</span><p style="margin:8px 0 6px"><b>${esc(e.headline||'')}</b></p><ul class="mini">${arr(e.top5).slice(0,3).map(t=>`<li>${esc(t.bold||'')}</li>`).join('')}</ul></li>`).join('')}</ul></div>`;
  const first=$('#highlights')||$('section.band:not(.top)');if(first)first.before(sec);vis()}catch(e){}}

/* ---------- settings sheet: hide sections, text size, calendar ---------- */
function openSettings(){let d=$('#settings');if(!d){d=document.createElement('dialog');d.id='settings';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)d.close()})}
 const hid=st.get('hide',[]),size=st.get('size',0);const secs=$$('section[data-nav]').filter(s=>s.id&&s.id!=='catchup'&&s.dataset.nav);
 const cal='webcal://'+location.host+location.pathname.replace(/[^/]*$/,'')+'games.ics';
 d.innerHTML=`<div class="sheet"><div class="shead"><h2>Settings</h2><button class="btn" data-more="closeset">Done</button></div>
 <h3>Text size</h3><div class="seg3">${['Normal','Large','Largest'].map((n,i)=>`<button class="btn" data-more="size" data-v="${i}" aria-pressed="${i===size}">${n}</button>`).join('')}</div>
 <h3>Game calendar</h3><p class="note">Puts your teams' upcoming games on your phone calendar. It updates by itself each morning.</p><a class="btn solid" href="${esc(cal)}">Add games to my calendar</a>
 <h3>Sections</h3><p class="note">Turn off anything you never read.</p><div class="togs">${secs.map(s=>`<label><input type="checkbox" data-more="tog" value="${esc(s.id)}" ${hid.includes(s.id)?'':'checked'}><span>${esc(s.dataset.nav)}</span></label>`).join('')}</div></div>`;
 if(d.showModal&&!d.open)d.showModal()}

/* ---------- story mode ---------- */
let story=null;
function storyCards(){const D=S().D,c=[];const col=()=>'#10223a';
 c.push({k:'cover',bg:'#10223a',h:`<p class="sk">${esc(D.edition||'Today')}</p><h1>${esc(D.headline||'')}</h1><p class="sp">${esc(D.sub||'')}</p><p class="shint">Tap the right side to go on</p>`});
 arr(D.top5).forEach((t,i)=>c.push({bg:'#0b2440',h:`<div class="snum">${i+1}</div><p class="sk">Five things to know</p><h2>${esc(t.bold||'')}</h2><p class="sp">${esc(t.text||'')}</p>`}));
 arr(D.scoreboard).filter(s=>s.badge==='W'||s.badge==='L').forEach(s=>c.push({bg:col(s.team),h:`<p class="sk">Final</p><div class="sbadge ${s.badge}">${s.badge==='W'?'Win':'Loss'}</div><h2>${esc(s.title||'')}</h2><p class="sp">${esc(s.detail||'')}</p>`}));
 S().clips.filter(x=>!x.feed).forEach(x=>c.push({bg:'#0b2440',clip:x,h:`<p class="sk">Highlight</p><h2>${esc(x.title||'')}</h2><div class="sclip"></div><p class="sp">${esc(x.why||'')}</p>`}));
 arr(D.gameday).filter(g=>g&&g.start&&Date.parse(g.start)>Date.now()-4*36e5).forEach(g=>{const d=new Date(g.start);c.push({bg:col(g.team),h:`<p class="sk">Up next · ${esc(S().fday(d))}, ${esc(S().ftime(d))}${g.tv?' · '+esc(g.tv):''}</p><h2>${esc(g.title||'')}</h2><p class="sp">${esc(g.preview||'')}</p>${g.prediction?`<p class="sp"><b>The call:</b> ${esc(g.prediction)}</p>`:''}`})});
 if(D.quote&&D.quote.text)c.push({bg:'#0b2440',h:`<p class="sk">Quote of the day</p><h2>“${esc(D.quote.text)}”</h2><p class="sp">${esc(D.quote.who||'')}${D.quote.context?', '+esc(D.quote.context):''}</p>`});
 if(D.number&&D.number.n)c.push({bg:'#0b2440',h:`<p class="sk">Number of the day</p><div class="sbig">${esc(D.number.n)}</div><p class="sp">${esc(D.number.text||'')}</p>`});
 arr(D.talk).slice(0,4).forEach(t=>c.push({bg:'#10223a',say:t,h:`<p class="sk">Say this today</p><h2>“${esc(t)}”</h2>`}));
 c.push({bg:'#10223a',end:true,h:`<h1>You're caught up.</h1><p class="sp">That was the short version.</p><button class="btn solid" data-more="closestory">Read the full brief</button>`});
 return c}
function clipSrc(x){const s=x.src;return s.type==='espn'?`https://www.espn.com/core/video/iframe?id=${s.id}&endcard=false`:s.type==='yt'?`https://www.youtube.com/embed/${s.id}?playsinline=1&rel=0`:`https://www.youtube.com/embed/videoseries?list=${s.id}&playsinline=1`}
function showCard(i){if(!story)return;const n=story.cards.length;i=Math.max(0,Math.min(n-1,i));story.i=i;const c=story.cards[i],el=story.el;
 el.style.background=c.bg;$('.sbody',el).innerHTML=c.h;$$('.sprog i',el).forEach((b,k)=>b.className=k<i?'d':k===i?'c':'');
 const sc=$('.sclip',el);if(sc&&c.clip){sc.innerHTML=`<iframe src="${clipSrc(c.clip)}" title="${esc(c.clip.title||'')}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;document.dispatchEvent(new CustomEvent('sb:clip',{detail:{i:-1,clip:c.clip}}))}
 $('[data-more=sprev]',el).disabled=i===0;$('[data-more=snext]',el).textContent=i===n-1?'Close':'Next ›';
 const sh=$('[data-more=sshare]',el);sh.hidden=!c.say;sh.dataset.text=c.say||''}
function openStory(){if(story)return;const cards=storyCards();const el=document.createElement('div');el.id='story';el.setAttribute('role','dialog');el.setAttribute('aria-label','Story mode');
 el.innerHTML=`<div class="sprog">${cards.map(()=>'<i></i>').join('')}</div><button class="sx" data-more="closestory" aria-label="Close story">✕</button><div class="sbody"></div><div class="sbar"><button class="btn" data-more="sprev">‹ Back</button><button class="btn" data-more="sshare" hidden>Send</button><button class="btn solid" data-more="snext">Next ›</button></div>`;
 document.body.appendChild(el);document.body.classList.add('lock');story={el,cards,i:0};
 el.addEventListener('click',e=>{if(e.target.closest('button,a,iframe,.sclip'))return;const x=e.clientX/innerWidth;showCard(story.i+(x<.3?-1:1))});showCard(0)}
function closeStory(){if(!story)return;story.el.remove();story=null;document.body.classList.remove('lock')}
addEventListener('keydown',e=>{if(!story)return;if(e.key==='Escape')closeStory();else if(e.key==='ArrowRight')showCard(story.i+1);else if(e.key==='ArrowLeft')showCard(story.i-1)});

/* ---------- header buttons ---------- */
function tools(){const t=$('header.top .tools');if(!t||$('[data-more=story]',t))return;
 const a=document.createElement('button');a.className='btn solid';a.dataset.more='story';a.innerHTML='<span class="tri"></span>Story';t.prepend(a);
 const b=document.createElement('button');b.className='btn';b.dataset.more='settings';b.textContent='Settings';t.appendChild(b)}

/* ---------- clicks ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-more]');if(!b)return;const a=b.dataset.more;
 if(a==='story')openStory();else if(a==='closestory')closeStory();
 else if(a==='snext'){if(story.i>=story.cards.length-1)closeStory();else showCard(story.i+1)}else if(a==='sprev')showCard(story.i-1);
 else if(a==='sshare'||a==='share'){e.stopPropagation();share(b.dataset.text||'')}
 else if(a==='clip'){TAB='clips';vis();const h=$('#highlights');if(h){h.hidden=false;scrollTo(0,0);S().hlLoad(+b.dataset.i)}}
 else if(a==='settings')openSettings();else if(a==='closeset')$('#settings').close();
 else if(a==='size'){st.set('size',+b.dataset.v);applySize();$$('[data-more=size]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}
 else if(a==='gotit'){e.stopPropagation();const m=st.get('qmiss',[]);m.splice(+b.dataset.i,1);st.set('qmiss',m);quizExtras()}
 else if(a==='flip'){const f=$('.fa',b);if(f)f.hidden=!f.hidden}
 else if(a==='pick')doPick(b.dataset.id,b.dataset.v);else if(a==='news')location.href='news.html';else if(a==='tab')setTab(b.dataset.v);
 else if(a==='arch'&&S().openArchive){const y=$('#yb');if(y&&y.open)y.close();if(b.dataset.d===String(S().D.build).slice(0,10)&&!S().archived)return;setTab('today');S().openArchive(b.dataset.d)}
 else if(a==='replay')replay(b);else if(a==='yearbook')yearbook();else if(a==='closeyb')$('#yb').close();});
document.addEventListener('input',e=>{const i=e.target;if(!i.matches||!i.matches('.find'))return;if(i.id==='srchq'){doSearch(i.value);return}const q=i.value.trim().toLowerCase();$$('li[data-k]',i.parentElement).forEach(li=>li.hidden=!!q&&!li.dataset.k.includes(q))});
document.addEventListener('change',e=>{const c=e.target.closest('[data-more=tog]');if(!c)return;let hid=st.get('hide',[]);hid=hid.filter(x=>x!==c.value);if(!c.checked)hid.push(c.value);st.set('hide',hid);vis()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('.fc'))e.target.click()});


/* ================= batch 2: sections fed by new keys in data.json ================= */
function addSec(id,nav,title,html,anchor){if(document.getElementById(id)||!html)return null;const a=$(anchor);if(!a)return null;const s=document.createElement('section');s.className='band';s.id=id;s.dataset.nav=nav;s.innerHTML=`<div class="wrap">${title?`<h2>${esc(title)}</h2>`:''}${html}</div>`;a.before(s);return s}

/* learn the league: one team a day */
function learn(){const L=S().D.learn;if(!L||!L.team)return;const rows=[['The star',L.star],['The coach',L.coach],['This season',L.story],['Say this',L.say]].filter(r=>r[1]);
 addSec('learn','Learn','Learn the league: '+L.team,`<p class="note">${[L.league,L.record,L.n?'Team '+L.n:''].filter(Boolean).map(esc).join(' · ')}</p><div class="lgrid">${rows.map(r=>`<div class="panel"><h3>${esc(r[0])}</h3><p>${esc(r[1])}</p></div>`).join('')}</div>${L.fact?`<p class="lede" style="margin-top:12px">${esc(L.fact)}</p>`:''}`,'#explain,#quiz,#talk,footer')}

/* pick'em: you against the betting favorite */
function picks(){const D=S().D,P=arr(D.picks).filter(p=>p&&p.id&&p.a&&p.b),R=D.pickResults||{},my=st.get('picks',{});let ch=false;
 if(!S().archived)Object.keys(R).forEach(id=>{const m=my[id];if(m&&!m.res&&(R[id]===m.a||R[id]===m.b)){m.res=R[id];ch=true}});if(ch)st.set('picks',my);
 const done=Object.values(my).filter(x=>x.res);if(!P.length&&!done.length)return;
 const w=done.filter(x=>x.pick===x.res).length,fv=done.filter(x=>x.fav),fw=fv.filter(x=>x.fav===x.res).length;
 const rec=done.length?`<p class="qstat"><b>You: ${w}-${done.length-w}</b><span>·</span><b>The favorites: ${fw}-${fv.length-fw}</b></p>`:'<p class="note">Tap who you think wins. The next edition grades you against the betting favorite.</p>';
 const last=done.sort((a,b)=>a.d<b.d?1:-1).slice(0,4).map(x=>`<li>${x.pick===x.res?'✓':'✗'} ${esc(x.a)} vs. ${esc(x.b)}: you took ${esc(x.pick)}, ${esc(x.res)} won.</li>`).join('');
 const rows=P.map(p=>{const t=new Date(p.start),ok=S().good(t),locked=S().archived||(ok&&t<new Date()),m=my[p.id];
  const btn=x=>`<button class="pk${m&&m.pick===x?' on':''}" data-more="pick" data-id="${esc(p.id)}" data-v="${esc(x)}"${locked?' disabled':''}>${esc(x)}${p.fav===x?'<small>favorite</small>':''}</button>`;
  return`<div class="pkrow"><p class="note">${ok?esc(S().fday(t))+', '+esc(S().ftime(t)):''}${p.line?' · '+esc(p.line):''}${locked?' · locked':''}</p><div class="pk2">${btn(p.a)}${btn(p.b)}</div></div>`}).join('');
 addSec('picks',"Pick'em","Pick'em",rec+rows+(last?`<h3 style="margin-top:14px">Your last picks</h3><ul class="mini">${last}</ul>`:''),'#buzz,#recap,#cowboys,#talk,footer')}
function doPick(id,v){const p=arr(S().D.picks).find(x=>x.id===id);if(!p)return;const my=st.get('picks',{});my[id]={pick:v,a:p.a,b:p.b,fav:p.fav||'',d:today()};const ks=Object.keys(my);if(ks.length>300)ks.sort((a,b)=>my[a].d<my[b].d?-1:1).slice(0,ks.length-300).forEach(k=>delete my[k]);st.set('picks',my);const s=$('#picks');if(s)s.remove();picks();vis()}

/* comebacks */
function comebacks(){const c=arr(S().D.comebacks).filter(x=>x&&x.they&&x.you),w=$('#talk .wrap');if(!c.length||!w||$('.cb',w))return;
 w.insertAdjacentHTML('beforeend',`<h3 style="margin-top:20px">If they say this, you say that</h3><div class="cb">${c.map(x=>`<div class="cbrow"><p class="they">“${esc(x.they)}”</p><p class="you">“${esc(x.you)}”</p></div>`).join('')}</div>`)}

/* team extras: season trail, story so far, who's who, player numbers */
function teamExtras(){arr(S().D.teams).forEach(t=>{const sec=document.getElementById(t.key),w=sec&&$('.wrap',sec);if(!w||$('.tx',w))return;let h='';
 const g=arr(t.season&&t.season.games).filter(x=>x&&/^[WLT]$/.test(x.res||''));
 if(g.length)h+=`<h3>Season so far</h3><div class="trail">${g.map(x=>`<span class="${x.res}" title="${esc([x.d,x.opp,x.score].filter(Boolean).join(' '))}">${x.res}</span>`).join('')}</div><p class="note">${g.filter(x=>x.res==='W').length} wins, ${g.filter(x=>x.res==='L').length} losses. The oldest game is on the left.</p>`;
 const tl=arr(t.timeline).filter(x=>x&&x.text);
 if(tl.length)h+=`<details class="dx"><summary>The story so far</summary><ol class="tl">${tl.map(x=>`<li><b>${esc(x.d||'')}</b> ${esc(x.text)}</li>`).join('')}</ol></details>`;
 const r=arr(t.roster).filter(x=>x&&x.name);
 if(r.length)h+=`<details class="dx"><summary>Who's who (${r.length} names)</summary><input class="find" type="search" placeholder="Type a name or position" aria-label="Search names"><ul class="who">${r.map(x=>`<li data-k="${esc([x.name,x.pos,x.num].filter(Boolean).join(' ').toLowerCase())}"><b>${x.num?'#'+esc(x.num)+' ':''}${esc(x.name)}</b>${x.pos?` <span class="pill">${esc(x.pos)}</span>`:''}<br><span class="note">${esc(x.note||'')}</span></li>`).join('')}</ul></details>`;
 if(h)w.insertAdjacentHTML('beforeend',`<div class="tx">${h}</div>`);
 const ps=arr(t.player&&t.player.stats).filter(x=>x&&x.n),ph=$$('.panel h3',sec).find(e=>e.textContent.startsWith('Player to know'));
 if(ps.length&&ph&&!$('.pstats',ph.parentElement))ph.parentElement.insertAdjacentHTML('beforeend',`<div class="pstats">${ps.slice(0,4).map(x=>`<div><b>${esc(x.n)}</b><span>${esc(x.label||'')}</span></div>`).join('')}</div>`)})}

/* glossary */
function glossary(){const G=arr(S().D.glossary).filter(x=>x&&x.term),w=$('#explain .wrap');if(!G.length||!w||$('.gl',w))return;
 w.insertAdjacentHTML('beforeend',`<details class="dx gl"><summary>Every term so far (${G.length})</summary><input class="find" type="search" placeholder="Search terms" aria-label="Search terms"><ul class="who">${G.map(x=>`<li data-k="${esc((x.term+' '+(x.text||'')).toLowerCase())}"><b>${esc(x.term)}</b><br><span class="note">${esc(x.text||'')}</span></li>`).join('')}</ul></details>`)}

/* should I watch tonight? */
function bestBets(){const T=arr(S().D.tv).filter(x=>x&&+x.watch>0&&Date.parse(x.start)>Date.now()-3*36e5).sort((a,b)=>b.watch-a.watch||Date.parse(a.start)-Date.parse(b.start)).slice(0,3),w=$('#tv .wrap'),h2=w&&$('h2',w);if(!T.length||!h2||$('.bets',w))return;
 h2.insertAdjacentHTML('afterend',`<div class="bets">${T.map(x=>{const d=new Date(x.start);return`<div class="bet"><div class="ws">${esc(Math.round(+x.watch))}<small>/10</small></div><div><b>${esc(x.game)}</b><br><span class="note">${esc(S().fday(d))}, ${esc(S().ftime(d))}${x.tv?' · '+esc(x.tv):''}${x.why?' · '+esc(x.why):''}</span></div></div>`}).join('')}</div>`)}

/* watch-party cheat sheet */
function party(){$$('section.gd').forEach(s=>{const t=$('h2',s),g=arr(S().D.gameday).find(x=>x&&t&&x.title===t.textContent),p=g&&g.party,w=$('.wrap',s);if(!p||!w||$('.party',s))return;
 w.insertAdjacentHTML('beforeend',`<details class="dx party"><summary>Watch-party cheat sheet</summary>${arr(p.know).length?`<h3>Know these</h3><ol>${p.know.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}${arr(p.players).length?`<h3>Players to watch</h3><ul>${p.players.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${p.stat?`<p><b>One stat to drop:</b> ${esc(p.stat)}</p>`:''}</details>`)})}

/* clip labels */
const KIND={play:'Play of the day',sound:'Sound bite',classic:'Classic',week:'Best of the week'};
function kinds(){$$('[data-act=hl]').forEach(b=>{const c=S().clips[+b.dataset.i],x=$('b',b);if(!c||!KIND[c.kind]||!x||$('.kind',b))return;x.insertAdjacentHTML('beforebegin',`<span class="kind">${KIND[c.kind]}</span>`)})}

/* search every past edition */
let IDX=null;
function searchBox(){const f=$('footer .wrap')||$('footer');if(!f||$('#srch'))return;f.insertAdjacentHTML('afterbegin',`<div id="srch"><button class="btn" data-more="yearbook" style="margin-bottom:14px">Season yearbook</button><h3>Search past editions</h3><input class="find" id="srchq" type="search" placeholder="A player, a team, a score" aria-label="Search past editions"><ul class="who" id="srchout"></ul></div>`)}
async function doSearch(q){const out=$('#srchout');if(!out)return;q=q.trim().toLowerCase();if(q.length<2){out.innerHTML='';return}
 if(!IDX){try{const r=await fetch('archive/search.json',{cache:'no-store'});IDX=r.ok?arr(await r.json()):[]}catch(e){IDX=[]}}
 const hits=[];for(const e of IDX){for(const line of arr(e.t)){if(String(line).toLowerCase().includes(q)){hits.push({d:e.d,line});break}}if(hits.length>=10)break}
 out.innerHTML=hits.length?hits.map(h=>`<li><button class="shr" data-more="arch" data-d="${esc(h.d)}">${esc(S().fday(new Date(h.d+'T12:00:00')))}</button><br><span class="note">${esc(String(h.line).slice(0,180))}</span></li>`).join(''):'<li class="note">Nothing found.</li>'}

/* live score strip (only while one of your teams is playing) */
const FEED={cowboys:[['football/nfl/scoreboard','DAL']],mavs:[['basketball/nba/scoreboard','DAL']],baylor:[['football/college-football/scoreboard?groups=80','BAY'],['basketball/mens-college-basketball/scoreboard?groups=50','BAY']]};
let liveT=null;
async function live(){clearTimeout(liveT);const D=S().D;if(S().archived||document.hidden)return;const now=Date.now();
 const on=[...arr(D.gameday),...arr(D.scoreboard)].filter(g=>g&&g.start&&FEED[g.team]&&now>Date.parse(g.start)-10*6e4&&now<Date.parse(g.start)+4.5*36e5);const ks=[...new Set(on.map(g=>g.team))];
 let el=$('#live');if(!ks.length){if(el)el.remove();return}
 const out=[];for(const k of ks)for(const[path,ab]of FEED[k]){try{const r=await fetch('https://site.api.espn.com/apis/site/v2/sports/'+path,{cache:'no-store'});if(!r.ok)continue;const j=await r.json();
   const ev=arr(j.events).find(e=>arr(e.competitions&&e.competitions[0]&&e.competitions[0].competitors).some(c=>c.team&&c.team.abbreviation===ab));if(!ev)continue;const s=(ev.status&&ev.status.type)||{};if(s.state==='pre')continue;
   out.push({txt:ev.competitions[0].competitors.map(c=>`${c.team.abbreviation} ${c.score}`).reverse().join(', '),det:s.shortDetail||'',fin:s.state==='post'});break}catch(e){}}
 el=$('#live');if(!out.length){if(el)el.remove()}else{if(!el){el=document.createElement('div');el.id='live';el.className='notice';const h=$('header.top');if(h)h.after(el)}
  el.innerHTML=`<div class="wrap">${out.map(o=>`<span><b class="lv${o.fin?' fin':''}">${o.fin?'Final':'Live'}</b> ${esc(o.txt)}${o.det&&!o.fin?' · '+esc(o.det):''}</span>`).join('')}<span class="note">Live score from ESPN</span></div>`}
 liveT=setTimeout(live,45000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S()&&S().D)live()});

/* bottom tabs */
let TAB='today';
function group(s){const id=s.id,D=S().D;if(id==='highlights')return'clips';if(id==='learn'||id==='explain'||id==='quiz')return'learn';
 if(arr(D.teams).some(t=>t.key===id)||arr(D.leagues).some(l=>l.key===id)||id==='rumors'||id==='texas'||/^season\d/.test(id))return'teams';return'today'}
function vis(){const hid=st.get('hide',[]);$$('#app section.band').forEach(s=>{if(s.matches('header')||s.id==='ask')return;s.hidden=(s.id&&s.id!=='catchup'&&hid.includes(s.id))||(TAB!=='today'&&group(s)!==TAB)});
 const h=$('header.top');if(h)h.hidden=TAB!=='today';$$('#app > .notice').forEach(n=>n.hidden=TAB!=='today');S().buildNav();$$('#tabs button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.v===TAB)))}
function tabs(){if($('#tabs'))return;const n=document.createElement('div');n.id='tabs';n.setAttribute('role','navigation');n.setAttribute('aria-label','Views');
 n.innerHTML=[['today','Today'],['teams','Teams'],['clips','Clips'],['learn','Learn']].map(([v,l])=>`<button data-more="tab" data-v="${v}"><i class="ti ${v}"></i>${l}</button>`).join('')+'<button data-more="news"><i class="ti news"></i>News</button>';document.body.appendChild(n);document.body.classList.add('hastabs')}
function setTab(v){TAB=v;vis();scrollTo(0,0);if(v==='clips'&&S().clips.length){const b=$('[data-act=hl][aria-current=true]');if(!b)S().hlLoad(0)}}


/* replay how the score moved */
function replayButtons(){$$('.fig[data-chart]').forEach(f=>{if($('.rpl',f.parentElement)||!$('svg',f))return;const b=document.createElement('button');b.className='btn rpl';b.dataset.more='replay';b.innerHTML='<span class="tri"></span>Replay the game';f.after(b)})}
function replay(btn){const f=btn.previousElementSibling,svg=f&&$('svg',f);if(!svg)return;const line=$$('path',svg).find(p=>p.getAttribute('fill')==='none'),area=$('path.area',svg);if(!line||!line.getTotalLength)return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){toast('Animations are turned off on this device');return}
 const len=line.getTotalLength(),dots=$$('circle',svg);line.style.transition='none';line.style.strokeDasharray=len;line.style.strokeDashoffset=len;if(area){area.style.transition='none';area.style.opacity=0}dots.forEach(c=>{c.style.transition='none';c.style.opacity=0});
 line.getBoundingClientRect();line.style.transition='stroke-dashoffset 4s linear';line.style.strokeDashoffset=0;btn.disabled=true;
 setTimeout(()=>{if(area){area.style.transition='opacity .5s';area.style.opacity=1}dots.forEach(c=>{c.style.transition='opacity .5s';c.style.opacity=1});line.style.strokeDasharray='';btn.disabled=false},4100)}

/* yearbook: every edition's headline, newest first */
async function yearbook(){let d=$('#yb');if(!d){d=document.createElement('dialog');d.id='yb';d.className='sheetdlg';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)d.close()})}
 if(!IDX){try{const r=await fetch('archive/search.json',{cache:'no-store'});IDX=r.ok?arr(await r.json()):[]}catch(e){IDX=[]}}
 const D=S().D,all=[{d:String(D.build).slice(0,10),t:[D.headline]},...IDX.filter(e=>e.d!==String(D.build).slice(0,10))];const by={};all.forEach(e=>{const k=e.d.slice(0,7);(by[k]=by[k]||[]).push(e)});
 d.innerHTML=`<div class="sheet"><div class="shead"><h2>Season yearbook</h2><button class="btn" data-more="closeyb">Done</button></div><p class="note">Every edition's headline. Tap a day to read it again.</p>${Object.keys(by).sort().reverse().map(k=>`<h3>${esc(new Date(k+'-15T12:00:00').toLocaleDateString([],{month:'long',year:'numeric'}))}</h3><ul class="who">${by[k].map(e=>`<li><button class="shr" data-more="arch" data-d="${esc(e.d)}">${esc(S().fday(new Date(e.d+'T12:00:00')))}</button><br>${esc(arr(e.t)[0]||'')}</li>`).join('')}</ul>`).join('')}</div>`;
 if(d.showModal&&!d.open)d.showModal()}

/* ---------- run after every render ---------- */
window.SBafter=()=>{closeStory();tools();tabs();applySize();theme();markSeen();kinds();teamClips();shareButtons();picks();learn();comebacks();teamExtras();glossary();bestBets();party();quizExtras();searchBox();replayButtons();vis();catchUp();live()};

/* ---------- offline copy of the text ---------- */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
