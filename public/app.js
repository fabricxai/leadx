// ═══════════════════════════════════════════════════
//  LeadX v3 — Complete Interactive Controller
// ═══════════════════════════════════════════════════

// ── STATE ────────────────────────────────────────
const STATE = {
  leads: 47, pipeline: 2400000, winRate: 34, wonDeals: 3,
  notes: [], hunterHistory: null, currentView: 'dashboard',
  kanbanFilter: 'all', signalFilter: 'all', sortCol: null, sortDir: 1,
  countdownBase: { primark: 38, asos: 62, hm: 90 },
  countdownStart: Date.now()
};

// ── LOGIN ────────────────────────────────────────
const DEMO_CREDENTIALS = { email: 'demo@leadx.ai', password: 'demo1234' };

function fillDemoLogin(){
  document.getElementById('login-email').value = DEMO_CREDENTIALS.email;
  document.getElementById('login-password').value = DEMO_CREDENTIALS.password;
  document.getElementById('login-error').style.display = 'none';
}

function handleLogin(e){
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const remember = document.getElementById('login-remember').checked;
  const errorBox = document.getElementById('login-error');

  if(email === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password){
    errorBox.style.display = 'none';
    if(remember) localStorage.setItem('leadx_auth','1');
    document.body.classList.remove('logged-out');
    setTimeout(()=>toast('success','Welcome back','Signed in to the LeadX demo workspace.'),400);
  } else {
    errorBox.style.display = 'flex';
  }
  return false;
}

function logout(){
  localStorage.removeItem('leadx_auth');
  document.body.classList.add('logged-out');
  document.getElementById('login-password').value = '';
}

// ── SIDEBAR ──────────────────────────────────────
function toggleSidebar(){
  const sb = document.getElementById('sidebar');
  if(window.innerWidth <= 768){
    sb.classList.toggle('mobile-open');
  } else {
    sb.classList.toggle('collapsed');
  }
}

// ── VIEW NAVIGATION ──────────────────────────────
const BREADCRUMBS = {
  dashboard:'Dashboard',leads:'All Leads',signals:'Signal Feed',
  analytics:'Analytics',outreach:'Outreach',contacts:'Contacts',
  compliance:'Compliance',settings:'Settings'
};

function switchView(name, navEl) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = document.getElementById('view-'+name);
  if(el) el.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if(navEl){
    navEl.classList.add('active');
  } else {
    document.querySelectorAll('.nav-item').forEach(n => {
      if(n.getAttribute('onclick')&&n.getAttribute('onclick').includes("'"+name+"'")) n.classList.add('active');
    });
  }
  const bc = document.getElementById('breadcrumb');
  bc.innerHTML = `<span>LeadX</span><span class="breadcrumb-sep">›</span><span class="cur">${BREADCRUMBS[name]||name}</span>`;
  STATE.currentView = name;
  hideSearchResults();
  closeDropdowns();
  if(window.innerWidth <= 768) document.getElementById('sidebar').classList.remove('mobile-open');
}

// ── HUNTER PANEL ─────────────────────────────────
function openHunter(){
  document.getElementById('hunterPanel').classList.remove('hidden');
  document.getElementById('h-toggle').classList.add('hidden');
}
function closeHunter(){
  document.getElementById('hunterPanel').classList.add('hidden');
  document.getElementById('h-toggle').classList.remove('hidden');
}
function hunterContext(lead){
  openHunter();
  const ctxLabels={primark:'Primark Sourcing Ltd.',inditex:'Inditex / Zara',hm:'H&M Global Sourcing',next:'Next plc. Sourcing',asos:'ASOS Sustainability',ms:"M&S Clothing",gap:'GAP Inc.',ca:'C&A Global',target:'Target Corporation',uniqlo:'Uniqlo Sourcing',walmart:'Walmart George',vertex:'Vertex Apparel',boohoo:'Boohoo Group',aldi:'ALDI UK Sourcing',outreach:'All Active Leads','primark-reply':'Primark Reply — Ramona Khalid'};
  const label=ctxLabels[lead]||lead;
  document.getElementById('hp-ctx-val').innerHTML=`${label} <svg class="ic" width="10" height="10"><use href="#ic-chevron-down"/></svg>`;
  const actions={primark:'brief',inditex:'whatsapp',asos:'brief',hm:'email',next:'email','primark-reply':'whatsapp',outreach:'rank'};
  setTimeout(()=>hunterAction(actions[lead]||'brief'),300);
}

// ── HUNTER MESSAGING ─────────────────────────────
const HUNTER_RESPONSES={
  brief:{tool:'building attack dossier...',text:`<strong>Primark Sourcing Ltd. — Strike Package</strong><br><br><strong>Decision Chain:</strong> Ramona Khalid (Compliance) → Michael Torres (Head of Sourcing) → Sarah Nolan (VP Buying)<br><br><strong>Pain Point:</strong> SS2027 BSCI audit must complete by April 1. Primark has 3 open factory slots. Your BSCI + WRAP certification puts you in the top tier.<br><br><strong>Your Edge:</strong> Delta Textiles holds BSCI, SA8000, and WRAP — no competitor in your tier has all three active simultaneously.<div class="dossier" style="margin-top:10px"><div class="dos-title"><svg class="ic" width="8" height="8"><use href="#ic-zap"/></svg> RECOMMENDED ACTION</div><div class="dos-row"><div class="dl">Channel</div><div class="dv">WhatsApp → follow with email</div></div><div class="dos-row"><div class="dl">Timing</div><div class="dv">Contact within next 4 hours</div></div><div class="dos-row"><div class="dl">Hook</div><div class="dv">"Your SS2027 BSCI window..."</div></div><div class="dos-actions"><div class="da-btn da-fire" onclick="hunterAction('whatsapp')">Draft WhatsApp</div><div class="da-btn da-line" onclick="hunterAction('email')">Draft Email</div></div></div>`},
  whatsapp:{tool:'generating WhatsApp message...',text:`<strong>WhatsApp Draft — Ramona Khalid, Primark</strong><br><br><em style="color:var(--s500);font-size:11px">Message (English + auto-translates to Bengali if needed):</em><br><br>Hi Ramona,<br><br>Delta Textiles Ltd. — Gazipur, Bangladesh. Active BSCI, SA8000, and WRAP certification. Capacity: 450K units/month (T-shirt, knitwear, denim).<br><br>I see Primark's SS2027 factory approval window is open. I'd like to submit our compliance package for review — we can meet your deadline comfortably.<br><br>Rafiqul Karim · VP Sales · +880 1712-XXXXXX<div class="dossier" style="margin-top:10px"><div class="dos-title"><svg class="ic" width="8" height="8"><use href="#ic-send"/></svg> SEND OPTIONS</div><div class="dos-row"><div class="dl">Contact</div><div class="dv">+44 7911 XXXXXX (Ramona)</div></div><div class="dos-row"><div class="dl">Best time</div><div class="dv">Now — she's active</div></div><div class="dos-actions"><div class="da-btn da-fire" onclick="confirmSend('whatsapp','primark')">Confirm Send</div><div class="da-btn da-line" onclick="hunterAction('edit')">Edit First</div></div></div>`},
  email:{tool:'composing email...',text:`<strong>Subject:</strong> Delta Textiles | BSCI-Certified Supplier | SS2027 Factory List<br><br><strong>Preview:</strong><br>Hi Ramona, I'm reaching out because your SS2027 supplier approval window is open and Delta Textiles is an excellent match for your compliance requirements. We hold active BSCI, SA8000, and WRAP certification with 450K units/month capacity...<br><br><em style="color:var(--s500);font-size:11px">Full 4-paragraph email drafted — references BSCI certificate number, capacity sheet, and proposes 15-min call.</em><div class="dossier" style="margin-top:10px"><div class="dos-actions"><div class="da-btn da-fire" onclick="confirmSend('email','primark')">Send Email</div><div class="da-btn da-line" onclick="toast('info','Copied','Paste into your email client')">Copy Draft</div></div></div>`},
  rank:{tool:'ranking 47 leads by strike potential...',text:`<strong>Top 3 Strike Targets — Today</strong><br><br><strong>#1 Primark (94/A)</strong> — Act within 24h. BSCI window + active decision maker. 38 days left.<br><br><strong>#2 Inditex/Zara (89/A)</strong> — RFQ closes in ~5 days. Push WhatsApp sequence now.<br><br><strong>#3 ASOS (86/A)</strong> — Book compliance audit slot this week before quota fills.<br><br><em style="color:var(--s500);font-size:11px">Next tier: M&S (87), H&M (78), Next plc. (71), Walmart George (77).</em><div class="dossier" style="margin-top:10px"><div class="dos-actions"><div class="da-btn da-fire" onclick="hunterContext('primark')">Strike Primark Now</div><div class="da-btn da-line" onclick="switchView('signals',null)">View All Signals</div></div></div>`},
  edit:{tool:'ready to edit...',text:`Message editing mode activated. The draft is now in your clipboard — paste into WhatsApp Web, edit as needed, then send. Or tell me what changes you want and I'll redraft it.`}
};

