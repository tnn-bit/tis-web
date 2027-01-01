#!/usr/bin/env python3
"""Công cụ màu cho ti's web.
Tông ĐÊM giữ nguyên lớp màu đêm tím xanh có sẵn. Tông SÁNG dùng bảng màu chủ đạo: kem (E8E1D1), đào (D8B69F), hồng đất (C38380), nâu hồng (9C7164), nâu đậm (4B342C, chỉ cho chữ).
1) warm(): đổi một màu của lớp đêm sang trục hồng, đào, kem.
2) light_layer(warm_css(lớp đêm)): sinh lớp màu cho tông SÁNG (html[data-tone="light"]).
Chỉ xử lý các luật từ mốc 'ĐÊM MỘNG MƠ' trở đi."""
import re,colorsys
PRE_MARK='ĐÊM MỘNG MƠ (dreamy night)'
ISLAND=re.compile(r'\.mv\b|\.mv-|\.pal\b|\.sc-|#sky|\.cv-|\.cover\b|#focus|\.fz-|\.fzp|\.d2-|\.deck2|#toast|\.tl\b|\.cfp|\.conf|\.st5|\.bow\b|\.ts\b|\.mt\b|\.ffy|\.zz\b|\.pp\b|#wipe|\.k27|\.dogf|\.dp-folder|\.tarot|\.tcard|\.wcard|\.pix')
TEXT={'color','fill','stroke','-webkit-text-fill-color','caret-color','text-decoration-color','text-decoration','-webkit-text-stroke','-webkit-text-stroke-color'}
VARS_T={'--pk':'--pkT','--pk2':'--pk2T','--st':'--stT','--lv':'--lvT','--gc':'--gcT'}
NAMED={'white':(255,255,255,1),'black':(0,0,0,1)}
INK=(75,52,44);LINE=(176,122,118)
def parse_hex(h):
    h=h[1:]
    if len(h) in(3,4): h=''.join(c*2 for c in h)
    return int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),(int(h[6:8],16)/255 if len(h)==8 else 1)
def fmt(r,g,b,a):
    r,g,b=[max(0,min(255,round(x))) for x in(r,g,b)]
    if a>=.995: return '#%02x%02x%02x'%(r,g,b)
    return 'rgba(%d,%d,%d,%s)'%(r,g,b,('%.2f'%a).rstrip('0').rstrip('.'))
def fmt_hex(r,g,b,a):
    r,g,b=[max(0,min(255,round(x))) for x in(r,g,b)]
    return '#%02x%02x%02x'%(r,g,b)+('' if a>=.995 else '%02x'%max(0,min(255,round(a*255))))
hls=lambda r,g,b:colorsys.rgb_to_hls(r/255,g/255,b/255)
from_hls=lambda h,l,s:tuple(x*255 for x in colorsys.hls_to_rgb(h,l,s))
# ---------- 1) bảng màu chủ đạo ----------
def warm(c):
    r,g,b,a=c;h,l,s=hls(r,g,b);H=h*360
    if s<.08: return None
    if 222<=H<=300:                      # indigo, tím: nền và chữ của giao diện -> trục nâu / đào
        return (*from_hls(352/360,l,min(.3,s*.5)),a) if l<.4 else (*from_hls(8/360,l,s*.5),a)
    if 300<H<=345:                       # hồng -> hồng đất
        return (*from_hls(3/360,l*.88 if l>.55 else l,s*.5),a)
    if H>345 or H<12:                    # đỏ hồng -> đỏ đất
        return (*from_hls(4/360,l,s*.6),a)
    if 12<=H<=32: return (*from_hls(h,l,s*.8),a)
    if 32<H<=62:                         # vàng -> đào
        return (*from_hls(24/360,l,s*.6),a)
    if 62<H<=170: return (*from_hls(h,l,s*.45),a)   # lục -> xanh xô thơm
    return (*from_hls(6/360,l*.94 if l>.6 else l,s*.36),a)      # lam -> hồng bụi
# ---------- 2) tông sáng ----------
def m_text(c,prop):
    r,g,b,a=c
    if a<=.02: return None
    h,l,s=hls(r,g,b)
    if prop in('fill','stroke') and not(s<.3 and l>.72): return None
    if l<.6: return None
    if s<.2: return (*INK,1 if a>=1 else max(.55,a) if a>=.4 else a*1.5+.05)
    L=.31+(1-l)*.5
    if .06<h<.2: L-=.07;s=max(s,.5)
    elif .2<=h<.45: L-=.05
    return (*from_hls(h,min(L,.45),min(max(s,.3),.6)),a)
