#!/usr/bin/env python3
"""Ghép bản ti's web mới: mỗi bản gốc (bản trong Claude, bản trên GitHub) + cùng các mảnh skin 2027."""
import re,os
B='/home/claude/'
def rd(n): return open(B+n,encoding='utf-8').read() if os.path.exists(B+n) else ''
def build(base,out):
    g={'s':rd(base),'re':re,'EXTRAS':rd('extras.js')}
    def rep(a,b,n=1):
        c=g['s'].count(a);assert c==n,('patch không khớp',base,a[:80],c);g['s']=g['s'].replace(a,b)
    g['rep']=rep
    s=g['s'];a=s.index("function paintSky(){const k=$('sky');");b=s.index("let WH=[],whI=0;",a)
    g['s']=s[:a]+rd('scene.js')+'\n'+s[b:]
    exec(compile(rd('patches.py'),'patches.py','exec'),g)
    s=g['s'];css='\n'.join(rd(n) for n in ['scene.css','tone-light.gen.css','skin.css','extras.css','tone-light.css'])
    i=s.rindex('</style>')+len('</style>')
    s=s[:i]+'\n<style id="skin27">\n'+css+'\n</style>'+s[i:]
    open(B+out,'w',encoding='utf-8').write(s)
    js=max(re.findall(r'<script[^>]*>(.*?)</script>',s,flags=re.S),key=len);open('/tmp/'+out+'.js','w',encoding='utf-8').write(js)
    print('built',out,len(s))
build('art-1797532145.html','so-cua-ti.html')
build('tis-web-base.html','repo-index.html')
