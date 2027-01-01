/* ===== CẢNH NỀN (núi, đồng cỏ, nhà gỗ) — tự vẽ bằng SVG, màu lấy từ biến CSS theo cảnh ===== */
const LSCN={sang:'Sáng',trua:'Trưa',chieu:'Chiều',dem:'Đêm'};
const scnAuto=()=>{const h=new Date().getHours();return h>=5&&h<11?'sang':h>=11&&h<16?'trua':h>=16&&h<19?'chieu':'dem'};
let scnPick=(()=>{try{const v=localStorage.getItem('ti-scene');return LSCN[v]?v:''}catch(e){return''}})();
const scnNow=()=>scnPick||scnAuto();
function scnApply(){const s=scnNow(),r=document.documentElement;if(r.dataset.scene===s)return false;r.dataset.scene=s;r.dataset.tone=s==='dem'?'dark':'light';
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content={sang:'#ebe1d3',trua:'#efe8dc',chieu:'#b98a80',dem:'#1c1310'}[s];return true}
function scnSet(v){scnPick=LSCN[v]?v:'';try{scnPick?localStorage.setItem('ti-scene',scnPick):localStorage.removeItem('ti-scene')}catch(e){}scnApply();scnPals()}
scnApply();
const scnPt=(pts,t)=>{let tot=0;const seg=[];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);tot+=d}
  let g=Math.max(0,Math.min(1,t))*tot;for(let i=0;i<seg.length;i++){if(g<=seg[i]||i===seg.length-1){const f=seg[i]?Math.min(1,g/seg[i]):0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]}g-=seg[i]}return pts[0]};
