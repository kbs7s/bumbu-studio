/* ---------- live drawings (schematic) ---------- */
const cv=$('#cv'),C={out:'#ff7d38',inn:'#ffe64d',inf:'#b03029',sol:'#9654cc',top:'#f04040',sup:'#00c832',supi:'#008a1c',brim:'#00386e',skirt:'#00876e',tower:'#b3e3ab',first:'#ff9a5c'};
let cam={a:-.5,t:.95,z:1};
function rng(s){return()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296)}
function draw(){const R=cv.getBoundingClientRect();if(R.width<10)return;const dp=devicePixelRatio||1,W=R.width,H=R.height;cv.width=W*dp;cv.height=H*dp;const c=cv.getContext('2d');c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,H);c.lineJoin='round';
 $('#plateBtns').style.display=S.view==='plate'?'':'none';cv.style.cursor=S.view==='plate'?'grab':'default';
 const top=$('#toolbar').offsetHeight+14,mk=b=>{c.clearRect(0,0,W,H);return({plate:vPlate,side:vSide,top:vTop})[S.view](c,W,H,top,b)};let k=mk(170);
 $('#legend').style.bottom=$('#stage').getBoundingClientRect().bottom-$('#viewSwitch').getBoundingClientRect().top+8+'px';
 $('#legend').innerHTML=k[0].map(([col,e,a])=>`<span class="k"><i style="background:${col}"></i>${S.lang==='en'?e:S.lang==='ar'?a:a+' · '+e}</span>`).join('')+`<p class="ar">${k[1][1]}</p><p class="en">${k[1][0]}</p>`;
 const lg=$('#legend').getBoundingClientRect();mk(Math.min(H*.45,R.bottom-lg.top+18))}
const dark=()=>S.theme==='dark';
/* 3D plate */
function vPlate(c,W,H,top,bot){const sc=Math.min(W/350,(H-top-bot)/235)*cam.z,cx=W/2,cy=top+(H-top-bot)*.55,sa=Math.sin(cam.a),ca=Math.cos(cam.a),st=Math.sin(cam.t),ct=Math.cos(cam.t);
 const p=(x,y,z=0)=>{x-=128;y-=128;const u=x*ca-y*sa,w=x*sa+y*ca,d=1+(w*ct)/900;return[cx+u*sc/d,cy-(w*st+z*ct)*sc/d]};
 const poly=(pts,f,s,l=1)=>{c.beginPath();pts.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}};
 poly([p(-4,-4),p(260,-4),p(260,260),p(180,260),p(170,270),p(86,270),p(76,260),p(-4,260)],'#3f4243');
 for(let i=0;i<=256;i+=8){c.strokeStyle=i%40?'#5f6364':'#8b9091';c.lineWidth=i%40?.5:.9;c.beginPath();c.moveTo(...p(i,0));c.lineTo(...p(i,256));c.moveTo(...p(0,i));c.lineTo(...p(256,i));c.stroke()}
 c.fillStyle='#dfe3e3';c.font='600 13px Segoe UI,sans-serif';c.textAlign='center';c.fillText(S.plate.replace(/^Bambu /,''),...p(128,14));c.fillStyle='#00ae42';c.font='700 20px Segoe UI';c.fillText('01',...p(268,4));
 const box=(x,y,w,d,h,col,lh)=>{const f=[[[x,y],[x+w,y]],[[x+w,y],[x+w,y+d]],[[x+w,y+d],[x,y+d]],[[x,y+d],[x,y]]];
  f.map(([a,b],i)=>({a,b,i,w:((a[0]+b[0])/2-128)*sa+((a[1]+b[1])/2-128)*ca})).sort((m,n)=>n.w-m.w).slice(2).forEach(({a,b,i})=>{poly([p(...a),p(...b),p(...b,h),p(...a,h)],mixc(col,i%2?-.28:-.12),'#0003');
   c.strokeStyle='#0000002b';c.lineWidth=.6;const st=Math.max(lh,2.2);c.beginPath();for(let z=st;z<h;z+=st){c.moveTo(...p(...a,z));c.lineTo(...p(...b,z))}c.stroke()});
  poly([p(x,y,h),p(x+w,y,h),p(x+w,y+d,h),p(x,y+d,h)],mixc(col,.1),'#0003')};
 const col=S.fils[0].c,items=[];const br=v.brim_type==='no_brim'?0:v.brim_type==='auto_brim'?4:num('brim_width'),L=num('layer_height')*6;
 const ob=(x,y,w,d,h,cc,b)=>items.push({w:(x+w/2-128)*sa+(y+d/2-128)*ca,f:()=>{if(b)poly([p(x-b,y-b),p(x+w+b,y-b),p(x+w+b,y+d+b),p(x-b,y+d+b)],C.brim);box(x,y,w,d,h,cc,L)}});
 const n=+v.skirt_loops;for(let i=0;i<Math.min(n,8);i++){const g=br+4+i*2;poly([p(88-g,88-g),p(168+g,88-g),p(168+g,168+g),p(88-g,168+g)],null,C.skirt,1.6)}
 const rl=+v.raft_layers;if(rl>0)poly([p(80,80),p(176,80),p(176,176),p(80,176)],C.sup);
 ob(88,88,80,80,55,col,br);const tw=v.enable_prime_tower==='1';if(tw){const s=v.prime_tower_rib_wall==='1'?28:Math.min(60,num('prime_tower_width'));ob(200-s/2,215-s/2,s,s,55,C.tower,num('prime_tower_brim_width'))}
 items.sort((a,b)=>b.w-a.w).forEach(i=>i.f());
 const K=[[col,'Model','المجسم']];if(tw)K.push([C.tower,'Prime tower','برج التهيئة']);if(br)K.push([C.brim,'Brim','حافة التثبيت']);if(n>0)K.push([C.skirt,'Skirt','التنورة']);if(rl>0)K.push([C.sup,'Raft','المنصة']);
 return[K,[`Drag to turn, scroll to zoom. Bed ${esc(filBed())} °C for filament 1.`,`اسحب للتدوير وحرّك العجلة للتكبير. حرارة السطح ${esc(filBed())} °م للفيلامنت 1.`]]}
