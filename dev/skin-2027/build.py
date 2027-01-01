#!/usr/bin/env python3
"""Ghép bản ti's web mới: mỗi bản gốc (bản trong Claude, bản trên GitHub) + cùng các mảnh skin 2027.
Thứ tự: chèn mã -> thêm CSS (cảnh, tông sáng sinh tự động theo bảng màu chủ đạo, skin, tiện ích). Tông đêm giữ lớp màu đêm gốc."""
import re,os,sys
B=os.path.dirname(os.path.abspath(__file__))+'/'
sys.path.insert(0,B)
import tone
def rd(n): return open(B+n,encoding='utf-8').read() if os.path.exists(B+n) else ''
def build(base,out):
    s=rd(base);light,st=tone.light_layer(tone.warm_css(tone.night_layer(s)))
    g={'s':s,'re':re,'EXTRAS':rd('extras.js')}
    def rep(a,b,n=1):
        c=g['s'].count(a);assert c==n,('patch không khớp',base,a[:80],c);g['s']=g['s'].replace(a,b)
    g['rep']=rep
    s=g['s'];a=s.index("function paintSky(){const k=$('sky');");b=s.index("let WH=[],whI=0;",a)
    g['s']=s[:a]+rd('scene.js')+'\n'+s[b:]
    exec(compile(rd('patches.py'),'patches.py','exec'),g)
    s=g['s'];css='\n'.join([rd('scene.css'),light,rd('skin.css'),rd('extras.css'),rd('tone-light.css')])
    i=s.rindex('</style>')+len('</style>')
    s=s[:i]+'\n<style id="skin27">\n'+css+'\n</style>'+s[i:]
    open(B+out,'w',encoding='utf-8').write(s)
    js=max(re.findall(r'<script[^>]*>(.*?)</script>',s,flags=re.S),key=len);open('/tmp/'+out+'.js','w',encoding='utf-8').write(js)
    print('built',out,len(s),st)
if __name__=='__main__':
    build('art-1797532145.html','so-cua-ti.html')
    build('tis-web-base.html','repo-index.html')