let scnGeo=null;
function sceneSVG(W,H){
  const port=H>W,k=port?Math.min(1,W/760):Math.max(.82,Math.min(1.25,W/1600)),hz=Math.round(H*(port?.46:.58)),r=RNG(2027),f=n=>n.toFixed(1);
  const P=a=>a.map(p=>f(p[0])+' '+f(p[1])).join(' ');
  /* một ngọn núi: mặt sáng bên trái, mặt tối bên phải, chỏm tuyết */
  const peak=(cx,w,h,cl,snow=.26,lean=.12)=>{const ax=cx+w*lean,ay=hz-h,lx=cx-w/2,rx=cx+w/2,mx=cx+w*.1,by=hz+30;
    const sy=ay+h*snow,sl=ax-(ax-lx)*snow,sr=ax+(rx-ax)*snow,sm=ax+(mx-ax)*snow;
    return `<g class="sc-pk ${cl}"><path class="f1" d="M${P([[lx,by],[ax,ay],[mx,by]])}z"/><path class="f2" d="M${P([[ax,ay],[rx,by],[mx,by]])}z"/>
      <path class="f3" d="M${P([[lx+w*.16,by],[ax-(ax-lx)*.52,ay+h*.52],[lx+w*.34,by]])}z"/><path class="f4" d="M${P([[ax+(rx-ax)*.45,ay+h*.45],[rx-w*.1,by],[mx+w*.2,by]])}z"/>
      ${snow?`<path class="sn" d="M${P([[ax,ay],[sl,sy],[sl+w*.05,sy-h*.035],[sl+w*.09,sy+h*.03],[sm-w*.02,sy-h*.05],[sm,sy+h*.02]])}z"/><path class="sn2" d="M${P([[ax,ay],[sm,sy+h*.02],[sm+w*.045,sy-h*.045],[sr-w*.04,sy+h*.035],[sr,sy]])}z"/>`:''}</g>`};
  const far=[[.03,520,300],[.2,600,360],[.42,520,330],[.62,640,390],[.82,560,340],[.99,520,310]].map(([x,w,h])=>peak(W*x,w*k,h*k,'far',.2,.06)).join('');
  const mx=W*(port?.42:.36),mw=640*k,mh=(port?440:400)*k;
  const mid=peak(W*(port?-.02:.1),470*k,300*k,'mid',.24,.1)+peak(W*(port?.98:.66),520*k,350*k,'mid',.24,-.06)+peak(W*(port?1.3:.88),470*k,290*k,'mid',.22,.1)+peak(mx,mw,mh,'main',.24,.1);
  /* đường mòn lên đỉnh + cờ */
  const ax=mx+mw*.1,ay=hz-mh,tr=[[-.16,.0],[-.02,.1],[-.12,.2],[.02,.31],[-.07,.42],[.05,.53],[-.02,.64],[.07,.76],[.04,.87],[.085,.955]].map(([dx,t])=>[mx+mw*dx,hz+8-mh*t]);
  const trail=`<polyline class="sc-trail" points="${P(tr)}"/><g class="sc-flag"><path d="M${f(ax)} ${f(ay+2)}v${f(-46*k)}"/><path class="fl" d="M${f(ax)} ${f(ay-44*k)}l${f(30*k)} ${f(9*k)}l${f(-30*k)} ${f(10*k)}z"/></g>`;
  /* đồng cỏ */
  const hill=(y0,amp,ph,cl)=>{let d=`M0 ${H}L0 ${f(y0)}`;for(let x=0;x<=W+40;x+=40)d+=`L${x} ${f(y0+Math.sin(x/W*6.28*1.3+ph)*amp+Math.sin(x/W*6.28*3.1+ph*2)*amp*.35)}`;return `<path class="${cl}" d="${d}L${W} ${H}z"/>`};
  const gy=x=>hz+18+Math.sin(x/W*6.28*1.3+.6)*12;
  const pine=(x,y,s,cl='')=>`<g class="sc-pine ${cl}" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><path class="tk" d="M-3 0h6v-14h-6z"/><path class="p1" d="M0-92L-24-40h15l-17 28h52l-17-28h15z"/><path class="p2" d="M0-92L24-40h-15l17 28h-26z"/></g>`;
  const hx=W*(port?.8:.7),hy=hz+(port?70:64)*k,hs=1.15*k;
  let back='',front='';
  for(let i=0;i<(port?9:20);i++){const x=r()*W;if(Math.abs(x-hx)<70*k)continue;back+=pine(x,gy(x)+6,(.42+r()*.22)*k,'bk')}
  const fx=port?[.04,.2,.97]:[.03,.12,.21,.29,.36,.79,.88,.96];
  fx.forEach((q,i)=>{const x=W*q+(r()-.5)*30;front+=pine(x,hz+(52+r()*46)*k,(.8+r()*.5)*k)});
  const cabin=`<g class="sc-cabin" transform="translate(${f(hx)} ${f(hy)}) scale(${f(hs)})"><g class="smoke"><circle cx="27" cy="-84" r="6"/><circle cx="33" cy="-98" r="8"/><circle cx="27" cy="-115" r="10"/></g>
    <path class="ch" d="M20-78h13v28h-13z"/><path class="wl" d="M-46 0v-38h92v38z"/><path class="wl2" d="M-46-38L0-70l46 32z"/><path class="rf" d="M-56-34L0-76l56 42l-9 8L0-61l-47 35z"/>
    <path class="dr" d="M-9 0v-22a9 9 0 0118 0v22z"/><rect class="wn" x="-37" y="-28" width="18" height="16" rx="2"/><rect class="wn" x="19" y="-28" width="18" height="16" rx="2"/><path class="wb" d="M-28-28v16M-37-20h18M28-28v16M19-20h18"/>
    <path class="st" d="M-52 0h104v5h-104z"/></g>`;
  const rock=(x,y,s)=>`<path class="sc-rock" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" d="M-18 0l6-14l13-6l13 8l6 12z"/>`;
  const tent=(x,y,s)=>`<g class="sc-tent" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><path class="t1" d="M-22 0L0-30L8 0z"/><path class="t2" d="M0-30L26 0H8z"/></g>`;
  const lamp=(x,y)=>`<g class="sc-lamp" transform="translate(${f(x)} ${f(y)})"><circle class="gl" cy="-24" r="34" fill="url(#scLamp)"/><path d="M0 0v-22" /><circle class="bl" cy="-24" r="5"/></g>`;
  let stars='';const rs=RNG(77);for(let i=0;i<(port?70:120);i++){const z=rs()<.12?2.6:rs()<.5?1.7:1.1;stars+=`<circle class="sc-star${rs()<.25?' tw':''}" cx="${f(rs()*W)}" cy="${f(rs()*hz*.95)}" r="${z}" style="--dl:-${f(rs()*5)}s"/>`}
  const cl=(x,y,s,o)=>`<g class="sc-cloud" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" opacity="${o}"><ellipse cx="0" cy="0" rx="90" ry="22"/><ellipse cx="-38" cy="-14" rx="42" ry="24"/><ellipse cx="14" cy="-24" rx="52" ry="30"/><ellipse cx="58" cy="-10" rx="36" ry="20"/></g>`;
  const bird=(x,y,s)=>`<path class="sc-bird" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" d="M-12 0q6-8 12 0q6-8 12 0"/>`;
  const sunX=W*(port?.78:.74),sunY=hz-mh*(port?.86:.78);
  const fw=(port?70:54)*k,fs=(port?62:56)*k,fy=hy+(port?36:28)*k,f0=hx-(port?278:240)*k;
  scnGeo={W,H,k,hz,port,tr,cw:(port?66:50)*k,fw,fam:['nam','ba','me','xanh'].map((id,i)=>[id,f0+fs*i,fy]),
    dog:port?[W*.09,hz+122*k,122*k]:[hx+112*k,hy+36*k,110*k],bun:port?[W*.255,hz+124*k,78*k]:[W*.49,hz+104*k,68*k],sheep:port?[W*.945,hz+120*k,84*k]:[W*.43,hz+100*k,74*k]};
  return `<svg class="sc-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="scSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sk1)"/><stop offset=".34" style="stop-color:var(--sk2)"/><stop offset=".62" style="stop-color:var(--sk3)"/><stop offset="1" style="stop-color:var(--sk4)"/></linearGradient>
      <radialGradient id="scSun"><stop offset="0" style="stop-color:var(--sun);stop-opacity:.95"/><stop offset=".35" style="stop-color:var(--sun);stop-opacity:.45"/><stop offset="1" style="stop-color:var(--sun);stop-opacity:0"/></radialGradient>
      <linearGradient id="scHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--hz);stop-opacity:0"/><stop offset="1" style="stop-color:var(--hz);stop-opacity:.9"/></linearGradient>
      <radialGradient id="scLamp"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient><linearGradient id="scBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <rect width="${W}" height="${f(hz+40)}" fill="url(#scSky)"/>
    <g class="sc-night">${stars}<g class="sc-beams" transform="rotate(32 ${f(W*.6)} 0)"><rect x="${f(W*.38)}" y="-200" width="${f(120*k)}" height="${f(H*1.2)}" fill="url(#scBeam)"/><rect x="${f(W*.58)}" y="-200" width="${f(70*k)}" height="${f(H*1.2)}" fill="url(#scBeam)"/><rect x="${f(W*.74)}" y="-200" width="${f(150*k)}" height="${f(H*1.2)}" fill="url(#scBeam)"/></g>
      <g class="sc-moon" transform="translate(${f(W*(port?.8:.86))} ${f(H*(port?.1:.15))})"><circle class="mg" r="${f(70*k)}"/><path d="M${f(-6*k)} ${f(-30*k)}a${f(30*k)} ${f(30*k)} 0 1 0 ${f(30*k)} ${f(42*k)}a${f(24*k)} ${f(24*k)} 0 0 1 ${f(-30*k)} ${f(-42*k)}z"/></g></g>
    <circle class="sc-sun" cx="${f(sunX)}" cy="${f(sunY)}" r="${f(300*k)}" fill="url(#scSun)"/>
    <g class="sc-day">${cl(W*.16,H*(port?.12:.2),1.5*k,.75)}${cl(W*(port?.7:.52),H*(port?.2:.12),1.1*k,.6)}${cl(W*.92,H*(port?.27:.3),1.7*k,.7)}${bird(W*(port?.56:.6),hz-mh*.9,1.1*k)}${bird(W*(port?.63:.625),hz-mh*.83,.8*k)}${bird(W*(port?.5:.585),hz-mh*.8,.7*k)}</g>
    ${far}<rect y="${f(hz-150*k)}" width="${W}" height="${f(190*k)}" fill="url(#scHaze)"/>
    ${mid}${trail}
    ${hill(hz+8,12,.6,'sc-g1')}<g id="scBack">${back}</g>${rock(W*.13,hz+34*k,1.1*k)}${tent(W*(port?.9:.93),hz+40*k,1.1*k)}${rock(W*(port?.55:.4),hz+40*k,.8*k)}
    ${hill(hz+74*k,10,2.2,'sc-g2')}${cabin}<g id="scFront">${front}</g>
    <g class="sc-lamps">${lamp(hx-78*k,hy+8*k)}${lamp(W*(port?.1:.25),hz+96*k)}${lamp(W*(port?.5:.47),hz+70*k)}</g>
    <g id="scPals"></g>
    ${hill(hz+150*k,8,4.1,'sc-g3')}
  </svg>`}
