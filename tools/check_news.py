import json,sys,re
d=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'news.json'))
errs=[]
if not re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}-0[56]:00',str(d.get('build',''))): errs.append('build must look like 2026-11-28T05:15:00-06:00')
L=d.get('lead') or {}
for k in ('h','dek','src','url'):
    if not L.get(k): errs.append(f'lead.{k} missing')
if len(d.get('top',[]))!=5: errs.append('top must have exactly 5 items')
def chk(x,where):
    for k in ('h','text','src','url'):
        if not x.get(k): errs.append(f'{where}: {k} missing')
    if x.get('url') and not str(x['url']).startswith('https://'): errs.append(f'{where}: url must be https')
    if x.get('since') and not re.fullmatch(r'\d{4}-\d{2}-\d{2}',str(x['since'])): errs.append(f'{where}: since must be YYYY-MM-DD')
    if len(str(x.get('text','')).split())>75: errs.append(f'{where}: text too long (75 words max)')
for i,x in enumerate(d.get('top',[])): chk(x,f'top[{i}]')
S=d.get('sections',[])
if len(S)<4: errs.append('need at least 4 sections')
for s in S:
    if not s.get('key') or not s.get('name'): errs.append('section needs key and name')
    for i,x in enumerate(s.get('items',[])): chk(x,f"{s.get('key')}[{i}]")
for i,x in enumerate((d.get('forYou') or {}).get('items',[])): chk(x,f'forYou[{i}]')
for i,r in enumerate((d.get('markets') or {}).get('rows',[])):
    if not r.get('name') or not r.get('val'): errs.append(f'markets.rows[{i}] needs name and val')
    if r.get('dir') not in (None,'','up','down','flat'): errs.append(f'markets.rows[{i}].dir must be up, down or flat')
if '<' in json.dumps(d) or '>' in json.dumps(d): errs.append('no < or > anywhere')
if not d.get('sources'): errs.append('sources missing')
print('\n'.join(errs) if errs else 'OK'); sys.exit(1 if errs else 0)
