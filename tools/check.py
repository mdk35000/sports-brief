import json,sys,re
d=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'data.json'))
errs=[]
for k in ['build','edition','headline','sub','top5','scoreboard','teams','leagues','tv','talk','quiz','sources']:
    if k not in d: errs.append('missing '+k)
if not re.match(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[-+]\d{2}:\d{2}$',d.get('build','')): errs.append('bad build')
import re as _re
def _src(x):
    return isinstance(x,dict) and ((x.get('type')=='espn' and _re.fullmatch(r'\d{5,12}',str(x.get('id','')))) or (x.get('type')=='yt' and _re.fullmatch(r'[\w-]{11}',str(x.get('id','')))) or (x.get('type')=='ytlist' and _re.fullmatch(r'[\w-]{13,64}',str(x.get('id','')))))
_h=d.get('highlights')
if not isinstance(_h,dict): errs.append('highlights missing (object with clips and feeds)')
else:
    _c=_h.get('clips',[]); _f=_h.get('feeds',[])
    if len(_c)>6: errs.append('highlights.clips: at most 6')
    for i,x in enumerate(_c):
        if not _src(x.get('src')): errs.append(f'highlights.clips[{i}].src is not a valid espn/yt source')
        if x.get('alt') is not None and not _src(x.get('alt')): errs.append(f'highlights.clips[{i}].alt invalid')
        if not x.get('title') or not x.get('why'): errs.append(f'highlights.clips[{i}] needs title and why')
        if x.get('page') and not str(x['page']).startswith('https://'): errs.append(f'highlights.clips[{i}].page must be https')
    if not any(_src(x.get('src')) for x in _f): errs.append('highlights.feeds needs at least one valid feed (copy from yesterday)')
_l=d.get('learn')
if not (isinstance(_l,dict) and _l.get('team') and _l.get('star')): errs.append('learn: needs team, star, coach, story')
_p=d.get('picks')
if not isinstance(_p,list): errs.append('picks must be a list (may be empty)')
else:
    for i,x in enumerate(_p):
        if not (x.get('id') and x.get('a') and x.get('b') and x.get('start')): errs.append(f'picks[{i}] needs id, start, a, b')
        if x.get('fav') not in ('',None,x.get('a'),x.get('b')): errs.append(f'picks[{i}].fav must equal a or b exactly, or be ""')
if not isinstance(d.get('pickResults',{}),dict): errs.append('pickResults must be an object')
_cb=d.get('comebacks')
if not (isinstance(_cb,list) and len(_cb)>=2 and all(x.get('they') and x.get('you') for x in _cb)): errs.append('comebacks: at least 2 items with they and you')
if not isinstance(d.get('glossary'),list): errs.append('glossary must be a list')
for i,x in enumerate(d.get('tv',[])):
    w=x.get('watch')
    if w is not None and not (isinstance(w,(int,float)) and 1<=w<=10): errs.append(f'tv[{i}].watch must be 1 to 10')
if 'carroll' not in [t.get('key') for t in d.get('teams',[])]: errs.append('teams must include carroll (Southlake Carroll Dragons)')
if len(d.get('top5',[]))!=5: errs.append('top5 must have 5')
if [t.get('key') for t in d.get('teams',[])][:3]!=['cowboys','mavs','baylor']: errs.append('teams must be cowboys,mavs,baylor')
def walk(o,p=''):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in('url','u') and v and not str(v).startswith('https://'): errs.append('bad url at '+p+k)
            if k=='start' and not re.match(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[-+]\d{2}:\d{2}$',str(v)): errs.append('bad start at '+p)
            if k=='since' and not re.match(r'\d{4}-\d{2}-\d{2}$',str(v)): errs.append('bad since at '+p)
            walk(v,p+k+'.')
    elif isinstance(o,list):
        for i,v in enumerate(o): walk(v,p+str(i)+'.')
    elif isinstance(o,str):
        if '<' in o or '>' in o: errs.append('html-ish text at '+p)
        if re.search(r'\b[A-Z0-9]+_[A-Z0-9_]+\b',o) and not p.startswith('_guide'): errs.append('placeholder at '+p+': '+o[:40])
walk(d)
for i,q in enumerate(d.get('quiz',[])):
    if not(0<=q.get('answer',-1)<len(q.get('options',[]))): errs.append('quiz answer out of range '+str(i))
print('OK' if not errs else '\n'.join(errs)); sys.exit(1 if errs else 0)