/* người trong cảnh: hình vẽ chibi đơn giản (tóc, kính, màu áo), không phải ảnh thật */
const CHB={ti:{hair:'#a8643f',long:1,top:'#ffcfdc',kind:'aodai',pants:'#ffe7ed',shoe:'#4a3b46',clip:'#ff7fa5'},
  duy:{hair:'#1f1b24',gl:2,top:'#e2393f',kind:'jersey',sleeve:'#232a5c',stripe:'#f6c33b',pants:'#232a5c',short:1,shoe:'#f4f4f6'},
  ba:{hair:'#2a2530',gl:1,top:'#cfd9ee',kind:'shirt',pants:'#24212c',shoe:'#1c1a22'},
  me:{hair:'#2a2530',bun:1,top:'#fbf6ee',kind:'shirt',skirt:'#d9a08c',shoe:'#1c1a22'},
  nam:{hair:'#1f1b24',gl:1,top:'#ffffff',kind:'jacket',jacket:'#2b3050',pants:'#f3f3f6',shoe:'#ffffff'},
  xanh:{hair:'#8a4a35',long:1,top:'#cfe3f3',kind:'aodai',pants:'#e6f0f8',shoe:'#f3b9c6'}};
function chibiSVG(id){const c=CHB[id],sk='#ffe0cc',ln='#5a4250',ad=c.kind==='aodai';
  const legs=ad?`<path d="M21 84h8v13h-8zM31 84h8v13h-8z" fill="${c.pants}"/>`:c.skirt?`<path d="M24 86h4v10h-4zM32 86h4v10h-4z" fill="${sk}"/>`:c.short?`<path d="M22.5 82h5v14h-5zM32.5 82h5v14h-5z" fill="${sk}"/><path d="M20 70h9.5v14h-9.5zM30.5 70h9.5v14h-9.5z" fill="${c.pants}"/>`:`<path d="M20.5 70h8.5v27h-8.5zM31 70h8.5v27h-8.5z" fill="${c.pants}"/>`;
  const shoes=`<ellipse cx="24.5" cy="98.5" rx="6" ry="3.2" fill="${c.shoe}" stroke="#0002" stroke-width=".6"/><ellipse cx="35.5" cy="98.5" rx="6" ry="3.2" fill="${c.shoe}" stroke="#0002" stroke-width=".6"/>`;
  const body=ad?`<path d="M19 47q11-5 22 0l5.5 42q-8 4-14.5 1V66h-4v24q-6.5 3-14.5-1z" fill="${c.top}"/><path d="M25.5 46.5q4.5 3 9 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-dasharray=".2 2.6"/>`
    :c.skirt?`<path d="M19 68L14 91q16 5 32 0l-5-23z" fill="${c.skirt}"/><path d="M22.5 73l-2.5 17M27 73l-1 19M33 73l1 19M37.5 73l2.5 17" stroke="#0000001f" stroke-width="1"/><path d="M18 48q12-6 24 0l1.5 22q-13.5 4-27 0z" fill="${c.top}"/>`
    :`<path d="M18 48q12-6 24 0l1.5 24q-13.5 4-27 0z" fill="${c.top}"/>`+(c.kind==='jacket'?`<path d="M18 48q5-3 9-3.4V73q-6 0-10.5-1.2zM42 48q-5-3-9-3.4V73q6 0 10.5-1.2z" fill="${c.jacket}"/>`:c.kind==='jersey'?`<path d="M18.5 47.5l6.5-2.5l1.5 4.5zM41.5 47.5l-6.5-2.5l-1.5 4.5z" fill="${c.stripe}"/><path d="M26 45q4 3.2 8 0" fill="none" stroke="${c.sleeve}" stroke-width="2.4" stroke-linecap="round"/>`:`<path d="M30 47v25" stroke="#00000014" stroke-width="1.2"/><path d="M26 45.5l4 4l4-4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`);
  const ac=c.kind==='jacket'?c.jacket:c.kind==='jersey'?c.sleeve:c.top,al=c.kind==='jersey'?9:ad?21:19,hy=48+al+(c.kind==='jersey'?9:1.5);
  const arms=(c.kind==='jersey'?`<rect x="12.7" y="54" width="5" height="12" rx="2.5" fill="${sk}"/><rect x="42.3" y="54" width="5" height="12" rx="2.5" fill="${sk}"/>`:'')+`<rect x="11.5" y="48" width="7.5" height="${al}" rx="3.7" fill="${ac}"/><rect x="41" y="48" width="7.5" height="${al}" rx="3.7" fill="${ac}"/><circle cx="15.2" cy="${hy}" r="3.3" fill="${sk}"/><circle cx="44.8" cy="${hy}" r="3.3" fill="${sk}"/>`;
  const hb=c.long?`<path d="M9.5 26q-4 24 2 42q5.5 4 9-1l2-32zM50.5 26q4 24-2 42q-5.5 4-9-1l-2-32z" fill="${c.hair}"/>`:c.bun?`<circle cx="30" cy="8" r="6.5" fill="${c.hair}"/>`:'';
  const hf=c.long?`<path d="M10.4 31q-2.4-25 19.6-25t19.6 25q-2.6-9.5-8.6-12.5q-9 5.5-21 4.5q-6 2-9.6 8z" fill="${c.hair}"/>`:c.bun?`<path d="M10.8 28q-1.3-22 19.2-22t19.2 22q-4-8-10-10.5q-10 5-19.5 3q-5.4 2-8.9 7.5z" fill="${c.hair}"/>`:`<path d="M10.6 27.5q-1.6-22 19.4-22t19.4 22q-3-6.5-7-9q-3 4-9 4.5q-1-2.5-1-4q-5 4-12 4q-5.2.5-9.8 4.5z" fill="${c.hair}"/>`;
  const face=`<ellipse cx="23" cy="30.5" rx="2.1" ry="2.7" fill="${ln}"/><ellipse cx="37" cy="30.5" rx="2.1" ry="2.7" fill="${ln}"/><circle cx="23.7" cy="29.6" r=".8" fill="#fff"/><circle cx="37.7" cy="29.6" r=".8" fill="#fff"/><ellipse cx="17.5" cy="36" rx="3.4" ry="2.2" fill="#ff9fb0" opacity=".55"/><ellipse cx="42.5" cy="36" rx="3.4" ry="2.2" fill="#ff9fb0" opacity=".55"/><path d="M27 37.5q3 2.6 6 0" fill="none" stroke="${ln}" stroke-width="1.6" stroke-linecap="round"/>`;
  const gl=c.gl?`<g fill="#ffffff2e" stroke="${c.gl===2?'#17141c':'#4a4452'}" stroke-width="${c.gl===2?2.4:1.5}"><rect x="16.5" y="25.5" width="11.5" height="9.5" rx="${c.gl===2?2.5:4}"/><rect x="32" y="25.5" width="11.5" height="9.5" rx="${c.gl===2?2.5:4}"/><path d="M28 29.5h4" fill="none"/></g>`:'';
  const clip=c.clip?`<path d="M13.5 18c-2.2-2.8 1.5-5.4 3.3-2.6c1.8-2.8 5.5-.2 3.3 2.6l-3.3 3.3z" fill="${c.clip}"/>`:'';
  return `<svg class="sc-pal sc-chb" viewBox="0 0 60 104">${hb}${legs}${shoes}${body}${arms}<circle cx="30" cy="27" r="19" fill="${sk}"/>${hf}${face}${gl}${clip}</svg>`}
