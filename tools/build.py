import json,sys,re
d=json.load(open('data.json'))
seed=json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
t=open('template.html').read()
assert '/*SEED*/' in t
open('index.html','w').write(t.replace('/*SEED*/',seed))
left=sorted(set(re.findall(r'[A-Z0-9]+_[A-Z0-9_]+',json.dumps(d))))
print('built index.html',len(open('index.html').read()),'bytes; placeholders left:',left)