const filBed=()=>{const k=PL[S.plate][2];return S.fmods[0][k]??pick(filPreset(0)[k])??'-'};
function mixc(h,a){const n=parseInt(h.slice(1),16),t=a>0?255:0;a=Math.abs(a);const f=x=>Math.round(x+(t-x)*a);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
/* side section of a small part with an overhang */
function vSide(c,W,H,top,bot){const raft=Math.min(8,+v.raft_layers||0),lh=Math.max(.04,num('layer_height')||.2),l0=Math.max(.04,num('initial_layer_print_height')||.2),T=10,B=5;
 const s=Math.min((W-50)/31,(H-top-bot)/(T+1+raft*lh)),X=x=>W/2+(x-13)*s,Y=z=>H-bot-(z+raft*lh)*s,rc=(x,z,w,h,f)=>{c.fillStyle=f;c.fillRect(X(x),Y(z+h),w*s,h*s)};
 const lay=[{z:0,h:l0}];let z=l0;while(z<T-1e-6){const h=Math.min(lh,T-z);if(h<lh*.35)break;lay.push({z,h});z+=h}const top_=z,spiral=v.spiral_mode==='1';
 // part: stem 6..15, cap 1..24 above z=B
 const wl=spiral?1:Math.min(20,+v.wall_loops||0),ow=num('outer_wall_line_width')||.42,iw=num('inner_wall_line_width')||.45,tl=spiral?0:+v.top_shell_layers||0,bl=+v.bottom_shell_layers||0,ef=num('elefant_foot_compensation');
 const cap0=lay.findIndex(l=>l.z>=B-1e-6),N=lay.length,g=Math.min(.12*s*lh,1);const tth=tl?num('top_shell_thickness'):0;let tn=tl;while(tn&&tn<N&&tn*lh<tth-1e-6)tn++;
 const den=spiral?0:Math.min(100,parseFloat(v.sparse_infill_density)||0)/100;
 c.fillStyle=dark()?'#24272a':'#5a6062';c.fillRect(0,Y(-raft*lh),W,9);
 for(let i=0;i<raft;i++){rc(4,-(i+1)*lh,13.5,lh*.86,C.sup)}
 lay.forEach((l,i)=>{const cap=i>=cap0&&cap0>=0,a=cap?1:6,b=cap?24:15,h=l.h-g/s,sh=i===0&&!raft?Math.max(0,.15-ef):0;let x0=a-sh,x1=b+sh;
  const solid=i<bl||i>=N-tn&&cap, stemTop=false, overb=cap&&i-cap0<Math.max(bl,1);
  if(den>0||solid){rc(x0,l.z,x1-x0,h,solid?(i===N-1?C.top:C.sol):dark()?'#3b3f43':'#fff')}
  if(overb&&!solid){rc(x0,l.z,6-x0,h,C.sol);rc(15,l.z,x1-15,h,C.sol)}
  if(!solid&&den>0){const sp=Math.max(.45/den*1.6,.5);c.fillStyle=C.inf;const y=Y(l.z+l.h);for(let q=Math.ceil(a/sp)*sp;q<b;q+=sp){if(overb&&(q<6||q>15))continue;const w=Math.max(.45*s,1.2);c.fillRect(X(q+((['gyroid','cubic','adaptivecubic','crosshatch'].includes(v.sparse_infill_pattern))?Math.sin(l.z*1.6)*sp*.35:0)),y,w,h*s)}}
  if(!(solid&&i===N-1&&v.top_one_wall_type!=='not apply'&&wl>1)||wl===1){let o=0;for(let w=0;w<wl;w++){const lw=w?iw:ow;if(o+lw>(b-a)/2)break;rc(x0+o,l.z,lw*.94,h,w?C.inn:C.out);rc(x1-o-lw*.94,l.z,lw*.94,h,w?C.inn:C.out);o+=lw}}else{rc(x0,l.z,ow,h,C.out);rc(x1-ow,l.z,ow,h,C.out)}});
 // supports
 const sup=v.enable_support==='1',ang=num('support_threshold_angle');if(sup&&cap0>0){const zc=lay[cap0].z,gz=num('support_top_z_distance'),xy=num('support_object_xy_distance'),ni=Math.max(0,+v.support_interface_top_layers||0),tz=Math.max(0,zc-gz),iz=Math.max(0,tz-ni*lh),manual=v.support_type.includes('manual');
  if(!manual)for(const[a,b]of[[1,6-xy],[15+xy,24]]){rc(a,iz,b-a,tz-iz,C.supi);
   if(v.support_type.startsWith('tree')){c.strokeStyle=C.sup;c.lineCap='round';const m=a+(b-a)*(a<6?.35:.65),bd=Math.max(.5,num('tree_support_branch_diameter')*.45);const n=Math.max(2,Math.round((b-a)/Math.max(1,num('tree_support_branch_distance')*.4)));for(let i=0;i<n;i++){const t=a+.4+(b-a-.8)*i/(n-1);c.lineWidth=bd*s*.8;c.beginPath();c.moveTo(X(m),Y(0)-2);c.quadraticCurveTo(X(m),Y(iz*.6),X(t),Y(iz));c.stroke()}rc(m-1.1,0,2.2,l0,C.sup);c.lineCap='butt'}
   else{const sp=Math.max(.6,num('support_base_pattern_spacing')*.5);for(let q=a;q<=b-.35;q+=sp)rc(q,0,.4,iz,C.sup);rc(a,0,b-a,l0,C.sup)}}}
 // brim / skirt
 const br=raft?0:v.brim_type==='no_brim'?0:v.brim_type==='auto_brim'?1.5:v.brim_type==='inner_only'||v.brim_type==='brim_ears'?0:Math.min(5,num('brim_width')),bg=num('brim_object_gap');if(br){rc(6-bg-br,0,br,l0*.9,C.brim);rc(15+bg,0,br,l0*.9,C.brim)}
 const sk=Math.min(5,+v.skirt_loops||0),shh=Math.min(N,+v.skirt_height||1);for(let i=0;i<sk;i++){rc(-1.4-i*.55,0,.45,shh*lh,C.skirt);rc(26-.05+i*.55,0,.45,shh*lh,C.skirt)}
 const K=[[C.out,'Outer wall','جدار خارجي']];if(wl>1)K.push([C.inn,'Inner wall','جدار داخلي']);if(den)K.push([C.inf,'Infill','حشو']);if(bl||tl)K.push([C.sol,'Solid','مصمت']);if(tl)K.push([C.top,'Top surface','سطح علوي']);if(sup)K.push([C.sup,'Support','دعامة'],[C.supi,'Interface','واجهة الدعامة']);if(br)K.push([C.brim,'Brim','حافة التثبيت']);if(sk)K.push([C.skirt,'Skirt','التنورة']);if(raft&&!sup)K.push([C.sup,'Raft','المنصة']);
 return[K,[`A 10 mm tall sample at ${lh} mm: ${N} layers. ${sup?'':'The wide part hangs in the air until you enable supports. '}Simplified drawing, not a real slice.`,`عينة بارتفاع 10 مم وطبقة ${lh} مم: ${N} طبقة. ${sup?'':'الجزء العريض معلّق في الهواء حتى تفعّل الدعامات. '}رسم مبسّط وليس تقطيعاً حقيقياً.`]]}
/* one layer from above */
function vTop(c,W,H,top,bot){const first=S.layer==='first',last=S.layer==='last',spiral=v.spiral_mode==='1',M=26,s=Math.min((W-40)/(M+16),(H-top-bot)/(M+12)),X0=W/2-M/2*s,Y0=top+(H-top-bot)/2-M/2*s;
 const ow=(first?num('initial_layer_line_width'):num('outer_wall_line_width'))||.42,iw=(first?num('initial_layer_line_width'):num('inner_wall_line_width'))||.45;
 const one=spiral||last&&v.top_one_wall_type!=='not apply'||first&&v.only_one_wall_first_layer==='1',wl=one?1:Math.min(25,+v.wall_loops||0);
 const rr=(o,r=4)=>{const q=new Path2D(),a=X0+o*s,w=(M-2*o)*s;if(w>0)q.roundRect(a,Y0+o*s,w,w,Math.max(0,(r-o)*s));return q},hole=o=>{const q=new Path2D();q.arc(W/2,Y0+M/2*s,Math.max(0,(3.5+o)*s),0,7);return q};
 const li=(q,w,col)=>{c.lineWidth=Math.max(.8,w*s*.9);c.strokeStyle=col;c.stroke(q)};
 const used=wl?ow+(wl-1)*iw:0,rnd=rng(7);
 if(last&&spiral){return[[[C.out,'Outer wall','جدار خارجي']],['Spiral vase has no top layer.','وضع المزهرية لا يحتوي طبقة علوية.']]}
 // fill
 c.save();const cl=new Path2D();cl.addPath(rr(used));cl.addPath(hole(used));c.clip(cl,'evenodd');c.fillStyle=dark()?'#3b3f43':'#fff';c.fillRect(X0,Y0,M*s,M*s);
 const bottomSolid=first&&(+v.bottom_shell_layers>0),topSolid=last&&(+v.top_shell_layers>0);let pat,den,lw,col;
 if(topSolid){pat=v.top_surface_pattern;den=num('top_surface_density')/100;lw=num('top_surface_line_width');col=C.top}else if(bottomSolid){pat=v.bottom_surface_pattern;den=num('bottom_surface_density')/100;lw=num('initial_layer_infill_line_width');col=C.sol}else{pat=v.sparse_infill_pattern;den=spiral?0:Math.min(100,parseFloat(v.sparse_infill_density)||0)/100;lw=num('sparse_infill_line_width');col=C.inf}
 lw=lw||.42;if(den>0){c.strokeStyle=col;c.lineWidth=Math.max(.8,lw*s*(topSolid||bottomSolid?.8:.95));fill(c,pat,W/2,Y0+M/2*s,M*.76*s,Math.max(lw/den*s,1.6),(num('infill_direction'))*Math.PI/180,rnd,topSolid||bottomSolid?1:+v.fill_multiline||1,lw*s)}
 if(topSolid&&v.ironing_type!=='no ironing'){c.fillStyle='#ffffff66';c.fillRect(X0,Y0,M*s,M*s);c.strokeStyle='#ffffffb0';c.lineWidth=.8;lines(c,W/2,Y0+M/2*s,M*.76*s,Math.max(2,num('ironing_spacing')*s),(num('infill_direction')+num('ironing_direction'))*Math.PI/180)}c.restore();
 // walls
 const fz=v.fuzzy_skin,fr=fz!=='none'&&!(first&&v.fuzzy_skin_first_layer!=='1');let o=0;for(let w=0;w<wl;w++){const lwz=w?iw:ow;const m=o+lwz/2;if(m>M/2)break;if(fr&&(w===0||fz==='allwalls'))li(fuzz(X0+m*s,Y0+m*s,(M-2*m)*s,s,rnd),lwz,w?C.inn:C.out);else li(rr(m),lwz,w?C.inn:C.out);
  if(m<9.5)li(hole(m),lwz,w?C.inn:C.out);o+=lwz}
 // brim, skirt
 const bt=v.brim_type,bw=bt==='no_brim'||+v.raft_layers>0?0:bt==='auto_brim'?2:Math.min(6,num('brim_width')),il=num('initial_layer_line_width')||.5;
 if(first){const g=num('brim_object_gap');if(['auto_brim','outer_only','outer_and_inner'].includes(bt))for(let b=il/2;b<bw;b+=il)li(rr(-g-b),il*.8,C.brim);if(['inner_only','outer_and_inner'].includes(bt))for(let b=il/2;b<Math.min(bw,3.2);b+=il)li(hole(-g-b),il*.8,C.brim);
  if(bt==='brim_ears'){c.fillStyle=C.brim;for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]]){c.globalCompositeOperation='destination-over';c.beginPath();c.arc(X0+(x?M-1:1)*s,Y0+(y?M-1:1)*s,2.6*s,0,7);c.fill()}c.globalCompositeOperation='source-over'}
  for(let i=0;i<Math.min(6,+v.skirt_loops||0);i++)li(rr(-(bt==='no_brim'?0:bw)-1.2-i*il),il*.8,C.skirt)}
 // seams
 const sp=v.seam_position,pts=spiral?[]:sp==='random'?Array.from({length:14},()=>{const t=rnd()*4,f=4+(t%1)*(M-8),e=t|0;return e===0?[f,0]:e===1?[M,f]:e===2?[f,M]:[0,f]}):sp==='back'?[[M/2,0]]:sp==='nearest'?[[M,M*.62]]:[[1.17,1.17]];
 pts.forEach(([x,y])=>{c.beginPath();c.arc(X0+x*s,Y0+y*s,Math.max(4,.42*s),0,7);c.fillStyle='#fff';c.fill();c.strokeStyle='#262e30';c.lineWidth=1.6;c.stroke()});
 const K=[[C.out,'Outer wall','جدار خارجي']];if(wl>1)K.push([C.inn,'Inner wall','جدار داخلي']);if(den>0)K.push([col,topSolid?'Top surface':bottomSolid?'Bottom surface':'Infill',topSolid?'سطح علوي':bottomSolid?'سطح سفلي':'حشو']);if(pts.length)K.push(['#fff;border:1.5px solid #262e30;border-radius:50%','Seam','الدرزة']);if(first&&bw&&bt!=='no_brim')K.push([C.brim,'Brim','حافة التثبيت']);if(first&&+v.skirt_loops>0)K.push([C.skirt,'Skirt','التنورة']);
 return[K,['One layer of a 26 mm sample seen from above. Simplified drawing, not a real slice.','طبقة واحدة من عينة بعرض 26 مم من الأعلى. رسم مبسّط وليس تقطيعاً حقيقياً.']]}