const GENERIC_RESPONSES=[
  {tool:'analyzing pipeline...',text:`Based on your query, <strong>Primark</strong> remains the top priority — BSCI window in 38 days. Inditex RFQ is the urgent secondary. Shall I draft outreach for both?`},
  {tool:'scanning signals...',text:`I found 3 relevant matches. The highest-priority signal is the Primark compliance window closing in 38 days. Want me to generate a strike plan?`},
  {tool:'researching buyer...',text:`Interesting signal. I'll monitor that buyer and alert you when the window opens. Based on their compliance profile, expect a <strong>BSCI requirement</strong> as the primary qualifier.`},
  {tool:'cross-referencing database...',text:`Your pipeline currently shows <strong>$${(STATE.pipeline/1000000).toFixed(1)}M</strong> in potential value across ${STATE.leads} leads. The bottleneck is conversion from Engaged → Demo stage at 38%. Want tactics to improve that?`}
];

function addHunterMessage(html, type='h'){
  const msgs=document.getElementById('hp-msgs');
  const el=document.createElement('div');
  el.className=type==='u'?'msg-u':'msg-h';
  el.style.animation='fadein .3s ease';
  if(type==='u'){
    el.innerHTML=`<div class="msg-bub bub-u">${html}</div>`;
  } else {
    el.innerHTML=`<div class="h-av-sm"><svg class="ic" width="8" height="8"><use href="#ic-target"/></svg></div><div class="msg-bub bub-h">${html}</div>`;
  }
  msgs.appendChild(el);
  msgs.scrollTop=msgs.scrollHeight;
  // Persist history
  STATE.hunterHistory = msgs.innerHTML;
  return el;
}

function hunterAction(type){
  const r=HUNTER_RESPONSES[type];
  if(!r) return;
  const labels={brief:'Generate attack dossier',whatsapp:'Draft WhatsApp message',email:'Write outreach email',rank:'Rank my leads for today',edit:'Edit the message'};
  addHunterMessage(`<em style="font-size:11px;color:var(--s500)">${labels[type]||type}</em>`,'u');
  const typing=createTypingDot();
  document.getElementById('hp-msgs').appendChild(typing);
  document.getElementById('hp-msgs').scrollTop=99999;
  setTimeout(()=>{
    typing.remove();
    addHunterMessage(`<div class="msg-tc"><svg class="ic" width="8" height="8"><use href="#ic-scan"/></svg> ${r.tool}</div>${r.text}`);
  },1100);
}

