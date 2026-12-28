"""يجهز جدول المباريات لتطبيق ريموت البلازما.
openfootball (بدون مفتاح) للدوريات الأوروبية، وHighlightly للأوقات الأدق وباقي البطولات إذا موجود HIGHLIGHTLY_KEY.
الدوري العراقي مواعيده من الجدول المعلن بموقع فانتازي العراق، لأن المصادر العالمية تحط مواعيد مؤقتة. c=مؤكد، q=مو مؤكد، p=مؤجلة، n=الوقت ما ينعتمد عليه."""
import html, json, os, re, shutil, subprocess, sys, unicodedata, urllib.request, urllib.parse
from collections import Counter
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
OUT = sys.argv[1] if len(sys.argv) > 1 else 'remote-plasma/matches.json'
AR = {
 'arsenal':'أرسنال','aston villa':'أستون فيلا','bournemouth':'بورنموث','brentford':'برينتفورد','brighton':'برايتون','chelsea':'تشيلسي','coventry':'كوفنتري','crystal palace':'كريستال بالاس','everton':'إيفرتون','fulham':'فولهام','hull':'هال سيتي','ipswich':'إيبسويتش','leeds':'ليدز','liverpool':'ليفربول','manchester city':'مانشستر سيتي','manchester united':'مانشستر يونايتد','newcastle':'نيوكاسل','nottingham':'نوتنغهام','sunderland':'سندرلاند','tottenham':'توتنهام','wolves':'ولفرهامبتون','west ham':'وست هام','burnley':'بيرنلي',
 'athletic club':'أتلتيك بلباو','osasuna':'أوساسونا','atletico madrid':'أتلتيكو مدريد','atletico de madrid':'أتلتيكو مدريد','alaves':'ألافيس','elche':'إلتشي','barcelona':'برشلونة','getafe':'خيتافي','levante':'ليفانتي','malaga':'مالقا','celta':'سيلتا فيغو','deportivo la coruna':'ديبورتيفو لاكورونيا','espanyol':'إسبانيول','rayo vallecano':'رايو فاييكانو','betis':'ريال بيتيس','real madrid':'ريال مدريد','racing':'راسينغ سانتاندير','real sociedad':'ريال سوسيداد','sevilla':'إشبيلية','valencia':'فالنسيا','villarreal':'فياريال','girona':'جيرونا','mallorca':'مايوركا',
 'ac milan':'ميلان','monza':'مونزا','fiorentina':'فيورنتينا','roma':'روما','atalanta':'أتالانتا','bologna':'بولونيا','cagliari':'كالياري','como':'كومو','internazionale':'إنتر ميلان','inter':'إنتر ميلان','frosinone':'فروزينوني','genoa':'جنوى','juventus':'يوفنتوس','parma':'بارما','lazio':'لاتسيو','napoli':'نابولي','torino':'تورينو','lecce':'ليتشي','sassuolo':'ساسولو','udinese':'أودينيزي','venezia':'فينيسيا',
 'koln':'كولن','union berlin':'يونيون برلين','mainz':'ماينز','leverkusen':'باير ليفركوزن','dortmund':'بوروسيا دورتموند','monchengladbach':'مونشنغلادباخ','frankfurt':'آينتراخت فرانكفورت','augsburg':'أوغسبورغ','bayern':'بايرن ميونخ','schalke':'شالكه','hamburger':'هامبورغ','leipzig':'لايبزيغ','freiburg':'فرايبورغ','paderborn':'بادربورن','elversberg':'إلفرسبرغ','bremen':'فيردر بريمن','hoffenheim':'هوفنهايم','stuttgart':'شتوتغارت',
 'auxerre':'أوكسير','monaco':'موناكو','angers':'أنجيه','troyes':'تروا','lorient':'لوريان','le havre':'لو هافر','le mans':'لومان','lille':'ليل','nice':'نيس','lyon':'ليون','marseille':'مارسيليا','paris fc':'باريس إف سي','paris saint germain':'باريس سان جيرمان','strasbourg':'ستراسبورغ','lens':'لانس','brest':'بريست','rennes':'رين','rennais':'رين','toulouse':'تولوز',
 'zawra':'الزوراء','shorta':'الشرطة','quwa al jawiya':'القوة الجوية','talaba':'الطلبة','karma':'الكرمة','karkh':'الكرخ','naft maysan':'نفط ميسان','al naft':'النفط','kahrabaa':'الكهرباء','zakho':'زاخو','duhok':'دهوك','newroz':'نوروز','erbil':'أربيل','karbala':'كربلاء','minaa':'الميناء','diyala':'ديالى','mosul':'الموصل','gharraf':'الغراف','jolan':'الجولان','golan':'الجولان','shamal':'غاز الشمال','najaf':'النجف','qasim':'القاسم','hudod':'الحدود',
 'zawraa':'الزوراء','naft':'النفط','ettifaq':'الاتفاق','fayha':'الفيحاء','kholood':'الخلود','hazem':'الحزم','hazm':'الحزم','taawoun':'التعاون','taawon':'التعاون','fateh':'الفتح','shabab':'الشباب','khaleej':'الخليج','riyadh':'الرياض','damac':'ضمك','okhdood':'الأخدود','najma':'النجمة','neom':'نيوم','abha':'أبها','faisaly':'الفيصلي','raed':'الرائد','wehda':'الوحدة','orobah':'العروبة','ula':'العلا','hilal':'الهلال','nassr':'النصر','ittihad':'الاتحاد','ahli':'الأهلي','qadisiyah':'القادسية','qadsiah':'القادسية','diriyah':'الدرعية',
 'al nassr':'النصر','al hilal':'الهلال','al ittihad':'الاتحاد','al ahli':'الأهلي','iraq':'العراق','saudi arabia':'السعودية','jordan':'الأردن','qatar':'قطر','iran':'إيران','uae':'الإمارات','japan':'اليابان','south korea':'كوريا الجنوبية'}
