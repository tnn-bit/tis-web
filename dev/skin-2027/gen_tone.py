#!/usr/bin/env python3
"""Sinh lớp màu cho tông SÁNG (html[data-tone="light"]) từ lớp màu ĐÊM hiện có.
Chỉ xử lý các luật từ mốc 'ĐÊM MỘNG MƠ' trở đi: màu viết cứng cho nền tối được đổi sang bản cho kính sáng."""
import re,colorsys,sys
B='/home/claude/'
PRE='html[data-tone="light"]'
# vùng giữ nguyên (đảo tối trong trang sáng, hoặc hình vẽ)
ISLAND=re.compile(r'\.mv\b|\.mv-|\.pal\b|\.sc-|#sky|\.cv-|\.cover\b|#focus|\.fz-|\.fzp|\.d2-|\.deck2|#toast|\.tl\b|\.cfp|\.conf|\.st5|\.bow\b|\.ts\b|\.mt\b|\.ffy|\.zz\b|\.pp\b|#wipe|\.k27|\.dogf|\.dp-folder|\.tarot|\.tcard|\.wcard|\.pix')
TEXT={'color','fill','stroke','-webkit-text-fill-color','caret-color','text-decoration-color','text-decoration','-webkit-text-stroke','-webkit-text-stroke-color'}
VARS_T={'--pk':'--pkT','--pk2':'--pk2T','--st':'--stT','--lv':'--lvT','--gc':'--gcT'}
NAMED={'white':(255,255,255,1),'black':(0,0,0,1)}
def parse_hex(h):
    h=h[1:]
    if len(h) in(3,4): h=''.join(c*2 for c in h)
    r,g,b=int(h[0:2],16),int(h[2:4],16),int(h[4:6],16);a=int(h[6:8],16)/255 if len(h)==8 else 1
    return r,g,b,a
def fmt(r,g,b,a):
    r,g,b=[max(0,min(255,round(x))) for x in(r,g,b)]
    if a>=.995: return '#%02x%02x%02x'%(r,g,b)
    return 'rgba(%d,%d,%d,%s)'%(r,g,b,('%.2f'%a).rstrip('0').rstrip('.'))
def hls(r,g,b): return colorsys.rgb_to_hls(r/255,g/255,b/255)
def from_hls(h,l,s): return tuple(x*255 for x in colorsys.hls_to_rgb(h,l,s))
INK=(43,37,84);LINE=(86,76,150)
def m_text(c,prop):
    r,g,b,a=c
    if a<=.02: return None
    h,l,s=hls(r,g,b)
    if prop in('fill','stroke') and not(s<.3 and l>.72): return None
    if l<.6: return None
    if s<.2: return (*INK,1 if a>=1 else max(.55,a) if a>=.4 else a*1.5+.05)
    L=.31+(1-l)*.5
    if .09<h<.2: L-=.09;s=max(s,.8)            # vàng: phải sậm hơn mới đọc được
    elif .2<=h<.45: L-=.05                      # lục
    return (*from_hls(h,min(L,.47),min(s,.68)),a)
def m_bg(c):
    r,g,b,a=c
    if a<=.02: return None
    h,l,s=hls(r,g,b)
    if l>.86 and s<.25 and a<.95: return (255,255,255,min(.84,.3+a*1.45))
    if l<.4:
        if a<.26: return (*LINE,a*.55)
        return (*from_hls(h,.955-l*.22,min(s,.5)*.55),a if a<1 else 1)
    return None
def m_border(c):
    r,g,b,a=c
    if a<=.02: return None
    h,l,s=hls(r,g,b)
    if l>.86 and s<.25 and a<.95: return (*LINE,min(.34,a*.8+.07))
    if l<.4 and a>.25: return (255,255,255,.7)
    return None
