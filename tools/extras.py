"""Builds games.ics (a calendar feed of the user's teams' upcoming games) from data.json.
Run from the repo folder after data.json is written:  python3 tools/extras.py"""
import json,re,hashlib
from datetime import datetime,timedelta,timezone
d=json.load(open('data.json'))
names={t.get('key'):t.get('name','') for t in d.get('teams',[])}
ev={}
def add(start,title,tv='',note=''):
    try: dt=datetime.fromisoformat(start)
    except Exception: return
    if dt.tzinfo is None or not title: return
    u=dt.astimezone(timezone.utc)
    # one event per kickoff time: the first, most complete title wins
    k=u.strftime('%Y%m%dT%H%M')
    if k in ev: 
        if tv and not ev[k]['tv']: ev[k]['tv']=tv
        return
    ev[k]={'u':u,'title':title,'tv':tv,'note':note}
for g in d.get('gameday',[]): add(g.get('start',''),g.get('title',''),g.get('tv',''),g.get('line',''))
for s in d.get('scoreboard',[]):
    if s.get('badge')=='NEXT': add(s.get('start',''),s.get('title',''),'',s.get('detail',''))
for x in d.get('tv',[]):
    if x.get('mine'): add(x.get('start',''),x.get('game',''),x.get('tv',''),x.get('why',''))
for t in d.get('teams',[]):
    for n in t.get('next',[]) or []:
        opp=n.get('opp','')
        short={'cowboys':'Cowboys','mavs':'Mavs','baylor':'Baylor','carroll':'Carroll','rangers':'Rangers'}.get(t.get('key'),t.get('name',''))
        if opp: add(n.get('start',''),f"{short} {opp}",n.get('tv',''),'')
def esc(s): return re.sub(r'([,;\\])',r'\\\1',str(s)).replace('\n',' ')
now=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Daily Sports Brief//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:My teams','X-WR-CALDESC:Cowboys\\, Mavericks\\, Baylor and Carroll games from the Daily Sports Brief','REFRESH-INTERVAL;VALUE=DURATION:PT12H','X-PUBLISHED-TTL:PT12H']
for k in sorted(ev):
    e=ev[k];uid=hashlib.sha1(k.encode()).hexdigest()[:16]+'@sports-brief'
    desc=' · '.join(x for x in [('TV: '+e['tv']) if e['tv'] else '',e['note']] if x)
    L+=['BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+now,'DTSTART:'+e['u'].strftime('%Y%m%dT%H%M%SZ'),'DTEND:'+(e['u']+timedelta(hours=3)).strftime('%Y%m%dT%H%M%SZ'),'SUMMARY:'+esc(e['title']+(' ('+e['tv']+')' if e['tv'] else ''))]
    if desc: L.append('DESCRIPTION:'+esc(desc))
    L.append('END:VEVENT')
L.append('END:VCALENDAR')
open('games.ics','w',newline='').write('\r\n'.join(L)+'\r\n')
print('games.ics:',len(ev),'games')

# ---- archive/search.json: one small entry per edition so the page can search every past day ----
import glob,os
def lines(e):
    L=[e.get('headline','')]
    L+=[f"{t.get('bold','')} {t.get('text','')}".strip() for t in e.get('top5',[]) or []]
    for t in e.get('teams',[]) or []: L.append(f"{t.get('name','')}: {t.get('headline','')}. {t.get('lede','')}")
    for l in e.get('leagues',[]) or []:
        L+=[f"{n.get('bold','')} {n.get('text','')}".strip() for n in l.get('news',[]) or []]
        L+=[f"{r.get('title','')}. {r.get('note','')}" for r in l.get('results',[]) or []]
    L+=[r.get('text','') for r in e.get('rumors',[]) or []]
    return [re.sub(r'\s+',' ',x).strip()[:260] for x in L if x and x.strip()]
idx={}
for f in glob.glob('archive/20*.json'):
    try: idx[os.path.basename(f)[:10]]=lines(json.load(open(f)))
    except Exception: pass
os.makedirs('archive',exist_ok=True)
out=[{'d':k,'t':idx[k]} for k in sorted(idx,reverse=True)]
json.dump(out,open('archive/search.json','w'),ensure_ascii=False,separators=(',',':'))
print('archive/search.json:',len(out),'editions')
