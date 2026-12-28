"""يجهز جدول المباريات لتطبيق ريموت البلازما.
المصدر الأساسي openfootball (مفتوح وبدون مفتاح). وإذا موجود HIGHLIGHTLY_KEY بأسرار المستودع، ناخذ منه الأوقات الأدق وباقي البطولات والدوري العراقي."""
import json, os, re, sys, unicodedata, urllib.request, urllib.parse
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
 'zawraa':'الزوراء','naft':'النفط','ettifaq':'الاتفاق','fayha':'الفيحاء','kholood':'الخلود','hazem':'الحزم','hazm':'الحزم','taawoun':'التعاون','taawon':'التعاون','fateh':'الفتح','shabab':'الشباب','khaleej':'الخليج','riyadh':'الرياض','damac':'ضمك','okhdood':'الأخدود','najma':'النجمة','neom':'نيوم','qadisiyah':'القادسية','qadsiah':'القادسية','diriyah':'الدرعية',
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
        if ' ' + x + ' ' in k: return {'internazionale': 'inter', 'atletico de madrid': 'atletico madrid', 'rennais': 'rennes', 'golan': 'jolan', 'zawraa': 'zawra', 'al naft': 'naft', 'hazm': 'hazem', 'taawon': 'taawoun', 'qadsiah': 'qadisiyah'}.get(x, x)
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
K = os.environ.get('HIGHLIGHTLY_KEY', '').strip(); used = 0
if K:
    try:
        for d in range(4):
            day = (now.astimezone(bg) + timedelta(days=d)).strftime('%Y-%m-%d'); off = 0
            while used < 28:
                r = get('https://soccer.highlightly.net/matches?' + urllib.parse.urlencode({'date': day, 'timezone': 'Asia/Baghdad', 'limit': 100, 'offset': off}), {'x-rapidapi-key': K}); used += 1
                for m in r.get('data', []):
                    lg = league((m.get('country') or {}).get('name') or '', (m.get('league') or {}).get('name') or '')
                    if lg and m.get('date'): add(lg, m['homeTeam']['name'], m['awayTeam']['name'], datetime.fromisoformat(m['date'].replace('Z', '+00:00')), False)
                off += 100
                if off >= (r.get('pagination') or {}).get('totalCount', 0): break
    except Exception as e: print('highlightly', type(e).__name__, getattr(e, 'code', ''))
lo = (now - timedelta(hours=6)).timestamp() * 1000; hi = (now + timedelta(days=45)).timestamp() * 1000
L = sorted((m for m in M.values() if lo <= m['t'] <= hi), key=lambda m: (m['t'], m['i']))
if not L and miss: sys.exit('no data')
try: old = json.load(open(OUT))
except Exception: old = {}
if old.get('m') != L: json.dump({'u': int(now.timestamp() * 1000), 'm': L}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(L), 'matches', sum('n' not in m for m in L), 'timed; requests', used)
