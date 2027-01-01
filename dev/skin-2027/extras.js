/* ===== LỌ TIẾT KIỆM (tab Tiền): chạm vào lọ để bỏ tiền; mỗi lần bỏ là một khoản "Tiết kiệm" trong sổ ===== */
let jarAcc=(()=>{try{return localStorage.getItem('ti-jar-acc')==='wallet'?'wallet':'bank'}catch(e){return'bank'}})(),jarPop=0;
function jarSVG(lv,has){const h=has?Math.max(7,92*lv):0,y=(124-h).toFixed(1);
  return `<svg viewBox="0 0 110 130" aria-hidden="true"><defs><clipPath id="jarC"><path d="M22 40q0-9 10-9h46q10 0 10 9l4 70q0 14-14 14H32q-14 0-14-14z"/></clipPath>
    <pattern id="jarD" width="17" height="17" patternUnits="userSpaceOnUse"><rect width="17" height="17" fill="#e9c994"/><circle cx="4.5" cy="4.5" r="2.7" fill="#fff" opacity=".8"/><circle cx="13" cy="13" r="2.7" fill="#fff" opacity=".8"/></pattern></defs>
    <path class="jg" d="M22 40q0-9 10-9h46q10 0 10 9l4 70q0 14-14 14H32q-14 0-14-14z"/>
    <g clip-path="url(#jarC)"><rect class="jf" x="10" y="${y}" width="90" height="${(h+4).toFixed(1)}" fill="url(#jarD)"/>${has?`<ellipse cx="55" cy="${y}" rx="44" ry="4.5" fill="#f3dcb4"/>`:''}</g>
    <path class="jo" d="M22 40q0-9 10-9h46q10 0 10 9l4 70q0 14-14 14H32q-14 0-14-14z"/><path class="jh" d="M30 46q-1 30 1 62"/>
    <rect class="jn" x="27" y="24" width="56" height="9" rx="4.5"/><rect class="jl" x="31" y="10" width="48" height="16" rx="7"/><path class="jl2" d="M37 15h36"/></svg>`}
const jarLast=()=>{for(let i=M.items.length-1;i>=0;i--)if(String(M.items[i].id).startsWith('jar'))return M.items[i];return null};
function jarCard(){const last=jarLast(),c=mcalc(new Date()),g=M.settings.goal||0,sv=Math.max(0,c.saved),lv=g?Math.min(1,sv/g):0,pc=g?Math.round(sv/g*100):0,dl=parse(M.settings.deadline);
  return `<section class="jar27 full${jarPop?' pop':''}" aria-label="Lọ tiết kiệm"><button class="jar-b" type="button" data-jar="add" data-a="10000" aria-label="Bỏ 10.000đ vào lọ tiết kiệm" title="Chạm để bỏ 10k vào lọ">${jarSVG(lv,sv>0)}${jarPop?`<i class="jar-coin" aria-hidden="true"></i><i class="jar-up" aria-hidden="true">+${kf(jarPop)}</i>`:''}</button>
    <div class="jar-m"><span class="jar-e">lọ tiết kiệm</span><b class="jar-n">${hidev(vnd(sv))}</b><span class="jar-s">${g?`${pc}% mục tiêu ${kf(g)} · hạn ${dm(dl)}/${dl.getFullYear()}`:'Chưa đặt mục tiêu. Đặt ở tab Ngân sách nha.'}</span>
      <div class="jar-q">${[10000,50000,100000].map(a=>`<button type="button" class="mini" data-jar="add" data-a="${a}">+${kf(a)}</button>`).join('')}<input id="jarAmt" inputmode="decimal" placeholder="số khác" aria-label="Số tiền khác bỏ vào lọ" maxlength="12"><button type="button" class="mini" data-jar="custom">Bỏ vào</button></div>
      <div class="jar-f"><button type="button" class="jar-acc" data-jar="acc" title="Đổi nơi lấy tiền">lấy từ ${accN(jarAcc)[2]} ${accN(jarAcc)[1]} ▾</button><span>Chạm vào lọ để bỏ nhanh 10k.</span></div>
      ${last?`<button type="button" class="mini jar-undo" data-jar="undo">↩ Hoàn tác ${kf(last.a)} vừa bỏ${last.d===todayK()?'':' ngày '+dm(parse(last.d))}</button>`:''}</div></section>`}
