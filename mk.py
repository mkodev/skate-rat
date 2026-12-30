# v38 on: src/game.js and src/index.html are the source. This only joins them into one file.
import re
s=open('src/game.js').read(); h=open('src/index.html').read()
def inc(m): return open('src/'+m.group(1)).read()
while re.search(r'^//@include ',s,flags=re.M): s=re.sub(r'^//@include (\S+)\n',inc,s,flags=re.M)
open('site/game.js','w').write(s); open('site/index.html','w').write(h)
t='<script type="module" src="game.js"></script>'; assert h.count(t)==1
open('out/index.html','w').write(h.replace(t,'<script type="module">\n'+s+'</script>'))
