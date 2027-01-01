/* ===== CẢNH NỀN (núi, đồng cỏ, nhà gỗ) — tự vẽ bằng SVG, màu lấy từ biến CSS theo cảnh ===== */
const LSCN={sang:'Sáng',trua:'Trưa',chieu:'Chiều',dem:'Đêm'};
const scnAuto=()=>{const h=new Date().getHours();return h>=5&&h<11?'sang':h>=11&&h<16?'trua':h>=16&&h<19?'chieu':'dem'};
let scnPick=(()=>{try{const v=localStorage.getItem('ti-scene');return LSCN[v]?v:''}catch(e){return''}})();
const scnNow=()=>scnPick||scnAuto();
function scnApply(){const s=scnNow(),r=document.documentElement;if(r.dataset.scene===s)return false;r.dataset.scene=s;r.dataset.tone=s==='dem'?'dark':'light';
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content={sang:'#cfd3f3',trua:'#a9d6f5',chieu:'#9a8fd8',dem:'#14103f'}[s];return true}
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
  const hx=W*(port?.72:.7),hy=hz+(port?70:64)*k,hs=1.15*k;
  let back='',front='';
  for(let i=0;i<(port?9:20);i++){const x=r()*W;if(Math.abs(x-hx)<70*k)continue;back+=pine(x,gy(x)+6,(.42+r()*.22)*k,'bk')}
  const fx=port?[.06,.2,.36,.5,.9]:[.03,.12,.22,.3,.43,.5,.58,.8,.9,.97];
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
  scnGeo={W,H,k,hz,port,tr,dog:[hx-(port?150:126)*k,hy+(port?46:36)*k,(port?150:118)*k],bun:[W*(port?.2:.5),hz+(port?118:100)*k,(port?104:76)*k],sheep:(port?96:70)*k};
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
/* mascot đặt thẳng vào cảnh: Bông leo theo % việc xong, Cá ngồi trước nhà, thỏ ngoài bãi cỏ */
function scnPals(){const g=document.getElementById('scPals');if(!g||!scnGeo)return;const q=scnGeo,sl=(document.documentElement.dataset.scene||'')==='dem';
  let pc=0;try{pc=(G&&G.today&&G.today.pct)||0}catch(e){}
  const at=(svg,x,y,w,cls)=>{const m=/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg),h=m?w*(+m[2])/(+m[1]):w;return svg.replace('<svg ',`<svg x="${(x-w/2).toFixed(1)}" y="${(y-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" data-pal="${cls}" `)};
  const p=scnPt(q.tr,pc),key=[sl?1:0,Math.round(pc*100),q.W,q.H].join('|');if(g.dataset.k===key)return;g.dataset.k=key;
  g.innerHTML=at(sheepSVG(sl?'sleepy':pc>=.8?'happy':'smile','sc-pal'),p[0],p[1]+6*q.k,q.sheep,'sheep')+at(bunnySVG('sc-pal',sl),q.bun[0],q.bun[1],q.bun[2],'bunny')+at(dogSVG('sc-pal',sl),q.dog[0],q.dog[1],q.dog[2],'dog')}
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
