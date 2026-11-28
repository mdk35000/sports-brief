"""Builds the daily email from data.json and news.json. Run from the repo folder:
   python3 tools/email.py            -> writes /tmp/brief_email.json  {subject, html, text}
The email is short on purpose: the headline, tonight's game, and one button to each page."""
import json,os,html,sys
from datetime import datetime
from zoneinfo import ZoneInfo
SPORTS='https://mdk35000.github.io/sports-brief/'
NEWS='https://mdk35000.github.io/sports-brief/news.html'
CT=ZoneInfo('America/Chicago')
now=datetime.now(CT)
e=lambda s:html.escape(str(s or ''),quote=True)
def load(p):
    try: return json.load(open(p))
    except Exception: return None
def when(iso):
    try: return datetime.fromisoformat(iso).astimezone(CT)
    except Exception: return None
d=load('data.json'); n=load('news.json')
if not d and not n: sys.exit('no editions to send')
def fresh(x):
    b=when((x or {}).get('build',''))
    return bool(b and b.date()==now.date()), b
sf,sb=fresh(d); nf,nb=fresh(n)
head=(d or {}).get('headline') or ((n or {}).get('lead') or {}).get('h') or 'Your daily brief'
# a game today for one of his teams
game='';label='Today'
for g in (d or {}).get('gameday',[]) or []:
    t=when(g.get('start',''))
    if t and t.date()==now.date():
        game=f"{g.get('title','')} · {t.strftime('%-I:%M %p')}{' · '+g['tv'] if g.get('tv') else ''}"; label='Tonight' if t.hour>=17 else 'Today'; break
lead=((n or {}).get('lead') or {})
day=now.strftime('%A, %B %-d')
INK='#10223a';SKY='#4fb3e8';ORG='#ff7a1a';MUTE='#5a6b80';LINE='#d9e4ef'
F="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;"
def button(url,label,solid=True):
    bg=ORG if solid else '#ffffff'; bd=ORG if solid else INK
    return f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="{bg}" style="border-radius:999px;border:2px solid {bd};"><a href="{url}" style="display:inline-block;padding:13px 26px;{F}font-size:16px;font-weight:700;color:{INK};text-decoration:none;border-radius:999px;">{e(label)}</a></td></tr></table>'
def stale(b,what):
    return f'<p style="margin:0 0 14px;{F}font-size:14px;line-height:1.45;color:{INK};background:#fff3e8;border-radius:10px;padding:10px 12px;">Today\'s {what} update has not arrived yet. This is {e(b.strftime("%A"))}\'s edition.</p>' if b else ''
parts=[]
if d:
    parts.append(f'''<tr><td bgcolor="{SKY}" style="background:{SKY};padding:28px 26px 26px;border-radius:18px 18px 0 0;">
<p style="margin:0 0 10px;{F}font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:{INK};">Daily Sports Brief &nbsp;·&nbsp; {e(day)}</p>
{'' if sf else stale(sb,'sports')}
<h1 style="margin:0 0 {'14' if game else '22'}px;{F}font-size:27px;line-height:1.15;font-weight:800;color:{INK};">{e(d.get('headline',''))}</h1>
{f'<p style="margin:0 0 22px;{F}font-size:16px;line-height:1.4;color:{INK};"><b>{label}:</b> {e(game)}</p>' if game else ''}
{button(SPORTS,"Read today's brief")}
</td></tr>''')
if n and lead.get('h'):
    top='border-radius:18px 18px 0 0;' if not d else ''
    parts.append(f'''<tr><td bgcolor="#ffffff" style="background:#ffffff;padding:24px 26px 26px;{top}border-left:1px solid {LINE};border-right:1px solid {LINE};">
<p style="margin:0 0 10px;{F}font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:{MUTE};">The Morning Brief &nbsp;·&nbsp; News</p>
{'' if nf else stale(nb,'news')}
<h2 style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.2;font-weight:700;color:{INK};">{e(lead.get('h'))}</h2>
<p style="margin:0 0 18px;{F}font-size:15px;line-height:1.5;color:{MUTE};">{e(lead.get('dek',''))}</p>
{button(NEWS,'Read the news',solid=False)}
</td></tr>''')
parts.append(f'''<tr><td bgcolor="#f4f8fc" style="background:#f4f8fc;padding:14px 26px;border-radius:0 0 18px 18px;border:1px solid {LINE};border-top:0;">
<p style="margin:0;{F}font-size:12px;line-height:1.5;color:{MUTE};">Sent each day around noon. Everything else is one tap away on the page.</p></td></tr>''')
doc=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#eef3f8;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef3f8" style="background:#eef3f8;"><tr><td align="center" style="padding:22px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">{''.join(parts)}</table></td></tr></table></body></html>'''
text='\n'.join(x for x in [head,(label+': '+game) if game else '','', "Read today's brief: "+SPORTS if d else '', (lead.get('h') or '') if n else '', 'Read the news: '+NEWS if n else ''] if x is not None)
out={'subject':'Your brief: '+head,'html':doc,'text':text}
json.dump(out,open('/tmp/brief_email.json','w'),ensure_ascii=False)
print('subject:',out['subject']);print('html bytes:',len(doc),'| sports today:',sf,'| news today:',nf,'| game:',game or 'none')