def m_shadow(c,prop):
    r,g,b,a=c
    if a<=.02: return None
    h,l,s=hls(r,g,b)
    if prop=='text-shadow':
        if l<.4: return (255,255,255,min(.7,a*.7))
        return None
    if l<.4: return (70,60,130,a*.32)
    if l>.86 and s<.25 and a<.95: return (255,255,255,min(.95,a*2.6+.1))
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
def tr_value(prop,val):
    kind=classify(prop)
    if not kind: return None
    # che url(...) và chuỗi
    keep=[]
    def mask(m): keep.append(m.group(0));return '\x00%d\x00'%(len(keep)-1)
    v=re.sub(r'url\((?:"[^"]*"|\'[^\']*\'|[^)]*)\)|"[^"]*"|\'[^\']*\'',mask,val)
    changed=[False]
    def sub(m):
        c=parse_col(m.group(0))
        if not c: return m.group(0)
        n=m_text(c,prop) if kind=='text' else m_bg(c) if kind=='bg' else m_border(c) if kind=='border' else m_shadow(c,prop)
        if n is None: return m.group(0)
        changed[0]=True;return fmt(*n)
    v2=COL.sub(sub,v)
    if kind=='text':
        def vsub(m):
            k=m.group(1)
            if k in VARS_T: changed[0]=True;return 'var(%s'%VARS_T[k]
            return m.group(0)
        v2=re.sub(r'var\((--[\w-]+)',vsub,v2)
    if not changed[0]: return None
    return re.sub(r'\x00(\d+)\x00',lambda m:keep[int(m.group(1))],v2)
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
    # :where() không cộng độ ưu tiên: luật sáng đứng sau luật gốc nên thắng đúng luật nó thay, không lấn luật khác
    sel=sel.strip()
    if not sel or ISLAND.search(sel): return None
    if sel.startswith(':root'): return ':root:where([data-tone="light"])'+sel[5:]
    m=re.match(r'html(?![\w-])',sel)
    if m: return 'html:where([data-tone="light"])'+sel[4:]
    return ':where(html[data-tone="light"]) '+sel
def blocks(css):
    """tách thành (prelude, body) ở cấp ngoài cùng"""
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
            elif ch=='{' and d==0: break
            elif ch=='}' and d==0: break
            j+=1
        if j>=n: break
        if css[j]=='}': i=j+1;continue
        pre=css[i:j].strip();k=j+1;depth=1;q=None
        while k<n and depth:
            ch=css[k]
            if q:
                if ch==q: q=None
            elif ch in '"\'': q=ch
            elif ch=='{': depth+=1
            elif ch=='}': depth-=1
            k+=1
        out.append((pre,css[j+1:k-1]));i=k
    return out
stats={'rules':0,'decl':0,'chg':0}
def process(css):
    res=[]
    for pre,body in blocks(css):
        if pre.startswith('@'):
            if re.match(r'@(media|supports|container|layer)\b',pre):
                inner=process(body)
                if inner: res.append('%s{%s}'%(pre,inner))
            continue
        decl=[]
        for d in split_top(body,';'):
            if ':' not in d: continue
            p,v=d.split(':',1);p=p.strip().lower();v=v.strip()
            if p.startswith('--') or not v: continue
            imp=''
            if v.endswith('!important'): v=v[:-10].rstrip();imp='!important'
            if not classify(p): continue
            nv=tr_value(p,v)
            if nv is not None: stats['chg']+=1
            # giữ cả khai báo không đổi màu để thứ tự thắng thua giữa các luật y như bản đêm
            decl.append('%s:%s%s'%(p,v if nv is None else nv,imp))
        if not decl: continue
        sels=[x for x in (pre_sel(x) for x in split_top(pre,',')) if x]
        if not sels: continue
        stats['rules']+=1;stats['decl']+=len(decl)
        res.append('%s{%s}'%(','.join(sels),';'.join(decl)))
    return '\n'.join(res)
if __name__=='__main__':
    s=open(B+'art-1797532145.html',encoding='utf-8').read()
    st=re.findall(r'<style[^>]*>(.*?)</style>',s,flags=re.S)
    css=st[0];i=css.index('ĐÊM MỘNG MƠ (dreamy night)');css=css[css.rindex('/*',0,i):]
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
    out=process(css)
    open(B+'tone-light.gen.css','w',encoding='utf-8').write('/* ===== TÔNG SÁNG (sinh tự động từ lớp màu đêm) ===== */\n'+out+'\n')
    print('gen',len(out),'bytes',stats)
