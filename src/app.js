'use strict';
const $=(s,r=document)=>r.querySelector(s), esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P=D.presets, NOZ=['0.2','0.4','0.6','0.8'];
/* ---------- index ---------- */
const E={}, SECS=['process','filament','printer','prefs'];
SECS.forEach(s=>D[s].forEach(p=>p.g.forEach(g=>g.r.forEach(r=>{r.sec=s;r.page=p.id;r.grp=g;E[r.k]=r}))));
D.ui.forEach(g=>g.r.forEach(r=>{r.sec='ui';r.page=g.id;r.grp=g;E[r.k]=r}));
const opts=r=>r.o||D.sets[r.set];
/* ---------- state ---------- */
const KEY='bambu-guide-v1';
const fresh=()=>({lang:'both',theme:'light',adv:true,nozzle:'0.4',flow:0,plate:'Textured PEI Plate',proc:'',mods:{},pmods:{},prefs:{},fmods:[{},{},{},{}],
 fils:[{c:'#161616',p:'Generic PLA'},{c:'#C8102E',p:'Generic PLA'},{c:'#FFFFFF',p:'Generic PLA'},{c:'#00883D',p:'Generic PLA'}],ctx:'process',page:'quality',sel:'layer_height',win:null,cur:0,view:'side',layer:'mid'});
let S=fresh();
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&Array.isArray(o.fils)&&o.fils.length&&o.fmods?.length===o.fils.length&&E[o.sel])S=Object.assign(S,o,{win:null})}catch(e){}
if(S.ctx!=='process'&&S.ctx!=='ui'){S.ctx='process';S.page='quality';S.sel='layer_height'}
const save=()=>{try{localStorage.setItem(KEY,F3?JSON.stringify(Object.assign(JSON.parse(snap),{lang:S.lang,theme:S.theme,adv:S.adv})):JSON.stringify(S))}catch(e){}};
/* ---------- presets ---------- */
const machine=()=>P.machine[`Bambu Lab P2S ${S.nozzle} nozzle`];
const procs=()=>Object.keys(P.process).filter(n=>P.process[n]._c.includes(S.nozzle));
if(!procs().includes(S.proc))S.proc=machine()._def;
const short=n=>n.split(' @')[0];
function fils(){const m={};for(const n in P.filament){const c=P.filament[n]._c||P.filament[D.fbase]._c;if(c.includes(S.nozzle))m[short(n)]=n}return m}
function filPreset(i){const m=fils(),n=m[S.fils[i].p]||m['Generic PLA'];return Object.assign({},P.filament[D.fbase],P.filament[n])}
const pick=v=>Array.isArray(v)?v[S.flow]:v;
function base(r){let v=fileBase(r);if(v!==undefined)return v;
 if(r.sec==='process')v=P.process[S.proc][r.k];
 else if(r.sec==='printer')v=machine()[r.k];
 else if(r.sec==='filament')v=filPreset(S.cur)[r.k];
 v=pick(v);return v===undefined||v===''&&r.t!=='a'?r.d:v}
const store=r=>r.sec==='process'?S.mods:r.sec==='printer'?S.pmods:r.sec==='prefs'?S.prefs:S.fmods[S.cur];
const get=r=>{const m=store(r);return r.k in m?m[r.k]:base(r)};
const isMod=r=>r.sec!=='ui'&&r.k in store(r);
const v=new Proxy({},{get:(_,k)=>E[k]?get(E[k]):undefined});
const fnc={};const test=x=>x?!!(fnc[x]||(fnc[x]=new Function('v','return '+x)))(v):true;
const num=k=>parseFloat(v[k])||0;
/* ---------- bilingual helpers ---------- */
// keep numbers, percentages and formulas left-to-right inside Arabic text
const arT=s=>esc(s).replace(/[\d(][\d.()%]*(?: [×÷≈=+] [\d.()%]*[\d)%])+|(?<![\d.])-\d[\d.]*%?|\d[\d.]*%/g,m=>'\u2066'+m+'\u2069');
const two=(e,a)=>`<span class="en" lang="en" dir="ltr">${esc(e)}</span><span class="ar" lang="ar" dir="rtl">${arT(a)}</span>`;
const pair=(e,a)=>S.lang==='ar'?a:S.lang==='en'?e:`${e} | ${a}`;
const ico=n=>n?`<img class="ico" alt="" src="${D.icons[n]}">`:'';
const optText=o=>S.lang==='ar'?o[2]:S.lang==='en'?o[1]:(o[1]===o[2]?o[1]:`${o[1]} · ${o[2]}`);
function show(r){const x=get(r);if(r.t==='c')return x==='1'?pair('On','مفعّل'):pair('Off','معطّل');
 if(r.t==='f')return x==='0'?pair('Default','افتراضي'):x;
 if(r.t==='s'||r.t==='p'){const o=opts(r).find(o=>o[0]===x);return o?optText(o):x}
 if(r.t==='o'&&x==='nil')return pair('From printer','من الطابعة');
 if(r.t==='g'||r.t==='a'||r.t==='k')return'';return x===''?'':r.u==='%'?strip(r,x)+'%':x+(r.u&&!String(x).endsWith('%')?' '+r.u:'')}