def key(n):
    n = unicodedata.normalize('NFKD', n).encode('ascii', 'ignore').decode().lower().replace("'", '')
    return ' '.join(re.sub(r'[^a-z0-9]+', ' ', n).split())
KEYS = sorted(AR, key=len, reverse=True)
def club(n):
    """اسم ثابت للفريق مهما اختلفت كتابته بين المصدرين"""
    k = ' ' + key(n) + ' '
    if k.strip().startswith('deportivo la') or 'la coruna' in k: return 'deportivo la coruna'
    for x in KEYS:
        if ' ' + x + ' ' in k: return {'internazionale': 'inter', 'atletico de madrid': 'atletico madrid', 'rennais': 'rennes', 'golan': 'jolan', 'zawraa': 'zawra', 'al naft': 'naft', 'hazm': 'hazem', 'taawon': 'taawoun', 'qadsiah': 'qadisiyah', 'al hilal': 'hilal', 'al nassr': 'nassr', 'al ittihad': 'ittihad', 'al ahli': 'ahli'}.get(x, x)
    if 'lyonnais' in k: return 'lyon'
    if 'brestois' in k: return 'brest'
    return k.strip()
def name(n): return AR.get(club(n), n)
def get(u, h={}):
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'remote-plasma', **h}), timeout=40) as r: return json.load(r)
now = datetime.now(timezone.utc); bg = ZoneInfo('Asia/Baghdad'); M = {}
def add(lg, h, a, t, unk): 
    i = lg + '-' + club(h).replace(' ', '_') + '-' + club(a).replace(' ', '_'); o = {'i': i, 'l': lg, 'h': name(h), 'a': name(a), 't': int(t.timestamp() * 1000)}
    if unk: o['n'] = 1
    if i not in M or not unk: M[i] = o
try: OLD = json.load(open(OUT))
except Exception: OLD = {}
# ---- الجدول المعلن للدوري العراقي ----
IQ = {'الكرمة':'karma','الزوراء':'zawra','النفط':'naft','نوروز':'newroz','الميناء':'minaa','أربيل':'erbil','دهوك':'duhok','الجولان':'jolan','الشرطة':'shorta','غاز الشمال':'shamal','القوة الجوية':'quwa al jawiya','الموصل':'mosul','الطلبة':'talaba','زاخو':'zakho','الكهرباء':'kahrabaa','ديالى':'diyala','الغراف':'gharraf','كربلاء':'karbala','الكرخ':'karkh','نفط ميسان':'naft maysan','النجف':'najaf','القاسم':'qasim','الحدود':'hudod'}
norm = lambda x: re.sub('[أإآ]', 'ا', re.sub(r'[\u064b-\u0652\u0640\u200e\u200f]', '', x)).replace('ى', 'ي').translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')).strip()
IQN = {norm(k): (k, v) for k, v in IQ.items()}
MON = {norm(k): i + 1 for i, k in enumerate(['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'])}
DAY = re.compile(r'^(?:الاحد|الاثنين|الثلاثاء|الاربعاء|الخميس|الجمعة|السبت)\s*[،,]\s*(\d{1,2})\s+(' + '|'.join(MON) + r')$')
def words(h):
    h = re.sub(r'(?is)<(script|style|svg)\b.*?</\1>|<!--.*?-->', ' ', h)
    return [w for w in (norm(' '.join(html.unescape(x).split())) for x in re.split(r'<[^>]+>', h)) if w]