function createTypingDot(){
  const t=document.createElement('div');
  t.className='msg-h';
  t.innerHTML=`<div class="h-av-sm"><svg class="ic" width="8" height="8"><use href="#ic-target"/></svg></div><div class="typing-dots"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
  return t;
}

function sendHunter(){
  const inp=document.getElementById('hp-input');
  const text=inp.value.trim();
  if(!text) return;
  inp.value='';
  addHunterMessage(text,'u');
  const typing=createTypingDot();
  document.getElementById('hp-msgs').appendChild(typing);
  document.getElementById('hp-msgs').scrollTop=99999;
  const r=GENERIC_RESPONSES[Math.floor(Math.random()*GENERIC_RESPONSES.length)];
  setTimeout(()=>{
    typing.remove();
    addHunterMessage(`<div class="msg-tc"><svg class="ic" width="8" height="8"><use href="#ic-scan"/></svg> ${r.tool}</div>${r.text}`);
  },1300);
}

function handleHunterKey(e){
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendHunter();}
}
function dismissDossier(btn){btn.closest('.dossier').style.display='none';}

function showContextPicker(){
  const leads=['Primark Sourcing Ltd.','Inditex / Zara','H&M Global Sourcing','Next plc. Sourcing','ASOS Sustainability','M&S Clothing','GAP Inc.'];
  const items=leads.map(l=>`<div onclick="setHunterContext(this,'${l}')" style="padding:8px 12px;font-size:12px;cursor:pointer;border-radius:var(--r6);transition:background .15s;color:var(--white)" onmouseover="this.style.background='rgba(255,255,255,.06)'" onmouseout="this.style.background=''">${l}</div>`).join('');
  document.getElementById('ctx-picker')?.remove();
  const drop=document.createElement('div');
  drop.style.cssText=`position:absolute;top:40px;left:0;right:0;background:var(--navy-600);border:1px solid var(--border-m);border-radius:var(--r10);z-index:200;padding:6px;box-shadow:0 20px 40px rgba(0,0,0,.5)`;
  drop.innerHTML=items;
  drop.id='ctx-picker';
  document.querySelector('.hp-ctx').style.position='relative';
  document.querySelector('.hp-ctx').appendChild(drop);
  setTimeout(()=>document.addEventListener('click',function handler(){drop.remove();document.removeEventListener('click',handler);},{once:false}),50);
}
function setHunterContext(el,label){
  document.getElementById('hp-ctx-val').innerHTML=`${label} <svg class="ic" width="10" height="10"><use href="#ic-chevron-down"/></svg>`;
  document.getElementById('ctx-picker')?.remove();
  toast('info','Context Updated',`HUNTER is now focused on ${label}`);
}

// ── TOAST ────────────────────────────────────────
function toast(type,title,msg){
  const icons={success:'ic-check-circle',info:'ic-info',warn:'ic-warn',error:'ic-x'};
  const tclasses={success:'ti-go',info:'ti-orange',warn:'ti-warn',error:'ti-stop'};
  const t=document.createElement('div');
  t.className='toast';
  t.innerHTML=`<div class="toast-icon ${tclasses[type]||'ti-orange'}"><svg class="ic" width="14" height="14"><use href="#${icons[type]||'ic-info'}"/></svg></div><div class="toast-body"><div class="toast-title">${title}</div><div class="toast-msg">${msg}</div></div><div class="toast-close" onclick="dismissToast(this.parentElement)"><svg class="ic" width="12" height="12"><use href="#ic-x"/></svg></div>`;
  document.getElementById('toast-container').appendChild(t);
  t.onclick=()=>dismissToast(t);
  setTimeout(()=>dismissToast(t),4500);
}
function dismissToast(el){
  if(!el||!el.parentElement) return;
  el.classList.add('out');
  setTimeout(()=>el.remove(),250);
}

// ── MODAL ────────────────────────────────────────
function showModal({title,icon,body,actions,large}){
  closeModal();
  const mc=document.getElementById('modal-container');
  const btns=(actions||[]).map((a,i)=>`<button class="m-btn ${a.cls||'ghost'}" data-action-idx="${i}">${a.icon?`<svg class="ic" width="13" height="13"><use href="#${a.icon}"/></svg>`:''}${a.label}</button>`).join('');
  mc.innerHTML=`<div class="modal-bg" id="modal-bg" onclick="handleModalBgClick(event)"><div class="modal${large?' modal-lg':''}" id="modal"><div class="modal-head"><div class="modal-title">${icon?`<div style="width:32px;height:32px;border-radius:var(--r8);background:var(--orange-10);display:flex;align-items:center;justify-content:center"><svg class="ic" width="16" height="16" style="color:var(--orange)"><use href="#${icon}"/></svg></div>`:''} ${title}</div><div class="modal-close" onclick="closeModal()"><svg class="ic" width="14" height="14"><use href="#ic-x"/></svg></div></div><div class="modal-body">${body}</div>${btns?`<div class="modal-footer">${btns}</div>`:''}</div></div>`;
  (actions||[]).forEach((a,i)=>{
    const btn=mc.querySelector(`[data-action-idx="${i}"]`);
    if(btn) btn.addEventListener('click',a.action);
  });
}
function handleModalBgClick(e){if(e.target.id==='modal-bg')closeModal();}
function closeModal(){document.getElementById('modal-container').innerHTML='';}

// ── LEAD DATA ────────────────────────────────────
const LEAD_DATA={
  primark:{name:'Primark Sourcing Ltd.',country:'UK',type:'Fast Fashion',score:94,status:'STRIKE',contact:'Ramona Khalid',role:'Compliance Manager',channel:'WhatsApp',revenue:'£5.8B',founded:'1969',regions:'Bangladesh, India, Vietnam',certs:'BSCI, SA8000',timeline:[{t:'orange',e:'BSCI window detected · SS2027 factory list open',d:'2h ago'},{t:'teal',e:'HUNTER sent WhatsApp outreach sequence',d:'2d ago'},{t:'go',e:'Ramona Khalid replied — interested in compliance package',d:'1d ago'},{t:'warn',e:'Lead added to LeadX from signal scan',d:'3d ago'}]},
  inditex:{name:'Inditex / Zara Sourcing',country:'ES',type:'Fast Fashion',score:89,status:'ATTACK',contact:'Carlos Vidal',role:'Head of Sourcing',channel:'Email + WA',revenue:'€35.9B',founded:'1975',regions:'Bangladesh, Turkey, Vietnam',certs:'BSCI',timeline:[{t:'orange',e:'RFQ activity detected — knitwear, Bangladesh preferred',d:'4h ago'},{t:'teal',e:'WhatsApp sequence step 3/5 sent',d:'1d ago'},{t:'warn',e:'Signal first detected via sourcing activity',d:'2d ago'}]},
  hm:{name:'H&M Global Sourcing',country:'SE',type:'Fast Fashion',score:78,status:'MONITOR',contact:'Lena Bergstrom',role:'Compliance Manager',channel:'LinkedIn',revenue:'SEK 236B',founded:'1947',regions:'Bangladesh, Cambodia, Vietnam',certs:'SA8000, Higg FEM',timeline:[{t:'warn',e:'Hired Compliance Manager — Dhaka office',d:'6h ago'},{t:'teal',e:'LinkedIn connection request sent by HUNTER',d:'1d ago'},{t:'warn',e:'Signal detected: hiring suggests new screening cycle',d:'2d ago'}]},
  next:{name:'Next plc. Sourcing',country:'UK',type:'Value Retail',score:71,status:'PIPELINE',contact:'James Clarke',role:'Senior Buyer',channel:'Email',revenue:'£2.2B',founded:'1864',regions:'Bangladesh, Sri Lanka, India',certs:'WRAP, BSCI',timeline:[{t:'go',e:'James Clarke replied — interested in scheduling call',d:'1d ago'},{t:'teal',e:'Factory approval window detected — 45 days',d:'2d ago'},{t:'orange',e:'Email outreach sent by HUNTER',d:'3d ago'}]},
  asos:{name:'ASOS Sustainability',country:'UK',type:'Online Fashion',score:86,status:'STRIKE',contact:'Emma Price',role:'Sustainability Director',channel:'Email',revenue:'£3.5B',founded:'2000',regions:'Bangladesh, India',certs:'BSCI, GOTS',timeline:[{t:'orange',e:'BSCI audit booking open Q3 2026',d:'1d ago'},{t:'warn',e:'Signal detected from compliance calendar update',d:'2d ago'}]},
  ms:{name:"Marks & Spencer Clothing",country:'UK',type:'Value Retail',score:87,status:'STRIKE',contact:'Sophie Hughes',role:'Ethical Trade Manager',channel:'Email',revenue:'£12.5B',founded:'1884',regions:'Bangladesh, Sri Lanka',certs:'SA8000, GOTS',timeline:[{t:'go',e:'Call completed — strong interest — proposal requested',d:'1d ago'},{t:'teal',e:'Plan A 2026 compliance update detected',d:'2d ago'}]},
  walmart:{name:'Walmart George Sourcing',country:'US',type:'Mass Retail',score:77,status:'PIPELINE',contact:'Dave Mitchell',role:'Sourcing Manager',channel:'Email',revenue:'$611B',founded:'1962',regions:'Bangladesh, India',certs:'BSCI',timeline:[{t:'teal',e:'Compliance checklist sent',d:'3d ago'},{t:'warn',e:'Intro call completed',d:'5d ago'}]},
  boohoo:{name:'Boohoo Group',country:'UK',type:'Online Fashion',score:92,status:'WON',contact:'Natalie Fox',role:'Buying Director',channel:'Email',revenue:'£1.7B',founded:'2006',regions:'Bangladesh',certs:'BSCI',timeline:[{t:'go',e:'3-year deal signed — $480K/yr T-shirt + polo',d:'3m ago'},{t:'go',e:'Contract renewal negotiated',d:'6m ago'}]},
  aldi:{name:'ALDI UK Sourcing',country:'UK',type:'Discount Retail',score:85,status:'WON',contact:'Karen Webb',role:'Buying Manager',channel:'Email',revenue:'£13.5B',founded:'1913',regions:'Bangladesh',certs:'BSCI, WRAP',timeline:[{t:'go',e:'2-year deal signed — $220K/yr workwear',d:'2m ago'}]},
  gap:{name:'GAP Inc.',country:'US',type:'Casual Retail',score:74,status:'MONITOR',contact:'Lisa Park',role:'VP Sourcing',channel:'Email',revenue:'$3.5B',founded:'1969',regions:'Bangladesh, Vietnam, India',certs:'BSCI',timeline:[{t:'warn',e:'Vendor qualification program opened',d:'5h ago'}]},
  target:{name:'Target Corporation',country:'US',type:'Mass Retail',score:64,status:'MONITOR',contact:'John Torres',role:'New Sourcing Director',channel:'Unknown',revenue:'$109B',founded:'1902',regions:'Bangladesh, Vietnam',certs:'BSCI',timeline:[{t:'warn',e:'New Sourcing Director hired — Southeast Asia focus',d:'2d ago'}]},
  uniqlo:{name:'Uniqlo Sourcing',country:'JP',type:'Casual Retail',score:91,status:'DEMO',contact:'Yuki Tanaka',role:'Factory Relations',channel:'Email',revenue:'¥2.4T',founded:'1984',regions:'Bangladesh, Vietnam',certs:'BSCI, SA8000',timeline:[{t:'go',e:'Virtual tour scheduled Feb 28',d:'1d ago'},{t:'teal',e:'Samples shipped DHL',d:'3d ago'}]},
  vertex:{name:'Vertex Apparel',country:'US',type:'Startup',score:65,status:'COLD',contact:'Sara Chen',role:'Head of Ops',channel:'Email',revenue:'$12M raised',founded:'2022',regions:'Bangladesh',certs:'None',timeline:[{t:'warn',e:'Funding round Series B — $12M',d:'5d ago'},{t:'stop',e:'No reply to initial outreach — 5 days',d:'5d ago'}]},
  ca:{name:'C&A Global Sourcing',country:'NL',type:'Value Fashion',score:72,status:'PIPELINE',contact:'Peter van Dam',role:'Compliance Manager',channel:'Email',revenue:'€3.5B',founded:'1841',regions:'Bangladesh, India',certs:'SA8000',timeline:[{t:'warn',e:'SA8000 renewal window open · 52 days',d:'2d ago'}]},
  'primark-old':{name:'Primark Sourcing (2024 Deal)',country:'UK',type:'Fast Fashion',score:99,status:'WON',contact:'Ramona Khalid',role:'Compliance Manager',channel:'WhatsApp',revenue:'£5.8B',founded:'1969',regions:'Bangladesh',certs:'BSCI, SA8000',timeline:[{t:'go',e:'3-year deal renewed Q4 2024 — $1.2M/yr denim+knitwear',d:'Renewed'}]},
  default:{name:'Lead Details',country:'–',type:'–',score:70,status:'ACTIVE',contact:'–',role:'–',channel:'–',revenue:'–',founded:'–',regions:'–',certs:'–',timeline:[]}
};

function showLeadDetail(key){
  const d=LEAD_DATA[key]||LEAD_DATA.default;
  const tl=d.timeline.map(t=>`<div class="timeline-item"><div class="tl-dot ${t.t}"></div><div><div class="tl-event">${t.e}</div><div class="tl-time">${t.d}</div></div></div>`).join('');
  const notes=STATE.notes.filter(n=>n.lead.toLowerCase()===key||n.lead.toLowerCase().includes(d.name.substring(0,4).toLowerCase()));
  const noteHtml=notes.length?`<div class="m-section-divider">Your Notes (${notes.length})</div>${notes.map(n=>`<div style="background:var(--navy-800);border:1px solid var(--border);border-radius:var(--r8);padding:10px;margin-bottom:6px;font-size:12px;color:var(--s700)">${n.text}<div style="font-size:10px;color:var(--s500);margin-top:4px">${n.time}</div></div>`).join('')}`:'';
  showModal({
    title:d.name,icon:'ic-users',large:true,
    body:`<div style="display:flex;align-items:center;gap:14px;margin-bottom:20px">
      <div style="width:52px;height:52px;border-radius:var(--r10);background:var(--navy-800);border:1px solid var(--border-m);display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:16px;font-weight:700;color:var(--orange)">${d.name.substring(0,2).toUpperCase()}</div>
      <div><div style="font-size:16px;font-weight:700;margin-bottom:4px">${d.name}</div><div style="display:flex;gap:8px;align-items:center"><span class="status-tag ${d.status==='STRIKE'||d.status==='ATTACK'?'st-strike':d.status==='MONITOR'?'st-watch':d.status==='WON'?'st-won':d.status==='PIPELINE'||d.status==='DEMO'?'st-warm':'st-cold'}"><span class="st-dot"></span>${d.status}</span><span style="font-family:var(--mono);font-size:10px;color:var(--s500)">${d.country} · ${d.type}</span></div></div>
      <div style="margin-left:auto;text-align:right"><div style="font-family:var(--display);font-size:36px;font-weight:800;color:var(--orange);line-height:1">${d.score}</div><div style="font-family:var(--mono);font-size:9px;color:var(--s500);letter-spacing:.1em">KILL SCORE</div></div>
    </div>
    <div class="m-section-divider">Contact & Intel</div>
    <div class="lead-detail-grid">
      <div class="lead-detail-panel"><div class="ldp-title">Contact Details</div><div class="ldp-row"><div class="ldp-key">Name</div><div class="ldp-val" style="color:var(--white)">${d.contact}</div></div><div class="ldp-row"><div class="ldp-key">Role</div><div class="ldp-val">${d.role}</div></div><div class="ldp-row"><div class="ldp-key">Channel</div><div class="ldp-val" style="color:var(--teal)">${d.channel}</div></div></div>
      <div class="lead-detail-panel"><div class="ldp-title">Company Intel</div><div class="ldp-row"><div class="ldp-key">Revenue</div><div class="ldp-val" style="color:var(--orange)">${d.revenue}</div></div><div class="ldp-row"><div class="ldp-key">Regions</div><div class="ldp-val">${d.regions}</div></div><div class="ldp-row"><div class="ldp-key">Certs Required</div><div class="ldp-val">${d.certs}</div></div></div>
    </div>
    ${tl?`<div class="m-section-divider">Activity Timeline</div><div style="padding:4px 0">${tl}</div>`:''}
    ${noteHtml}`,
    actions:[
      {label:'Close',cls:'ghost',action:closeModal},
      d.status!=='WON'?{label:'Mark as WON',cls:'teal',icon:'ic-award',action:()=>{closeModal();markLeadWon(key,d.name,d.revenue)}}:null,
      {label:'Draft Outreach',cls:'ghost',icon:'ic-send',action:()=>{closeModal();showOutreachModal(key);}},
      {label:'Open in HUNTER',cls:'fire',icon:'ic-target',action:()=>{closeModal();hunterContext(key);}}
    ].filter(Boolean)
  });
}

// ── MARK AS WON ──────────────────────────────────
function markLeadWon(key, name, revenue){
  STATE.wonDeals++;
  STATE.winRate = Math.min(STATE.winRate + 2, 99);
  // Update KPIs
  document.querySelectorAll('.kpi-val').forEach((el,i)=>{
    if(i===0) el.textContent = STATE.leads;
    if(i===2) el.textContent = STATE.winRate + '%';
  });
  // Celebration
  spawnConfetti();
  const wc=document.getElementById('win-container');
  wc.innerHTML=`<div class="win-overlay" onclick="this.parentElement.innerHTML=''">
    <div class="win-card">
      <span class="win-trophy">🏆</span>
      <div class="win-title">DEAL WON!</div>
      <div class="win-sub">${name} is now a Delta Textiles partner</div>
      <div class="win-value">${revenue}</div>
      <div style="font-size:12px;color:var(--s500);margin-bottom:20px">Annual contract value</div>
      <button class="save-btn" onclick="document.getElementById('win-container').innerHTML=''" style="margin:0 auto">
        <svg class="ic" width="14" height="14"><use href="#ic-check"/></svg>Celebrate & Continue
      </button>
    </div>
  </div>`;
  toast('success','Deal Won! 🏆',`${name} added to Won pipeline`);
  addHunterMessage(`<div class="msg-tc"><svg class="ic" width="8" height="8"><use href="#ic-award"/></svg> deal won detected</div><strong>CONGRATS!</strong> ${name} is now won. HUNTER will prepare onboarding materials and a renewal reminder 90 days before contract end. Your win rate is now <strong style="color:var(--go)">${STATE.winRate}%</strong>.`);
}

function spawnConfetti(){
  const colors=['#F97316','#22C55E','#57ACAF','#EAB308','#EF4444','#fff'];
  for(let i=0;i<60;i++){
    const p=document.createElement('div');
    p.className='confetti-piece';
    p.style.cssText=`left:${Math.random()*100}vw;top:-10px;background:${colors[Math.floor(Math.random()*colors.length)]};width:${4+Math.random()*8}px;height:${4+Math.random()*8}px;border-radius:${Math.random()>.5?'50%':'2px'};--dur:${2+Math.random()*2}s;--delay:${Math.random()*.8}s`;
    document.body.appendChild(p);
    setTimeout(()=>p.remove(),(3+Math.random()*2)*1000);
  }
}

// ── NEW LEAD MODAL ────────────────────────────────
function showNewLeadModal(){
  showModal({title:'Add New Lead',icon:'ic-user-plus',body:`
    <div class="m-form-row-2">
      <div class="m-form-row"><div class="m-lbl">Company Name</div><input class="m-input" id="nl-name" placeholder="e.g. Zara Sourcing Ltd."/></div>
      <div class="m-form-row"><div class="m-lbl">Country</div><input class="m-input" id="nl-country" placeholder="UK, DE, US..."/></div>
    </div>
    <div class="m-form-row-2">
      <div class="m-form-row"><div class="m-lbl">Buyer Type</div><select class="m-select"><option>Fast Fashion</option><option>Value Retail</option><option>Luxury</option><option>Sustainable</option></select></div>
      <div class="m-form-row"><div class="m-lbl">Est. Annual Value</div><input class="m-input" placeholder="$100K – $500K"/></div>
    </div>
    <div class="m-section-divider">Contact Person</div>
    <div class="m-form-row-2">
      <div class="m-form-row"><div class="m-lbl">Full Name</div><input class="m-input" placeholder="Contact name"/></div>
      <div class="m-form-row"><div class="m-lbl">Role</div><input class="m-input" placeholder="Compliance Manager, Buyer..."/></div>
    </div>
    <div class="m-form-row-2">
      <div class="m-form-row"><div class="m-lbl">WhatsApp / Phone</div><input class="m-input" placeholder="+44 xxx xxxx"/></div>
      <div class="m-form-row"><div class="m-lbl">Email</div><input class="m-input" placeholder="name@company.com"/></div>
    </div>
    <div class="m-form-row"><div class="m-lbl">Compliance Requirements</div><input class="m-input" placeholder="BSCI, SA8000, WRAP, GOTS..."/></div>
    <div class="m-form-row"><div class="m-lbl">Notes for HUNTER</div><textarea class="m-textarea" placeholder="Any context or signals to help HUNTER craft better outreach..."></textarea></div>
  `,actions:[
    {label:'Cancel',cls:'ghost',action:closeModal},
    {label:'Add & Let HUNTER Engage',cls:'fire',icon:'ic-zap',action:()=>{
      const name=document.getElementById('nl-name')?.value||'New Lead';
      closeModal();
      STATE.leads++;
      document.querySelectorAll('.kpi-val')[0].textContent=STATE.leads;
      toast('success','Lead Added',`${name} added. HUNTER will begin analysis in 30 seconds.`);
    }}
  ]});
}

// ── OUTREACH MODAL ────────────────────────────────
function showOutreachModal(key){
  const labels={primark:'Primark Sourcing',inditex:'Inditex / Zara',hm:'H&M Global',next:'Next plc.',asos:'ASOS',walmart:'Walmart George',ms:"M&S"};
  const name=labels[key]||key;
  showModal({title:'Launch Outreach',icon:'ic-send',body:`
    <p style="font-size:13px;color:var(--s500);margin-bottom:16px">Configure outreach for <strong style="color:var(--white)">${name}</strong></p>
    <div class="m-form-row"><div class="m-lbl">Channel</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <label style="display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:var(--r8);border:1px solid var(--orange-20);cursor:pointer;background:var(--orange-10);font-size:12px;font-weight:500;color:var(--orange)"><svg class="ic" width="13" height="13"><use href="#ic-wp"/></svg>WhatsApp</label>
        <label style="display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:var(--r8);border:1px solid var(--border);cursor:pointer;font-size:12px;font-weight:500;color:var(--s500)"><svg class="ic" width="13" height="13"><use href="#ic-mail"/></svg>Email</label>
        <label style="display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:var(--r8);border:1px solid var(--border);cursor:pointer;font-size:12px;font-weight:500;color:var(--s500)"><svg class="ic" width="13" height="13"><use href="#ic-li"/></svg>LinkedIn</label>
      </div>
    </div>
    <div class="m-form-row"><div class="m-lbl">Goal</div><select class="m-select"><option>BSCI Compliance Package Submission</option><option>Factory Visit / Virtual Tour</option><option>Intro Call</option><option>RFQ Response</option></select></div>
    <div class="m-form-row"><div class="m-lbl">HUNTER-Generated Preview</div>
      <div style="background:var(--navy-800);border:1px solid var(--border);border-radius:var(--r8);padding:14px;font-size:12px;line-height:1.7;color:var(--s700)">Hi, Delta Textiles Ltd. — Gazipur, Bangladesh. We hold active BSCI, SA8000 and WRAP certification with 450K unit/month capacity. I believe we're a strong match for your current sourcing requirements...</div>
    </div>
  `,actions:[
    {label:'Cancel',cls:'ghost',action:closeModal},
    {label:'Regenerate with HUNTER',cls:'ghost',icon:'ic-target',action:()=>{closeModal();hunterContext(key);}},
    {label:'Launch Sequence',cls:'fire',icon:'ic-send',action:()=>{closeModal();toast('success','Sequence Launched',`HUNTER is running outreach to ${name}`);switchView('outreach',null);}}
  ]});
}

// ── SCHEDULE MODAL ────────────────────────────────
function showScheduleModal(key){
  showModal({title:'Schedule Meeting',icon:'ic-calendar',body:`
    <p style="font-size:13px;color:var(--s500);margin-bottom:16px">Book a call with <strong style="color:var(--white)">James Clarke</strong> at Next plc.</p>
    <div class="m-form-row-2">
      <div class="m-form-row"><div class="m-lbl">Date</div><input class="m-input" type="date" value="2026-03-04"/></div>
      <div class="m-form-row"><div class="m-lbl">Time (BST)</div><select class="m-select"><option>09:00 AM</option><option>10:00 AM</option><option>11:00 AM</option><option selected>02:00 PM</option></select></div>
    </div>
    <div class="m-form-row"><div class="m-lbl">Meeting Type</div><select class="m-select"><option>Video Call (Zoom)</option><option>Video Call (Teams)</option><option>Phone Call</option></select></div>
    <div class="m-form-row"><div class="m-lbl">HUNTER Prep Notes</div><textarea class="m-textarea">Factory capacity sheet, BSCI certificate, SA8000 certificate, recent quality audit report</textarea></div>
  `,actions:[
    {label:'Cancel',cls:'ghost',action:closeModal},
    {label:'Confirm & Send Invite',cls:'fire',icon:'ic-calendar',action:()=>{closeModal();toast('success','Meeting Scheduled','Invite sent to James Clarke · Next plc. · Mar 4 at 2:00 PM');}}
  ]});
}

// ── PROPOSAL MODAL ────────────────────────────────
function showProposalModal(key){
  showModal({title:'Generate Proposal',icon:'ic-brief',body:`
    <p style="font-size:13px;color:var(--s500);margin-bottom:16px">HUNTER will generate a tailored proposal for <strong style="color:var(--white)">Marks & Spencer</strong></p>
    <div class="m-form-row"><div class="m-lbl">Products to Quote</div><input class="m-input" value="T-shirts, Polo shirts, Knitwear — Plan A 2026 compliant"/></div>
    <div class="m-form-row-2">
      <div class="m-form-row"><div class="m-lbl">MOQ per Style</div><input class="m-input" value="1,200 pcs"/></div>
      <div class="m-form-row"><div class="m-lbl">Lead Time</div><input class="m-input" value="90 days ex-factory"/></div>
    </div>
    <div class="m-form-row"><div class="m-lbl">Certifications to Highlight</div><input class="m-input" value="BSCI, SA8000, WRAP, OEKO-TEX 100"/></div>
    <div class="m-form-row"><div class="m-lbl">Special Notes</div><textarea class="m-textarea">M&S Plan A sustainability focus — emphasize our water recycling and zero-discharge initiatives</textarea></div>
  `,actions:[
    {label:'Cancel',cls:'ghost',action:closeModal},
    {label:'Generate PDF Proposal',cls:'teal',icon:'ic-brief',action:()=>{closeModal();toast('info','Generating Proposal','HUNTER is creating your M&S proposal PDF — ready in ~30 seconds');}},
    {label:'Generate & Send',cls:'fire',icon:'ic-send',action:()=>{closeModal();toast('success','Proposal Sent','PDF proposal sent to M&S buyer with HUNTER cover letter');}}
  ]});
}

// ── COMPLIANCE DETAIL ─────────────────────────────
function showComplianceDetail(key){
  const data={'primark-bsci':{buyer:'Primark Sourcing Ltd.',cert:'BSCI Audit',days:38,req:'Valid BSCI audit report (not older than 24 months), SA8000 preferred, capacity over 200K units/month'},'next-bsci':{buyer:'Next plc. Sourcing',cert:'SA8000 + WRAP',days:45,req:'SA8000 Certificate + WRAP Platinum/Gold, fire safety audit, worker welfare report'},'asos-bsci':{buyer:'ASOS Sustainability',cert:'BSCI + GOTS',days:62,req:'BSCI Tier 2 minimum, GOTS certification for organic lines, Higg FEM score preferred'},'hm-higg':{buyer:'H&M Global Sourcing',cert:'Higg FEM + SA8000',days:90,req:'Higg FEM annual self-assessment, SA8000 or equivalent, ILO core convention compliance'}};
  const d=data[key]||{buyer:'Buyer',cert:'Compliance',days:60,req:'Standard certification requirements apply.'};
  const elapsed=Math.floor((Date.now()-STATE.countdownStart)/(1000*60*60*24));
  const remaining=Math.max(1,d.days-elapsed);
  const urgClass=remaining<30?'cd-urgent':remaining<60?'cd-warn':'cd-ok';
  showModal({title:'Compliance Window Details',icon:'ic-shield',body:`
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;padding:16px;background:var(--orange-10);border:1px solid var(--orange-20);border-radius:var(--r10)">
      <div style="text-align:center;flex-shrink:0"><div class="countdown ${urgClass}" style="font-size:40px">${remaining}</div><div style="font-family:var(--mono);font-size:9px;color:var(--s500)">DAYS LEFT</div></div>
      <div><div style="font-size:14px;font-weight:700;margin-bottom:4px">${d.buyer}</div><div style="font-family:var(--mono);font-size:10px;color:var(--orange)">${d.cert}</div></div>
    </div>
    <div class="m-section-divider">Requirements</div>
    <div style="font-size:13px;line-height:1.7;color:var(--s700);background:var(--navy-800);padding:14px;border-radius:var(--r8);border:1px solid var(--border)">${d.req}</div>
    <div class="m-section-divider">Delta Textiles Status</div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--go10);border:1px solid rgba(34,197,94,.15);border-radius:var(--r8)"><svg class="ic" width="14" height="14" style="color:var(--go)"><use href="#ic-check-circle"/></svg><span style="font-size:12px;font-weight:600">BSCI — Valid until Dec 2026</span></div>
      <div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--go10);border:1px solid rgba(34,197,94,.15);border-radius:var(--r8)"><svg class="ic" width="14" height="14" style="color:var(--go)"><use href="#ic-check-circle"/></svg><span style="font-size:12px;font-weight:600">SA8000 — Valid until Aug 2026</span></div>
      <div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--go10);border:1px solid rgba(34,197,94,.15);border-radius:var(--r8)"><svg class="ic" width="14" height="14" style="color:var(--go)"><use href="#ic-check-circle"/></svg><span style="font-size:12px;font-weight:600">WRAP — Platinum. Valid until Mar 2027</span></div>
    </div>
  `,actions:[
    {label:'Close',cls:'ghost',action:closeModal},
    {label:'HUNTER: Submit Package',cls:'fire',icon:'ic-target',action:()=>{closeModal();hunterContext(key.split('-')[0]);}}
  ]});
}

// ── UPGRADE MODAL ─────────────────────────────────
function showUpgradeModal(){
  showModal({title:'fabricXai Full Platform',icon:'ic-layers',large:true,body:`
    <p style="font-size:13px;color:var(--s500);margin-bottom:16px">LeadX is 1 of 22 AI agents in the fabricXai platform. Upgrade to unlock the full manufacturing intelligence suite.</p>
    <div class="upgrade-feat">
      <div class="upgrade-item"><div class="ui-icon ui-or"><svg class="ic" width="16" height="16"><use href="#ic-target"/></svg></div><div><div class="ui-title">LeadX</div><div class="ui-desc">AI lead intelligence — You have this</div></div></div>
      <div class="upgrade-item"><div class="ui-icon ui-te"><svg class="ic" width="16" height="16"><use href="#ic-zap"/></svg></div><div><div class="ui-title">RFQX</div><div class="ui-desc">Respond to RFQs in minutes</div></div></div>
      <div class="upgrade-item"><div class="ui-icon ui-go"><svg class="ic" width="16" height="16"><use href="#ic-check-circle"/></svg></div><div><div class="ui-title">VerifyX</div><div class="ui-desc">AI quality inspection & defect detection</div></div></div>
      <div class="upgrade-item"><div class="ui-icon ui-wa"><svg class="ic" width="16" height="16"><use href="#ic-shield"/></svg></div><div><div class="ui-title">ComplianceX</div><div class="ui-desc">Automated compliance management</div></div></div>
      <div class="upgrade-item"><div class="ui-icon ui-te"><svg class="ic" width="16" height="16"><use href="#ic-bar"/></svg></div><div><div class="ui-title">CostX</div><div class="ui-desc">AI costing & margin optimization</div></div></div>
      <div class="upgrade-item"><div class="ui-icon ui-or"><svg class="ic" width="16" height="16"><use href="#ic-users"/></svg></div><div><div class="ui-title">BuyerX</div><div class="ui-desc">Buyer relationship management</div></div></div>
    </div>
    <div style="background:var(--orange-10);border:1px solid var(--orange-20);border-radius:var(--r10);padding:16px;text-align:center">
      <div style="font-family:var(--display);font-size:28px;font-weight:800;color:var(--orange)">$999 / month</div>
      <div style="font-size:12px;color:var(--s500);margin-top:4px">Full Platform · All 22 Agents · Unlimited Signals</div>
    </div>
  `,actions:[
    {label:'Maybe Later',cls:'ghost',action:closeModal},
    {label:'Book Demo',cls:'ghost',icon:'ic-calendar',action:()=>{closeModal();toast('info','Demo Requested','Our team will contact you within 24 hours');}},
    {label:'Upgrade Now',cls:'fire',icon:'ic-layers',action:()=>{closeModal();toast('success','Upgrade Started','Redirecting to billing...');}}
  ]});
}

// ── NEW SEQUENCE MODAL ────────────────────────────
function showNewSequenceModal(){
  showModal({title:'New Outreach Sequence',icon:'ic-send',body:`
    <div class="m-form-row"><div class="m-lbl">Sequence Name</div><input class="m-input" placeholder="e.g. ASOS BSCI Q3 Campaign"/></div>
    <div class="m-form-row"><div class="m-lbl">Target Lead</div><select class="m-select"><option>Primark Sourcing Ltd.</option><option>Inditex / Zara</option><option>ASOS Sourcing</option><option>Next plc.</option></select></div>
    <div class="m-form-row"><div class="m-lbl">Channel Sequence</div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <div style="padding:6px 12px;border-radius:var(--r6);background:var(--orange-10);border:1px solid var(--orange-20);font-size:11px;font-weight:600;color:var(--orange);display:flex;align-items:center;gap:6px"><svg class="ic" width="11" height="11"><use href="#ic-wp"/></svg>WhatsApp</div>
        <svg class="ic" width="12" height="12" style="color:var(--s500)"><use href="#ic-arrow-right"/></svg>
        <div style="padding:6px 12px;border-radius:var(--r6);background:var(--orange-10);border:1px solid var(--orange-20);font-size:11px;font-weight:600;color:var(--orange);display:flex;align-items:center;gap:6px"><svg class="ic" width="11" height="11"><use href="#ic-mail"/></svg>Email</div>
        <svg class="ic" width="12" height="12" style="color:var(--s500)"><use href="#ic-arrow-right"/></svg>
        <div style="padding:6px 12px;border-radius:var(--r6);background:var(--s50);border:1px solid var(--border);font-size:11px;color:var(--s500);display:flex;align-items:center;gap:6px;cursor:pointer" onclick="toast('info','Step Added','LinkedIn follow-up added as step 3')"><svg class="ic" width="11" height="11"><use href="#ic-plus"/></svg>Add Step</div>
      </div>
    </div>
    <div class="m-form-row"><div class="m-lbl">HUNTER Message Style</div><select class="m-select"><option>Compliance-focused (BSCI/SA8000)</option><option>RFQ Response</option><option>Factory Intro</option><option>Re-engagement</option></select></div>
    <div class="m-form-row"><div class="m-lbl">Start Sequence</div><select class="m-select"><option>Immediately</option><option>Tomorrow 9:00 AM</option><option>Monday 9:00 AM</option></select></div>
  `,actions:[
    {label:'Cancel',cls:'ghost',action:closeModal},
    {label:'Preview with HUNTER',cls:'ghost',icon:'ic-target',action:()=>{closeModal();openHunter();hunterAction('whatsapp');}},
    {label:'Launch Sequence',cls:'fire',icon:'ic-zap',action:()=>{closeModal();toast('success','Sequence Launched','HUNTER is now running your outreach sequence');}}
  ]});
}

// ── CONFIRM SEND ──────────────────────────────────
function confirmSend(channel,lead){
  const labels={whatsapp:'WhatsApp',email:'Email'};
  const icons={whatsapp:'ic-wp',email:'ic-mail'};
  showModal({title:`Send ${labels[channel]||channel}`,icon:icons[channel]||'ic-send',body:`
    <p style="font-size:13px;color:var(--s500);margin-bottom:16px">Ready to send your ${labels[channel]} to <strong style="color:var(--white)">Ramona Khalid</strong> at Primark Sourcing Ltd.</p>
    <div style="background:var(--navy-800);border:1px solid var(--border);border-radius:var(--r8);padding:14px;font-size:12px;line-height:1.7;color:var(--s700)">Hi Ramona, Delta Textiles Ltd. — Gazipur, Bangladesh. Active BSCI, SA8000, and WRAP certification. I'd like to submit our compliance package for your SS2027 factory review.</div>
  `,actions:[
    {label:'Cancel',cls:'ghost',action:closeModal},
    {label:`Send ${labels[channel]}`,cls:'fire',icon:'ic-send',action:()=>{
      closeModal();
      toast('success',`${labels[channel]} Sent`,`Message delivered to Ramona Khalid · Primark`);
      addHunterMessage(`<div class="msg-tc"><svg class="ic" width="8" height="8"><use href="#ic-check"/></svg> message sent</div><strong>${labels[channel]} sent</strong> to Ramona Khalid at Primark. I'll notify you when she replies — typically within 4–6 hours.`);
    }}
  ]});
}

