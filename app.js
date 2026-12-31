(function(){
'use strict';
/* ---------- Language ----------
   Texts are written in English in this file: T('text'). The Dutch version of each text is in lang-nl.js.
   Charts are stored without language (scores and results keep their English code), so one chart works in both. */
const BASE=new URL('.',document.currentScript.src).href;
const LANG=(()=>{const m=/\/(nl|en)\/(index\.html)?$/.exec(location.pathname);let v=m&&m[1];try{if(v)localStorage.setItem('harada-lang',v);else v=localStorage.getItem('harada-lang');}catch(e){}
return v==='nl'||v==='en'?v:/^nl\b/i.test(navigator.language||'')?'nl':'en';})();
const DICT=LANG==='nl'&&window.HARADA_NL||{},LOCALE=LANG==='nl'?'nl-BE':'en-GB';
function T(t,...x){return String(DICT[t]||t).replace(/\{(\d)\}/g,(_,i)=>x[i]);}
document.documentElement.lang=LANG;
/* Refuse to run inside someone else's page (clickjacking) */
let boxed=true;try{boxed=window.self!==window.top;}catch(e){}
if(boxed){const a=document.createElement('a');a.href=location.href;a.target='_blank';a.rel='noopener';a.textContent=T('Open the Harada chart in its own tab');document.getElementById('hm-app').replaceChildren(a);return;}
const MQ=window.matchMedia('(max-width:700px)'),phone=()=>MQ.matches;
const YEAR=2027,MEN=['Start','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MON=MEN.map(n=>T(n)),ini=m=>MEN[m||12][0];
const mk=m=>m===0?(YEAR-1)+'-12':YEAR+'-'+String(m).padStart(2,'0');
const long=m=>m===0?T('Start')+' ('+mlab(0)+')':mlab(m);
const SCORES=['Behind','On track','Ahead'],SCLS={'Behind':'s-b','On track':'s-o','Ahead':'s-a'};
const mlab=m=>m===0?MON[12]+' '+(YEAR-1):MON[m]+' '+YEAR,men=m=>m===0?'Dec '+(YEAR-1):MEN[m]+' '+YEAR;   /* men: English, for the change log */
const CFG=window.HARADA_CONFIG||{};
/* Address of the owner's connection log (a Google Apps Script). Empty or not valid = no logging. */
const LOG_SET=String(CFG.LOG_URL||'').trim(),LOG_URL=/^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/.test(LOG_SET)?LOG_SET:'';
/* Second, stricter security policy: only Google and exactly this log address can be contacted */
{const m=document.createElement('meta');m.httpEquiv='Content-Security-Policy';m.content='connect-src https://www.googleapis.com/drive/v3/ https://www.googleapis.com/upload/drive/v3/ https://accounts.google.com/gsi/'+(LOG_URL?' '+LOG_URL+' https://script.googleusercontent.com':'');document.head.append(m);}
const PLANMAX=500,DEFT='My chart',LOGMAX=1000,DONE=['Reached','Not reached'];
const DEF=['Health','Physical condition','Family','Family & Friends','Home','Work','Learn','Adventure'];
const DEF_NL=['Gezondheid','Fysieke conditie','Gezin','Familie & Vrienden','Thuis','Werk','Leren','Avontuur'];
const own=(l,i)=>String((Array.isArray(l)&&l[i])||''),NAMES=DEF.map((n,i)=>LANG==='nl'?own(CFG.PILLARS_NL,i)||DEF_NL[i]:own(CFG.PILLARS,i)||n);
/* Standard names (pillars, 'My chart') that nobody changed are shown in the chosen language. Everything a user typed stays as it is. */
const STD=new Map();for(const [en,nl] of [[DEF,DEF_NL],[CFG.PILLARS||[],CFG.PILLARS_NL||[]]])DEF.forEach((_,i)=>{const e=own(en,i),n=own(nl,i);if(e&&n)STD.set(LANG==='nl'?e:n,LANG==='nl'?n:e);});for(const n of NAMES)STD.delete(n);
const dn=n=>STD.get(n)||n;
const dt=t=>LANG==='nl'?t.replace(/^My chart(?=$| \(\d+\)$)/,'Mijn chart'):t.replace(/^Mijn chart(?=$| \(\d+\)$)/,'My chart');
const POS=[0,1,2,5,8,7,6,3];
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function blank(){return{version:4,updatedAt:'',title:dt(DEFT),theme:'',pillars:NAMES.map(n=>({name:n,attentionPoint:'',stars:{},actions:Array.from({length:8},()=>({text:'',scores:{}}))})),log:[]};}
const ts=v=>typeof v==='number'?v:(Date.parse(v)||0);
function textOf(a){const t=String((a&&(a.text??a.t))||''),w=String((a&&a.when)||'').trim();return t.trim()&&w?t+' ('+w+')':t;}
function scoresOf(a){const o={},src=(a&&a.scores)||{};for(let m=0;m<MON.length;m++){const v=src[mk(m)];if(SCORES.includes(v))o[mk(m)]=v;}return o;}
function latest(a){if(!a.text.trim())return null;for(let m=MON.length-1;m>=0;m--){const v=a.scores[mk(m)];if(v)return{m:m,v:v};}return null;}
const acts=p=>p&&(Array.isArray(p.actions)?p.actions:Array.isArray(p.items)?p.items:null);
function valid(d){return !!d&&Array.isArray(d.pillars)&&d.pillars.length===8&&d.pillars.every(p=>{const a=acts(p);return !!a&&a.length===8;});}
const one=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
const titleOf=v=>one(v).slice(0,60)||DEFT;
/* One star per pillar per month, with an action plan and a result. Version 3 had one permanent star: it moves to Dec 2026 and Jan 2027. */
function starsOf(p){const o={},ok=i=>Number.isInteger(i)&&i>=0&&i<8;
if(p.stars&&typeof p.stars==='object'){for(let m=0;m<MON.length;m++){const x=p.stars[mk(m)];if(x&&ok(x.i))o[mk(m)]={i:x.i,plan:String(x.plan||'').slice(0,PLANMAX),done:DONE.includes(x.done)?x.done:''};}}
else if(ok(p.spotlight))for(const m of [0,1])o[mk(m)]={i:p.spotlight,plan:'',done:''};
return o;}
function logOf(l){return(Array.isArray(l)?l:[]).filter(x=>x&&ts(x.t)).slice(-LOGMAX).map(x=>({t:new Date(ts(x.t)).toISOString(),k:String(x.k||''),w:String(x.w||''),a:String(x.a||''),b:String(x.b||'')}));}
function norm(d){const u=ts(d.updatedAt);return{version:4,updatedAt:u?new Date(u).toISOString():'',title:titleOf(d.title),theme:String(d.theme||''),pillars:d.pillars.map((p,i)=>({name:String(p.name==null?NAMES[i]:p.name),attentionPoint:String(p.attentionPoint??p.focus??''),stars:starsOf(p),actions:acts(p).map(a=>({text:textOf(a),scores:scoresOf(a)}))})),log:logOf(d.log)};}
const starAt=(p,m)=>{const x=p.stars[mk(m)];return x&&p.actions[x.i].text.trim()?x:null;};
const lastStar=(p,m)=>{for(let q=m-1;q>=0;q--){const x=starAt(p,q);if(x)return{m:q,x:x};}return null;};
/* Change log: edits to the same field within 10 minutes count as one change */
function rec(k,w,a,b){a=String(a??'');b=String(b??'');const L=S.log,now=Date.now();
for(let i=L.length-1;i>=0&&now-ts(L[i].t)<600000;i--)if(L[i].k===k){a=L[i].a;L.splice(i,1);break;}
if(a!==b)put(L,{t:new Date(now).toISOString(),k:k,w:w,a:a,b:b});}
function put(L,x){L.push(x);if(L.length>LOGMAX)L.splice(0,L.length-LOGMAX);}
const ev=(d,w)=>put(d.log,{t:new Date().toISOString(),k:'event',w:w,a:'',b:''});
function mergeLog(x,y){const seen=new Set(),o=[];for(const e of [...x,...y]){const id=e.t+e.k+e.w;if(!seen.has(id)){seen.add(id);o.push(e);}}return o.sort((p,q)=>ts(p.t)-ts(q.t)).slice(-LOGMAX);}
let store=null;try{localStorage.setItem('harada-t','1');localStorage.removeItem('harada-t');store=localStorage;}catch(e){store=null;}
/* Browser copy: one slot per chart (Google account + Drive file id). Without a file yet the id is empty; without an account both are. base = version last seen in Drive. */
/* A copy hosted in a folder ending in -test uses its own browser copy and its own Drive files. */
const TEST=/^\/[^/]+-test\//.test(location.pathname),TAG=TEST?'-test':'';
const VER=4;let locked=false;   /* locked: data was written by a newer version of this page, so never overwrite it */
const LS='harada-2027-web'+TAG+':';
const getLS=k=>{try{return JSON.parse(store.getItem(LS+k)||'null');}catch(e){return null;}};
const setLS=(k,v)=>{try{store.setItem(LS+k,JSON.stringify(v));return true;}catch(e){return false;}};
const delLS=k=>{try{store.removeItem(LS+k);}catch(e){}};
const key=(a,c)=>'data:'+a+(c?':'+c:'');
const slot=(a,c)=>{const x=getLS(key(a,c));if(x&&x.data&&x.data.version>VER){locked=true;return null;}return x&&valid(x.data)?{base:String(x.base||''),data:norm(x.data)}:null;};
let me=getLS('me'),acct=me&&me.id?String(me.id):'',charts=[],cid='',loading=false,switching=false;
const tidy=l=>(Array.isArray(l)?l:[]).filter(c=>c&&c.id).map(c=>({id:String(c.id),title:titleOf(c.title)}));
function cur(){let x=null;try{x=JSON.parse(sessionStorage.getItem('harada-cur'+TAG)||'null');}catch(e){}return x&&x.a===acct?String(x.c||''):String(getLS('cur:'+acct)||'');}
function setCur(){try{sessionStorage.setItem('harada-cur'+TAG,JSON.stringify({a:acct,c:cid}));}catch(e){}if(acct){setLS('cur:'+acct,cid);setLS('list:'+acct,charts);}}
let S,base='';
if(acct){charts=tidy(getLS('list:'+acct));cid=cur();}
{let c=slot(acct,cid);if(!c&&cid&&(c=slot(acct,'')))cid='';S=c?c.data:blank();base=c?c.base:'';loading=!c&&!!cid;}
let month=(d=>d.getFullYear()===YEAR?d.getMonth()+1:d.getFullYear()>YEAR?12:0)(new Date());
let sel=0,tmr=null,armed=false;
const app=$('hm-app');
app.innerHTML=`<h2 class="sr-only hm-sr">${T('Interactive Harada chart for 2027: a center theme, 8 pillars and 8 actions per pillar')}</h2>
<div id="hd"><h1><button type="button" id="hd-menu" aria-expanded="false" aria-controls="hd-pan" title="${T('Switch, add or rename charts')}"><span id="hd-title"></span><span aria-hidden="true">\u25BE</span></button>${TEST?' <span class="hd-test">TEST</span>':''}</h1><div id="hd-lang" role="group" aria-label="${T('Language')}">${['nl','en'].map(l=>`<a href="${BASE+l}/" data-l="${l}" lang="${l}" title="${l==='nl'?'Nederlands':'English'}"${l===LANG?' aria-current="true"':''}>${l.toUpperCase()}</a>`).join('')}</div><p id="hd-text" role="status"></p><div id="hd-btns"></div><div id="hd-pan" hidden></div></div>
<h2 id="hm-ptitle"></h2>
<div class="hm-wrap">
<div class="hm-main">
<div id="hm-ov"></div>
<button type="button" class="hm-btn" id="hm-ftog" aria-expanded="false">${T('Show full chart')}</button>
<div class="hm-fw"><div class="hm-grid" id="hm-grid"></div></div>
<p class="hm-muted" style="margin:8px 0 0">${T('Latest monthly score:')}<span class="hm-key s-b"></span>${T('Behind')}<span class="hm-key s-o"></span>${T('On track')}<span class="hm-key s-a"></span>${T('Ahead')}<span class="hm-key spot"></span><b>${T('Spotlight')}</b> <span id="hm-legm"></span> ${T('(border follows the score). Click any cell to edit or score it.')}</p>
<div class="hm-card" id="hm-trk"></div>
</div>
<div class="hm-side">
<div class="hm-card" id="hm-thc">
<label class="hm-lbl" for="hm-theme" style="margin-top:0">${T('Theme for 2027 (center)')}</label>
<input class="hm-in" id="hm-theme" placeholder="${T('One word or phrase that breaks ties')}">
</div>
<div class="hm-card" id="hm-edc" style="margin-top:12px">
<span class="hm-lbl hm-pl" style="margin-top:0">${T('Pillars')}</span>
<div class="hm-chips" id="hm-chips"></div>
<div id="hm-ed"></div>
</div>
<div class="hm-card" id="hm-sum" style="margin-top:12px"></div>
<details class="hm-card" id="hm-log" style="margin-top:12px"><summary>${T('Change log')} <span class="hm-muted" id="hm-logn"></span></summary><div id="hm-logb"></div></details>
<div class="hm-card" id="hm-dat" style="margin-top:12px">
<div style="display:flex;flex-wrap:wrap;gap:6px">
<button type="button" class="hm-btn" id="hm-exp">${T('Export data')}</button>
<button type="button" class="hm-btn" id="hm-imp">${T('Import data')}</button>
<button type="button" class="hm-btn" id="hm-print">${T('Print')}</button>
<button type="button" class="hm-btn" id="hm-reset">${T('Reset')}</button>
</div>
<div id="hm-io"></div>
</div>
</div>
</div>
<nav id="hm-nav" aria-label="${T('Views')}"><button type="button" data-v="chart">${T('Chart')}</button><button type="button" data-v="score">${T('Score')}</button><button type="button" data-v="plans">${T('Plans')}</button><button type="button" data-v="more">${T('More')}</button></nav>`;
function cell(cls,txt,attrs,ph){const has=String(txt).trim()!=='';return `<button type="button" class="hm-c ${cls}${has?'':' empty'}" ${attrs}><span>${has?esc(txt):ph}</span></button>`;}
const pn=i=>{const n=S.pillars[i].name.trim();return n?dn(n):T('Pillar {0}',i+1);};   /* pillar name on screen */
function renderGrid(){let h='';
for(let b=0;b<9;b++){
if(b===4){h+='<div class="hm-blk ctr">';for(let c=0;c<9;c++){if(c===4)h+=cell('thm',S.theme,'data-k="theme"',T('Theme'));else{const k=POS.indexOf(c);h+=cell('pil',dn(S.pillars[k].name),`data-k="p" data-p="${k}"`,T('Pillar'));}}h+='</div>';}
else{const pi=POS.indexOf(b),p=S.pillars[pi];h+=`<div class="hm-blk${pi===sel?' sel':''}">`;for(let c=0;c<9;c++){if(c===4)h+=cell('pil',dn(p.name),`data-k="p" data-p="${pi}"`,T('Pillar'));else{const k=POS.indexOf(c),a=p.actions[k];const l=latest(a),st=starAt(p,month),sp=st&&st.i===k;const tip=a.text.trim()?a.text+' | '+(l?MON[l.m]+': '+T(l.v):T('not scored yet'))+(sp?' | '+T('Spotlight')+' '+mlab(month)+(st.plan.trim()?': '+st.plan:''):''):T('Add an action');h+=cell((l?SCLS[l.v]:'')+(sp?' spot':''),a.text,`data-k="i" data-p="${pi}" data-i="${k}" title="${esc(tip)}" aria-label="${esc(tip)}"`,'+');}}h+='</div>';}}
$('hm-grid').innerHTML=h;
$('hm-legm').textContent=mlab(month);
$('hm-ov').innerHTML=[0,1,2,3,4,5,6,7,8].map(b=>{const mid=b===4,k=POS.indexOf(b),p=mid?null:S.pillars[k],st=mid?null:starAt(p,month),n=mid?(S.theme.trim()||T('Theme')):pn(k);
return `<button type="button" class="hm-tile${mid?' mid':''}" ${mid?'data-k="theme"':`data-p="${k}"`}><span class="hm-box" aria-hidden="true">${[0,1,2,3,4,5,6,7,8].map(c=>{if(c===4)return '<b></b>';if(mid)return '<i></i>';const q=POS.indexOf(c),a=p.actions[q],l=latest(a);return `<i class="${a.text.trim()?'f ':''}${l?SCLS[l.v]:''}${st&&st.i===q?' sp':''}"></i>`;}).join('')}</span><span class="hm-tn">${esc(n)}</span></button>`;}).join('');}
function go(v){app.dataset.v=v;for(const b of $('hm-nav').children)b.setAttribute('aria-current',b.dataset.v===v?'page':'false');if(v!=='chart')fitAll();if(v==='score')chipIn();if(phone())window.scrollTo(0,0);}
function chipIn(){const w=$('hm-chips'),c=w.querySelector('.on');if(c&&phone())w.scrollLeft=c.offsetLeft-w.offsetLeft-(w.clientWidth-c.offsetWidth)/2;}
function fit(t){t.style.height='auto';if(t.scrollHeight)t.style.height=(t.scrollHeight+2)+'px';}
function fitAll(){for(const t of document.querySelectorAll('.hm-txt'))fit(t);}
function renderChips(){$('hm-chips').innerHTML=S.pillars.map((p,i)=>`<button type="button" class="hm-chip${i===sel?' on':''}" data-p="${i}">${esc(pn(i))}</button>`).join('');chipIn();}
function scoreLine(k){const a=S.pillars[sel].actions[k],off=a.text.trim()?'':' disabled',cur=a.scores[mk(month)]||'';
return `<div class="hm-segs" role="group" aria-label="${T('{0} score for action {1}',MON[month],k+1)}">${SCORES.map(v=>`<button type="button" class="hm-seg ${SCLS[v]}${cur===v?' on':''}" data-a="score" data-i="${k}" data-v="${v}" aria-pressed="${cur===v}"${off}>${T(v)}</button>`).join('')}</div><div class="hm-ms">${MON.map((n,m)=>{const v=a.scores[mk(m)],sx=starAt(S.pillars[sel],m),sm=sx&&sx.i===k?' star'+(sx.done==='Reached'?' yes':sx.done?' no':''):'',tip=long(m)+': '+T(v||'not scored')+(sm?', '+T('starred')+(sx.done?', '+T('plan')+': '+T(sx.done).toLowerCase():''):'');return `<button type="button" class="hm-m ${v?SCLS[v]:''}${sm}${m===month?' cur':''}${m===0?' st':''}" data-a="month" data-i="${k}" data-m="${m}" title="${tip}" aria-label="${tip}">${ini(m)}</button>`;}).join('')}</div>`;}
function star(k){const p=S.pillars[sel],b=$('hm-star'+k),has=!!p.actions[k].text.trim(),st=starAt(p,month),on=!!st&&st.i===k;b.disabled=!has;b.classList.toggle('on',on);b.textContent=on?'\u2605':'\u2606';b.setAttribute('aria-pressed',on);b.title=on?T('Remove from the spotlight of {0}',mlab(month)):T('Put in the spotlight for {0} (one per pillar)',mlab(month));}
function renderScores(){for(let k=0;k<8;k++){$('hm-s'+k).innerHTML=scoreLine(k);$('hm-s'+k).parentNode.classList.toggle('nil',!S.pillars[sel].actions[k].text.trim());star(k);}$('hm-month').value=month;renderSpot();}
function renderSpot(){const p=S.pillars[sel],st=starAt(p,month),pv=lastStar(p,month);let h='';
if(st)h=`<div class="hm-spb on"><span class="hm-muted">${T('Spotlight for {0}',mlab(month))}</span><b class="hm-spa">${esc(p.actions[st.i].text)}</b>
<label class="hm-lbl" for="hm-plan">${T('Action plan for {0}',mlab(month))}</label><textarea class="hm-in hm-txt" rows="1" id="hm-plan" data-f="plan" maxlength="${PLANMAX}" placeholder="${T('What will you do this month?')}">${esc(st.plan)}</textarea><p class="hm-muted">${T('Tip: make it quantifiable (how much, how often, by when), so it is easy to tell whether you reached it.')}</p>
<span class="hm-lbl">${T('Did you reach it?')}</span>${doneBtns(sel,st)}`;
else h=`<div class="hm-spb"><span class="hm-muted">${pv?T('No spotlight for {0} yet. Star one action below, or keep the one from {1}:',mlab(month),mlab(pv.m)):T('No spotlight for {0} yet. Star one action below.',mlab(month))}</span>${pv?`<button type="button" class="hm-btn hm-keep" data-a="keep">${T('Keep: {0}',esc(p.actions[pv.x.i].text))}</button>`:''}`;
const old=[];for(let m=MON.length-1;m>=0;m--){const x=starAt(p,m);if(m!==month&&x&&(x.plan.trim()||x.done))old.push(`<li><span class="hm-muted">${mlab(m)} · ${esc(p.actions[x.i].text)}</span><br>${esc(x.plan)||T('No plan')} ${tag(x)}</li>`);}
$('hm-spot').innerHTML=h+(old.length?`<details class="hm-old"><summary>${T('Other months ({0})',old.length)}</summary><ul>${old.join('')}</ul></details>`:'')+'</div>';const t=$('hm-plan');if(t)fit(t);}
const doneBtns=(i,x)=>`<div class="hm-segs" role="group" aria-label="${T('Did you reach the action plan?')}">${DONE.map(v=>`<button type="button" class="hm-seg ${v==='Reached'?'s-a':'s-b'}${x.done===v?' on':''}" data-a="done" data-p="${i}" data-v="${v}" aria-pressed="${x.done===v}">${T(v)}</button>`).join('')}</div>`;
const tag=x=>x.done?`<span class="hm-tag ${x.done==='Reached'?'s-a':'s-b'}">${T(x.done)}</span>`:x.plan.trim()?`<span class="hm-tag">${T('Open')}</span>`:'';
function renderEditor(){const p=S.pillars[sel];let rows='';
for(let k=0;k<8;k++){const a=p.actions[k];rows+=`<div class="hm-row"><span class="hm-muted">${k+1}</span><textarea class="hm-in hm-txt" rows="1" id="hm-t${k}" data-f="text" data-i="${k}" placeholder="${T('Action or routine')}" enterkeyhint="done" aria-label="${T('Action {0}',k+1)}">${esc(a.text)}</textarea><button type="button" class="hm-star" id="hm-star${k}" data-a="spot" data-i="${k}" aria-label="${T('Spotlight action {0}',k+1)}"></button><div class="hm-sc" id="hm-s${k}"></div></div>`;}
$('hm-ed').innerHTML=`<details class="hm-set"${phone()?'':' open'}><summary>${T('Edit pillar name and attention point')}</summary><label class="hm-lbl" for="hm-name">${T('Pillar name')}</label><input class="hm-in" id="hm-name" data-f="name" value="${esc(dn(p.name))}">
<label class="hm-lbl" for="hm-focus">${T('Attention point (qualitative is fine)')}</label><textarea class="hm-ta" id="hm-focus" data-f="attentionPoint" rows="2" placeholder="${T('What would be different by Dec 2027 if this went well?')}">${esc(p.attentionPoint)}</textarea></details>
<label class="hm-lbl" for="hm-month">${T('Month you are scoring')}</label><select class="hm-sel" id="hm-month" style="width:180px">${MON.map((n,m)=>`<option value="${m}">${long(m)}</option>`).join('')}</select>
<div id="hm-spot"></div>
<span class="hm-lbl">${T('8 actions: star one per month for the spotlight. Click a score again to clear it.')}</span>${rows}<button type="button" class="hm-btn pri hm-next" data-a="next">${T('Next: {0}',esc(pn((sel+1)%8)))}</button>`;fitAll();
renderScores();}
function renderSum(){let filled=0;const n={'Behind':0,'On track':0,'Ahead':0};S.pillars.forEach(p=>p.actions.forEach(a=>{if(!a.text.trim())return;filled++;const v=a.scores[mk(month)];if(v)n[v]++;}));
const done=n['Behind']+n['On track']+n['Ahead'];
$('hm-sum').innerHTML=`<div class="hm-muted">${T('Filled {0}/64 · {1} scored {2}/{0}',filled,MON[month],done)}</div><div class="hm-muted" style="margin-top:4px">${SCORES.map(v=>`<span class="hm-key ${SCLS[v]}" style="margin-left:0"></span>${T(v)} ${n[v]}`).join(' &nbsp; ')}</div>`;}
/* Tracker: the starred actions of one month with plan and result, and the track record of every action that was ever starred */
function renderTrack(){const now=[],later=[],rows=new Map();let yes=0,no=0;
S.pillars.forEach((p,i)=>{const x=starAt(p,month);if(x)now.push([p,i,x]);else if(lastStar(p,month))later.push(i);
MON.forEach((_,m)=>{const y=starAt(p,m);if(!y)return;const id=i+':'+y.i;if(!rows.has(id))rows.set(id,{p:p,i:i,k:y.i,m:{},yes:0,no:0});const q=rows.get(id);q.m[m]=y;if(y.done==='Reached'){q.yes++;yes++;}else if(y.done){q.no++;no++;}});});
$('hm-trk').innerHTML=`<div class="hm-th"><h2>${T('Action plans')}</h2><select class="hm-sel" id="hm-tmonth" aria-label="${T('Month of the action plans')}">${MON.map((_,m)=>`<option value="${m}"${m===month?' selected':''}>${mlab(m)}</option>`).join('')}</select></div>
${now.length?'<ul class="hm-tp">'+now.map(([p,i,x])=>`<li><button type="button" class="hm-lnk" data-a="open" data-p="${i}">${esc(p.actions[x.i].text)}</button> <span class="hm-muted">· ${esc(pn(i))}</span>
<textarea class="hm-in hm-txt" rows="1" data-plan="${i}" maxlength="${PLANMAX}" aria-label="${T('Action plan for {0}',esc(p.actions[x.i].text))}" placeholder="${T('Action plan for {0}, ideally quantifiable',mlab(month))}">${esc(x.plan)}</textarea>${doneBtns(i,x)}</li>`).join('')+'</ul>':`<p class="hm-muted">${T('No starred actions for {0} yet. Star one action per pillar to focus on it this month.',mlab(month))}</p>`}
${later.length?`<button type="button" class="hm-btn" data-a="keepall">${later.length===1?T('Keep the earlier star of 1 more pillar'):T('Keep the earlier star of {0} more pillars',later.length)}</button>`:''}
${rows.size?`<h3>${T('Track record')} <span class="hm-muted">${yes+no?T('{0} reached, {1} not reached',yes,no):T('no results yet')}</span></h3><ul class="hm-tr">${[...rows.values()].map(q=>`<li><div><b>${esc(q.p.actions[q.k].text)}</b> <span class="hm-muted">· ${esc(pn(q.i))}${q.yes+q.no?' · '+T('{0} of {1} reached',q.yes,q.yes+q.no):''}</span></div><div class="hm-ts">${MON.map((n,m)=>{const y=q.m[m];if(!y)return `<i aria-hidden="true">${ini(m)}</i>`;const t=`${mlab(m)}: ${T(y.done||'no result yet')}${y.plan.trim()?'. '+y.plan:''}`;return `<button type="button" class="${y.done==='Reached'?'yes':y.done?'no':'open'}${m===month?' cur':''}" data-a="tmonth" data-m="${m}" title="${esc(t)}" aria-label="${esc(t)}">${y.done==='Reached'?'\u2713':y.done?'\u2717':'\u2605'}</button>`;}).join('')}</div></li>`).join('')}</ul><p class="hm-muted">${T('\u2713 reached, \u2717 not reached, \u2605 starred, no result yet. Click one to see the plan of that month.')}</p>`:''}`;
for(const t of $('hm-trk').querySelectorAll('.hm-txt'))fit(t);}
/* The change log is stored in English and translated when shown */
function logText(e){const k=e.k.split(':')[0],w=e.w;let m;const P=()=>dn(m[1]).replace(/^Pillar (\d)$/,(_,i)=>T('Pillar {0}',i)),M=t=>{const i=MEN.indexOf(t.slice(0,3));return i<1?t:mlab(t===men(0)?0:i);};
if(k==='text'&&(m=/^([^]*): action (\d+)$/.exec(w)))return T('{0}: action {1}',P(),m[2]);
if(k==='score'&&(m=/^([^]*?): ([^]*), score (\w{3} \d{4})$/.exec(w)))return T('{0}: {1}, score {2}',P(),m[2],M(m[3]));
if(k==='star'&&(m=/^([^]*): spotlight (\w{3} \d{4})$/.exec(w)))return T('{0}: spotlight {1}',P(),M(m[2]));
if(k==='plan'&&(m=/^([^]*?): action plan (\w{3} \d{4}) \(([^]*)\)$/.exec(w)))return T('{0}: action plan {1} ({2})',P(),M(m[2]),m[3]);
if(k==='done'&&(m=/^([^]*?): result (\w{3} \d{4}) \(([^]*)\)$/.exec(w)))return T('{0}: result {1} ({2})',P(),M(m[2]),m[3]);
if(k==='attentionPoint'&&(m=/^([^]*): attention point$/.exec(w)))return T('{0}: attention point',P());
if(k==='event'&&(m=/^Changed in two places: this browser's version was kept, the Drive version of ([^]*) was replaced$/.exec(w)))return T('Changed in two places: this browser\'s version was kept, the Drive version of {0} was replaced',m[1]);
return T(w);}
const logVal=(e,v)=>/^(score|done):/.test(e.k)?T(v):/^name:/.test(e.k)?dn(v):v;
let logShow=40;
function renderLog(){const L=S.log;$('hm-logn').textContent=L.length?'('+L.length+')':'';const box=$('hm-logb');if(!$('hm-log').open){box.innerHTML='';return;}
if(!L.length){box.innerHTML='<p class="hm-muted">'+T('No changes yet. Every edit from now on is listed here.')+'</p>';return;}
let day='',h='';for(let i=L.length-1;i>=0&&L.length-i<=logShow;i--){const e=L[i],d=new Date(e.t),dd=d.toLocaleDateString(LOCALE,{weekday:'short',day:'numeric',month:'short',year:'numeric'});if(dd!==day){h+=(day?'</ul>':'')+`<h3>${esc(dd)}</h3><ul>`;day=dd;}
h+=`<li><span class="hm-muted">${esc(d.toLocaleTimeString(LOCALE,{hour:'2-digit',minute:'2-digit'}))}</span> ${esc(logText(e))}${e.k==='event'?'':`<div class="hm-ch">${e.a.trim()?`<span class="was">${esc(logVal(e,e.a))}</span> `:''}\u2192 <span>${esc(e.b.trim()?logVal(e,e.b):T('(removed)'))}</span></div>`}</li>`;}
box.innerHTML=h+'</ul>'+(L.length>logShow?'<button type="button" class="hm-btn" id="hm-logm">'+T('Show older changes')+'</button>':'');}
function fmt(iso){return new Date(iso).toLocaleString(LOCALE,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});}
const dirty=()=>!!S.updatedAt&&S.updatedAt!==base;
function persist(){clearTimeout(tmr);tmr=null;if(locked||loading)return;if(!S.updatedAt){delLS(key(acct,cid));return;}if(!setLS(key(acct,cid),{base:base,data:S})&&!store)lsBad=true;}
let lsBad=!store;
function touch(){let t=Date.now();if(t<=ts(S.updatedAt))t=ts(S.updatedAt)+1;S.updatedAt=new Date(t).toISOString();clearTimeout(tmr);tmr=setTimeout(persist,200);queueSave();bar();}
function changed(keep){renderGrid();renderChips();renderSum();if(!keep)renderTrack();renderLog();touch();}
/* Everything that depends on the chosen month */
function pickMonth(m){month=m;renderScores();renderSum();renderTrack();renderGrid();}
function renderAll(){$('hm-theme').value=S.theme;renderGrid();renderChips();renderEditor();renderSum();renderTrack();renderLog();renderMenu();bar();}
$('hm-grid').addEventListener('click',e=>{const b=e.target.closest('.hm-c');if(!b)return;if(b.dataset.k==='theme'){go('more');$('hm-theme').focus();return;}const p=+b.dataset.p;if(p!==sel){sel=p;renderEditor();renderGrid();renderChips();}if(phone()){go('score');if(b.dataset.k==='i')$('hm-t'+b.dataset.i).parentNode.scrollIntoView({block:'center'});return;}const f=b.dataset.k==='i'?$('hm-t'+b.dataset.i):$('hm-name');if(f)f.focus();});
$('hm-ov').addEventListener('click',e=>{const b=e.target.closest('.hm-tile');if(!b)return;if(b.dataset.k){go('more');$('hm-theme').focus();return;}sel=+b.dataset.p;renderEditor();renderGrid();renderChips();go('score');});
$('hm-nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v);});
$('hm-ftog').addEventListener('click',e=>{const on=app.classList.toggle('full');e.currentTarget.textContent=on?T('Hide full chart'):T('Show full chart');e.currentTarget.setAttribute('aria-expanded',on);});
$('hm-ed').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('hm-txt')&&e.target.id!=='hm-plan'){e.preventDefault();if(phone())e.target.blur();}});
MQ.addEventListener('change',()=>{renderEditor();chipIn();});
window.addEventListener('resize',fitAll);
$('hm-chips').addEventListener('click',e=>{const b=e.target.closest('.hm-chip');if(!b)return;sel=+b.dataset.p;renderEditor();renderGrid();renderChips();});
$('hm-theme').addEventListener('input',e=>{rec('theme','Theme',S.theme,e.target.value);S.theme=e.target.value;changed();});
function onEd(e){const el=e.target,f=el.dataset.f;if(!f)return;const p=S.pillars[sel],P=p.name.trim()||'Pillar '+(sel+1);
if(f==='text'){if(/[\r\n]/.test(el.value))el.value=el.value.replace(/\s*[\r\n]+\s*/g,' ');fit(el);}
if(f==='text'){const k=+el.dataset.i;rec('text:'+sel+':'+k,P+': action '+(k+1),p.actions[k].text,el.value);p.actions[k].text=el.value;renderScores();}
else if(f==='plan'){fit(el);setPlan(sel,el.value);}
else{rec(f+':'+sel,f==='name'?'Pillar name':P+': attention point',p[f],el.value);p[f]=el.value;}
changed();}
$('hm-ed').addEventListener('input',onEd);
$('hm-ed').addEventListener('change',e=>{if(e.target.id==='hm-month'){pickMonth(+e.target.value);}});
$('hm-ed').addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const p=S.pillars[sel],P=p.name.trim()||'Pillar '+(sel+1),k=+b.dataset.i,a=p.actions[k],t=b.dataset.a;let q='';if(t!=='spot')armStar='';
if(t==='next'){sel=(sel+1)%8;renderEditor();renderGrid();renderChips();window.scrollTo(0,0);return;}
if(t==='month'){pickMonth(+b.dataset.m);q='.hm-m[data-m="'+month+'"]';}
else if(t==='score'){const v=b.dataset.v,o=a.scores[mk(month)]||'';rec('score:'+sel+':'+k+':'+mk(month),P+': '+a.text+', score '+men(month),o,o===v?'':v);if(o===v)delete a.scores[mk(month)];else a.scores[mk(month)]=v;renderScores();changed();q='.hm-seg[data-v="'+v+'"]';}
else if(t==='spot'){const x=starAt(p,month),id=sel+':'+month+':'+k;
if(x&&x.plan.trim()&&armStar!==id){armStar=id;const w=document.createElement('p');w.className='hm-warn';w.textContent=x.i===k?T('Click the star again to remove the spotlight. This also removes the action plan of {0}.',mlab(month)):T('Click the star again to move the spotlight. This also removes the action plan of {0}.',mlab(month));for(const o of document.querySelectorAll('.hm-sc .hm-warn'))o.remove();$('hm-s'+k).append(w);return;}
armStar='';setStar(p,P,x&&x.i===k?null:k);$('hm-star'+k).focus();}
else if(t==='keep'){const v=lastStar(p,month);if(v){setStar(p,P,v.x.i);const f=$('hm-plan');if(f&&!phone())f.focus();}}
else if(t==='done'){setDone(sel,b.dataset.v);const f=$('hm-spot').querySelector('[data-a="done"][data-v="'+b.dataset.v+'"]');if(f)f.focus();}
if(q){const f=$('hm-s'+k).querySelector(q);if(f)f.focus();}});
let armStar='';
function setStar(p,P,k){const M=mk(month),x=starAt(p,month);if(x&&x.plan.trim())rec('plan:'+sel+':'+M,P+': action plan '+men(month)+' ('+p.actions[x.i].text+')',x.plan,'');
rec('star:'+sel+':'+M,P+': spotlight '+men(month),x?p.actions[x.i].text:'',k===null?'':p.actions[k].text);
if(k===null)delete p.stars[M];else p.stars[M]={i:k,plan:'',done:''};renderScores();changed();}
const pname=i=>S.pillars[i].name.trim()||'Pillar '+(i+1);
function setPlan(i,v){const p=S.pillars[i],x=starAt(p,month);if(!x)return;rec('plan:'+i+':'+mk(month),pname(i)+': action plan '+men(month)+' ('+p.actions[x.i].text+')',x.plan,v);x.plan=v;}
function setDone(i,v){const p=S.pillars[i],x=starAt(p,month);if(!x)return;const n=x.done===v?'':v;rec('done:'+i+':'+mk(month),pname(i)+': result '+men(month)+' ('+p.actions[x.i].text+')',x.done,n);x.done=n;renderScores();changed();}
const trk=$('hm-trk');
trk.addEventListener('input',e=>{const t=e.target;if(t.dataset.plan===undefined)return;fit(t);const i=+t.dataset.plan;setPlan(i,t.value);if(i===sel)renderSpot();changed(true);});
trk.addEventListener('change',e=>{if(e.target.id==='hm-tmonth'){pickMonth(+e.target.value);$('hm-tmonth').focus();}});
trk.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.p;
if(a==='open'){sel=i;renderEditor();renderGrid();renderChips();go('score');}
else if(a==='done'){setDone(i,b.dataset.v);const f=trk.querySelector('[data-a="done"][data-p="'+i+'"][data-v="'+b.dataset.v+'"]');if(f)f.focus();}
else if(a==='tmonth'){pickMonth(+b.dataset.m);const s=$('hm-tmonth');s.focus({preventScroll:true});if(phone())window.scrollTo(0,0);else trk.scrollIntoView({block:'nearest'});}
else if(a==='keepall'){S.pillars.forEach((p,j)=>{const l=lastStar(p,month);if(starAt(p,month)||!l)return;p.stars[mk(month)]={i:l.x.i,plan:'',done:''};rec('star:'+j+':'+mk(month),pname(j)+': spotlight '+men(month),'',p.actions[l.x.i].text);});renderScores();changed();}});
$('hm-log').addEventListener('toggle',()=>{logShow=40;renderLog();});
$('hm-logb').addEventListener('click',e=>{if(e.target.id==='hm-logm'){logShow+=200;renderLog();}});
const io=$('hm-io');
function ioArea(val,btns,note){return `<p class="hm-muted" style="margin:10px 0 4px">${note}</p><textarea class="hm-ta" id="hm-iota" rows="6" spellcheck="false">${esc(val)}</textarea><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px">${btns}<span class="hm-muted" id="hm-iomsg"></span></div>`;}
function iomsg(t,err){const m=$('hm-iomsg');if(m){m.textContent=t;m.className=err?'hm-err':'hm-muted';}}
function dl(name,txt,type){try{const u=URL.createObjectURL(new Blob([txt],{type:type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);return true;}catch(e){return false;}}
function copyIO(){const t=$('hm-iota');if(!t)return;t.focus();t.select();const fb=()=>{let ok=false;try{ok=document.execCommand('copy');}catch(e){}iomsg(ok?T('Copied'):T('Selected: press Ctrl+C or Cmd+C'),false);};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t.value).then(()=>iomsg(T('Copied'),false),fb);}else fb();}
function dataJSON(d){d=d||S;const j=x=>JSON.stringify(x);const pil=d.pillars.map(p=>'    {\n      "name": '+j(p.name)+',\n      "attentionPoint": '+j(p.attentionPoint)+',\n      "stars": '+j(p.stars)+',\n      "actions": [\n'+p.actions.map(a=>'        '+j({text:a.text,scores:a.scores})).join(',\n')+'\n      ]\n    }').join(',\n');
return ('{\n  "version": 4,\n  "updatedAt": '+j(d.updatedAt)+',\n  "title": '+j(d.title)+',\n  "theme": '+j(d.theme)+',\n  "pillars": [\n'+pil+'\n  ],\n  "log": ['+(d.log.length?'\n'+d.log.map(x=>'    '+j(x)).join(',\n')+'\n  ':'')+']\n}').replace(/</g,'\\u003c');}
const isEmpty=d=>!d.updatedAt||d.pillars.every(p=>p.actions.every(a=>!a.text.trim()));
function load(txt){let d=null;try{d=JSON.parse(String(txt).trim());}catch(e){d=null;}if(d&&d.version>VER){iomsg(T('This export comes from a newer version of this page. Reload the page first.'),true);return;}if(!valid(d)){iomsg(T('That is not chart data. Paste the full export, starting with {'),true);return;}{const n=norm(d),o=S;n.title=o.title;n.updatedAt=o.updatedAt;n.log=isEmpty(o)?mergeLog(n.log,o.log):o.log;ev(n,'Data imported, replacing what was on the chart');S=n;}sel=0;renderAll();touch();persist();iomsg(T('Loaded.'),false);}
$('hm-exp').addEventListener('click',()=>{const t=dataJSON();const fn='harada-2027-'+(S.title.normalize('NFD').replace(/[^\w]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase()||'chart')+'.json',d=dl(fn,t,'application/json');io.innerHTML=ioArea(t,'<button type="button" class="hm-btn" data-a="copy">'+T('Copy')+'</button>',d?T('Downloaded {0}. The same data is below if you prefer to copy it.',fn):T('Your data as text. Copy it and keep it somewhere safe; paste it into Import data to restore.'));});
$('hm-imp').addEventListener('click',()=>{io.innerHTML=ioArea('','<button type="button" class="hm-btn" data-a="load">'+T('Load')+'</button><label class="hm-btn">'+T('Choose .json file')+'<input type="file" accept=".json,application/json" data-a="file" style="display:none"></label>',T('Paste exported data below, or choose an exported .json file. Loading replaces what is on the chart now.'));});
$('hm-print').addEventListener('click',()=>window.print());
$('hm-reset').addEventListener('click',e=>{const b=e.currentTarget;if(!armed){armed=true;b.textContent=T('Click again to clear this chart');setTimeout(()=>{armed=false;b.textContent=T('Reset');},3000);return;}armed=false;b.textContent=T('Reset');{const o=S;S=blank();S.updatedAt=o.updatedAt;S.title=o.title;S.log=o.log;ev(S,'Chart reset, everything cleared');}sel=0;renderAll();touch();});
io.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(a==='copy')copyIO();else if(a==='load')load($('hm-iota').value);});
io.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.a==='file'&&el.files&&el.files[0]){const r=new FileReader();r.onload=()=>load(String(r.result));r.readAsText(el.files[0]);}});
io.addEventListener('input',e=>{if(e.target.id==='hm-iota')iomsg('',false);});