/* ---------- controls ---------- */
const strip=(r,x)=>r.u==='%'?String(x).replace('%',''):x;
function control(r,off){const x=get(r),d=off||r.lock?'disabled':'',id=`id="c_${r.k}" data-k="${r.k}" aria-label="${esc(r.e+' / '+r.a)}"`;
 const u=r.u?`<span class="u">${esc(r.u)}</span>`:'';
 switch(r.t){
 case'c':return`<button ${id} class="chk ${x==='1'?'on':''}" role="checkbox" aria-checked="${x==='1'}" ${d}>${x==='1'?'✓':''}</button>`;
 case's':case'p':{const l=opts(r),o=l.find(o=>o[0]===x)||l[0];const s=`<select ${id} ${d}>${l.map(o=>`<option value="${esc(o[0])}" ${o[0]===x?'selected':''}>${esc(optText(o))}</option>`).join('')}</select>`;
  return r.t==='p'?`<div class="pat">${ico(o[5])}${s}</div>`:s}
 case'f':return`<select ${id} ${d}><option value="0">${pair('Default','افتراضي')}</option>${S.fils.map((f,i)=>`<option value="${i+1}" ${x===String(i+1)?'selected':''}>${i+1} · ${esc(f.p)}</option>`).join('')}</select>`;
 case'a':case'g':return`<textarea ${id} ${r.t==='g'?'readonly':''} spellcheck="false">${esc(x)}</textarea>`;
 case'k':return`<label class="box" style="background:${esc(S.fils[S.cur].c)}"><input type="color" data-color="${S.cur}" value="${S.fils[S.cur].c}" aria-label="Color" style="opacity:0"></label>`;
 case'o':{const on=x!=='nil';return`<div class="pat"><button class="chk ${on?'on':''}" data-ov="${r.k}" role="checkbox" aria-checked="${on}" aria-label="Override ${esc(r.e)}">${on?'✓':''}</button><div class="box"><input type="text" ${id} value="${on?esc(x):'N/A'}" ${on?'':'disabled'}>${u}</div></div>`}
 case'i':return`<div class="box"><span class="spin"><button data-st="1" data-k="${r.k}" ${d} tabindex="-1" aria-label="+">▲</button><button data-st="-1" data-k="${r.k}" ${d} tabindex="-1" aria-label="-">▼</button></span><input type="text" inputmode="decimal" ${id} value="${esc(strip(r,x))}" ${d}>${u}</div>`;
 default:return`<div class="box"><input type="text" ${r.t==='n'?'inputmode="decimal"':''} ${id} value="${esc(strip(r,x))}" ${d}>${u}</div>`}}
function row(r){const off=!test(r.en);
 const l=`<button class="lab" data-go="${r.k}">${r.e===r.a?`<span>${esc(r.e)}</span>`:two(r.e,r.a)}</button>`, rs=isMod(r)?`<button class="rst" data-rst="${r.k}" title="${pair('Reset','إرجاع')}" aria-label="Reset">↺</button>`:'<span></span>';
 const c=`${isMod(r)?'mod':''} ${S.sel===r.k?'sel':''} ${off||r.lock?'off':''}`;
 if(r.t==='a'||r.t==='g')return`<div class="wide row0 ${c}" data-row="${r.k}">${l}${control(r,off)}</div>`;
 return`<div class="row ${c}" data-row="${r.k}">${l}${rs}<div>${control(r,off)}</div></div>`}
function rows(page,adv){let h='';for(const g of page.g){let b='',last=null;
  for(const r of g.r){if(!adv&&r.adv||!test(r.if))continue;
   const n=r.row?r.row[0]:null;if(last&&n!==last)b+='</div>';if(n&&n!==last)b+=`<div class="multi"><div class="rl">${two(...r.row)}</div>`;last=n;b+=row(r)}
  if(last)b+='</div>';if(b)h+=`<div class="gh">${ico(g.ic)}${two(g.e,g.a)}</div>${b}`}
 return h||`<p>${two('Turn on Advanced to see these settings.','فعّل Advanced لإظهار هذه الإعدادات.')}</p>`}
