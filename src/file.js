/* ---------- 3MF reader: everything happens in the browser, nothing is uploaded ---------- */
const fail=(e,a)=>Object.assign(new Error(e),{ui:[e,a]}), MAXTXT=32<<20;
async function zipOpen(f){
 const n=Math.min(f.size,65557),tail=new DataView(await f.slice(f.size-n).arrayBuffer());let p=n-22;while(p>=0&&tail.getUint32(p,true)!==0x06054b50)p--;
 const bad=()=>fail('This is not a valid 3MF file, or it is damaged.','هذا ليس ملف 3MF صالحاً، أو أن الملف تالف.');if(p<0)throw bad();
 const cs=tail.getUint32(p+12,true),co=tail.getUint32(p+16,true);if(co===0xffffffff)throw fail('This file is too large for the reader.','هذا الملف أكبر مما يستطيع القارئ فتحه.');if(co+cs>f.size)throw bad();
 const d=new DataView(await f.slice(co,co+cs).arrayBuffer()),dec=new TextDecoder(),m=new Map();let i=0;
 while(i+46<=cs&&d.getUint32(i,true)===0x02014b50){const a=d.getUint16(i+28,true),b=d.getUint16(i+30,true),c=d.getUint16(i+32,true);m.set(dec.decode(new Uint8Array(d.buffer,i+46,a)).replace(/\\/g,'/').replace(/^\//,''),{m:d.getUint16(i+10,true),c:d.getUint32(i+20,true),o:d.getUint32(i+42,true)});i+=46+a+b+c}
 if(!m.size)throw bad();
 // limit: stop after that many bytes. cut: return the part read instead of failing
 const read=async(name,limit=MAXTXT,cut)=>{const e=m.get(name);if(!e)return null;const h=new DataView(await f.slice(e.o,e.o+30).arrayBuffer());if(h.byteLength<30||h.getUint32(0,true)!==0x04034b50)throw bad();
  const s=e.o+30+h.getUint16(26,true)+h.getUint16(28,true);let st=f.slice(s,s+e.c).stream();if(e.m===8)st=st.pipeThrough(new DecompressionStream('deflate-raw'));else if(e.m)throw bad();
  const r=st.getReader(),out=[];let t=0;for(;;){let x;try{x=await r.read()}catch(_){throw bad()}if(x.done)break;out.push(x.value);t+=x.value.length;if(t>limit){r.cancel().catch(()=>{});if(cut)break;throw bad()}}return new Blob(out)};
 return{names:[...m.keys()],read,text:async(n,l,c)=>{const b=await read(n,l,c);return b?b.text():''}}}
const unent=s=>{for(let i=0;i<4&&/&[#\w]+;/.test(s);i++)s=new DOMParser().parseFromString(s.replace(/</g,'&lt;'),'text/html').documentElement.textContent;return s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()};
// ignore spelling differences: 0.20 = 0.2, 100 = 100% for percent fields, 0.5x0.5 = 0.5,0.5
const same=(a,b,r)=>{const c=x=>{x=String(x??'').trim();if(r?.u==='%')x=x.replace(/%$/,'');return/^[\d.,xX-]+$/.test(x)?x.replace(/[xX]/g,','):x};a=c(a);b=c(b);if(a===b)return true;const n=/^-?\d*\.?\d+%?$/;return n.test(a)&&n.test(b)&&a.endsWith('%')===b.endsWith('%')&&Math.abs(parseFloat(a)-parseFloat(b))<1e-6};
const PLATES={'Textured PEI Plate':'Textured PEI Plate','High Temp Plate':'Smooth PEI Plate / High Temp Plate','Smooth PEI Plate / High Temp Plate':'Smooth PEI Plate / High Temp Plate','Engineering Plate':'Engineering Plate','Cool Plate':'Cool Plate','Supertack Plate':'Bambu Cool Plate SuperTack','Bambu Cool Plate SuperTack':'Bambu Cool Plate SuperTack'};
async function parse3mf(f){const z=await zipOpen(f),has=n=>z.names.includes(n);
 if(!has('Metadata/project_settings.config')){
  if(has('Metadata/Slic3r_PE.config'))throw fail('This file was saved by PrusaSlicer. The reader supports Bambu Studio files only.','هذا الملف محفوظ من PrusaSlicer. القارئ يدعم ملفات Bambu Studio فقط.');
  if(z.names.some(n=>/\.model$/i.test(n)))throw fail('This 3MF holds a model only, with no print settings to show.','ملف 3MF هذا يحتوي المجسم فقط، ولا توجد فيه إعدادات طباعة لعرضها.');
  throw fail('This is not a 3MF print file.','هذا ليس ملف طباعة 3MF.')}
 let p;try{p=JSON.parse(await z.text('Metadata/project_settings.config'))}catch(e){if(e.ui)throw e}if(!p||typeof p!=='object'||Array.isArray(p))throw fail('The settings inside this file are damaged.','الإعدادات داخل هذا الملف تالفة.');
 const arr=x=>Array.isArray(x)?x.map(String):x===undefined||x===null?[]:[String(x)], one=x=>arr(x)[0]??'';
 const nf=Math.max(1,arr(p.filament_colour).length||arr(p.filament_settings_id).length), flow=one(p.nozzle_volume_type)==='High Flow'?1:0, vname='Direct Drive '+(flow?'High Flow':'Standard');
 const vi=k=>Math.max(0,arr(p[k]).indexOf(vname)),pi=vi('print_extruder_variant'),mi=vi('printer_extruder_variant'),si=arr(p.filament_self_index),fv=arr(p.filament_extruder_variant);
 const slot=i=>{const a=si.map((s,j)=>s===String(i+1)?j:-1).filter(j=>j>=0);return a.find(j=>fv[j]===vname)??a[0]};
 const raw=(sec,k,i=0)=>{let x=p[k];
  if(k==='printable_area'){const q=arr(x).join(',').split(',').map(s=>s.split('x').map(Number));if(!q.length||q.some(a=>a.length<2||a.some(isNaN)))return undefined;const w=j=>Math.max(...q.map(a=>a[j]))-Math.min(...q.map(a=>a[j]));return w(0)+' x '+w(1)}
  if(k==='top_one_wall_type'&&x===undefined&&p.only_one_wall_top!==undefined)return one(p.only_one_wall_top)==='1'?'all top':'not apply';
  if(x===undefined||x===null)return undefined;if(!Array.isArray(x))return String(x);if(!x.length)return'';
  if(sec==='filament'){const s=slot(i);return String(si.length&&x.length===si.length&&s!==undefined?x[s]:x[i]??x[0])}
  if(E[k]?.t==='t'&&/area|bed_exclude/.test(k))return x.join(',');return String(x[sec==='printer'?mi:pi]??x[0])};
 const dl=Array.isArray(p.different_settings_to_system)?p.different_settings_to_system.map(s=>String(s).split(';').filter(Boolean)):null, inh=arr(p.inherits_group);
 // printer and presets
 const pr=one(p.printer_settings_id),nozzle=NOZ.includes(String(+one(p.nozzle_diameter)))?String(+one(p.nozzle_diameter)):'0.4';
 const mk=[pr,inh[inh.length-1]].find(n=>n&&P.machine[n]), pk=[one(p.print_settings_id),inh[0]].find(n=>n&&P.process[n]&&P.process[n]._c.includes(nozzle));
 const ids=arr(p.filament_settings_id),cols=arr(p.filament_colour),types=arr(p.filament_type);
 const fil=Array.from({length:nf},(_,i)=>{const k=[ids[i],inh[i+1]].find(n=>n&&P.filament[n]),n=ids[i]||types[i]||'Filament';return{id:n,p:k?short(k):short(n),k:k&&(P.filament[k]._c||P.filament[D.fbase]._c).includes(nozzle)?k:null,c:/^#[0-9a-f]{6}/i.test(cols[i]||'')?cols[i].slice(0,7):'#888888',type:types[i]||''}});
 const F={name:f.name,z,p,raw,nf,flow,nozzle,printer:one(p.printer_model)||pr,pr,proc:one(p.print_settings_id),mk,pk:mk?pk:null,fil,plate:PLATES[one(p.curr_bed_type)],bed:one(p.curr_bed_type),dl,notes:[]};if(!mk)fil.forEach(x=>x.k=null);
 // title, designer and licence
 const head=await z.text('3D/3dmodel.model',300000,true),meta=k=>{const m=head.match(new RegExp(`<metadata name="${k}"\\s*>([\\s\\S]*?)</metadata>`));return m?unent(m[1]).slice(0,160):''};
 F.title=meta('Title');F.designer=meta('Designer');F.app=meta('Application');F.lic=meta('License');if(!F.lic||F.lic==='[]'){const m=unent(head.match(/<metadata name="Copy[Rr]ight"\s*>([\s\S]*?)<\/metadata>/)?.[1]||'').match(/license\\*":\s*\\*"([^"\\]+)/);F.lic=m?m[1]:''}
 // objects, their own settings, and plates
 F.objs=[];F.plates=[];const xml=s=>s?new DOMParser().parseFromString(s.replace(/<metadata face_count=/g,'<metadata key="_fc" value='),'text/xml'):null, kids=(e,t)=>[...e.children].filter(c=>c.tagName===t);
 const ms=xml(await z.text('Metadata/model_settings.config')),skip=/^(name|matrix|_fc|source_.*|text.*|identify_id|module|uuid|thumbnail.*)$/;
 if(ms&&!ms.querySelector('parsererror')){const kv=e=>kids(e,'metadata').map(m=>[m.getAttribute('key'),m.getAttribute('value')??'']),nm=e=>(kv(e).find(x=>x[0]==='name')||[])[1]||'';
  const own=(e,par)=>kv(e).filter(([k,x])=>k&&!skip.test(k)&&!(par&&par.some(q=>q[0]===k&&q[1]===x))&&!(k==='extruder'&&(x==='0'||F.nf<2)));
  for(const o of ms.querySelectorAll('config > object')){const id=o.getAttribute('id'),s=own(o),parts=kids(o,'part').map(q=>({name:nm(q),type:q.getAttribute('subtype')||'',s:own(q,s)})).filter(q=>q.s.length||q.type!=='normal_part');F.objs.push({id,name:nm(o)||'#'+id,s,parts})}
  const names=Object.fromEntries(F.objs.map(o=>[o.id,o.name]));
  for(const q of ms.querySelectorAll('config > plate')){const k=Object.fromEntries(kv(q));F.plates.push({n:+k.plater_id||F.plates.length+1,name:k.plater_name||'',objs:kids(q,'model_instance').map(i=>names[Object.fromEntries(kv(i)).object_id]).filter(Boolean)})}}
 if(!F.plates.length)F.plates.push({n:1,name:'',objs:F.objs.map(o=>o.name)});
 const sl=xml(await z.text('Metadata/slice_info.config'));if(sl)for(const q of sl.querySelectorAll('config > plate')){const k=Object.fromEntries(kids(q,'metadata').map(m=>[m.getAttribute('key'),m.getAttribute('value')])),t=F.plates.find(x=>x.n===+k.index);if(t&&+k.prediction){t.time=+k.prediction;t.g=+k.weight||0}}
 F.urls=[];for(const q of F.plates.slice(0,12)){const n=[`Metadata/plate_${q.n}.png`,`Metadata/plate_${q.n}_small.png`].find(has);if(n){const b=await z.read(n);if(b){q.img=URL.createObjectURL(new Blob([b],{type:'image/png'}));F.urls.push(q.img)}}}
 const cg=xml(await z.text('Metadata/custom_gcode_per_layer.xml'));if(cg){const l=[...cg.querySelectorAll('layer')],c=t=>l.filter(x=>x.getAttribute('type')===t).length;const ch=c('0')+c('2'),pa=c('1'),cu=l.length-ch-pa;
  if(ch)F.notes.push([`${ch} colour changes are set at fixed heights.`,`فيه ${ch} من تغييرات اللون عند ارتفاعات محددة.`]);if(pa)F.notes.push([`${pa} pauses are set. The printer will stop and wait for you.`,`فيه ${pa} من نقاط التوقف. ستتوقف الطابعة وتنتظرك.`]);if(cu)F.notes.push([`${cu} custom G-code commands are set at layers.`,`فيه ${cu} من أوامر G-code مخصصة عند طبقات.`])}
 if(/<range\b/.test(await z.text('Metadata/layer_config_ranges.xml')))F.notes.push(['Some heights have their own settings (height range). They are not listed here.','بعض الارتفاعات لها إعدادات خاصة (Height range)، وهي غير معروضة هنا.']);
 return F}
/* compare with the original presets */
function compare(F){F.groups=[];
 const run=(sec,i,keys,known,title)=>{const a=[],b=[],rawk=[];for(const r of Object.values(E)){if(r.sec!==sec||r.t==='k')continue;const x=F.raw(sec,r.k,i);if(x===undefined)continue;const inl=keys?.includes(r.k),src=known?known(r.k):undefined;let o=src===undefined?undefined:pick(src);if(o===undefined&&known&&inl&&!same(x,r.d,r))o=r.d; // preset is silent: program default
   if(r.t==='g'){if(inl)a.push({r,x,o:undefined});continue}
   if(o===undefined?inl:!same(x,o,r))(inl||!keys?a:b).push({r,x,o,i})}
  for(const k of keys||[])if(!E[k]||E[k].sec!==sec){const x=F.raw(sec,k,i);rawk.push([k,x===undefined?'':x])}
  if(a.length||b.length||rawk.length)F.groups.push({sec,i,title,a,b,rawk})};
 const D0=F.dl||[],fk=k=>i=>{const n=F.fil[i].k;return n?(P.filament[n][k]??P.filament[D.fbase][k]):undefined};
 run('process',0,F.dl?D0[0]||[]:null,F.pk?k=>P.process[F.pk][k]:null,['Process','العملية']);
 for(let i=0;i<F.nf;i++)run('filament',i,F.dl?D0[i+1]||[]:null,F.fil[i].k?k=>fk(k)(i):null,[`Filament ${i+1}: ${F.fil[i].p}`,`الفيلامنت ${i+1}: ${F.fil[i].p}`]);
 run('printer',0,F.dl?D0[F.nf+1]||[]:null,F.mk?k=>P.machine[F.mk][k]:null,['Printer','الطابعة'])}
/* show the file's values in the panels; the user's own state comes back on close */
let F3=null,snap=null;
const usable=(r,x)=>!((r.t==='s'||r.t==='p')&&!opts(r).some(o=>o[0]===x)||(r.t==='n'||r.t==='i')&&!isFinite(parseFloat(x))||r.t==='c'&&x!=='0'&&x!=='1');
function fileBase(r){if(!F3||r.sec==='prefs'||r.sec==='ui')return undefined;const known=r.sec==='process'?F3.pk:r.sec==='printer'?F3.mk:!F3.fil[S.cur]||F3.fil[S.cur].k||F3.fil[S.cur].gone;if(known)return undefined;const x=F3.raw(r.sec,r.k,S.cur);return x!==undefined&&usable(r,x)?x:undefined}
function filVal(i,k){const c=S.cur;S.cur=i;const x=get(E[k]);S.cur=c;return x}
function applyFile(F){if(!snap)snap=JSON.stringify(S);else F3?.urls.forEach(u=>URL.revokeObjectURL(u));F3=F;
 S.nozzle=F.nozzle;S.flow=F.flow;S.proc=F.pk||machine()._def;if(F.plate)S.plate=F.plate;S.mods={};S.pmods={};S.win=null;S.cur=0;S.fils=F.fil.map(x=>({c:x.c,p:x.p}));S.fmods=F.fil.map(()=>({}));
 for(const r of Object.values(E)){if(!['process','printer','filament'].includes(r.sec)||r.t==='k')continue;for(let i=0;i<(r.sec==='filament'?F.nf:1);i++){S.cur=i;const x=F.raw(r.sec,r.k,i);if(x===undefined||!usable(r,x))continue;if(r.t==='g'&&!F.dl?.at(-1)?.includes(r.k))continue;if(!same(x,base(r),r))store(r)[r.k]=x}}
 S.cur=0;showFile()}
function showFile(){S.ctx='file';S.page='file';S.sel='';S.win=null;$('#main').dataset.v='dock';dockId='';all();$('#cards').scrollTop=0}
function closeFile(){F3?.urls.forEach(u=>URL.revokeObjectURL(u));F3=null;const k={lang:S.lang,theme:S.theme,adv:S.adv};S=Object.assign(JSON.parse(snap),k,{win:null});snap=null;procPage=S.ctx==='process'?S.page:'quality';all(true)}
async function openFile(f){if(!f)return;$('#toast').hidden=true;if(!/\.3mf$/i.test(f.name))return toast('Choose a file ending in .3mf.','اختر ملفاً ينتهي بـ ‎.3mf');
 if(!('DecompressionStream'in window))return toast('This browser is too old to read 3MF files. Please update it.','هذا المتصفح قديم ولا يستطيع قراءة ملفات 3MF. حدّثه من فضلك.');
 const b=$('#openBtn');b.disabled=true;b.classList.add('busy');try{const F=await parse3mf(f);compare(F);applyFile(F)}catch(e){if(!e.ui)console.error(e);toast(...(e.ui||['The file could not be read.','تعذّرت قراءة الملف.']))}finally{b.disabled=false;b.classList.remove('busy');$('#file').value=''}}
/* ---------- result page ---------- */
function vtext(r,x){if(x===undefined)return'';x=String(x);if(r.t==='c')return x==='1'?pair('On','مفعّل'):pair('Off','معطّل');if(r.t==='s'||r.t==='p'){const o=opts(r).find(o=>o[0]===x);return o?optText(o):x}if(r.t==='f')return x==='0'?pair('Default','افتراضي'):pair('Filament ','الفيلامنت ').replace(' | ','/')+x;if(x==='nil')return pair('From printer','من الطابعة');if(r.t==='g'||r.t==='a'||x.length>60)return pair('Custom text','نص مخصص');return x===''?pair('Empty','فارغ'):x+(!r.u||/^mm (or|\/)|\/%$/.test(r.u)||x.endsWith('%')?'':r.u==='%'?'%':' '+r.u)}
const rname=r=>r.row?[`${r.row[0]}: ${r.e}`,`${r.row[1]}: ${r.a}`]:[r.e,r.a];
function diffRow({r,x,o,i},brief){const[e,a]=rname(r),pg=D[r.sec].find(p=>p.id===r.page);
 return`<article class="card df"><h3 data-fgo="${r.k}" data-i="${i||0}"><span class="en">${esc(e)}</span><span class="ar">${esc(a)}</span></h3><div class="chg" dir="ltr">${o!==undefined?`<s dir="auto">${esc(vtext(r,o))}</s><i>→</i>`:''}<b dir="auto">${esc(vtext(r,x))}</b></div>${brief?'':`<p class="ar">${arT(r.da)}</p><p class="en">${esc(r.de)}</p>`}<button class="lnk" data-fgo="${r.k}" data-i="${i||0}">${two('Full explanation in '+pg.e,'الشرح الكامل في '+pg.a)}</button></article>`}
const dur=s=>{const h=Math.floor(s/3600),m=Math.round(s%3600/60);return[(h?h+' h ':'')+m+' min',(h?h+' س ':'')+m+' د']};
function ownList(s,F){return s.map(([k,x])=>{if(k==='extruder')return`<li>${two('Filament','الفيلامنت')} <b>${esc(x)}</b></li>`;const r=E[k];if(!r)return`<li><code>${esc(k)}</code> <b dir="auto">${esc(x.slice(0,80))}</b></li>`;const g=F.raw('process',k);return`<li><button class="lnk" data-fgo="${esc(k)}">${two(...rname(r))}</button> <span class="chg" dir="ltr">${g!==undefined&&!same(g,x,r)?`<s dir="auto">${esc(vtext(r,g))}</s><i>→</i>`:''}<b dir="auto">${esc(vtext(r,x))}</b></span></li>`}).join('')}
const PT={modifier_part:['Modifier','معدِّل'],negative_part:['Negative part','جزء سالب'],support_enforcer:['Support enforcer','فارض دعامة'],support_blocker:['Support blocker','مانع دعامة']};
function filePage(){const F=F3,n=F.groups.reduce((s,g)=>s+g.a.length+g.rawk.length,0),nb=F.groups.reduce((s,g)=>s+g.b.length,0),fact=(e,a,x)=>x?`<div><dt>${two(e,a)}</dt><dd dir="auto">${esc(x)}</dd></div>`:'';
 const unk=!F.pk||F.fil.some(x=>!x.k)||!F.mk, tot=F.plates.filter(p=>p.time),h=[];
 h.push(`<article class="card"><h3 class="ft"><span dir="auto">${esc(F.title||F.name.replace(/\.3mf$/i,''))}</span></h3><dl class="facts">${fact('Printer','الطابعة',F.pr||F.printer)}${fact('Process preset','قالب العملية',F.proc)}${fact('Plate type','نوع السطح',F.bed)}${fact('Designer','المصمم',F.designer)}${fact('Licence','الرخصة',F.lic)}${fact('Saved by','محفوظ من',F.app)}${tot.length?fact('Sliced time','زمن الطباعة',pair(...dur(tot.reduce((s,p)=>s+p.time,0))))+fact('Filament used','الفيلامنت المستهلك',tot.reduce((s,p)=>s+p.g,0).toFixed(1)+' g'):''}</dl>
 <div class="fchips">${F.fil.map((x,i)=>`<span><i style="background:${x.c};color:${lum(x.c)?'#000':'#fff'}">${i+1}</i>${esc(x.p)}</span>`).join('')}</div>
 <p class="ar">${arT(tot.length?'':'الملف غير مقطّع، لذلك لا يحتوي زمناً أو وزناً. ')}اللوحة الجانبية تعرض الآن قيم هذا الملف. الملف يُقرأ على جهازك ولا يُرفع إلى أي مكان.</p><p class="en">${tot.length?'':'The file is not sliced, so it has no time or weight. '}The side panel now shows this file’s values. The file is read on your device and is not uploaded.</p>
 <button class="btn" data-fclose>${two('Close file and restore my settings','إغلاق الملف وإرجاع إعداداتي')}</button></article>`);
 const warn=[];if(!F.mk)warn.push([`This file is set up for ${F.printer||'another printer'}, not the P2S. Choose the P2S in Bambu Studio before printing.`,`هذا الملف مُعدّ لطابعة ${F.printer||'أخرى'} وليس P2S. اختر P2S في Bambu Studio قبل الطباعة.`]);
 if(unk)warn.push(['Some presets in this file are not in this guide, so their changes appear without the original value.','بعض القوالب في هذا الملف غير موجودة في الدليل، لذلك تظهر تغييراتها دون القيمة الأصلية.']);
 if(!F.dl)warn.push(['The file does not record which settings were changed. The list compares it with the presets in this guide.','لا يسجّل الملف أي الإعدادات تغيّرت. القائمة تقارنه بقوالب هذا الدليل.']);
 for(const w of[...warn,...F.notes])h.push(`<div class="tip warn">${two(...w)}</div>`);
 h.push(`<div class="gh big">${two(`Changed from the original (${n})`,`ما يختلف عن الأصل (${n})`)}</div>`);
 if(!n)h.push(`<p>${two('Nothing was changed. The file uses its presets as they are.','لم يتغير شيء. الملف يستخدم القوالب كما هي.')}</p>`);
 for(const g of F.groups)if(g.a.length||g.rawk.length)h.push(`<div class="gh">${two(...g.title)}</div>${g.a.map(d=>diffRow(d)).join('')}${g.rawk.length?`<article class="card df"><p>${two('Also changed, but not explained in this guide:','تغيّرت أيضاً، ولا يوجد لها شرح في الدليل:')}</p><ul class="own">${g.rawk.map(([k,x])=>`<li><code>${esc(k)}</code> <b dir="auto">${esc(x.length>60?pair('Custom text','نص مخصص'):x)}</b></li>`).join('')}</ul></article>`:''}`);
 const ob=F.objs.filter(o=>o.s.some(x=>x[0]!=='extruder')||o.parts.some(q=>q.type!=='normal_part'||q.s.some(x=>x[0]!=='extruder')));
 if(ob.length)h.push(`<div class="gh big">${two(`Objects with their own settings (${ob.length})`,`مجسمات لها إعدادات خاصة (${ob.length})`)}</div>${ob.map(o=>`<article class="card df"><h3 class="ft"><span dir="auto">${esc(o.name)}</span></h3>${o.s.length?`<ul class="own">${ownList(o.s,F)}</ul>`:''}${o.parts.map(q=>`<div class="part"><b dir="auto">${esc(q.name||'-')}</b> ${PT[q.type]?`<small>${two(...PT[q.type])}</small>`:''}${q.s.length?`<ul class="own">${ownList(q.s,F)}</ul>`:''}</div>`).join('')}</article>`).join('')}`);
 h.push(`<div class="gh big">${two(`Plates (${F.plates.length})`,`الأسطح (${F.plates.length})`)}</div><div class="plts">${F.plates.map(q=>`<figure>${q.img?`<img src="${q.img}" alt="">`:''}<figcaption><b>${q.n}${q.name?' · '+esc(q.name):''}</b>${q.time?`<small>${esc(pair(...dur(q.time)))} · ${q.g.toFixed(1)} g</small>`:''}<small dir="auto">${esc([...new Set(q.objs)].slice(0,6).join('، '))}${new Set(q.objs).size>6?' …':''}</small></figcaption></figure>`).join('')}</div>`);
 if(nb)h.push(`<details class="more"><summary>${two(`Not marked as changed, but different from the presets in this guide (${nb})`,`غير مسجّلة كتغيير، لكنها تختلف عن قوالب هذا الدليل (${nb})`)}</summary><p>${two('Usually the file was saved with another version of Bambu Studio, whose presets had other values.','السبب غالباً أن الملف محفوظ بنسخة أخرى من Bambu Studio كانت قيم قوالبها مختلفة.')}</p>${F.groups.filter(g=>g.b.length).map(g=>`<div class="gh">${two(...g.title)}</div>${g.b.map(d=>diffRow(d,1)).join('')}`).join('')}</details>`);
 return h.join('')}
document.addEventListener('click',e=>{const t=e.target.closest('[data-fgo],[data-fclose],[data-fshow],#openBtn');if(!t)return;const d=t.dataset;if(t.id==='openBtn')return $('#file').click();if('fclose'in d)return closeFile();if('fshow'in d)return showFile();S.cur=Math.min(+d.i||0,S.fils.length-1);go(d.fgo,{dock:1})});
$('#file').addEventListener('change',e=>openFile(e.target.files[0]));
let dragN=0;const hasF=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files'),drop=x=>$('#drop').hidden=!x;
addEventListener('dragenter',e=>{if(hasF(e)){e.preventDefault();dragN++;drop(1)}});addEventListener('dragover',e=>{if(hasF(e))e.preventDefault()});addEventListener('dragleave',e=>{if(hasF(e)&&--dragN<=0){dragN=0;drop(0)}});addEventListener('drop',e=>{if(hasF(e)){e.preventDefault();dragN=0;drop(0);openFile(e.dataTransfer.files[0])}});