/* ---------- Google Drive ---------- */
const SCOPE='https://www.googleapis.com/auth/drive.file',APP='harada2027'+TAG,OLDFILE='harada-2027'+TAG+'.json',API='https://www.googleapis.com/';
const PRE='Harada 2027'+(TEST?' TEST':'')+' - ',fname=t=>PRE+t+'.json';
const CID=String(CFG.CLIENT_ID||'').trim(),ready=/\.apps\.googleusercontent\.com$/.test(CID);
let token=null,exp=0,client=null,rev=null,saveT=null,busy=false,again=false,remote=null,armedOut=false,armedDel=false;
let mode=ready?'off':'setup',note='';   /* setup | off | wait | sync | on | expired | offline | conflict | gone | error */
const time=fmt;
function bar(){const t=$('hd-text'),b=$('hd-btns');if(!t)return;const who=me&&me.email?me.email:'';let m='',c='',h='';
const btn=(g,l,p)=>`<button type="button" class="hm-btn${p?' pri':''}" data-g="${g}">${l}</button>`,out=btn('out',T('Disconnect'));
if(mode==='setup'){m=T('Google Drive is not set up yet: add your client ID to config.js. Until then, everything stays in this browser.');c='warn';}
else if(mode==='off'){m=who?T('Connect to load and save your charts ({0}).',who)+(dirty()?' '+T('You have edits that are not in Drive yet.'):''):T('Connect your Google Drive to keep your chart safe and use it on any device.');if(LOG_URL)m+=' '+T('The owner of this page then sees your email address and number of charts, not the content.');c=dirty()?'warn':'';h=btn('connect',T('Connect Google Drive'),1)+(who?out:'');}
else if(mode==='wait'){m=T('Waiting for Google sign-in...');h=btn('connect',T('Try again'),1);}
else if(mode==='sync'){m=T('Syncing with Google Drive...');h=out;}
else if(mode==='on'){const w=who?' ('+who+')':'';m=switching?T('Opening chart...'):dirty()?T('Saving...'):base?T('Saved in Google Drive, {0}',time(base))+w:T('Connected{0}. Your file is created with your first entry.',w);c='ok';h=out;}
else if(mode==='expired'){m=T('Google sign-in expired.')+' '+(dirty()?T('Your latest edits are kept in this browser: reconnect to save them.'):T('Reconnect to keep saving.'));c='warn';h=btn('connect',T('Reconnect'),1)+out;}
else if(mode==='offline'){m=T('No connection to Google Drive. Edits are kept in this browser and saved when you are back online.');c='warn';h=btn('retry',T('Retry now'));}
else if(mode==='conflict'){m=T('This chart was changed in two places. Drive version: {0}. This browser: {1}. Which one do you want to keep? Export data first if you are not sure.',remote.updatedAt?time(remote.updatedAt):T('unknown date'),time(S.updatedAt));c='warn';h=btn('theirs',T('Keep Drive version'))+btn('mine',T('Keep this browser\'s version'));}
else if(mode==='gone'){m=T('The file of this chart is no longer in your Google Drive. Do you want to save it again, or remove it here too?');c='warn';h=(S.updatedAt?btn('again',T('Save it again'),1):'')+btn('drop',T('Remove it here'));}
else if(mode==='error'){m=note;c='bad';h=(token?btn('retry',T('Retry')):btn('connect',T('Connect Google Drive'),1))+(who?out:'');}
if(locked){m=T('Your chart was saved by a newer version of this page. Nothing was changed. Reload the page to get the latest version (this can take 10 minutes after an update).');c='bad';h=btn('reload',T('Reload'),1);}
if(lsBad)m+=' '+T('This browser blocks local storage, so edits are lost on reload unless they are saved in Drive.');
if(TEST&&LOG_SET&&!LOG_URL)m+=' '+T('The LOG_URL in config.js is not a valid Apps Script address, so logging is off.');
if(t.textContent!==m)t.textContent=m;$('hd').className=c;if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h;}
$('hd-title').textContent=dt(S.title);$('hm-ptitle').textContent=dt(S.title);document.title=(TEST?'TEST - ':'')+dt(S.title)+' - '+T('2027 Harada chart');
const w=app.querySelector('.hm-wrap'),off=switching||loading;if(w.inert!==off){w.inert=off;w.classList.toggle('busy',off);}
const can=canMenu();if($('hd-pan').dataset.can!==String(can))renderMenu();}
function set(m,n){mode=m;note=n||'';bar();}