def m_bg(c):
    r,g,b,a=c
    if a<=.02: return None
    h,l,s=hls(r,g,b)
    if l>.86 and s<.25 and a<.95: return (255,251,249,min(.86,.3+a*1.45))
    if l<.4:
        if a<.26: return (*LINE,a*.55)
        return (*from_hls(h,.95-l*.2,min(s,.5)*.7),a if a<1 else 1)
    return None
def m_border(c):
    r,g,b,a=c
    if a<=.02: return None
    h,l,s=hls(r,g,b)
    if l>.86 and s<.25 and a<.95: return (*LINE,min(.34,a*.8+.07))
    if l<.4 and a>.25: return (255,253,251,.7)
    return None
def m_shadow(c,prop):
    r,g,b,a=c
    if a<=.02: return None
    h,l,s=hls(r,g,b)
    if prop=='text-shadow':
        return (255,252,250,min(.7,a*.7)) if l<.4 else None
    if l<.4: return (140,84,84,a*.3)
    if l>.86 and s<.25 and a<.95: return (255,253,251,min(.95,a*2.6+.1))
    return None
COL=re.compile(r'#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^()]*\)|\b(?:white|black)\b')
def parse_col(t):
    if t[0]=='#': return parse_hex(t)
    if t in NAMED: return NAMED[t]
    n=[x for x in re.split(r'[\s,/]+',t[t.index('(')+1:-1].strip()) if x]
    try:
        v=[float(x[:-1])*2.55 if x.endswith('%') else float(x) for x in n[:3]];a=1
        if len(n)>3: a=float(n[3][:-1])/100 if n[3].endswith('%') else float(n[3])
        return v[0],v[1],v[2],a
    except Exception: return None
def classify(prop):
    if prop in TEXT: return 'text'
    if prop.startswith('background'): return 'bg'
    if prop.startswith('border') or prop.startswith('outline') or prop=='column-rule': return 'border'
    if prop in('box-shadow','text-shadow','filter','-webkit-box-shadow','-webkit-filter'): return 'shadow'
    return None
MASK=re.compile(r'url\((?:"[^"]*"|\'[^\']*\'|[^)]*)\)|"[^"]*"|\'[^\']*\'')
def sub_colors(val,fn,out=fmt):
    keep=[]
    def mask(m): keep.append(m.group(0));return '\x00%d\x00'%(len(keep)-1)
    v=MASK.sub(mask,val);ch=[False]
    def sub(m):
        c=parse_col(m.group(0))
        if not c: return m.group(0)
        n=fn(c)
        if n is None: return m.group(0)
        ch[0]=True;return out(*n)
    v2=COL.sub(sub,v)
    return (re.sub(r'\x00(\d+)\x00',lambda m:keep[int(m.group(1))],v2),ch[0])
def tr_light(prop,val):
    kind=classify(prop)
    if not kind: return None
    fn=(lambda c:m_text(c,prop)) if kind=='text' else m_bg if kind=='bg' else m_border if kind=='border' else (lambda c:m_shadow(c,prop))
    v2,ch=sub_colors(val,fn)
    if kind=='text':
        def vsub(m):
            nonlocal ch
            k=m.group(1)
            if k in VARS_T: ch=True;return 'var(%s'%VARS_T[k]
            return m.group(0)
        v2=re.sub(r'var\((--[\w-]+)',vsub,v2)
    return v2 if ch else None
def split_top(s,sep):
    out=[];d=0;q=None;cur=[]
    for ch in s:
        if q:
            cur.append(ch)
            if ch==q: q=None
            continue
        if ch in '"\'': q=ch;cur.append(ch);continue
        if ch in '([': d+=1
        elif ch in ')]': d-=1
        if ch==sep and d==0: out.append(''.join(cur));cur=[]
        else: cur.append(ch)
    out.append(''.join(cur));return out
def pre_sel(sel):
    sel=sel.strip()
    if not sel or ISLAND.search(sel): return None
    if sel.startswith(':root'): return ':root:where([data-tone="light"])'+sel[5:]
    if re.match(r'html(?![\w-])',sel): return 'html:where([data-tone="light"])'+sel[4:]
    return ':where(html[data-tone="light"]) '+sel