const tabs=(sec,pages,cur)=>`<div class="tabs" role="tablist">${pages.map(p=>`<button role="tab" aria-selected="${p.id===cur}" class="${p.id===cur?'on':''}" data-page="${sec}:${p.id}">${two(p.e,p.a)}</button>`).join('')}</div>`;
const advTog=()=>`<button class="lab" style="width:auto" data-ui="c_adv">${two('Advanced','متقدم')}</button><button class="tog ${S.adv?'on':''}" data-adv role="switch" aria-checked="${S.adv}" aria-label="Advanced"></button>`;
/* ---------- side panel ---------- */
const PL={'Textured PEI Plate':['سطح PEI المحبب','#c9a24a','textured_plate_temp'],'Smooth PEI Plate / High Temp Plate':['سطح PEI الأملس','#b98a3c','hot_plate_temp'],'Engineering Plate':['السطح الهندسي','#5b6f7c','eng_plate_temp'],'Cool Plate':['Cool Plate','#4c6b8a','cool_plate_temp'],'Bambu Cool Plate SuperTack':['سطح SuperTack','#2f7f66','supertack_plate_temp']};
let procPage='quality';
function side(){const keep=$('#side .rows:not(#winHost *)')?.scrollTop||0, fl=Object.keys(fils());
 const pages=D.process.filter(p=>S.adv||p.g.some(g=>g.r.some(r=>!r.adv)));
 if(!pages.some(p=>p.id===procPage))procPage='quality';
 const host=$('#winHost'), dirty=Object.keys(S.mods).length;
 const h=`<div class="sh"><button class="lab" style="width:auto" data-ui="n_printer">${two('Printer','الطابعة')}</button><span class="sp"></span><button class="ic" data-ui="n_psel" aria-label="Printer selection">⚙</button></div>
 <div class="prn"><div><button data-ui="n_printer"><img src="${D.printerPic}" alt=""><br>${esc(F3&&!F3.mk?F3.printer:'Bambu Lab P2S')}</button><button class="pen" data-win="printer" title="${pair('Printer settings','إعدادات الطابعة')}" aria-label="Printer settings">✎</button></div>
 <div><button class="sw" style="background:${PL[S.plate][1]}" data-ui="n_bed" aria-label="Plate type"></button><select data-s="plate" aria-label="Plate type">${Object.keys(PL).map(p=>`<option value="${p}" ${p===S.plate?'selected':''}>${pair(p,PL[p][0])}</option>`).join('')}</select></div>
 <button class="sync" data-ui="n_sync"><span style="color:var(--g);font-size:20px;line-height:1">⟳</span><span>${two('Sync info','مزامنة')}</span></button></div>
 <div class="noz"><label><button class="lab" data-ui="n_dia">${two('Diameter','القطر')}</button><select data-s="nozzle" ${F3&&!F3.mk?'disabled':''} aria-label="Nozzle diameter">${NOZ.map(n=>`<option ${n===S.nozzle?'selected':''}>${n}</option>`).join('')}</select></label>
 <label><button class="lab" data-ui="n_flow">${two('Flow','التدفق')}</button><select data-s="flow" aria-label="Nozzle flow"><option value="0">Standard</option><option value="1" ${S.flow?'selected':''}>High Flow</option></select></label></div>
 <div class="sh"><button class="lab" style="width:auto" data-ui="f_slot">${two('Project Filaments','فيلامنتات المشروع')}</button><span class="sp"></span><div class="pill"><button data-ui="f_purge">${pair('Purging volumes','كميات التفريغ').split(' | ')[0]}</button></div><button class="ic" data-fil="add" aria-label="Add filament">＋</button><button class="ic" data-fil="del" aria-label="Remove filament">－</button><button class="ic" data-ui="f_ams" aria-label="Sync with AMS">⇄</button><button class="ic" data-ui="f_set" aria-label="Filament selection">⚙</button></div>
 <div class="fils">${S.fils.map((f,i)=>`<div class="fil"><span class="chip" style="background:${esc(f.c)};color:${lum(f.c)?'#000':'#fff'}">${i+1}<input type="color" value="${f.c}" data-color="${i}" aria-label="Color ${i+1}"></span><select data-filp="${i}" aria-label="Filament ${i+1}">${(fl.includes(f.p)?fl:[f.p,...fl]).map(n=>`<option ${n===f.p?'selected':''}>${esc(n)}</option>`).join('')}</select><button class="dots" data-win="filament" data-i="${i}" title="${pair('Edit filament','تعديل الفيلامنت')}" aria-label="Edit filament ${i+1}">…</button></div>`).join('')}</div>
 <button class="mix" data-ui="f_mix">＋ ${two('Add Mixed Filament','إضافة فيلامنت ممزوج')}</button>
 <div class="sh"><button class="lab" style="width:auto" data-ui="c_preset">${two('Process','العملية')}</button><div class="pill" data-ui="c_scope"><button class="on">Global</button><button>Objects</button></div><span class="sp"></span>${advTog()}<button class="ic" data-ui="c_list" aria-label="Object table">☰</button><button class="ic" data-ui="c_cmp" aria-label="Compare presets">⇆</button></div>
 <div class="preset"><select data-s="proc" aria-label="Process preset" ${F3&&!F3.pk?'disabled':''}>${F3&&!F3.pk?`<option selected>${esc(F3.proc||'-')}</option>`:''}${procs().map(n=>`<option value="${esc(n)}" ${n===S.proc&&!(F3&&!F3.pk)?'selected':''}>${n===S.proc&&dirty?'* ':''}${esc(n)}</option>`).join('')}</select>${dirty?`<button class="rst" data-rstall="mods" title="${pair('Reset all changes','إرجاع كل التغييرات')}" aria-label="Reset all">↺</button>`:''}<button class="sh-i" data-ui="c_save" aria-label="Save preset">💾</button></div>
 ${tabs('process',pages,procPage)}<div class="rows">${rows(D.process.find(p=>p.id===procPage),S.adv)}</div>`;
 const s=$('#side');const inside=host.parentNode===s;if(inside)host.remove();s.innerHTML=h;if(inside)s.append(host);$('.rows',s).scrollTop=keep}