/* ---------- Chart menu ---------- */
const canMenu=()=>!!token&&mode==='on'&&!switching&&!locked;
function renderMenu(){const p=$('hd-pan'),can=canMenu();p.dataset.can=String(can);if(p.hidden){p.innerHTML='';return;}
const keep=$('hd-new')?$('hd-new').value:'',L=charts.some(c=>c.id===cid)?charts:[{id:cid,title:S.title},...charts],no=can?'':' disabled';
p.innerHTML=`<div class="hd-list" role="group" aria-label="${T('Your charts')}">${L.map(c=>`<button type="button" class="hd-ch${c.id===cid?' on':''}" data-m="open" data-id="${esc(c.id)}"${c.id===cid?' aria-current="true"':no}>${esc(dt(c.id===cid?S.title:c.title))}</button>`).join('')}</div>
${can?'':`<p class="hm-muted">${T('Connect Google Drive to add, switch or delete charts.')}</p>`}
<div class="hd-form"><label class="hm-lbl" for="hd-new">${T('New chart')}</label><input class="hm-in" id="hd-new" maxlength="60" placeholder="${T('Title, e.g. Career 2027')}" value="${esc(keep)}"${no}><button type="button" class="hm-btn pri" data-m="new"${no}>${T('Create')}</button></div>
<div class="hd-form"><label class="hm-lbl" for="hd-ren">${T('Title of this chart')}</label><input class="hm-in" id="hd-ren" maxlength="60" value="${esc(dt(S.title))}"><button type="button" class="hm-btn" data-m="ren">${T('Rename')}</button></div>
<div class="hd-foot"><button type="button" class="hm-btn" data-m="del"${can&&cid?'':' disabled'}>${T('Delete this chart')}</button><button type="button" class="hm-btn" data-m="close">${T('Close')}</button></div><p id="hd-say" class="hm-muted" role="status"></p>`;armedDel=false;}
function say(t){const e=$('hd-say');if(e)e.textContent=t;}
function menu(open){$('hd-pan').hidden=!open;$('hd-menu').setAttribute('aria-expanded',open);renderMenu();if(open&&canMenu())refresh();}
async function refresh(){const t=token;try{const L=await list();if(token!==t||!L.length)return;const old=JSON.stringify(charts);charts=L;setCur();if(JSON.stringify(L)!==old&&!(document.activeElement&&$('hd-pan').contains(document.activeElement)&&document.activeElement.tagName==='INPUT'))renderMenu();}catch(e){}}
function uniq(t){const low=x=>dt(x).toLowerCase(),have=new Set(charts.map(c=>low(c.title)));let x=t,n=2;while(have.has(low(x)))x=t.slice(0,54)+' ('+n+++')';return x;}
function rename(v){const t=titleOf(v);if(t===S.title||t===dt(S.title)){say('');return;}rec('title','Chart title',S.title,t);S.title=t;const e=charts.find(c=>c.id===cid);if(e&&!token)e.title=t;renderLog();touch();renderMenu();say(T('Renamed.'));}
$('hd-menu').addEventListener('click',()=>menu($('hd-pan').hidden));
$('hd-pan').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;const m=b.dataset.m;if(m!=='del')armedDel=false;
if(m==='close'){menu(false);$('hd-menu').focus();}
else if(m==='open'){if(b.dataset.id===cid)menu(false);else openChart(b.dataset.id).then(ok=>{if(ok)menu(false);});}
else if(m==='new'){const v=one($('hd-new').value);if(!v){say(T('Type a title first.'));$('hd-new').focus();return;}$('hd-new').value='';addChart(v).then(ok=>{if(ok)menu(false);});}
else if(m==='ren')rename($('hd-ren').value);
else if(m==='del'){if(!armedDel){armedDel=true;b.textContent=T('Click again to delete {0}','"'+dt(S.title)+'"');say(T('The file moves to the bin of your Google Drive, where you can restore it for 30 days.'));return;}armedDel=false;deleteChart().then(ok=>{if(ok)menu(false);});}});
$('hd-pan').addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);$('hd-menu').focus();}
if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();const b=$('hd-pan').querySelector(e.target.id==='hd-new'?'[data-m="new"]':'[data-m="ren"]');if(!b.disabled)b.click();}});