def blocks(css):
    i=0;n=len(css);out=[]
    while i<n:
        j=i;d=0;q=None
        while j<n:
            ch=css[j]
            if q:
                if ch==q: q=None
            elif ch in '"\'': q=ch
            elif ch=='(': d+=1
            elif ch==')': d-=1
            elif ch in '{}' and d==0: break
            j+=1
        if j>=n: out.append(('',css[i:],None));break
        if css[j]=='}': out.append(('',css[i:j+1],None));i=j+1;continue
        pre=css[i:j];k=j+1;depth=1;q=None
        while k<n and depth:
            ch=css[k]
            if q:
                if ch==q: q=None
            elif ch in '"\'': q=ch
            elif ch=='{': depth+=1
            elif ch=='}': depth-=1
            k+=1
        out.append((pre,css[j+1:k-1],True));i=k
    return out
def warm_css(css):
    """đổi màu trong phần thân các luật (không đụng bộ chọn)"""
    res=[]
    for pre,body,ok in blocks(css):
        if ok is None: res.append(body);continue
        p=pre.strip()
        if p.startswith('@') and re.match(r'@(media|supports|container|layer|keyframes|-webkit-keyframes)\b',p): res.append('%s{%s}'%(pre,warm_css(body)))
        elif p.startswith('@') or re.search(r'\.mv\b|\.mv-|\.pal\b|\.dfolder|\.dogf',p) or '{' in body: res.append('%s{%s}'%(pre,warm_css(body) if '{' in body else body))
        else: res.append('%s{%s}'%(pre,sub_colors(body,warm,fmt_hex)[0]))
    return ''.join(res)
def light_layer(css):
    stats={'rules':0,'decl':0,'chg':0}
    def process(css):
        res=[]
        for pre,body,ok in blocks(css):
            if ok is None: continue
            pre=pre.strip()
            if pre.startswith('@'):
                if re.match(r'@(media|supports|container|layer)\b',pre):
                    inner=process(body)
                    if inner: res.append('%s{%s}'%(pre,inner))
                continue
            decl=[]
            for d in split_top(body,';'):
                if ':' not in d: continue
                p,v=d.split(':',1);p=p.strip().lower();v=v.strip()
                if not v: continue
                if p.startswith('--'):
                    # biến màu đặt trong luật (vd màu theo điểm chữ): tông sáng dùng bản đã đổi sang bảng màu mới
                    if COL.search(MASK.sub('',v)): decl.append('%s:%s'%(p,v))
                    continue
                if not classify(p): continue
                imp=''
                if v.endswith('!important'): v=v[:-10].rstrip();imp='!important'
                nv=tr_light(p,v)
                if nv is not None: stats['chg']+=1
                decl.append('%s:%s%s'%(p,v if nv is None else nv,imp))
            if not decl: continue
            sels=[x for x in (pre_sel(x) for x in split_top(pre,',')) if x]
            if not sels: continue
            stats['rules']+=1;stats['decl']+=len(decl)
            res.append('%s{%s}'%(','.join(sels),';'.join(decl)))
        return '\n'.join(res)
    out=process(re.sub(r'/\*.*?\*/','',css,flags=re.S))
    return '/* ===== TÔNG SÁNG (sinh tự động từ lớp màu đêm) ===== */\n'+out+'\n',stats
HEX68=re.compile(r'#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?\b')
def warm_js(txt):
    def sub(m):
        n=warm(parse_hex(m.group(0)))
        return m.group(0) if n is None else fmt_hex(*n)
    return HEX68.sub(sub,txt)
def night_layer(s):
    """css của lớp màu đêm trong trang (giữ nguyên, tông đêm vẫn là đêm tím xanh)"""
    m=re.search(r'<style[^>]*>',s);a=m.end();b=s.index('</style>',a);css=s[a:b]
    i=css.index(PRE_MARK);return css[css.rindex('/*',0,i):]
def warm_page(s):
    """(không còn dùng) trả về (html đã đổi màu lớp đêm, css của lớp đêm đã đổi màu)"""
    m=re.search(r'<style[^>]*>',s);a=m.end();b=s.index('</style>',a);css=s[a:b]
    i=css.index(PRE_MARK);i=css.rindex('/*',0,i);layer=warm_css(css[i:])
    s=s[:a]+css[:i]+layer+s[b:]
    # vài bảng màu nằm trong mã: bộ bài, mây của chế độ tập trung, loại khoản tiền
    def span(start,end):
        nonlocal s
        x=s.find(start)
        if x<0: return
        y=s.find(end,x)
        if y<0: return
        s=s[:x]+warm_js(s[x:y])+s[y:]
    span('const CPAL=','function cloud(');span("const TV='#2c2466'",'function d2Text(');span('const TCOL=','const TSIGN=')
    return s,layer
