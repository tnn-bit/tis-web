# chạy bên trong build.py (biến s, hàm rep có sẵn)
# 2) thương hiệu thanh bên kiểu "2027"
_m=re.search(r'<div class="plaque plq" aria-hidden="true">.*?</div>',s,flags=re.S)
s=s.replace(_m.group(0),'<div class="brand27" aria-hidden="true"><b>2027</b><span>ti\'s web</span></div>')
# 3) trang Hôm nay: bìa mây cũ -> lời chào trên nền cảnh
_a=s.index('  const stage=`<section class="cover full ph-${PH}" id="cover">');_b=s.index('  const spread=`<section class="tspread full" id="spread">',_a)
s=s[:_a]+r'''  const scn=scnNow(),ring=`<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="r0"/>${P.pc?`<circle cx="18" cy="18" r="15" class="r1" pathLength="100" stroke-dasharray="${P.pc} 100" transform="rotate(-90 18 18)"/>`:''}</svg>`;
  const SCI={sang:'<path d="M3 17h18M6.5 17a5.5 5.5 0 0111 0M12 5v3M4.6 9.2l2 2M19.4 9.2l-2 2"/>',trua:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',chieu:'<path d="M3 15h18M6.5 15a5.5 5.5 0 0111 0M7 19h10M10 22.5h4"/>',dem:'<path d="M20 14.5A8.5 8.5 0 019.5 4a7 7 0 1010.5 10.5z"/>'};
  const stage=`<section class="hero27 full" id="hero27">
    <div class="h27-l"><p class="h27-date"><span>${DAYS[dow(now)]}, ${now.getDate()} tháng ${now.getMonth()+1}</span><i></i><span>${pad(now.getHours())}:${pad(now.getMinutes())}</span></p>
      <h2 class="h27-hi">${P.hi},<br>ti</h2><p class="h27-sub">${P.nudge}</p></div>
    <div class="h27-r"><div class="h27-chips"><a class="h27-chip" href="#tien-do">${svg('flame')}<b>${G.cur}</b> ngày giữ chuỗi</a><a class="h27-chip" href="#tien-do">${svg('star')}<b>${(G.xp||0).toLocaleString('vi-VN')}</b> điểm<i></i>cấp ${G.lv}</a></div>
      <div class="h27-bar"><span class="h27-ring">${ring}<b>${st.done}</b></span><span class="h27-done">${st.done}/${st.total} việc xong</span><i class="sep"></i>
        <span class="h27-scn" role="group" aria-label="Chọn cảnh nền">${Object.keys(LSCN).map(x=>`<button type="button" data-scn="${x}" aria-pressed="${scn===x}" aria-label="Cảnh ${LSCN[x].toLowerCase()}" title="Cảnh ${LSCN[x].toLowerCase()}"><svg viewBox="0 0 24 24" aria-hidden="true">${SCI[x]}</svg></button>`).join('')}</span>
        <i class="sep"></i><button type="button" class="h27-auto" data-scn="" aria-pressed="${!scnPick}" title="Cảnh tự đổi theo giờ trong ngày">Tự động</button></div>
      <p class="h27-tip">Mỗi việc xong, ti và Duy leo cao thêm một đoạn.</p></div>
  </section>`;
'''+s[_b:]
# 4) đưa danh sách việc hôm nay lên ngay dưới lời chào
rep('''return `${stage}${spread}${P.notes}${shelf}<div class="tday full"><div class="colL"><div class="a-quest receipt">${P.quests}</div></div><div class="colR"><div class="a-chal">${challenges(now)}</div></div></div>`;''',
    '''return `${stage}<div class="tday full"><div class="colL"><div class="a-quest receipt">${P.quests}</div></div><div class="colR"><div class="a-chal">${challenges(now)}</div></div></div>${spread}${P.notes}${shelf}`;''')
# 5) thói quen hằng ngày thành ô màu có nút tick (thói quen 2027 của tháng + buổi sáng)
rep("""<div class="grp"><h3>Buổi sáng <span>${rDone}/${S.routine.length}</span></h3>${S.routine.map(r=>qrow(`<input type="checkbox" id="c-${r.id}" data-c="routine" data-id="${r.id}" ${rd.includes(r.id)?'checked':''}>`,rd.includes(r.id),`<label for="c-${r.id}"><span>${esc(r.text)}</span></label>`)).join('')}""",
    """<div class="grp grp-hab">${habTiles(k,rd,rDone)}""")