/* ---------- Drive calls ---------- */
class Gone extends Error{}
async function call(path,opt){opt=opt||{};let res;
try{res=await fetch(API+path,{...opt,cache:'no-store',headers:{...(opt.headers||{}),Authorization:'Bearer '+token}});}catch(e){const x=new Error('offline');x.kind='offline';throw x;}
if(res.ok)return res;let why='';try{const e=(await res.json()).error;why=e.message||'';}catch(e){}
const x=new Error(why||('HTTP '+res.status));x.status=res.status;x.kind=res.status===401?'expired':(res.status===429||res.status>=500)?'offline':'error';throw x;}
const missing=()=>Object.assign(new Error('not found'),{status:404,kind:'error'});
function fail(e){if(e instanceof Gone)return;
if(e.newer){locked=true;bar();}
else if(e.unreadable)set('error',T('The file of this chart cannot be read, so nothing was overwritten. Restore an older version in Google Drive (right-click the file, File information, Manage versions), then retry.'));
else if(e.kind==='expired'){token=null;try{sessionStorage.removeItem('harada-token'+TAG);}catch(x){}set('expired');}
else if(e.kind==='offline')set('offline');
else if(e.status===404){rev=null;set('gone');}
else if(e.kind==='error')set('error',T('Google Drive answered: {0}',e.message));
else set('error',T('Something went wrong on this page: {0}',e.message));}
/* The charts of this account, oldest first. The title is kept in the file description, so listing needs no downloads. */
async function list(){const q=encodeURIComponent("appProperties has { key='app' and value='"+APP+"' } and trashed=false");
const j=await(await call('drive/v3/files?q='+q+'&orderBy=createdTime&pageSize=100&fields=files(id,name,description)')).json();
return(j.files||[]).map(f=>{const n=String(f.name||'');return{id:String(f.id),title:titleOf(f.description||(n===OLDFILE?'':n.startsWith(PRE)?n.slice(PRE.length).replace(/\.json$/i,''):n))};});}
const meta=async id=>(await call('drive/v3/files/'+encodeURIComponent(id)+'?fields=headRevisionId,trashed')).json();
async function pull(id){const t=await(await call('drive/v3/files/'+encodeURIComponent(id)+'?alt=media')).text();let d=null;try{d=JSON.parse(t);}catch(e){}
if(d&&d.version>VER){const x=new Error('newer');x.newer=true;throw x;}
if(!valid(d)){const x=new Error('unreadable');x.unreadable=true;throw x;}return norm(d);}
const patchMeta=(id,o)=>call('drive/v3/files/'+encodeURIComponent(id)+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});
async function create(d){const B='harada'+Math.random().toString(36).slice(2);
return(await call('upload/drive/v3/files?uploadType=multipart&fields=id,headRevisionId',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+B},body:'--'+B+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name:fname(d.title),description:d.title,mimeType:'application/json',appProperties:{app:APP}})+'\r\n--'+B+'\r\nContent-Type: application/json\r\n\r\n'+dataJSON(d)+'\r\n--'+B+'--'})).json();}