// ── CHANNEL DETAIL ────────────────────────────────
function showChannelDetail(channel){
  const data={
    whatsapp:{name:'WhatsApp (Bengali)',sent:38,delivered:37,opened:35,replied:14,rate:'37%',meetings:7,color:'#25D366'},
    email:{name:'Email (English)',sent:32,delivered:31,opened:19,replied:8,rate:'25%',meetings:4,color:'var(--orange)'},
    linkedin:{name:'LinkedIn',sent:19,delivered:18,opened:13,replied:4,rate:'21%',meetings:1,color:'#0A66C2'}
  };
  const d=data[channel]||data.whatsapp;
  const delivRate=Math.round(d.delivered/d.sent*100);
  const openRate=Math.round(d.opened/d.sent*100);
  const replyPct=Math.round(d.replied/d.sent*100);
  showModal({title:`${d.name} Analytics`,icon:'ic-bar',body:`
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px">
      ${[['Sent',d.sent,'var(--white)'],['Delivered',d.delivered,'var(--go)'],['Opened',d.opened,'var(--teal)'],['Replied',d.replied,'var(--orange)']].map(([l,v,c])=>`<div style="background:var(--navy-800);border:1px solid var(--border);border-radius:var(--r8);padding:12px;text-align:center"><div style="font-family:var(--mono);font-size:24px;font-weight:700;color:${c}">${v}</div><div style="font-size:10px;color:var(--s500);margin-top:4px">${l}</div></div>`).join('')}
    </div>
    <div class="m-section-divider">Funnel Performance</div>
    <div class="channel-stat"><span class="ch-stat-label">Delivery Rate</span><span class="ch-stat-val" style="color:var(--go)">${delivRate}%</span></div>
    <div class="ch-bar"><div class="ch-bar-fill" style="width:${delivRate}%"></div></div>
    <div class="channel-stat" style="margin-top:10px"><span class="ch-stat-label">Open Rate</span><span class="ch-stat-val" style="color:var(--teal)">${openRate}%</span></div>
    <div class="ch-bar"><div class="ch-bar-fill" style="width:${openRate}%;background:var(--teal)"></div></div>
    <div class="channel-stat" style="margin-top:10px"><span class="ch-stat-label">Reply Rate</span><span class="ch-stat-val" style="color:var(--orange)">${replyPct}%</span></div>
    <div class="ch-bar"><div class="ch-bar-fill" style="width:${replyPct}%;background:var(--orange)"></div></div>
    <div style="margin-top:16px;padding:12px;background:var(--orange-10);border:1px solid var(--orange-20);border-radius:var(--r8);font-size:12px">
      <strong>HUNTER Insight:</strong> ${channel==='whatsapp'?'Bengali-language messages convert 3.2× better than English for Bangladesh-based contacts. Send between 9–11 AM local time.':channel==='email'?'Subject lines mentioning compliance certification see 40% higher open rates. Follow up after 48 hours.':'LinkedIn connections build trust before email outreach. Connect first, message second.'}
    </div>
  `,actions:[{label:'Close',cls:'ghost',action:closeModal},{label:'View Sequences',cls:'fire',icon:'ic-send',action:()=>{closeModal();switchView('outreach',null);}}]});
}