const lum=c=>{const n=parseInt(c.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>140};
/* ---------- windows ---------- */
const WT={printer:['Printer settings','إعدادات الطابعة'],filament:['Filament settings','إعدادات الفيلامنت'],prefs:['Preferences','التفضيلات']};
function win(){const h=$('#winHost');if(!S.win){h.innerHTML='';return}const w=S.win,keep=$('.rows',h)?.scrollTop||0;
 const page=D[w.t].find(p=>p.id===w.page), nm=w.t==='printer'?(F3&&!F3.mk?F3.pr:`Bambu Lab P2S ${S.nozzle} nozzle`):w.t==='filament'?`${S.cur+1} · ${S.fils[S.cur].p}`:'';
 h.innerHTML=`<div class="win" role="dialog" aria-label="${WT[w.t][0]}"><div class="wt"><b>${two(...WT[w.t])}</b>${nm?`<span>${esc(nm)}</span>`:''}<button data-close aria-label="Close">✕</button></div>${w.t!=='prefs'?`<div class="preset" style="justify-content:flex-end">${advTog()}</div>`:''}${tabs(w.t,D[w.t],w.page)}<div class="rows">${rows(page,S.adv||w.t==='prefs')}</div></div>`;
 if(w.keep===w.page)$('.rows',h).scrollTop=keep;w.keep=w.page}
/* ---------- explanations ---------- */
function speedLimit(){const w=num('outer_wall_line_width')||.42,h=num('layer_height')||.2,i=S.ctx==='filament'?S.cur:0,mv=parseFloat(filVal(i,'filament_max_volumetric_speed'))||12;return[mv,h,w,Math.round(mv/(h*w)),i+1]}
function live(k){
 if(k==='layer_height'||k==='initial_layer_print_height'){const h=num('layer_height'),i=num('initial_layer_print_height');if(h<=0)return'';const n=Math.max(1,Math.ceil((50-i)/h-1e-6)+1);return two(`Now: a 50 mm tall part needs about ${n} layers.`,`الآن: قطعة بارتفاع 50 مم تحتاج نحو ${n} طبقة.`)}
 if(k==='outer_wall_speed'||k==='filament_max_volumetric_speed'){const[a,h,w,l,fi]=speedLimit(),s=num('outer_wall_speed');const ok=s<=l;return two(`Now, filament ${fi} allows ${l} mm/s on the outer wall (${a} ÷ (${h} × ${w})). The set speed is ${s} mm/s, so ${ok?'it can be reached':'the real speed will be lower'}.`,`الآن يسمح الفيلامنت ${fi} بسرعة ${l} مم/ث للجدار الخارجي (${a} ÷ (${h} × ${w})). السرعة المحددة ${s} مم/ث، ${ok?'ويمكن بلوغها':'لذلك ستكون السرعة الفعلية أقل'}.`)}
 if(k==='wall_loops'){const n=num('wall_loops'),t=n?num('outer_wall_line_width')+(n-1)*num('inner_wall_line_width'):0;return two(`Now: total wall thickness is about ${t.toFixed(2)} mm.`,`الآن: سُمك الجدار الكلي نحو ${t.toFixed(2)} مم.`)}
 if(k==='top_shell_layers'||k==='bottom_shell_layers'){const n=num(k)*num('layer_height');return two(`Now: about ${n.toFixed(2)} mm of solid plastic.`,`الآن: نحو ${n.toFixed(2)} مم من البلاستيك المصمت.`)}
 return''}
function dep(x){const ks=[...new Set([...x.matchAll(/v\.(\w+)/g)].map(m=>m[1]))].filter(k=>E[k]);return ks.map(k=>`<button data-go="${k}">${esc(S.lang==='ar'?E[k].a:E[k].e)}</button>`).join('، ')}
function card(r){const ui=r.sec==='ui';let m='';
 if(!ui){const s=show(r);if(s!=='')m+=`<span>${pair('Value','القيمة').replace(' | ',' / ')}: <b dir="auto">${esc(s)}</b></span>`;
  if(isMod(r)){const b=base(r),o=(r.t==='s'||r.t==='p')&&opts(r).find(o=>o[0]===b);m+=`<span class="m">${pair('Preset','الأصلية').replace(' | ',' / ')}: <b dir="auto">${esc(o?optText(o):r.t==='c'?(b==='1'?pair('On','مفعّل'):pair('Off','معطّل')):b)}</b></span>`}
  if(!test(r.if))m+=`<span>${two('Hidden now, depends on:','مخفي الآن، يعتمد على:')} ${dep(r.if)}</span>`;
  else if(!test(r.en))m+=`<span>${two('Disabled now, depends on:','معطّل الآن، يعتمد على:')} ${dep(r.en)}</span>`;
  if(r.lock)m+=`<span>${two('Read-only in the program','للقراءة فقط في البرنامج')}</span>`}
 const row=r.row&&!ui?r.row:null, te=row?`${row[0]}: ${r.e}`:r.e, ta=row?`${row[1]}: ${r.a}`:r.a, pc=D.pics[r.k], l=live(r.k), cur=!ui&&(r.t==='s'||r.t==='p')?get(r):null;
 return`<article class="card ${S.sel===r.k?'sel':''}" data-card="${r.k}"><h3 data-sel="${r.k}"><span class="en" style="display:flex;gap:8px;align-items:center">${ico(r.ic)}${esc(te)}</span><span class="ar">${esc(ta)}</span></h3>${m?`<div class="meta">${m}</div>`:''}
 <p class="ar" lang="ar">${arT(r.da)}</p><p class="en" lang="en">${esc(r.de)}</p>${pc?`<img class="pic pl" alt="" width="${pc[2]}" height="${pc[3]}" src="${pc[0]}"><img class="pic pd" alt="" width="${pc[2]}" height="${pc[3]}" src="${pc[1]}">`:''}
 ${r.ta?`<div class="tip"><p class="ar">${arT(r.ta)}</p><p class="en">${esc(r.te)}</p></div>`:''}${l?`<div class="live">${l}</div>`:''}
 ${cur!==null?`<ul class="opts">${opts(r).map(o=>`<li class="${o[0]===cur?'on2':''}"><button data-opt="${r.k}" data-v="${esc(o[0])}" class="${o[0]===cur?'on':''}" ${r.lock?'disabled':''}>${o[5]?ico(o[5]):'<span class="r"></span>'}<span><span class="n">${o[1]===o[2]?`<b>${esc(o[1])}</b>`:`<b class="en">${esc(o[1])}</b><b class="ar">${esc(o[2])}</b>`}</span>${o[4]?`<span class="d ar">${arT(o[4])}</span>`:''}${o[3]?`<span class="d en">${esc(o[3])}</span>`:''}</span></button></li>`).join('')}</ul>`:''}</article>`}
let dockId='';
function dock(jump){if(S.ctx==='file'){$('#dockHead').innerHTML=`<h1>${two('Your file','ملفك')}<small dir="auto">${esc(F3.name)}</small></h1><button data-ctx="process">${two('Settings','الإعدادات')}</button>`;const c=$('#cards'),k=dockId==='file'?c.scrollTop:0;dockId='file';c.innerHTML=filePage();c.scrollTop=k;return}
 const ui=S.ctx==='ui',src=ui?null:D[S.ctx].find(p=>p.id===S.page),gs=ui?D.ui:src.g;
 const t=ui?['Buttons and panels','الأزرار واللوحات']:[(S.ctx==='process'?'Process':WT[S.ctx][0])+' › '+src.e,(S.ctx==='process'?'العملية':WT[S.ctx][1])+' ‹ '+src.a];
 $('#dockHead').innerHTML=`<h1>${two(...t)}</h1>${F3?`<button data-fshow class="fb">${two('Your file','ملفك')}</button>`:''}<button data-ctx="${ui?'process':'ui'}">${ui?two('Settings','الإعدادات'):two('Buttons','الأزرار')}</button>`;
 const c=$('#cards'),id=S.ctx+S.page,keep=id===dockId?c.scrollTop:0;dockId=id;
 c.innerHTML=gs.map(g=>`<div class="gh">${ico(g.ic)}${two(g.e,g.a)}</div>${g.r.map(card).join('')}`).join('')+`<p class="foot ar">محاكاة تعليمية غير رسمية مبنية على Bambu Studio 2.9.2.65. البرنامج وأيقوناته ورسوماته من Bambu Lab برخصة AGPL-3.0.</p><p class="foot en">Unofficial learning replica based on Bambu Studio 2.9.2.65. The program, its icons and illustrations are by Bambu Lab, licensed AGPL-3.0.</p>`;
 c.scrollTop=keep;if(jump)reveal(c,`[data-card="${S.sel}"]`,1)}
function reveal(box,sel,top){const e=box&&$(sel,box);if(!e)return;for(let i=0;i<3;i++){const a=e.getBoundingClientRect(),b=box.getBoundingClientRect();if(top)box.scrollTop+=a.top-b.top-10;else if(a.top<b.top||a.bottom>b.bottom)box.scrollTop+=a.top-b.top-b.height/3}}
/* ---------- chrome ---------- */
function chrome(){const h=document.documentElement;h.dataset.lang=S.lang;h.dataset.theme=S.theme;h.lang=S.lang==='en'?'en':'ar';
 const T=[['u_home','⌂',''],['u_prepare','Prepare','التحضير'],['u_preview','Preview','المعاينة'],['u_device','Device','الجهاز'],['u_project','Project','المشروع'],['u_calib','Calibration','المعايرة'],['u_filman','Filament Manager','مدير الفيلامنت']];
 $('#tabbar').innerHTML=T.map(([k,e,a])=>`<button data-ui="${k}" class="${k==='u_prepare'?'on':''}" ${a?'':'aria-label="Home"'}>${a?`<span class="en">${e}</span><small class="ar">${a}</small>`:e}</button>`).join('')+`<span class="gap"></span><button class="act" data-ui="u_slice">${two('Slice plate','تقطيع السطح')}</button><button class="act off" data-ui="u_print">${two('Print plate','طباعة السطح')}</button>`;
 document.querySelectorAll('#lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===S.lang));
 $('#q').placeholder=pair('Search all settings','ابحث في كل الإعدادات').replace(' | ',' / ');
 const bt=(r)=>`<button data-ui="${r.k}" class="${S.sel===r.k?'sel':''}" title="${esc(pair(r.e,r.a))}" aria-label="${esc(r.e)}">${ico(r.ic)}</button>`;
 $('#toolbar').innerHTML=D.ui[0].r.map(bt).join('');$('#plateBtns').innerHTML=D.ui[1].r.map(bt).join('');
 const L=[['plate','Plate','السطح'],['side','Side section','مقطع جانبي'],['top','One layer','طبقة واحدة']],Y=[['first','First','الأولى'],['mid','Middle','الوسطى'],['last','Top','العليا']];
 $('#viewSwitch').innerHTML=`<div class="g">${L.map(([k,e,a])=>`<button data-view="${k}" class="${S.view===k?'on':''}">${pair(e,a).replace(' | ',' · ')}</button>`).join('')}</div>${S.view==='top'?`<div class="g">${Y.map(([k,e,a])=>`<button data-layer="${k}" class="${S.layer===k?'on':''}">${pair(e,a).replace(' | ',' · ')}</button>`).join('')}</div>`:''}`;
 const vm=$('#main').dataset.v;$('#main').className='v-'+vm;[['side','Settings','الإعدادات'],['stage','Drawing','الرسم'],['dock','Explanation','الشرح']].forEach(([k,e,a])=>{const b=$(`#mobileNav [data-m=${k}]`);b.textContent=pair(e,a).split(' | ').pop();b.classList.toggle('on',k===vm)})}
function place(){const n=innerWidth<1480,h=$('#winHost'),t=n?$('#side'):$('#stage');if(h.parentNode!==t)t.append(h);const m=$('#main');if(!m.dataset.v)m.dataset.v=innerWidth<=820?'side':'dock';if(innerWidth>820&&m.dataset.v==='side')m.dataset.v='dock'}
function all(jump){place();chrome();side();win();dock(jump);draw();save()}
let tt;function toast(e,a){const t=$('#toast');t.innerHTML=two(e,a);t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,6000)}
/* ---------- actions ---------- */
function go(k,o={}){const r=E[k];if(!r)return;S.sel=k;S.ctx=r.sec;S.page=r.page;
 if(r.sec!=='ui'){if(r.adv&&!S.adv)S.adv=true;
  if(r.sec==='process'){procPage=r.page;S.win=null}else if(!S.win||S.win.t!==r.sec||S.win.page!==r.page)S.win={t:r.sec,page:r.page}
  const pv={skirt_loops:'top',skirt_height:'side',seam_position:'top',sparse_infill_pattern:'top',sparse_infill_density:'top',infill_direction:'top',wall_loops:'top',top_surface_pattern:'top',bottom_surface_pattern:'top',brim_type:'top',brim_width:'top',fuzzy_skin:'top',layer_height:'side',enable_support:'side',support_type:'side',raft_layers:'side',top_shell_layers:'side',bottom_shell_layers:'side',enable_prime_tower:'plate',ironing_type:'top'}[k];
  if(pv){S.view=pv;if(pv==='top')S.layer=/^top_|ironing/.test(k)?'last':/^bottom|brim|skirt/.test(k)?'first':'mid'}}
 if(o.dock&&innerWidth<=820)$('#main').dataset.v='dock';else if(o.dock&&$('#main').dataset.v==='stage'&&innerWidth<1480)$('#main').dataset.v='dock';
 all(true);if(r.sec!=='ui')reveal(r.sec==='process'?$('#side .rows'):$('#winHost .rows'),`[data-row="${k}"]`)}
function set(r,x){x=String(x).trim();
 if(r.t==='n'||r.t==='i'){const pc=x.includes('%'),n=parseFloat(x.replace(',','.').replace('%',''));if(!isFinite(n)){toast('Please enter a number.','أدخل رقماً من فضلك.');return all()}x=String(r.t==='i'?Math.round(n):n)+(r.u==='%'&&String(r.d).includes('%')||pc&&r.u==='%'?'%':'')}
 if(r.k==='layer_height'){if(+x>+S.nozzle){toast('Layer height cannot exceed nozzle diameter. It was reset to the preset value.','لا يمكن أن يتجاوز ارتفاع الطبقة قطر الفوهة. أُعيدت القيمة الأصلية.');delete S.mods[r.k];return all()}
  const lo=+pick(machine().min_layer_height),hi=+pick(machine().max_layer_height);if(+x<=0){toast('Layer height must be above 0.','يجب أن يكون ارتفاع الطبقة أكبر من 0.');return all()}if(+x<lo||+x>hi)toast(`Outside the printer's layer limits (${lo} to ${hi} mm). Quality may suffer.`,`خارج حدود الطابعة لارتفاع الطبقة (من ${lo} إلى ${hi} مم). قد تتأثر الجودة.`)}
 const m=store(r),b=String(base(r));if(x===b||(r.t==='n'&&parseFloat(x)===parseFloat(b)))delete m[r.k];else m[r.k]=x;
 if(r.k==='enable_prime_tower'&&x==='0'&&v.timelapse_type==='1')toast('Smooth timelapse needs the prime tower. The model may show flaws without it.','الفيديو المتسارع الناعم يحتاج برج التهيئة. قد تظهر عيوب بدونه.');
 if(r.k==='timelapse_type'&&x==='1'&&v.enable_prime_tower==='0')toast('Smooth timelapse needs the prime tower. Enable it in Others.','الفيديو المتسارع الناعم يحتاج برج التهيئة. فعّله من تبويب Others.');
 if(r.k==='spiral_mode'&&x==='1')toast('Spiral vase prints one wall, no infill and no top.','وضع المزهرية يطبع جداراً واحداً بلا حشو ولا سقف.');
 if(r.k==='pf_dark')S.theme=x==='1'?'dark':'light';
 S.sel=r.k;if(S.ctx!==r.sec||S.page!==r.page){S.ctx=r.sec;S.page=r.page}
 const id=document.activeElement?.id;all(true);if(id)document.getElementById(id)?.focus({preventScroll:true})}
document.addEventListener('click',e=>{const t=e.target.closest('button,[data-sel],[data-ui]');if(!e.target.closest('.search'))$('#hits').hidden=true;if(!t)return;const d=t.dataset;
 if(d.hit){$('#hits').hidden=true;$('#q').blur();return go(d.hit,{dock:1})}
 if(d.go)return go(d.go,{dock:1});if(d.sel){go(d.sel);return}
 if(d.rst){delete store(E[d.rst])[d.rst];return all()}if(d.rstall){S.mods={};return all()}
 if(d.opt)return set(E[d.opt],d.v);
 if(d.ov){const r=E[d.ov],m=store(r);if(get(r)!=='nil'){if(base(r)==='nil')delete m[r.k];else m[r.k]='nil'}else{const q={filament_retract_when_changing_layer:'retract_when_changing_layer',filament_wipe:'wipe'}[r.k]||r.k.replace('filament_','');m[r.k]=String(pick(machine()[q])??'0').replace(' Lift','')}S.sel=r.k;return all(true)}
 if(d.st){const r=E[d.k];return set(r,(parseFloat(get(r))||0)+ +d.st)}
 if(t.classList.contains('chk')&&d.k){const r=E[d.k];return set(r,get(r)==='1'?'0':'1')}
 if('adv'in d){S.adv=!S.adv;return all()}
 if(d.page){const[s,p]=d.page.split(':');S.ctx=s;S.page=p;if(s==='process')procPage=p;else S.win.page=p;const f=D[s].find(x=>x.id===p).g[0].r[0];S.sel=f.k;$('#side .rows').scrollTop=0;all(true);return}
 if(d.win){if(d.i)S.cur=+d.i;return go(D[d.win][0].g[0].r[0].k)}
 if('close'in d){S.win=null;S.ctx='process';S.page=procPage;S.sel=D.process.find(p=>p.id===procPage).g[0].r[0].k;return all(true)}
 if(d.fil){if(d.fil==='add'){if(S.fils.length>=16)return toast('This simulation stops at 16 filaments.','تتوقف هذه المحاكاة عند 16 فيلامنتاً.');S.fils.push({c:['#F4C20D','#0A6CFF','#FF7BAC','#8B5A2B'][S.fils.length%4],p:'Generic PLA'});S.fmods.push({})}else if(S.fils.length>1){S.fils.pop();S.fmods.pop();S.cur=Math.min(S.cur,S.fils.length-1);['support_filament','support_interface_filament','sparse_infill_filament','solid_infill_filament','wall_filament'].forEach(k=>{if(+S.mods[k]>S.fils.length)delete S.mods[k]})}return go('f_add')}
 if(d.l){S.lang=d.l;return all(true)}if(d.view){S.view=d.view;chrome();draw();return save()}if(d.layer){S.layer=d.layer;chrome();draw();return save()}
 if(d.m){$('#main').dataset.v=d.m;chrome();if(d.m==='dock')reveal($('#cards'),`[data-card="${S.sel}"]`,1);draw();return}
 if(d.ctx)return go(d.ctx==='ui'?'u_file':D.process.find(p=>p.id===procPage).g[0].r[0].k,{dock:1});
 if(t.id==='theme'){S.theme=S.theme==='dark'?'light':'dark';if(S.theme==='dark')S.prefs.pf_dark='1';else delete S.prefs.pf_dark;return all()}
 if(t.id==='prefsBtn')return go('pf_lang');
 const u=t.closest('[data-ui]');if(u)go(u.dataset.ui,{dock:1})});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.s){if(d.s==='flow')S.flow=+t.value;else S[d.s]=t.value;if(d.s==='nozzle'){if(!procs().includes(S.proc))S.proc=machine()._def;const m=fils();S.fils.forEach(f=>{if(!m[f.p])f.p='Generic PLA'});if(+v.layer_height>+S.nozzle)delete S.mods.layer_height}return go({plate:'n_bed',nozzle:'n_dia',flow:'n_flow',proc:'c_preset'}[d.s])}
 if(d.filp){if(F3?.fil[d.filp])F3.fil[d.filp].gone=1;S.fils[d.filp].p=t.value;S.fmods[d.filp]={};S.cur=+d.filp;return all()}
 if(d.color){S.fils[d.color].c=t.value;return all()}
 if(d.k)set(E[d.k],t.value)});