def iraq(page, now):
    """[(المضيف، الضيف، الوقت أو None، مؤجلة)] من صفحة الجدول. اليوم من العنوان، والمباراة من رابطها"""
    bg = ZoneInfo('Asia/Baghdad'); r = []; day = None; pos = 0
    def dates(t):
        d = None
        for w in words(t):
            m = DAY.match(w)
            if m:
                c = [datetime(y, MON[m[2]], int(m[1]), tzinfo=bg) for y in (now.year - 1, now.year, now.year + 1) if not (MON[m[2]] == 2 and int(m[1]) == 29 and y % 4)]
                d = min(c, key=lambda x: abs(x - now))
        return d
    for a in re.finditer(r'(?is)<a\b[^>]*/match/\d+[^>]*>(.*?)</a>', page):
        day = dates(page[pos:a.start()]) or day; pos = a.end(); w = words(a[1]); T = []
        for x in w:
            if x in IQN and IQN[x] not in T: T.append(IQN[x])
        tm = next((m for m in (re.match(r'^(\d{1,2}):(\d{2})$', x) for x in w) if m), None); late = any(re.search('مؤجل|تاجل', x) for x in w)
        if len(T) != 2 or not day or (not tm and not late): continue
        r.append((T[0], T[1], day.replace(hour=int(tm[1]), minute=int(tm[2])) if tm and int(tm[1]) < 24 else day.replace(hour=12), late))
    return r
def iraq_page():
    if os.environ.get('IRAQ_HTML'): return open(os.environ['IRAQ_HTML']).read()
    b = next((shutil.which(x) for x in ('google-chrome', 'chromium', 'chromium-browser') if shutil.which(x)), None)
    if not b: raise OSError('no browser')
    return subprocess.run([b, '--headless=new', '--no-sandbox', '--disable-gpu', '--virtual-time-budget=25000', '--dump-dom', 'https://www.fantasyiraq.com/ar/season#matches'], capture_output=True, text=True, timeout=120, env={**os.environ, 'TZ': 'Asia/Baghdad'}).stdout
season = now.year if now.month >= 7 else now.year - 1; miss = 0
for lg, f, tz in [('en', 'en.1', 'Europe/London'), ('es', 'es.1', 'Europe/Madrid'), ('it', 'it.1', 'Europe/Rome'), ('de', 'de.1', 'Europe/Berlin'), ('fr', 'fr.1', 'Europe/Paris')]:
    try: d = get(f'https://raw.githubusercontent.com/openfootball/football.json/master/{season}-{(season + 1) % 100:02d}/{f}.json')
    except Exception as e: miss += 1; print('skip', f, e); continue
    for m in d['matches']:
        day = datetime.strptime(m['date'], '%Y-%m-%d'); t = m.get('time'); hm = re.match(r'(\d+):(\d+)', t or '')
        if hm: add(lg, m['team1'], m['team2'], day.replace(hour=int(hm[1]), minute=int(hm[2]), tzinfo=ZoneInfo(tz)), False)
        else: add(lg, m['team1'], m['team2'], day.replace(hour=12, tzinfo=bg), True)
def league(c, l):
    c, l = key(c), key(l)
    E = {('england', 'premier league'): 'en', ('spain', 'la liga'): 'es', ('italy', 'serie a'): 'it', ('germany', 'bundesliga'): 'de', ('france', 'ligue 1'): 'fr'}
    if (c, l) in E: return E[(c, l)]
    if 'women' in l or re.search(r'\bu\d\d\b|youth|reserve', l): return None
    if c == 'iraq' and ('league' in l or 'cup' in l) and not re.search('division|second|third', l): return 'iq'
    if c == 'saudi arabia' and ('pro league' in l or 'professional' in l): return 'sa'
    if l == 'uefa champions league': return 'cl'
    if l == 'uefa europa league': return 'el'
    if l.startswith('afc champions league'): return 'as'
    if re.search('world cup|asian cup|gulf cup|arab cup|nations league|euro ', l) and 'club' not in l: return 'nt'