function fuzz(x,y,w,s,r){const q=new Path2D(),d=Math.max(.15,num('fuzzy_skin_point_distance'))*s,t=num('fuzzy_skin_thickness')*s,R=3*s,pts=[];const e=(ax,ay,bx,by,nx,ny)=>{const L=Math.hypot(bx-ax,by-ay);for(let i=0;i<L;i+=d){const j=(r()-.5)*2*t;pts.push([ax+(bx-ax)*i/L+nx*j,ay+(by-ay)*i/L+ny*j])}},a=(cx,cy,f)=>{for(let i=0;i<Math.PI/2;i+=d/R){const j=R+(r()-.5)*2*t;pts.push([cx+Math.cos(f+i)*j,cy+Math.sin(f+i)*j])}};
 const h=Math.PI/2;e(x+R,y,x+w-R,y,0,1);a(x+w-R,y+R,-h);e(x+w,y+R,x+w,y+w-R,1,0);a(x+w-R,y+w-R,0);e(x+w-R,y+w,x+R,y+w,0,1);a(x+R,y+w-R,h);e(x,y+w-R,x,y+R,1,0);a(x+R,y+R,2*h);pts.forEach((p,i)=>q[i?'lineTo':'moveTo'](...p));q.closePath();return q}
function lines(c,x,y,r,d,a){c.save();c.translate(x,y);c.rotate(a);c.beginPath();for(let i=-Math.ceil(r/d)*d;i<=r;i+=d){c.moveTo(-r,i);c.lineTo(r,i)}c.stroke();c.restore()}
function fill(c,p,x,y,r,d,a,rnd,mult=1,lw=1){const L=(k,an)=>{for(let m=0;m<mult;m++){c.save();c.translate(-Math.sin(an)*m*lw,Math.cos(an)*m*lw);lines(c,x,y,r,d*k*mult,an);c.restore()}},D3=Math.PI/3,path=f=>{c.save();c.translate(x,y);c.rotate(a);c.beginPath();f();c.stroke();c.restore()};
 switch(p){
 case'grid':case'2dlattice':case'crosshatch':L(2,a);L(2,a+Math.PI/2);break;
 case'triangles':L(3,a);L(3,a+D3);L(3,a+2*D3);break;
 case'tri-hexagon':L(3,a);L(3,a+D3);c.save();c.translate(0,d*1.5);L(3,a+2*D3);c.restore();break;
 case'cubic':case'adaptivecubic':case'supportcubic':L(3,a);c.save();c.translate(d,0);L(3,a+D3);L(3,a+2*D3);c.restore();break;
 case'line':L(1,a+.12);break;
 case'concentric':for(let i=d/2;i<r;i+=d){const w=r/.76/2-i;if(w<=0)break;c.beginPath();c.roundRect(x-w,y-w,2*w,2*w,Math.min(w,r*.12));c.stroke()}break;
 case'gyroid':path(()=>{const g=d*1.9*mult;for(let i=-r;i<=r;i+=g)for(let t=-r;t<=r;t+=3){const q=i+Math.sin(t/g*Math.PI)*g*.42;c[t===-r?'moveTo':'lineTo'](t,q)}});break;
 case'honeycomb':case'3dhoneycomb':path(()=>{const h=d*1.35,w=h*Math.sqrt(3);for(let j=0,Y=-r;Y<r;Y+=h*1.5,j++)for(let X=-r+(j%2?w/2:0);X<r;X+=w)for(let k=0;k<6;k++){const b=D3*k+Math.PI/6;c[k?'lineTo':'moveTo'](X+Math.cos(b)*h,Y+Math.sin(b)*h);if(k===5)c.closePath()}});break;
 case'hilbertcurve':path(()=>{let n=Math.max(1,Math.min(6,Math.round(Math.log2(2*r/d)))),N=1<<n,q=2*r/N;for(let i=0;i<N*N;i++){let t=i,X=0,Y=0;for(let k=1;k<N;k*=2){const rx=1&t/2,ry=1&(t^rx);if(!ry){if(rx){X=k-1-X;Y=k-1-Y}[X,Y]=[Y,X]}X+=k*rx;Y+=k*ry;t=t>>2}c[i?'lineTo':'moveTo'](-r+(X+.5)*q,-r+(Y+.5)*q)}});break;
 case'archimedeanchords':path(()=>{for(let t=0;d*t/6.283<r;t+=.12)c.lineTo(Math.cos(t)*d*t/6.283,Math.sin(t)*d*t/6.283)});break;
 case'octagramspiral':path(()=>{for(let i=0;d*i/16<r*1.2;i++){const R=(i%2?.76:1)*d*(i/16+.3);c.lineTo(Math.cos(i*Math.PI/8)*R,Math.sin(i*Math.PI/8)*R)}});break;
 case'lightning':c.beginPath();for(let i=0;i<16;i++){const b=i/16*6.283;let X=x+Math.cos(b)*r*.8,Y=y+Math.sin(b)*r*.8,g=b+Math.PI+(rnd()-.5);for(let k=0;k<3;k++){c.moveTo(X,Y);X+=Math.cos(g)*r*.13;Y+=Math.sin(g)*r*.13;c.lineTo(X,Y);g+=(rnd()-.5)*1.3}}c.stroke();break;
 case'zigzag':case'crosszag':case'lockedzag':path(()=>{let f=1;for(let i=-r;i<=r;i+=d,f=-f){c.lineTo(-r*.7*f,i);c.lineTo(r*.7*f,i)}});break;
 default:L(1,a)}}
let drag=null;cv.addEventListener('pointerdown',e=>{if(S.view==='plate'){drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)}});cv.addEventListener('pointermove',e=>{if(!drag)return;cam.a+=(e.clientX-drag[0])*.008;cam.t=Math.max(.15,Math.min(1.5,cam.t+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];draw()});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>drag=null));cv.addEventListener('wheel',e=>{if(S.view!=='plate')return;e.preventDefault();cam.z=Math.max(.5,Math.min(3,cam.z*(e.deltaY<0?1.1:.91)));draw()},{passive:false});
if(S.ctx==='process')procPage=S.page;all(true);reveal($('#side .rows'),`[data-row="${S.sel}"]`);