document.addEventListener('keydown',e=>{const t=e.target;
 if(t.id==='q'){const h=[...document.querySelectorAll('#hits button')],i=h.findIndex(b=>b.classList.contains('on'));
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!h.length)return;const n=(i+(e.key==='ArrowDown'?1:-1)+h.length)%h.length;h[i]?.classList.remove('on');h[n].classList.add('on');h[n].scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter')(h[i]||h[0])?.click();else if(e.key==='Escape')$('#hits').hidden=true;return}
 if(e.key==='Enter'&&t.matches('.box input'))t.dispatchEvent(new Event('change',{bubbles:true}));
 if((e.key==='ArrowUp'||e.key==='ArrowDown')&&t.matches('.box input[data-k]')&&E[t.dataset.k].t==='i'){e.preventDefault();set(E[t.dataset.k],(parseFloat(t.value)||0)+(e.key==='ArrowUp'?1:-1))}
 if(e.key==='Escape'&&S.win)$('[data-close]').click()});
/* ---------- search ---------- */
const norm=s=>s.toLowerCase().replace(/[\u064b-\u0652\u200e]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/_/g,' ');
const IX=Object.values(E).map(r=>({r,n:norm([r.e,r.a,...(r.row||[]),r.k].join(' ')),b:norm([r.de,r.da,r.ta||'',r.te||'',...((r.t==='s'||r.t==='p')?opts(r).flatMap(o=>[o[1],o[2]]):[])].join(' '))}));
$('#q').addEventListener('input',e=>{const w=norm(e.target.value).split(/\s+/).filter(Boolean),h=$('#hits');if(!w.length){h.hidden=true;return}
 const f=IX.map(x=>({r:x.r,s:w.every(q=>x.n.includes(q))?2+(x.n.startsWith(w[0])?1:0):w.every(q=>(x.n+x.b).includes(q))?1:0})).filter(x=>x.s).sort((a,b)=>b.s-a.s).slice(0,30);
 h.innerHTML=f.length?f.map(({r})=>{const pg=r.sec==='ui'?r.grp:D[r.sec].find(p=>p.id===r.page);return`<button data-hit="${r.k}" role="option">${r.row?two(r.row[0]+': '+r.e,r.row[1]+': '+r.a).replace('<span class="en"','<b class="en"').replace('</span><span','</b> <span'):`<b class="en">${esc(r.e)}</b> <span class="ar">${esc(r.a)}</span>`}<small>${esc(pair(pg.e,pg.a))}</small></button>`}).join(''):`<p>${two('No setting matches. Try another word.','لا يوجد إعداد مطابق. جرّب كلمة أخرى.')}</p>`;h.hidden=false});
$('#q').addEventListener('focus',e=>{if(e.target.value)$('#hits').hidden=false});
addEventListener('resize',()=>{place();chrome();draw()});