/* Compare this browser with Drive, then load, save or ask. Never overwrites a Drive version this browser has not seen. */
async function sync(){if(locked||!token||mode==='conflict'||mode==='gone')return;if(busy){again=true;return;}busy=true;clearTimeout(saveT);const t=token;let c=cid;
const ok=()=>{if(token!==t||cid!==c)throw new Gone();};
try{if(mode!=='on')set('sync');
if(!cid){const L=await list();ok();charts=L;if(L.length){delLS(key(acct,''));cid=c=L[0].id;rev=null;setCur();}}
if(cid){const m=await meta(cid);ok();if(m.trashed)throw missing();
if(!rev||m.headRevisionId!==rev){const d=await pull(cid);ok();rev=m.headRevisionId;
if(d.updatedAt!==S.updatedAt||loading){if(!dirty()){S=d;base=d.updatedAt;loading=false;const e=charts.find(x=>x.id===cid);if(e&&e.title!==d.title){e.title=d.title;setCur();}persist();renderAll();}
else if(d.updatedAt!==base){remote=d;set('conflict');return;}}
else{base=S.updatedAt;loading=false;persist();}}}
if(dirty()){const sent=S.updatedAt,title=S.title;
if(cid){const j=await(await call('upload/drive/v3/files/'+encodeURIComponent(cid)+'?uploadType=media&fields=id,headRevisionId',{method:'PATCH',headers:{'Content-Type':'application/json'},body:dataJSON()})).json();ok();rev=j.headRevisionId||null;base=sent;persist();
const e=charts.find(x=>x.id===cid);if(e&&e.title!==title){await patchMeta(cid,{name:fname(title),description:title});ok();e.title=title;setCur();renderMenu();}}
else{const j=await create(S);ok();delLS(key(acct,''));cid=c=String(j.id);rev=j.headRevisionId||null;base=sent;charts=[...charts,{id:cid,title:title}];setCur();persist();renderMenu();logConn();}}
set('on');}
catch(e){fail(e);}
finally{busy=false;if(again||(mode==='on'&&dirty())){again=false;queueSave();}}}
function queueSave(){if(locked||!token||['conflict','setup','error','gone'].includes(mode))return;clearTimeout(saveT);saveT=setTimeout(sync,1200);}