// ── SETTINGS TABS ─────────────────────────────────
function switchSettingsTab(el,tab){
  document.querySelectorAll('.sn-item').forEach(s=>s.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.settings-panel').forEach(p=>p.classList.remove('active'));
  const panel=document.getElementById('stab-'+tab);
  if(panel) panel.classList.add('active');
  else {
    // fallback panels
    const fb=document.getElementById('stab-factory');
    if(fb) fb.classList.add('active');
  }
}

// ── KANBAN FILTER ─────────────────────────────────
function filterKanban(type,chip){
  chip.closest('.filter-grp').querySelectorAll('.filter-chip').forEach(c=>c.classList.remove('active'));
  chip.classList.add('active');
  STATE.kanbanFilter=type;
  applyKanbanFilter();
}

function applyKanbanFilter(){
  const cards=document.querySelectorAll('.k-card');
  cards.forEach(card=>{
    const col=card.closest('.k-list')?.closest('.k-col');
    const colTitle=col?.querySelector('.k-col-title')?.textContent?.toUpperCase()||'';
    let show=true;
    const f=STATE.kanbanFilter;
    if(f==='strike') show=colTitle.includes('STRIKE')||colTitle.includes('ATTACK');
    else if(f==='pipeline') show=colTitle.includes('ENGAGED')||colTitle.includes('DEMO');
    else if(f==='cold') show=colTitle.includes('MONITOR')||colTitle.includes('COLD');
    else if(f==='won') show=colTitle.includes('WON');
    card.style.display=show?'':'none';
  });
}

function filterKanbanSignal(type,chip){chip.classList.toggle('active');}
function filterChipToggle(chip){chip.classList.toggle('active');}

// ── SIGNAL FEED FILTER ────────────────────────────
function filterSignalView(urgency){
  STATE.signalFilter=urgency;
  document.querySelectorAll('#view-signals tbody tr').forEach(row=>{
    const cell=row.querySelector('.urg-tag');
    if(!cell){row.style.display='';return;}
    const txt=cell.textContent.trim().toLowerCase();
    let show=true;
    if(urgency==='strike') show=txt.includes('critical')||txt.includes('urgent');
    else if(urgency==='monitor') show=txt.includes('medium')||txt.includes('low');
    else if(urgency==='compliance') show=row.querySelector('.mini-tag')?.textContent.includes('COMPLIANCE');
    row.style.display=show?'':'none';
  });
  toast('info','Signal Filter',`Showing ${urgency==='all'?'all':'filtered'} signals`);
}

// ── LEADS TABLE FILTER ────────────────────────────
function filterDashLeads(type,tabEl){
  tabEl.closest('.lt-tabs').querySelectorAll('.lt-tab').forEach(t=>t.classList.remove('active'));
  tabEl.classList.add('active');
  document.querySelectorAll('#dash-leads-table tbody tr').forEach(row=>{
    const filter=row.getAttribute('data-filter')||'all';
    row.style.display=(type==='all'||filter.includes(type))?'':'none';
  });
}

// ── TABLE SORT ────────────────────────────────────
function sortTable(th){
  const table=th.closest('table');
  const colIdx=Array.from(th.parentElement.children).indexOf(th);
  const tbody=table.querySelector('tbody');
  const rows=Array.from(tbody.querySelectorAll('tr'));
  const dir=STATE.sortCol===colIdx?-STATE.sortDir:1;
  STATE.sortCol=colIdx;STATE.sortDir=dir;
  th.closest('thead').querySelectorAll('th').forEach(h=>h.textContent=h.textContent.replace(/[↑↓]/g,''));
  th.textContent+=(dir===1?' ↑':' ↓');
  rows.sort((a,b)=>{
    const at=a.cells[colIdx]?.textContent.trim()||'';
    const bt=b.cells[colIdx]?.textContent.trim()||'';
    const an=parseFloat(at)||0,bn=parseFloat(bt)||0;
    if(!isNaN(an)&&!isNaN(bn)) return (an-bn)*dir;
    return at.localeCompare(bt)*dir;
  });
  rows.forEach(r=>tbody.appendChild(r));
}

// ── GLOBAL SEARCH ─────────────────────────────────
const SEARCH_DATA=[
  {key:'primark',name:'Primark Sourcing Ltd.',type:'UK · Fast Fashion',score:94},
  {key:'inditex',name:'Inditex / Zara',type:'ES · Fast Fashion',score:89},
  {key:'asos',name:'ASOS Sustainability',type:'UK · Online Fashion',score:86},
  {key:'ms',name:'Marks & Spencer',type:'UK · Value Retail',score:87},
  {key:'hm',name:'H&M Global Sourcing',type:'SE · Fast Fashion',score:78},
  {key:'next',name:'Next plc. Sourcing',type:'UK · Value Retail',score:71},
  {key:'gap',name:'GAP Inc.',type:'US · Casual Retail',score:74},
  {key:'walmart',name:'Walmart George',type:'US · Mass Retail',score:77},
  {key:'uniqlo',name:'Uniqlo Sourcing',type:'JP · Casual Retail',score:91},
  {key:'target',name:'Target Corporation',type:'US · Mass Retail',score:64},
  {key:'boohoo',name:'Boohoo Group',type:'UK · Online Fashion',score:92},
  {key:'ca',name:'C&A Global Sourcing',type:'NL · Value Fashion',score:72},
  {key:'vertex',name:'Vertex Apparel',type:'US · Startup',score:65},
];

function globalSearch(query){
  const q=query.toLowerCase().trim();
  const container=document.getElementById('search-results');
  if(!q){hideSearchResults();return;}
  const results=SEARCH_DATA.filter(d=>d.name.toLowerCase().includes(q)||d.type.toLowerCase().includes(q)).slice(0,6);
  if(!results.length){hideSearchResults();return;}
  container.innerHTML=results.map(r=>`
    <div class="sr-item" onclick="hideSearchResults();showLeadDetail('${r.key}')">
      <div class="sr-av">${r.name.substring(0,2).toUpperCase()}</div>
      <div style="flex:1"><div class="sr-name">${r.name.replace(new RegExp(query,'gi'),m=>`<mark style="background:var(--orange-10);color:var(--orange)">${m}</mark>`)}</div><div style="font-size:10px;color:var(--s500)">${r.type}</div></div>
      <div class="sr-score">${r.score}</div>
    </div>`).join('');
  container.style.display='block';
}
function hideSearchResults(){
  document.getElementById('search-results').style.display='none';
}

// ── NOTES SYSTEM ─────────────────────────────────
function toggleNotes(){
  const d=document.getElementById('notes-drawer');
  d.classList.toggle('open');
  document.getElementById('notes-chevron').style.transform=d.classList.contains('open')?'rotate(90deg)':'';
}

function addNote(){
  const lead=document.getElementById('notes-lead-input').value.trim();
  const text=document.getElementById('notes-text-input').value.trim();
  if(!text) return;
  const note={lead:lead||'General',text,time:new Date().toLocaleTimeString()};
  STATE.notes.push(note);
  document.getElementById('notes-lead-input').value='';
  document.getElementById('notes-text-input').value='';
  renderNotes();
  toast('success','Note Added',`Note saved for ${note.lead}`);
}

function renderNotes(){
  const body=document.getElementById('notes-body');
  const count=document.getElementById('notes-count');
  count.textContent=STATE.notes.length;
  if(!STATE.notes.length){body.innerHTML='<div style="text-align:center;padding:20px;color:var(--s500);font-size:12px">No notes yet. Add context about your leads here.</div>';return;}
  body.innerHTML=STATE.notes.map((n,i)=>`<div class="note-item"><div class="note-lead">${n.lead.toUpperCase()}</div><div class="note-text">${n.text}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><div class="note-time">${n.time}</div><button onclick="deleteNote(${i})" style="font-size:10px;color:var(--stop);background:none;border:none;cursor:pointer">Delete</button></div></div>`).join('');
}

function deleteNote(i){
  STATE.notes.splice(i,1);
  renderNotes();
}

// ── MISC ──────────────────────────────────────────
function exportCSV(){toast('info','Exporting CSV','Your lead data is being prepared...');setTimeout(()=>toast('success','CSV Ready','leadx-export.csv downloaded'),1500);}
function exportAnalytics(){toast('info','Generating Report','Preparing analytics export...');setTimeout(()=>toast('success','Report Ready','analytics-feb2026.pdf downloaded'),1500);}
function pauseSequence(lead){toast('warn','Sequence Paused',`Outreach to ${lead} paused — resume anytime`);}
function saveSettings(){toast('success','Settings Saved','Factory profile updated. HUNTER will use these details for outreach.');}
function toggleSkill(el){el.classList.toggle('active');const name=el.querySelector('.skill-name').textContent;toast(el.classList.contains('active')?'success':'info',el.classList.contains('active')?'Skill Activated':'Skill Disabled',`${name} ${el.classList.contains('active')?'is now active':'has been disabled'}`);}
function toggleSwitch(el){el.classList.toggle('on');toast('info','Setting Updated','Preference saved');}
function activateTone(chip){chip.closest('div').querySelectorAll('.tone-chip').forEach(c=>c.classList.remove('active'));chip.classList.add('active');toast('info','Tone Updated',`HUNTER will use ${chip.textContent} tone`);}
function switchAnalyticsPeriod(period,tab){tab.closest('.lt-tabs').querySelectorAll('.lt-tab').forEach(t=>t.classList.remove('active'));tab.classList.add('active');toast('info','Analytics Updated',`Showing ${period==='all'?'all-time':period+'-day'} analytics`);}
function filterSignalViewUrgency(urgency){filterSignalView(urgency);}

// ── SIGNAL FILTER MODAL ───────────────────────────
// Note: the original leadx_v3.html wired the "Filter Signals" button to
// showFilterModal() but never defined it (dead button). This stub reuses the
// existing showModal + filterSignalView logic so the control works as expected.
function showFilterModal(){
  const opts=[
    {k:'all',label:'All Signals',ic:'ic-list'},
    {k:'strike',label:'Strike — Critical / Urgent',ic:'ic-zap'},
    {k:'monitor',label:'Monitor — Medium / Low',ic:'ic-eye'},
    {k:'compliance',label:'Compliance signals only',ic:'ic-shield'}
  ];
  const body='<div style="display:flex;flex-direction:column;gap:8px">'+opts.map(o=>
    `<div class="filter-chip" style="justify-content:flex-start;gap:10px;padding:12px 14px" onclick="filterSignalView('${o.k}');closeModal()"><svg class="ic" width="13" height="13"><use href="#${o.ic}"/></svg>${o.label}</div>`
  ).join('')+'</div>';
  showModal({title:'Filter Signals',icon:'ic-filter',body,actions:[{label:'Close',cls:'ghost',action:()=>closeModal()}]});
}

// ── NOTIFICATIONS ─────────────────────────────────
function toggleNotifDrop(){
  const d=document.getElementById('notif-drop');
  d.style.display=d.style.display==='none'?'block':'none';
}
function clearNotifs(e){
  e.stopPropagation();
  document.querySelectorAll('.nd-item.unread').forEach(i=>i.classList.remove('unread'));
  document.querySelector('.notif-dot')?.remove();
  toast('info','Notifications','All marked as read');
  document.getElementById('notif-drop').style.display='none';
}
function handleNotif(type){
  document.getElementById('notif-drop').style.display='none';
  if(type==='primark'||type==='reply') hunterContext('primark');
  else if(type==='inditex') hunterContext('inditex');
  else if(type==='won'){switchView('leads',null);}
}

// ── USER MENU ─────────────────────────────────────
function showUserMenu(){
  showModal({title:'Account',icon:'ic-contact',body:`
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px">
      <div style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,var(--orange),var(--orange-3));display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:18px;font-weight:700;color:#fff;box-shadow:0 0 20px rgba(249,115,22,.4)">RK</div>
      <div><div style="font-size:16px;font-weight:700">Rafiqul Karim</div><div style="font-size:12px;color:var(--s500)">VP Sales · Delta Textiles Ltd.</div><div style="font-family:var(--mono);font-size:10px;color:var(--orange);margin-top:4px">Strike Plan · Garment Skill Active</div></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px">
      <div onclick="closeModal();switchView('settings',null)" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r8);cursor:pointer;transition:background .18s" onmouseover="this.style.background='rgba(255,255,255,.06)'" onmouseout="this.style.background=''"><svg class="ic" width="14" height="14"><use href="#ic-settings"/></svg><span style="font-size:13px">Settings</span></div>
      <div onclick="closeModal();showUpgradeModal()" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r8);cursor:pointer;transition:background .18s" onmouseover="this.style.background='rgba(255,255,255,.06)'" onmouseout="this.style.background=''"><svg class="ic" width="14" height="14"><use href="#ic-layers"/></svg><span style="font-size:13px">Upgrade Plan</span></div>
      <div onclick="closeModal();showKeyboardShortcuts()" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r8);cursor:pointer;transition:background .18s" onmouseover="this.style.background='rgba(255,255,255,.06)'" onmouseout="this.style.background=''"><svg class="ic" width="14" height="14"><use href="#ic-info"/></svg><span style="font-size:13px">Keyboard Shortcuts</span></div>
      <div style="height:1px;background:var(--border);margin:4px 0"></div>
      <div onclick="closeModal();logout()" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r8);cursor:pointer;transition:background .18s;color:var(--stop)" onmouseover="this.style.background='rgba(239,68,68,.06)'" onmouseout="this.style.background=''"><svg class="ic" width="14" height="14"><use href="#ic-logout"/></svg><span style="font-size:13px">Sign Out</span></div>
    </div>
  `,actions:[]});
}

// ── KEYBOARD SHORTCUTS ────────────────────────────
function showKeyboardShortcuts(){
  const c=document.getElementById('kbd-container');
  c.innerHTML=`<div class="kbd-overlay" id="kbd-overlay" onclick="if(event.target===this)closeKbd()">
    <div class="kbd-panel">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
        <div class="kbd-title">Keyboard Shortcuts</div>
        <div onclick="closeKbd()" style="cursor:pointer;color:var(--s500)"><svg class="ic" width="14" height="14"><use href="#ic-x"/></svg></div>
      </div>
      ${[['Open HUNTER','H'],['New Lead','N'],['Global Search','/'],['Dashboard','D'],['Leads','L'],['Signals','S'],['Analytics','A'],['Outreach','O'],['Settings',','],['Field Notes','F'],['Keyboard Shortcuts','?'],['Close / Escape','ESC']].map(([a,k])=>`<div class="kbd-row"><span>${a}</span><kbd class="kbd-key">${k}</kbd></div>`).join('')}
    </div>
  </div>`;
}
function closeKbd(){document.getElementById('kbd-container').innerHTML='';}

// ── COUNTDOWN TIMERS ─────────────────────────────
function updateCountdowns(){
  const elapsedSec=(Date.now()-STATE.countdownStart)/1000;
  // Simulate 1 second per tick as 10 minutes real-time for demo feel
  const elapsedDays=elapsedSec/86400;
  Object.entries(STATE.countdownBase).forEach(([key,base])=>{
    const remaining=Math.max(0,Math.round(base-elapsedDays));
    const el=document.getElementById('cd-'+key);
    if(el){
      const num=el.querySelector('.cd-num');
      if(num) num.textContent=remaining;
      el.className='countdown '+(remaining<30?'cd-urgent':remaining<60?'cd-warn':'cd-ok');
    }
  });
}

// ── DRAG AND DROP KANBAN ─────────────────────────
let dragCard=null,dragCol=null;
function initDragDrop(){
  document.querySelectorAll('.k-card').forEach(card=>{
    card.setAttribute('draggable','true');
    card.addEventListener('dragstart',e=>{
      dragCard=card;
      dragCol=card.closest('.k-list');
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed='move';
    });
    card.addEventListener('dragend',e=>{
      card.classList.remove('dragging');
      document.querySelectorAll('.k-list').forEach(l=>{
        l.classList.remove('drag-over');
        l.style.background='';
      });
    });
  });
  document.querySelectorAll('.k-list').forEach(list=>{
    list.addEventListener('dragover',e=>{
      e.preventDefault();
      e.dataTransfer.dropEffect='move';
      list.style.background='rgba(249,115,22,.04)';
    });
    list.addEventListener('dragleave',()=>{list.style.background='';});
    list.addEventListener('drop',e=>{
      e.preventDefault();
      list.style.background='';
      if(dragCard&&dragCard.closest('.k-list')!==list){
        const colName=list.closest('.k-col')?.querySelector('.k-col-title')?.textContent||'';
        list.insertBefore(dragCard,list.firstChild);
        toast('success','Lead Moved',`Lead moved to ${colName}`);
        addHunterMessage(`<div class="msg-tc"><svg class="ic" width="8" height="8"><use href="#ic-refresh"/></svg> pipeline updated</div>Lead moved to <strong>${colName}</strong> stage. I've updated the follow-up sequence accordingly.`);
      }
      dragCard=null;
    });
  });
}

// ── CLOSE DROPDOWNS ──────────────────────────────
function closeDropdowns(e){
  const drop=document.getElementById('notif-drop');
  if(drop&&(!e||!document.getElementById('notif-btn')?.contains(e.target))){
    drop.style.display='none';
  }
  if(e&&!document.getElementById('global-search')?.contains(e.target)){
    hideSearchResults();
  }
}

// ── AUTO SIGNAL TICKER ────────────────────────────
function addLiveSignal(){
  const signals=[
    {dot:'o',text:'Zara reported 8% sourcing expansion · Bangladesh preferred · Knitwear',score:'88/A'},
    {dot:'r',text:'Primark compliance team posted 3 job ads · Dhaka · Supplier screening',score:'94/A'},
    {dot:'g',text:'Nike updated vendor compliance portal · BSCI mandatory 2027',score:'76/B'},
    {dot:'g',text:'H&M hired VP Sustainability · Global factory expansion signal',score:'78/B'},
    {dot:'o',text:'ASOS audit window extended by 2 weeks · Submit before April 15',score:'86/A'},
  ];
  const s=signals[Math.floor(Math.random()*signals.length)];
  const ticker=document.getElementById('ticker-scroll');
  if(!ticker) return;
  const item=document.createElement('span');
  item.className='tick-item';
  item.innerHTML=`<span class="tick-dot ${s.dot}"></span>${s.text} · <span class="tick-score">${s.score}</span>`;
  ticker.appendChild(item.cloneNode(true));
  toast('info','New Signal',s.text.substring(0,60)+'...');
}

// ── KEYBOARD LISTENER ─────────────────────────────
document.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA') return;
  const map={h:openHunter,n:showNewLeadModal,d:()=>switchView('dashboard',null),l:()=>switchView('leads',null),s:()=>switchView('signals',null),a:()=>switchView('analytics',null),o:()=>switchView('outreach',null),f:toggleNotes,'?':showKeyboardShortcuts,',':()=>switchView('settings',null)};
  if(e.key==='/'){e.preventDefault();document.getElementById('global-search')?.focus();}
  else if(e.key==='Escape'){closeModal();closeKbd();document.getElementById('global-search').value='';hideSearchResults();}
  else{const fn=map[e.key.toLowerCase()];if(fn){e.preventDefault();fn();}}
});

// ── INIT ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded',()=>{
  // Animate KPI cards
  document.querySelectorAll('.kpi-card').forEach((el,i)=>{
    el.style.opacity='0';el.style.transform='translateY(12px)';
    setTimeout(()=>{el.style.transition='all .4s ease';el.style.opacity='1';el.style.transform='translateY(0)';},80+i*70);
  });
  // Welcome toast
  setTimeout(()=>toast('info','HUNTER Active','12 signals detected. 3 require immediate action today.'),900);
  setTimeout(()=>toast('warn','38 Days','Primark BSCI window closing. Act now for SS2027 approval.'),2200);
  // Init drag and drop
  setTimeout(initDragDrop,500);
  // Countdown timer
  updateCountdowns();
  setInterval(updateCountdowns,5000);
  // Auto signal every 45 seconds
  setInterval(addLiveSignal,45000);
  // Mobile sidebar overlay
  if(window.innerWidth<=768){
    document.addEventListener('click',e=>{
      if(document.getElementById('sidebar').classList.contains('mobile-open')&&!document.getElementById('sidebar').contains(e.target)&&!document.querySelector('.topbar-toggle')?.contains(e.target)){
        document.getElementById('sidebar').classList.remove('mobile-open');
      }
    });
  }
});