function jarParse(s){s=String(s||'').trim().toLowerCase().replace(/\s|đ/g,'');const m=/^([\d.,]+)(k|tr|m)?$/.exec(s);if(!m)return 0;
  if(m[2]){const n=parseFloat(m[1].replace(/\./g,'').replace(',','.'));return Math.round(n*(m[2]==='k'?1e3:1e6))}
  const n=parseInt(m[1].replace(/[.,]/g,''),10)||0;return n<1000?n*1000:n}
function jarAdd(a){a=Math.round(a);if(!(a>0)){toast('Nhập số tiền trước nha');return}const now=new Date();undoPre=JSON.stringify([S,C,M]);
  M.items.push({id:'jar'+uid(),d:todayK(),t:'tk',c:'Tiết kiệm',a,n:'Bỏ lọ',acc:jarAcc,img:'',tm:`${pad(now.getHours())}:${pad(now.getMinutes())}`});msave();
  jarPop=a;render();setTimeout(()=>{jarPop=0},0);toast(`Đã bỏ ${vnd(a)} vào lọ · đang có ${kf(mcalc(new Date()).saved)} ✦`,1)}
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-jar]');if(!b)return;const a=b.dataset.jar;
  if(a==='add'){jarAdd(+b.dataset.a);return}
  if(a==='custom'){const el=$('jarAmt');jarAdd(jarParse(el&&el.value));return}
  if(a==='undo'){const it=jarLast();if(!it)return;undoPre=JSON.stringify([S,C,M]);M.items=M.items.filter(x=>x!==it);msave();render();toast(`Đã lấy lại ${vnd(it.a)} khỏi lọ · còn ${kf(mcalc(new Date()).saved)}`,1);return}
  if(a==='acc'){jarAcc=jarAcc==='bank'?'wallet':'bank';try{localStorage.setItem('ti-jar-acc',jarAcc)}catch(x){}b.textContent=`lấy từ ${accN(jarAcc)[2]} ${accN(jarAcc)[1]} ▾`}});
$('view').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='jarAmt'){e.preventDefault();jarAdd(jarParse(e.target.value))}});