/* ---------- Several charts ---------- */
/* Wait until the open chart is fully saved, so a switch can never lose edits */
async function settle(){for(let i=0;i<60;i++){if(!token||mode!=='on'&&mode!=='sync')return false;if(!busy&&!dirty())return true;if(!busy)sync();await new Promise(r=>setTimeout(r,200));}return false;}
async function swap(work){if(!canMenu())return false;switching=true;bar();let done=false;
try{if(!await settle()){say(T('Your last edits are not saved yet, so nothing was changed. Try again in a moment.'));return false;}
busy=true;const t=token;await work(()=>{if(token!==t)throw new Gone();});done=true;}
catch(e){if(e.newer)say(T('That chart was saved by a newer version of this page. Reload the page first.'));
else if(e.unreadable)say(T('The file of that chart cannot be read, so it was not opened.'));
else if(e.status===404){say(T('That chart is no longer in your Google Drive.'));setTimeout(refresh,0);}
else fail(e);}
finally{busy=false;switching=false;if(done)renderAll();else bar();if(token&&mode==='on'&&dirty())queueSave();}
return done;}
function show(id,d,b,r){cid=id;S=d;base=b;rev=r||null;remote=null;loading=false;sel=0;setCur();persist();}
async function loadInto(id,ok){const m=await meta(id);ok();if(m.trashed)throw missing();const d=await pull(id);ok();const c=slot(acct,id);
if(c&&c.data.updatedAt&&c.data.updatedAt!==c.base&&c.data.updatedAt!==d.updatedAt){show(id,c.data,c.base,m.headRevisionId);if(d.updatedAt!==c.base){remote=d;mode='conflict';}}
else show(id,d,d.updatedAt,m.headRevisionId);
const e=charts.find(x=>x.id===id);if(e)e.title=S.title;}
const openChart=id=>id===cid?Promise.resolve(true):swap(ok=>loadInto(id,ok));
function fresh(title,from){const d=from||blank();d.title=uniq(titleOf(title));ev(d,from?'Chart saved from this browser':'Chart created');d.updatedAt=new Date().toISOString();return d;}
const addChart=(title,from)=>swap(async ok=>{const d=fresh(title,from),j=await create(d);ok();charts=[...charts,{id:String(j.id),title:d.title}];show(String(j.id),d,d.updatedAt,j.headRevisionId);logConn();});
const deleteChart=()=>swap(async ok=>{const id=cid,next=charts.find(c=>c.id!==id);if(next)await loadInto(next.id,ok);
await patchMeta(id,{trashed:true});ok();charts=charts.filter(c=>c.id!==id);delLS(key(acct,id));if(!next)show('',blank(),'',null);else setCur();logConn();});