rep('function todayParts(){',r"""const HABI=[[/ngủ|giường/i,'🌙'],[/ielts|từ vựng/i,'📖'],[/chi tiêu|tiền/i,'💰'],[/skincare|kem\b|dưỡng/i,'🧴'],[/ôn bài|học/i,'📝'],[/vận động|tập|chạy|gym|yoga/i,'🏃'],[/sách|đọc/i,'📚'],[/điện thoại/i,'📵'],[/bắt chuyện|nói/i,'💬'],[/ăn sáng|ăn/i,'🍳'],[/nhật ký|viết/i,'✏️'],[/thiền|thở/i,'🧘'],[/nước/i,'💧'],[/vitamin|dhc|kẽm|thuốc/i,'💊'],[/báo lại|dậy/i,'⏰'],[/rèm|nắng|vươn/i,'🌤️'],[/chăn|rửa mặt/i,'🛏️'],[/quan trọng|việc/i,'⭐']];
let tilePop='';
document.addEventListener('change',e=>{const t=e.target;if(t&&t.closest&&t.closest('.tile')&&t.checked)tilePop=t.id},true);
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('.tile[data-k27]');if(b&&b.getAttribute('aria-pressed')!=='true')tilePop='hk-'+b.dataset.i},true);
function habTile(id,text,i,on,k,ok,attr,pts){const n=streak(ok),ic=(HABI.find(x=>x[0].test(text))||[0,'🌿'])[1],pop=on&&tilePop===id;if(pop)setTimeout(()=>{tilePop=''},0);
  const dots=[6,5,4,3,2,1,0].map(j=>`<i class="${ok(iso(add(parse(k),-j)))?'on':''}"></i>`).join('');
  const body=`<span class="tl-ic" aria-hidden="true">${ic}</span>${attr[1]}<b class="tl-t">${esc(text)}</b><span class="tl-f"><span class="tl-s">${n?'🔥 '+n+' ngày':'bắt đầu hôm nay'}</span><span class="tl-d" aria-hidden="true">${dots}</span></span>${pop?`<i class="tl-p" aria-hidden="true">${pts}</i>`:''}`;
  return `<${attr[0]} class="tile t${i%6}${on?' done':''}${pop?' pop':''}" ${attr[2]}>${body}</${attr[0]}>`}
function habTiles(k,rd,rDone){const has27=typeof K27LAD!=='undefined'&&typeof K27LS!=='undefined',hb=has27?K27LS.get('ti2027-habits',{}):{},d=parse(k),mi=d.getFullYear()<2027?0:d.getFullYear()>2027?11:d.getMonth(),act=has27?K27LAD.map((x,i)=>[i,x[1],x[0]]).filter(x=>x[2]<=mi):[],hd=act.filter(x=>(hb[k]||[]).includes(x[0])).length;
  const a=act.map(([i,t],j)=>{const on=(hb[k]||[]).includes(i);return habTile('hk-'+i,t,j,on,k,dd=>(hb[dd]||[]).includes(i),['button',`<span class="tl-ck" aria-hidden="true"></span>`,`type="button" data-k27="hb" data-k="${k}" data-i="${i}" aria-pressed="${on}"`],'✓')}).join('');
  const b=S.routine.map((r,j)=>{const on=rd.includes(r.id);return habTile('c-'+r.id,r.text,j+act.length,on,k,dd=>(S.routineDone[dd]||[]).includes(r.id),['label',`<input type="checkbox" id="c-${r.id}" data-c="routine" data-id="${r.id}" ${on?'checked':''}>`,`for="c-${r.id}"`],'+10')}).join('');
  return `<h3>Thói quen hôm nay <span>${hd+rDone}/${act.length+S.routine.length}</span></h3><p class="tl-note">Xong việc nào thì chạm vào ô đó để tick.</p><div class="tiles">${a}${b}</div>`}
function todayParts(){""")
# 6) Bông leo theo tiến độ sau mỗi lần vẽ lại
rep("G=game();const pg=page();","G=game();scnPals();const pg=page();")

# 7) lọ tiết kiệm trong tab Tiền + trang Sức khoẻ (ly nước, buổi tập)
rep("cmTabs()+(mTab==='lich'||mTab==='vi'?dpCard():'')+body()","cmTabs()+(mTab==='lich'||mTab==='vi'?dpCard()+jarCard():'')+body()")
rep("    ['du-hoc','globe','Du học',","    ['suc-khoe','drop','Sức khoẻ','Chạm vào ly mỗi lần uống nước, ghi buổi tập trong tuần.',hlBrief(),'#cde8f0',false],\n    ['du-hoc','globe','Du học',")
_i=s.index("const VIEWS={'diem':vGrades");_j=s.index('\n',_i)+1
s=s[:_j]+EXTRAS+'\n'+s[_j:]