/* ===== SỨC KHOẺ: ly nước chạm để ghi, buổi tập trong tuần ===== */
Object.assign(PXI,{drop:VI(`<path d="M12 3.5c3.6 4.3 6 7.4 6 10.4a6 6 0 0 1-12 0c0-3 2.4-6.1 6-10.4z"/><path d="M9.5 14.6a2.8 2.8 0 0 0 2.5 2.6"/>`)});
const HLT=['Đi bộ','Chạy bộ','Gym','Yoga','Cầu lông','Đạp xe','Bơi','Khác'],HLM=[15,30,45,60,90];
let hlType='Gym',hlMin=30;
function hlGet(){let H=S.health;if(!H||typeof H!=='object')H=S.health={};if(!(H.goal>=4&&H.goal<=15))H.goal=8;if(!H.water||typeof H.water!=='object')H.water={};if(!Array.isArray(H.moves))H.moves=[];if(!(H.mgoal>=1&&H.mgoal<=7))H.mgoal=3;return H}
const hlWeek=()=>{const n=new Date(),a=add(n,-dow(n));return[0,1,2,3,4,5,6].map(i=>iso(add(a,i)))};
function hlBrief(){const H=hlGet(),wk=hlWeek();return `${H.water[todayK()]||0}/${H.goal} ly nước · ${H.moves.filter(x=>wk.includes(x.d)).length} buổi tập tuần này`}
const hlMsg=(n,g)=>n>=g?'Đủ nước hôm nay rồi ✦':n?`Còn ${g-n} ly nữa là đủ.`:'Uống ly đầu tiên rồi chạm vào ly nha.';
const hlDots=(n,g)=>Array.from({length:g},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('');
function vHealth(){const H=hlGet(),k=todayK(),n=H.water[k]||0,g=H.goal,lv=Math.min(1,n/g),wk=hlWeek(),mv=H.moves.filter(x=>wk.includes(x.d)).sort((a,b)=>a.d.localeCompare(b.d));
  const sl=S.sleep&&S.sleep[k],sm=sl&&sl.bed&&sl.wake?(mins(sl.wake)-mins(sl.bed)+1440)%1440:0,h=(108*lv).toFixed(1);
  const glass=`<svg viewBox="0 0 120 150" aria-hidden="true"><defs><clipPath id="hlC"><path d="M24 16h72l-9 114q-1 8-9 8H42q-8 0-9-8z"/></clipPath></defs>
    <path class="gl" d="M24 16h72l-9 114q-1 8-9 8H42q-8 0-9-8z"/><g clip-path="url(#hlC)"><rect id="hlWt" class="wt" x="16" y="${(138-h).toFixed(1)}" width="88" height="${(+h+2).toFixed(1)}"/><circle class="bb" cx="48" cy="118" r="3"/><circle class="bb" cx="70" cy="104" r="2.2"/><circle class="bb" cx="58" cy="128" r="1.8"/></g>
    <path class="go" d="M24 16h72l-9 114q-1 8-9 8H42q-8 0-9-8z"/><path class="gh" d="M36 28l5 84"/></svg>`;
  return `<div class="cols full"><div class="dash"><section class="card hl-w">${eb('nước')}<div class="row spread"><h2>Nước hôm nay</h2><span class="count" data-hl-o="cnt">${n}/${g} ly</span></div>
    <p class="muted">Uống xong một ly thì chạm vào ly bên dưới.</p>
    <div class="hl-gw"><button type="button" class="hl-glass" data-hl="w+" aria-label="Thêm một ly nước">${glass}</button>
      <div class="hl-side"><b class="hl-big" data-hl-o="n">${n}</b><span class="hl-of">trong <b data-hl-o="g">${g}</b> ly</span><div class="hl-dots" data-hl-o="dots">${hlDots(n,g)}</div>
        <button type="button" class="mini" data-hl="w-">Bớt 1 ly</button>
        <div class="hl-goal">Mục tiêu<button type="button" class="mini" data-hl="g-" aria-label="Giảm mục tiêu nước">−</button><b data-hl-o="g2">${g}</b><button type="button" class="mini" data-hl="g+" aria-label="Tăng mục tiêu nước">+</button>ly mỗi ngày</div></div></div>
    <p class="hl-msg" data-hl-o="msg">${hlMsg(n,g)}</p></section>
    <section class="card">${eb('tuần này')}<h2>Nước 7 ngày</h2><div class="hl-bars">${wk.map((d,i)=>{const v=H.water[d]||0;return `<div class="${d===k?'td':''}"><b data-hl-o="v-${d}">${v||''}</b><i data-hl-o="b-${d}" style="height:${Math.round(Math.min(1,v/g)*100)}%"></i><small>${WD[i]}</small></div>`}).join('')}</div></section></div>
  <div class="dash"><section class="card hl-m">${eb('vận động')}<div class="row spread"><h2>Buổi tập tuần này</h2><span class="count">${mv.length}/${H.mgoal} buổi</span></div>
    <div class="hl-chips" role="group" aria-label="Loại vận động">${HLT.map(t=>`<button type="button" class="mini" data-hl="ty" data-v="${t}" aria-pressed="${hlType===t}">${t}</button>`).join('')}</div>
    <div class="hl-chips" role="group" aria-label="Thời lượng">${HLM.map(m=>`<button type="button" class="mini" data-hl="mn" data-v="${m}" aria-pressed="${hlMin===m}">${m} phút</button>`).join('')}</div>
    <button type="button" class="main" data-hl="log">Ghi buổi tập</button>
    ${mv.length?mv.map(x=>{const d=parse(x.d);return `<div class="hl-mv"><span><b>${WD[dow(d)]} ${dm(d)}</b> · ${esc(x.type)} · ${x.min} phút</span><button type="button" class="mini ghost" data-hl="del" data-id="${x.id}" aria-label="Xoá buổi ${esc(x.type)} ngày ${dm(d)}">×</button></div>`}).join(''):'<p class="muted">Tuần này chưa ghi buổi nào.</p>'}
    <div class="hl-goal">Mục tiêu<button type="button" class="mini" data-hl="mg-" aria-label="Giảm mục tiêu buổi tập">−</button><b>${H.mgoal}</b><button type="button" class="mini" data-hl="mg+" aria-label="Tăng mục tiêu buổi tập">+</button>buổi mỗi tuần</div></section>
    <section class="card">${eb('giấc ngủ')}<h2>Đêm qua</h2><p class="hl-sl">${sm?`Ngủ <b>${fm(sm)}</b> · ${sl.bed} đến ${sl.wake}`:'Chưa ghi giấc ngủ đêm qua.'}</p><a class="mini" href="#ngu">Mở Giấc ngủ ›</a></section></div></div>`}
function hlSync(){const H=hlGet(),k=todayK(),n=H.water[k]||0,g=H.goal,lv=Math.min(1,n/g),q=s=>document.querySelector('#view [data-hl-o="'+s+'"]'),set=(s,t)=>{const e=q(s);if(e&&e.textContent!==String(t))e.textContent=t};
  const w=document.getElementById('hlWt');if(w){const h=108*lv;w.setAttribute('y',(138-h).toFixed(1));w.setAttribute('height',(h+2).toFixed(1))}
  set('cnt',`${n}/${g} ly`);set('n',n);set('g',g);set('g2',g);set('msg',hlMsg(n,g));const d=q('dots');if(d)d.innerHTML=hlDots(n,g);
  for(const x of hlWeek()){const v=H.water[x]||0,b=q('b-'+x);if(b)b.style.height=Math.round(Math.min(1,v/g)*100)+'%';set('v-'+x,v||'')}}
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-hl]');if(!b)return;const a=b.dataset.hl,H=hlGet(),k=todayK(),n=H.water[k]||0;
  if(a==='w+'||a==='w-'){const v=Math.max(0,Math.min(20,n+(a==='w+'?1:-1)));if(v===n)return;H.water[k]=v;save();hlSync();
    if(a==='w+'){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');if(v===H.goal)toast('Đủ '+H.goal+' ly nước hôm nay rồi ✦')}return}
  if(a==='g-'||a==='g+'){H.goal=Math.max(4,Math.min(15,H.goal+(a==='g+'?1:-1)));save();hlSync();return}
  if(a==='ty'||a==='mn'){if(a==='ty')hlType=b.dataset.v;else hlMin=+b.dataset.v;b.parentNode.querySelectorAll('[data-hl]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));return}
  if(a==='log'){H.moves.push({id:uid(),d:k,type:hlType,min:hlMin});if(H.moves.length>400)H.moves=H.moves.slice(-400);save();render();toast(`Đã ghi ${hlType} ${hlMin} phút ✦`);return}
  if(a==='del'){H.moves=H.moves.filter(x=>x.id!==b.dataset.id);save();render();return}
  if(a==='mg-'||a==='mg+'){H.mgoal=Math.max(1,Math.min(7,H.mgoal+(a==='mg+'?1:-1)));save();render();return}});
VIEWS['suc-khoe']=vHealth;PAGES['suc-khoe']=['Sức khoẻ','drop','#e9f3f6','#6fb0c8'];PORDER.splice(PORDER.indexOf('ngu')+1,0,'suc-khoe');
{const nav=document.querySelector('nav'),r=nav&&nav.querySelector('a[href="#ngu"]');if(r){const a=document.createElement('a');a.href='#suc-khoe';a.className='side-only';a.innerHTML=PXI.drop+'<span>Sức khoẻ</span>';r.after(a)}}