/* Connection log for the owner of the page: email address and number of charts, at most once a day unless the number changes. Never titles or content. */
function logConn(){if(!LOG_URL||!acct||!me||!me.email||!getLS('notice'))return;const n=charts.length,day=new Date().toISOString().slice(0,10),k='logged:'+acct,p=getLS(k);if(p&&p.d===day&&p.n===n)return;
fetch(LOG_URL,{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({email:me.email,charts:n,site:TEST?'test':'live'})}).then(()=>setLS(k,{d:day,n:n}),()=>{});}

/* ---------- Sign in and out ---------- */
async function start(tok,until){if(locked){bar();return;}token=tok;exp=until;rev=null;remote=null;set('sync');const t=token,ok=()=>{if(token!==t)throw new Gone();};let extra=null;
try{const u=(await(await call('drive/v3/about?fields=user(permissionId,emailAddress)')).json()).user;ok();const L=await list();ok();
persist();const id=String(u.permissionId);
if(id!==acct){acct=id;cid='';sel=0;loading=false;const p=slot(id,'');S=p?p.data:blank();base=p?p.base:'';}
me={id:id,email:u.emailAddress||''};setLS('me',me);charts=L;
/* Edits made without an account: the first chart of this account, or an extra chart if it already has some */
const an=slot('','');if(an&&an.data.updatedAt){if(!L.length&&!S.updatedAt){S=an.data;base='';persist();delLS(key('',''));}else extra=an.data;}
if(!cid&&S.updatedAt&&L.length){delLS(key(id,''));cid=L[0].id;}           /* saved by the version with one chart per account */
else if(L.length&&(!cid||!dirty()&&!L.some(c=>c.id===cid))){if(cid)delLS(key(id,cid));const w=cur();cid=L.some(c=>c.id===w)?w:L[0].id;const c=slot(id,cid);S=c?c.data:blank();base=c?c.base:'';loading=!c;sel=0;}
setCur();persist();renderAll();
try{sessionStorage.setItem('harada-token'+TAG,JSON.stringify({t:token,e:exp,id:id}));}catch(e){}
if(busy){again=true;while(busy)await new Promise(r=>setTimeout(r,50));ok();}
await sync();ok();
if(extra&&mode==='on'&&await addChart(extra.title,extra))delLS(key('',''));
if(mode==='on')logConn();}catch(e){fail(e);}}
function connect(){if(!ready)return;if(LOG_URL)setLS('notice',true);
if(!(window.google&&google.accounts&&google.accounts.oauth2)){set('error',T('The Google sign-in script did not load. Check your connection or ad blocker, then reload the page.'));return;}
if(!client)client=google.accounts.oauth2.initTokenClient({client_id:CID,scope:SCOPE,include_granted_scopes:false,
callback:r=>{if(r.error||!r.access_token){set('error',T('Google sign-in failed: {0}.',r.error_description||r.error||T('no access given')));return;}
if(!google.accounts.oauth2.hasGrantedAllScopes(r,SCOPE)){set('error',T('Drive access was not ticked on the Google screen. Connect again and allow it.'));return;}
/* Refuse a pass that can do more than reach this app's own files, whatever the reason */
if(String(r.scope||'').split(/\s+/).some(x=>x&&x!==SCOPE&&!/^(openid|email|profile|https:\/\/www\.googleapis\.com\/auth\/userinfo\.(email|profile))$/.test(x))){set('error',T('Google gave this page more access than it needs, so the sign-in was refused. Tell the owner of this page.'));return;}
start(r.access_token,Date.now()+(+r.expires_in||3600)*1000);},
error_callback:e=>{if(e&&e.type==='popup_failed_to_open')set('error',T('Your browser blocked the Google window. Allow pop-ups for this site and try again.'));else set(token?'on':acct&&exp?'expired':'off');}});
set('wait');client.requestAccessToken({prompt:'',login_hint:me&&me.email||undefined});}
function disconnect(){persist();if(dirty()&&!armedOut){armedOut=true;$('hd-text').textContent=T('You have edits that are not in Drive yet. They stay in this browser for when you reconnect. Click Disconnect again to continue.');setTimeout(()=>{armedOut=false;bar();},6000);return;}
armedOut=false;clearTimeout(saveT);
/* Remove the browser copies of this account, except charts with edits that are not in Drive yet */
if(store&&acct){const p=LS+'data:'+acct;for(const k of Object.keys(store))if(k===p||k.startsWith(p+':')){const x=getLS(k.slice(LS.length));if(!x||!x.data||x.data.updatedAt===x.base||!x.data.updatedAt)store.removeItem(k);}delLS('list:'+acct);delLS('cur:'+acct);delLS('logged:'+acct);}
token=null;exp=0;rev=remote=null;me=null;acct=cid='';charts=[];loading=false;delLS('me');try{sessionStorage.removeItem('harada-token'+TAG);sessionStorage.removeItem('harada-cur'+TAG);}catch(e){}
const c=slot('','');S=c?c.data:blank();base=c?c.base:'';sel=0;mode='off';renderAll();}
$('hd-btns').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const g=b.dataset.g;
if(g==='reload')location.reload();else if(g==='connect')connect();else if(g==='out')disconnect();else if(g==='retry'){mode='sync';sync();}
else if(g==='theirs'){S=remote;base=S.updatedAt;remote=null;persist();mode='on';renderAll();sync();}
else if(g==='mine'){base=remote.updatedAt;S.log=mergeLog(S.log,remote.log);ev(S,'Changed in two places: this browser\'s version was kept, the Drive version of '+(base?time(base):'unknown date')+' was replaced');remote=null;mode='on';touch();persist();renderAll();sync();}
else if(g==='again')saveAgain();
else if(g==='drop'){delLS(key(acct,cid));charts=charts.filter(c=>c.id!==cid);const n=charts[0];S=blank();base='';cid=n?n.id:'';rev=null;loading=!!n;sel=0;setCur();mode='sync';renderAll();sync().then(logConn);}});
/* The file was deleted in Drive: store this chart as a new file. If that fails, nothing changes here. */
async function saveAgain(){const id=cid,b=base;charts=charts.filter(c=>c.id!==id);base=S.updatedAt;mode='on';
if(await addChart(S.title,norm(JSON.parse(dataJSON()))))delLS(key(acct,id));else if(cid===id){base=b;persist();if(mode==='on')set('gone');}}
const check=()=>{if(token&&Date.now()>exp-30000){fail({kind:'expired'});return;}if(token&&(mode==='on'||mode==='offline')&&!busy)sync();};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check();else{persist();if(token&&dirty()&&mode==='on')sync();}});
window.addEventListener('online',check);
window.addEventListener('pagehide',persist);
setInterval(()=>{if(mode==='offline'||(token&&Date.now()>exp-30000))check();},30000);
window.addEventListener('beforeunload',e=>{persist();if(token&&!locked&&!leaving&&dirty()){e.preventDefault();e.returnValue='';}});
/* another tab of this site saved something in this chart: follow it if this tab has no edits of its own */
window.addEventListener('storage',e=>{if(e.key!==LS+key(acct,cid)||!e.newValue)return;const c=slot(acct,cid);if(!c||mode==='conflict'||tmr||switching)return;
if(ts(c.data.updatedAt)>ts(S.updatedAt)){S=c.data;base=c.base;loading=false;renderAll();}else if(c.data.updatedAt===S.updatedAt&&c.base!==base){base=c.base;bar();}});
if(TEST)app.classList.add('test');
{const f=$('ft-t'),p=$('ft-p');if(f)f.textContent=T('Your charts are stored in your own Google Drive and in this browser.')+(LOG_URL?' '+T('The owner of this page can see your email address and number of charts, not the content.'):'');if(p){p.textContent=T('Privacy policy');p.href=BASE+(LANG==='nl'?'nl/':'')+'privacy.html';}}
/* Switching language opens the other page. Edits, sign-in and the place where you were come along. */
let leaving=false;
$('hd-lang').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(a.dataset.l===LANG){e.preventDefault();return;}persist();leaving=!!store;try{localStorage.setItem('harada-lang',a.dataset.l);sessionStorage.setItem('harada-view'+TAG,JSON.stringify({v:app.dataset.v,s:sel,m:month}));}catch(x){}});
let view='chart';try{const w=JSON.parse(sessionStorage.getItem('harada-view'+TAG)||'null');sessionStorage.removeItem('harada-view'+TAG);if(w){view=['chart','score','plans','more'].includes(w.v)?w.v:view;sel=w.s>=0&&w.s<8?w.s:0;month=w.m>=0&&w.m<MON.length?w.m:month;}}catch(e){}
go(view);
renderAll();
if(ready){try{const k=JSON.parse(sessionStorage.getItem('harada-token'+TAG)||'null');if(k&&k.id===acct&&k.e>Date.now()+60000)start(k.t,k.e);}catch(e){}}
})();