K = os.environ.get('HIGHLIGHTLY_KEY', '').strip(); used = 0; HL = {}; got = False
# الحساب المجاني 100 طلب باليوم، فنسأله 3 مرات باليوم بس. الجدول العراقي يتحدث كل مرة
if K and (os.environ.get('FULL') == '1' or now.hour in (1, 2, 9, 10, 17, 18)):
    try:
        for d in range(7):
            day = (now.astimezone(bg) + timedelta(days=d)).strftime('%Y-%m-%d'); off = 0
            while used < 28:
                r = get('https://soccer.highlightly.net/matches?' + urllib.parse.urlencode({'date': day, 'timezone': 'Asia/Baghdad', 'limit': 100, 'offset': off}), {'x-rapidapi-key': K}); used += 1; got = True
                for m in r.get('data', []):
                    lg = league((m.get('country') or {}).get('name') or '', (m.get('league') or {}).get('name') or '')
                    if not lg or not m.get('date'): continue
                    t = datetime.fromisoformat(m['date'].replace('Z', '+00:00')); H, A = m['homeTeam']['name'], m['awayTeam']['name']
                    if lg == 'iq': HL['|'.join(sorted((club(H), club(A))))] = [int(t.timestamp() * 1000), H, A]
                    else: add(lg, H, A, t, False)
                off += 100
                if off >= (r.get('pagination') or {}).get('totalCount', 0): break
    except Exception as e: print('highlightly', type(e).__name__, getattr(e, 'code', ''))
if not got: HL = OLD.get('hq', {})
# اللي عرفنا وقته سابقًا ما يضيع إذا مصدر وقف
for m in OLD.get('m', []):
    if m['l'] == 'iq': continue
    x = M.get(m['i'])
    if (not x and not (got and m['t'] < (now + timedelta(days=5)).timestamp() * 1000)) or (x and x.get('n') and not m.get('n') and abs(x['t'] - m['t']) < 864e5): M[m['i']] = m
try: IR = iraq(iraq_page(), now)
except Exception as e: IR = []; print('iraq', type(e).__name__)
cnt = Counter(v[0] for v in HL.values()); seen = set()
for (h, hk), (a, ak), t, late in IR:
    ms = int(t.timestamp() * 1000); o = {'i': 'iq-' + hk.replace(' ', '_') + '-' + ak.replace(' ', '_'), 'l': 'iq', 'h': h, 'a': a, 't': ms}; pr = '|'.join(sorted((hk, ak))); seen.add(pr); g = HL.get(pr)
    if late: o.update(n=1, p=1)
    # 3 مباريات أو أكثر بنفس الدقيقة يعني موعد مؤقت، ما نحسبه خلاف
    elif g and cnt[g[0]] < 3 and abs(g[0] - ms) > 20 * 60000: o.update(n=1, q=1)
    else: o['c'] = 1
    M[o['i']] = o
if not IR:
    for m in OLD.get('m', []):
        if m['l'] == 'iq' and (m.get('c') or m.get('p')): M[m['i']] = m; seen.add('|'.join(sorted(x.replace('_', ' ') for x in m['i'][3:].split('-'))))
for pr, (t, h, a) in HL.items():
    if pr not in seen and (cnt[t] < 3 or not IR): add('iq', h, a, datetime.fromtimestamp(t / 1000, timezone.utc), True); M['iq-' + club(h).replace(' ', '_') + '-' + club(a).replace(' ', '_')]['q'] = 1
lo = (now - timedelta(hours=6)).timestamp() * 1000; hi = (now + timedelta(days=45)).timestamp() * 1000
L = sorted((m for m in M.values() if lo <= m['t'] <= hi), key=lambda m: (m['t'], m['i']))
if not L and miss: sys.exit('no data')
if OLD.get('m') != L or OLD.get('hq') != HL or not IR: json.dump({'u': int(now.timestamp() * 1000), 'm': L, 'hq': HL, 'ir': len(IR), 'rq': used if got else OLD.get('rq', 0)}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(L), 'matches', sum('n' not in m for m in L), 'timed; iraq', len(IR), 'requests', used)