/* mascot đặt thẳng vào cảnh: Bông leo theo % việc xong, Cá ngồi trước nhà, thỏ ngoài bãi cỏ */
function scnPals(){const g=document.getElementById('scPals');if(!g||!scnGeo)return;const q=scnGeo,sl=(document.documentElement.dataset.scene||'')==='dem';
  let pc=0;try{pc=(G&&G.today&&G.today.pct)||0}catch(e){}
  const at=(svg,x,y,w,cls)=>{const m=/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg),h=m?w*(+m[2])/(+m[1]):w;return svg.replace('<svg ',`<svg x="${(x-w/2).toFixed(1)}" y="${(y-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" data-pal="${cls}" `)};
  const p=scnPt(q.tr,pc),p2=scnPt(q.tr,Math.max(0,pc-.07)),key=[sl?1:0,Math.round(pc*100),q.W,q.H].join('|');if(g.dataset.k===key)return;g.dataset.k=key;
  g.innerHTML=q.fam.map(([id,x,y])=>at(chibiSVG(id),x,y,q.fw,id)).join('')+at(sheepSVG(sl?'sleepy':'smile','sc-pal'),q.sheep[0],q.sheep[1],q.sheep[2],'sheep')+at(bunnySVG('sc-pal',sl),q.bun[0],q.bun[1],q.bun[2],'bunny')+at(dogSVG('sc-pal',sl),q.dog[0],q.dog[1],q.dog[2],'dog')
    +at(chibiSVG('duy'),p2[0]-(pc<.07?q.cw*.95:0),p2[1]+7*q.k,q.cw,'duy')+at(chibiSVG('ti'),p[0],p[1]+7*q.k,q.cw,'ti')}
let scnWH=[0,0];
function paintSky(){const el=$('sky');if(!el)return;let W=innerWidth,H=innerHeight;
  /* thanh địa chỉ điện thoại ẩn hiện làm đổi chiều cao chút ít: giữ nguyên cảnh để nền không nhảy */
  if(W===scnWH[0]&&Math.abs(H-scnWH[1])<scnWH[1]*.18)H=scnWH[1];else scnWH=[W,H];
  const port=H>W*1.05,vw=port?760:1600,vh=Math.round(vw*H/W),key=vw+'x'+Math.round(vh/40);
  if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML=sceneSVG(vw,Math.max(port?900:700,Math.min(port?1900:1300,vh)))}scnPals()}
let scnRT=0;addEventListener('resize',()=>{clearTimeout(scnRT);scnRT=setTimeout(paintSky,180)});
const scnBtns=()=>document.querySelectorAll('[data-scn]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.scn?x.dataset.scn===scnNow():!scnPick)));
setInterval(()=>{if(!scnPick&&scnApply()){scnPals();scnBtns()}},60000);
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-scn]');if(!b)return;scnSet(b.dataset.scn);scnBtns()});
